from groq import Groq
import json
import os

client = Groq(api_key=os.environ.get("GROQ_API_KEY"))

PROMPT = """Extract structured data from this resume and return ONLY valid JSON with these fields:
{
  "name": "",
  "email": "",
  "phone": "",
  "skills": [],
  "experience": [{"title": "", "company": "", "duration": "", "description": ""}],
  "education": [{"degree": "", "institution": "", "year": ""}],
  "summary": "",
  "projects": [],
  "certifications": []
}
Return ONLY the JSON. No explanation, no markdown, no backticks.
Resume text:
"""

def extract_with_llm(text: str) -> dict:
    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",   # fast + accurate, great for structured extraction
        messages=[{"role": "user", "content": PROMPT + text}],
        temperature=0,                      # 0 = deterministic, better for JSON extraction
        max_tokens=1000,
    )
    raw = response.choices[0].message.content.strip()

    # safety net in case model wraps in ```json ... ```
    if raw.startswith("```"):
        raw = re.sub(r"```json|```", "", raw).strip()

    return json.loads(raw)

if __name__ == "__main__":
    from extractor import extract_text
    import re
    text = extract_text("sample_resume.pdf")
    result = extract_with_llm(text)
    print(json.dumps(result, indent=2))