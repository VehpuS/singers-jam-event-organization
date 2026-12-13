// Tab bar icons (mock stand-ins for the app's icon set). The Live tab gets a red dot
// so the switch from pre-event tabs to live tabs is noticeable.
{
  const P = {
    'Event': '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    'Songs': '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    'My prep': '<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/>',
    'Inbox': '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
    'Live': '<circle cx="12" cy="12" r="2"/><path d="M16.24 7.76a6 6 0 0 1 0 8.49M7.76 16.24a6 6 0 0 1 0-8.49M19.07 4.93a10 10 0 0 1 0 14.14M4.93 19.07a10 10 0 0 1 0-14.14"/>',
    'Playlist': '<path d="M21 15V6M18.5 18a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM12 12H3M16 6H3M12 18H3"/>'
  };
  document.querySelectorAll('.tabbar span').forEach(t => {
    const label = t.textContent.trim(); const d = P[label]; if (!d) return;
    t.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg><div>' + label + (label === 'Live' ? '<i class="livedot" aria-label="live now"></i>' : '') + '</div>';
  });
}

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
        btn.setAttribute('aria-pressed', 'true'); store.set(key, val); onPick(val); fit();
      });
      wrap.append(btn);
    });
    return box;
  }
  let hint = null;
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
    hint = document.createElement('div'); hint.className = 'mock-hint'; hint.hidden = true; note.append(hint);
  }
  // Fit each device frame to the viewing window without cropping it.
  function fit() {
    let minZoom = 1;
    document.querySelectorAll('.stage').forEach(stage => {
      const cs = getComputedStyle(stage);
      const avail = stage.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      stage.querySelectorAll(':scope > .phone, :scope > .desktop, :scope > .tv').forEach(el => {
        el.style.zoom = '';
        const w = el.offsetWidth;
        el.style.zoom = w > avail ? String(Math.max(0.2, avail / w)) : '';
        minZoom = Math.min(minZoom, w > avail ? avail / w : 1);
      });
    });
    if (hint) hint.hidden = minZoom > 0.8;
    if (hint) hint.textContent = 'Scaled to ' + Math.round(minZoom * 100) + '% to fit this window. Pinch to zoom, or rotate your device.';
  }
  // Hide the fold marker on landscape phones whose content fits the first view.
  function markFold() {
    document.querySelectorAll('.phone.landscape').forEach(ph => {
      ph.classList.remove('fits');
      ph.style.zoom = '';
      ph.classList.toggle('fits', ph.offsetHeight <= 392);
    });
  }
  const _fit = fit; fit = function () { markFold(); _fit(); };
  const applyOrientAndFit = () => { applyOrient(); fit(); };
  applyTheme(); applyOrientAndFit();
  window.addEventListener("resize", fit);
  mq.addEventListener('change', () => { if (theme === 'auto') applyTheme(); });
}
