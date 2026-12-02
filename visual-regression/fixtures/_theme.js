(() => {
  try {
    const t = localStorage.getItem('jp-theme');
    const d = localStorage.getItem('jp-density');
    const c = localStorage.getItem('jp-contrast');
    const root = document.documentElement;
    if (t === 'light' || t === 'dark') root.dataset.theme = t;
    if (d) root.dataset.density = d;
    if (c) root.dataset.contrast = c;
  } catch {}
})();
