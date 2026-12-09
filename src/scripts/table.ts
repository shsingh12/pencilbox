// Read and write simple tables: CSV/TSV text and the first sheet of an .xlsx file (values only, no formatting).
import { unzipSync, zipSync, strToU8, strFromU8 } from 'fflate';

export type Table = string[][];

/** RFC 4180 CSV parser: quoted fields, doubled quotes, newlines inside quotes. Delimiter is guessed if not given. */
export function parseCSV(text: string, delim?: string): Table {
  text = text.replace(/^﻿/, '');
  if (!delim) {
    const first = text.split(/\r?\n/, 1)[0] || '';
    const count = (d: string) => first.split(d).length - 1;
    delim = [',', '\t', ';', '|'].sort((a, b) => count(b) - count(a))[0];
    if (!count(delim)) delim = ',';
  }
  const rows: Table = []; let row: string[] = [], f = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; continue; }
    if (c === '"' && f === '') q = true;
    else if (c === delim) { row.push(f); f = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
    else f += c;
  }
  if (f !== '' || row.length) { row.push(f); rows.push(row); }
  return rows;
}

export function toCSV(t: Table, delim = ','): string {
  const esc = (v: string) => (/[",\n\r\t;]/.test(v) || v !== v.trim() ? `"${v.replace(/"/g, '""')}"` : v);
  return t.map((r) => r.map((v) => (delim === ',' ? esc(v) : v.replace(/[\t\n\r]/g, ' '))).join(delim)).join('\r\n');
}

const colIdx = (ref: string) => { let n = 0; for (const ch of ref.replace(/\d+/g, '')) n = n * 26 + ch.charCodeAt(0) - 64; return n - 1; };
const unxml = (s: string) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, (_, d) => String.fromCharCode(+d)).replace(/&amp;/g, '&');

/** First worksheet of an .xlsx as text. Date cells come out as YYYY-MM-DD. */
export function readXLSX(buf: ArrayBuffer): Table {
  const z = unzipSync(new Uint8Array(buf));
  const get = (p: string) => (z[p] ? strFromU8(z[p]) : '');
  const ss: string[] = [];
  for (const si of get('xl/sharedStrings.xml').match(/<si>[\s\S]*?<\/si>/g) || []) ss.push(unxml((si.match(/<t[^>]*>([\s\S]*?)<\/t>/g) || []).map((t) => t.replace(/<[^>]+>/g, '')).join('')));
  // First sheet in workbook order
  const rid = (get('xl/workbook.xml').match(/<sheet [^>]*r:id="([^"]+)"/) || [])[1];
  const rel = rid ? (get('xl/_rels/workbook.xml.rels').match(new RegExp(`Id="${rid}"[^>]*Target="([^"]+)"`)) || get('xl/_rels/workbook.xml.rels').match(new RegExp(`Target="([^"]+)"[^>]*Id="${rid}"`)) || [])[1] : '';
  const path = rel ? 'xl/' + rel.replace(/^\/?xl\//, '').replace(/^\//, '') : Object.keys(z).find((k) => /^xl\/worksheets\/sheet\d+\.xml$/.test(k))!;
  const xml = get(path);
  // Which cell styles are dates? Built-in date formats are 14–22 and 45–47; custom ones contain d, m or y outside quotes.
  const st = get('xl/styles.xml'), custom = new Map<number, string>();
  for (const m of st.matchAll(/<numFmt [^>]*numFmtId="(\d+)"[^>]*formatCode="([^"]*)"/g)) custom.set(+m[1], unxml(m[2]));
  const xfs = ((st.match(/<cellXfs[^>]*>([\s\S]*?)<\/cellXfs>/) || [])[1] || '').match(/<xf [^>]*>/g) || [];
  const isDate = xfs.map((xf) => { const id = +((xf.match(/numFmtId="(\d+)"/) || [])[1] || 0); if ((id >= 14 && id <= 22) || (id >= 45 && id <= 47)) return true; const f = custom.get(id); return !!f && /[dmy]/i.test(f.replace(/"[^"]*"|\[[^\]]*\]/g, '')) && !/[0#]/.test(f.replace(/"[^"]*"/g, '')); });
  const serial = (v: string) => { const n = +v, d = new Date(Math.round((n - 25569) * 86400000)); return n % 1 ? d.toISOString().slice(0, 16).replace('T', ' ') : d.toISOString().slice(0, 10); };
  if (!xml) throw new Error('No sheet found in this file');
  const t: Table = [];
  for (const r of xml.match(/<row[^>]*>[\s\S]*?<\/row>|<row[^>]*\/>/g) || []) {
    const ri = +((r.match(/ r="(\d+)"/) || [])[1] || t.length + 1) - 1, row: string[] = [];
    for (const c of r.match(/<c [^>]*?(?:\/>|>[\s\S]*?<\/c>)/g) || []) {
      const ref = (c.match(/ r="([A-Z]+\d+)"/) || [])[1], type = (c.match(/ t="(\w+)"/) || [])[1];
      const v = (c.match(/<v>([\s\S]*?)<\/v>/) || [])[1], is = c.match(/<is>([\s\S]*?)<\/is>/);
      const sIdx = +((c.match(/ s="(\d+)"/) || [])[1] || -1);
      const val = (!type || type === "n") && v !== undefined && isDate[sIdx] && Number.isFinite(+v) ? serial(v) : type === 's' ? ss[+v!] ?? '' : type === 'inlineStr' && is ? unxml(is[1].replace(/<[^>]+>/g, '')) : type === 'b' ? (v === '1' ? 'TRUE' : 'FALSE') : v !== undefined ? unxml(v) : '';
      row[ref ? colIdx(ref) : row.length] = val;
    }
    t[ri] = Array.from(row, (x) => x ?? '');
  }
  return Array.from(t, (x) => x ?? []);
}

/** Minimal valid .xlsx with one sheet. Numbers stay numbers; everything else is text. */
export function writeXLSX(t: Table): Uint8Array {
  const x = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
  const col = (i: number) => { let s = ''; i++; while (i) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
  const rows = t.map((r, ri) => `<row r="${ri + 1}">${r.map((v, ci) => {
    const ref = `${col(ci)}${ri + 1}`;
    return /^-?\d{1,15}(\.\d+)?$/.test(v) && !/^0\d/.test(v) ? `<c r="${ref}"><v>${v}</v></c>` : v === '' ? '' : `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${x(v)}</t></is></c>`;
  }).join('')}</row>`).join('');
  const files: Record<string, Uint8Array> = {
    '[Content_Types].xml': strToU8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>'),
    '_rels/.rels': strToU8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'),
    'xl/workbook.xml': strToU8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets></workbook>'),
    'xl/_rels/workbook.xml.rels': strToU8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>'),
    'xl/worksheets/sheet1.xml': strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${rows}</sheetData></worksheet>`),
  };
  return zipSync(files, { level: 6 });
}
