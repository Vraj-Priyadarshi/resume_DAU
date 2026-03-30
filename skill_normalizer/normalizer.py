# normalizer.py

from rapidfuzz import fuzz
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity
from groq import Groq
import numpy as np
import json
# import os

# # ── Load taxonomy ──────────────────────────────────────────
# def load_taxonomy(path="taxonomy.json"):
#     with open(path) as f:
#         return json.load(f)
# normalizer.py — add this at the top of load_taxonomy()

import os

def load_taxonomy(path=None):
    if path is None:
        path = os.path.join(os.path.dirname(__file__), "taxonomy.json")
    with open(path) as f:
        return json.load(f)
    
# ── Fuzzy matching ─────────────────────────────────────────
def fuzzy_match(raw_skill, taxonomy, threshold=75):
    candidates = []
    for canonical, data in taxonomy.items():
        all_names = [canonical] + data.get("aliases", [])
        for name in all_names:
            score = fuzz.token_sort_ratio(raw_skill.lower(), name.lower())
            candidates.append((canonical, score))
    best = max(candidates, key=lambda x: x[1])
    return best if best[1] >= threshold else None

# ── Sentence embeddings ────────────────────────────────────
model = SentenceTransformer('all-MiniLM-L6-v2')

def build_embedding_index(taxonomy):
    canonical_names = list(taxonomy.keys())
    embeddings = model.encode(canonical_names)
    return canonical_names, embeddings

def semantic_match(raw_skill, canonical_names, embeddings, threshold=0.72):
    query_emb = model.encode([raw_skill])
    scores = cosine_similarity(query_emb, embeddings)[0]
    best_idx = np.argmax(scores)
    if scores[best_idx] >= threshold:
        return canonical_names[best_idx], float(scores[best_idx])
    return None

# ── Score fusion ───────────────────────────────────────────
def normalize_skill(raw_skill, taxonomy, canonical_names, embeddings):
    fuzzy_result    = fuzzy_match(raw_skill, taxonomy, threshold=70)
    semantic_result = semantic_match(raw_skill, canonical_names, embeddings)

    scores = {}
    if fuzzy_result:
        name, score = fuzzy_result
        scores[name] = scores.get(name, 0) + (score / 100) * 0.4
    if semantic_result:
        name, score = semantic_result
        scores[name] = scores.get(name, 0) + score * 0.6

    if not scores:
        return {"canonical": raw_skill, "matched": False, "confidence": 0.0}

    best = max(scores, key=scores.get)
    return {
        "canonical":  best,
        "category":   taxonomy[best]["category"],
        "domain":     taxonomy[best]["domain"],
        "matched":    True,
        "confidence": round(scores[best], 3)
    }

# ── Proficiency via Groq ───────────────────────────────────
groq_client = Groq()

def estimate_proficiency(skill, context_sentence):
    prompt = f"""Given this resume context about a skill, classify the proficiency level.

Skill: {skill}
Context: "{context_sentence}"

Respond with exactly one word: Beginner, Intermediate, or Expert."""

    response = groq_client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}],
        max_tokens=10,
        temperature=0
    )
    return response.choices[0].message.content.strip()