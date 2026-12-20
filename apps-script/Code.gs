/**
 * Osaka2026 consent-based security-awareness event log.
 * AI provenance: ChatGPT GPT-6, 2026-12-20, conversation "osaka2026 ログイン情報".
 * Collects only consented, coarse browser metadata. NEVER passwords, IP addresses,
 * geolocation, authentication tokens or complete user-agent strings.
 */
const SPREADSHEET_ID = '1Dhw4OKq90HT7bmzJMLZY1Vj5wlTGNEXT4qVrNM6pePI';
const SHEET_NAME = 'シート1';
const ALLOWED_EVENTS = ['login_failed', 'login_success'];

function doPost(e) {
  try {
    const raw = e && e.postData && e.postData.contents;
    if (!raw || raw.length > 2048) throw new Error('Invalid payload');
    const p = JSON.parse(raw);
    if (p.consent !== true || !ALLOWED_EVENTS.includes(p.event)) throw new Error('Not allowed');
    if (!/^[a-zA-Z0-9-]{12,80}$/.test(String(p.sessionId || ''))) throw new Error('Invalid session');
    const attempts = Math.max(0, Math.min(100, Math.floor(Number(p.failures) || 0)));
    const safe = (v, max) => {
      let t = String(v ?? '').slice(0, max).replace(/[\r\n\t]/g, ' ');
      return /^[=+\-@]/.test(t) ? "'" + t : t;
    };
    const lock = LockService.getScriptLock();
    if (!lock.tryLock(3000)) throw new Error('Busy');
    try {
      const cache = CacheService.getScriptCache();
      const key = 'attempts:' + p.sessionId;
      const hits = Number(cache.get(key) || 0);
      if (hits >= 30) return json({ok:false,reason:'rate_limited'});
      const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAME);
      if (!sheet) throw new Error('Sheet missing');
      sheet.appendRow([
        new Date().toISOString(), p.event, safe(p.sessionId,80), attempts,
        safe(p.language,32), safe(p.device,20), safe(p.timezone,64),
        Math.max(0,Math.min(20000,Math.floor(Number(p.screenWidth) || 0))),
        p.https === true ? 'はい' : 'いいえ', '同意あり'
      ]);
      cache.put(key, String(hits + 1), 3600);
    } finally { lock.releaseLock(); }
    return json({ok:true});
  } catch(err) {
    return json({ok:false,error:'invalid_request'});
  }
}
function json(value) {
  return ContentService.createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}
