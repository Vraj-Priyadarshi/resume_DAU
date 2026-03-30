import spacy
import re

nlp = spacy.load("en_core_web_sm")

def extract_entities(text: str) -> dict:
    doc = nlp(text)
    entities = {
        "names": [],
        "orgs": [],
        "dates": [],
        "locations": [],
        "emails": re.findall(r"[\w.+-]+@[\w-]+\.[a-z]{2,}", text),  # regex is better than NER for emails
    }

    for ent in doc.ents:
        if ent.label_ == "PERSON":
            entities["names"].append(ent.text)
        elif ent.label_ == "ORG":
            entities["orgs"].append(ent.text)
        elif ent.label_ == "DATE":
            entities["dates"].append(ent.text)
        elif ent.label_ in ("GPE", "LOC"):
            entities["locations"].append(ent.text)

    return entities