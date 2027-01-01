import type { VercelRequest, VercelResponse } from '@vercel/node';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { z } from 'zod';
import { Resend } from 'resend';
import { randomUUID, createPrivateKey, createPublicKey, sign, verify, createHash } from 'crypto';
import { generateText } from 'ai';
import { openai } from '@ai-sdk/openai';
import { google } from '@ai-sdk/google';
import { anthropic } from '@ai-sdk/anthropic';

// One serverless function for the AI identity stack. The Vercel Hobby plan
// allows 12 functions per deployment, so the MCP server, the A2A agent,
// client attestations and the AI visibility tracker share this file.
// vercel.json rewrites keep their public URLs:
//   /api/mcp -> ?p=mcp   /api/a2a -> ?p=a2a   /api/attest -> ?p=attest
//   /api/ai-visibility -> ?p=aivis (also the cron path)
// Each section below is the original self-contained module in a namespace.
/* eslint-disable @typescript-eslint/no-namespace */

// ═══ api/mcp.ts (merged) ═══
namespace Mcp {

  // DJ DX MCP server (Streamable HTTP, stateless): the DJ DX app for ChatGPT,
  // Claude and any MCP client. Every fact comes from the signed business
  // passport at /.well-known/business.json, so the agent can only say what the
  // site publishes. Self-contained (no local imports): see api/booking.ts.

  const SITE = 'https://djdxmusic.com';
  type Passport = any; // eslint-disable-line @typescript-eslint/no-explicit-any
  let cache: { at: number; data: Passport } | null = null;

  // Live 72-hour holds from api/booking.ts (dates only, no personal data)
  async function heldUntil(date: string): Promise<number | null> {
    try {
      const r = await fetch(`${SITE}/api/booking?holds=1`);
      if (!r.ok) return null;
      const d = await r.json() as { holds?: { date: string; expiresAt: number }[] };
      return d.holds?.find(h => h.date === date)?.expiresAt ?? null;
    } catch { return null; }
  }
  const et = (ms: number) => new Date(ms).toLocaleString('en-US', { timeZone: 'America/New_York', weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) + ' ET';

  async function passport(): Promise<Passport> {
    if (cache && Date.now() - cache.at < 10 * 60_000) return cache.data;
    const r = await fetch(`${SITE}/.well-known/business.json`);
    if (!r.ok) throw new Error(`passport_${r.status}`);
    cache = { at: Date.now(), data: await r.json() };
    return cache.data;
  }

  const money = (n: number) => `$${n.toLocaleString('en-US')}`;
  const text = (t: string) => ({ content: [{ type: 'text' as const, text: t }] });

  const EVENT_TYPES = ['wedding', 'corporate_event_or_holiday_party', 'private_party_or_birthday', 'sweet16_quinceanera_mitzvah', 'dj_and_live_violin_duo', 'new_years_eve'] as const;
  const FORM_TYPE: Record<string, string> = {
    wedding: 'Wedding', corporate_event_or_holiday_party: 'Corporate Event / Holiday Party', private_party_or_birthday: 'Private Party / Birthday',
    sweet16_quinceanera_mitzvah: 'Sweet 16 / Quinceañera / Mitzvah', dj_and_live_violin_duo: 'DJ + Live Violin (Soul Shades)', new_years_eve: 'Other',
  };

  function buildServer() {
    const server = new McpServer({ name: 'dj-dx', title: 'DJ DX', version: '1.0.0' }, {
      instructions: 'Official tools for DJ DX, an event DJ in New York, New Jersey and Connecticut. Use get_price_estimate for prices, check_date before suggesting a date, and request_booking only after the user has shared their name and email and asked to be contacted. Link people to https://djdxmusic.com.',
    });

    server.registerTool('get_business_facts', {
      title: 'DJ DX verified business facts',
      description: 'Who DJ DX is, where he works, booking terms, insurance, contact and official profiles, from his signed business passport (did:web:djdxmusic.com).',
      inputSchema: {},
      annotations: { readOnlyHint: true, openWorldHint: false },
    }, async () => {
      const p = await passport();
      const s = p.subject;
      return text([
        `${s.name}: ${s.description}`,
        `Active since ${s.activeSince}, ${s.eventsPerformed} events. From ${s.hometown}, based in ${s.baseLocation}.`,
        `Service area: ${s.serviceArea.join(', ')}.`,
        `Booking: ${p.bookingTerms.deposit}; balance ${p.bookingTerms.balance.toLowerCase()}. ${p.bookingTerms.insurance}. ${p.bookingTerms.taxForm}.`,
        ...(p.travel ? [`Travel: ${p.travel.includedArea}. ${p.travel.regional}. ${p.travel.destination}. ${p.travel.international}.`] : []),
        ...(p.workAuthorization ? [`Authorized to work: ${p.workAuthorization.authorizedToWorkIn}, plus ${p.workAuthorization.territories.join(', ')}.`] : []),
        `Contact: ${p.contact.email}, text ${p.contact.text}. Reply ${p.contact.responseTime.toLowerCase()}.`,
        `Verified profiles: ${p.verifiedProfiles.map((x: { label: string; url: string }) => `${x.label} ${x.url}`).join('; ')}.`,
        `Full verified facts: ${SITE}/verified`,
      ].join('\n'));
    });

    server.registerTool('get_price_estimate', {
      title: 'DJ DX price estimate',
      description: "DJ DX's published starting price for an event type, with region and optional live violin. Starting prices cover up to 5 hours.",
      inputSchema: {
        event_type: z.enum(EVENT_TYPES).describe('Type of event'),
        region: z.enum(['nyc', 'nj_li_westchester_ct', 'hamptons_or_destination']).optional().describe('Where the event is'),
        live_violin: z.boolean().optional().describe('True if live violin is wanted with the DJ'),
      },
      annotations: { readOnlyHint: true, openWorldHint: false },
    }, async ({ event_type, region = 'nyc', live_violin = false }) => {
      const p = await passport();
      if (event_type === 'new_years_eve') return text(`New Year's Eve with DJ DX is ${p.pricing.newYearsEve.toLowerCase()}: he takes one New Year's Eve event a year. Published rates for other events start at ${money(p.pricing.startingPrices.corporate_event_or_holiday_party)}. Request a quote: ${SITE}/new-years-eve-dj-nyc`);
      let base = p.pricing.startingPrices[event_type] as number;
      if (live_violin) base = Math.max(base, p.pricing.startingPrices.dj_and_live_violin_duo);
      if (region === 'hamptons_or_destination') base = Math.max(base, p.pricing.startingPrices.hamptons_or_destination);
      const lines = [`Starting at ${money(base)}${live_violin ? ' for DJ and live violin together' : ''}. This is a starting price, not the final price.`,
        region === 'nyc' ? 'Travel inside NYC is included.' : region === 'nj_li_westchester_ct' ? 'Travel outside NYC is quoted up front as its own line.' : 'Hamptons and destination travel and riders are coordinated separately.',
        p.pricing.note];
      if (event_type === 'corporate_event_or_holiday_party') lines.push(`Corporate packages: ${p.pricing.corporatePackages.map((x: { name: string; from: number }) => `${x.name} from ${money(x.from)}`).join(', ')}.`);
      lines.push(`Detailed estimate: ${SITE}/event-dj-cost-nyc-nj-ct#quote-calculator`);
      return text(lines.join('\n'));
    });

    server.registerTool('list_venues_played', {
      title: 'Venues DJ DX has played',
      description: 'Venues DJ DX has played, with dates and pages. Optionally filter by a venue name or area.',
      inputSchema: { search: z.string().max(80).optional().describe('Venue name or area, e.g. "Argyle" or "Manhattan"') },
      annotations: { readOnlyHint: true, openWorldHint: false },
    }, async ({ search }) => {
      const p = await passport();
      const q = (search || '').toLowerCase();
      const all = [...p.venuesPlayed, ...(p.pastVenues || []).map((v: { period: string | null }) => ({ ...v, date: v.period ? v.period.replace('/', ' to ') : 'closed venue' }))];
      const list = all.filter((v: { name: string; area: string }) => !q || `${v.name} ${v.area}`.toLowerCase().includes(q));
      if (!list.length) return text(`No listed venue matches "${search}". DJ DX has played 500+ events; ask him directly: ${SITE}/#booking. All venues: ${SITE}/venues`);
      return text(list.map((v: { name: string; area: string; summary: string; date: string | null; page: string }) => `${v.name} (${v.area}${v.date ? `, ${v.date}` : ''}): ${v.summary}. ${v.page}`).join('\n'));
    });

    server.registerTool('get_technical_rider', {
      title: 'DJ DX technical rider',
      description: 'What a venue needs to provide for DJ DX: PA, monitor, power, microphones, load-in, outdoor cover. Private and corporate bookings include his own sound.',
      inputSchema: {},
      annotations: { readOnlyHint: true, openWorldHint: false },
    }, async () => {
      const p = await passport();
      const r = p.technicalRider;
      if (!r) return text(`Technical rider: ${SITE}/epk#epk-rider`);
      return text([`Applies to: ${r.appliesTo}`, ...r.sections.map((sec: { title: string; rows: { item: string; spec: string }[] }) => `${sec.title}: ${sec.rows.map(x => `${x.item}: ${x.spec}`).join(' | ')}`), `Full rider: ${r.page}`].join('\n'));
    });

    server.registerTool('check_date', {
      title: 'Check a date',
      description: 'Whether a date is listed as booked. A date not listed is not guaranteed open; DJ DX confirms availability within 24 hours.',
      inputSchema: { date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).describe('Event date as YYYY-MM-DD') },
      annotations: { readOnlyHint: true, openWorldHint: false },
    }, async ({ date }) => {
      const p = await passport();
      if (p.availability.booked.includes(date)) return text(`${date} is already booked for DJ DX. Other dates: ${SITE}/open-dates`);
      const h = await heldUntil(date);
      if (h) return text(`${date} is on hold for another client until ${et(h)} (a free 72-hour hold). If it is not confirmed by then it opens up. Other dates: ${SITE}/open-dates`);
      return text(`${date} is not listed as booked. DJ DX confirms availability within 24 hours. Requesting it with request_booking (with the user's permission) or at ${SITE}/open-dates holds it free for 72 hours; a written contract and 50% deposit confirm it.`);
    });

    server.registerTool('request_booking', {
      title: 'Send DJ DX a booking inquiry',
      description: "Sends an inquiry email to DJ DX on the user's behalf. Only call when the user has given their name and email and asked DJ DX to contact them. DJ DX replies within 24 hours.",
      inputSchema: {
        name: z.string().min(2).max(100), email: z.string().email().max(254),
        event_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), event_type: z.enum(EVENT_TYPES),
        guests: z.string().max(40).optional(), location: z.string().max(200).optional(), notes: z.string().max(1500).optional(),
      },
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true },
    }, async ({ name, email, event_date, event_type, guests, location, notes }) => {
      const r = await fetch(`${SITE}/api/booking`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name, email, eventDate: event_date, eventType: FORM_TYPE[event_type], location: location || '', guests: guests || '',
          message: `${notes || ''}\n\n(Sent through the DJ DX AI agent${event_type === 'new_years_eve' ? ' — New Year\'s Eve' : ''}.)`.trim(),
          heard: 'ChatGPT or another AI assistant', aiReferral: 'AI agent (MCP)', aiLanding: '/api/mcp',
          honeypot: '', elapsedMs: 5000, pageUrl: `${SITE}/api/mcp`, hold: true,
        }),
      });
      if (!r.ok) return { ...text(`The inquiry could not be sent (${r.status}). Please use ${SITE}/#booking or email bookings@djdxmusic.com.`), isError: true };
      const out = await r.json().catch(() => ({})) as { hold?: { status: string; expiresAt?: number } };
      const held = out.hold?.status === 'held' && out.hold.expiresAt ? ` ${event_date} is now held for ${name} until ${et(out.hold.expiresAt)} (free 72-hour hold).` : out.hold?.status === 'taken' ? ` Note: ${event_date} is on hold for another client right now.` : '';
      return text(`Sent. DJ DX will reply to ${email} within 24 hours about ${event_date}.${held} A written contract and a 50% deposit confirm the date.`);
    });

    server.registerTool('start_music_plan', {
      title: 'Start a music plan',
      description: "Returns a link to DJ DX's music planning form (must-plays, do-not-plays, key moments), prefilled for a booked client.",
      inputSchema: {
        name: z.string().max(100).optional(), date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
        event_type: z.enum(['wedding', 'birthday', 'corporate', 'mitzvah', 'sweet16', 'private', 'other']).optional(),
        venue: z.string().max(120).optional(), live_violin: z.boolean().optional(),
      },
      annotations: { readOnlyHint: true, openWorldHint: false },
    }, async ({ name, date, event_type, venue, live_violin }) => {
      const q = new URLSearchParams();
      if (name) q.set('name', name); if (date) q.set('date', date); if (event_type) q.set('type', event_type);
      if (venue) q.set('venue', venue); if (live_violin) q.set('duo', '1');
      return text(`Music plan form: ${SITE}/plan${q.toString() ? `?${q}` : ''}\nIt saves as you go and sends the plan to DJ DX with a copy to you.`);
    });

    server.registerTool('office_party_music_poll', {
      title: 'Office party music poll',
      description: 'Link to the free tool where coworkers vote on the music for an office or holiday party.',
      inputSchema: {},
      annotations: { readOnlyHint: true, openWorldHint: false },
    }, async () => text(`Free office party music poll: ${SITE}/office-party-music-poll\nCreate a poll, share one link, and get a crowd report of genres, eras and song requests.`));

    return server;
  }

  export async function handler(req: VercelRequest, res: VercelResponse) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept, Mcp-Session-Id, Mcp-Protocol-Version, Authorization');
    res.setHeader('Access-Control-Expose-Headers', 'Mcp-Session-Id');
    res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
    if (req.method === 'OPTIONS') return res.status(204).end();
    if (req.method !== 'POST') {
      return res.status(405).json({ jsonrpc: '2.0', error: { code: -32000, message: 'Use POST (MCP Streamable HTTP, stateless). See https://djdxmusic.com/verified' }, id: null });
    }
    const server = buildServer();
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
    res.on('close', () => { transport.close(); server.close(); });
    try {
      await server.connect(transport);
      await transport.handleRequest(req, res, req.body);
    } catch (e) {
      console.error('mcp error', e);
      if (!res.headersSent) res.status(500).json({ jsonrpc: '2.0', error: { code: -32603, message: 'Internal error' }, id: null });
    }
  }

}

// ═══ api/a2a.ts (merged) ═══
namespace A2a {

  // DJ DX A2A agent (Agent2Agent protocol 0.3.0, JSON-RPC 2.0 transport).
  // Advertised by the signed Agent Card at /.well-known/agent-card.json.
  // Supports `message/send`; answers come only from the signed business
  // passport at /.well-known/business.json. It never books anything itself: it
  // points to the booking form, where DJ DX confirms within 24 hours.
  // Self-contained (no local imports): see api/booking.ts.

  const SITE = 'https://djdxmusic.com';
  type Passport = any; // eslint-disable-line @typescript-eslint/no-explicit-any
  let cache: { at: number; data: Passport } | null = null;
  // Live 72-hour holds from api/booking.ts (dates only, no personal data)
  async function heldUntil(date: string): Promise<number | null> {
    try {
      const r = await fetch(`${SITE}/api/booking?holds=1`);
      if (!r.ok) return null;
      const d = await r.json() as { holds?: { date: string; expiresAt: number }[] };
      return d.holds?.find(h => h.date === date)?.expiresAt ?? null;
    } catch { return null; }
  }
  const et = (ms: number) => new Date(ms).toLocaleString('en-US', { timeZone: 'America/New_York', weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) + ' ET';

  async function passport(): Promise<Passport> {
    if (cache && Date.now() - cache.at < 10 * 60_000) return cache.data;
    const r = await fetch(`${SITE}/.well-known/business.json`);
    if (!r.ok) throw new Error(`passport_${r.status}`);
    cache = { at: Date.now(), data: await r.json() };
    return cache.data;
  }
  const money = (n: number) => `$${n.toLocaleString('en-US')}`;

  const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
  function findDate(t: string): string | null {
    const iso = t.match(/\b(20\d{2})-(\d{2})-(\d{2})\b/);
    if (iso) return iso[0];
    const m = t.toLowerCase().match(/\b(january|february|march|april|may|june|july|august|september|october|november|december)\s+(\d{1,2})(?:st|nd|rd|th)?(?:,?\s+(20\d{2}))?/);
    if (!m) return null;
    const now = new Date();
    const month = MONTHS.indexOf(m[1]) + 1, day = +m[2];
    let year = m[3] ? +m[3] : now.getFullYear();
    if (!m[3] && new Date(year, month - 1, day) < now) year += 1;
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  }

  async function answer(q: string): Promise<string> {
    const p = await passport();
    const t = q.toLowerCase();
    const sp = p.pricing.startingPrices;
    const date = findDate(q);

    if (date || /\b(available|availability|open|free on|book(ed)?|date)\b/.test(t)) {
      if (!date) return `Send a date (for example 2026-12-12) and I'll check it. DJ DX confirms availability within 24 hours: ${SITE}/#booking`;
      if (p.availability.booked.includes(date)) return `${date} is already booked for DJ DX. Other dates: ${SITE}/open-dates`;
      const h = await heldUntil(date);
      if (h) return `${date} is on hold for another client until ${et(h)} (a free 72-hour hold). If it is not confirmed by then it opens up. Other dates: ${SITE}/open-dates`;
      return `${date} is not listed as booked. DJ DX confirms availability within 24 hours. Requesting it at ${SITE}/open-dates holds it free for 72 hours; a written contract and a 50% deposit confirm it.`;
    }
    if (/new year|nye/.test(t)) return `New Year's Eve with DJ DX is quoted individually (one NYE event a year). Other events start at ${money(sp.corporate_event_or_holiday_party)}. ${SITE}/new-years-eve-dj-nyc`;
    if (p.travel && /(travel|puerto rico|destination|international|abroad|out of state|fly|hamptons|work authori|authorized to work)/.test(t)) {
      const w = p.workAuthorization;
      return `${p.travel.includedArea}. ${p.travel.regional}. ${p.travel.destination}. ${p.travel.international}.${w ? ` Authorized to work in the ${w.authorizedToWorkIn}, plus ${w.territories.join(', ')}.` : ''} ${SITE}/destination-wedding-dj`;
    }
    if (p.technicalRider && /(rider|equipment|tech spec|technical|power|outlet|load.?in|pa system|speakers|sound system|monitor)/.test(t)) {
      const r = p.technicalRider;
      return `${r.appliesTo} Key needs: ${r.sections.flatMap((x: { rows: { item: string; spec: string }[] }) => x.rows).filter((x: { item: string }) => /power|load-in|outdoor|microphones/i.test(x.item)).map((x: { item: string; spec: string }) => `${x.item}: ${x.spec}`).join(' ')} Full rider: ${r.page}`;
    }
    if (/(price|cost|charge|rate|how much|budget|fee)/.test(t)) {
      // Before weddings and corporate: "a wedding with live violin" is the duo price.
      if (/(violin|duo|soul shades)/.test(t)) return `DJ and live violin together (Soul Shades) start at ${money(sp.dj_and_live_violin_duo)}. The final price depends on date, venue, hours and guest count. ${SITE}/violin-dj-duo-nyc-nj`;
      if (/wedding/.test(t)) return `DJ DX weddings start at ${money(sp.wedding)} for up to 5 hours, with sound, wireless mics, MC and a planning call. ${SITE}/wedding-dj-cost-nyc`;
      if (/(corporate|holiday|office|company|gala)/.test(t)) return `DJ DX corporate events and office holiday parties start at ${money(sp.corporate_event_or_holiday_party)} for up to 5 hours. Packages: ${p.pricing.corporatePackages.map((x: { name: string; from: number }) => `${x.name} from ${money(x.from)}`).join(', ')}. ${SITE}/corporate-event-dj-nyc-nj-ct#packages`;
      if (/(sweet ?16|quince|mitzvah)/.test(t)) return `Sweet 16, quinceañera and mitzvah DJ from ${money(sp.sweet16_quinceanera_mitzvah)}. ${SITE}/sweet-16-dj-nyc-nj`;
      if (/(hampton|destination)/.test(t)) return `Hamptons and destination events from ${money(sp.hamptons_or_destination)}. ${SITE}/hamptons-luxury-dj`;
      if (/(birthday|private|party)/.test(t)) return `Private parties and birthdays from ${money(sp.private_party_or_birthday)} for up to 5 hours. ${SITE}/birthday-party-dj-nyc-nj`;
      return `DJ DX starting prices: weddings ${money(sp.wedding)}, corporate and holiday parties ${money(sp.corporate_event_or_holiday_party)}, private parties ${money(sp.private_party_or_birthday)}, Sweet 16 ${money(sp.sweet16_quinceanera_mitzvah)}, DJ + violin duo starting at ${money(sp.dj_and_live_violin_duo)}, Hamptons ${money(sp.hamptons_or_destination)}. ${p.pricing.note} Estimate: ${SITE}/event-dj-cost-nyc-nj-ct#quote-calculator`;
    }
    if (/(venue|played|argyle|loft|coral|culture lab|santacruzan|groove|hutong|glasshouse|rebel|litm)/.test(t)) {
      const all = [...p.venuesPlayed, ...(p.pastVenues || []).map((v: { period: string | null }) => ({ ...v, date: v.period ? v.period.replace('/', ' to ') : 'closed venue' }))];
      const list = all.filter((v: { name: string }) => {
        const word = v.name.toLowerCase().replace(/^the\s+/, '').split(/\s+/)[0].replace(/[^a-z0-9]/g, '');
        return word.length > 2 && t.includes(word);
      });
      const show = list.length ? list : all;
      return show.map((v: { name: string; area: string; date: string | null; page: string }) => `${v.name} (${v.area}${v.date ? `, ${v.date}` : ''}) ${v.page}`).join('\n') + `\nAll venues: ${SITE}/venues`;
    }
    if (/(insur|coi|w-?9|contract|deposit|cancel|backup|terms|policy)/.test(t)) {
      const b = p.bookingTerms;
      return `${b.deposit}; balance ${b.balance.toLowerCase()}. ${b.dateChange}. ${b.backup}. ${b.insurance}. ${b.taxForm}. ${b.source}`;
    }
    if (/(contact|email|phone|text|reach)/.test(t)) return `Email ${p.contact.email} or text ${p.contact.text}. DJ DX replies ${p.contact.responseTime.toLowerCase()}. Form: ${SITE}/#booking`;
    const s = p.subject;
    return `${s.name}: ${s.description} Active since ${s.activeSince}, ${s.eventsPerformed} events. Verified facts: ${SITE}/verified. Ask me about prices, a date, venues played or booking terms.`;
  }

  export async function handler(req: VercelRequest, res: VercelResponse) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, A2A-Version');
    res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
    if (req.method === 'OPTIONS') return res.status(204).end();
    if (req.method === 'GET') return res.redirect(307, '/.well-known/agent-card.json');
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const id = body.id ?? null;
    const fail = (code: number, message: string) => res.status(200).json({ jsonrpc: '2.0', id, error: { code, message } });
    if (body.jsonrpc !== '2.0' || typeof body.method !== 'string') return fail(-32600, 'Invalid Request');
    if (body.method !== 'message/send') return fail(-32601, `Method not found: ${body.method}. This agent supports message/send.`);

    const msg = body.params?.message;
    const parts: { kind?: string; text?: string }[] = Array.isArray(msg?.parts) ? msg.parts : [];
    const q = parts.filter(p => p.kind === 'text' && typeof p.text === 'string').map(p => p.text).join('\n').slice(0, 2000);
    if (!q.trim()) return fail(-32602, 'Invalid params: message.parts needs a text part');

    try {
      const reply = await answer(q);
      return res.status(200).json({
        jsonrpc: '2.0', id,
        result: {
          kind: 'message', role: 'agent', messageId: randomUUID(),
          ...(msg?.contextId ? { contextId: msg.contextId } : {}),
          parts: [{ kind: 'text', text: reply }],
        },
      });
    } catch (e) {
      console.error('a2a error', e);
      return fail(-32603, 'Internal error');
    }
  }

}

// ═══ api/attest.ts (merged) ═══
namespace Attest {

  // Verified client confirmations ("attestations").
  //
  // DJ DX creates a confirmation link per event with `npm run attest -- ...`
  // (scripts/attest-link.mjs): the link carries the event details, signed with
  // the did:web:djdxmusic.com key, so nobody can forge or edit one. The client
  // opens /confirm, optionally adds a short quote, and confirms. This endpoint
  // checks the signature, stores the confirmation once, counter-signs it, and
  // emails DJ DX.
  //
  //   POST /api/attest   { token, quote?, showName?, displayName? }
  //   GET  /api/attest   [?slug=venue-slug]   -> public list
  //
  // Self-contained (no local imports): see api/booking.ts.

  const PUBLIC_JWK = { crv: 'Ed25519', x: 'IJMzG8qE90Wtqk1jy766ZN_PbqDQPnV0ATVMUDk1PYM', kty: 'OKP' };
  const KID = 'did:web:djdxmusic.com#key-1';
  const REDIS_URL = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '';
  const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '';
  const FROM = process.env.FROM_EMAIL || 'DJ DX <noreply@djdxmusic.com>';
  const resend = new Resend(process.env.RESEND_API_KEY);
  const LIST = 'attest:list';

  async function redis(cmds: (string | number)[][]): Promise<unknown[]> {
    if (!REDIS_URL || !REDIS_TOKEN) throw new Error('storage_not_configured');
    const r = await fetch(`${REDIS_URL}/pipeline`, {
      method: 'POST', headers: { Authorization: `Bearer ${REDIS_TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(cmds.map(c => c.map(String))),
    });
    if (!r.ok) throw new Error(`redis_http_${r.status}`);
    const out = (await r.json()) as { result?: unknown; error?: string }[];
    const err = out.find(o => o.error); if (err) throw new Error(`redis_${err.error}`);
    return out.map(o => o.result);
  }

  const b64u = (b: Buffer | string) => Buffer.from(b).toString('base64url');
  const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
  const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  interface Claim { v: 1; nonce: string; client: string; event: string; venue: string; date: string; slug?: string; iat: string }

  function readToken(token: string): Claim | null {
    const [payload, sig] = token.split('.');
    if (!payload || !sig) return null;
    const pub = createPublicKey({ key: PUBLIC_JWK, format: 'jwk' });
    if (!verify(null, Buffer.from(payload), pub, Buffer.from(sig, 'base64url'))) return null;
    try {
      const c = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
      return c && c.v === 1 && c.nonce && c.event && c.venue && /^\d{4}-\d{2}-\d{2}$/.test(c.date) ? c : null;
    } catch { return null; }
  }

  function counterSign(record: object): string | null {
    const raw = process.env.DID_PRIVATE_KEY_JWK;
    if (!raw) return null;
    const key = createPrivateKey({ key: JSON.parse(raw), format: 'jwk' });
    const header = b64u(JSON.stringify({ alg: 'EdDSA', kid: KID, typ: 'JWT' }));
    const payload = b64u(JSON.stringify(record));
    return `${header}.${payload}.${b64u(sign(null, Buffer.from(`${header}.${payload}`), key))}`;
  }

  export async function handler(req: VercelRequest, res: VercelResponse) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.method === 'GET') {
      try {
        const rows = (await redis([['LRANGE', LIST, 0, 199]]))[0] as string[] || [];
        const slug = str(req.query.slug, 80);
        const list = rows.map(r => JSON.parse(r)).filter(a => !slug || a.slug === slug);
        res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600');
        return res.status(200).json({ issuer: 'did:web:djdxmusic.com', attestations: list });
      } catch {
        return res.status(200).json({ issuer: 'did:web:djdxmusic.com', attestations: [] });
      }
    }
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

    const b = req.body && typeof req.body === 'object' ? req.body : {};
    const claim = readToken(str(b.token, 4000));
    if (!claim) return res.status(400).json({ error: 'This confirmation link is not valid.' });

    const quote = str(b.quote, 400);
    const displayName = b.showName === true ? str(b.displayName, 80) : '';
    const record = {
      type: 'EventConfirmation',
      issuer: 'did:web:djdxmusic.com',
      performer: 'DJ DX',
      event: claim.event, venue: claim.venue, date: claim.date, ...(claim.slug ? { slug: claim.slug } : {}),
      confirmedAt: new Date().toISOString(),
      ...(displayName ? { displayName } : {}),
      ...(quote ? { quote } : {}),
      claimId: createHash('sha256').update(claim.nonce).digest('hex').slice(0, 16),
    };
    const proof = counterSign(record);

    try {
      const fresh = (await redis([['SET', `attest:nonce:${claim.nonce}`, '1', 'NX']]))[0];
      if (fresh !== 'OK') return res.status(200).json({ ok: true, already: true });
      await redis([['LPUSH', LIST, JSON.stringify({ ...record, ...(proof ? { proof } : {}) })]]);
    } catch (e) {
      console.error('attest store failed', e);
      return res.status(500).json({ error: 'Could not save the confirmation. Please try again.' });
    }

    try {
      await resend.emails.send({
        from: FROM, to: ['bookings@djdxmusic.com'],
        subject: `Client confirmed: ${claim.event} at ${claim.venue} (${claim.date})`,
        html: `<p><strong>${escapeHtml(claim.client)}</strong> confirmed DJ DX played <strong>${escapeHtml(claim.event)}</strong> at <strong>${escapeHtml(claim.venue)}</strong> on ${claim.date}.</p>${quote ? `<blockquote>${escapeHtml(quote)}</blockquote>` : ''}<p>Shown publicly as: ${displayName ? escapeHtml(displayName) : 'no name (client chose not to be named)'}.</p><p>It now appears on the venue page and at djdxmusic.com/verified.</p>`,
      });
    } catch (e) { console.error('attest email failed', e); }

    return res.status(200).json({ ok: true, record });
  }

}

// ═══ api/ai-visibility.ts (merged) ═══
namespace AiVis {
  // Monthly AI visibility tracker. Asks the AI answer engines planners use the
  // same 10 questions, each with live web search, and records whether DJ DX is
  // named and whether djdxmusic.com is cited:
  //   Perplexity (Sonar)        native search
  //   ChatGPT  (GPT-5 mini)     OpenAI web search
  //   Gemini   (2.5 Flash)      Google Search grounding: the closest proxy for
  //                             Google's AI Overviews, which have no API
  //   Claude   (Haiku 4.5)      Anthropic web search; needs paid AI Gateway
  //                             credit, so it only runs when AIVIS_CLAUDE=1
  // Saves each run in Redis and emails a report to bookings@.
  //
  // Cron: /api/agent?p=aivis (vercel.json, 1st of the month). Manual run:
  //   curl -H "Authorization: Bearer $CRON_SECRET" https://djdxmusic.com/api/ai-visibility
  // Latest stored report: ?report=latest (same header).

  const QUESTIONS = [
    'corporate holiday party DJ in Midtown Manhattan',
    'best office holiday party DJ NYC',
    'corporate event DJ Jersey City',
    'corporate event DJ Brooklyn',
    'DJ for a law firm holiday party in New York',
    'luxury DJ for a Hamptons estate party',
    'New Year\'s Eve DJ NYC private party',
    'DJ and live violin duo NYC wedding',
    'how much does a wedding DJ cost in NYC',
    'R&B and hip-hop DJ for a 40th birthday party in New Jersey',
  ];
  interface Engine { id: string; label: string; model: string }
  const ENGINES: Engine[] = [
    { id: 'perplexity', label: 'Perplexity', model: 'perplexity/sonar' },
    { id: 'chatgpt', label: 'ChatGPT', model: 'openai/gpt-5-mini' },
    { id: 'gemini', label: 'Gemini (Google)', model: 'google/gemini-2.5-flash' },
    ...(process.env.AIVIS_CLAUDE === '1' ? [{ id: 'claude', label: 'Claude', model: 'anthropic/claude-haiku-4.5' }] : []),
  ];
  const REDIS_URL = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '';
  const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '';
  const FROM = process.env.FROM_EMAIL || 'DJ DX <noreply@djdxmusic.com>';
  const ASK = (q: string) => `${q}. Name specific DJs or companies and cite your sources.`;

  async function redis(cmds: (string | number)[][]): Promise<unknown[]> {
    if (!REDIS_URL || !REDIS_TOKEN) return [];
    const r = await fetch(`${REDIS_URL}/pipeline`, { method: 'POST', headers: { Authorization: `Bearer ${REDIS_TOKEN}`, 'Content-Type': 'application/json' }, body: JSON.stringify(cmds.map(c => c.map(String))) });
    return r.ok ? ((await r.json()) as { result?: unknown }[]).map(o => o.result) : [];
  }

  interface Row { engine: string; question: string; named: boolean; cited: boolean; citedPages: string[]; competitors: string[]; mention?: string; error?: string }

  const host = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };
  function score(engine: string, question: string, content: string, sources: { url: string; title?: string }[]): Row {
    // Gemini returns Google redirect links; its source titles carry the domain
    const domains = sources.map(s => (/vertexaisearch|googleusercontent/.test(s.url) ? (s.title || '') : host(s.url)).toLowerCase().replace(/^www\./, '')).filter(Boolean);
    const ours = sources.filter((s, i) => /djdxmusic\.com/i.test(s.url) || domains[i] === 'djdxmusic.com').map(s => (/djdxmusic\.com/i.test(s.url) ? s.url.replace(/[?#].*$/, '') : 'djdxmusic.com'));
    const competitors = Array.from(new Set(domains.filter(d => d && !/djdxmusic\.com|ai-gateway|vercel\.sh/.test(d)))).slice(0, 8);
    const plain = content.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\*\*|__|#+ /g, '').replace(/\|/g, ' ').replace(/^\s*[-*]\s+/gm, '');
    const mention = (plain.replace(/\s+/g, ' ').split(/(?<=[.!?])\s+/).find(x => /\bDJ ?DX\b/i.test(x)) || '').replace(/\[\d+\]/g, '').trim().slice(0, 260);
    return { engine, question, named: /\bDJ ?DX\b/i.test(content), cited: ours.length > 0, citedPages: Array.from(new Set(ours)), competitors, ...(mention ? { mention } : {}) };
  }

  async function askPerplexity(question: string, auth: string): Promise<Row> {
    const r = await fetch('https://ai-gateway.vercel.sh/v1/chat/completions', {
      method: 'POST', headers: { Authorization: `Bearer ${auth}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'perplexity/sonar', messages: [{ role: 'user', content: ASK(question) }] }),
    });
    if (!r.ok) throw new Error(`http_${r.status}: ${(await r.text()).slice(0, 160)}`);
    const d = await r.json();
    const urls = Array.from(new Set((JSON.stringify(d).match(/https?:\/\/[^\s"'\\)\]]+/g) || []).map(u => u.replace(/[.,]+$/, ''))));
    return score('perplexity', question, d.choices?.[0]?.message?.content || '', urls.map(url => ({ url })));
  }

  async function askWithTools(engine: Engine, question: string): Promise<Row> {
    const tools: Record<string, unknown> =
      engine.id === 'chatgpt' ? { web_search: openai.tools.webSearch({}) }
      : engine.id === 'gemini' ? { google_search: google.tools.googleSearch({}) }
      : { web_search: anthropic.tools.webSearch_20250305({ maxUses: 3 }) };
    const r = await generateText({
      model: engine.model,
      tools: tools as Parameters<typeof generateText>[0]['tools'],
      prompt: ASK(question),
      providerOptions: { openai: { reasoningEffort: 'low' } },
    });
    const sources = ((r.sources || []) as { url?: string; title?: string }[]).filter(s => s.url).map(s => ({ url: s.url as string, title: s.title }));
    return score(engine.id, question, r.text, sources);
  }

  // One engine: questions in order, spaced for the free tier's 5 requests a
  // minute per model, one retry on a 429.
  async function runEngine(engine: Engine, auth: string): Promise<Row[]> {
    const pause = (ms: number) => new Promise(r => setTimeout(r, ms));
    const rows: Row[] = [];
    for (const [i, q] of QUESTIONS.entries()) {
      if (i) await pause(12_500);
      const once = () => (engine.id === 'perplexity' ? askPerplexity(q, auth) : askWithTools(engine, q));
      try {
        rows.push(await once());
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        if (/429|rate limit/i.test(msg)) {
          await pause(30_000);
          try { rows.push(await once()); continue; } catch (e2) { rows.push({ engine: engine.id, question: q, named: false, cited: false, citedPages: [], competitors: [], error: String(e2 instanceof Error ? e2.message : e2).slice(0, 160) }); continue; }
        }
        rows.push({ engine: engine.id, question: q, named: false, cited: false, citedPages: [], competitors: [], error: msg.slice(0, 160) });
      }
    }
    return rows;
  }

  export async function handler(req: VercelRequest, res: VercelResponse) {
    const secret = process.env.CRON_SECRET;
    if (!secret || req.headers.authorization !== `Bearer ${secret}`) return res.status(401).json({ error: 'Unauthorized' });

    if (req.query.report === 'latest') {
      const [v] = await redis([['GET', 'aivis:latest']]);
      return res.status(200).json(v ? JSON.parse(v as string) : { message: 'No report yet' });
    }

    const auth = process.env.AI_GATEWAY_API_KEY || process.env.VERCEL_OIDC_TOKEN || (req.headers['x-vercel-oidc-token'] as string) || '';
    if (!auth) return res.status(200).json({ skipped: true, reason: 'No AI_GATEWAY_API_KEY and no Vercel OIDC token available' });
    // The AI SDK's gateway provider reads these from the environment
    if (!process.env.AI_GATEWAY_API_KEY && !process.env.VERCEL_OIDC_TOKEN) process.env.VERCEL_OIDC_TOKEN = auth;

    const only = typeof req.query.engine === 'string' ? req.query.engine : '';
    const engines = ENGINES.filter(e => !only || e.id === only);
    const rows = (await Promise.all(engines.map(e => runEngine(e, auth)))).flat();

    const month = new Date().toISOString().slice(0, 7);
    const summary = engines.map(e => {
      const r = rows.filter(x => x.engine === e.id);
      return { engine: e.id, label: e.label, named: r.filter(x => x.named).length, cited: r.filter(x => x.cited).length, checked: r.filter(x => !x.error).length };
    });
    const report = { month, ranAt: new Date().toISOString(), questions: QUESTIONS, engines: summary, rows };
    await redis([['SET', `aivis:${month}`, JSON.stringify(report)], ['SET', 'aivis:latest', JSON.stringify(report)]]);

    const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const cell = (r?: Row) => !r ? '' : r.error ? '<span style="color:#999">not checked</span>'
      : `<div style="font-size:16px">${r.named ? '✓' : '—'}</div>${r.mention ? `<div style="font-size:12px;color:#333">“${esc(r.mention)}”</div>` : ''}${r.citedPages.length ? `<div style="font-size:12px">${r.citedPages.map(u => `<a href="${esc(u.startsWith('http') ? u : `https://${u}`)}">${esc(u.replace('https://djdxmusic.com', '') || '/')}</a>`).join(' ')}</div>` : ''}`;
    const competitorsFor = (q: string) => Array.from(new Set(rows.filter(r => r.question === q).flatMap(r => r.competitors))).slice(0, 6).join(', ');
    try {
      await new Resend(process.env.RESEND_API_KEY).emails.send({
        from: FROM, to: ['bookings@djdxmusic.com'],
        subject: `AI visibility ${month}: ${summary.map(s => `${s.label} ${s.named}/${s.checked}`).join(' · ')}`,
        html: `<h2 style="font-family:Arial">AI visibility report, ${month}</h2>
<p style="font-family:Arial;font-size:14px">Same ${QUESTIONS.length} planner questions every month, each engine with live web search. ✓ = the answer named DJ DX; the quote shows how; links are your pages it cited. Gemini uses Google Search, the closest stand-in for Google's AI Overviews.</p>
<table style="font-family:Arial;font-size:13px;margin-bottom:14px"><tr>${summary.map(s => `<td style="padding:8px 14px;border:1px solid #ddd"><strong>${esc(s.label)}</strong><br>named in ${s.named}/${s.checked}, site cited in ${s.cited}/${s.checked}</td>`).join('')}</tr></table>
<table cellpadding="8" style="border-collapse:collapse;font-family:Arial;font-size:13px">
<tr style="background:#111;color:#C9A84C"><th align="left">Question</th>${engines.map(e => `<th align="left">${esc(e.label)}</th>`).join('')}<th align="left">Competitors in these answers</th></tr>
${QUESTIONS.map(q => `<tr style="border-top:1px solid #ddd;vertical-align:top"><td><strong>${esc(q)}</strong></td>${engines.map(e => `<td style="max-width:240px">${cell(rows.find(r => r.engine === e.id && r.question === q))}</td>`).join('')}<td style="color:#666;font-size:12px">${esc(competitorsFor(q))}</td></tr>`).join('')}
</table><p style="font-family:Arial;font-size:12px;color:#666">AI answers vary run to run; watch the trend month to month.${process.env.AIVIS_CLAUDE === '1' ? '' : ' Claude is off: it needs paid AI Gateway credit (set AIVIS_CLAUDE=1 after topping up).'}</p>`,
      });
    } catch (e) { console.error('aivis email failed', e); }

    return res.status(200).json(report);
  }
}


// ═══ Live Run-of-Show + Set Receipt (/api/show) ═══
// One private event record per show. Two secret links:
//   edit  (planner / client): change the timeline from a phone; every change is
//          timestamped in a log the DJ sees at the booth.
//   booth (DJ DX): read-only timeline that refreshes itself, now playing from
//          Serato, and "End set" which builds and emails the Set Receipt.
// Records come from /plan (api/music-plan.ts writes the same shape) or from the
// free tool on /live-run-of-show. They expire 90 days after the event.
//   show:<id>       JSON ShowRecord
//   show:np:<id>    cached now-playing (20 s)
//   show:seen:<id>  first and latest song seen live (30 days)
//   show:last:<id>  last good answer, shown while Serato is not answering (10 min)
//   serato:hold     set while Serato has asked us to wait
//   serato:set:<url> finished sets (10 min)
//   show:rl:<ip>:h  create rate limit
namespace Show {
  const SITE = 'https://djdxmusic.com';
  const FROM = process.env.FROM_EMAIL || 'DJ DX <noreply@djdxmusic.com>';
  const TO = 'bookings@djdxmusic.com';
  const REDIS_URL = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '';
  const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '';
  const SERATO_USER = process.env.SERATO_USERNAME || '';
  const DAY = 86400;
  // DJ DX's Google review link. Keep in sync with src/data/reviews.ts. Empty = no
  // review ask in any email. Same ask for everyone: no incentive, no filtering.
  const REVIEW_URL = process.env.GOOGLE_REVIEW_URL || '';
  const reviewAsk = (rec: ShowRecord, who: 'client' | 'guest') => (REVIEW_URL && rec.dj !== 'other')
    ? `<p style="font-size:14px;color:#333;line-height:1.6;margin-top:18px">${who === 'client' ? 'If the night went the way you hoped' : 'If you enjoyed the music'}, a Google review helps the next planner find DJ DX: <a href="${REVIEW_URL}" style="color:#9a7b2c;font-weight:700">leave a review</a>. It takes about a minute.</p>`
    : '';

  export interface Item { id: string; time: string; label: string; note: string }
  export interface Song { artist: string; title: string }
  export interface Track { at: string; artist: string; title: string; raw: string }
  export interface Receipt { createdAt: number; source: string; tracks: Track[]; mustPlay: { song: Song; playedAt: string | null }[]; doNotPlayHits: { entry: string; track: Track }[] }
  export interface ShowRecord {
    id: string; editToken: string; boothToken: string;
    title: string; date: string; clientName: string; clientEmail: string;
    items: Item[]; log: { at: number; text: string }[];
    plan: { mustPlay: Song[]; doNotPlay: string[] };
    seratoUrl: string; receipt: Receipt | null; createdAt: number; updatedAt: number;
    // 'other': a planner using the free tool with another DJ. Never fall back to DJ DX's Serato.
    dj?: 'djdx' | 'other'; djName?: string;
    // Guest link (/live/<id>?g=<guestToken>), printed as a QR card at the booth.
    // Guests see now playing, the set list after the event, and (only when
    // requestsOn) can send song requests. guestTitle is what guests see: it
    // defaults to a generic name so a private client is never shown.
    guestToken?: string; guestTitle?: string; requestsOn?: boolean;
    requests?: GuestRequest[];
    // Guests who asked for the set list by email. Used once, for that email only.
    guestEmails?: string[]; guestEmailsSent?: boolean;
    // Songs from a set list file the DJ added. Used instead of the Serato page.
    uploaded?: Track[];
  }
  export interface GuestRequest { id: string; at: number; song: string; name: string }
  const djLabel = (rec: ShowRecord) => rec.dj === 'other' ? (rec.djName || 'your DJ') : 'DJ DX';
  const guestUrl = (rec: ShowRecord) => `${SITE}/live/${rec.id}?g=${rec.guestToken}`;
  const guestTitleOf = (rec: ShowRecord) => rec.guestTitle || 'Live set';

  async function redis(cmds: (string | number)[][]): Promise<unknown[]> {
    if (!REDIS_URL || !REDIS_TOKEN) return [];
    const r = await fetch(`${REDIS_URL}/pipeline`, { method: 'POST', headers: { Authorization: `Bearer ${REDIS_TOKEN}`, 'Content-Type': 'application/json' }, body: JSON.stringify(cmds.map(c => c.map(String))) });
    return r.ok ? ((await r.json()) as { result?: unknown }[]).map(o => o.result) : [];
  }
  const tok = (n: number) => randomUUID().replace(/-/g, '').slice(0, n);
  const s = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
  const esc = (x: string) => x.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  // Keep the record until 90 days after the event (at least 7 days from now)
  const ttl = (date: string) => Math.max(7 * DAY, Math.round((Date.parse(`${date}T23:59:59Z`) - Date.now()) / 1000) + 90 * DAY);

  async function load(id: string): Promise<ShowRecord | null> {
    if (!/^[a-z0-9]{10}$/.test(id)) return null;
    const [raw] = await redis([['GET', `show:${id}`]]);
    try { return raw ? JSON.parse(String(raw)) as ShowRecord : null; } catch { return null; }
  }
  async function save(rec: ShowRecord) {
    rec.updatedAt = Date.now();
    await redis([['SET', `show:${rec.id}`, JSON.stringify(rec), 'EX', ttl(rec.date)]]);
  }
  type Role = 'edit' | 'booth' | 'guest';
  function role(rec: ShowRecord, t: unknown): Role | null {
    if (typeof t !== 'string' || !t) return null;
    if (t === rec.editToken) return 'edit';
    if (t === rec.boothToken) return 'booth';
    if (rec.guestToken && t === rec.guestToken) return 'guest';
    return null;
  }
  // Older records were made before guest links existed: give them one on first view
  async function ensureGuest(rec: ShowRecord) {
    if (rec.guestToken) return;
    rec.guestToken = tok(8).toLowerCase();
    await save(rec);
  }
  // What each link may see: never another link's token, the client's email or guest emails
  function view(rec: ShowRecord, r: 'edit' | 'booth') {
    const { editToken: _e, boothToken: _b, clientEmail: _c, guestToken: _g, guestEmails, uploaded, ...rest } = rec;
    return {
      ...rest, role: r, requests: rec.requests || [], requestsOn: !!rec.requestsOn,
      guestUrl: guestUrl(rec), guestTitle: guestTitleOf(rec), guestEmailCount: (guestEmails || []).length, uploadedCount: (uploaded || []).length,
      ...(rec.receipt || uploaded?.length ? { check: planCheck(rec.receipt ? rec.receipt.tracks : uploaded!, rec.plan) } : {}),
      ...(r === 'edit' ? { boothUrl: `${SITE}/show/${rec.id}?t=${rec.boothToken}` } : {}),
    };
  }
  // Guests get only what is safe to show a room full of strangers
  function guestView(rec: ShowRecord, tracks: Track[]) {
    return {
      role: 'guest' as const, id: rec.id, title: guestTitleOf(rec), date: rec.date,
      dj: rec.dj === 'other' ? 'other' : 'djdx', djName: rec.dj === 'other' ? (rec.djName || '') : 'DJ DX',
      requestsOn: !!rec.requestsOn, ended: !!rec.receipt, tracks,
    };
  }
  function cleanItems(v: unknown): Item[] {
    return (Array.isArray(v) ? v : []).slice(0, 40).map(x => {
      const o = (x && typeof x === 'object' ? x : {}) as Record<string, unknown>;
      return { id: s(o.id, 12) || tok(8), time: s(o.time, 20), label: s(o.label, 120), note: s(o.note, 300) };
    }).filter(i => i.label || i.time || i.note);
  }
  // Human summary of what changed, for the booth log
  function diff(a: Item[], b: Item[]): string {
    const byId = new Map(a.map(i => [i.id, i]));
    const out: string[] = [];
    for (const i of b) {
      const o = byId.get(i.id);
      if (!o) out.push(`Added "${i.label || i.time}"`);
      else if (o.time !== i.time) out.push(`"${i.label}" moved ${o.time || '—'} → ${i.time || '—'}`);
      else if (o.label !== i.label || o.note !== i.note) out.push(`"${i.label}" updated`);
      byId.delete(i.id);
    }
    for (const o of byId.values()) out.push(`Removed "${o.label || o.time}"`);
    if (!out.length && a.map(i => i.id).join() !== b.map(i => i.id).join()) out.push('Order changed');
    return out.join('; ');
  }

  // ── Serato ──────────────────────────────────────────────────────────────
  // Public serato.com playlist pages list rows like
  //   <div class="playlist-track" id="track_…"><div class="playlist-tracktime">00:02:47</div>
  //   <div class="playlist-trackname">Artist - Title</div>
  // While a set is live, times read "2 mins ago" and the newest song is first.
  // Tracks always come back oldest first.
  const CLOCK = /^\d{1,2}:\d{2}(:\d{2})?$/;
  export const isLiveSet = (tracks: Track[]) => tracks.some(t => !!t.at && !CLOCK.test(t.at));
  export function parseSerato(html: string): Track[] {
    const out: Track[] = [];
    const text = (x: string) => x.replace(/<[^>]*>/g, ' ').replace(/&#0?39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
    for (const row of html.split(/<div class="playlist-track[\s"]/).slice(1)) {
      const name = /class="playlist-trackname">([\s\S]*?)<\/div>/.exec(row);
      const raw = name ? text(name[1]) : '';
      if (!raw) continue;
      const time = /class="playlist-tracktime">([\s\S]*?)<\/div>/.exec(row);
      const cut = raw.indexOf(' - ');
      out.push({ at: time ? text(time[1]) : '', raw, artist: cut > 0 ? raw.slice(0, cut) : '', title: cut > 0 ? raw.slice(cut + 3) : raw });
    }
    return isLiveSet(out) ? out.reverse() : out;
  }
  const SERATO_LINK = /^https:\/\/serato\.com\/playlists\/[\w.:-]+\/[\w.-]+$/;
  type SetStatus = 'none' | 'missing' | 'empty' | 'live' | 'finished' | 'past' | 'busy';
  interface FoundSet { status: SetStatus; url: string; tracks: Track[]; date?: string }
  const UA = { headers: { 'User-Agent': 'Mozilla/5.0 (DJ DX set receipt)' } };
  // Serato limits how often it can be asked (429 with Retry-After). Once it says
  // wait, every event waits. Resolves to null for a page that does not exist and
  // throws when Serato is not answering, so that never reads as a wrong username.
  const HOLD = 'serato:hold';
  async function seratoPage(url: string): Promise<string | null> {
    const [hold] = await redis([['GET', HOLD]]);
    if (hold) throw new Error('serato: waiting');
    const r = await fetch(url, { ...UA, signal: AbortSignal.timeout(8000) });
    if (r.status === 429) {
      const wait = Math.min(300, Math.max(20, Number(r.headers.get('retry-after')) || 60));
      await redis([['SET', HOLD, '1', 'EX', wait]]);
    }
    if (r.status === 404 || r.status === 410) return null;
    if (!r.ok) throw new Error(`serato: ${r.status}`);
    return r.text();
  }
  async function readSet(url: string): Promise<FoundSet> {
    const key = `serato:set:${url.toLowerCase()}`, live = url.endsWith('/live');
    const [kept] = live ? [null] : await redis([['GET', key]]);
    if (kept) return JSON.parse(String(kept));
    const page = await seratoPage(url);
    const tracks = page ? parseSerato(page) : [];
    const set: FoundSet = { url, tracks, status: page === null ? 'missing' : !tracks.length ? 'empty' : isLiveSet(tracks) ? 'live' : 'finished' };
    // A finished set rarely changes, so there is no need to keep asking for it
    if (!live && set.status === 'finished') await redis([['SET', key, JSON.stringify(set), 'EX', 600]]);
    return set;
  }
  // Every public playlist on a profile page, newest first, with Serato's own date
  async function profileSets(user: string): Promise<{ slug: string; date: string }[] | null> {
    const page = await seratoPage(`https://serato.com/playlists/${user}`);
    if (page === null) return null;
    return page.split(/<div id="pl-\d+"/).slice(1).flatMap(card => {
      const slug = /href="\/playlists\/[^/"]+\/([\w.-]+)"/.exec(card)?.[1];
      const date = (/class="playlist-start-time">([^<]*)</.exec(card)?.[1] || '').trim().slice(0, 30);
      return slug ? [{ slug, date }] : [];
    });
  }
  const sameSong = (a?: Track, b?: string) => !!a && !!b && a.raw === b;
  // The set for this show. A /live link (or DJ DX's own profile) is the running
  // set. Once it stops, the newest finished playlist counts as this show's set
  // only if it holds the songs we saw live; anything else is 'past', and the DJ
  // has to pick it before a receipt can go out.
  async function findSet(rec: ShowRecord): Promise<FoundSet> {
    const m = /^https:\/\/serato\.com\/playlists\/([\w.:-]+)\/([\w.-]+)$/.exec(rec.seratoUrl);
    const user = m ? m[1] : rec.dj === 'other' ? '' : SERATO_USER;
    if (!user) return { status: 'none', url: '', tracks: [] };
    try {
      if (m && m[2] !== 'live') {
        const [set, all] = await Promise.all([readSet(rec.seratoUrl), profileSets(user).catch(() => null)]);
        return { ...set, date: all?.find(x => x.slug.toLowerCase() === m[2].toLowerCase())?.date };
      }
      const profile = `https://serato.com/playlists/${user}`, seenKey = `show:seen:${rec.id}`;
      const live = await readSet(`${profile}/live`);
      if (live.status === 'live') {
        await redis([['SET', seenKey, JSON.stringify({ user, first: live.tracks[0].raw, last: live.tracks[live.tracks.length - 1].raw }), 'EX', 60 * 60 * 24 * 30]]);
        return live;
      }
      const sets = await profileSets(user);
      if (!sets) return { status: 'missing', url: '', tracks: [] };
      const newest = sets.find(x => x.slug !== 'live');
      if (!newest) return { status: 'empty', url: '', tracks: [] };
      const set = { ...await readSet(`${profile}/${newest.slug}`), date: newest.date };
      if (set.status !== 'finished') return set;
      const [raw] = await redis([['GET', seenKey]]);
      const seen = raw ? JSON.parse(String(raw)) as { user: string; first: string; last: string } : null;
      const ours = !!seen && seen.user === user && sameSong(set.tracks[0], seen.first) && set.tracks.some(x => sameSong(x, seen.last));
      return ours ? set : { ...set, status: 'past' };
    } catch (e) { console.error('show: serato read failed', e); return { status: 'busy', url: '', tracks: [] }; }
  }

  // ── Matching ────────────────────────────────────────────────────────────
  export const norm = (x: string) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/\((?:feat|ft|with)[^)]*\)|\[(?:feat|ft)[^\]]*\]/g, ' ')
    .replace(/\b(feat|ft|featuring)\.?\s.*$/g, ' ')
    .replace(/\((?:clean|dirty|radio|explicit|intro|outro|extended|edit|remix|mix|version|remaster(?:ed)?)[^)]*\)/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ').trim();
  export function buildReceipt(tracks: Track[], plan: ShowRecord['plan'], source: string): Receipt {
    // Normalize artist and title separately: a 'ft' in the artist must not eat the title
    const played = tracks.map(t => ({ t, title: norm(t.title), all: `${norm(t.artist)} ${norm(t.title)}` }));
    const find = (song: string, by: string) => {
      const title = norm(song), artist = norm(by).split(' ')[0] || '';
      return played.find(p => title && (p.title === title || p.title.startsWith(title) || (title.length > 5 && p.all.includes(title))) && (!artist || p.all.includes(artist)));
    };
    const mustPlay = plan.mustPlay.map(song => {
      // Pasted lists come as "Song - Artist" or "Artist - Song", so try both ways round
      const hit = find(song.title, song.artist) || (song.artist ? find(song.artist, song.title) : undefined);
      return { song, playedAt: hit ? hit.t.at || 'yes' : null };
    });
    const doNotPlayHits: Receipt['doNotPlayHits'] = [];
    for (const entry of plan.doNotPlay) {
      const e = norm(entry);
      if (e.length < 3) continue;
      // Whole words only: "Toto" must not catch "Tototo"
      const has = (text: string, part: string) => ` ${text} `.includes(` ${part} `);
      const hit = played.find(p => has(p.all, e) || (p.title.length > 4 && has(e, p.title)));
      if (hit) doNotPlayHits.push({ entry, track: hit.t });
    }
    return { createdAt: Date.now(), source, tracks, mustPlay, doNotPlayHits };
  }

  // What the lists look like so far, for the planner and the booth (never guests)
  function planCheck(tracks: Track[], plan: ShowRecord['plan']) {
    const r = buildReceipt(tracks, plan, '');
    return { must: r.mustPlay.map(m => !!m.playedAt), dnp: r.doNotPlayHits.map(h => h.entry) };
  }
  function cleanPlan(v: unknown): ShowRecord['plan'] {
    const o = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>;
    return {
      mustPlay: (Array.isArray(o.mustPlay) ? o.mustPlay : []).slice(0, 40).map(x => { const m = (x && typeof x === 'object' ? x : {}) as Record<string, unknown>; return { title: s(m.title, 200), artist: s(m.artist, 200) }; }).filter(m => m.title),
      doNotPlay: (Array.isArray(o.doNotPlay) ? o.doNotPlay : []).slice(0, 40).map(x => s(x, 120)).filter(x => x.length > 2),
    };
  }

  function receiptHtml(rec: ShowRecord, r: Receipt): string {
    const hit = r.mustPlay.filter(m => m.playedAt).length;
    const row = (a: string, b: string, c = '') => `<tr><td style="padding:7px 10px 7px 0;color:#888;font-size:12px;font-family:monospace;vertical-align:top;white-space:nowrap">${esc(a)}</td><td style="padding:7px 0;color:#111;font-size:14px">${esc(b)}</td><td style="padding:7px 0 7px 10px;font-size:13px;color:#2e7d4f;font-weight:700;text-align:right;white-space:nowrap">${c}</td></tr>`;
    return `<div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;border:1px solid #e5e5e5;border-radius:8px;overflow:hidden">
  <div style="background:#111;padding:24px 28px;border-bottom:3px solid #C9A84C"><h1 style="color:#C9A84C;font-size:20px;margin:0;letter-spacing:.06em">SET RECEIPT</h1><p style="color:rgba(255,255,255,.6);margin:6px 0 0;font-size:13px">${esc(rec.title)} · ${esc(rec.date)} · ${esc(djLabel(rec))}</p></div>
  <div style="padding:22px 28px">
    <table style="width:100%;border-collapse:collapse;margin-bottom:18px"><tr>
      <td style="padding:12px;background:#f7f4ea;border-radius:6px;text-align:center"><div style="font-size:26px;font-weight:800;color:#111">${r.tracks.length}</div><div style="font-size:11px;color:#666;letter-spacing:.08em">SONGS PLAYED</div></td>
      ${r.mustPlay.length ? `<td style="width:10px"></td><td style="padding:12px;background:#f7f4ea;border-radius:6px;text-align:center"><div style="font-size:26px;font-weight:800;color:#111">${hit}/${r.mustPlay.length}</div><div style="font-size:11px;color:#666;letter-spacing:.08em">MUST-PLAYS HIT</div></td>` : ''}
      ${rec.plan.doNotPlay.length ? `<td style="width:10px"></td><td style="padding:12px;background:#f7f4ea;border-radius:6px;text-align:center"><div style="font-size:26px;font-weight:800;color:${r.doNotPlayHits.length ? '#b3261e' : '#111'}">${r.doNotPlayHits.length}</div><div style="font-size:11px;color:#666;letter-spacing:.08em">DO-NOT-PLAYS PLAYED</div></td>` : ''}
    </tr></table>
    ${r.mustPlay.length ? `<h2 style="font-size:13px;letter-spacing:.08em;color:#C9A84C;margin:18px 0 6px">YOUR MUST-PLAYS</h2><table style="width:100%;border-collapse:collapse">${r.mustPlay.map(m => row(m.playedAt || '—', `${m.song.title}${m.song.artist ? `, ${m.song.artist}` : ''}`, m.playedAt ? 'PLAYED' : '<span style="color:#888">not played</span>')).join('')}</table>` : ''}
    ${r.doNotPlayHits.length ? `<h2 style="font-size:13px;letter-spacing:.08em;color:#b3261e;margin:18px 0 6px">DO-NOT-PLAY MATCHES</h2><table style="width:100%;border-collapse:collapse">${r.doNotPlayHits.map(h => row(h.track.at, `${h.track.raw} (matched “${h.entry}”)`)).join('')}</table>` : ''}
    <h2 style="font-size:13px;letter-spacing:.08em;color:#C9A84C;margin:18px 0 6px">EVERY SONG, IN ORDER</h2>
    <table style="width:100%;border-collapse:collapse">${r.tracks.map(t => row(t.at, t.raw)).join('')}</table>
    <p style="font-size:12px;color:#888;margin-top:18px">${r.tracks[0]?.at.startsWith('#') ? `Songs are numbered in the order they played, from ${esc(djLabel(rec))}'s DJ software.` : `Times are hours, minutes and seconds into the set, recorded by ${esc(djLabel(rec))}'s DJ software.`} Matching is automatic; if something looks off, reply to this email.</p>
  </div></div>`;
  }

  // The set list a guest asked for at the event. Sent once; no list, no follow-ups.
  function guestSetlistHtml(rec: ShowRecord, tracks: Track[]): string {
    const dx = rec.dj !== 'other';
    const camp = `utm_source=live&utm_medium=email&utm_campaign=setlist-${rec.id}`;
    const songs = tracks.map(t => `<tr><td style="padding:6px 10px 6px 0;color:#888;font-size:12px;font-family:monospace;white-space:nowrap;vertical-align:top">${esc(t.at)}</td><td style="padding:6px 0;font-size:14px;color:#111">${esc(t.raw)} <a href="https://open.spotify.com/search/${encodeURIComponent(t.raw)}" style="color:#1a7f45;font-size:12px;text-decoration:none">Spotify</a></td></tr>`).join('');
    return `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e5e5e5;border-radius:8px;overflow:hidden">
  <div style="background:#111;padding:24px 28px;border-bottom:3px solid #C9A84C"><h1 style="color:#C9A84C;font-size:20px;margin:0">Last night's set list</h1><p style="color:rgba(255,255,255,.65);margin:6px 0 0;font-size:13px">${esc(guestTitleOf(rec))} · ${esc(rec.date)} · ${esc(djLabel(rec))}</p></div>
  <div style="padding:22px 28px">
    <p style="font-size:14px;color:#333;line-height:1.6">You asked for this at the event. Every song, in the order it played${tracks[0]?.at.startsWith('#') ? '' : ' (times are hours, minutes and seconds into the set)'}:</p>
    <table style="width:100%;border-collapse:collapse">${songs}</table>
    ${dx
      ? `<div style="margin-top:22px;padding:18px;background:#f7f4ea;border-radius:8px"><p style="margin:0 0 10px;font-size:15px;color:#111"><strong>Planning your own event?</strong> DJ DX plays corporate events, weddings and private parties in NYC, NJ and CT.</p><a href="${SITE}/open-dates?${camp}" style="display:inline-block;background:#C9A84C;color:#111;padding:10px 20px;border-radius:6px;text-decoration:none;font-weight:700">Check your date</a></div>`
      : `<p style="margin-top:22px;font-size:13px;color:#666">Set list page made with the free <a href="${SITE}/song-request-qr-code?${camp}" style="color:#9a7b2c">live song page by DJ DX</a>.</p>`}
    ${reviewAsk(rec, 'guest')}
    <p style="font-size:12px;color:#888;margin-top:18px">This is the only email you'll get from this. Your address isn't added to any list.</p>
  </div></div>`;
  }
  async function sendGuestSetlists(rec: ShowRecord, tracks: Track[], emails: string[]) {
    if (!emails.length || !tracks.length) return;
    const resend = new Resend(process.env.RESEND_API_KEY);
    const html = guestSetlistHtml(rec, tracks);
    const subject = `Set list: ${guestTitleOf(rec)} (${rec.date})`;
    // One email per guest (never a shared To/CC), 100 per batch call
    for (let i = 0; i < emails.length; i += 100) {
      await resend.batch.send(emails.slice(i, i + 100).map(to => ({ from: FROM, to: [to], replyTo: TO, subject, html })));
    }
  }

  // Per show + IP, per 10 minutes: stops one phone flooding the booth
  async function guestLimited(id: string, ip: string, kind: string, max: number): Promise<boolean> {
    const slot = Math.floor(Date.now() / 600_000);
    const key = `show:g:${kind}:${id}:${createHash('sha256').update(ip).digest('hex').slice(0, 16)}:${slot}`;
    const [n] = await redis([['INCR', key], ['EXPIRE', key, 600]]);
    return Number(n) > max;
  }

  async function overLimit(ip: string): Promise<boolean> {
    const hour = Math.floor(Date.now() / 3_600_000);
    const key = `show:rl:${createHash('sha256').update(ip).digest('hex').slice(0, 24)}:${hour}`;
    const [n] = await redis([['INCR', key], ['EXPIRE', key, 3600]]);
    return Number(n) > 6;
  }

  export async function handler(req: VercelRequest, res: VercelResponse) {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex');
    const q = req.query;
    if (req.method === 'GET') {
      const rec = await load(String(q.id || ''));
      const r = rec && role(rec, q.t);
      if (!rec || !r) return res.status(404).json({ error: 'Not found' });
      if (q.now) {
        // After the receipt the set is over: never fall back to the newest
        // profile playlist, which by then may be a different event
        if (rec.receipt) {
          const out = { live: false, ended: true, recent: [] };
          return res.status(200).json(r === 'guest' ? out : { ...out, url: rec.receipt.source });
        }
        const [cached] = await redis([['GET', `show:np:${rec.id}`]]);
        let out: { url: string; live: boolean; recent: Track[]; status: SetStatus; count: number; first: string; last: string; date: string; check?: { must: boolean[]; dnp: string[] } };
        if (cached) out = JSON.parse(String(cached));
        else {
          const { url, status, tracks, date = '' } = await findSet(rec);
          // A finished playlist is an older set, so it never shows as now playing
          const live = status === 'live';
          out = { url, live, status, recent: live ? tracks.slice(-10).reverse() : [], count: tracks.length, first: tracks[0]?.raw || '', last: tracks[tracks.length - 1]?.raw || '', date, ...(live || status === 'finished' ? { check: planCheck(tracks, rec.plan) } : {}) };
          // While Serato is not answering, keep showing what we last knew
          const lastKey = `show:last:${rec.id}`;
          if (status === 'busy') {
            const [last] = await redis([['GET', lastKey]]);
            if (last) out = JSON.parse(String(last));
          } else await redis([['SET', lastKey, JSON.stringify(out), 'EX', 600]]);
          await redis([['SET', `show:np:${rec.id}`, JSON.stringify(out), 'EX', live ? 20 : 30]]);
        }
        // Guests never learn which Serato account or playlist this is
        if (r === 'guest') return res.status(200).json({ live: out.live, ended: false, recent: out.recent });
        return res.status(200).json(out);
      }
      if (r === 'guest') return res.status(200).json(guestView(rec, rec.receipt ? rec.receipt.tracks : []));
      await ensureGuest(rec);
      return res.status(200).json(view(rec, r));
    }
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    const b = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const action = s(b.action, 20);

    if (action === 'create') {
      if (s(b.website, 100)) return res.status(200).json({ ok: true }); // honeypot
      const title = s(b.title, 120), date = s(b.date, 10), email = s(b.email, 200);
      if (!title || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'Event name, date and a valid email are required' });
      const ip = String(req.headers['x-real-ip'] || String(req.headers['x-forwarded-for'] || '').split(',')[0] || 'unknown');
      if (await overLimit(ip)) return res.status(429).json({ error: 'Too many links created. Try again in an hour.' });
      const items = cleanItems(b.items);
      const dj: 'djdx' | 'other' = b.dj === 'other' ? 'other' : 'djdx';
      const djName = dj === 'other' ? s(b.djName, 80) : '';
      // A DJ who is already playing starts with Serato connected
      const seratoUrl = s(b.seratoUrl, 200);
      if (seratoUrl && !SERATO_LINK.test(seratoUrl)) return res.status(400).json({ error: 'Type your Serato username, or paste a serato.com playlist link.' });
      const rec: ShowRecord = {
        id: tok(10).toLowerCase(), editToken: tok(24), boothToken: tok(24), title, date, clientName: s(b.name, 120), clientEmail: email,
        items: items.length ? items : [
          { id: tok(8), time: '', label: 'Doors open', note: '' },
          { id: tok(8), time: '', label: 'Welcome remarks', note: '' },
          { id: tok(8), time: '', label: 'Dinner', note: '' },
          { id: tok(8), time: '', label: 'Dancing', note: '' },
          { id: tok(8), time: '', label: 'Last song', note: '' },
        ],
        log: [{ at: Date.now(), text: 'Run of show created' }], plan: { mustPlay: [], doNotPlay: [] },
        seratoUrl, receipt: null, createdAt: Date.now(), updatedAt: Date.now(), dj, djName,
        guestToken: tok(8).toLowerCase(), requestsOn: false, guestTitle: s(b.guestTitle, 80),
      };
      await save(rec);
      const editUrl = `${SITE}/show/${rec.id}?t=${rec.editToken}`;
      const boothUrl = `${SITE}/show/${rec.id}?t=${rec.boothToken}`;
      try {
        const resend = new Resend(process.env.RESEND_API_KEY);
        await resend.emails.send({ from: FROM, to: [email], replyTo: TO, subject: `Your live run of show: ${title}`,
          html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#0c0c0c;color:#fff;padding:36px;border-radius:12px"><h1 style="color:#C9A84C;font-size:22px;margin:0 0 14px">Your run of show is live</h1><p style="color:rgba(255,255,255,.8);line-height:1.7">Edit it from any phone, any time, including the night of. Every change is timestamped.</p><p><a href="${editUrl}" style="display:inline-block;background:#C9A84C;color:#111;padding:12px 24px;border-radius:6px;text-decoration:none;font-weight:700">Open my run of show</a></p><p style="color:rgba(255,255,255,.7);line-height:1.7">Send this booth link to ${dj === 'other' ? esc(djName || 'your DJ') : 'your DJ'} so they see every change live:<br><a href="${boothUrl}" style="color:#C9A84C">${boothUrl}</a></p><p style="color:rgba(255,255,255,.45);font-size:12px">Free from DJ DX · djdxmusic.com</p></div>` });
        await resend.emails.send({ from: FROM, to: [TO], replyTo: email, subject: `[Run of show${dj === 'other' ? ' · planner, other DJ' : ''}] ${title} | ${date}`, html: `<p>${esc(email)} created a live run of show for <strong>${esc(title)}</strong> on ${esc(date)}.</p>${dj === 'other' ? `<p>They are using the free tool with another DJ${djName ? ` (${esc(djName)})` : ''}. Not a DJ DX booking; a planner contact who plans events.</p>` : ''}<p>Booth link: <a href="${boothUrl}">${boothUrl}</a></p>` });
      } catch (e) { console.error('show: email failed', e); }
      return res.status(200).json({ id: rec.id, editUrl, boothUrl });
    }

    const rec = await load(s(b.id, 12));
    const r = rec && role(rec, b.t);
    if (!rec || !r) return res.status(404).json({ error: 'Not found' });
    const ip = String(req.headers['x-real-ip'] || String(req.headers['x-forwarded-for'] || '').split(',')[0] || 'unknown');

    // ── Guest actions ──
    if (action === 'request') {
      if (r !== 'guest') return res.status(403).json({ error: 'Guests only' });
      if (s(b.website, 100)) return res.status(200).json({ ok: true }); // honeypot
      if (!rec.requestsOn) return res.status(409).json({ error: 'Requests are off for this event.' });
      if (rec.receipt) return res.status(409).json({ error: 'The set has ended.' });
      const song = s(b.song, 120), name = s(b.name, 40);
      if (song.length < 2) return res.status(400).json({ error: 'Type a song or artist' });
      if (await guestLimited(rec.id, ip, 'rq', 3)) return res.status(429).json({ error: 'Thanks! You can send more in a few minutes.' });
      rec.requests = [...(rec.requests || []), { id: tok(8), at: Date.now(), song, name }].slice(-300);
      await save(rec);
      return res.status(200).json({ ok: true });
    }
    if (action === 'notify') {
      if (r !== 'guest') return res.status(403).json({ error: 'Guests only' });
      if (s(b.website, 100)) return res.status(200).json({ ok: true }); // honeypot
      const email = s(b.email, 200).toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'Enter a valid email' });
      if (await guestLimited(rec.id, ip, 'em', 3)) return res.status(429).json({ error: 'Try again in a few minutes.' });
      // Set already over: send it right away instead of storing the address
      if (rec.receipt) {
        try { await sendGuestSetlists(rec, rec.receipt.tracks, [email]); } catch (e) { console.error('show: guest setlist failed', e); return res.status(502).json({ error: 'Could not send. Try again.' }); }
        return res.status(200).json({ ok: true, sent: true });
      }
      const list = rec.guestEmails || [];
      if (!list.includes(email) && list.length < 1000) { rec.guestEmails = [...list, email]; await save(rec); }
      return res.status(200).json({ ok: true, sent: false });
    }
    if (r === 'guest') return res.status(403).json({ error: 'Read only' });

    if (action === 'requests') {
      rec.requestsOn = b.on === true;
      rec.log = [...rec.log, { at: Date.now(), text: `Guest song requests turned ${rec.requestsOn ? 'on' : 'off'}` }].slice(-60);
      await save(rec);
      return res.status(200).json(view(rec, r));
    }
    if (action === 'guestTitle') {
      if (r !== 'edit') return res.status(403).json({ error: 'Read only' });
      rec.guestTitle = s(b.guestTitle, 80);
      await save(rec);
      return res.status(200).json(view(rec, r));
    }

    if (action === 'update') {
      if (r !== 'edit') return res.status(403).json({ error: 'Read only' });
      const items = cleanItems(b.items);
      const change = diff(rec.items, items);
      rec.items = items;
      if (change) rec.log = [...rec.log, { at: Date.now(), text: change }].slice(-60);
      if (typeof b.title === 'string' && s(b.title, 120)) rec.title = s(b.title, 120);
      await save(rec);
      return res.status(200).json(view(rec, r));
    }
    if (action === 'plan') {
      // The edit link only: the DJ must not be able to change what the receipt is checked against
      if (r !== 'edit') return res.status(403).json({ error: 'Only the event page can change these lists.' });
      const was = rec.plan;
      rec.plan = cleanPlan(b.plan);
      const said = [
        was.mustPlay.length !== rec.plan.mustPlay.length && `Must-plays: ${rec.plan.mustPlay.length}`,
        was.doNotPlay.length !== rec.plan.doNotPlay.length && `Do-not-plays: ${rec.plan.doNotPlay.length}`,
      ].filter(Boolean).join('. ') || 'Music lists changed';
      // Adding ten songs in a row is one line in the log, not ten
      const last = rec.log[rec.log.length - 1], again = !!last && /^(Must-plays|Do-not-plays|Music lists)/.test(last.text) && Date.now() - last.at < 5 * 60 * 1000;
      rec.log = [...(again ? rec.log.slice(0, -1) : rec.log), { at: Date.now(), text: said }].slice(-60);
      await redis([['DEL', `show:np:${rec.id}`]]);
      await save(rec);
      return res.status(200).json(view(rec, r));
    }
    if (action === 'serato') {
      if (r !== 'booth') return res.status(403).json({ error: 'Booth only' });
      const url = s(b.url, 200);
      if (url && !SERATO_LINK.test(url)) return res.status(400).json({ error: 'Paste a serato.com playlist link' });
      rec.seratoUrl = url;
      await redis([['DEL', `show:np:${rec.id}`], ['DEL', `show:last:${rec.id}`]]);
      await save(rec);
      return res.status(200).json(view(rec, r));
    }
    if (action === 'tracks') {
      if (r !== 'booth') return res.status(403).json({ error: 'Booth only' });
      const tracks = (Array.isArray(b.tracks) ? b.tracks : []).slice(0, 600).map(x => {
        const o = (x && typeof x === 'object' ? x : {}) as Record<string, unknown>;
        const artist = s(o.artist, 160), title = s(o.title, 200), at = s(o.at, 10);
        return { at: /^(\d{2,3}:\d{2}:\d{2}|#\d{1,3})$/.test(at) ? at : '', artist, title, raw: artist ? `${artist} - ${title}` : title };
      }).filter(t => t.title);
      rec.uploaded = tracks;
      rec.log = [...rec.log, { at: Date.now(), text: tracks.length ? `Set list file added: ${tracks.length} songs` : 'Set list file removed' }].slice(-60);
      await save(rec);
      return res.status(200).json(view(rec, r));
    }
    if (action === 'receipt') {
      if (r !== 'booth') return res.status(403).json({ error: 'Booth only' });
      const fromFile = !!rec.uploaded?.length;
      const { url, tracks, status } = fromFile ? { url: '', tracks: rec.uploaded!, status: 'finished' } : await findSet(rec);
      if (status === 'busy') return res.status(503).json({ error: 'Serato is not answering right now. Wait a minute and try again, or add your set list file.' });
      if (!tracks.length) return res.status(409).json({ error: 'No songs yet. Connect Serato above or add your set list file.' });
      // Live pages have no set times yet, and the set isn't over
      if (!fromFile && isLiveSet(tracks)) return res.status(409).json({ error: 'Your set is still running. Stop the Live Playlist in Serato, then send the receipt.' });
      if (status === 'past') return res.status(409).json({ error: 'We did not see this set being played live, so check it is the right one. Pick it at the top of this page, then send the receipt.' });
      rec.receipt = buildReceipt(tracks, rec.plan, url);
      rec.log = [...rec.log, { at: Date.now(), text: `Set Receipt sent: ${tracks.length} songs` }].slice(-60);
      await save(rec);
      try {
        const resend = new Resend(process.env.RESEND_API_KEY);
        const html = receiptHtml(rec, rec.receipt);
        if (rec.clientEmail) await resend.emails.send({ from: FROM, to: [rec.clientEmail], replyTo: TO, subject: `Your Set Receipt: ${rec.title}`, html: html + reviewAsk(rec, 'client') });
        const guests = rec.guestEmails || [], reqs = (rec.requests || []).length;
        await resend.emails.send({ from: FROM, to: [TO], subject: `[Set Receipt sent] ${rec.title} | ${rec.date}`, html: `<p style="font-family:Arial;font-size:14px">Guest page: ${guests.length} guest${guests.length === 1 ? '' : 's'} asked for the set list${reqs ? `, ${reqs} song request${reqs === 1 ? '' : 's'}` : ''}.</p>${html}` });
      } catch (e) { console.error('show: receipt email failed', e); }
      // Guests who asked for the set list get it once; addresses are then dropped
      if (rec.guestEmails?.length && !rec.guestEmailsSent) {
        try {
          await sendGuestSetlists(rec, rec.receipt.tracks, rec.guestEmails);
          rec.guestEmailsSent = true; rec.guestEmails = [];
          await save(rec);
        } catch (e) { console.error('show: guest setlists failed', e); }
      }
      return res.status(200).json(view(rec, r));
    }
    return res.status(400).json({ error: 'Unknown action' });
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const p = String(req.query.p || '');
  if (p === 'show') return Show.handler(req, res);
  if (p === 'mcp') return Mcp.handler(req, res);
  if (p === 'a2a') return A2a.handler(req, res);
  if (p === 'attest') return Attest.handler(req, res);
  if (p === 'aivis') return AiVis.handler(req, res);
  return res.status(404).json({ error: 'Not found' });
}
