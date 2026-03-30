def merge_results(llm_data: dict, ner_data: dict) -> dict:
    merged = llm_data.copy()

    # fill name if LLM missed it
    if not merged.get("name") and ner_data["names"]:
        merged["name"] = ner_data["names"][0]

    # fill email/phone from NER if missing
    if not merged.get("email") and ner_data.get("emails"):
        merged["email"] = ner_data["emails"][0]

    return merged