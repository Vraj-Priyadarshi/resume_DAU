# skill_normalizer/embedder.py

from sentence_transformers import SentenceTransformer
import numpy as np

model = SentenceTransformer('all-mpnet-base-v2')

def embed_text(text: str) -> list:
    return model.encode(text).tolist()

def embed_skills(skills: list) -> str:
    """
    Converts normalized skill objects into one
    embedding-friendly string like:
    'Python (Expert) JavaScript (Intermediate) SQL (Beginner)'
    """
    parts = []
    for s in skills:
        if isinstance(s, dict) and s.get("matched"):
            level = s.get("proficiency", "")
            parts.append(f"{s['canonical']} ({level})")
        elif isinstance(s, str):
            parts.append(s)
    return " ".join(parts)