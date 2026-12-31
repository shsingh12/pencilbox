// ATS readiness score and job-description match. Runs fully in the browser.
// There is no single official "ATS score": every company's software reads resumes differently.
// These checks are the things most ATS parsers and recruiters agree on. Each check has a weight;
// passes earn full points, warnings half, fails none, and checks that can't be judged are left out.

export interface AtsInput {
  name: string; email: string; phone: string; summary: string;
  skills: string[];
  bullets: string[];            // every bullet from experience and projects
  expCount: number;             // experience entries
  expDated: number;             // experience entries with a year in their dates
  has: { exp: boolean; proj: boolean; edu: boolean; skills: boolean };
  twoColumn: boolean | null;    // null = can't tell (pasted text)
  text: string;                 // everything, as plain text
}
export type Status = 'pass' | 'warn' | 'fail' | 'na';
export interface Check { id: string; label: string; status: Status; max: number; tip: string }
export interface Report { score: number; checks: Check[] }

const VERBS = new Set(('achieved analysed analyzed automated boosted built calculated championed collaborated conducted coordinated created cut decreased delivered ' +
  'designed developed directed drove enabled engineered established evaluated executed expanded facilitated generated grew guided handled headed helped identified ' +
  'implemented improved increased initiated launched led maintained managed mentored migrated negotiated optimised optimized organised organized oversaw owned planned ' +
  'prepared presented produced programmed published raised ran redesigned reduced researched resolved revamped saved scaled secured set shipped simplified solved ' +
  'spearheaded streamlined supervised supported taught tested trained transformed tripled doubled won wrote coded analysed modelled modeled audited assisted ' +
  'compiled conceptualised conceptualized consolidated curated documented edited forecast forecasted hosted integrated interviewed mapped measured monitored onboarded ' +
  'operated pitched processed promoted recruited reported reviewed scheduled sold sourced structured surveyed translated upgraded validated volunteered').split(/\s+/));
const PERSONAL = /\b(date of birth|d\.?o\.?b|father'?s name|mother'?s name|marital status|religion|caste|nationality|gender|declaration|hobbies)\b/gi;
const words = (s: string) => (s.match(/[\p{L}\p{N}][\p{L}\p{N}'’.+#-]*/gu) || []).length;
const firstWord = (s: string) => (s.trim().match(/^[\p{L}]+/u)?.[0] || '').toLowerCase();

export function readiness(r: AtsInput): Report {
  const c: Check[] = [];
  const add = (id: string, label: string, status: Status, max: number, tip: string) => c.push({ id, label, status, max, tip });

  const em = /[^\s@]+@[^\s@]+\.[a-z]{2,}/i.test(r.email || r.text), ph = ((r.phone || r.text).replace(/[^\d]/g, '').match(/\d{10,13}/) || []).length > 0;
  add('contact', 'Email and phone number', em && ph ? 'pass' : em || ph ? 'warn' : 'fail', 12,
    em && ph ? 'Both are there, so recruiters can reach you.' : `Add your ${!em && !ph ? 'email and phone number' : !em ? 'email' : 'phone number'} at the top. Without it, a shortlist can’t reach you.`);

  const work = r.has.exp || r.has.proj, n = [work, r.has.edu, r.has.skills].filter(Boolean).length;
  add('sections', 'Standard sections', n === 3 ? 'pass' : n === 2 ? 'warn' : 'fail', 12,
    n === 3 ? 'Experience or projects, education and skills are all there.' :
      `Add ${[!work && 'experience or projects', !r.has.edu && 'education', !r.has.skills && 'skills'].filter(Boolean).join(' and ')}. ATS software looks for these headings by name.`);

  const sw = words(r.summary);
  add('summary', 'Short summary at the top', sw >= 15 && sw <= 70 ? 'pass' : 'warn', 8,
    !sw ? 'Add 2–3 lines on what you do and the role you want. It’s the first thing a recruiter reads.' :
      sw < 15 ? 'Your summary is very short. Use 2–3 lines: what you do, what you’re good at, the role you want.' :
        sw > 70 ? `Your summary is ${sw} words. Keep it to 2–3 lines (about 30–60 words).` : 'Good length.');

  const b = r.bullets, nb = b.length;
  add('bullets', 'Points under experience or projects', nb >= 3 ? 'pass' : nb ? 'warn' : 'fail', 8,
    nb >= 3 ? `${nb} points. Good.` : nb ? 'Add a few more points. Aim for 2–4 under each role or project.' : 'Write what you did as short points, one per line, under each role or project.');

  if (nb) {
    const long = b.filter((x) => words(x) > 30).length;
    add('length-pts', 'Points are short', long === 0 ? 'pass' : long <= Math.ceil(nb / 4) ? 'warn' : 'fail', 8,
      long ? `${long} point${long > 1 ? 's are' : ' is'} over 30 words. Keep each point to one or two lines.` : 'Each point fits in one or two lines.');
    const verb = b.filter((x) => VERBS.has(firstWord(x))).length / nb;
    add('verbs', 'Points start with an action word', verb >= 0.6 ? 'pass' : verb >= 0.3 ? 'warn' : 'fail', 10,
      verb >= 0.6 ? 'Most points start with words like Built, Led or Reduced.' : 'Start each point with what you did: Built, Led, Designed, Reduced, Launched. “Responsible for…” is weaker.');
    const num = b.filter((x) => /\d/.test(x)).length / nb;
    add('numbers', 'Results with numbers', num >= 0.4 ? 'pass' : num >= 0.15 ? 'warn' : 'fail', 10,
      num >= 0.4 ? 'Plenty of numbers. Recruiters notice these first.' : 'Add numbers where you can: how many users, how much time or money saved, % growth, team size.');
  } else ['length-pts', 'verbs', 'numbers'].forEach((id, i) => add(id, ['Points are short', 'Points start with an action word', 'Results with numbers'][i], 'na', 0, ''));

  add('dates', 'Dates for each role', !r.expCount ? 'na' : r.expDated === r.expCount ? 'pass' : r.expDated ? 'warn' : 'fail', 8,
    r.expDated === r.expCount ? 'Every role has dates.' : 'Add month and year to every role, like “Jun 2024 – Aug 2024”. Missing dates look like gaps.');

  const tw = words(r.text);
  add('length', 'Overall length', tw >= 200 && tw <= 900 ? 'pass' : 'warn', 8,
    tw < 200 ? `About ${tw} words, which looks thin. Add projects, internships or achievements.` :
      tw > 900 ? `About ${tw} words. Trim to 1 page if you have under 5 years of experience, 2 pages at most.` : `About ${tw} words. A good length.`);

  add('layout', 'One-column layout', r.twoColumn === null ? 'na' : r.twoColumn ? 'fail' : 'pass', 8,
    r.twoColumn ? 'Two-column layouts often get read in the wrong order by ATS software. Use Classic, Fresher or Experienced for job portals.' : 'A single column reads cleanly.');

  const ns = r.skills.length;
  add('skills', 'Skills list', ns >= 5 && ns <= 25 ? 'pass' : ns ? 'warn' : 'fail', 6,
    !ns ? 'Add a skills line with the tools and skills the job asks for.' : ns < 5 ? 'Add a few more skills, especially ones named in the job post.' : ns > 25 ? `${ns} skills is a lot. Keep the 10–20 that matter for this job.` : `${ns} skills listed.`);

  const pers = [...new Set((r.text.match(PERSONAL) || []).map((x) => x.toLowerCase()))];
  add('personal', 'No unneeded personal details', pers.length ? 'warn' : 'pass', 6,
    pers.length ? `Remove ${pers.slice(0, 4).join(', ')}. Recruiters and ATS software don’t need these, and they take space.` : 'No date of birth, marital status or declaration. Good.');

  const me = [r.summary, ...b].some((x) => /\b(I|my|me)\b/.test(x));
  add('voice', 'No “I” or “my” in points', me ? 'warn' : 'pass', 4,
    me ? 'Drop “I” and “my”: write “Built a dashboard…”, not “I built a dashboard…”.' : 'Written without “I”. Good.');

  const scored = c.filter((x) => x.status !== 'na');
  const max = scored.reduce((a, x) => a + x.max, 0);
  const got = scored.reduce((a, x) => a + (x.status === 'pass' ? x.max : x.status === 'warn' ? x.max / 2 : 0), 0);
  return { score: max ? Math.round((got / max) * 100) : 0, checks: c };
}

// ---------- job description match ----------
const STOP = new Set(('a an and are as at be been being but by can could did do does for from had has have having he her his how i if in into is it its may me might ' +
  'more most must my no not of on once only or other our out over own same she should so some such than that the their them then there these they this those ' +
  'through to too under until up very was we were what when where which while who whom why will with would you your yours about above after again against all ' +
  'also any because before below between both during each few further here just nor off per via etc eg ie us ' +
  // job-post filler
  'job role roles candidate candidates position opportunity company team teams work working experience experiences year years ability able strong good excellent ' +
  'great knowledge understanding skills skill required requirements require requires preferred plus responsibilities responsibility responsible looking join ' +
  'apply applicant applicants including include includes within across well new key day days time based like using use used make making ensure across ' +
  'environment level minimum least degree equivalent related field fields similar relevant must-have nice-to-have hands-on hands proven track record ' +
  'demonstrated demonstrate familiarity familiar exposure preferably ideal ideally etc. office location salary ctc lpa package benefits hiring hire immediate ' +
  'business businesses joiners joiner full-time part-time internship intern month months week weeks per annum india remote hybrid onsite description summary about overview qualification qualifications').split(/\s+/));
const PHRASES = ['machine learning', 'deep learning', 'data analysis', 'data analytics', 'data science', 'data visualization', 'data visualisation', 'power bi', 'google analytics',
  'ms excel', 'microsoft excel', 'advanced excel', 'project management', 'product management', 'stakeholder management', 'people management', 'team management',
  'customer service', 'customer success', 'customer support', 'digital marketing', 'social media', 'content writing', 'search engine optimization', 'financial modeling',
  'financial modelling', 'financial analysis', 'business analysis', 'business development', 'supply chain', 'quality assurance', 'unit testing', 'test automation',
  'problem solving', 'critical thinking', 'communication skills', 'written communication', 'verbal communication', 'time management', 'a/b testing', 'user research',
  'ui design', 'ux design', 'ui/ux', 'product design', 'graphic design', 'web development', 'mobile development', 'react native', 'node.js', 'next.js', 'rest api',
  'rest apis', 'version control', 'cloud computing', 'google cloud', 'computer vision', 'natural language processing', 'sales forecasting', 'lead generation',
  'account management', 'vendor management', 'risk management', 'agile', 'scrum', 'jira', 'sql', 'python', 'java', 'javascript', 'typescript', 'react', 'angular',
  'aws', 'azure', 'docker', 'kubernetes', 'git', 'tableau', 'excel', 'figma', 'canva', 'photoshop', 'illustrator', 'salesforce', 'hubspot', 'sap', 'tally', 'gst',
  'accounting', 'auditing', 'taxation', 'recruitment', 'payroll', 'html', 'css', 'c++', 'c#', '.net', 'php', 'django', 'flask', 'spring boot', 'mongodb', 'mysql',
  'postgresql', 'linux', 'statistics', 'r', 'sas', 'spss', 'matlab', 'autocad', 'solidworks', 'seo', 'sem', 'crm', 'erp', 'kpi', 'kpis', 'okrs', 'b2b', 'b2c', 'saas',
  'fintech', 'upi', 'pmp', 'six sigma', 'lean', 'negotiation', 'leadership', 'presentation', 'presentations', 'research', 'analytics', 'dashboards', 'reporting'];
const norm = (s: string) => ' ' + s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9+#./\s-]/g, ' ').replace(/(\w)[./](\s)/g, '$1$2').replace(/\s+/g, ' ') + ' ';
const stem = (w: string) => w.length > 4 ? w.replace(/(ings?|ed|es|s)$/, '') : w;
const stemAll = (s: string) => s.trim().split(' ').map(stem).join(' ');
const has = (hay: string, term: string) => {
  const t = stemAll(term).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|\\s)${t}(\\s|$)`).test(hay);
};

export interface Match { pct: number; found: string[]; missing: string[]; tooShort: boolean }
export function jdMatch(jd: string, resume: string): Match {
  const J = norm(jd);
  if (words(jd) < 30) return { pct: 0, found: [], missing: [], tooShort: true };
  const score = new Map<string, number>();
  for (const p of PHRASES) {
    const n = (J.match(new RegExp(`\\s${p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=\\s)`, 'g')) || []).length;
    if (n) score.set(p, n + 3);
  }
  const toks = J.trim().split(' ').filter((w) => w.length > 2 && !STOP.has(w) && !/^\d+$/.test(w));
  const freq = new Map<string, number>();
  toks.forEach((w) => freq.set(w, (freq.get(w) || 0) + 1));
  for (let i = 0; i < toks.length - 1; i++) {
    const bg = `${toks[i]} ${toks[i + 1]}`;
    if (J.includes(` ${bg} `)) freq.set(bg, (freq.get(bg) || 0) + 1);
  }
  for (const [w, n] of freq) if (n >= 2 && !score.has(w)) score.set(w, n + (w.includes(' ') ? 1 : 0));
  let terms = [...score.entries()].sort((a, b) => b[1] - a[1]).map(([t]) => t);
  // drop single words already covered by a chosen phrase
  terms = terms.filter((t, i) => t.includes(' ') || !terms.slice(0, i).some((p) => p.includes(' ') && p.split(' ').includes(t)));
  terms = terms.slice(0, 20);
  const R = stemAll(norm(resume));
  const found = terms.filter((t) => has(R, t)), missing = terms.filter((t) => !has(R, t));
  return { pct: terms.length ? Math.round((found.length / terms.length) * 100) : 0, found, missing, tooShort: false };
}

// ---------- pasted resume text ----------
const HEAD: [RegExp, keyof AtsInput['has'] | 'summary' | 'other'][] = [
  [/^(work |professional |relevant )?(experience|employment( history)?|internships?|work history)$/i, 'exp'],
  [/^(academic |personal |key )?projects?$/i, 'proj'],
  [/^(education|academics?|academic (background|details|qualifications?)|qualifications?)$/i, 'edu'],
  [/^((technical|key|core) )?skills( & tools| and tools)?$|^technologies$|^tools$/i, 'skills'],
  [/^(professional )?(summary|profile|objective|career objective|about( me)?)$/i, 'summary'],
  [/^(achievements|awards|certifications?|certificates|extra[- ]curricular|activities|languages|hobbies|interests|declaration|personal (details|information))$/i, 'other'],
];
export function fromText(text: string): AtsInput {
  const lines = text.replace(/\r/g, '').split('\n').map((l) => l.trim());
  const sec: Record<string, string[]> = { top: [] };
  let cur = 'top';
  for (const l of lines) {
    if (!l) continue;
    const clean = l.replace(/[:\-–—|•*]+$/, '').trim();
    const hit = clean.split(/\s+/).length <= 5 ? HEAD.find(([re]) => re.test(clean)) : undefined;
    if (hit) { cur = hit[1]; sec[cur] ||= []; continue; }
    (sec[cur] ||= []).push(l);
  }
  const bulletish = (arr: string[] = []) => {
    const marked = arr.filter((l) => /^[-•*▪●◦–·➢✓►]\s*/.test(l)).map((l) => l.replace(/^[-•*▪●◦–·➢✓►]\s*/, ''));
    return marked.length ? marked : arr.filter((l) => words(l) >= 6);
  };
  const exp = sec.exp || [];
  const dated = exp.filter((l) => /\b(19|20)\d{2}\b/.test(l)).length;
  const skills = (sec.skills || []).join(',').split(/[,|•;\n]/).map((s) => s.replace(/^[^:]{0,25}:\s*/, '').trim()).filter((s) => s && words(s) <= 5);
  return {
    name: sec.top[0] || '', email: '', phone: '', summary: (sec.summary || []).join(' '),
    skills, bullets: [...bulletish(sec.exp), ...bulletish(sec.proj)],
    expCount: exp.length ? Math.max(1, dated) : 0, expDated: exp.length ? dated : 0,
    has: { exp: !!sec.exp, proj: !!sec.proj, edu: !!sec.edu, skills: !!sec.skills },
    twoColumn: null, text,
  };
}

// ---------- shared rendering ----------
const esc = (v: string) => v.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]!);
export const scoreColour = (n: number) => (n >= 80 ? '#15803D' : n >= 60 ? '#B45309' : '#B91C1C');
export function renderReport(el: HTMLElement, rep: Report, note = '') {
  const col = scoreColour(rep.score), word = rep.score >= 80 ? 'Ready for job portals' : rep.score >= 60 ? 'Almost there' : 'Needs work';
  const todo = rep.checks.filter((c) => c.status === 'fail' || c.status === 'warn').sort((a, b) => (a.status === b.status ? b.max - a.max : a.status === 'fail' ? -1 : 1));
  const ok = rep.checks.filter((c) => c.status === 'pass');
  const icon = (s: Status) => (s === 'pass' ? '✓' : s === 'warn' ? '!' : '✕');
  el.innerHTML = `<div class="ats-head"><div class="ats-ring" style="--p:${rep.score};--c:${col}"><b>${rep.score}</b><span>/100</span></div>
    <div><h3>ATS readiness score</h3><p class="ats-word" style="color:${col}">${word}</p>${note ? `<p class="hint">${note}</p>` : ''}</div></div>
    ${todo.length ? `<p class="ats-sub">${todo.length} thing${todo.length > 1 ? 's' : ''} to fix</p><ul class="ats-list">${todo.map((c) => `<li class="s-${c.status}"><i>${icon(c.status)}</i><div><b>${esc(c.label)}</b><span>${esc(c.tip)}</span></div></li>`).join('')}</ul>` : ''}
    ${ok.length ? `<details class="ats-ok"><summary>✓ ${ok.length} thing${ok.length > 1 ? 's' : ''} look good</summary><ul class="ats-list">${ok.map((c) => `<li class="s-pass"><i>✓</i><div><b>${esc(c.label)}</b><span>${esc(c.tip)}</span></div></li>`).join('')}</ul></details>` : ''}`;
}
export function renderMatch(el: HTMLElement, m: Match | null) {
  if (!m) { el.innerHTML = ''; return; }
  if (m.tooShort) { el.innerHTML = '<p class="hint">Paste the full job description (at least a few lines) to see the match.</p>'; return; }
  const col = scoreColour(m.pct);
  el.innerHTML = `<p class="ats-match"><b style="color:${col}">${m.pct}% match</b> with this job’s key words</p>
    ${m.missing.length ? `<p class="ats-sub">Missing from your resume</p><div class="ats-chips">${m.missing.map((t) => `<span class="miss">${esc(t)}</span>`).join('')}</div>
      <p class="hint">Add the ones you actually have, in your skills or in a point about where you used them. Don’t add skills you don’t have: interviews check.</p>` : '<p class="hint">Your resume covers all the key words we found.</p>'}
    ${m.found.length ? `<p class="ats-sub">Already there</p><div class="ats-chips">${m.found.map((t) => `<span class="hit">${esc(t)}</span>`).join('')}</div>` : ''}`;
}
