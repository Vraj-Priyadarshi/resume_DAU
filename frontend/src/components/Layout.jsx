import { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { Home, FileText, Target, Layers, Info, ChevronLeft, ChevronRight } from 'lucide-react';
import { healthCheck } from '../api';

const nav = [
  { to: '/', icon: Home, label: 'Home' },
  { to: '/parse', icon: FileText, label: 'Parse Resume' },
  { to: '/match', icon: Target, label: 'Job Match' },
  { to: '/batch', icon: Layers, label: 'Batch Process' },
  { to: '/about', icon: Info, label: 'About' },
];

export default function Layout({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [api, setApi] = useState(null);

  useEffect(() => { check(); }, []);
  async function check() { setApi(!!(await healthCheck())); }

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <aside className={`${collapsed ? 'w-[68px]' : 'w-[240px]'} flex-shrink-0 bg-dark-800 border-r border-white/[0.06] flex flex-col transition-all duration-300 ease-in-out`}>
        {/* Logo */}
        <div className="h-16 flex items-center px-4 border-b border-white/[0.06] gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-accent-teal flex items-center justify-center flex-shrink-0">
            <span className="text-white font-black text-xs">AI</span>
          </div>
          {!collapsed && (
            <div className="overflow-hidden">
              <div className="font-bold text-foreground text-[15px] leading-tight">ResumeAI</div>
              <div className="text-[10px] text-muted leading-tight">Talent Intelligence</div>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-3 px-2.5 space-y-0.5 overflow-y-auto">
          {nav.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to} end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-200 group
                ${isActive ? 'bg-primary/[0.12] text-primary' : 'text-muted hover:text-foreground hover:bg-white/[0.04]'}`
              }>
              <Icon size={18} className="flex-shrink-0" />
              {!collapsed && <span>{label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-3 border-t border-white/[0.06] space-y-3">
          <button onClick={check} className="flex items-center gap-2 text-xs w-full px-2 group">
            <span className={`w-2 h-2 rounded-full flex-shrink-0 ${api ? 'bg-accent-green shadow-[0_0_6px_rgba(29,158,117,0.6)]' : api === false ? 'bg-accent-red shadow-[0_0_6px_rgba(226,75,74,0.6)]' : 'bg-muted animate-pulse'}`} />
            {!collapsed && <span className={`${api ? 'text-accent-green' : 'text-muted'} group-hover:text-foreground transition-colors`}>
              {api ? 'API Online' : api === false ? 'API Offline' : 'Checking...'}
            </span>}
          </button>
          <button onClick={() => setCollapsed(!collapsed)}
            className="flex items-center justify-center gap-2 text-xs text-muted hover:text-foreground w-full px-2 transition-colors">
            {collapsed ? <ChevronRight size={14} /> : <><ChevronLeft size={14} /><span>Collapse</span></>}
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-y-auto bg-dark-900">
        {children}
      </main>
    </div>
  );
}
