import fitz
import re
from docx import Document

def clean_text(text: str) -> str:
    text = re.sub(r"\(cid:\d+\)", "", text)
    text = re.sub(r"[^\x00-\x7F]+", " ", text)  # remove non-ASCII
    text = re.sub(r" +", " ", text)              # normalize spaces only, NOT newlines
    return text.strip()

def extract_text(file_path: str) -> str:
    if file_path.endswith(".pdf"):
        doc = fitz.open(file_path)
        pages = []
        for page in doc:
            raw = page.get_text()              # preserves \n naturally
            pages.append(clean_text(raw))
        return "\n".join(pages)

    elif file_path.endswith(".docx"):
        doc = Document(file_path)
        return "\n".join(p.text for p in doc.paragraphs)

    else:
        with open(file_path, "r") as f:
            return f.read()

if __name__ == "__main__":
    text = extract_text("sample_resume.pdf")
    print("Total lines:", len(text.split("\n")))
    print(repr(text[:500]))