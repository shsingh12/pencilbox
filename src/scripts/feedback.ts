// Feedback, tool requests and votes go to the Pencil Box Feedback Google Sheet (via a Google Apps Script web app).
// Nothing personal is sent: no name, email or phone. Only the message, the tool, the page and the device type.
import { track } from './analytics';

const ENDPOINT = 'https://script.google.com/macros/s/AKfycbyJfXvWgTkllZpWgEuMff9rSJ8nbq4kA5TNfaMG-tNdsW1fGgxm-0zLLunfgpE0qgDhBw/exec';
export type FbType = 'bug' | 'idea' | 'tool_request' | 'vote' | 'rating';

const device = () => (matchMedia('(max-width:759px)').matches ? 'phone' : matchMedia('(max-width:1099px)').matches ? 'tablet' : 'desktop');
const rid = () => Math.random().toString(36).slice(2, 8).toUpperCase();

/** Send one row. Resolves true once handed to the network (the sheet's reply can't be read from here). */
export async function sendFeedback(type: FbType, message = '', tool = ''): Promise<boolean> {
  const body = JSON.stringify({ type, message: message.slice(0, 1000), tool, page: location.pathname, device: device(), id: rid() });
  track('feedback_sent', { feedback_type: type, tool_name: tool });
  if (!navigator.onLine) return false;
  // text/plain + no-cors keeps this a "simple" request, which Apps Script accepts without extra headers.
  // Apps Script saves the row first, then answers with a slow redirect, so don't wait more than 4 s for it.
  const req = fetch(ENDPOINT, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body, keepalive: true })
    .then(() => true, () => false);
  return Promise.race([req, new Promise<boolean>((r) => setTimeout(() => r(true), 4000))]);
}

const VOTES = 'pb.votes';
export const hasVoted = (slug: string) => { try { return (JSON.parse(localStorage.getItem(VOTES) || '[]') as string[]).includes(slug); } catch { return false; } };
export function vote(slug: string) {
  if (hasVoted(slug)) return Promise.resolve(true); // one vote per tool per browser
  try { const a = JSON.parse(localStorage.getItem(VOTES) || '[]'); if (!a.includes(slug)) { a.push(slug); localStorage.setItem(VOTES, JSON.stringify(a)); } } catch {}
  return sendFeedback('vote', '', slug);
}

let dlg: HTMLDialogElement | null = null;
/** A small "Send feedback" box, opened by any element with data-feedback (optionally data-feedback="tool-slug"). */
export function initFeedback() {
  document.addEventListener('click', (e) => {
    const t = (e.target as HTMLElement).closest<HTMLElement>('[data-feedback]');
    if (!t) return;
    e.preventDefault();
    open(t.dataset.feedback || '');
  });
}

function open(tool: string) {
  if (!dlg) {
    dlg = document.createElement('dialog');
    dlg.className = 'appdlg fbdlg';
    const h = new Date().getHours();
    const hello = h < 5 ? 'Hey there' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
    dlg.innerHTML = `<form method="dialog" class="fbf">
      <h2>${hello} 👋</h2>
      <p class="fb-hi">Thanks for stopping by. Big or small, we’d love to hear it.</p>
      <div class="chips" role="radiogroup" aria-label="Feedback type">
        <button type="button" class="chip" data-t="bug" aria-pressed="true">Something broke</button>
        <button type="button" class="chip" data-t="idea" aria-pressed="false">An idea</button>
      </div>
      <label class="sr" for="fb-msg">Your feedback</label>
      <textarea id="fb-msg" class="field" rows="4" maxlength="1000" required placeholder="What happened, or what would help?"></textarea>
      <input class="sr" tabindex="-1" autocomplete="off" name="website" aria-hidden="true" />
      <p class="muted fb-note">No name or email needed. We read every message.</p>
      <div class="fb-acts"><button class="btn ghost" type="button" value="cancel">Cancel</button><button class="btn" type="submit">Send</button></div>
    </form>`;
    document.body.appendChild(dlg);
    const f = dlg.querySelector('form')!;
    dlg.querySelectorAll<HTMLButtonElement>('[data-t]').forEach((b) => b.addEventListener('click', () =>
      dlg!.querySelectorAll('[data-t]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)))));
    dlg.querySelector<HTMLButtonElement>('[value=cancel]')!.addEventListener('click', () => dlg!.close());
    f.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const msg = (dlg!.querySelector('#fb-msg') as HTMLTextAreaElement).value.trim();
      if (!msg || (f.querySelector('[name=website]') as HTMLInputElement).value) return;
      const type = (dlg!.querySelector('[data-t][aria-pressed=true]') as HTMLElement).dataset.t as FbType;
      const okay = await sendFeedback(type, msg, dlg!.dataset.tool || '');
      f.innerHTML = okay
        ? '<h2>Thank you 💜</h2><p>Got it. We go through every message each week.</p><button class="btn" type="button">Done</button>'
        : '<h2>Couldn’t send</h2><p>Looks like you’re offline. Please try again in a bit.</p><button class="btn" type="button">Close</button>';
      f.querySelector('button')!.addEventListener('click', () => { dlg!.close(); dlg!.remove(); dlg = null; });
    });
  }
  dlg.dataset.tool = tool;
  dlg.showModal();
  (dlg.querySelector('#fb-msg') as HTMLTextAreaElement | null)?.focus();
}
