/* Local static tabs: no fetch, no reload, keyboard accessible. */
(() => {
  const tabs = [...document.querySelectorAll('.season-tabs [role="tab"]')];
  const panels = [...document.querySelectorAll('.season-panel')];
  if (!tabs.length) return;
  const ids = ['spring', 'summer', 'autumn', 'winter'];
  const select = (index, updateHash = false) => {
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      panels[i].hidden = i !== index;
      panels[i].classList.remove('season-enter');
    });
    panels[index].classList.add('season-enter');
    document.querySelectorAll('.language-menu a[data-locale]').forEach(link => {
      link.setAttribute('href', link.getAttribute('href').split('#')[0] + '#' + ids[index]);
    });
    if (updateHash) {
      try { history.replaceState(null, '', '#' + ids[index]); } catch (_) { /* file:// restrictions */ }
    }
  };
  const month = Number(new Intl.DateTimeFormat('en-US', {timeZone: 'Asia/Tokyo', month: 'numeric'}).format(new Date()));
  const current = month >= 3 && month <= 5 ? 0 : month >= 6 && month <= 8 ? 1 : month >= 9 && month <= 11 ? 2 : 3;
  const hash = ids.indexOf(location.hash.slice(1));
  select(hash < 0 ? current : hash);
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', event => { event.preventDefault(); select(index, true); });
    tab.addEventListener('keydown', event => {
      if (event.key === ' ' || event.key === 'Enter') { event.preventDefault(); select(index, true); return; }
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      if (next !== undefined) { event.preventDefault(); select(next, true); tabs[next].focus(); }
    });
  });
})();
