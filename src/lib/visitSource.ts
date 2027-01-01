// How a visitor found the site, sent with a booking inquiry so DJ DX can see which
// ad, post or link brought it. Two visits are kept: the first one, and the latest
// one that came from somewhere (a tagged link or another site). Someone who taps an
// ad and comes back a week later by typing the address still counts for the ad.
//
// Stored in this browser only, for a year, and sent only with an inquiry. No query
// strings are kept beyond the three utm tags, so private link tokens never are.

const KEY = 'djdx_visits', SEEN = 'djdx_visit_seen', YEAR = 365 * 864e5;
interface Visit { utm_source: string; utm_medium: string; utm_campaign: string; referrer: string; landing_page: string; at: string }
interface Visits { first: Visit; latest: Visit }
let now: Visits | null = null;

/** The site has no cookie banner. The one choice a browser can send is Global Privacy
    Control; with it on, nothing is stored. If a banner is ever added, check it here. */
const mayRemember = () => !(navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl;

const cut = (s: string | null, max: number) => (s || '').trim().slice(0, max);
const bare = (h: string) => h.replace(/^www\./, '');
const fromSomewhere = (v: Visit) => !!(v.utm_source || v.utm_medium || v.utm_campaign || v.referrer);
const isVisit = (v: unknown): v is Visit => !!v && typeof v === 'object' && ['utm_source', 'utm_medium', 'utm_campaign', 'referrer', 'landing_page', 'at'].every(k => typeof (v as Record<string, unknown>)[k] === 'string');

function read(): Visits | null {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || 'null');
    return v && isVisit(v.first) && isVisit(v.latest) && Date.now() - Date.parse(v.first.at) < YEAR ? { first: v.first, latest: v.latest } : null;
  } catch { return null; }
}

/** Once per page load, before the router can change the address. */
export function captureVisit() {
  try {
    if ((window as Window & { __PRERENDER?: boolean }).__PRERENDER) return;
    // Client, DJ and admin screens are not how anyone finds the site
    if (/^\/(plan|show|admin|confirm)(\/|$)/.test(window.location.pathname)) return;
    const q = new URLSearchParams(window.location.search);
    let referrer = '', internal = false;
    try {
      const r = new URL(document.referrer);
      internal = bare(r.hostname) === bare(window.location.hostname) || r.hostname === 'checkout.stripe.com';
      if (!internal) referrer = cut(r.origin + (r.pathname === '/' ? '' : r.pathname), 200);
    } catch { /* no referrer: typed in, a bookmark, or an app that hides it */ }
    const visit: Visit = {
      utm_source: cut(q.get('utm_source'), 120), utm_medium: cut(q.get('utm_medium'), 120), utm_campaign: cut(q.get('utm_campaign'), 120),
      referrer, landing_page: cut(window.location.pathname, 200), at: new Date().toISOString(),
    };
    if (!mayRemember()) {
      now = { first: visit, latest: visit };             // this page view only, in memory
      try { localStorage.removeItem(KEY); sessionStorage.removeItem(SEEN); } catch { /* storage blocked */ }
      return;
    }
    const saved = read();
    let seen = false;
    try { seen = sessionStorage.getItem(SEEN) === '1'; sessionStorage.setItem(SEEN, '1'); } catch { /* storage blocked */ }
    const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    const again = seen && (nav?.type === 'reload' || nav?.type === 'back_forward');
    if (!saved) now = { first: visit, latest: visit };
    else if (again || (internal && !fromSomewhere(visit))) now = saved;
    else if (fromSomewhere(visit) || (!seen && !fromSomewhere(saved.latest))) now = { first: saved.first, latest: visit };
    else now = saved;
    if (now !== saved) localStorage.setItem(KEY, JSON.stringify(now));
  } catch { /* storage blocked: what this page saw is still in memory */ }
}

/** The form's hidden fields: first_utm_source ... latest_landing_page. */
export function visitFields(): Record<string, string> {
  if (!now) return {};
  const out: Record<string, string> = {};
  for (const which of ['first', 'latest'] as const) for (const [k, v] of Object.entries(now[which])) out[`${which}_${k === 'at' ? 'visit_at' : k}`] = v;
  return out;
}
