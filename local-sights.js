/* Independent outer tabs: existing seasonal content and behaviour stay intact. */
(() => {
  const tabs = [...document.querySelectorAll('.guide-tabs [role="tab"]')];
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
  if (tabs.length !== 2) return;
  const apply = (index, updateURL = false) => {
    tabs.forEach((tab, i) => { tab.setAttribute('aria-selected', String(i === index)); tab.tabIndex = i === index ? 0 : -1; panels[i].hidden = i !== index; });
    const rewrite = url => { if (index) url.searchParams.set('view', 'nearby'); else url.searchParams.delete('view'); return url; };
    document.querySelectorAll('.language-menu a[data-locale]').forEach(link => {
      const url = rewrite(new URL(link.getAttribute('href'), location.href));
      link.setAttribute('href', url.pathname.split('/').pop() + url.search + url.hash);
    });
    if (updateURL) { try { history.replaceState(null, '', rewrite(new URL(location.href))); } catch (_) { /* Restricted file history. */ } }
  };
  apply(new URLSearchParams(location.search).get('view') === 'nearby' ? 1 : 0);
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', event => { event.preventDefault(); apply(index, true); });
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') next = 1 - index;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = 1;
      if (event.key === ' ' || event.key === 'Enter') next = index;
      if (next !== undefined) { event.preventDefault(); apply(next, true); tabs[next].focus(); }
    });
  });
})();
