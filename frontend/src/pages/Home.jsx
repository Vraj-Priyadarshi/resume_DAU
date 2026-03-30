import { useNavigate } from 'react-router-dom';
import { Upload, ArrowRight, Zap, Brain, Target, ChevronRight, Sparkles } from 'lucide-react';

const steps = [
  { icon: Upload, label: 'Upload PDF', color: '#8B87A3' },
  { icon: Brain, label: 'AI Parsing', color: '#7F77DD' },
  { icon: Sparkles, label: 'Normalize', color: '#6EC6CA' },
  { icon: Target, label: 'Match', color: '#E08D6D' },
  { icon: Zap, label: 'Insights', color: '#1D9E75' },
];

const features = [
  { title: '3 AI Agents', desc: 'Specialized agents for parsing, skill normalization, and intelligent job matching work together seamlessly.', color: '#7F77DD' },
  { title: 'Instant Analysis', desc: 'Get detailed match scores, skill breakdowns, and gap analysis in seconds — not minutes.', color: '#6EC6CA' },
  { title: 'Smart Matching', desc: 'AI understands skill semantics. "React.js" matches "React" — because context matters.', color: '#1D9E75' },
];

export default function Home() {
  const nav = useNavigate();
  return (
    <div className="relative min-h-screen">
      {/* Background glows */}
      <div className="absolute top-[-10%] left-1/2 -translate-x-1/2 w-[700px] h-[500px] bg-primary/[0.06] rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-[40%] right-0 w-[400px] h-[400px] bg-accent-teal/[0.04] rounded-full blur-[120px] pointer-events-none" />

      {/* Hero */}
      <section className="relative pt-24 pb-16 px-8 text-center max-w-4xl mx-auto">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/[0.08] border border-primary/20 text-primary text-xs font-semibold mb-8 anim-fade-in-up">
          <Zap size={13} />
          <span>AI-Powered Resume Intelligence</span>
        </div>

        <h1 className="text-5xl md:text-6xl font-black gradient-text mb-5 leading-[1.1] anim-fade-in-up delay-1">
          Smart Resume Analysis<br />& Job Matching
        </h1>

        <p className="text-lg text-muted max-w-xl mx-auto mb-10 leading-relaxed anim-fade-in-up delay-2">
          Upload your resume, paste a job description, and get instant AI-powered insights —
          match scores, skill gaps, and personalized recommendations.
        </p>

        <div className="flex items-center justify-center gap-4 anim-fade-in-up delay-3">
          <button onClick={() => nav('/parse')}
            className="px-7 py-3 bg-primary hover:bg-primary-dark rounded-xl font-semibold text-sm transition-all duration-300 hover:shadow-[0_0_30px_rgba(127,119,221,0.3)] flex items-center gap-2">
            <Upload size={16} /> Upload Resume
          </button>
          <button onClick={() => nav('/match')}
            className="px-7 py-3 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] hover:border-primary/30 rounded-xl font-semibold text-sm transition-all duration-300 flex items-center gap-2">
            <Target size={16} /> Try Job Match
          </button>
        </div>
      </section>

      {/* Pipeline */}
      <section className="px-8 py-10 max-w-4xl mx-auto anim-fade-in-up delay-4">
        <div className="flex items-center justify-center flex-wrap gap-2 md:gap-0">
          {steps.map((s, i) => (
            <div key={i} className="flex items-center">
              <div className="glass-card rounded-2xl px-5 py-4 text-center min-w-[110px] hover:translate-y-[-4px] transition-all duration-300 cursor-default">
                <div className="w-10 h-10 rounded-xl mx-auto mb-2 flex items-center justify-center" style={{ background: `${s.color}15` }}>
                  <s.icon size={20} style={{ color: s.color }} />
                </div>
                <div className="text-xs font-semibold text-foreground">{s.label}</div>
              </div>
              {i < steps.length - 1 && <ChevronRight size={18} className="text-dark-500 mx-1 hidden md:block" />}
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="px-8 py-16 max-w-4xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {features.map((f, i) => (
            <div key={i} className={`glass-card rounded-2xl p-6 hover:translate-y-[-4px] transition-all duration-300 anim-fade-in-up delay-${i + 4}`}>
              <div className="w-10 h-10 rounded-xl mb-4 flex items-center justify-center" style={{ background: `${f.color}12` }}>
                <div className="w-3 h-3 rounded-full" style={{ background: f.color, boxShadow: `0 0 12px ${f.color}60` }} />
              </div>
              <h3 className="font-bold text-foreground mb-2">{f.title}</h3>
              <p className="text-sm text-muted leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="px-8 py-20 text-center anim-fade-in-up">
        <h2 className="text-2xl font-bold text-foreground mb-3">Ready to analyze?</h2>
        <p className="text-sm text-muted mb-8">Upload a resume and get insights in under 10 seconds.</p>
        <button onClick={() => nav('/match')}
          className="px-8 py-3.5 bg-primary hover:bg-primary-dark rounded-xl font-semibold text-sm transition-all duration-300 hover:shadow-[0_0_30px_rgba(127,119,221,0.3)] inline-flex items-center gap-2">
          Get Started <ArrowRight size={16} />
        </button>
      </section>
    </div>
  );
}
