// "Use it like an app": install Pencil Box on the home screen.
// Chrome and Edge give us an install prompt to show on tap; iPhone/iPad and other browsers need a short how-to.
import { track } from './analytics';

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
}

function markInstalled() {
  document.querySelectorAll<HTMLElement>('[data-install]').forEach((el) => {
    el.classList.add('done');
    const b = el.querySelector('b'), s = el.querySelector('small');
    if (b) b.textContent = 'You have the app';
    if (s) s.textContent = 'Opens from your home screen';
  });
}

// Small inline icons that look like what the user will see in their browser.
const I = {
  share: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5"/><path d="M6 11H5v10h14V11h-1"/></svg>',
  addhome: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M12 8v8M8 12h8"/></svg>',
  dots: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>',
  hdots: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
  burger: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
  install: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M12 7v6M9 10.5l3 3 3-3M8 21h8"/></svg>',
};
const k = (icon: string, label: string) => `<span class="ak">${icon}<b>${label}</b></span>`;

type Plat = 'ios' | 'android' | 'desktop';
type Guide = { note?: string; steps: string[] };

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

function guide(plat: Plat, browser: string, app: string): Guide {
  if (app) return {
    note: `You’re inside ${app}’s browser, which can’t add apps. Open this page in ${plat === 'ios' ? 'Safari' : 'Chrome'} first.`,
    steps: [`Tap ${k(plat === 'ios' ? I.hdots : I.dots, 'More')} at the top right.`, `Tap <b>Open in ${plat === 'ios' ? 'Safari' : 'browser'}</b> (or <b>Open in external browser</b>).`, 'Tap <b>Use it like an app</b> again there.'],
  };
  if (plat === 'ios') {
    if (browser === 'chrome' || browser === 'edge') return { steps: [`Tap ${k(I.share, 'Share')} in the address bar, at the top right.`, `Scroll down and tap ${k(I.addhome, 'Add to Home Screen')}.`, 'Tap <b>Add</b> at the top right.', 'Open Pencil Box from its new icon on your home screen.'] };
    if (browser === 'firefox') return { note: 'Firefox on iPhone can’t add apps. Open pencilbox.online in Safari, then follow these steps.', steps: [`In Safari, tap ${k(I.share, 'Share')} at the bottom of the screen.`, `Scroll down and tap ${k(I.addhome, 'Add to Home Screen')}.`, 'Tap <b>Add</b> at the top right.'] };
    return { steps: [`Tap ${k(I.share, 'Share')} at the bottom of the screen (top right on iPad). Don’t see it? Tap ${k(I.hdots, 'More')} first.`, `Scroll down and tap ${k(I.addhome, 'Add to Home Screen')}.`, 'Keep <b>Open as Web App</b> on if you see it, then tap <b>Add</b>.', 'Open Pencil Box from its new icon on your home screen.'] };
  }
  if (plat === 'android') {
    if (browser === 'samsung') return { steps: [`Tap ${k(I.burger, 'Menu')} at the bottom right.`, 'Tap <b>Add page to</b>, then <b>Home screen</b>.', 'Tap <b>Add</b>.', 'Open Pencil Box from its new icon on your home screen.'] };
    if (browser === 'firefox') return { steps: [`Tap ${k(I.dots, 'Menu')} at the top right.`, 'Tap <b>Add app to Home screen</b> (or <b>Install</b>).', 'Tap <b>Add</b>.'] };
    return { steps: [`Tap ${k(I.dots, 'Menu')} at the top right of ${browser === 'edge' ? 'Edge' : 'Chrome'}.`, 'Tap <b>Add to Home screen</b>, then <b>Install</b>. (It may say <b>Install app</b>.)', 'Tap <b>Install</b> again on the pop-up.', 'Open Pencil Box from its new icon, or from your app drawer.'] };
  }
  if (browser === 'safari') return { steps: ['In Safari, open the <b>File</b> menu.', 'Choose <b>Add to Dock</b>, then <b>Add</b>.'] };
  if (browser === 'firefox') return { note: 'Firefox on a laptop can’t install sites.', steps: ['Open pencilbox.online in Chrome or Edge.', 'Click <b>Use it like an app</b> again.'] };
  return { steps: [`Click ${k(I.install, 'Install')} at the right end of the address bar.`, 'Click <b>Install</b>.', 'Pencil Box opens in its own window. Find it in your Start menu or Dock later.'] };
}

const TABS: [Plat, string][] = [['ios', 'iPhone / iPad'], ['android', 'Android'], ['desktop', 'Laptop']];

export async function installApp() {
  const { plat, browser, app } = platform();
  track('app_install_clicked', { prompt: deferred ? 'yes' : 'no', platform: plat, browser, in_app: app || 'none' });
  if (isApp()) return;
  let dlg = document.getElementById('appdlg') as HTMLDialogElement | null;
  if (!dlg) {
    dlg = document.createElement('dialog'); dlg.id = 'appdlg'; dlg.className = 'appdlg';
    document.body.appendChild(dlg);
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg!.close(); });
  }
  const d = dlg;
  const render = (p: Plat) => {
    const mine = p === plat;
    const g = guide(p, mine ? browser : p === 'ios' ? 'safari' : 'chrome', mine ? app : '');
    const one = mine && deferred && !app;
    d.innerHTML = `<h2>Use Pencil Box like an app</h2>
      <p class="muted">One tap from your home screen, full screen, with your pinned tools. Free, nothing to download from a store.</p>
      <div class="chips atabs" role="tablist">${TABS.map(([t, l]) => `<button class="chip" type="button" role="tab" data-p="${t}" aria-selected="${t === p}">${l}${t === plat ? ' · yours' : ''}</button>`).join('')}</div>
      ${one ? `<button class="btn go" type="button" id="app-now">Install now</button><p class="muted acenter">Then tap <b>Install</b> on the pop-up. Or do it yourself:</p>` : ''}
      ${g.note ? `<p class="anote">${g.note}</p>` : ''}
      <ol>${g.steps.map((s) => `<li>${s}</li>`).join('')}</ol>
      <button class="btn ${one ? 'ghost' : ''}" type="button" id="app-ok">Got it</button>`;
    d.querySelectorAll<HTMLButtonElement>('[data-p]').forEach((b) => b.addEventListener('click', () => render(b.dataset.p as Plat)));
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
