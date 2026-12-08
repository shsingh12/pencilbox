// Elements 1–118. Masses are IUPAC standard atomic weights (abridged); [n] = mass number of the most stable isotope.
const RAW = `H Hydrogen 1.008|He Helium 4.0026|Li Lithium 6.94|Be Beryllium 9.0122|B Boron 10.81|C Carbon 12.011|N Nitrogen 14.007|O Oxygen 15.999|F Fluorine 18.998|Ne Neon 20.180|Na Sodium 22.990|Mg Magnesium 24.305|Al Aluminium 26.982|Si Silicon 28.085|P Phosphorus 30.974|S Sulfur 32.06|Cl Chlorine 35.45|Ar Argon 39.95|K Potassium 39.098|Ca Calcium 40.078|Sc Scandium 44.956|Ti Titanium 47.867|V Vanadium 50.942|Cr Chromium 51.996|Mn Manganese 54.938|Fe Iron 55.845|Co Cobalt 58.933|Ni Nickel 58.693|Cu Copper 63.546|Zn Zinc 65.38|Ga Gallium 69.723|Ge Germanium 72.630|As Arsenic 74.922|Se Selenium 78.971|Br Bromine 79.904|Kr Krypton 83.798|Rb Rubidium 85.468|Sr Strontium 87.62|Y Yttrium 88.906|Zr Zirconium 91.224|Nb Niobium 92.906|Mo Molybdenum 95.95|Tc Technetium [98]|Ru Ruthenium 101.07|Rh Rhodium 102.91|Pd Palladium 106.42|Ag Silver 107.87|Cd Cadmium 112.41|In Indium 114.82|Sn Tin 118.71|Sb Antimony 121.76|Te Tellurium 127.60|I Iodine 126.90|Xe Xenon 131.29|Cs Caesium 132.91|Ba Barium 137.33|La Lanthanum 138.91|Ce Cerium 140.12|Pr Praseodymium 140.91|Nd Neodymium 144.24|Pm Promethium [145]|Sm Samarium 150.36|Eu Europium 151.96|Gd Gadolinium 157.25|Tb Terbium 158.93|Dy Dysprosium 162.50|Ho Holmium 164.93|Er Erbium 167.26|Tm Thulium 168.93|Yb Ytterbium 173.05|Lu Lutetium 174.97|Hf Hafnium 178.49|Ta Tantalum 180.95|W Tungsten 183.84|Re Rhenium 186.21|Os Osmium 190.23|Ir Iridium 192.22|Pt Platinum 195.08|Au Gold 196.97|Hg Mercury 200.59|Tl Thallium 204.38|Pb Lead 207.2|Bi Bismuth 208.98|Po Polonium [209]|At Astatine [210]|Rn Radon [222]|Fr Francium [223]|Ra Radium [226]|Ac Actinium [227]|Th Thorium 232.04|Pa Protactinium 231.04|U Uranium 238.03|Np Neptunium [237]|Pu Plutonium [244]|Am Americium [243]|Cm Curium [247]|Bk Berkelium [247]|Cf Californium [251]|Es Einsteinium [252]|Fm Fermium [257]|Md Mendelevium [258]|No Nobelium [259]|Lr Lawrencium [266]|Rf Rutherfordium [267]|Db Dubnium [268]|Sg Seaborgium [269]|Bh Bohrium [270]|Hs Hassium [269]|Mt Meitnerium [278]|Ds Darmstadtium [281]|Rg Roentgenium [282]|Cn Copernicium [285]|Nh Nihonium [286]|Fl Flerovium [289]|Mc Moscovium [290]|Lv Livermorium [293]|Ts Tennessine [294]|Og Oganesson [294]`;

export type Cat = 'alkali' | 'alkaline' | 'transition' | 'post' | 'metalloid' | 'nonmetal' | 'halogen' | 'noble' | 'lanthanide' | 'actinide';
export interface El { z: number; sym: string; name: string; mass: number; stable: boolean; cat: Cat; group: number | null; period: number; block: string; state: string; config: string; predicted: boolean }

export const CAT_NAME: Record<Cat, string> = {
  alkali: 'Alkali metal', alkaline: 'Alkaline earth metal', transition: 'Transition metal', post: 'Post-transition metal', metalloid: 'Metalloid',
  nonmetal: 'Non-metal', halogen: 'Halogen', noble: 'Noble gas', lanthanide: 'Lanthanide', actinide: 'Actinide',
};

const SETS: [Cat, number[]][] = [
  ['alkali', [3, 11, 19, 37, 55, 87]], ['alkaline', [4, 12, 20, 38, 56, 88]], ['noble', [2, 10, 18, 36, 54, 86, 118]],
  ['halogen', [9, 17, 35, 53, 85, 117]], ['metalloid', [5, 14, 32, 33, 51, 52]], ['nonmetal', [1, 6, 7, 8, 15, 16, 34]],
  ['post', [13, 31, 49, 50, 81, 82, 83, 84, 113, 114, 115, 116]],
];
function category(z: number): Cat {
  if (z >= 57 && z <= 71) return 'lanthanide';
  if (z >= 89 && z <= 103) return 'actinide';
  for (const [c, l] of SETS) if (l.includes(z)) return c;
  return 'transition';
}
const STARTS = [1, 3, 11, 19, 37, 55, 87];
function place(z: number): { period: number; group: number | null } {
  const period = STARTS.filter((s) => z >= s).length, i = z - STARTS[period - 1];
  if (period === 1) return { period, group: z === 1 ? 1 : 18 };
  if (period <= 3) return { period, group: i < 2 ? i + 1 : i + 11 };
  if (period <= 5) return { period, group: i + 1 };
  if (i < 2) return { period, group: i + 1 };
  if (i <= 16) return { period, group: null }; // f-block row
  return { period, group: i - 13 };
}

// Electron configuration by filling order, with the known exceptions.
const ORDER = ['1s', '2s', '2p', '3s', '3p', '4s', '3d', '4p', '5s', '4d', '5p', '6s', '4f', '5d', '6p', '7s', '5f', '6d', '7p'];
const CAP: Record<string, number> = { s: 2, p: 6, d: 10, f: 14 };
const NOBLE: [number, string][] = [[86, 'Rn'], [54, 'Xe'], [36, 'Kr'], [18, 'Ar'], [10, 'Ne'], [2, 'He']];
const EXC: Record<number, string> = {
  24: '3d5 4s1', 29: '3d10 4s1', 41: '4d4 5s1', 42: '4d5 5s1', 44: '4d7 5s1', 45: '4d8 5s1', 46: '4d10', 47: '4d10 5s1',
  57: '5d1 6s2', 58: '4f1 5d1 6s2', 64: '4f7 5d1 6s2', 78: '4f14 5d9 6s1', 79: '4f14 5d10 6s1',
  89: '6d1 7s2', 90: '6d2 7s2', 91: '5f2 6d1 7s2', 92: '5f3 6d1 7s2', 93: '5f4 6d1 7s2', 96: '5f7 6d1 7s2', 103: '5f14 7s2 7p1',
};
const SUP: Record<string, string> = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
function config(z: number): string {
  const core = NOBLE.find(([n]) => n < z);
  let body: string;
  if (EXC[z]) body = EXC[z];
  else {
    const fill: [string, number][] = []; let left = z;
    for (const o of ORDER) { if (!left) break; const n = Math.min(CAP[o[1]], left); fill.push([o, n]); left -= n; }
    const coreN = core ? core[0] : 0; let skip = coreN;
    const rest: [string, number][] = [];
    for (const [o, n] of fill) { if (skip >= n) { skip -= n; continue; } rest.push([o, n - skip]); skip = 0; }
    const lv = 'spdf';
    rest.sort((a, b) => +a[0][0] - +b[0][0] || lv.indexOf(a[0][1]) - lv.indexOf(b[0][1]));
    body = rest.map(([o, n]) => o + n).join(' ');
  }
  const pretty = body.replace(/([spdf])(\d+)/g, (_, l, n) => l + String(n).split('').map((d) => SUP[d]).join(''));
  return (core && z > core[0] ? `[${core[1]}] ` : '') + pretty;
}
const GAS = [1, 2, 7, 8, 9, 10, 17, 18, 36, 54, 86], LIQUID = [35, 80];

export const ELEMENTS: El[] = RAW.split('|').map((r, i) => {
  const [sym, name, m] = r.split(' '), z = i + 1, { period, group } = place(z), cat = category(z);
  const block = cat === 'lanthanide' || cat === 'actinide' ? (z === 71 || z === 103 ? 'd' : 'f') : group === 1 || group === 2 || z === 2 ? 's' : group! >= 13 ? 'p' : 'd';
  return {
    z, sym, name, mass: parseFloat(m.replace(/[[\]]/g, '')), stable: !m.startsWith('['), cat, group, period, block,
    state: z >= 100 ? 'Unknown' : GAS.includes(z) ? 'Gas' : LIQUID.includes(z) ? 'Liquid' : 'Solid', config: config(z), predicted: z > 103,
  };
});
export const BY_SYMBOL = new Map(ELEMENTS.map((e) => [e.sym, e]));
