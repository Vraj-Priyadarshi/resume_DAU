# ============================================================
# FILE: DAU/backend/main.py
# ============================================================

import sys
import os
import time
import json
import tempfile
import traceback
from datetime import datetime
from typing import List, Optional

# ── Fix import paths so we can reach DAU/ and DAU/skill_normalizer/ ──
DAU_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
SKILL_NORMALIZER_DIR = os.path.join(DAU_ROOT, "skill_normalizer")
sys.path.insert(0, DAU_ROOT)
sys.path.insert(0, SKILL_NORMALIZER_DIR)

from fastapi import FastAPI, UploadFile, File, Form, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

# ── Import DAU modules ──────────────────────────────────────
from main import parse_resume
from skill_normalizer.skill_normalizer_agent import run_skill_normalization
from skill_normalizer.matcher import match_resume_to_jd
from skill_normalizer.normalizer import load_taxonomy

# ── In-memory candidate store ───────────────────────────────
candidate_store: dict = {}

# ── FastAPI app ──────────────────────────────────────────────
app = FastAPI(
    title="ResumeAI — Multi-Agent Talent Intelligence API",
    description=(
        "Production API for the multi-agent resume parsing, skill normalization, "
        "and job matching pipeline. Powered by LLaMA 3.3 70B via Groq, "
        "spaCy NER, and sentence-transformer embeddings."
    ),
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# ── CORS ─────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Request logging middleware ───────────────────────────────
@app.middleware("http")
async def log_requests(request: Request, call_next):
    start = time.time()
    response = await call_next(request)
    elapsed_ms = round((time.time() - start) * 1000)
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    print(f"[{timestamp}] {request.method} {request.url.path} → {response.status_code} {elapsed_ms}ms")
    return response


# ── Helper: build response envelope ─────────────────────────
def make_envelope(data: dict, agent: str, latency_ms: float, status: str = "success"):
    return {
        "status": status,
        "latency_ms": round(latency_ms),
        "agent": agent,
        "data": data,
    }


def make_error_envelope(message: str, agent: str, latency_ms: float):
    return {
        "status": "error",
        "latency_ms": round(latency_ms),
        "agent": agent,
        "data": {"error": message},
    }


# ── Helper: save upload to temp file ────────────────────────
async def save_upload_to_temp(file: UploadFile) -> str:
    """Save an UploadFile to a temp .pdf and return the path."""
    content = await file.read()
    tmp = tempfile.NamedTemporaryFile(delete=False, suffix=".pdf", mode="wb")
    tmp.write(content)
    tmp.close()
    return tmp.name


# ═════════════════════════════════════════════════════════════
# ENDPOINT: GET /api/v1/health
# ═════════════════════════════════════════════════════════════
@app.get("/api/v1/health")
async def health_check():
    return {
        "status": "ok",
        "version": "1.0.0",
        "agents": ["parser", "normalizer", "matcher"],
        "models": ["en_core_web_sm", "all-MiniLM-L6-v2", "all-mpnet-base-v2"],
        "llm": "llama-3.3-70b-versatile via Groq",
    }


# ═════════════════════════════════════════════════════════════
# ENDPOINT: POST /api/v1/parse
# ═════════════════════════════════════════════════════════════
@app.post("/api/v1/parse")
async def parse_resume_endpoint(file: UploadFile = File(...)):
    t0 = time.time()
    tmp_path = None
    try:
        tmp_path = await save_upload_to_temp(file)

        # Agent 1: Parse
        parsed = parse_resume(tmp_path)

        # Agent 2: Normalize
        enriched = run_skill_normalization(parsed)

        # Extract normalized skills list
        normalized_skills = []
        for s in enriched.get("skills", []):
            if isinstance(s, dict):
                normalized_skills.append(s)

        # Store in candidate store
        candidate_name = enriched.get("name", "unknown")
        if candidate_name:
            candidate_store[candidate_name.lower().strip()] = enriched

        latency_ms = (time.time() - t0) * 1000
        return make_envelope(
            data={
                "parsed": enriched,
                "normalized_skills": normalized_skills,
                "agents_used": ["parser", "normalizer"],
            },
            agent="parser",
            latency_ms=latency_ms,
        )
    except Exception as e:
        latency_ms = (time.time() - t0) * 1000
        traceback.print_exc()
        return JSONResponse(
            status_code=500,
            content=make_error_envelope(str(e), "parser", latency_ms),
        )
    finally:
        if tmp_path and os.path.exists(tmp_path):
            os.unlink(tmp_path)


# ═════════════════════════════════════════════════════════════
# ENDPOINT: POST /api/v1/match
# ═════════════════════════════════════════════════════════════
@app.post("/api/v1/match")
async def match_resume_endpoint(
    file: UploadFile = File(...),
    jd_text: str = Form(...),
):
    t0 = time.time()
    tmp_path = None
    try:
        tmp_path = await save_upload_to_temp(file)

        # Agent 1: Parse
        parsed = parse_resume(tmp_path)

        # Agent 2: Normalize
        enriched = run_skill_normalization(parsed)

        # Extract normalized skills
        normalized_skills = []
        for s in enriched.get("skills", []):
            if isinstance(s, dict):
                normalized_skills.append(s)

        # Agent 3: Match
        match_result = match_resume_to_jd(enriched, jd_text)

        # Store candidate
        candidate_name = enriched.get("name", "unknown")
        if candidate_name:
            candidate_store[candidate_name.lower().strip()] = enriched

        # Merge normalized_skills into the match result
        match_result["normalized_skills"] = normalized_skills

        latency_ms = (time.time() - t0) * 1000
        return make_envelope(
            data={
                **match_result,
                "agents_used": ["parser", "normalizer", "matcher"],
            },
            agent="matcher",
            latency_ms=latency_ms,
        )
    except Exception as e:
        latency_ms = (time.time() - t0) * 1000
        traceback.print_exc()
        return JSONResponse(
            status_code=500,
            content=make_error_envelope(str(e), "matcher", latency_ms),
        )
    finally:
        if tmp_path and os.path.exists(tmp_path):
            os.unlink(tmp_path)


# ═════════════════════════════════════════════════════════════
# ENDPOINT: POST /api/v1/parse/batch
# ═════════════════════════════════════════════════════════════
@app.post("/api/v1/parse/batch")
async def batch_parse_endpoint(files: List[UploadFile] = File(...)):
    t0_total = time.time()
    results = []
    job_id = f"batch_{int(time.time())}"

    for file in files:
        t0 = time.time()
        tmp_path = None
        try:
            tmp_path = await save_upload_to_temp(file)
            parsed = parse_resume(tmp_path)
            enriched = run_skill_normalization(parsed)

            normalized_skills = []
            for s in enriched.get("skills", []):
                if isinstance(s, dict):
                    normalized_skills.append(s)

            candidate_name = enriched.get("name", "unknown")
            if candidate_name:
                candidate_store[candidate_name.lower().strip()] = enriched

            latency_ms = (time.time() - t0) * 1000
            results.append({
                "status": "success",
                "filename": file.filename,
                "latency_ms": round(latency_ms),
                "data": {
                    "parsed": enriched,
                    "normalized_skills": normalized_skills,
                    "agents_used": ["parser", "normalizer"],
                },
            })
        except Exception as e:
            latency_ms = (time.time() - t0) * 1000
            traceback.print_exc()
            results.append({
                "status": "error",
                "filename": file.filename,
                "latency_ms": round(latency_ms),
                "data": {"error": str(e)},
            })
        finally:
            if tmp_path and os.path.exists(tmp_path):
                os.unlink(tmp_path)

    total_latency = (time.time() - t0_total) * 1000
    return make_envelope(
        data={
            "job_id": job_id,
            "total": len(files),
            "total_latency_ms": round(total_latency),
            "results": results,
        },
        agent="system",
        latency_ms=total_latency,
    )


# ═════════════════════════════════════════════════════════════
# ENDPOINT: GET /api/v1/candidates/{candidate_name}/skills
# ═════════════════════════════════════════════════════════════
@app.get("/api/v1/candidates/{candidate_name}/skills")
async def get_candidate_skills(candidate_name: str):
    t0 = time.time()
    key = candidate_name.lower().strip()

    # Try exact match first, then partial match
    found = candidate_store.get(key)
    if not found:
        for stored_key, stored_val in candidate_store.items():
            if key in stored_key or stored_key in key:
                found = stored_val
                break

    if not found:
        latency_ms = (time.time() - t0) * 1000
        raise HTTPException(
            status_code=404,
            detail={
                "status": "error",
                "latency_ms": round(latency_ms),
                "agent": "system",
                "data": {
                    "error": f"Candidate '{candidate_name}' not found. "
                             f"Available candidates: {list(candidate_store.keys())}. "
                             f"Parse a resume first using POST /api/v1/parse."
                },
            },
        )

    skills = found.get("skills", [])
    latency_ms = (time.time() - t0) * 1000
    return make_envelope(
        data={
            "candidate": found.get("name", candidate_name),
            "skills": skills,
            "total": len(skills),
        },
        agent="system",
        latency_ms=latency_ms,
    )


# ═════════════════════════════════════════════════════════════
# ENDPOINT: GET /api/v1/skills/taxonomy
# ═════════════════════════════════════════════════════════════
@app.get("/api/v1/skills/taxonomy")
async def get_taxonomy(search: Optional[str] = None):
    t0 = time.time()
    try:
        taxonomy_path = os.path.join(SKILL_NORMALIZER_DIR, "taxonomy.json")
        taxonomy = load_taxonomy(taxonomy_path)

        skills_list = []
        categories = set()
        domains = set()

        for canonical, data in taxonomy.items():
            categories.add(data.get("category", ""))
            domains.add(data.get("domain", ""))

            skill_entry = {
                "canonical": canonical,
                "aliases": data.get("aliases", []),
                "category": data.get("category", ""),
                "domain": data.get("domain", ""),
                "parent": data.get("parent", ""),
            }

            if search:
                search_lower = search.lower()
                name_match = search_lower in canonical.lower()
                alias_match = any(search_lower in a.lower() for a in data.get("aliases", []))
                if name_match or alias_match:
                    skills_list.append(skill_entry)
            else:
                skills_list.append(skill_entry)

        latency_ms = (time.time() - t0) * 1000
        return make_envelope(
            data={
                "skills": skills_list,
                "total": len(skills_list),
                "categories": sorted(list(categories)),
                "domains": sorted(list(domains)),
            },
            agent="system",
            latency_ms=latency_ms,
        )
    except Exception as e:
        latency_ms = (time.time() - t0) * 1000
        traceback.print_exc()
        return JSONResponse(
            status_code=500,
            content=make_error_envelope(str(e), "system", latency_ms),
        )


# ═════════════════════════════════════════════════════════════
# Run with: uvicorn backend.main:app --reload --port 8000
# ═════════════════════════════════════════════════════════════
if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True)
