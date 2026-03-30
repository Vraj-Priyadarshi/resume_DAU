# skill_normalizer/gap_analyzer.py

from groq import Groq
import json, re, os, sys

sys.path.append(os.path.join(os.path.dirname(__file__), ".."))

groq_client = Groq(api_key=os.environ.get("GROQ_API_KEY"))

def analyze_gaps(missing_skills: list, candidate_profile: dict) -> dict:
    if not missing_skills:
        return {"gaps": [], "upskilling_paths": []}

    prompt = f"""You are a career advisor. A candidate is missing these skills for a job:
Missing skills: {missing_skills}

Candidate background: {candidate_profile.get('summary', 'Not provided')}
Candidate current skills: {[s['canonical'] if isinstance(s, dict) else s for s in candidate_profile.get('skills', [])]}

Return ONLY valid JSON:
{{
  "gaps": [
    {{
      "skill": "skill name",
      "priority": "High/Medium/Low",
      "reason": "why this matters for the role"
    }}
  ],
  "upskilling_paths": [
    {{
      "skill": "skill name",
      "recommended_resource": "specific course or resource name",
      "estimated_time": "e.g. 2 weeks"
    }}
  ]
}}
Return ONLY JSON. No markdown, no explanation."""

    for attempt in range(2):
        try:
            response = groq_client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=[{"role": "user", "content": prompt}],
                temperature=0,
                max_tokens=800
            )
            raw = response.choices[0].message.content.strip()
            if raw.startswith("```"):
                raw = re.sub(r"```json|```", "", raw).strip()

            # Fix common JSON issues: trailing commas before } or ]
            raw = re.sub(r",\s*([}\]])", r"\1", raw)

            return json.loads(raw)
        except (json.JSONDecodeError, Exception) as e:
            if attempt == 0:
                continue  # retry once
            # Final fallback: return structured gaps without LLM analysis
            return {
                "gaps": [
                    {"skill": s, "priority": "Medium", "reason": "Required by job description"}
                    for s in missing_skills
                ],
                "upskilling_paths": []
            }