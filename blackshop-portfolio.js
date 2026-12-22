/* Add approved client logos as links in #portfolio-logos in index.html.
   1–3: centered flex; 4–8: responsive grid; 9+: scrollable logo strip.
   When motion is acceptable the strip gently advances and can be paused. */
(() => {
  const region = document.getElementById('logo-region');
  const logos = document.getElementById('portfolio-logos');
  if (!region || !logos) return;
  const count = logos.querySelectorAll(':scope > a').length;
  if (count >= 4 && count <= 8) logos.classList.add('is-grid');
  if (count < 9) return;
  region.classList.add('is-scroll');
  region.setAttribute('aria-label', '合作品牌標誌，可水平捲動');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduce.matches) return;
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'logo-control';
  toggle.textContent = '暫停輪播';
  toggle.setAttribute('aria-pressed', 'false');
  region.after(toggle);
  let paused = false, hovering = false, focused = false;
  let previous = 0, carry = 0, direction = 1;
  toggle.addEventListener('click', () => {
    paused = !paused;
    toggle.textContent = paused ? '播放輪播' : '暫停輪播';
    toggle.setAttribute('aria-pressed', String(paused));
  });
  region.addEventListener('mouseenter', () => hovering = true);
  region.addEventListener('mouseleave', () => hovering = false);
  region.addEventListener('focusin', () => focused = true);
  region.addEventListener('focusout', () => focused = region.contains(document.activeElement));
  region.addEventListener('pointerdown', () => { paused = true; toggle.textContent = '播放輪播'; toggle.setAttribute('aria-pressed','true'); });
  function tick(t) {
    const dt = previous ? Math.min(50,t-previous) : 0;
    previous = t;
    if (!paused && !hovering && !focused && !reduce.matches && !document.hidden) {
      const max = region.scrollWidth - region.clientWidth;
      if (max > 1) {
        region.style.scrollSnapType = 'none';
        carry += dt * .025;
        const n = Math.floor(carry); carry -= n;
        if (n) {
          if (region.scrollLeft >= max-1) direction = -1;
          else if (region.scrollLeft <= 1) direction = 1;
          region.scrollLeft += direction*n;
        }
      }
    } else region.style.scrollSnapType = '';
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
