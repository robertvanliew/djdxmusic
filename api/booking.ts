import type { VercelRequest, VercelResponse } from '@vercel/node';
import { Resend } from 'resend';
import { createHash } from 'crypto';

// NOTE: everything this function needs is inlined below (no local relative
// imports). Vercel's builder here does not bundle cross-file imports even
// within api/ subdirectories — a prior version imported from ../src/lib and
// then from ./_lib/, and both hard-crashed every request in production with
// ERR_MODULE_NOT_FOUND. Confirmed via production logs before this fix.

const resend = new Resend(process.env.RESEND_API_KEY);

// ── Spam guard ────────────────────────────────────────────────────────────────
const SPAM_URL_RE = /https?:\/\//gi;
// Was 2500ms — real users with browser autofill/password managers fill every
// field in well under a second and were being silently dropped as spam (fake
// 200 returned, no email ever sent, no error shown). The honeypot field is
// the primary bot signal; this is now just a backstop against sub-200ms
// scripted submissions, not a real "did a human fill this out" check.
const MIN_FILL_MS = 200;
const MAX_LINKS = 2;

function isSpamSubmission({ honeypot, elapsedMs, message }: { honeypot: unknown; elapsedMs: unknown; message: string }): { spam: boolean; reason?: string } {
  if (typeof honeypot === 'string' && honeypot.trim() !== '') return { spam: true, reason: 'honeypot' };
  if (typeof elapsedMs !== 'number' || !Number.isFinite(elapsedMs) || elapsedMs < MIN_FILL_MS) return { spam: true, reason: 'too_fast' };
  const linkCount = (message.match(SPAM_URL_RE) || []).length;
  if (linkCount > MAX_LINKS) return { spam: true, reason: 'link_spam' };
  return { spam: false };
}

// ── Retargeting conversion reporting (best-effort, never blocks the response) ─
function sha256(value: string): string {
  return createHash('sha256').update(value.trim().toLowerCase()).digest('hex');
}

interface LeadEventInput {
  email: string;
  phone: string;
  eventSourceUrl: string;
  eventId?: string;
  clientIp?: string;
  userAgent?: string;
}

async function sendMetaLeadEvent(input: LeadEventInput): Promise<void> {
  const pixelId = process.env.VITE_META_PIXEL_ID;
  const accessToken = process.env.META_CAPI_ACCESS_TOKEN;
  if (!pixelId || !accessToken) return;

  const digitsOnlyPhone = input.phone.replace(/\D/g, '');
  const payload = {
    data: [{
      event_name: 'Lead',
      event_time: Math.floor(Date.now() / 1000),
      event_id: input.eventId,
      action_source: 'website',
      event_source_url: input.eventSourceUrl,
      user_data: {
        em: input.email ? [sha256(input.email)] : undefined,
        ph: digitsOnlyPhone ? [sha256(digitsOnlyPhone)] : undefined,
        client_ip_address: input.clientIp,
        client_user_agent: input.userAgent,
      },
    }],
  };

  try {
    await fetch(`https://graph.facebook.com/v20.0/${pixelId}/events?access_token=${accessToken}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch (err) {
    console.error('Meta CAPI error:', err);
  }
}

function normalizeTikTokPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith('1')) return `+${digits}`;
  return `+${digits}`;
}

async function sendTikTokLeadEvent(input: LeadEventInput): Promise<void> {
  const pixelId = process.env.VITE_TIKTOK_PIXEL_ID;
  const accessToken = process.env.TIKTOK_EVENTS_API_ACCESS_TOKEN;
  if (!pixelId || !accessToken) return;

  const payload = {
    event_source: 'web',
    event_source_id: pixelId,
    data: [{
      event: 'SubmitForm',
      event_time: Math.floor(Date.now() / 1000),
      event_id: input.eventId,
      user: {
        email: input.email ? [sha256(input.email)] : undefined,
        phone: input.phone ? [sha256(normalizeTikTokPhone(input.phone))] : undefined,
        ip: input.clientIp,
        user_agent: input.userAgent,
      },
      page: { url: input.eventSourceUrl },
    }],
  };

  try {
    await fetch('https://business-api.tiktok.com/open_api/v1.3/event/track/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Access-Token': accessToken },
      body: JSON.stringify(payload),
    });
  } catch (err) {
    console.error('TikTok Events API error:', err);
  }
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX = { name: 120, email: 254, phone: 30, eventType: 100, eventDate: 40, eventTime: 10, location: 200, message: 2000 };

// ── Free 72-hour date holds ────────────────────────────────────────────────
// Requesting a date (with an email) holds it automatically for 72 hours, so a
// client cannot ghost a date into limbo and DJ DX quotes while they are still
// committed. A signed contract and 50% deposit confirm it; otherwise it
// releases by itself. DJ DX gets a one-click release link.
//   hold:<date>      JSON { email, name, token, expiresAt, reminded } (TTL 72h)
//   holdtok:<token>  date (TTL 72h)
//   holds:index      sorted set of dates scored by expiry (pruned on read)
// GET ?holds=1 lists held dates (no personal data), GET ?release=<token>
// releases one, GET ?cron=holds (CRON_SECRET) sends the last-day reminder.
const SITE = 'https://djdxmusic.com';
const FROM = process.env.FROM_EMAIL || 'DJ DX <noreply@djdxmusic.com>';
const HOLD_SECONDS = 72 * 3600;
const REDIS_URL = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '';
const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '';
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

// ── Lead delivery ─────────────────────────────────────────────────────────────
// Resend v6 does not throw when a send is rejected (bad key, unverified sender,
// quota): it returns { error }. Before this, a rejected alert still answered
// 200, the visitor saw "sent", GA4 counted a lead, and the email never existed.
// Now every lead is also kept in Redis (newest first, last 1,000) and listed at
// /api/booking?leads=<LEADS_KEY>, and a failed alert is logged loudly.
// LEAD_NOTIFY_EMAIL (comma-separated) sends alerts straight to a real inbox
// instead of through the bookings@ forward.
const LEAD_TO = (process.env.LEAD_NOTIFY_EMAIL || 'bookings@djdxmusic.com').split(',').map(s => s.trim()).filter(Boolean);

async function saveLead(lead: Record<string, unknown>): Promise<boolean> {
  if (!REDIS_URL || !REDIS_TOKEN) return false;
  try {
    const r = await fetch(`${REDIS_URL}/pipeline`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${REDIS_TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify([['LPUSH', 'leads:log', JSON.stringify({ at: new Date().toISOString(), ...lead })], ['LTRIM', 'leads:log', '0', '999']]),
    });
    return r.ok;
  } catch { return false; }
}

async function redis(cmds: (string | number)[][]): Promise<unknown[]> {
  if (!REDIS_URL || !REDIS_TOKEN) return [];
  const r = await fetch(`${REDIS_URL}/pipeline`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${REDIS_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmds.map(c => c.map(String))),
  });
  return r.ok ? ((await r.json()) as { result?: unknown }[]).map(o => o.result) : [];
}

const fmtExpiry = (ms: number) => new Date(ms).toLocaleString('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }) + ' ET';
const fmtDate = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', { timeZone: 'UTC', weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

// ── What the client receives ─────────────────────────────────────────────────
// One design for the confirmation and the hold reminder. Tables and inline
// styles because Outlook and Gmail ignore most else; photos are JPEG because
// Outlook can't show WebP. Sent from and answered at bookings@, so a client who
// hits Reply reaches DJ DX. Nothing the visitor typed freely (message, location)
// is repeated here: anyone can enter someone else's address in a web form.
const CLIENT_FROM = 'DJ DX <bookings@djdxmusic.com>';
const BOOKINGS = 'bookings@djdxmusic.com';
const TYPES = ['Wedding', 'Corporate Event / Holiday Party', 'Private Party / Birthday', 'Sweet 16 / Quinceañera / Mitzvah', 'Prom / School Dance', 'DJ + Live Violin (Soul Shades)', 'Club / Venue Night'];
const firstNameOf = (name: string) => { const n = name.trim().split(/\s+/)[0] || ''; return /^[\p{L}\p{M}'’-]{1,30}$/u.test(n) ? n : ''; };
const clock = (hhmm: string) => { const m = /^(\d{1,2}):(\d{2})/.exec(hhmm); return m ? `${Number(m[1]) % 12 || 12}:${m[2]} ${Number(m[1]) < 12 ? 'AM' : 'PM'}` : ''; };

type ClientEmail = { preheader: string; type: string; title: string; intro: string; hold?: string; rows: [string, string][]; next: [string, string][]; ask: string; button: string; replySubject: string };

function clientEmail(e: ClientEmail): string {
  const body = "font-family:Geist,'Helvetica Neue',Helvetica,Arial,sans-serif;";
  const head = "font-family:'Archivo Black','Arial Black',Arial,sans-serif;font-weight:900;";
  const violin = /violin|wedding/i.test(e.type);
  const [photo, alt, caption] = violin ? ['dj-dx-and-julie-schatz', 'DJ DX at the decks beside violinist Julie Schatz', 'DJ DX with violinist Julie Schatz. Photo: Lance Swanston']
    : /corporate/i.test(e.type) ? ['dj-dx-rooftop-event', 'DJ DX at a rooftop garden reception in Manhattan, St. Patrick’s Cathedral behind', 'DJ DX at a rooftop reception in Midtown Manhattan']
    : ['dj-dx-at-the-decks', 'DJ DX smiling behind the decks under purple light', ''];
  const quote = violin
    ? ['Your performance set the tone for our event, and the addition of the violin amplified our guests’ experience and made the evening memorable.', 'Anna Naraine, NautaDutilh New York P.C.']
    : ['The music selection was well suited for the event, you read the crowd perfectly, and everyone had a great time.', 'Senior Office Manager, LS Power'];
  const row = ([label, value]: [string, string], i: number) => `<tr><td style="${body}padding:13px 0;${i ? 'border-top:1px solid #ddd5c3;' : ''}width:84px;font-size:14px;line-height:22px;color:#6b6254;vertical-align:top;">${label}</td><td style="${body}padding:13px 0 13px 12px;${i ? 'border-top:1px solid #ddd5c3;' : ''}font-size:16px;line-height:22px;font-weight:700;color:#1b1712;vertical-align:top;">${value}</td></tr>`;
  const step = ([when, what]: [string, string]) => `<tr><td style="${body}padding:0 0 18px;"><span style="display:block;font-size:16px;line-height:24px;font-weight:700;color:#f5e5a8;">${when}</span><span style="display:block;font-size:16px;line-height:25px;color:#d8d2c4;">${what}</span></td></tr>`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark light"><meta name="supported-color-schemes" content="dark light"><title>DJ DX</title>
<style>a[x-apple-data-detectors]{color:inherit!important;text-decoration:none!important}@media (max-width:480px){.px{padding-left:22px!important;padding-right:22px!important}.h1{font-size:34px!important;line-height:38px!important}.btn a{display:block!important;text-align:center!important}.btn{width:100%!important}}</style></head>
<body style="margin:0;padding:0;background:#0a0805;" bgcolor="#0a0805">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${e.preheader}${'&#847;&zwnj;&nbsp;'.repeat(40)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#0a0805" style="background:#0a0805;"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;">
<tr><td class="px" style="padding:26px 36px 22px;"><a href="${SITE}" style="${head}font-size:20px;line-height:24px;color:#f6f2e8;text-decoration:none;">DJ DX</a></td></tr>
<tr><td><img src="${SITE}/email/${photo}.jpg" width="600" alt="${alt}" style="display:block;width:100%;max-width:600px;height:auto;border:0;${body}font-size:14px;color:#d8d2c4;"></td></tr>
${caption ? `<tr><td class="px" style="${body}padding:10px 36px 0;font-size:13px;line-height:18px;color:#a39c8d;">${caption}</td></tr>` : ''}
<tr><td class="px" style="padding:30px 36px 0;"><h1 class="h1" style="${head}margin:0;font-size:42px;line-height:46px;letter-spacing:-0.5px;color:#f6f2e8;">${e.title}</h1>
<p style="${body}margin:16px 0 0;font-size:18px;line-height:28px;color:#d8d2c4;">${e.intro}</p></td></tr>
${e.hold ? `<tr><td class="px" style="padding:26px 36px 0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#C9A84C" style="background:#C9A84C;border-radius:14px;"><tr><td style="${body}padding:18px 22px;font-size:16px;line-height:25px;color:#1b1508;">${e.hold}</td></tr></table></td></tr>` : ''}
<tr><td class="px" style="padding:26px 36px 0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f6f2e8" style="background:#f6f2e8;border-radius:14px;"><tr><td style="padding:9px 22px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${e.rows.map(row).join('')}</table></td></tr></table></td></tr>
<tr><td class="px" style="padding:30px 36px 0;"><p style="${body}margin:0 0 20px;font-size:16px;line-height:26px;color:#d8d2c4;">${e.ask}</p>
<table role="presentation" class="btn" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="#C9A84C" style="background:#C9A84C;border-radius:999px;"><a href="mailto:${BOOKINGS}?subject=${encodeURIComponent(e.replySubject)}" style="${body}display:inline-block;padding:16px 30px;font-size:16px;line-height:20px;font-weight:700;color:#14100a;text-decoration:none;">${e.button}</a></td></tr></table>
<p style="${body}margin:16px 0 0;font-size:15px;line-height:24px;color:#a39c8d;">Or text DJ DX at <a href="tel:+16464703469" style="color:#f5e5a8;text-decoration:underline;white-space:nowrap;">646-470-3469</a></p></td></tr>
<tr><td class="px" style="padding:40px 36px 0;"><h2 style="${head}margin:0 0 18px;font-size:22px;line-height:28px;color:#f6f2e8;">What happens next</h2><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${e.next.map(step).join('')}</table></td></tr>
<tr><td class="px" style="padding:22px 36px 0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="border-top:1px solid #2c271e;padding:28px 0 0;"><p style="${body}margin:0;font-size:18px;line-height:28px;color:#f6f2e8;">“${quote[0]}”</p><p style="${body}margin:10px 0 0;font-size:14px;line-height:21px;color:#a39c8d;">${quote[1]}</p>
<p style="${body}margin:20px 0 0;font-size:16px;line-height:24px;"><a href="${SITE}/work" style="color:#f5e5a8;text-decoration:underline;">See recent events</a></p></td></tr></table></td></tr>
<tr><td class="px" style="${body}padding:36px 36px 40px;font-size:13px;line-height:21px;color:#a39c8d;">DJ DX, New York and New Jersey<br><a href="${SITE}" style="color:#a39c8d;text-decoration:underline;">djdxmusic.com</a> &nbsp; <a href="mailto:${BOOKINGS}" style="color:#a39c8d;text-decoration:underline;">${BOOKINGS}</a></td></tr>
</table></td></tr></table></body></html>`;
}

async function bookedDates(): Promise<string[]> {
  try {
    const r = await fetch(`${SITE}/.well-known/business.json`);
    const j = await r.json() as { availability?: { booked?: string[] } };
    return j.availability?.booked || [];
  } catch { return []; }
}

async function activeHolds(): Promise<{ date: string; expiresAt: number }[]> {
  const now = Date.now();
  const [, list] = await redis([['ZREMRANGEBYSCORE', 'holds:index', 0, now], ['ZRANGE', 'holds:index', 0, -1, 'WITHSCORES']]) as [unknown, string[] | undefined];
  const out: { date: string; expiresAt: number }[] = [];
  for (let i = 0; list && i < list.length; i += 2) out.push({ date: list[i], expiresAt: Number(list[i + 1]) });
  return out;
}

type HoldResult = { status: 'held' | 'taken' | 'booked' | 'unavailable'; expiresAt?: number; token?: string };

async function placeHold(date: string, email: string, name: string): Promise<HoldResult> {
  if (!ISO_DATE.test(date) || !email || !REDIS_URL) return { status: 'unavailable' };
  const today = new Date().toISOString().slice(0, 10);
  if (date <= today) return { status: 'unavailable' };
  if ((await bookedDates()).includes(date)) return { status: 'booked' };
  const token = Array.from(crypto.getRandomValues(new Uint8Array(18)), b => b.toString(16).padStart(2, '0')).join('');
  const expiresAt = Date.now() + HOLD_SECONDS * 1000;
  const [set] = await redis([['SET', `hold:${date}`, JSON.stringify({ email, name, token, expiresAt, reminded: false }), 'NX', 'EX', HOLD_SECONDS]]);
  if (set === 'OK') {
    await redis([['SET', `holdtok:${token}`, date, 'EX', HOLD_SECONDS], ['ZADD', 'holds:index', expiresAt, date]]);
    return { status: 'held', expiresAt, token };
  }
  const [cur] = await redis([['GET', `hold:${date}`]]);
  try {
    const h = JSON.parse(String(cur)) as { email: string; expiresAt: number; token: string };
    if (h.email.toLowerCase() === email.toLowerCase()) return { status: 'held', expiresAt: h.expiresAt, token: h.token };
    return { status: 'taken', expiresAt: h.expiresAt };
  } catch { return { status: 'unavailable' }; }
}

async function handleGet(req: VercelRequest, res: VercelResponse) {
  if (typeof req.query.leads === 'string') {
    const key = process.env.LEADS_KEY || '';
    const a = createHash('sha256').update(req.query.leads).digest('hex');
    const b = createHash('sha256').update(key).digest('hex');
    if (!key || a !== b) return res.status(404).send('Not found');
    const [list] = await redis([['LRANGE', 'leads:log', 0, 199]]) as [string[] | undefined];
    const leads = (list || []).map(s => { try { return JSON.parse(s) as Record<string, unknown>; } catch { return null; } }).filter(Boolean) as Record<string, unknown>[];
    const cell = (v: unknown) => escapeHtml(v == null ? '' : String(v));
    const when = (iso: unknown) => new Date(String(iso)).toLocaleString('en-US', { timeZone: 'America/New_York', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
    const rows = leads.map(l => `<tr${l.emailed === false ? ' class="bad"' : ''}><td>${cell(when(l.at))}</td><td>${cell(l.source)}${l.qualified ? '<br><span class="q">Qualified</span>' : ''}</td><td><b>${cell(l.name)}</b><br>${l.email ? `<a href="mailto:${cell(l.email)}">${cell(l.email)}</a>` : ''}${l.phone ? `<br><a href="tel:${cell(l.phone)}">${cell(l.phone)}</a>` : ''}</td><td>${cell(l.eventType)}<br>${cell(l.eventDate)}</td><td>${cell(l.location)}</td><td>${cell(l.message)}${l.proof ? `<br><small style="color:#C9A84C">Looked at: ${cell(l.proof)}</small>` : ''}</td><td>${l.emailed === false ? `NOT emailed<br><small>${cell(l.emailError)}</small>` : 'emailed'}</td></tr>`).join('');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(200).send(`<!doctype html><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>Leads | DJ DX</title><style>body{font-family:Arial,sans-serif;background:#0c0c0c;color:#eee;padding:24px}h1{color:#C9A84C}table{border-collapse:collapse;width:100%;font-size:14px}td,th{border-bottom:1px solid #333;padding:10px 8px;text-align:left;vertical-align:top}th{color:#999;font-weight:400}a{color:#C9A84C}tr.bad td{background:#3a1512}.q{display:inline-block;margin-top:4px;padding:2px 8px;border-radius:99px;background:#C9A84C;color:#111;font-size:12px;font-weight:700}</style><h1>Leads (${leads.length})</h1><p>Newest first. Rows in red never reached your inbox. Qualified = an upcoming date that isn't booked, an event type, and a location (${leads.filter(l => l.qualified).length} of ${leads.length}).</p><table><tr><th>When (ET)</th><th>Form</th><th>Who</th><th>Event</th><th>Where</th><th>Message</th><th>Alert</th></tr>${rows || '<tr><td colspan="7">No leads stored yet.</td></tr>'}</table>`);
  }
  if (req.query.holds) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({ holds: await activeHolds() });
  }
  if (typeof req.query.release === 'string' && /^[a-f0-9]{36}$/.test(req.query.release)) {
    const tok = req.query.release;
    const [date] = await redis([['GET', `holdtok:${tok}`]]) as [string | null];
    if (date) await redis([['DEL', `hold:${date}`, `holdtok:${tok}`], ['ZREM', 'holds:index', date]]);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(200).send(`<!doctype html><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><body style="font-family:Arial;background:#0c0c0c;color:#fff;padding:40px"><h1 style="color:#C9A84C">${date ? `Hold released: ${escapeHtml(fmtDate(date))}` : 'This hold already ended'}</h1><p>${date ? 'The date shows as open again on djdxmusic.com.' : 'It expired or was released earlier. Nothing else to do.'}</p></body>`);
  }
  if (req.query.cron === 'holds') {
    const secret = process.env.CRON_SECRET;
    if (!secret || req.headers.authorization !== `Bearer ${secret}`) return res.status(401).json({ error: 'Unauthorized' });
    // Last-day reminder: holds ending within the next 30 hours, sent once.
    const soon = (await activeHolds()).filter(h => h.expiresAt - Date.now() < 30 * 3600 * 1000);
    let sent = 0;
    for (const h of soon) {
      const [raw] = await redis([['GET', `hold:${h.date}`]]);
      if (!raw) continue;
      const hold = JSON.parse(String(raw)) as { email: string; name: string; token: string; expiresAt: number; reminded: boolean };
      if (hold.reminded) continue;
      await resend.emails.send({
        from: CLIENT_FROM, to: [hold.email], replyTo: BOOKINGS,
        subject: `Your hold on ${fmtDate(h.date)} ends soon`,
        html: clientEmail({
          type: '', preheader: `Held until ${escapeHtml(fmtExpiry(hold.expiresAt))}. Reply to keep it.`,
          title: firstNameOf(hold.name) ? `Your date is still yours, ${escapeHtml(firstNameOf(hold.name))}.` : 'Your date is still yours.',
          intro: 'Your free hold is almost over. After that, the date opens up for other clients.',
          rows: [['Date', escapeHtml(fmtDate(h.date))], ['Held until', escapeHtml(fmtExpiry(hold.expiresAt))]],
          ask: 'Want to keep it? Reply to this email and DJ DX will help you lock it in. If your plans changed, you don’t need to do anything.',
          button: 'Keep my date', replySubject: `Keep my date: ${fmtDate(h.date)}`,
          next: [['To keep the date', 'Sign the contract and send the 50% deposit before the hold ends.'], ['Still deciding?', 'Reply with your questions and DJ DX will answer them.']],
        }),
      });
      const ttl = Math.max(60, Math.round((hold.expiresAt - Date.now()) / 1000));
      await redis([['SET', `hold:${h.date}`, JSON.stringify({ ...hold, reminded: true }), 'EX', ttl]]);
      sent++;
    }
    return res.status(200).json({ checked: soon.length, reminded: sent });
  }
  return res.status(405).json({ error: 'Method not allowed' });
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'GET') return handleGet(req, res);
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  // "quick" is the stripped-down 4-field sticky-CTA form (name, phone-or-email,
  // event date, event type) — everything else gets a sensible placeholder so
  // the same email pipeline handles both, and DJ DX follows up by phone for
  // the missing details.
  const quick = req.body.quick === true;
  const { name, eventType, eventDate, honeypot, elapsedMs, metaEventId, pageUrl } = req.body;
  // Set when the inquiry comes from a music poll's "Book DJ DX to play this crowd" button
  const pollId = typeof req.body.pollId === 'string' && /^[a-z0-9]{6,12}$/.test(req.body.pollId) ? req.body.pollId : '';
  let { email, phone, eventStartTime, eventEndTime, location, message } = req.body;
  // Optional qualifiers (full form) and auto-detected AI referral (any form)
  const opt = (v: unknown, max = 80) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
  const guests = opt(req.body.guests), budget = opt(req.body.budget), heard = opt(req.body.heard);
  const aiReferral = opt(req.body.aiReferral, 40), aiLanding = opt(req.body.aiLanding, 200);
  // Which photos/videos/events the visitor looked at first (src/lib/proofTracking.ts)
  const proof = opt(req.body.proof, 300);
  // First and latest visit (src/lib/visitSource.ts). Never required: anything missing or odd is just left blank.
  const VISIT = [['utm_source', 'utm_source'], ['utm_medium', 'utm_medium'], ['utm_campaign', 'utm_campaign'], ['referrer', 'Referrer'], ['landing_page', 'Landing page']] as const;
  const visitOf = (which: 'first' | 'latest') => {
    const v: Record<string, string> = Object.fromEntries(VISIT.map(([k]) => [k, opt(req.body[`${which}_${k}`], 200)]));
    const at = opt(req.body[`${which}_visit_at`], 40);
    return Object.values(v).some(Boolean) ? { ...v, at: Number.isNaN(Date.parse(at)) ? '' : at } as Record<string, string> : null;
  };
  const firstVisit = visitOf('first'), latestVisit = visitOf('latest');
  const visitRow = (label: string, v: Record<string, string> | null) => v ? `              <tr style="border-top: 1px solid #eee;">
                <td style="padding: 10px 0; color: #888; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; vertical-align: top;">${label}</td>
                <td style="padding: 10px 0; color: #111; font-size: 15px; line-height: 1.6; word-break: break-word;">${v.at ? `${escapeHtml(new Date(v.at).toLocaleString('en-US', { timeZone: 'America/New_York', dateStyle: 'medium', timeStyle: 'short' }))}<br>` : ''}${VISIT.map(([k, name]) => `<span style="color: #888;">${name}:</span> ${escapeHtml(v[k]) || (k === 'referrer' ? 'none (direct, or an app that hides it)' : 'none')}`).join('<br>')}</td>
              </tr>` : '';

  if (quick) {
    if (!name || !eventType || !eventDate || (!email && !phone)) {
      return res.status(400).json({ error: 'Name, contact info, event date, and event type are required' });
    }
    email = email || '';
    phone = phone || '';
    eventStartTime = eventStartTime || 'TBD';
    eventEndTime = eventEndTime || 'TBD';
    location = location || 'Not provided (quick inquiry)';
    message = message || '(Quick inquiry — submitted via sticky CTA, no additional details provided.)';
  } else {
    // The full form used to require all nine fields, including exact start
    // and end times most people don't know yet when they first inquire.
    // Analytics showed ~half of everyone who started the form abandoned it.
    // Only what's needed to answer "is my date open?" is required now; the
    // rest is gathered on the follow-up call.
    if (!name || !email || !eventType || !eventDate) {
      return res.status(400).json({ error: 'Name, email, event date, and event type are required' });
    }
    phone = phone || '';
    eventStartTime = eventStartTime || 'TBD';
    eventEndTime = eventEndTime || 'TBD';
    location = location || 'Not provided yet';
    message = message || '(No additional details provided.)';
  }

  const spamCheck = isSpamSubmission({ honeypot, elapsedMs, message });
  if (spamCheck.spam) {
    console.warn('Booking submission flagged as spam', { reason: spamCheck.reason, elapsedMs, email });
    // Fake success so bots don't learn to route around this
    return res.status(200).json({ success: true });
  }

  // Type and length validation
  if (
    typeof name !== 'string' || name.length > MAX.name ||
    typeof email !== 'string' || email.length > MAX.email ||
    typeof phone !== 'string' || phone.length > MAX.phone ||
    typeof eventType !== 'string' || eventType.length > MAX.eventType ||
    typeof eventDate !== 'string' || eventDate.length > MAX.eventDate ||
    typeof eventStartTime !== 'string' || eventStartTime.length > MAX.eventTime ||
    typeof eventEndTime !== 'string' || eventEndTime.length > MAX.eventTime ||
    typeof location !== 'string' || location.length > MAX.location ||
    typeof message !== 'string' || message.length > MAX.message
  ) {
    return res.status(400).json({ error: 'Invalid input' });
  }

  if (email && !EMAIL_RE.test(email)) {
    return res.status(400).json({ error: 'Invalid email address' });
  }
  if (!quick && !email) {
    return res.status(400).json({ error: 'Invalid email address' });
  }

  // "I don't have a date yet" on the short form (src/components/BookingForm.tsx)
  const noDate = eventDate === 'No date yet' || eventDate === 'Date not decided'; // page form / pop-up

  // Free 72-hour hold (needs an email to confirm it to the client)
  const hold: HoldResult | null = req.body.hold === true && email && !noDate ? await placeHold(String(eventDate), email, String(name)).catch(() => ({ status: 'unavailable' as const })) : null;
  // A qualified inquiry: a specific upcoming date that isn't already booked,
  // an event type, and where the event is. Quick inquiries without a place
  // still count as leads, just not qualified ones. GA4 gets qualify_lead
  // from the browser when the response says so.
  const todayET = new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
  const qualified = /^\d{4}-\d{2}-\d{2}$/.test(eventDate) && eventDate >= todayET && !!eventType
    && !!location && !/^Not provided/.test(location) && hold?.status !== 'booked';
  const holdTag = hold?.status === 'held' ? '[HELD 72h] ' : hold?.status === 'taken' ? '[DATE ON HOLD FOR SOMEONE ELSE] ' : hold?.status === 'booked' ? '[DATE ALREADY BOOKED] ' : '';

  // Escape all fields before HTML interpolation
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safePhone = escapeHtml(phone);
  const safeEventType = escapeHtml(eventType);
  const safeEventDate = escapeHtml(eventDate);
  const safeEventStartTime = escapeHtml(eventStartTime);
  const safeEventEndTime = escapeHtml(eventEndTime);
  const safeLocation = escapeHtml(location);
  const safeMessage = escapeHtml(message);

  const leadRecord = { source: quick ? 'quick' : pollId ? 'poll' : 'booking', qualified, name, email, phone, eventType, eventDate, eventStartTime, eventEndTime, location, guests, budget, heard, aiReferral, proof, firstVisit, latestVisit, message: String(message).slice(0, 1500), pageUrl: typeof pageUrl === 'string' ? pageUrl.slice(0, 300) : '', hold: hold?.status || '' };
  let leadSaved = false;

  try {
    const ownerSend = await resend.emails.send({
      from: FROM,
      to: LEAD_TO,
      replyTo: email || undefined,
      subject: `${holdTag}${aiReferral ? `[AI: ${escapeHtml(aiReferral)}] ` : ''}${quick ? 'Quick Inquiry' : 'New Booking Inquiry'}${pollId ? ' (from Music Poll)' : ''} — ${safeEventType} | ${safeEventDate}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; color: #111; padding: 0; border-radius: 8px; overflow: hidden; border: 1px solid #e5e5e5;">
          <div style="background: #111111; padding: 28px 32px; border-bottom: 3px solid #C9A84C;">
            <h1 style="color: #C9A84C; font-size: 22px; margin: 0; letter-spacing: 0.04em;">${quick ? 'QUICK INQUIRY' : 'NEW BOOKING INQUIRY'}</h1>
            <p style="color: rgba(255,255,255,0.5); margin: 4px 0 0; font-size: 13px;">via djdxmusic.com${quick ? `. Short form, so ${email ? 'email' : 'call or text'} them for the details` : ''}</p>
          </div>

          <div style="padding: 28px 32px;">
            ${hold?.status === 'held' && hold.token && hold.expiresAt ? `<div style="margin: 0 0 18px; padding: 14px 16px; background: #fbf6e8; border: 1px solid #C9A84C; border-radius: 6px; font-size: 14px; line-height: 1.6; color: #111;">
              <strong>Date held for this client until ${escapeHtml(fmtExpiry(hold.expiresAt))}.</strong> Send the quote and contract while they are committed. Can't take it, or spam?
              <a href="${SITE}/api/booking?release=${hold.token}" style="color: #8a6d1f; font-weight: 700;">Release the hold</a>
            </div>` : hold && hold.status !== 'unavailable' ? `<div style="margin: 0 0 18px; padding: 14px 16px; background: #f4f4f4; border-radius: 6px; font-size: 14px; color: #111;">${hold.status === 'booked' ? 'This date is already on your booked list.' : `This date is already on hold for another client until ${escapeHtml(fmtExpiry(hold.expiresAt || Date.now()))}.`}</div>` : ''}
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 10px 0; color: #888; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; width: 120px; vertical-align: top;">Name</td>
                <td style="padding: 10px 0; color: #111; font-size: 15px; font-weight: 600;">${safeName}</td>
              </tr>
              <tr style="border-top: 1px solid #eee;">
                <td style="padding: 10px 0; color: #888; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; vertical-align: top;">Email</td>
                <td style="padding: 10px 0; font-size: 15px;">${safeEmail ? `<a href="mailto:${safeEmail}" style="color: #C9A84C; text-decoration: none;">${safeEmail}</a>` : '—'}</td>
              </tr>
              <tr style="border-top: 1px solid #eee;">
                <td style="padding: 10px 0; color: #888; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; vertical-align: top;">Phone</td>
                <td style="padding: 10px 0; color: #111; font-size: 15px;">${safePhone ? `<a href="tel:${safePhone}" style="color: #C9A84C; text-decoration: none;">${safePhone}</a>` : '—'}</td>
              </tr>
              <tr style="border-top: 1px solid #eee;">
                <td style="padding: 10px 0; color: #888; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; vertical-align: top;">Event Type</td>
                <td style="padding: 10px 0; color: #111; font-size: 15px;">${safeEventType}</td>
              </tr>${pollId ? `
              <tr style="border-top: 1px solid #eee;">
                <td style="padding: 10px 0; color: #888; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; vertical-align: top;">Music Poll</td>
                <td style="padding: 10px 0; color: #111; font-size: 15px;"><code>${pollId}</code> — the planner's crowd report is in the message below</td>
              </tr>` : ''}
              <tr style="border-top: 1px solid #eee;">
                <td style="padding: 10px 0; color: #888; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; vertical-align: top;">Event Date</td>
                <td style="padding: 10px 0; color: #111; font-size: 15px;">${safeEventDate}</td>
              </tr>
              <tr style="border-top: 1px solid #eee;">
                <td style="padding: 10px 0; color: #888; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; vertical-align: top;">Event Time</td>
                <td style="padding: 10px 0; color: #111; font-size: 15px;">${safeEventStartTime} – ${safeEventEndTime}</td>
              </tr>
              <tr style="border-top: 1px solid #eee;">
                <td style="padding: 10px 0; color: #888; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; vertical-align: top;">Location</td>
                <td style="padding: 10px 0; color: #111; font-size: 15px;">${safeLocation}</td>
              </tr>
${[guests ? `              <tr style="border-top: 1px solid #eee;">
                <td style="padding: 10px 0; color: #888; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; vertical-align: top;">Guests</td>
                <td style="padding: 10px 0; color: #111; font-size: 15px;">${escapeHtml(guests)}</td>
              </tr>` : '', budget ? `              <tr style="border-top: 1px solid #eee;">
                <td style="padding: 10px 0; color: #888; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; vertical-align: top;">Budget</td>
                <td style="padding: 10px 0; color: #111; font-size: 15px;">${escapeHtml(budget)}</td>
              </tr>` : '', (heard || !quick) ? `              <tr style="border-top: 1px solid #eee;">
                <td style="padding: 10px 0; color: #888; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; vertical-align: top;">Heard about us</td>
                <td style="padding: 10px 0; color: #111; font-size: 15px;">${escapeHtml(heard) || 'Not answered'}</td>
              </tr>` : '', aiReferral ? `              <tr style="border-top: 1px solid #eee;">
                <td style="padding: 10px 0; color: #888; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; vertical-align: top;">AI referral</td>
                <td style="padding: 10px 0; color: #111; font-size: 15px;">${escapeHtml(aiReferral) + (aiLanding ? ' → ' + escapeHtml(aiLanding) : '') + ' (auto-detected)'}</td>
              </tr>` : '', proof ? `              <tr style="border-top: 1px solid #eee;">
                <td style="padding: 10px 0; color: #888; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; vertical-align: top;">Looked at</td>
                <td style="padding: 10px 0; color: #111; font-size: 15px;">${escapeHtml(proof)}</td>
              </tr>` : '', visitRow('First visit', firstVisit), visitRow('Latest visit', latestVisit)].join('')}
              <tr style="border-top: 1px solid #eee;">
                <td style="padding: 10px 0; color: #888; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; vertical-align: top;">Message</td>
                <td style="padding: 10px 0; color: #111; font-size: 15px; line-height: 1.7;">${safeMessage.replace(/\n/g, '<br>')}</td>
              </tr>
            </table>

            <div style="margin-top: 28px; padding-top: 20px; border-top: 1px solid #eee;">
              ${safeEmail ? `
              <a href="mailto:${safeEmail}" style="display: inline-block; background: #C9A84C; color: #111; padding: 12px 28px; border-radius: 6px; text-decoration: none; font-weight: 700; font-size: 13px; letter-spacing: 0.06em;">
                REPLY TO ${safeName.split(' ')[0].toUpperCase()}
              </a>` : `
              <a href="tel:${safePhone}" style="display: inline-block; background: #C9A84C; color: #111; padding: 12px 28px; border-radius: 6px; text-decoration: none; font-weight: 700; font-size: 13px; letter-spacing: 0.06em;">
                CALL ${safeName.split(' ')[0].toUpperCase()}
              </a>`}
            </div>
          </div>
        </div>
      `,
    });

    const ownerErr = ownerSend.error;
    const saved = await saveLead({ ...leadRecord, emailed: !ownerErr, ...(ownerErr ? { emailError: ownerErr.message } : {}) });
    leadSaved = saved;
    if (ownerErr) {
      console.error('LEAD ALERT EMAIL FAILED (lead saved: ' + saved + '):', ownerErr);
      // Only tell the visitor it worked if the lead is safely stored somewhere.
      if (!saved) return res.status(500).json({ error: 'Failed to send inquiry' });
    }

    // Send confirmation to the person who inquired — only possible if we have their email
    if (email) {
      const first = firstNameOf(name), held = hold?.status === 'held' && !!hold.expiresAt;
      const when = ISO_DATE.test(eventDate) ? fmtDate(eventDate) : '';
      const from = clock(eventStartTime), to = clock(eventEndTime), times = from && to ? `${from} to ${to}` : from ? `Starts ${from}` : '';
      const conf = await resend.emails.send({
        from: CLIENT_FROM, to: [email], replyTo: BOOKINGS,
        subject: held ? `Your date is on hold: ${when}` : first ? `Got your inquiry, ${first}` : 'Got your inquiry',
        html: clientEmail({
          type: eventType,
          preheader: 'DJ DX will reply within 24 hours. Reply to this email any time to add details.',
          title: first ? `Got it, ${escapeHtml(first)}.` : 'Got it, thank you.',
          intro: `DJ DX will reply within 24 hours with ${held ? 'your quote and contract' : noDate ? 'pricing and the dates that could work' : hold?.status === 'booked' || hold?.status === 'taken' ? 'pricing and your options' : 'availability and pricing'}.`,
          hold: held ? `<strong>This date is held for you, free, until ${escapeHtml(fmtExpiry(hold.expiresAt!))}.</strong> Nobody else can book it in that time.`
            : hold?.status === 'taken' ? '<strong>Another client has this date on hold right now.</strong> If their hold ends, you will be the first to know.'
            : hold?.status === 'booked' ? '<strong>This date is already booked.</strong> DJ DX will reply with other dates that could work.' : undefined,
          rows: [['Event', escapeHtml(TYPES.includes(eventType) ? eventType : 'Your event')], ['Date', when ? escapeHtml(when) : 'Not decided yet'], ...(times ? [['Time', times] as [string, string]] : [])],
          ask: 'Reply to this email with anything you already know, like the venue, the start and end time, how many guests, or songs you love. It helps DJ DX send you an exact price.',
          button: 'Reply with details', replySubject: `Details for my event${when ? ` on ${when}` : ''}`,
          next: held
            ? [['Within 24 hours', 'Your quote and contract arrive in your inbox.'], ['Before your hold ends', 'Sign the contract and send the 50% deposit. That locks in your date.']]
            : [['Within 24 hours', 'DJ DX answers your questions and sends your price.'], ['When you’re ready', 'A signed contract and a 50% deposit lock in your date.']],
        }),
      });
      if (conf.error) console.error('Inquiry confirmation email failed:', conf.error);
    }

    const eventSourceUrl = typeof pageUrl === 'string' && pageUrl.startsWith('https://djdxmusic.com') ? pageUrl : 'https://djdxmusic.com/';
    const clientIp = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim();
    const userAgent = req.headers['user-agent'];
    const eventId = typeof metaEventId === 'string' ? metaEventId : undefined;

    await Promise.all([
      sendMetaLeadEvent({ email, phone, eventSourceUrl, eventId, clientIp, userAgent }),
      sendTikTokLeadEvent({ email, phone, eventSourceUrl, eventId, clientIp, userAgent }),
    ]);

    return res.status(200).json({ success: true, qualified, ...(hold && hold.status !== 'unavailable' ? { hold: { status: hold.status, expiresAt: hold.expiresAt } } : {}) });
  } catch (err) {
    console.error('Booking email error:', err);
    if (!leadSaved && await saveLead({ ...leadRecord, emailed: false, emailError: String(err) })) {
      return res.status(200).json({ success: true });
    }
    return res.status(500).json({ error: 'Failed to send inquiry' });
  }
}
