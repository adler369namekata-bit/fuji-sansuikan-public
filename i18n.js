/* Each URL serves its own language. The menu links work without JavaScript. */
(() => {
  'use strict';
  const menu = document.querySelector('.language-menu');
  if (!menu) return;

  const toggle = menu.querySelector('summary');
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) menu.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      toggle.focus();
    }
  });
})();
