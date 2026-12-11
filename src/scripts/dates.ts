// Calendar-date helpers. Dates are "YYYY-MM-DD" strings handled in UTC so time zones and DST never shift a day.

export const DAY = 86400000;
export const parse = (s: string): number | null => { const m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : null; };
export const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
/** Today's date on the user's own calendar, as YYYY-MM-DD. Never use toISOString() for this: it is UTC, so India gets yesterday until 05:30. */
export const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export const today = () => { const d = new Date(); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()); };
export const pretty = (t: number) => new Date(t).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
export const short = (t: number) => new Date(t).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
export const daysIn = (y: number, m: number) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); // m is 0-based

/** Years, months and days from a to b (a ≤ b), the way people count birthdays and tenures. */
export function ymd(a: number, b: number) {
  const A = new Date(a), B = new Date(b);
  let y = B.getUTCFullYear() - A.getUTCFullYear(), m = B.getUTCMonth() - A.getUTCMonth(), d = B.getUTCDate() - A.getUTCDate();
  if (d < 0) { m--; const pm = (B.getUTCMonth() + 11) % 12, py = B.getUTCMonth() === 0 ? B.getUTCFullYear() - 1 : B.getUTCFullYear(); d += daysIn(py, pm); }
  if (m < 0) { y--; m += 12; }
  return { y, m, d };
}

/** Add months (or years × 12); a day that doesn't exist in the target month moves to its last day (31 Jan + 1 month = 28/29 Feb). */
export function addMonths(t: number, n: number) {
  const D = new Date(t), total = D.getUTCFullYear() * 12 + D.getUTCMonth() + n, y = Math.floor(total / 12), m = total - y * 12;
  return Date.UTC(y, m, Math.min(D.getUTCDate(), daysIn(y, m)));
}

export const plural = (n: number, w: string) => `${n.toLocaleString('en-IN')} ${w}${n === 1 ? '' : 's'}`;
