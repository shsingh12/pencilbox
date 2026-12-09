// Phones: hide the header while scrolling down, show it again on any scroll up or near the top.
export function initHeader() {
  const mq = matchMedia('(max-width:760px)');
  let last = scrollY, ticking = false;
  addEventListener('scroll', () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      const y = scrollY, d = y - last;
      if (!mq.matches || y < 80 || d < -6) document.documentElement.classList.remove('hdr-off');
      else if (d > 6) document.documentElement.classList.add('hdr-off');
      if (Math.abs(d) > 6) last = y;
      ticking = false;
    });
  }, { passive: true });
}
