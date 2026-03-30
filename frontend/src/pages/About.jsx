import { useState } from 'react';
import { healthCheck } from '../api';
import { Brain, Sparkles, Target, CheckCircle } from 'lucide-react';

const agents = [
  {
    icon: Brain, title: 'Resume Parser', color: '#7F77DD',
    desc: 'Reads your resume, understands its structure, and extracts all key information — contact details, skills, experience, and education.',
    bullets: ['Reads PDF documents', 'Identifies resume sections', 'Extracts structured data', 'Works with any format'],
  },
  {
    icon: Sparkles, title: 'Skill Normalizer', color: '#6EC6CA',
    desc: 'Understands that "React.js" and "ReactJS" are the same skill. Maps every skill to a standard taxonomy with confidence scoring.',
    bullets: ['Normalizes skill names', 'Categorizes by domain', 'Estimates proficiency', 'Confidence scoring'],
  },
  {
    icon: Target, title: 'Job Matcher', color: '#E08D6D',
    desc: 'Compares your skills against job requirements using AI. Identifies gaps and recommends exactly what to learn next.',
    bullets: ['Semantic skill matching', 'Gap identification', 'Score calculation', 'Upskilling recommendations'],
  },
];

const checks = [
  'AI-powered resume parsing from PDF',
  'Intelligent skill normalization with confidence scores',
  'Semantic job matching with explainable scoring',
  'Multi-agent pipeline with 3 specialized AI agents',
  'REST API with full OpenAPI documentation',
  'Gap analysis with personalized upskilling paths',
  'Batch processing for multiple candidates',
  'End-to-end latency under 10 seconds',
];

export default function About() {
  const [health, setHealth] = useState(null);
  const [checking, setChecking] = useState(false);

  async function check() {
    setChecking(true);
    setHealth(await healthCheck());
    setChecking(false);
  }

  return (
    <div className="max-w-4xl mx-auto px-8 py-10">
      <h1 className="text-3xl font-black gradient-text mb-2">About ResumeAI</h1>
      <p className="text-muted mb-10 max-w-xl leading-relaxed">
        An AI-powered platform that understands resumes the way a human recruiter would —
        but faster, more consistent, and with data-driven insights.
      </p>

      {/* Agent cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-12">
        {agents.map((a, i) => (
          <div key={i} className="glass-card rounded-2xl p-6 hover:translate-y-[-4px] transition-all duration-300" style={{ borderColor: `${a.color}20` }}>
            <div className="w-11 h-11 rounded-xl mb-4 flex items-center justify-center" style={{ background: `${a.color}12` }}>
              <a.icon size={22} style={{ color: a.color }} />
            </div>
            <h3 className="font-bold text-foreground mb-2">{a.title}</h3>
            <p className="text-sm text-muted leading-relaxed mb-4">{a.desc}</p>
            <ul className="space-y-1.5">
              {a.bullets.map((b, j) => (
                <li key={j} className="flex items-center gap-2 text-xs text-muted">
                  <div className="w-1 h-1 rounded-full flex-shrink-0" style={{ background: a.color }} />
                  {b}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Tech stack */}
      <h2 className="text-lg font-bold text-foreground mb-4">Technology</h2>
      <div className="glass-card rounded-xl overflow-hidden mb-10">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-white/[0.06]">
            <th className="text-left px-5 py-3 text-xs font-semibold text-muted">Layer</th>
            <th className="text-left px-5 py-3 text-xs font-semibold text-muted">Technology</th>
            <th className="text-left px-5 py-3 text-xs font-semibold text-muted">Purpose</th>
          </tr></thead>
          <tbody>
            {[
              ['AI Engine', 'LLaMA 3.3 70B via Groq', 'Core intelligence for extraction & analysis'],
              ['NLP', 'spaCy', 'Named entity recognition'],
              ['Matching', 'Sentence Transformers', 'Semantic similarity computation'],
              ['API', 'FastAPI', 'High-performance REST API'],
              ['Frontend', 'React + Tailwind', 'Modern interactive interface'],
            ].map(([l, t, p], i) => (
              <tr key={i} className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors">
                <td className="px-5 py-2.5 font-medium text-foreground">{l}</td>
                <td className="px-5 py-2.5 text-primary/80 text-xs">{t}</td>
                <td className="px-5 py-2.5 text-muted text-xs">{p}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Capabilities */}
      <h2 className="text-lg font-bold text-foreground mb-4">Capabilities</h2>
      <div className="glass-card rounded-2xl p-6 mb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-y-3 gap-x-8">
          {checks.map((c, i) => (
            <div key={i} className="flex items-center gap-2.5 text-sm">
              <CheckCircle size={15} className="text-accent-green flex-shrink-0" />
              <span className="text-muted">{c}</span>
            </div>
          ))}
        </div>
      </div>

      {/* API Health */}
      <h2 className="text-lg font-bold text-foreground mb-4">API Status</h2>
      <button onClick={check} disabled={checking}
        className="px-6 py-2.5 bg-primary/10 hover:bg-primary/20 text-primary rounded-xl text-sm font-semibold border border-primary/20 transition-all duration-200 mb-4">
        {checking ? 'Checking...' : 'Check API Health'}
      </button>
      {health && (
        <div className="glass-card rounded-xl p-5 mt-3">
          <pre className="text-xs text-muted">{JSON.stringify(health, null, 2)}</pre>
        </div>
      )}
      {health === null && !checking && (
        <p className="text-sm text-muted mt-2">Click the button above to check API status</p>
      )}
    </div>
  );
}
