import { useState } from 'react';
import { matchResume, scoreColor } from '../api';
import { UploadZone, Loading } from '../components/ui';
import { Trophy } from 'lucide-react';

export default function BatchProcess() {
  const [files, setFiles] = useState(null);
  const [jd, setJd] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);

  async function handleBatch() {
    if (!files?.length || !jd.trim()) return;
    setLoading(true); setError(null); setResults(null); setProgress(0);
    const out = [];
    for (let i = 0; i < files.length; i++) {
      try {
        const resp = await matchResume(files[i], jd);
        const d = resp.data || {};
        out.push({
          file: files[i].name,
          candidate: d.candidate || files[i].name,
          score: d.match_score || 0,
          rec: d.recommendation || '—',
          matched: (d.skill_overlap?.matched_skills || []).join(', '),
          missing: (d.skill_overlap?.missing_skills || []).join(', '),
          latency: resp.latency_ms || 0,
          ok: true,
        });
      } catch (e) {
        out.push({ file: files[i].name, candidate: files[i].name, score: 0, rec: 'Error', matched: '', missing: '', latency: 0, ok: false, err: e.message });
      }
      setProgress(Math.round(((i + 1) / files.length) * 100));
    }
    out.sort((a, b) => b.score - a.score);
    setResults(out);
    setLoading(false);
  }

  const top = results?.[0];

  return (
    <div className="max-w-5xl mx-auto px-8 py-10">
      <h1 className="text-3xl font-black gradient-text mb-1">Batch Resume Processor</h1>
      <p className="text-sm text-muted mb-8">Rank multiple candidates against one job description</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
        <div>
          <label className="text-sm font-semibold text-foreground mb-2 block">Resumes</label>
          <UploadZone onSelect={setFiles} file={files} onClear={() => setFiles(null)} multiple label="Upload multiple PDFs" />
        </div>
        <div>
          <label className="text-sm font-semibold text-foreground mb-2 block">Job Description</label>
          <textarea value={jd} onChange={e => setJd(e.target.value)} rows={8}
            placeholder="Paste the job description..."
            className="w-full bg-dark-700/60 border border-white/[0.06] rounded-2xl p-4 text-sm text-foreground placeholder-muted/50 resize-none focus:outline-none focus:border-primary/40 transition-colors" />
        </div>
      </div>

      {error && <div className="glass-card rounded-xl p-4 border-accent-red/30 mb-4"><p className="text-sm text-accent-red">{error}</p></div>}

      {!loading && !results && (
        <button onClick={handleBatch} disabled={!files?.length || !jd.trim()}
          className="w-full py-3.5 bg-primary hover:bg-primary-dark disabled:opacity-30 disabled:cursor-not-allowed rounded-xl font-semibold text-sm transition-all duration-300">
          Process Batch ({files?.length || 0} files)
        </button>
      )}

      {loading && (
        <div className="space-y-4">
          <div className="h-2 rounded-full bg-dark-600 overflow-hidden">
            <div className="h-full rounded-full bg-gradient-to-r from-primary to-accent-teal transition-all duration-500" style={{ width: `${progress}%` }} />
          </div>
          <p className="text-sm text-muted text-center">{progress}% — Processing resumes...</p>
        </div>
      )}

      {results && (
        <div className="space-y-6 anim-fade-in-up mt-6">
          <button onClick={() => { setResults(null); setFiles(null); }}
            className="text-xs text-muted hover:text-primary transition-colors">← New batch</button>

          {/* Top candidate */}
          {top && top.ok && (
            <div className="glass-card rounded-2xl p-6 border-accent-green/20" style={{ background: `linear-gradient(135deg, ${scoreColor(top.score)}08, transparent)` }}>
              <div className="flex items-center gap-3 mb-2 text-xs text-muted uppercase tracking-wider"><Trophy size={14} className="text-accent-amber" /> Top Candidate</div>
              <div className="text-2xl font-bold" style={{ color: scoreColor(top.score) }}>{top.candidate}</div>
              <div className="text-sm text-foreground mt-1">Score: <strong>{top.score}</strong> · {top.rec}</div>
              <div className="text-xs text-muted mt-2">Matched: {top.matched || 'None'}</div>
            </div>
          )}

          {/* Results table */}
          <div className="glass-card rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/[0.06]">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted">#</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted">Candidate</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted">Score</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted">Recommendation</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted">Matched</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted">Missing</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted">Latency</th>
                </tr>
              </thead>
              <tbody>
                {results.map((r, i) => (
                  <tr key={i} className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors">
                    <td className="px-5 py-3 text-muted">{i + 1}</td>
                    <td className="px-5 py-3 font-medium text-foreground">{r.candidate}</td>
                    <td className="px-5 py-3 font-bold" style={{ color: scoreColor(r.score) }}>{r.score}</td>
                    <td className="px-5 py-3">
                      <span className="px-2.5 py-1 rounded-md text-xs font-semibold border"
                        style={{ color: scoreColor(r.score), borderColor: `${scoreColor(r.score)}30`, background: `${scoreColor(r.score)}10` }}>
                        {r.rec}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-xs text-muted max-w-[150px] truncate">{r.matched || '—'}</td>
                    <td className="px-5 py-3 text-xs text-muted max-w-[150px] truncate">{r.missing || '—'}</td>
                    <td className="px-5 py-3 text-xs text-muted">{r.latency}ms</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
