import raw from './tools.json';

export type ToolType = 'File in, file out' | 'Calculator' | 'Maker' | 'Text' | 'Live tool' | 'Reference';
export interface Tool {
  name: string; short: string; slug: string;
  group: string; also: string[]; cat: string;
  status: string; pr: 'P0' | 'P1' | 'P2' | 'Later (v2)';
  type: ToolType; icon: string | null;
}

export const tools: Tool[] = raw as Tool[];

/** Tools whose working code ships in this build. Everything else shows an honest "being built" state. */
export const LIVE = new Set([
  'merge-pdf', 'attendance-calculator-75-rule', 'word-counter',
  'cgpa-sgpa-calculator', 'compress-pdf', 'resume-builder', 'pomodoro-timer', 'ipc-to-bns-section-mapper',
  'exam-form-photo-and-signature-resizer', 'compress-image-to-exact-kb', 'compress-pdf-to-exact-size', 'passport-photo-maker', 'ctc-to-in-hand-salary', 'income-tax-calculator',
  'images-to-pdf', 'image-to-pdf-from-phone-gallery', 'pdf-to-images', 'split-pdf', 'image-resizer', 'emi-calculator', 'gst-calculator',
  'qr-code-generator', 'upi-payment-qr-generator', 'rotate-pages', 'unlock-pdf', 'protect-pdf', 'percentage-calculator', 'age-calculator',
  'image-compressor', 'image-converter', 'image-cropper', 'signature-maker', 'sign-pdf', 'typing-speed-test',
  'document-scanner', 'image-to-text', 'pdf-to-word', 'word-to-pdf', 'background-remover', 'notes-editor',
  'invoice-generator', 'gst-invoice-generator', 'rent-receipt-generator', 'hra-calculator', 'pf-epf-calculator', 'sip-calculator',
  'assignment-cover-page-maker', 'timetable-maker', 'marks-and-grade-calculator', 'cgpa-to-percentage-converter', 'exam-countdown', 'unit-converter', 'case-converter', 'password-generator', 'zip-creator', 'image-qr-code-scanner', 'compound-interest', 'break-even-calculator', 'scientific-calculator', 'graph-plotter', 'periodic-table', 'molar-mass-calculator', 'depreciation-calculator', 'npv-irr-calculator', 'citation-bibliography-generator', 'essay-outline-builder', 'case-study-frameworks', 'lab-report-practical-file-template', 'market-size-calculator', 'hindi-and-regional-typing', 'quote-estimate-generator', 'purchase-order-generator', 'receipt-generator', 'expense-report', 'offer-letter-experience-letter-template', 'ai-content-checker', 'plagiarism-checker', 'screen-recorder', 'speech-to-text', 'photo-editor', 'pdf-editor', 'trim-video', 'compress-video', 'fraction-calculator', 'gcd-and-lcm-calculator', 'logarithm-calculator', 'number-base-converter', 'percentile-calculator', 'quadratic-equation-solver', 'standard-deviation-calculator', 'roman-numeral-converter', 'molarity-and-dilution-calculator', 'resistor-colour-code-calculator', 'truth-table-and-logic-gate-generator', 'simple-interest', 'date-difference', 'add-subtract-days', 'working-days-calculator', 'bmi-calculator', 'amount-in-words', 'expense-splitter', 'profit-margin-calculator', 'roi-calculator', 'freelance-rate-calculator', 'financial-ratio-calculator', 'csv-studio', 'cover-letter-builder', 'discount-calculator', 'inflation-calculator', 'savings-goal-calculator', 'unit-price-comparison', 'split-bill-calculator', 'notice-period-and-leave-calculator', 'journal-entry-and-trial-balance-helper', 'business-card-maker', 'aadhaar-masking', 'resume-ats-checker',
]);

export const GROUPS = [
  { id: 'everyone', name: 'Everyone', who: 'Daily tools for school, college and work' },
  { id: 'science', name: 'Science', who: 'PCM, PCB, B.Tech, BCA, MBBS, nursing, B.Sc' },
  { id: 'commerce', name: 'Commerce', who: 'Commerce, B.Com, M.Com, CA' },
  { id: 'arts', name: 'Arts', who: 'Arts and humanities, BA, MA' },
  { id: 'management', name: 'Management', who: 'BBA, MBA, PGDM' },
  { id: 'others', name: 'Others', who: 'Law, jobs, freelancers and shops' },
] as const;

export const CATS = [
  'PDF & Documents', 'Photos & Images', 'Study & Maths', 'Writing & Text', 'Time & Focus',
  'Money & Finance', 'Billing & Business', 'Career & Office', 'Social & Content',
  'Audio & Video', 'Files, QR & Privacy', 'Everyday Life', 'Coding Corner',
];

export const slugify = (s: string) =>
  s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const groupId = (name: string) => slugify(name);
export const inGroup = (t: Tool, g: string) => t.group === g || t.also.includes(g);
const PRANK = { P0: 0, P1: 1, P2: 2, 'Later (v2)': 3 } as const;
// Priority first, then compartment order (PDF, photos, study... before audio/video).
export const byPriority = (a: Tool, b: Tool) => PRANK[a.pr] - PRANK[b.pr] || CATS.indexOf(a.cat) - CATS.indexOf(b.cat);

/** Launchable list: v2 tools stay off the site. */
export const siteTools = tools.filter((t) => t.pr !== 'Later (v2)');
/** Ready tools first, then the rest by priority. */
export const byLive = (a: Tool, b: Tool) => +LIVE.has(b.slug) - +LIVE.has(a.slug) || byPriority(a, b);
export const toolsInGroup = (g: string) => siteTools.filter((t) => inGroup(t, g)).sort(byLive);
export const toolsInCat = (c: string) => siteTools.filter((t) => t.cat === c).sort(byLive);

export const iconFor = (t: Tool) => `icons/${t.icon ?? 'cat-' + slugify(t.cat)}.svg`;

/** Home page lists live in src/data/home.json so they can be edited without touching code. Unbuilt tools are dropped. */
import HOME from './home.json';
// Flag typos in home.json at build time instead of silently dropping a tool.
const known = new Set(tools.map((t) => t.slug));
[...HOME.popular, ...HOME.new].forEach((s: string) => {
  if (!known.has(s)) console.warn(`\n⚠ home.json: "${s}" is not a tool name. Check the spelling (see src/data/tools.json).\n`);
  else if (!LIVE.has(s)) console.warn(`\n⚠ home.json: "${s}" isn't built yet, so it's skipped.\n`);
});
export const POPULAR: string[] = HOME.popular.filter((s: string) => LIVE.has(s)).slice(0, 8);
export const NEW = new Set<string>(HOME.new.filter((s: string) => LIVE.has(s)));
