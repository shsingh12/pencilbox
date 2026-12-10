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

/** Steps for browsers that don't offer an install prompt. */
function howTo(): { title: string; steps: string[] } {
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  if (ios) return { title: 'Add to your iPhone or iPad', steps: ['Tap the Share button <b>⬆︎</b> at the bottom (or top) of Safari.', 'Scroll down and tap <b>Add to Home Screen</b>, then <b>Add</b>.'] };
  if (/Android/.test(ua)) return { title: 'Add to your phone', steps: ['Tap the browser menu <b>⋮</b> at the top right.', 'Tap <b>Add to Home screen</b> or <b>Install app</b>.'] };
  if (/Safari/.test(ua) && !/Chrome|Edg/.test(ua)) return { title: 'Add to your Mac', steps: ['In Safari, open the <b>File</b> menu.', 'Choose <b>Add to Dock</b>.'] };
  if (/Firefox/.test(ua)) return { title: 'Firefox can’t install sites', steps: ['Open pencilbox.online in Chrome or Edge.', 'Tap this card again to install it.'] };
  return { title: 'Install Pencil Box', steps: ['Click the install icon <b>⊕</b> at the right end of the address bar.', 'Choose <b>Install</b>.'] };
}

export async function installApp() {
  track('app_install_clicked', { prompt: deferred ? 'yes' : 'no' });
  if (isApp()) return;
  if (deferred) {
    await deferred.prompt();
    const { outcome } = await deferred.userChoice;
    track('app_install_choice', { outcome });
    deferred = null;
    return;
  }
  const { title, steps } = howTo();
  let dlg = document.getElementById('appdlg') as HTMLDialogElement | null;
  if (!dlg) {
    dlg = document.createElement('dialog'); dlg.id = 'appdlg'; dlg.className = 'appdlg';
    document.body.appendChild(dlg);
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg!.close(); });
  }
  dlg.innerHTML = `<h2>${title}</h2><ol>${steps.map((s) => `<li>${s}</li>`).join('')}</ol>
    <p class="muted">It opens full screen like an app, with your pins and recent tools.</p>
    <button class="btn" type="button" autofocus>Got it</button>`;
  dlg.querySelector('button')!.addEventListener('click', () => dlg!.close());
  dlg.showModal();
}
