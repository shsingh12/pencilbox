// Small video helpers with no big library behind them, so the page can use them before the video engine loads.
export const supported = () => typeof (globalThis as any).VideoEncoder === 'function' && typeof (globalThis as any).VideoDecoder === 'function';
export const clock = (s: number) => { const t = Math.max(0, s); const m = Math.floor(t / 60), sec = t - m * 60; return `${m}:${sec.toFixed(1).padStart(4, '0')}`; };
