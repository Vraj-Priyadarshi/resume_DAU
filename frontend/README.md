# ResumeAI — Frontend

> Multi-Agent Talent Intelligence Dashboard built with Streamlit.

## Quick Start

### 1. Start the Backend
```bash
cd DAU
uvicorn backend.main:app --reload --port 8000
```
The API will be available at `http://localhost:8000` with docs at `http://localhost:8000/docs`.

### 2. Start the Frontend
```bash
cd DAU
streamlit run frontend/app.py
```
The dashboard will open at `http://localhost:8501`.

## Pages

| Page | Description |
|------|-------------|
| **Home** | Pipeline overview, agent descriptions, capability metrics |
| **Parse Resume** | Upload PDF → structured parsing + skill normalization |
| **Match to Job** | Resume + JD → semantic match score + gap analysis |
| **Batch Process** | Multiple resumes ranked against one JD |
| **Skill Taxonomy** | Browse the canonical skill database (60+ skills) |
| **About** | Architecture, tech stack, evaluation criteria |

## Requirements

```
streamlit>=1.28.0
requests>=2.31.0
pandas>=2.0.0
```

## Environment

The frontend expects the backend running at `http://localhost:8000`. 
If the API is offline, a red status indicator appears in the sidebar 
with instructions to start the backend.

## Theme

Dark theme is configured in `.streamlit/config.toml`:
- Background: `#0F0F13`
- Primary: `#7F77DD`
- Text: `#E8E6F0`
- Font: Inter (loaded via Google Fonts CDN)
