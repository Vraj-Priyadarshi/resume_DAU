import { useState } from 'react';
import { parseResume } from '../api';
import { UploadZone, SkillCard, Loading, MetricCard } from '../components/ui';
import { Clock, Layers, Tag, Bot, Mail, Phone, User, Briefcase, GraduationCap, FolderOpen, Award } from 'lucide-react';

export default function ParseResume() {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState('technical');

  async function handleParse() {
    if (!file) return;
    setLoading(true); setError(null); setResult(null);
    try {
      const resp = await parseResume(file);
      setResult(resp);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }

  const d = result?.data;
  const parsed = d?.parsed || {};
  const skills = d?.normalized_skills || [];
  const sections = parsed.sections_detected || [];
  const latency = result?.latency_ms || 0;

  const techSkills = skills.filter(s => s.domain === 'Technical Skills');
  const softSkills = skills.filter(s => s.domain === 'Soft Skills');
  const otherSkills = skills.filter(s => s.domain !== 'Technical Skills' && s.domain !== 'Soft Skills');
  const tabSkills = tab === 'technical' ? techSkills : tab === 'soft' ? softSkills : otherSkills;

  return (
    <div className="max-w-5xl mx-auto px-8 py-10">
      <h1 className="text-3xl font-black gradient-text mb-1">Resume Parser</h1>
      <p className="text-sm text-muted mb-8">Upload a PDF resume to extract structured data with AI</p>

      {/* Upload */}
      <div className="mb-6">
        <UploadZone onSelect={setFile} file={file} onClear={() => { setFile(null); setResult(null); }} />
      </div>

      {!result && !loading && file && (
        <button onClick={handleParse}
          className="w-full py-3 bg-primary hover:bg-primary-dark rounded-xl font-semibold text-sm transition-all duration-300 hover:shadow-[0_0_30px_rgba(127,119,221,0.3)] mb-6">
          Parse Resume
        </button>
      )}

      {error && (
        <div className="glass-card rounded-xl p-4 border-accent-red/30 mb-6">
          <p className="text-sm text-accent-red">{error}</p>
          <p className="text-xs text-muted mt-1">Make sure the backend is running on port 8000</p>
        </div>
      )}

      {loading && <Loading text="Parsing resume with AI agents..." />}

      {d && (
        <div className="space-y-6 anim-fade-in-up">
          {/* Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <MetricCard value={`${latency}ms`} label="Latency" color="#7F77DD" />
            <MetricCard value={sections.length} label="Sections" color="#6EC6CA" />
            <MetricCard value={skills.length} label="Skills Found" color="#1D9E75" />
            <MetricCard value={d.agents_used?.length || 2} label="Agents Used" color="#E08D6D" />
          </div>

          {/* Candidate Card */}
          <div className="glass-card rounded-2xl p-6">
            <div className="flex items-start gap-4 mb-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 to-accent-teal/20 flex items-center justify-center">
                <User size={24} className="text-primary" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-foreground">{parsed.name || 'Unknown'}</h2>
                <div className="flex flex-wrap items-center gap-4 mt-1 text-sm text-muted">
                  {parsed.email && <span className="flex items-center gap-1"><Mail size={13} /> {parsed.email}</span>}
                  {parsed.phone && <span className="flex items-center gap-1"><Phone size={13} /> {parsed.phone}</span>}
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {sections.map(s => (
                <span key={s} className="px-3 py-1 rounded-lg bg-primary/[0.08] text-primary text-[11px] font-semibold border border-primary/20">
                  {s}
                </span>
              ))}
            </div>
          </div>

          {/* Skills */}
          <div>
            <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2"><Tag size={18} className="text-primary" /> Normalized Skills</h3>
            <div className="flex gap-1 mb-4 bg-dark-700/50 rounded-xl p-1 w-fit">
              {[
                { id: 'technical', label: `Technical (${techSkills.length})` },
                { id: 'soft', label: `Soft (${softSkills.length})` },
                { id: 'other', label: `Other (${otherSkills.length})` },
              ].map(t => (
                <button key={t.id} onClick={() => setTab(t.id)}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all duration-200
                    ${tab === t.id ? 'bg-primary/15 text-primary' : 'text-muted hover:text-foreground'}`}>
                  {t.label}
                </button>
              ))}
            </div>
            {tabSkills.length ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {tabSkills.map((sk, i) => <SkillCard key={i} skill={sk} />)}
              </div>
            ) : <p className="text-sm text-muted py-6 text-center">No skills in this category</p>}
          </div>

          {/* Experience */}
          <div>
            <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2"><Briefcase size={18} className="text-primary" /> Experience</h3>
            {(parsed.experience?.length) ? parsed.experience.map((exp, i) => (
              <div key={i} className="glass-card rounded-xl p-4 mb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-semibold text-sm text-foreground">{exp.title || '—'}</div>
                    <div className="text-xs text-muted mt-0.5">{exp.company || '—'}</div>
                  </div>
                  <span className="text-[11px] text-muted bg-white/[0.04] px-2.5 py-1 rounded-lg">{exp.duration || '—'}</span>
                </div>
                {exp.description && <p className="text-xs text-muted/80 mt-2 leading-relaxed line-clamp-3">{exp.description}</p>}
              </div>
            )) : <p className="text-sm text-muted py-4 text-center glass-card rounded-xl p-6">No experience entries — common for student/fresher resumes</p>}
          </div>

          {/* Education + Projects/Certs */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <h3 className="text-base font-bold text-foreground mb-3 flex items-center gap-2"><GraduationCap size={16} className="text-primary" /> Education</h3>
              {(parsed.education?.length) ? parsed.education.map((edu, i) => (
                <div key={i} className="glass-card rounded-xl p-4 mb-2">
                  <div className="font-semibold text-sm">{edu.degree || '—'}</div>
                  <div className="text-xs text-muted">{edu.institution || '—'} · {edu.year || '—'}</div>
                </div>
              )) : <p className="text-sm text-muted text-center py-4">No education data</p>}
            </div>
            <div>
              <h3 className="text-base font-bold text-foreground mb-3 flex items-center gap-2"><FolderOpen size={16} className="text-primary" /> Projects & Certifications</h3>
              {parsed.projects?.length > 0 && parsed.projects.map((p, i) => (
                <div key={i} className="flex items-center gap-2 py-1.5 text-sm text-muted">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary/60" />
                  {typeof p === 'string' ? p : p.name || JSON.stringify(p)}
                </div>
              ))}
              {parsed.certifications?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {parsed.certifications.map((c, i) => (
                    <span key={i} className="px-3 py-1 rounded-lg bg-accent-amber/[0.1] text-accent-amber text-[11px] font-semibold border border-accent-amber/20">
                      <Award size={10} className="inline mr-1" />{c}
                    </span>
                  ))}
                </div>
              )}
              {!parsed.projects?.length && !parsed.certifications?.length && <p className="text-sm text-muted text-center py-4">None detected</p>}
            </div>
          </div>

          {/* Raw JSON */}
          <details className="glass-card rounded-xl">
            <summary className="px-5 py-3 text-sm font-semibold text-muted cursor-pointer hover:text-foreground transition-colors">
              Raw API Response
            </summary>
            <pre className="px-5 pb-4 text-xs text-muted overflow-auto max-h-80">{JSON.stringify(result, null, 2)}</pre>
          </details>
        </div>
      )}
    </div>
  );
}
