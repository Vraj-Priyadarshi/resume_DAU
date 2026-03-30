import { useState, useRef } from 'react';
import { Upload, X, FileText, Loader2 } from 'lucide-react';
import { scoreColor } from '../api';

/* ═══════════ Score Circle ═══════════ */
export function ScoreCircle({ score, size = 160 }) {
  const r = 42, c = 2 * Math.PI * r, off = c - (score / 100) * c, col = scoreColor(score);
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="transform -rotate-90" style={{ width: size, height: size }}>
        <circle cx="50" cy="50" r={r} fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="7" />
        <circle cx="50" cy="50" r={r} fill="none" stroke={col} strokeWidth="7" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={off} className="anim-score"
          style={{ filter: `drop-shadow(0 0 10px ${col}50)` }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-5xl font-black" style={{ color: col }}>{score}</span>
        <span className="text-[11px] text-muted mt-0.5 font-medium">MATCH SCORE</span>
      </div>
    </div>
  );
}

/* ═══════════ Upload Zone ═══════════ */
export function UploadZone({ onSelect, file, onClear, multiple = false, label = 'Upload PDF Resume' }) {
  const [over, setOver] = useState(false);
  const ref = useRef();

  const onDrop = e => { 
    e.preventDefault(); setOver(false); 
    const f = Array.from(e.dataTransfer.files); 
    onSelect(multiple ? (file ? [...file, ...f] : f) : f[0]); 
  };
  const onChange = e => { 
    const f = Array.from(e.target.files); 
    onSelect(multiple ? (file ? [...file, ...f] : f) : f[0]); 
    e.target.value = ''; 
  };

  if (file && !multiple) {
    return (
      <div className="glass-card rounded-2xl p-5 flex items-center gap-4">
        <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center">
          <FileText size={20} className="text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-semibold text-foreground truncate">{file.name}</div>
          <div className="text-xs text-muted">{(file.size / 1024).toFixed(1)} KB · PDF</div>
        </div>
        <button onClick={() => { onClear?.(); }} className="p-2 rounded-lg hover:bg-white/5 text-muted hover:text-accent-red transition-colors">
          <X size={16} />
        </button>
      </div>
    );
  }

  if (multiple && file?.length > 0) {
    return (
      <div className="glass-card rounded-2xl p-5">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-semibold">{file.length} file{file.length > 1 ? 's' : ''} selected</span>
          <button onClick={onClear} className="text-xs text-muted hover:text-accent-red transition-colors">Clear all</button>
        </div>
        {file.map((f, i) => (
          <div key={i} className="flex items-center gap-2 py-1.5 text-xs text-muted">
            <FileText size={14} className="text-primary/60" /><span className="truncate">{f.name}</span>
          </div>
        ))}
        <button onClick={() => ref.current?.click()} className="mt-3 text-xs text-primary hover:text-primary-light transition-colors">+ Add more</button>
        <input ref={ref} type="file" accept=".pdf" multiple className="hidden" onChange={onChange} />
      </div>
    );
  }

  return (
    <div className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-300
      ${over ? 'border-primary bg-primary/[0.04]' : 'border-white/[0.1] hover:border-primary/40 hover:bg-white/[0.01]'}`}
      onClick={() => ref.current?.click()}
      onDragOver={e => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)} onDrop={onDrop}>
      <input ref={ref} type="file" accept=".pdf" multiple={multiple} className="hidden" onChange={onChange} />
      <Upload size={36} className="mx-auto text-muted mb-3" />
      <div className="text-sm font-semibold text-foreground mb-1">{label}</div>
      <div className="text-xs text-muted">Drag & drop or click to browse · PDF only</div>
    </div>
  );
}

/* ═══════════ Skill Pill ═══════════ */
export function SkillPill({ name, color = '#7F77DD' }) {
  return (
    <span className="inline-block px-3.5 py-1.5 rounded-full text-xs font-semibold transition-transform hover:scale-105 border"
      style={{ color, borderColor: color, background: `${color}18` }}>
      {name}
    </span>
  );
}

/* ═══════════ Proficiency Badge ═══════════ */
export function ProfBadge({ level }) {
  const c = { Expert: '#1D9E75', Intermediate: '#EF9F27', Beginner: '#8B87A3', Unknown: '#555' }[level] || '#555';
  return <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border"
    style={{ color: c, borderColor: `${c}40`, background: `${c}12` }}>{level}</span>;
}

/* ═══════════ Priority Badge ═══════════ */
export function PriorityBadge({ level }) {
  const c = { High: '#E24B4A', Medium: '#EF9F27', Low: '#8B87A3' }[level] || '#555';
  return <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md border"
    style={{ color: c, borderColor: `${c}40`, background: `${c}15` }}>{level}</span>;
}

/* ═══════════ Skill Card ═══════════ */
export function SkillCard({ skill }) {
  const { canonical, original, category, proficiency, confidence = 0 } = skill;
  const pct = Math.round(confidence * 100);
  const barCol = pct >= 80 ? '#1D9E75' : pct >= 50 ? '#EF9F27' : '#7F77DD';
  return (
    <div className="glass-card rounded-xl p-4 hover:translate-y-[-2px] transition-all duration-300">
      <div className="flex items-start justify-between gap-2 mb-2">
        <span className="font-bold text-sm text-foreground leading-tight">{canonical}</span>
        <ProfBadge level={proficiency} />
      </div>
      <div className="text-[11px] text-muted mb-1">
        {original !== canonical && <span className="mr-2">from: {original}</span>}
        <span className="px-1.5 py-0.5 rounded bg-primary/[0.08] text-primary/80 text-[10px]">{category}</span>
      </div>
      <div className="h-1.5 rounded-full bg-white/[0.06] mt-3 overflow-hidden">
        <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: barCol }} />
      </div>
      <div className="text-[10px] text-muted mt-1">{pct}% confidence</div>
    </div>
  );
}

/* ═══════════ Metric Card ═══════════ */
export function MetricCard({ icon, value, label, color = '#7F77DD' }) {
  return (
    <div className="glass-card rounded-xl px-5 py-4 text-center">
      <div className="text-2xl font-black mb-0.5" style={{ color }}>{value}</div>
      <div className="text-[11px] text-muted font-medium">{label}</div>
    </div>
  );
}

/* ═══════════ Loading Overlay ═══════════ */
export function Loading({ text = 'Processing...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <Loader2 size={40} className="text-primary animate-spin" />
      <div className="text-sm text-muted animate-pulse">{text}</div>
    </div>
  );
}

/* ═══════════ Section Title ═══════════ */
export function SectionTitle({ children, sub }) {
  return (
    <div className="mb-6">
      <h2 className="text-xl font-bold text-foreground">{children}</h2>
      {sub && <p className="text-sm text-muted mt-1">{sub}</p>}
    </div>
  );
}
