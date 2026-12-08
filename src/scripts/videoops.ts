// Video trimming and compression with WebCodecs (via mediabunny). Runs on the device's own video hardware.
import { Input, Output, Conversion, BlobSource, BufferTarget, ALL_FORMATS, Mp4OutputFormat, WebMOutputFormat, getFirstEncodableVideoCodec, getFirstEncodableAudioCodec } from 'mediabunny';

export const supported = () => typeof (globalThis as any).VideoEncoder === 'function' && typeof (globalThis as any).VideoDecoder === 'function';

export interface Info { duration: number; width: number; height: number; hasAudio: boolean; codec: string | null; container: string }
export async function probe(file: File): Promise<Info> {
  const input = new Input({ source: new BlobSource(file), formats: ALL_FORMATS });
  const v = await input.getPrimaryVideoTrack();
  if (!v) throw new Error('No video found in this file.');
  const a = await input.getPrimaryAudioTrack();
  const fmt = await input.getFormat();
  return { duration: await input.computeDuration(), width: v.displayWidth, height: v.displayHeight, hasAudio: !!a, codec: v.codec, container: fmt.name };
}

export interface Opts { start?: number; end?: number; maxHeight?: number; bitrate?: number; mute?: boolean; reencode?: boolean }
export interface Result { blob: Blob; ext: string; width: number; height: number }

export async function convert(file: File, o: Opts, onProgress?: (p: number) => void, signal?: { cancel?: () => void }): Promise<Result> {
  const input = new Input({ source: new BlobSource(file), formats: ALL_FORMATS });
  const v = await input.getPrimaryVideoTrack(); if (!v) throw new Error('No video found in this file.');
  const fmt = await input.getFormat();
  const W = v.displayWidth, H = v.displayHeight;
  const scale = o.maxHeight && Math.min(W, H) > o.maxHeight ? o.maxHeight / Math.min(W, H) : 1;
  const ow = Math.round((W * scale) / 2) * 2, oh = Math.round((H * scale) / 2) * 2;
  const reencode = !!(o.reencode || o.bitrate || scale < 1);
  let useMp4 = /mp4|mov|quicktime/i.test(fmt.name) || !/webm|matroska/i.test(fmt.name);
  let vCodec: any, aCodec: any;
  if (reencode) {
    vCodec = await getFirstEncodableVideoCodec(useMp4 ? ['avc', 'hevc', 'vp9'] : ['vp9', 'vp8', 'avc'], { width: ow, height: oh });
    if (!vCodec) throw new Error('This browser can’t encode video. Try Chrome or Edge.');
    if (vCodec === 'vp9' || vCodec === 'vp8') useMp4 = false;
    aCodec = o.mute ? null : await getFirstEncodableAudioCodec(useMp4 ? ['aac', 'opus'] : ['opus', 'vorbis']);
  }
  const output = new Output({ format: useMp4 ? new Mp4OutputFormat({ fastStart: 'in-memory' }) : new WebMOutputFormat(), target: new BufferTarget() });
  const conv = await Conversion.init({
    input, output,
    trim: o.start != null || o.end != null ? { start: o.start ?? 0, end: o.end ?? (await input.computeDuration()) } : undefined,
    video: reencode ? { width: ow, height: oh, fit: 'contain', codec: vCodec, bitrate: o.bitrate, forceTranscode: true } : {},
    audio: o.mute ? { discard: true } : reencode && aCodec ? { codec: aCodec, bitrate: 96_000 } : {},
  });
  if (!conv.isValid) throw new Error('This video can’t be processed here. Try Chrome or Edge on a computer.');
  if (onProgress) conv.onProgress = onProgress;
  if (signal) signal.cancel = () => conv.cancel();
  await conv.execute();
  const buf = (output.target as BufferTarget).buffer!;
  return { blob: new Blob([buf], { type: useMp4 ? 'video/mp4' : 'video/webm' }), ext: useMp4 ? 'mp4' : 'webm', width: ow, height: oh };
}

export const clock = (s: number) => { const t = Math.max(0, s); const m = Math.floor(t / 60), sec = t - m * 60; return `${m}:${sec.toFixed(1).padStart(4, '0')}`; };
