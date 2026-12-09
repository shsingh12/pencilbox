// Dark mode toggle in the header. The choice is kept on this device only.
import { track } from './analytics';
export function initTheme() {
  const btn = document.getElementById('themebtn');
  if (!btn) return;
  const meta = document.querySelector<HTMLMetaElement>('meta[name=theme-color]');
  const set = (dark: boolean, save: boolean) => {
    if (dark) document.documentElement.dataset.theme = 'dark'; else delete document.documentElement.dataset.theme;
    btn.setAttribute('aria-pressed', String(dark));
    btn.setAttribute('aria-label', dark ? 'Light mode' : 'Dark mode'); btn.title = dark ? 'Light mode' : 'Dark mode';
    if (meta) meta.content = dark ? '#14132B' : '#8C93FF';
    if (save) { try { localStorage.setItem('pb.theme', dark ? 'dark' : 'light'); } catch { /* private mode */ } }
  };
  set(document.documentElement.dataset.theme === 'dark', false);
  btn.addEventListener('click', () => { const dark = document.documentElement.dataset.theme !== 'dark'; set(dark, true); track('theme_changed', { theme: dark ? 'dark' : 'light' }); });
}
