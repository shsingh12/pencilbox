// "Use it like an app": install Pencil Box on the home screen.
// Chrome and Edge give us an install prompt to show on tap; iPhone/iPad and other browsers need a short how-to.
import { track } from './analytics';
import { steps, tip, type Plat } from './appguide';

type Prompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
let deferred: Prompt | null = null;

export const isApp = () => matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;

export function initApp() {
  // The service worker makes the site installable and keeps visited pages working offline.
  const manifest = document.querySelector<HTMLLinkElement>('link[rel=manifest]');
  if ('serviceWorker' in navigator && manifest && window.top === window) {
    navigator.serviceWorker.register(new URL('sw.js', manifest.href).href).catch(() => { /* preview hosts may refuse */ });
  }
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e as Prompt; });
  addEventListener('appinstalled', () => { track('app_installed', {}); deferred = null; markInstalled(); });
  if (new URLSearchParams(location.search).get('source') === 'app') track('app_opened', {});
  if (isApp()) markInstalled();
  else appBar();
}

const BAR_KEY = 'pb.appBarHidden', BAR_DAYS = 30;

/** A slim bar at the bottom of phones and tablets: "Keep it one tap away · Add". Never shown inside the installed app,
 *  hidden for 30 days after ✕, and gone for good once the app is installed. */
function appBar() {
  if (window.top !== window || document.getElementById('appbar')) return;
  const touch = matchMedia('(pointer: coarse)').matches;
  if (!touch) return;
  try { const t = +(localStorage.getItem(BAR_KEY) || 0); if (t && Date.now() - t < BAR_DAYS * 864e5) return; } catch { /* private mode: show */ }
  const bar = document.createElement('div');
  bar.id = 'appbar'; bar.className = 'appbar'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', 'Get the app');
  bar.innerHTML = `<span class="ab-ic" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M12 8.5v6M9 11.5h6"/></svg></span>
    <b>Keep it one tap away</b><button type="button" class="ab-add">Add</button><button type="button" class="ab-x" aria-label="Hide for now">✕</button>`;
  document.body.appendChild(bar);
  document.body.classList.add('has-appbar');
  track('app_bar_shown', {});
  bar.querySelector('.ab-add')!.addEventListener('click', () => { track('app_bar_click', {}); installApp(); });
  bar.querySelector('.ab-x')!.addEventListener('click', () => {
    track('app_bar_dismiss', {});
    try { localStorage.setItem(BAR_KEY, String(Date.now())); } catch { /* ignore */ }
    removeBar();
  });
}
function removeBar() { document.getElementById('appbar')?.remove(); document.body.classList.remove('has-appbar'); }

function markInstalled() {
  removeBar();
  document.querySelectorAll<HTMLElement>('[data-install]').forEach((el) => {
    el.classList.add('done');
    const b = el.querySelector('b'), s = el.querySelector('small');
    if (b) b.textContent = 'You have the app';
    if (s) s.textContent = 'Opens from your home screen';
  });
}

/** Which phone and browser this is, from the browser's user agent. iPads report as Mac, so touch support settles it. */
export function platform() {
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const android = /Android/.test(ua);
  const inApp = (/Instagram|FBAN|FBAV|FB_IAB|LinkedInApp|Snapchat|Line\/|Twitter|MicroMessenger/.exec(ua) || [''])[0];
  const browser = ios ? (/CriOS/.test(ua) ? 'chrome' : /FxiOS/.test(ua) ? 'firefox' : /EdgiOS/.test(ua) ? 'edge' : 'safari')
    : /SamsungBrowser/.test(ua) ? 'samsung' : /Firefox/.test(ua) ? 'firefox' : /Edg/.test(ua) ? 'edge' : /OPR|Opera/.test(ua) ? 'opera' : /Chrome/.test(ua) ? 'chrome' : /Safari/.test(ua) ? 'safari' : 'other';
  const plat: Plat = ios ? 'ios' : android ? 'android' : 'desktop';
  const app = { Instagram: 'Instagram', FBAN: 'Facebook', FBAV: 'Facebook', FB_IAB: 'Facebook', LinkedInApp: 'LinkedIn', Snapchat: 'Snapchat', 'Line/': 'LINE', Twitter: 'X', MicroMessenger: 'WeChat' }[inApp] || '';
  return { plat, browser, app };
}

const TABS: [Plat, string][] = [['ios', 'iPhone / iPad'], ['android', 'Android'], ['desktop', 'Laptop']];

export async function installApp() {
  const { plat, browser, app } = platform();
  track('app_install_clicked', { prompt: deferred ? 'yes' : 'no', platform: plat, browser, in_app: app || 'none' });
  if (isApp()) return;
  try { localStorage.setItem('pb.appGuideSeen', '1'); } catch { /* ignore */ }
  document.querySelectorAll('[data-install]').forEach((el) => el.classList.add('seen'));
  let dlg = document.getElementById('appdlg') as HTMLDialogElement | null;
  if (!dlg) {
    dlg = document.createElement('dialog'); dlg.id = 'appdlg'; dlg.className = 'appdlg';
    document.body.appendChild(dlg);
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg!.close(); });
  }
  const d = dlg;
  const manifest = document.querySelector<HTMLLinkElement>('link[rel=manifest]');
  const icon = manifest ? new URL('app/icon-192.png', manifest.href).href : '';
  const render = (p: Plat) => {
    const mine = p === plat;
    const b = mine ? browser : p === 'ios' ? 'safari' : 'chrome';
    const list = steps(p, b, mine ? app : '', icon), t = tip(p, b, mine ? app : '');
    const one = mine && deferred && !app;
    d.innerHTML = `<h2>Use Pencil Box like an app</h2>
      <div class="chips atabs" role="tablist">${TABS.map(([v, l]) => `<button class="chip" type="button" role="tab" data-p="${v}" aria-selected="${v === p}">${l}${v === plat ? ' · yours' : ''}</button>`).join('')}</div>
      ${one ? `<button class="btn go" type="button" id="app-now">Install in one tap</button><p class="muted acenter">Or follow the pictures:</p>` : ''}
      <div class="ag-track" tabindex="0" aria-label="Steps, swipe to see the next one">${list.map((s, i) => `<figure class="ag-step">${s.screen}<figcaption><b>${i + 1}</b>${s.cap}</figcaption></figure>`).join('')}</div>
      <div class="ag-nav"><button class="btn small ghost" type="button" data-go="-1" aria-label="Previous step">‹</button><span class="ag-dots">${list.map((_, i) => `<i data-i="${i}"></i>`).join('')}</span><button class="btn small ghost" type="button" data-go="1" aria-label="Next step">›</button></div>
      ${t ? `<p class="anote">${t}</p>` : ''}
      <button class="btn ${one ? 'ghost' : ''}" type="button" id="app-ok">Got it</button>`;
    const track_ = d.querySelector<HTMLElement>('.ag-track')!, dots = [...d.querySelectorAll<HTMLElement>('.ag-dots i')];
    const cur = () => Math.round(track_.scrollLeft / track_.clientWidth);
    const mark = () => dots.forEach((x, i) => x.classList.toggle('on', i === cur()));
    const go = (i: number) => track_.scrollTo({ left: Math.max(0, Math.min(list.length - 1, i)) * track_.clientWidth, behavior: 'smooth' });
    track_.addEventListener('scroll', mark, { passive: true }); mark();
    d.querySelectorAll<HTMLButtonElement>('[data-go]').forEach((x) => x.addEventListener('click', () => go(cur() + +x.dataset.go!)));
    dots.forEach((x, i) => x.addEventListener('click', () => go(i)));
    d.querySelectorAll<HTMLButtonElement>('[data-p]').forEach((x) => x.addEventListener('click', () => render(x.dataset.p as Plat)));
    d.querySelector('#app-ok')!.addEventListener('click', () => d.close());
    d.querySelector('#app-now')?.addEventListener('click', async () => {
      if (!deferred) return;
      await deferred.prompt();
      const { outcome } = await deferred.userChoice;
      track('app_install_choice', { outcome });
      deferred = null;
      d.close();
    });
  };
  render(plat);
  d.showModal();
}
