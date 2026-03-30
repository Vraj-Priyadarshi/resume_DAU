import re

SECTION_PATTERNS = {
    "experience": r"(work experience|professional experience|employment|hackathon experience)",
    "education": r"(education|academic background|qualifications)",
    "skills": r"(skills|technical skills|core competencies)",
    "summary": r"(summary|objective|profile|about me)",
    "projects": r"(projects|portfolio)",
    "certifications": r"(certifications|licenses|certificates)",
    "achievements": r"(achievements|awards|honors)",  # ← add this
}

def detect_sections(text: str) -> dict:
    lines = text.split("\n")
    sections = {}
    current_section = "header"
    buffer = []

    for line in lines:
        matched = False
        for section, pattern in SECTION_PATTERNS.items():
            if re.search(pattern, line.strip().lower()):
                if buffer:
                    sections[current_section] = "\n".join(buffer)
                current_section = section
                buffer = []
                matched = True
                break
        if not matched:
            buffer.append(line)

    sections[current_section] = "\n".join(buffer)
    return sections

if __name__ == "__main__":
    from extractor import extract_text
    from section_detector import detect_sections

    text = extract_text("sample_resume.pdf")
    sections = detect_sections(text)

    for name, content in sections.items():
        print(f"\n--- {name.upper()} ---")
        print(content[:300])
# ```

# Run it and **paste the section headers it detects** — something like:
# ```
# --- HEADER ---
# --- SUMMARY ---
# --- EXPERIENCE ---
# --- SKILLS ---

# add this temporarily at the bottom of section_detector.py
# temp test in section_detector.py
