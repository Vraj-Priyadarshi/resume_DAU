const API = '/api/v1';

export async function parseResume(file) {
  const fd = new FormData();
  fd.append('file', file);
  const r = await fetch(`${API}/parse`, { method: 'POST', body: fd });
  if (!r.ok) { const e = await r.json().catch(() => ({})); throw new Error(e?.data?.error || `Parse failed (${r.status})`); }
  return r.json();
}

export async function matchResume(file, jdText) {
  const fd = new FormData();
  fd.append('file', file);
  fd.append('jd_text', jdText);
  const r = await fetch(`${API}/match`, { method: 'POST', body: fd });
  if (!r.ok) { const e = await r.json().catch(() => ({})); throw new Error(e?.data?.error || `Match failed (${r.status})`); }
  return r.json();
}

export async function getTaxonomy(search = '') {
  const p = search ? `?search=${encodeURIComponent(search)}` : '';
  const r = await fetch(`${API}/skills/taxonomy${p}`);
  if (!r.ok) throw new Error('Failed to load taxonomy');
  return r.json();
}

export async function healthCheck() {
  try {
    const c = new AbortController();
    const t = setTimeout(() => c.abort(), 3000);
    const r = await fetch(`${API}/health`, { signal: c.signal });
    clearTimeout(t);
    return r.ok ? r.json() : null;
  } catch { return null; }
}

export function scoreColor(s) {
  if (s >= 70) return '#1D9E75';
  if (s >= 45) return '#EF9F27';
  return '#E24B4A';
}
