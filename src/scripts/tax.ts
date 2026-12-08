// Income tax for individuals, FY 2026-27 (AY 2027-28).
// Budget 2026 kept both regimes' slabs unchanged from FY 2025-26 (Business Today, 1 Feb 2026; Tata Capital slab tables).
// New regime: 0–4L nil, 4–8L 5%, 8–12L 10%, 12–16L 15%, 16–20L 20%, 20–24L 25%, above 24L 30%.
//   Standard deduction ₹75,000 (salaried). Rebate up to ₹60,000 if taxable income ≤ ₹12 lakh, with marginal relief just above.
// Old regime: 0–2.5L nil (3L if 60–79, 5L if 80+), 2.5–5L 5%, 5–10L 20%, above 10L 30%.
//   Standard deduction ₹50,000. Rebate up to ₹12,500 if taxable income ≤ ₹5 lakh.
// Both: surcharge 10% above ₹50L, 15% above ₹1Cr, 25% above ₹2Cr, 37% above ₹5Cr (old only; new caps at 25%), with marginal relief.
//   Health and education cess 4% on tax + surcharge.

export type Regime = 'new' | 'old';
export type Age = 'below60' | '60to79' | '80plus';
export interface TaxInput {
  income: number;            // gross annual income (salary + other)
  salaried: boolean;         // standard deduction applies
  age: Age;
  // old-regime deductions (ignored under new regime except employerNps)
  d80c: number; d80d: number; hra: number; homeLoan: number; nps: number; other: number;
  employerNps: number;       // allowed in both regimes
}
export interface TaxResult { regime: Regime; taxable: number; slabTax: number; rebate: number; surcharge: number; cess: number; total: number; deductions: number }

const NEW_SLABS: [number, number][] = [[400000, 0], [800000, 0.05], [1200000, 0.1], [1600000, 0.15], [2000000, 0.2], [2400000, 0.25], [Infinity, 0.3]];
const oldSlabs = (age: Age): [number, number][] => {
  const nil = age === '80plus' ? 500000 : age === '60to79' ? 300000 : 250000;
  return age === '80plus'
    ? [[500000, 0], [1000000, 0.2], [Infinity, 0.3]]
    : [[nil, 0], [500000, 0.05], [1000000, 0.2], [Infinity, 0.3]];
};
function slabTax(x: number, slabs: [number, number][]) {
  let tax = 0, prev = 0;
  for (const [top, rate] of slabs) { if (x > prev) tax += (Math.min(x, top) - prev) * rate; prev = top; }
  return tax;
}
const SURCH: [number, number][] = [[5e6, 0.1], [1e7, 0.15], [2e7, 0.25], [5e7, 0.37]];
function surcharge(taxable: number, tax: number, regime: Regime, slabs: [number, number][]) {
  const steps = SURCH.map(([t, r]) => [t, regime === 'new' && r > 0.25 ? 0.25 : r] as [number, number]);
  let rate = 0, threshold = 0;
  for (const [t, r] of steps) if (taxable > t) { rate = r; threshold = t; }
  if (!rate) return 0;
  const sc = tax * rate;
  // marginal relief: tax + surcharge can't exceed tax (with surcharge) at the threshold + income above the threshold
  const prevRate = steps.filter(([t]) => t < threshold).at(-1)?.[1] ?? 0;
  const atThreshold = slabTax(threshold, slabs) * (1 + prevRate);
  return Math.max(0, Math.min(sc, atThreshold + (taxable - threshold) - tax));
}

export function computeTax(i: TaxInput, regime: Regime): TaxResult {
  const sd = i.salaried ? (regime === 'new' ? 75000 : 50000) : 0;
  const ded = regime === 'new'
    ? sd + i.employerNps
    : sd + Math.min(i.d80c, 150000) + i.d80d + i.hra + Math.min(i.homeLoan, 200000) + Math.min(i.nps, 50000) + i.other + i.employerNps;
  const taxable = Math.max(0, Math.round(i.income - ded));
  const slabs = regime === 'new' ? NEW_SLABS : oldSlabs(i.age);
  const st = slabTax(taxable, slabs);
  let rebate = 0;
  if (regime === 'new') {
    if (taxable <= 1200000) rebate = Math.min(st, 60000);
    else rebate = Math.max(0, st - (taxable - 1200000)); // marginal relief: tax can't exceed income above ₹12L
  } else if (taxable <= 500000) rebate = Math.min(st, 12500);
  const afterRebate = st - rebate;
  const sc = surcharge(taxable, afterRebate, regime, slabs);
  const cess = (afterRebate + sc) * 0.04;
  return { regime, taxable, slabTax: Math.round(st), rebate: Math.round(rebate), surcharge: Math.round(sc), cess: Math.round(cess), total: Math.round(afterRebate + sc + cess), deductions: Math.round(ded) };
}

export const inr = (n: number) => (Math.round(n) < 0 ? '−₹' : '₹') + Math.abs(Math.round(n)).toLocaleString('en-IN');
