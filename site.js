/* Classic script: file://でも動作。URL設定済みのトップ予約ボタンだけ新規タブへ移動。未設定は試作案内を表示。 */
(() => {
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#navigation');
  const setOpen = open => {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
  };
  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', event => { if (event.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setOpen(false); toggle.focus(); } });
  document.addEventListener('click', event => { if (!event.target.closest('.header')) setOpen(false); });
  matchMedia('(min-width:901px)').addEventListener('change', event => { if (event.matches) setOpen(false); });
  const status = document.querySelector('.booking-feedback');
  let timer;
  document.querySelectorAll('[data-provider]').forEach(button => {
    button.addEventListener('click', () => {
      if (button.dataset.bookingUrl) {
        window.open(button.dataset.bookingUrl, '_blank', 'noopener,noreferrer');
        return;
      }
      const language = document.documentElement.lang;
      const message = window.SANSUIKAN_I18N?.messages[language] || '試作版のため、予約サイトには接続しません。';
      status.textContent = `${button.dataset.provider}: ${message}`;
      clearTimeout(timer);
      timer = setTimeout(() => { status.textContent = ''; }, 6000);
    });
  });
})();
