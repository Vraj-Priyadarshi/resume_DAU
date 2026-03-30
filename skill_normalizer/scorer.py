# skill_normalizer/scorer.py

from sklearn.metrics.pairwise import cosine_similarity
import numpy as np

def compute_skill_overlap(candidate_skills: list, required_skills: list) -> dict:
    """
    Pure set operation — find matched and missing skills.
    candidate_skills: list of canonical skill names from Section 2
    required_skills:  list of skills extracted from JD
    """
    candidate_set = {s.lower() for s in candidate_skills}
    required_set  = {s.lower() for s in required_skills}

    matched = candidate_set & required_set
    missing = required_set - candidate_set
    extra   = candidate_set - required_set

    overlap_score = len(matched) / len(required_set) if required_set else 0

    return {
        "matched_skills": list(matched),
        "missing_skills": list(missing),
        "extra_skills":   list(extra),
        "overlap_score":  round(overlap_score, 3)
    }

def compute_experience_score(experience: list) -> float:
    """
    Simple heuristic — more experience entries = higher score.
    You can make this smarter with years parsing later.
    """
    count = len(experience)
    if count == 0:   return 0.0
    if count == 1:   return 0.4
    if count == 2:   return 0.7
    return 1.0

def compute_weighted_score(
    cosine_sim: float,
    overlap_score: float,
    experience_score: float
) -> float:
    """
    Weights:
      40% semantic similarity (cosine)
      40% skill overlap (set match)
      20% experience depth
    """
    score = (
        cosine_sim     * 0.40 +
        overlap_score  * 0.40 +
        experience_score * 0.20
    )
    return round(score * 100, 1)  # return as 0-100