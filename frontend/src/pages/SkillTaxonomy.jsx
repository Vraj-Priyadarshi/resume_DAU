import { useState, useEffect } from 'react';
import { getTaxonomy } from '../api';
import { Loading, MetricCard } from '../components/ui';
import { Search } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const COLORS = ['#7F77DD', '#6EC6CA', '#E08D6D', '#1D9E75', '#EF9F27', '#E24B4A', '#9F97FF', '#8B87A3'];

export default function SkillTaxonomy() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const resp = await getTaxonomy();
        setData(resp.data);
      } catch (e) { setError(e.message); }
      finally { setLoading(false); }
    })();
  }, []);

  if (loading) return <div className="p-10"><Loading text="Loading taxonomy..." /></div>;
  if (error) return <div className="p-10 text-center text-accent-red">{error}</div>;
  if (!data) return null;

  const allSkills = data.skills || [];
  const allCats = data.categories || [];

  let filtered = allSkills;
  if (search) {
    const s = search.toLowerCase();
    filtered = filtered.filter(sk => sk.canonical.toLowerCase().includes(s));
  }
  if (catFilter.length) filtered = filtered.filter(sk => catFilter.includes(sk.category));

  // Chart data
  const catCounts = {};
  filtered.forEach(sk => { catCounts[sk.category] = (catCounts[sk.category] || 0) + 1; });
  const chartData = Object.entries(catCounts).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);

  return (
    <div className="max-w-5xl mx-auto px-8 py-10">
      <h1 className="text-3xl font-black gradient-text mb-1">Skill Taxonomy</h1>
      <p className="text-sm text-muted mb-8">Browse the canonical skill database used for normalization</p>

      <div className="grid grid-cols-3 gap-3 mb-6">
        <MetricCard value={allSkills.length} label="Total Skills" color="#7F77DD" />
        <MetricCard value={allCats.length} label="Categories" color="#6EC6CA" />
        <MetricCard value={(data.domains || []).length} label="Domains" color="#1D9E75" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="relative">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search skills..."
            className="w-full bg-dark-700/60 border border-white/[0.06] rounded-xl pl-10 pr-4 py-2.5 text-sm text-foreground placeholder-muted/50 focus:outline-none focus:border-primary/40 transition-colors" />
        </div>
        <div className="flex flex-wrap gap-1.5 items-center">
          {allCats.slice(0, 10).map(c => (
            <button key={c} onClick={() => setCatFilter(f => f.includes(c) ? f.filter(x => x !== c) : [...f, c])}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all duration-200 border
                ${catFilter.includes(c) ? 'bg-primary/15 text-primary border-primary/30' : 'text-muted border-white/[0.06] hover:border-primary/20'}`}>
              {c}
            </button>
          ))}
          {catFilter.length > 0 && (
            <button onClick={() => setCatFilter([])} className="text-[11px] text-accent-red hover:text-accent-red/80 ml-1">Clear</button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="glass-card rounded-xl overflow-hidden mb-8">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/[0.06]">
              <th className="text-left px-5 py-3 text-xs font-semibold text-muted">Skill</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-muted">Category</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-muted">Domain</th>
            </tr>
          </thead>
          <tbody>
            {filtered.slice(0, 50).map((sk, i) => (
              <tr key={i} className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors">
                <td className="px-5 py-2.5 font-medium text-foreground">{sk.canonical}</td>
                <td className="px-5 py-2.5"><span className="px-2 py-0.5 rounded bg-primary/[0.08] text-primary/80 text-xs">{sk.category}</span></td>
                <td className="px-5 py-2.5 text-muted text-xs">{sk.domain}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length > 50 && <div className="px-5 py-3 text-xs text-muted text-center">Showing 50 of {filtered.length}</div>}
        {!filtered.length && <div className="px-5 py-8 text-sm text-muted text-center">No skills match your filters</div>}
      </div>

      {/* Chart */}
      {chartData.length > 0 && (
        <div>
          <h3 className="text-sm font-bold text-foreground mb-4">Skills per Category</h3>
          <div className="glass-card rounded-xl p-5" style={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ left: 10 }}>
                <XAxis type="number" tick={{ fill: '#8B87A3', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" width={130} tick={{ fill: '#E8E6F0', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: '#1A1A24', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 10, fontSize: 12 }} />
                <Bar dataKey="count" radius={[0, 6, 6, 0]} barSize={18}>
                  {chartData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} fillOpacity={0.7} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
