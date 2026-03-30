# skill_normalizer/matcher.py

import sys, os, json
sys.path.append(os.path.join(os.path.dirname(__file__), ".."))

from embedder import embed_text, embed_skills
from vector_store import store_resume, search_resumes
from scorer import compute_skill_overlap, compute_experience_score, compute_weighted_score
from gap_analyzer import analyze_gaps
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np

from groq import Groq
import re

groq_client = Groq()

def extract_jd_skills(jd_text: str) -> list:
    """Use Groq to pull required skills out of the job description."""
    prompt = f"""Extract all required skills from this job description.
Return ONLY a JSON array of skill names. Example: ["Python", "SQL", "Git"]
No explanation, no markdown.

Job Description:
{jd_text}"""

    response = groq_client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}],
        temperature=0,
        max_tokens=300
    )
    raw = response.choices[0].message.content.strip()
    if raw.startswith("```"):
        raw = re.sub(r"```json|```", "", raw).strip()
    return json.loads(raw)


def match_resume_to_jd(parsed_resume: dict, jd_text: str) -> dict:
    # 1. build skill text for embedding
    skill_text = embed_skills(parsed_resume.get("skills", []))
    resume_text = f"{parsed_resume.get('summary', '')} {skill_text}"

    # 2. embed both
    resume_emb = embed_text(resume_text)
    jd_emb     = embed_text(jd_text)

    # 3. store resume in ChromaDB
    candidate_name = parsed_resume.get("name", "unknown").replace(" ", "_")
    store_resume(
        resume_id=candidate_name,
        embedding=resume_emb,
        metadata={
            "name":  parsed_resume.get("name", ""),
            "email": parsed_resume.get("email", "")
        }
    )

    # 4. cosine similarity
    cos_sim = cosine_similarity([resume_emb], [jd_emb])[0][0]

    # 5. extract JD skills + compute overlap
    jd_skills = extract_jd_skills(jd_text)
    candidate_skills = [
        s["canonical"] if isinstance(s, dict) else s
        for s in parsed_resume.get("skills", [])
    ]
    overlap = compute_skill_overlap(candidate_skills, jd_skills)

    # 6. experience score
    exp_score = compute_experience_score(parsed_resume.get("experience", []))

    # 7. weighted final score
    final_score = compute_weighted_score(
        cosine_sim=float(cos_sim),
        overlap_score=overlap["overlap_score"],
        experience_score=exp_score
    )

    # 8. gap analysis
    gaps = analyze_gaps(overlap["missing_skills"], parsed_resume)

    # 9. recommendation label
    if final_score >= 70:   recommendation = "Strong Match"
    elif final_score >= 45: recommendation = "Moderate Match"
    else:                   recommendation = "Weak Match"

    return {
        "candidate":        parsed_resume.get("name"),
        "match_score":      final_score,
        "recommendation":   recommendation,
        "cosine_similarity": round(float(cos_sim), 3),
        "skill_overlap":    overlap,
        "jd_skills_required": jd_skills,
        "gap_analysis":     gaps
    }


if __name__ == "__main__":
    import sys
    sys.path.append(os.path.join(os.path.dirname(__file__), ".."))
    from main import parse_resume
    from skill_normalizer_agent import run_skill_normalization

    pdf_path = os.path.join(os.path.dirname(__file__), "..", "sample_resume.pdf")

    JD = """
    We are looking for a Python Developer with:
    - Python, Django or Flask
    - REST APIs and SQL databases
    - Git and version control
    - Cloud platforms (AWS/GCP)
    - Strong problem solving and communication skills
    """

    print("Parsing resume...")
    parsed   = parse_resume(pdf_path)
    enriched = run_skill_normalization(parsed)

    print("Matching against JD...")
    result = match_resume_to_jd(enriched, JD)

    print(json.dumps(result, indent=2))