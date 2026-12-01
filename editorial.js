/* Progressive enhancement: content stays visible and the first photo works without JS. */
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const hero = document.querySelector('.editorial-hero');
  if (hero) {
    const slides = [...hero.querySelectorAll('[data-slide]')];
    const dots = [...hero.querySelectorAll('[data-slide-to]')];
    const pause = hero.querySelector('.hero-pause');
    let current = 0, timer, playing = !reduced.matches, loading = false;
    const show = async index => {
      if (loading || index === current) return;
      loading = true;
      slides[index].loading = 'eager';
      try { await slides[index].decode(); } catch (_) { loading = false; return; }
      slides[current].classList.remove('is-active');
      slides[index].classList.add('is-active');
      dots[current].setAttribute('aria-pressed','false');
      dots[index].setAttribute('aria-pressed','true');
      current = index; loading = false;
    };
    const schedule = () => {
      clearInterval(timer);
      pause.setAttribute('aria-label', playing ? pause.dataset.pauseLabel : pause.dataset.playLabel);
      pause.firstElementChild.textContent = playing ? 'Ⅱ' : '▷';
      if (playing && !document.hidden) timer = setInterval(() => show((current + 1) % slides.length), 8000);
    };
    dots.forEach((dot,index) => dot.addEventListener('click', () => { playing = false; show(index); schedule(); }));
    pause.addEventListener('click', () => { playing = !playing; schedule(); });
    document.addEventListener('visibilitychange', schedule);
    reduced.addEventListener('change', event => { if (event.matches) { playing = false; schedule(); } });
    schedule();
  }
  if (!reduced.matches && 'IntersectionObserver' in window) {
    const elements = document.querySelectorAll('.editorial-story,.editorial-facilities,.editorial-access,.detail-photo-pair,.feature');
    document.documentElement.classList.add('editorial-motion');
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
    }), {threshold:.06,rootMargin:'0px 0px -20px 0px'});
    elements.forEach(element => { element.classList.add('editorial-reveal'); observer.observe(element); });
    document.addEventListener('focusin', event => event.target.closest('.editorial-reveal')?.classList.add('is-visible'));
  }
})();
