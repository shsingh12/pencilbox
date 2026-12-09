// Phone helpers for file tools:
// 1. Once a file is picked, the big drop zone shrinks to a slim "add / change" strip.
// 2. If the main action button is below the screen, a copy floats at the bottom; tapping it presses the real one.
const PHONE = '(max-width:759px)';
const DROPS = '.drop, .im-drop, .cs-drop, .cp-drop';

export function initPhone() {
  const work = document.querySelector<HTMLElement>('.work');
  if (!work) return;

  // Capture phase: tools often clear the input in their own handler right after reading it.
  work.addEventListener('change', (e) => {
    const input = e.target as HTMLInputElement;
    if (input.type !== 'file' || !input.files?.length) return;
    const zone = (input.id && work.querySelector<HTMLElement>(`label[for="${CSS.escape(input.id)}"]`)) || input.closest<HTMLElement>(DROPS);
    if (zone?.matches(DROPS)) zone.classList.add('compact');
  }, true);

  const real = work.querySelector<HTMLButtonElement>('.btn.go');
  if (!real || !('IntersectionObserver' in window)) return;
  const bar = document.createElement('div');
  bar.className = 'gofloat'; bar.hidden = true;
  const copy = document.createElement('button');
  copy.type = 'button'; copy.className = 'btn go';
  copy.setAttribute('aria-hidden', 'true'); copy.tabIndex = -1; // the real button stays the one for keyboards and screen readers
  bar.appendChild(copy); document.body.appendChild(bar);

  let onScreen = true;
  const sync = () => {
    copy.textContent = real.textContent;
    copy.classList.toggle('off', real.disabled); // kept tappable: it scrolls to the real button so the reason is visible
    const shown = real.offsetParent !== null; // the tool shows it only once there's something to work on
    const below = real.getBoundingClientRect().top > innerHeight;
    bar.hidden = !(matchMedia(PHONE).matches && shown && !onScreen && below);
  };
  new IntersectionObserver(([en]) => { onScreen = en.isIntersecting; sync(); }).observe(real);
  new MutationObserver(sync).observe(work, { subtree: true, childList: true, attributes: true, characterData: true });
  addEventListener('resize', sync);
  copy.addEventListener('click', () => {
    if (real.disabled) { real.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    real.click();
    real.scrollIntoView({ behavior: 'smooth', block: 'center' }); // results appear by the real button
  });
  sync();
}
