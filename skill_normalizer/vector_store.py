# skill_normalizer/vector_store.py

import numpy as np
import json
import os

STORE_PATH = os.path.join(os.path.dirname(__file__), "vector_store.json")

_store = []  # list of {id, embedding, metadata}

def _load():
    global _store
    if os.path.exists(STORE_PATH):
        with open(STORE_PATH) as f:
            _store = json.load(f)

def _save():
    with open(STORE_PATH, "w") as f:
        json.dump(_store, f)

def store_resume(resume_id: str, embedding: list, metadata: dict):
    _load()
    # update if exists, else append
    for entry in _store:
        if entry["id"] == resume_id:
            entry["embedding"] = embedding
            entry["metadata"]  = metadata
            _save()
            return
    _store.append({"id": resume_id, "embedding": embedding, "metadata": metadata})
    _save()

def search_resumes(query_embedding: list, top_k: int = 5) -> list:
    _load()
    if not _store:
        return []

    query = np.array(query_embedding)
    results = []
    for entry in _store:
        emb  = np.array(entry["embedding"])
        # cosine similarity
        sim  = float(np.dot(query, emb) / (np.linalg.norm(query) * np.linalg.norm(emb) + 1e-10))
        results.append({
            "resume_id":  entry["id"],
            "metadata":   entry["metadata"],
            "similarity": round(sim, 3)
        })

    results.sort(key=lambda x: x["similarity"], reverse=True)
    return results[:top_k]