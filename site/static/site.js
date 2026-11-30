(() => {
  const root = document.documentElement;
  const dark = window.matchMedia('(prefers-color-scheme: dark)');

  // ---- theme: follows the system until the reader picks one ------------------
  const effective = () => root.dataset.theme || (dark.matches ? 'dark' : 'light');

  // <picture> sources use prefers-color-scheme; force them to follow an explicit choice.
  function syncPictures() {
    const explicit = root.dataset.theme;
    document.querySelectorAll('picture source[data-media]').forEach((s) => {
      s.media = explicit === 'dark' ? 'all' : explicit === 'light' ? 'not all' : s.dataset.media;
    });
  }
  syncPictures();
  dark.addEventListener('change', syncPictures);

  document.querySelector('.theme-toggle')?.addEventListener('click', () => {
    const next = effective() === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) { /* storage unavailable */ }
    syncPictures();
  });

  // ---- reading progress -------------------------------------------------------
  const bar = document.querySelector('.progress');
  const article = document.querySelector('.prose');
  if (bar && article) {
    let ticking = false;
    const update = () => {
      const rect = article.getBoundingClientRect();
      const total = rect.height - window.innerHeight * 0.6;
      const done = Math.min(1, Math.max(0, (-rect.top + window.innerHeight * 0.2) / total));
      bar.style.width = `${(done * 100).toFixed(1)}%`;
      ticking = false;
    };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  // ---- click-to-zoom lightbox for diagrams ---------------------------------------
  const imgs = document.querySelectorAll('figure.fig img');
  if (imgs.length && typeof HTMLDialogElement === 'function') {
    const dlg = document.createElement('dialog');
    dlg.className = 'lightbox';
    dlg.setAttribute('aria-label', 'Enlarged diagram');
    dlg.innerHTML = '<button class="lb-close" type="button" aria-label="Close enlarged diagram">×</button><img alt="">';
    document.body.append(dlg);
    const big = dlg.querySelector('img');
    const open = (img) => { big.src = img.currentSrc || img.src; big.alt = img.alt; dlg.showModal(); };
    imgs.forEach((img) => {
      img.tabIndex = 0;
      img.setAttribute('role', 'button');
      img.setAttribute('aria-label', `Enlarge diagram: ${img.alt}`);
      img.addEventListener('click', () => open(img));
      img.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(img); } });
    });
    dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target.classList.contains('lb-close') || e.target === big) dlg.close(); });
  }
})();
