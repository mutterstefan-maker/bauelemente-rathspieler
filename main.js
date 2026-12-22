(() => {
  const opening = document.getElementById('opening');
  const stage = opening?.querySelector('.hero-stage');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = v => Math.max(0, Math.min(1, v));
  const smooth = v => v * v * (3 - 2 * v);
  const number = document.getElementById('progress-value');
  const progress = document.getElementById('progress');
  const control = document.getElementById('window-control');
  const label = document.getElementById('window-label');
  const revealScenes = [...document.querySelectorAll('.story-photo, .floor-section')];
  let pending = false;
  function travel() { return Math.max(1, opening.offsetHeight - stage.offsetHeight); }
  function update() {
    pending = false;
    if (opening && stage) {
      const header = document.querySelector('.header').getBoundingClientRect().bottom;
      const p = motion.matches ? 1 : clamp((header - opening.getBoundingClientRect().top) / travel());
      const amount = smooth(p);
      stage.style.setProperty('--wing-left', (-105 * amount).toFixed(2) + '%');
      stage.style.setProperty('--wing-right', (105 * amount).toFixed(2) + '%');
      stage.style.setProperty('--left-angle', (-17 * amount).toFixed(2) + 'deg');
      stage.style.setProperty('--right-angle', (17 * amount).toFixed(2) + 'deg');
      stage.style.setProperty('--zoom', (1.035 - .035 * amount).toFixed(4));
      stage.style.setProperty('--shade', (.41 - .13 * amount).toFixed(3));
      const percent = Math.round(p * 100);
      number.textContent = String(percent).padStart(2, '0') + '%';
      progress.style.width = percent + '%';
      label.textContent = p > .93 ? 'Weiter zu den Leistungen' : 'Scrollen, um das Fenster zu öffnen';
    }
    if (!motion.matches) {
      for (const scene of revealScenes) {
        const rect = scene.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > innerHeight) continue;
        const p = clamp((innerHeight - rect.top) / (innerHeight + rect.height));
        scene.style.setProperty('--photo-y', ((.5 - p) * 30).toFixed(1) + 'px');
        scene.style.setProperty('--photo-scale', (1.055 + .024 * (1 - p)).toFixed(3));
      }
    }
  }
  function requestUpdate() { if (!pending) { pending = true; requestAnimationFrame(update); } }
  addEventListener('scroll', requestUpdate, { passive: true });
  addEventListener('resize', requestUpdate, { passive: true });
  motion.addEventListener?.('change', requestUpdate);
  if (control) control.addEventListener('click', () => {
    const header = document.querySelector('.header').getBoundingClientRect().bottom;
    if (label.textContent === 'Weiter zu den Leistungen') document.getElementById('fenster').scrollIntoView({ behavior: motion.matches ? 'auto' : 'smooth' });
    else window.scrollTo({ top: opening.getBoundingClientRect().top + scrollY - header + travel(), behavior: motion.matches ? 'auto' : 'smooth' });
  });
  const dialog = document.getElementById('wa-dialog');
  for (const button of document.querySelectorAll('[data-wa]')) button.addEventListener('click', () => dialog.showModal());
  dialog?.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  document.getElementById('wa-link')?.addEventListener('click', () => dialog.close());
  update();
})();
