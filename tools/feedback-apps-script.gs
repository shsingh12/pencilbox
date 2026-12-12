/**
 * Pencil Box feedback inbox.
 * Lives inside the "Pencil Box Feedback" Google Sheet (Extensions > Apps Script).
 * The website sends feedback here; each message becomes one row. No names, emails or phone numbers are asked for or stored.
 *
 * One-time setup:
 *   1. Paste this whole file into the Apps Script editor and save.
 *   2. Choose the function "setup" at the top and press Run (allow access when Google asks).
 *   3. Deploy > New deployment > type "Web app" > Execute as: Me > Who has access: Anyone > Deploy.
 *   4. Copy the Web app URL (ends in /exec) and send it to Claude.
 */

const TYPES = ['bug', 'idea', 'tool_request', 'vote', 'rating'];
const MAX = { tool: 80, page: 200, message: 1000, device: 20, id: 40 };

/** Run once: freezes the header, adds dropdowns and column widths. */
function setup() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  sh.setName('Inbox');
  sh.setFrozenRows(1);
  sh.getRange('A1:M1').setFontWeight('bold').setBackground('#EEF0FF');
  const dd = (range, values) => sh.getRange(range).setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(values, true).setAllowInvalid(false).build());
  dd('H2:H', ['P0 broken', 'P1 wrong result', 'P2 UX friction', 'P3 idea']);
  dd('I2:I', ['S', 'M', 'L']);
  dd('K2:K', ['Approved', 'Later', 'Rejected', 'Need more info']);
  dd('L2:L', ['New', 'Tagged', 'In progress', 'Shipped', 'Closed']);
  sh.setColumnWidth(1, 140); sh.setColumnWidth(6, 420); sh.setColumnWidth(10, 260);
  sh.getRange('F2:F').setWrap(true); sh.getRange('J2:J').setWrap(true);
}

function doPost(e) {
  try {
    const d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (d.website) return ok(); // honeypot: bots fill hidden fields
    const type = TYPES.indexOf(d.type) >= 0 ? d.type : 'idea';
    const clip = (v, n) => String(v || '').replace(/[\r\n]+/g, ' ').replace(/^[=+\-@]/, "'$&").slice(0, n);
    const message = clip(d.message, MAX.message);
    if (!message && type !== 'vote' && type !== 'rating') return ok();
    // Drop exact repeats within 10 minutes (double taps, simple spam).
    const cache = CacheService.getScriptCache();
    const key = Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, type + d.tool + message + d.page + d.device));
    if (cache.get(key)) return ok();
    cache.put(key, '1', 600);
    const lock = LockService.getScriptLock(); lock.waitLock(5000);
    const sh = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    const when = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd HH:mm');
    sh.appendRow([when, clip(d.id, MAX.id), type, clip(d.tool, MAX.tool), clip(d.page, MAX.page), message, clip(d.device, MAX.device), '', '', '', '', 'New', '']);
    lock.releaseLock();
  } catch (err) { /* never show errors to visitors */ }
  return ok();
}

function ok() { return ContentService.createTextOutput('ok'); }
