// Picture-by-picture install guide: a small drawing of the phone screen for each step,
// with the exact button ringed and a finger pointing at it. Drawings are simplified, not screenshots.

export type Plat = 'ios' | 'android' | 'desktop';
export type Step = { screen: string; cap: string };

const ic = {
  share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5"/><path d="M6 11H5v10h14V11h-1"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M12 8v8M8 12h8"/></svg>',
  vdots: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>',
  hdots: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
  burger: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  install: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M12 7v6M9 10.5l3 3 3-3M8 21h8"/></svg>',
  globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/></svg>',
};

let iconUrl = '';
const appIcon = (cls = '') => `<img class="ag-ico ${cls}" src="${iconUrl}" alt="" />`;
/** A ringed button with a pointing finger. */
const tap = (inner: string, cls = '') => `<span class="ag-tap ${cls}">${inner}<i class="ag-ring" aria-hidden="true"></i><i class="ag-finger" aria-hidden="true"></i></span>`;

const page = `<div class="ag-page"><i class="ag-hero"></i><i class="ag-card"></i><i class="ag-card"></i><i class="ag-card short"></i></div>`;
const dim = '<div class="ag-dim"></div>';
const phone = (inner: string) => `<div class="ag-phone"><div class="ag-scr">${inner}</div></div>`;
const laptop = (inner: string) => `<div class="ag-lap"><div class="ag-scr">${inner}</div><i class="ag-base"></i></div>`;
const row = (icon: string, label: string, hl = false) => {
  const r = `<span class="ag-row"><b>${label}</b><span class="ag-ri">${icon}</span></span>`;
  return hl ? tap(r, 'wide') : r;
};
const homeScreen = () => `<div class="ag-home">${Array.from({ length: 11 }, () => '<i class="ag-app"></i>').join('')}${tap(appIcon('big'), 'app')}<em>Pencil Box</em></div>`;

// ---- iPhone, Safari (iOS 26 layout: address bar at the bottom, Share inside the ⋯ menu)
const iosBar = (hl: boolean) => `<div class="ag-iosbar"><span class="ag-btn">${ic.back}</span><span class="ag-url">pencilbox.online</span>${hl ? tap(`<span class="ag-btn">${ic.hdots}</span>`) : `<span class="ag-btn">${ic.hdots}</span>`}</div>`;
const iosMenu = `<div class="ag-pop br">${row(ic.share, 'Share', true)}${row(ic.plus, 'Add Bookmark')}${row(ic.globe, 'Find on Page')}</div>`;
const iosSheet = (title = 'pencilbox.online') => `<div class="ag-sheet"><div class="ag-sh-head">${appIcon()}<b>Pencil Box</b><small>${title}</small></div>
  <div class="ag-apps"><i></i><i></i><i></i><i></i></div>
  ${row('', 'Copy')}${row('', 'Add to Reading List')}${row(ic.plus, 'Add to Home Screen', true)}<small class="ag-hint">Scroll down if you don’t see it</small></div>`;
const iosAdd = () => `<div class="ag-full"><div class="ag-top"><span>Cancel</span><b>Add to Home Screen</b>${tap('<span class="ag-link">Add</span>')}</div>
  <div class="ag-addcard">${appIcon()}<div><b>Pencil Box</b><small>pencilbox.online</small></div></div>
  <div class="ag-toggle"><b>Open as Web App</b><i class="on"></i></div></div>`;

// ---- iPhone, Chrome (Share sits in the address bar at the top)
const iosChromeBar = `<div class="ag-topbar"><span class="ag-url">pencilbox.online</span>${tap(`<span class="ag-btn">${ic.share}</span>`)}</div>`;

// ---- In-app browsers (Instagram, Facebook, LinkedIn…)
const inAppBar = (plat: Plat, hl = true) => { const b = `<span class="ag-btn">${plat === 'ios' ? ic.hdots : ic.vdots}</span>`; return `<div class="ag-topbar inapp"><span class="ag-btn">✕</span><span class="ag-url">pencilbox.online</span>${hl ? tap(b) : b}</div>`; };
const ctaPage = `<div class="ag-page"><i class="ag-hero"></i>${tap('<span class="ag-cta">📲 Use it like an app</span>', 'wide')}<i class="ag-card"></i><i class="ag-card short"></i></div>`;
const inAppSheet = (plat: Plat) => `<div class="ag-sheet">${row(ic.share, 'Share via…')}${row(ic.globe, plat === 'ios' ? 'Open in external browser' : 'Open in Chrome', true)}${row('', 'Copy link')}</div>`;

// ---- Android, Chrome (⋮ at the top right)
const andBar = (hl: boolean) => `<div class="ag-topbar"><span class="ag-url">pencilbox.online</span>${hl ? tap(`<span class="ag-btn">${ic.vdots}</span>`) : `<span class="ag-btn">${ic.vdots}</span>`}</div>`;
const andMenu = `<div class="ag-pop tr">${row('', 'New tab')}${row('', 'History')}${row('', 'Downloads')}${row(ic.plus, 'Add to Home screen', true)}${row('', 'Settings')}</div>`;
const andInstall = () => `<div class="ag-dialog">${appIcon()}<b>Install app</b><small>Pencil Box<br/>pencilbox.online</small><div class="ag-dlg-btns"><span>Cancel</span>${tap('<span class="ag-link">Install</span>')}</div></div>`;

// ---- Android, Samsung Internet (☰ at the bottom right)
const samBar = (hl: boolean) => `<div class="ag-sambar"><span class="ag-btn">${ic.back}</span><span class="ag-btn"></span><span class="ag-btn"></span><span class="ag-btn"></span>${hl ? tap(`<span class="ag-btn">${ic.burger}</span>`) : `<span class="ag-btn">${ic.burger}</span>`}</div>`;
const samMenu = `<div class="ag-sheet grid"><i></i><i></i><i></i>${tap(`<span class="ag-gi">${ic.plus}<b>Add page to</b></span>`, 'tile')}<i></i><i></i></div>`;
const samTo = `<div class="ag-dialog list"><b>Add page to</b>${row('', 'Bookmarks')}${row('', 'Quick access')}${row(ic.plus, 'Home screen', true)}</div>`;

// ---- Laptop, Chrome / Edge
const lapBar = (hl: boolean) => `<div class="ag-topbar lap"><span class="ag-url">pencilbox.online</span>${hl ? tap(`<span class="ag-btn">${ic.install}</span>`) : `<span class="ag-btn">${ic.install}</span>`}</div>`;
const lapDlg = () => `<div class="ag-dialog tr">${appIcon()}<b>Install app?</b><small>Pencil Box</small><div class="ag-dlg-btns">${tap('<span class="ag-link">Install</span>')}<span>Cancel</span></div></div>`;
const macMenu = `<div class="ag-pop tl">${row('', 'New Window')}${row('', 'Share')}${row(ic.plus, 'Add to Dock…', true)}</div>`;

export function steps(plat: Plat, browser: string, app: string, url: string): Step[] {
  iconUrl = url;
  const done: Step = { screen: phone(homeScreen()), cap: 'Done! Open Pencil Box from here' };
  if (app) {
    const name = plat === 'ios' ? 'Safari' : 'Chrome';
    return [
      { screen: phone(inAppBar(plat) + page), cap: `Tap ${plat === 'ios' ? '⋯' : '⋮'} at the top right` },
      { screen: phone(inAppBar(plat, false) + page + dim + inAppSheet(plat)), cap: `Tap “Open in ${plat === 'ios' ? 'external browser' : 'Chrome'}”` },
      { screen: phone((plat === 'ios' ? '' : andBar(false)) + ctaPage + (plat === 'ios' ? iosBar(false) : '')), cap: `In ${name}, tap this button again` },
    ];
  }
  if (plat === 'ios') {
    if (browser === 'chrome' || browser === 'edge') return [
      { screen: phone(iosChromeBar + page), cap: 'Tap Share at the top right' },
      { screen: phone(iosChromeBar + page + dim + iosSheet()), cap: 'Tap “Add to Home Screen”' },
      { screen: phone(iosAdd()), cap: 'Tap “Add”' },
      done,
    ];
    return [
      { screen: phone(page + iosBar(true)), cap: 'Tap ⋯ at the bottom right', },
      { screen: phone(page + iosBar(false) + dim + iosMenu), cap: 'Tap “Share”' },
      { screen: phone(page + dim + iosSheet()), cap: 'Tap “Add to Home Screen”' },
      { screen: phone(iosAdd()), cap: 'Tap “Add”' },
      done,
    ];
  }
  if (plat === 'android') {
    if (browser === 'samsung') return [
      { screen: phone(page + samBar(true)), cap: 'Tap ☰ at the bottom right' },
      { screen: phone(page + dim + samMenu + samBar(false)), cap: 'Tap “Add page to”' },
      { screen: phone(page + dim + samTo), cap: 'Tap “Home screen”, then “Add”' },
      done,
    ];
    return [
      { screen: phone(andBar(true) + page), cap: 'Tap ⋮ at the top right' },
      { screen: phone(andBar(false) + page + dim + andMenu), cap: 'Tap “Add to Home screen”' },
      { screen: phone(andBar(false) + page + dim + andInstall()), cap: 'Tap “Install”' },
      done,
    ];
  }
  if (browser === 'safari') return [
    { screen: laptop(page + dim + macMenu), cap: 'In Safari: File menu → “Add to Dock”' },
    { screen: laptop(page + dim + `<div class="ag-dialog">${appIcon()}<b>Add to Dock</b><div class="ag-dlg-btns"><span>Cancel</span>${tap('<span class="ag-link">Add</span>')}</div></div>`), cap: 'Click “Add”' },
  ];
  return [
    { screen: laptop(lapBar(true) + page), cap: 'Click the install icon in the address bar' },
    { screen: laptop(lapBar(false) + page + lapDlg()), cap: 'Click “Install”' },
  ];
}

/** Extra line shown under the pictures, for cases the pictures can't cover. */
export function tip(plat: Plat, browser: string, app: string): string {
  if (app) return `You’re inside ${app}’s browser. It can’t add apps, so open the page in ${plat === 'ios' ? 'Safari' : 'Chrome'} first.`;
  if (plat === 'ios' && browser === 'firefox') return 'Firefox on iPhone can’t add apps. Open pencilbox.online in Safari and follow these pictures.';
  if (plat === 'ios' && browser === 'safari') return 'Older iPhone? The Share button sits right on the bottom bar. Tap it and skip to step 3.';
  if (plat === 'desktop' && browser === 'firefox') return 'Firefox can’t install sites. Open pencilbox.online in Chrome or Edge.';
  return '';
}
