// QPDF (Apache-2.0) compiled to WebAssembly: locks and unlocks PDFs on the device. Loaded only when used.
import wasmUrl from '@neslinesli93/qpdf-wasm/dist/qpdf.wasm?url';

let ready: Promise<any> | null = null;
function qpdf() {
  if (!ready) {
    ready = import('@neslinesli93/qpdf-wasm').then(async (m: any) => {
      const create = m.default ?? m;
      const url = new URL(wasmUrl.replace(/^\//, '../'), location.href).href;
      return create({ locateFile: () => url, print: () => {}, printErr: () => {} });
    });
    ready.catch(() => { ready = null; });
  }
  return ready;
}

let n = 0;
/** Run qpdf on one input file; returns the exit code and the output bytes (if any). */
async function run(bytes: Uint8Array, args: (inp: string, out: string) => string[]): Promise<{ code: number; out: Uint8Array | null }> {
  const q = await qpdf();
  const id = ++n, inp = `/in${id}.pdf`, out = `/out${id}.pdf`;
  q.FS.writeFile(inp, bytes);
  let code = 2;
  try { code = q.callMain(args(inp, out)); } catch { code = 2; }
  let data: Uint8Array | null = null;
  try { if (code === 0 || code === 3) data = q.FS.readFile(out); } catch { data = null; }
  for (const f of [inp, out]) { try { q.FS.unlink(f); } catch {} }
  return { code, out: data };
}

export type UnlockResult = { ok: true; bytes: Uint8Array; hadOpenPassword: boolean } | { ok: false; reason: 'notlocked' | 'password' | 'damaged' };

export async function unlock(bytes: Uint8Array, password: string): Promise<UnlockResult> {
  // qpdf's --is-encrypted check isn't reliable in this build, so ask pdf-lib instead.
  try {
    const { PDFDocument } = await import('pdf-lib');
    const doc = await PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: false });
    if (!doc.isEncrypted) return { ok: false, reason: 'notlocked' };
  } catch { return { ok: false, reason: 'damaged' }; }
  // Opens with no password: it only carries print/copy limits.
  const free = await run(bytes, (i, o) => ['--password=', '--decrypt', i, o]);
  if (free.out) return { ok: true, bytes: free.out, hadOpenPassword: false };
  if (!password) return { ok: false, reason: 'password' };
  const r = await run(bytes, (i, o) => [`--password=${password}`, '--decrypt', i, o]);
  return r.out ? { ok: true, bytes: r.out, hadOpenPassword: true } : { ok: false, reason: 'password' };
}

export async function protect(bytes: Uint8Array, password: string, restrict: boolean): Promise<Uint8Array | null> {
  // With limits on, the owner password is random: nobody, us included, can lift them later.
  const owner = restrict ? crypto.getRandomValues(new Uint32Array(4)).join('-') : password;
  const limits = restrict ? ['--print=none', '--modify=none', '--extract=n', '--annotate=n', '--assemble=n', '--form=n'] : [];
  const r = await run(bytes, (i, o) => [i, '--encrypt', password, owner, '256', ...limits, '--', o]);
  return r.out;
}
