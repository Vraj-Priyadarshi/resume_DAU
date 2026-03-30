import concurrent.futures
import json
from extractor import extract_text
from section_detector import detect_sections
from ner_parser import extract_entities
from llm_parser import extract_with_llm
from merger import merge_results

def parse_resume(file_path: str) -> dict:
    # 1. extract clean text
    raw_text = extract_text(file_path)

    # 2. detect sections
    sections = detect_sections(raw_text)

    # 3. run NER + LLM in parallel
    with concurrent.futures.ThreadPoolExecutor() as executor:
        ner_future = executor.submit(extract_entities, raw_text)
        llm_future = executor.submit(extract_with_llm, raw_text)
        ner_result = ner_future.result()
        llm_result = llm_future.result()

    # 4. merge
    final = merge_results(llm_result, ner_result)
    final["sections_detected"] = list(sections.keys())

    return final

if __name__ == "__main__":
    result = parse_resume("sample_resume.pdf")
    print(json.dumps(result, indent=2))