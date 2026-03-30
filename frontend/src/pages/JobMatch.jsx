import { useState } from 'react';
import { matchResume, scoreColor } from '../api';
import { UploadZone, ScoreCircle, SkillPill, SkillCard, PriorityBadge, Loading, MetricCard } from '../components/ui';
import { ArrowRight, CheckCircle2, XCircle, Lightbulb, BarChart3, Tag } from 'lucide-react';

export default function JobMatch() {
  const [file, setFile] = useState(null);
  const [jd, setJd] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [skillTab, setSkillTab] = useState('technical');

  async function handleMatch() {
    if (!file || !jd.trim()) return;
    setLoading(true); setError(null); setResult(null);
    try { setResult(await matchResume(file, jd)); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }

  const d = result?.data;
  const latency = result?.latency_ms || 0;
  const score = d?.match_score || 0;
  const rec = d?.recommendation || '';
  const cos = d?.cosine_similarity || 0;
  const ov = d?.skill_overlap || {};
  const matched = ov.matched_skills || [];
  const missing = ov.missing_skills || [];
  const extra = ov.extra_skills || [];
  const overlapPct = Math.round((ov.overlap_score || 0) * 100);
  const jdSkills = d?.jd_skills_required || [];
  const gaps = d?.gap_analysis?.gaps || [];
  const upskill = d?.gap_analysis?.upskilling_paths || [];
  const normSkills = d?.normalized_skills || [];
  const col = scoreColor(score);

  const tech = normSkills.filter(s => s.domain === 'Technical Skills');
  const soft = normSkills.filter(s => s.domain === 'Soft Skills');
  const other = normSkills.filter(s => !['Technical Skills', 'Soft Skills'].includes(s.domain));
  const tabData = skillTab === 'technical' ? tech : skillTab === 'soft' ? soft : other;

  // Reverse-engineer experience score
  const expScore = score > 0 ? Math.max(0, Math.min(1, (score / 100 - cos * 0.4 - (ov.overlap_score || 0) * 0.4) / 0.2)) : 0;

  return (
    <div className="max-w-5xl mx-auto px-8 py-10">
      <h1 className="text-3xl font-black gradient-text mb-1">Job Match Analyzer</h1>
      <p className="text-sm text-muted mb-8">AI-powered semantic matching across 3 specialized agents</p>

      {/* Input area */}
      {!result && !loading && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
            <div>
              <label className="text-sm font-semibold text-foreground mb-2 block">Resume</label>
              <UploadZone onSelect={setFile} file={file} onClear={() => setFile(null)} />
            </div>
            <div>
              <label className="text-sm font-semibold text-foreground mb-2 block">Job Description</label>
              <textarea value={jd} onChange={e => setJd(e.target.value)} rows={8}
                placeholder="Paste the full job description here..."
                className="w-full bg-dark-700/60 border border-white/[0.06] rounded-2xl p-4 text-sm text-foreground placeholder-muted/50 resize-none focus:outline-none focus:border-primary/40 transition-colors" />
              <p className="text-[11px] text-muted mt-1.5">AI will extract required skills automatically</p>
            </div>
          </div>

          {error && (
            <div className="glass-card rounded-xl p-4 border-accent-red/30 mb-4">
              <p className="text-sm text-accent-red">{error}</p>
            </div>
          )}

          <button onClick={handleMatch} disabled={!file || !jd.trim()}
            className="w-full py-3.5 bg-primary hover:bg-primary-dark disabled:opacity-30 disabled:cursor-not-allowed rounded-xl font-semibold text-sm transition-all duration-300 hover:shadow-[0_0_30px_rgba(127,119,221,0.3)] flex items-center justify-center gap-2">
            Analyze Match <ArrowRight size={16} />
          </button>
        </>
      )}

      {loading && <Loading text="Running 3-agent pipeline: parse → normalize → match..." />}

      {d && (
        <div className="space-y-8 anim-fade-in-up">
          {/* Back button */}
          <button onClick={() => { setResult(null); setError(null); }}
            className="text-xs text-muted hover:text-primary transition-colors">← New analysis</button>

          {/* Score Hero */}
          <div className="text-center py-6">
            <ScoreCircle score={score} size={180} />
            <div className="mt-5">
              <span className="px-5 py-2 rounded-full text-sm font-bold border"
                style={{ color: col, borderColor: col, background: `${col}15` }}>
                {rec}
              </span>
            </div>
            <div className="flex items-center justify-center gap-8 mt-8">
              <MetricCard value={`${Math.round(cos * 100)}%`} label="Semantic Similarity" color="#7F77DD" />
              <MetricCard value={`${overlapPct}%`} label="Skill Overlap" color="#6EC6CA" />
              <MetricCard value={`${latency}ms`} label="Latency" color="#E08D6D" />
            </div>
          </div>

          {/* Skills Comparison */}
          <div>
            <h3 className="text-lg font-bold text-foreground mb-5">Skills Comparison</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="glass-card rounded-2xl p-5">
                <div className="flex items-center gap-2 mb-4">
                  <CheckCircle2 size={16} className="text-accent-green" />
                  <span className="text-sm font-bold text-foreground">Matched Skills</span>
                  <span className="text-xs text-muted ml-auto">{matched.length}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {matched.length ? matched.map(s => <SkillPill key={s} name={s} color="#1D9E75" />) :
                    <p className="text-xs text-muted">No matches</p>}
                </div>
              </div>
              <div className="glass-card rounded-2xl p-5">
                <div className="flex items-center gap-2 mb-4">
                  <XCircle size={16} className="text-accent-red" />
                  <span className="text-sm font-bold text-foreground">Missing Skills</span>
                  <span className="text-xs text-muted ml-auto">{missing.length}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {missing.length ? missing.map(s => <SkillPill key={s} name={s} color="#E24B4A" />) :
                    <p className="text-xs text-accent-green font-medium">Full coverage!</p>}
                </div>
              </div>
            </div>
          </div>

          {/* Extra Skills */}
          {extra.length > 0 && (
            <div className="glass-card rounded-2xl p-5 border-accent-teal/20">
              <div className="flex items-start gap-3">
                <Lightbulb size={18} className="text-accent-teal mt-0.5" />
                <div>
                  <div className="text-sm font-semibold text-foreground mb-1">
                    {extra.length} additional skill{extra.length > 1 ? 's' : ''} beyond JD requirements
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {extra.map(s => <SkillPill key={s} name={s} color="#6EC6CA" />)}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* JD Required Skills */}
          <div>
            <h3 className="text-sm font-bold text-foreground mb-3">JD Required Skills</h3>
            <div className="flex flex-wrap gap-1.5">
              {jdSkills.map(s => (
                <span key={s} className="px-3 py-1.5 rounded-full text-xs font-medium text-muted border border-white/[0.08] bg-white/[0.02]">{s}</span>
              ))}
            </div>
          </div>

          {/* Gap Analysis */}
          {gaps.length > 0 && (
            <div>
              <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                <BarChart3 size={18} className="text-primary" /> Gap Analysis
              </h3>
              <div className="space-y-3">
                {gaps.map((g, i) => (
                  <div key={i} className="glass-card rounded-xl p-4 flex items-start gap-3">
                    <PriorityBadge level={g.priority} />
                    <div>
                      <div className="text-sm font-bold text-foreground">{g.skill}</div>
                      <div className="text-xs text-muted mt-1 leading-relaxed">{g.reason}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Upskilling Table */}
          {upskill.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-foreground mb-3">Upskilling Recommendations</h3>
              <div className="glass-card rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/[0.06]">
                      <th className="text-left px-5 py-3 text-xs font-semibold text-muted">Skill</th>
                      <th className="text-left px-5 py-3 text-xs font-semibold text-muted">Resource</th>
                      <th className="text-left px-5 py-3 text-xs font-semibold text-muted">Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {upskill.map((u, i) => (
                      <tr key={i} className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors">
                        <td className="px-5 py-3 font-medium text-foreground">{u.skill}</td>
                        <td className="px-5 py-3 text-muted">{u.recommended_resource}</td>
                        <td className="px-5 py-3 text-muted">{u.estimated_time}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Candidate Skills Profile */}
          {normSkills.length > 0 && (
            <details className="group">
              <summary className="text-sm font-bold text-foreground mb-4 cursor-pointer flex items-center gap-2 hover:text-primary transition-colors">
                <Tag size={16} /> Full Candidate Skill Profile
              </summary>
              <div className="mt-3">
                <div className="flex gap-1 mb-4 bg-dark-700/50 rounded-xl p-1 w-fit">
                  {[{ id: 'technical', n: tech.length }, { id: 'soft', n: soft.length }, { id: 'other', n: other.length }].map(t => (
                    <button key={t.id} onClick={() => setSkillTab(t.id)}
                      className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${skillTab === t.id ? 'bg-primary/15 text-primary' : 'text-muted hover:text-foreground'}`}>
                      {t.id.charAt(0).toUpperCase() + t.id.slice(1)} ({t.n})
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {tabData.map((sk, i) => <SkillCard key={i} skill={sk} />)}
                </div>
              </div>
            </details>
          )}

          {/* Score Breakdown */}
          <details className="glass-card rounded-xl">
            <summary className="px-5 py-3 text-sm font-semibold text-muted cursor-pointer hover:text-foreground transition-colors">
              How This Score Was Calculated
            </summary>
            <div className="px-5 pb-5">
              <div className="bg-dark-800 rounded-xl p-4 font-mono text-xs text-muted mb-4">
                score = (cosine × 0.40) + (overlap × 0.40) + (experience × 0.20)
              </div>
              <table className="w-full text-sm">
                <thead><tr className="text-xs text-muted">
                  <th className="text-left pb-2">Component</th><th className="text-left pb-2">Weight</th>
                  <th className="text-left pb-2">Value</th><th className="text-left pb-2">Contribution</th>
                </tr></thead>
                <tbody className="text-foreground">
                  <tr><td className="py-1.5">Cosine Similarity</td><td>40%</td><td>{cos.toFixed(3)}</td><td>{(cos * 40).toFixed(1)}</td></tr>
                  <tr><td className="py-1.5">Skill Overlap</td><td>40%</td><td>{(ov.overlap_score || 0).toFixed(3)}</td><td>{((ov.overlap_score || 0) * 40).toFixed(1)}</td></tr>
                  <tr><td className="py-1.5">Experience Score</td><td>20%</td><td>{expScore.toFixed(3)}</td><td>{(expScore * 20).toFixed(1)}</td></tr>
                  <tr className="font-bold border-t border-white/[0.06]"><td className="pt-2">Final Score</td><td></td><td></td><td>{score}</td></tr>
                </tbody>
              </table>
            </div>
          </details>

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
