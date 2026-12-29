/* 導覽列標示目前區塊、LOGO 捲到時浮現、聯絡方式開關。 */
(() => {
  const cfg = window.SITE_CONFIG || {};
  document.querySelectorAll('[data-contact]').forEach(a => {
    const url = cfg[a.dataset.contact];
    if (url && url.startsWith('https://')) { a.href = url; a.hidden = false; }
  });
  if (!('IntersectionObserver' in window)) return;
  const links = [...document.querySelectorAll('.nav a[href^="#"]')];
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.toggleAttribute('aria-current', a.hash === '#' + e.target.id));
  }), { rootMargin: '-35% 0px -60% 0px' });
  document.querySelectorAll('main section[id]').forEach(s => spy.observe(s));
  const logos = document.querySelector('.logos');
  if (logos && !matchMedia('(prefers-reduced-motion: reduce)').matches && logos.getBoundingClientRect().top > innerHeight) {
    logos.classList.add('wait');
    const show = new IntersectionObserver(es => { if (es[0].isIntersecting) { logos.classList.remove('wait'); show.disconnect(); } }, { threshold: .4 });
    show.observe(logos);
  }
})();
