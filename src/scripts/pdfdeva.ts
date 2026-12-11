// Hindi (Devanagari) text in pdf-lib PDFs.
// pdf-lib draws text glyph by glyph with plain advances, so Devanagari marks land in the wrong place,
// and our Latin fonts have no Devanagari glyphs at all. This helper:
//  1. loads Noto Sans Devanagari (OFL) only when the page holds Devanagari text,
//  2. splits each string into Devanagari and other runs,
//  3. shapes Devanagari runs with fontkit (same glyphs as HarfBuzz) and places every glyph with its
//     GPOS offsets, so matras, conjuncts and reph come out right,
//  4. keeps the text searchable and copyable (the font's ToUnicode map is built from the real text).
// Fonts are marked, and PDFPage.drawText / PDFFont.widthOfTextAtSize are patched once, so every tool that
// draws with a marked font gets Hindi for free.

type Lib = typeof import('pdf-lib');
type PDFDocument = import('pdf-lib').PDFDocument;
type PDFFont = import('pdf-lib').PDFFont;

export const DEVA = /[ऀ-ॿ꣠-ꣿ᳐-᳿]/;
const RUN = /([ऀ-ॿ꣠-ꣿ᳐-᳿‌‍]+(?:[  ]+[ऀ-ॿ꣠-ꣿ᳐-᳿‌‍]+)*)/;

interface Deva { font: PDFFont; fk: any; scale: number }
const MARK = new WeakMap<PDFFont, Deva>();

/** True when anything typed on this page (fields, editable areas, previews) contains Devanagari. */
export function pageHasDevanagari(): boolean {
  const vals: string[] = [];
  document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input, textarea').forEach((e) => vals.push(e.value));
  document.querySelectorAll<HTMLElement>('[contenteditable], main').forEach((e) => vals.push(e.innerText || ''));
  return DEVA.test(vals.join(' '));
}

function runs(text: string): [string, boolean][] {
  return text.split(RUN).filter((s) => s !== '').map((s) => [s, DEVA.test(s)]);
}

let patched = false;
function patch(lib: Lib) {
  if (patched) return;
  patched = true;
  const { PDFPage, PDFFont, PDFHexString, PDFName, PDFOperator, beginText, endText, setFontAndSize, setTextMatrix, showText, setFillingColor, pushGraphicsState, popGraphicsState, setGraphicsState, rgb } = lib;
  const width0 = PDFFont.prototype.widthOfTextAtSize;
  PDFFont.prototype.widthOfTextAtSize = function (this: PDFFont, text: string, size: number) {
    const d = MARK.get(this);
    if (!d || !DEVA.test(text)) return width0.call(this, text, size);
    return runs(text).reduce((w, [s, isDeva]) => w + (isDeva ? devaWidth(d, s, size) : s ? width0.call(this, s, size) : 0), 0);
  };
  const draw0 = PDFPage.prototype.drawText;
  PDFPage.prototype.drawText = function (this: any, text: string, opts: any = {}) {
    const d = opts.font && MARK.get(opts.font);
    if (!d || !DEVA.test(text) || opts.rotate?.angle) return draw0.call(this, text, opts);
    const size = opts.size ?? 24, lh = opts.lineHeight ?? size * 1.2;
    String(text).split(/\r?\n/).forEach((line, li) => {
      let x = opts.x ?? 0;
      const y = (opts.y ?? 0) - li * lh;
      for (const [s, isDeva] of runs(line)) {
        if (!isDeva) { if (s) { draw0.call(this, s, { ...opts, x, y, lineHeight: undefined, maxWidth: undefined }); x += width0.call(opts.font, s, size); } continue; }
        // encodeText registers the glyphs (subset + ToUnicode) and returns 4 hex digits per glyph, in layout order.
        const hex = d.font.encodeText(s).asString();
        const lay = d.fk.layout(s);
        const key = this.node.newFontDictionary(d.font.name, d.font.ref);
        const k = d.scale * size;
        const ops: any[] = [pushGraphicsState()];
        const gs = opts.opacity !== undefined ? this.maybeEmbedGraphicsState?.({ opacity: opts.opacity }) : undefined;
        if (gs) ops.push(setGraphicsState(gs));
        // ActualText makes copy, search and screen readers get the logical Hindi text, not the visual glyph order.
        ops.push(PDFOperator.of('BDC' as any, [PDFName.of('Span'), this.doc.context.obj({ ActualText: PDFHexString.fromText(s) })]));
        ops.push(setFillingColor(opts.color ?? rgb(0, 0, 0)), beginText(), setFontAndSize(key, size));
        let pen = 0;
        lay.glyphs.forEach((_g: any, i: number) => {
          const p = lay.positions[i];
          ops.push(setTextMatrix(1, 0, 0, 1, x + (pen + p.xOffset) * k, y + p.yOffset * k));
          ops.push(showText(PDFHexString.of(hex.slice(i * 4, i * 4 + 4))));
          pen += p.xAdvance;
        });
        ops.push(endText(), PDFOperator.of('EMC' as any), popGraphicsState());
        this.pushOperators(...ops);
        x += pen * k;
      }
    });
  };
}

function devaWidth(d: Deva, s: string, size: number) {
  return d.fk.layout(s).positions.reduce((w: number, p: any) => w + p.xAdvance, 0) * d.scale * size;
}

/** Give `reg` and `bold` Hindi support in this PDF. Loads fonts only when the page has Devanagari, unless `force`. */
export async function withDevanagari(pdf: PDFDocument, reg: PDFFont, bold: PDFFont, force = false) {
  if (!force && !pageHasDevanagari()) return;
  const [lib, { default: fontkit }] = await Promise.all([import('pdf-lib'), import('@pdf-lib/fontkit'), import('regenerator-runtime/runtime.js')]);
  patch(lib);
  pdf.registerFontkit(fontkit);
  const get = (f: string) => fetch(new URL(`../fonts/${f}`, location.href).href).then((r) => { if (!r.ok) throw new Error('font'); return r.arrayBuffer(); });
  const [r, b] = await Promise.all([get('NotoSansDevanagari.ttf'), get('NotoSansDevanagari-Bold.ttf')]);
  for (const [base, bytes] of [[reg, r], [bold, b]] as [PDFFont, ArrayBuffer][]) {
    const font = await pdf.embedFont(bytes, { subset: true });
    const fk = fontkit.create(new Uint8Array(bytes));
    MARK.set(base, { font, fk, scale: 1 / fk.unitsPerEm });
  }
}
