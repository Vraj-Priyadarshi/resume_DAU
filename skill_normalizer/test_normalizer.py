# test_normalizer.py

from normalizer import (
    load_taxonomy, build_embedding_index,
    normalize_skill, estimate_proficiency
)

print("Loading taxonomy...")
taxonomy = load_taxonomy()

print("Building embedding index (downloads ~90MB model first time)...")
canonical_names, embeddings = build_embedding_index(taxonomy)
print("Ready.\n")

# these are the exact skills from Rakshit's resume
test_cases = [
    ("Python",      "5 years python, data pipelines"),
    ("JavaScript",  "Built SPAs using JavaScript"),
    ("Git",         "Used Git and GitHub for version control"),
    ("MySQL",       "Worked with SQL and MySQL databases"),
    ("NumPy",       "Used NumPy and Pandas for data analysis"),
]

for raw_skill, context in test_cases:
    result = normalize_skill(raw_skill, taxonomy, canonical_names, embeddings)
    if result["matched"]:
        result["proficiency"] = estimate_proficiency(result["canonical"], context)
    print(result)