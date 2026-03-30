# skill_normalizer_agent.py
# located at: DAU/skill_normalizer/skill_normalizer_agent.py

import sys
import os
import json

# ── Fix import path so it can reach main.py one level up ──
sys.path.append(os.path.join(os.path.dirname(__file__), ".."))

from normalizer import (
    load_taxonomy, build_embedding_index,
    normalize_skill, estimate_proficiency
)

# ── taxonomy.json is inside skill_normalizer/ folder ──────
TAXONOMY_PATH = os.path.join(os.path.dirname(__file__), "taxonomy.json")

taxonomy        = load_taxonomy(TAXONOMY_PATH)
canonical_names, embeddings = build_embedding_index(taxonomy)

# ──────────────────────────────────────────────────────────

def build_context_map(experience: list) -> str:
    return " ".join(exp.get("description", "") for exp in experience)

def find_context_for_skill(skill: str, context_blob: str) -> str:
    for sentence in context_blob.split("."):
        if skill.lower() in sentence.lower():
            return sentence.strip()
    return context_blob[:200]

def run_skill_normalization(parsed_resume: dict) -> dict:
    raw_skills   = parsed_resume.get("skills", [])
    experience   = parsed_resume.get("experience", [])
    context_blob = build_context_map(experience)

    normalized_skills = []

    for raw_skill in raw_skills:
        result = normalize_skill(raw_skill, taxonomy, canonical_names, embeddings)

        if result["matched"]:
            context = find_context_for_skill(raw_skill, context_blob)
            result["proficiency"] = estimate_proficiency(result["canonical"], context)
        else:
            result["proficiency"] = "Unknown"

        result["original"] = raw_skill
        normalized_skills.append(result)

    parsed_resume["skills"] = normalized_skills
    return parsed_resume


if __name__ == "__main__":
    from main import parse_resume   # works now because of sys.path fix above

    # pdf path — goes up one level to DAU/
    pdf_path = os.path.join(os.path.dirname(__file__), "..", "sample_resume.pdf")

    print("Step 1 — Parsing resume...")
    parsed = parse_resume(pdf_path)
    print(f"  Found {len(parsed['skills'])} raw skills\n")

    print("Step 2 — Normalizing skills...")
    enriched = run_skill_normalization(parsed)

    print("\nFinal output:")
    print(json.dumps(enriched, indent=2))