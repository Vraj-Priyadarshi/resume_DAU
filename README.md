# ResumeAI — Multi-Agent Talent Intelligence System

> Built for hackathon — A production-ready architecture integrating a multi-agent AI resume parsing and matching system. 
> Features a FastAPI backend and a modern React + Tailwind CSS frontend that serves as an evaluation dashboard for visualizing agent status, parsing accuracy, and matching quality.

## Project Overview

This system takes a raw resume PDF and a job description, and outputs:
- A structured candidate profile (name, emails, skills, education, experience)
- Normalized skills mapped to a taxonomy with proficiency levels (Beginner / Intermediate / Expert)
- A semantic match score (0–100) and capability metrics against any job description
- Skill gap analysis with AI-generated upskilling recommendations

## Architecture & Tech Stack

The architecture is divided into three major layers replacing previously disconnected scripts:

1. **Frontend (React + Vite + Tailwind CSS)**: A modern, responsive dashboard for exploring the pipeline, uploading resumes, checking match scores, and visualizing parsed entities and metrics via Recharts.
2. **Backend (FastAPI)**: A high-performance REST API orchestrating the multi-agent AI processes, managing file uploads, and tracking latency.
3. **Multi-Agent Machine Learning Pipeline**: 
   - **Agent 1 (Parser)**: NLP & LLM-based Resume Extraction (spaCy + LLaMA 3.3 70B via Groq).
   - **Agent 2 (Normalizer)**: Fuzzy & Semantic Skill Matching (RapidFuzz + `all-MiniLM-L6-v2`).
   - **Agent 3 (Matcher)**: Job Matching & Gap Analysis (Cosine Similarity with `all-mpnet-base-v2` + Groq LLM).

---

## 1. The Backend (FastAPI)

The backend (`backend/main.py`) exposes the multi-agent ML pipeline as a set of robust REST endpoints.

**Key Endpoints:**
- `GET /api/v1/health`: Returns API health, list of agents, and loaded models.
- `POST /api/v1/parse`: Uploads a resume PDF, triggers Section 1 (Extraction) and Section 2 (Normalization). Returns structured JSON with latency metrics.
- `POST /api/v1/match`: Uploads a resume PDF and Job Description text. Runs the full 3-agent pipeline and returns a semantic match score and gap analysis.
- `POST /api/v1/parse/batch`: Batch process multiple resumes concurrently.
- `GET /api/v1/skills/taxonomy`: Fetch the skill taxonomy base used for fuzzy/semantic skill matching.

**How to Run:**
```bash
uvicorn backend.main:app --reload --port 8000
```
API Documentation (Swagger UI) is automatically available at `http://localhost:8000/docs`.

---

## 2. The Frontend (React + Tailwind CSS)

The frontend is a modern Single Page Application (SPA) built with React, Vite, and styled with Tailwind CSS. It is designed for hackathon judges to visualize the capabilities of the pipeline interactively.

**Design & Features:**
- **Modern UI Components**: Built using React and styled with utility-first Tailwind CSS classes for a sleek, responsive design.
- **Icons & Data Visualization**: Utilizes `lucide-react` for crisp icons and `recharts` for charting capability metrics and overall match scores.
- **Latency & Agent Tracking**: Real-time display of which ML agents were used and how long each operation took per request.
- **Visualizations**: Interactive file uploaders, progress indicators, structured data tables, and metrics widgets across different routed pages.

**Pages (via React Router):**
- **Home**: Project overview and architecture breakdown.
- **Parse Resume**: Upload a PDF and see the raw parsed entities alongside the standardized/normalized skills.
- **Match to Job**: Provide a resume and a specific JD to calculate an overall fit score and identify missing skills.
- **Skill Taxonomy**: Browse through the canonical taxonomy database and explore standard skill categories.

**How to Run:**
```bash
cd frontend
npm install
npm run dev
```
The app will typically be available at `http://localhost:5173`. (Note: Make sure the FastAPI backend is running first so the UI can connect to it).

---

## 3. The Multi-Agent Models & Pipeline

### Section 1 — Resume Parsing Agent
- **Goal**: Convert a raw unstructured PDF into a well-defined structured JSON object.
- **How it works**: Uses PyMuPDF (`fitz`) for text extraction and cleans artifacts. It then runs SpaCy NER (`en_core_web_sm`) in parallel with Groq's `llama-3.3-70b-versatile` to extract structured entities (name, skills, education, projects). A merger script combines the reliable entities of NER with the deep comprehension of the LLM.

### Section 2 — Skill Normalization Agent
- **Goal**: Standardize wild-card extracted skills into a canonical taxonomy (e.g., standardizing "React.js" and "ReactJS" strictly to "React") and estimate proficiency.
- **How it works**: Uses a mix of Fuzzy String Matching (`RapidFuzz.token_sort_ratio`) and Semantic Encoding Matching (`sentence-transformers/all-MiniLM-L6-v2`) against a core technology taxonomy. Afterward, it searches the candidate's parsed experience text and uses LLM routing to determine context-based proficiency (Beginner/Intermediate/Expert).

### Section 3 — Semantic Job Matching Agent
- **Goal**: Compare the normalized candidate against a specific Job Description (JD) text mathematically.
- **How it works**: Creates high-dimensional text embeddings using `all-mpnet-base-v2` for both the candidate's summarized skills and the JD. Calculates set overlap and vector cosine similarity to land on a weighted match score (0-100). A final gap analysis prompts the LLM with missing skills to generate targeted upskilling learning paths and estimated times.

---

## Results & Capabilities Achieved

1. **Lightning Fast Inference**: By routing heavy generative LLM tasks to Groq and managing parallel workflows via `concurrent.futures`, the pipeline can fully process and score a resume in ~2-3 seconds from start to finish.
2. **Robust Skill Resolution**: Solves the "React" vs "ReactJS" vs "React.js" matching bottleneck by fusing syntactic rapid string matching and pure semantic vector-space distance, yielding extremely high normalization confidence.
3. **Scalable Microservices**: Migrated from loose python scripts to a strict FastAPI app. It exposes standardized payloads, handles CORS, and includes concurrent batch parsing capable of handling dozens of resumes for bulk ATS ranking.
4. **Interactive Dashboard View**: Clean, modular React interface makes evaluating NER outcomes, LLM skill normalization, and missing capability scores completely transparent to users and judges.

---

## Installation & Setup

### 1. Backend Setup

```bash
# Clone the repository
cd DAU

# Create and activate a Virtual Environment
python -m venv venv

# Windows
venv\Scripts\activate
# Mac/Linux
source venv/bin/activate

# Install Dependencies
pip install fastapi uvicorn python-multipart
pip install pymupdf spacy rapidfuzz sentence-transformers groq numpy

# Download SpaCy Core NLP Model
python -m spacy download en_core_web_sm

# Set Groq API Key
# Windows
set GROQ_API_KEY=your_groq_api_key_here
# Mac/Linux
export GROQ_API_KEY="your_groq_api_key_here"

# Run the backend
uvicorn backend.main:app --reload --port 8000
```

### 2. Frontend Setup

Optionally in a new terminal prompt:
```bash
cd DAU/frontend

# Install node modules
npm install

# Start Vite development server
npm run dev
```
