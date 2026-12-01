/* Static language URLs work offline; storage failures never block navigation. */
(async () => {
  'use strict';
  const config = window.SANSUIKAN_I18N;
  if (!config) return;
  const locales = config.locales;
  const valid = code => locales.some(item => item.code === code);
  const current = document.documentElement.lang;
  const page = document.documentElement.dataset.page;
  const storageKey = 'fuji-sansuikan.language.v1';
  const query = new URLSearchParams(location.search);
  let saved = null;
  try { saved = localStorage.getItem(storageKey); } catch (_) { /* Restricted storage/file://. */ }
  // A fixed sibling document shares the same storage file across all file:// pages.
  let broker = null;
  if (location.protocol === 'file:') {
    const frame = document.createElement('iframe');
    frame.hidden = true;
    frame.tabIndex = -1;
    frame.setAttribute('aria-hidden', 'true');
    const pending = new Map();
    let ready;
    const loaded = new Promise(resolve => { ready = resolve; });
    frame.addEventListener('load', () => ready());
    addEventListener('message', event => {
      const data = event.data;
      if (event.source !== frame.contentWindow || !data || data.namespace !== 'fuji-sansuikan-language') return;
      const resolve = pending.get(data.id);
      if (resolve) { pending.delete(data.id); resolve(data.value); }
    });
    frame.src = 'language-preference.html';
    document.body.append(frame);
    broker = async (action, value) => {
      await Promise.race([loaded, new Promise(resolve => setTimeout(resolve, 500))]);
      return new Promise(resolve => {
        const id = Math.random().toString(36).slice(2);
        const timer = setTimeout(() => { pending.delete(id); resolve(null); }, 500);
        pending.set(id, result => { clearTimeout(timer); resolve(result); });
        frame.contentWindow.postMessage({namespace:'fuji-sansuikan-language',id,action,value}, '*');
      });
    };
    const shared = await broker('get');
    if (valid(shared)) saved = shared;
  }
  const save = async code => {
    try { localStorage.setItem(storageKey, code); } catch (_) {}
    if (broker) await broker('set', code);
  };
  const browserLanguage = () => {
    const code = (navigator.language || 'en').toLowerCase();
    if (code.startsWith('zh')) return /hant|-(tw|hk|mo)(-|$)/.test(code) ? 'zh-Hant' : 'zh-Hans';
    const primary = code.split('-')[0];
    return valid(primary) ? primary : 'en';
  };
  const requested = query.get('lang');
  if (valid(requested)) { await save(requested); saved = requested; }
  const selected = valid(requested) ? requested : valid(saved) ? saved : current !== 'ja' ? current : browserLanguage();
  const target = locales.find(item => item.code === selected);
  if (target && page && current !== selected) {
    const url = new URL(page + target.suffix + '.html', location.href);
    url.search = location.search;
    url.hash = location.hash;
    location.replace(url.href);
    return;
  }
  const menu = document.querySelector('.language-menu');
  if (menu) {
    menu.addEventListener('click', async event => {
      const link = event.target.closest('a[data-locale]');
      if (link && valid(link.dataset.locale)) {
        event.preventDefault();
        await save(link.dataset.locale);
        location.assign(link.href);
      }
    });
    document.addEventListener('click', event => { if (!menu.contains(event.target)) menu.open = false; });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); }
    });
  }
  // Carry explicit choices through file URLs even when storage is unavailable.
  if (valid(saved)) {
    document.querySelectorAll('a[href]').forEach(link => {
      if (link.dataset.locale) return;
      const raw = link.getAttribute('href');
      if (!raw || raw.startsWith('#') || /^[a-z]+:/i.test(raw)) return;
      const url = new URL(raw, location.href);
      const filename = url.pathname.split('/').pop();
      if (!config.pages.some(name => locales.some(item => filename === name + item.suffix + '.html'))) return;
      url.searchParams.set('lang', saved);
      link.setAttribute('href', filename + url.search + url.hash);
    });
  }
})();
