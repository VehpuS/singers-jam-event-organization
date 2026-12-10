// Mock-only helper: adds Theme (Auto / Light / Dark) and Orientation
// (Portrait / Landscape) switches to the note bar. Not production code.
{
  const root = document.documentElement;
  const store = {
    get(k) { try { return localStorage.getItem('mock.' + k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem('mock.' + k, v); } catch (e) {} }
  };
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  let theme = store.get('theme') || 'auto';
  let orient = store.get('orient') || 'portrait';
  // Allow ?theme=dark&orient=landscape for screenshots and links.
  const q = new URLSearchParams(location.search);
  if (q.get('theme')) theme = q.get('theme');
  if (q.get('orient')) orient = q.get('orient');
  const hasDevices = document.querySelector('.phone, .tv');

  function applyTheme() {
    const t = theme === 'auto' ? (mq.matches ? 'dark' : 'light') : theme;
    root.dataset.theme = t;
  }
  function applyOrient() {
    document.querySelectorAll('.phone').forEach(p => p.classList.toggle('landscape', orient === 'landscape'));
    document.querySelectorAll('.tv').forEach(p => p.classList.toggle('portrait', orient === 'portrait-screen'));
  }
  function group(label, key, options, current, onPick) {
    const wrap = document.createElement('span');
    const b = document.createElement('b'); b.textContent = label;
    const box = document.createDocumentFragment(); box.append(b, wrap);
    options.forEach(([val, text]) => {
      const btn = document.createElement('button');
      btn.type = 'button'; btn.textContent = text; btn.setAttribute('aria-pressed', String(val === current));
      btn.addEventListener('click', () => {
        wrap.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', 'false'));
        btn.setAttribute('aria-pressed', 'true'); store.set(key, val); onPick(val);
      });
      wrap.append(btn);
    });
    return box;
  }
  const note = document.querySelector('.mock-note');
  if (note) {
    const sw = document.createElement('div'); sw.className = 'mock-switch';
    const t = document.createElement('div'); t.className = 'row';
    t.append(group('Theme', 'theme', [['auto', 'Auto'], ['light', 'Light'], ['dark', 'Dark']], theme, v => { theme = v; applyTheme(); }));
    sw.append(t);
    if (hasDevices) {
      const isTv = !!document.querySelector('.tv');
      const opts = isTv ? [['portrait', 'Landscape screen'], ['portrait-screen', 'Portrait screen']]
                        : [['portrait', 'Portrait'], ['landscape', 'Landscape']];
      if (isTv && orient === 'landscape') orient = 'portrait';
      if (!isTv && orient === 'portrait-screen') orient = 'portrait';
      const o = document.createElement('div'); o.className = 'row';
      o.append(group(isTv ? 'Screen' : 'Phone', 'orient', opts, orient, v => { orient = v; applyOrient(); }));
      sw.append(o);
    }
    note.append(sw);
  }
  applyTheme(); applyOrient();
  mq.addEventListener('change', () => { if (theme === 'auto') applyTheme(); });
}
