import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useSearchParams } from 'react-router-dom';
import SiteNav from '../components/SiteNav';
import SiteFooter from '../components/SiteFooter';
import StickyMobileCTA from '../components/StickyMobileCTA';
import AuthorBio from '../components/AuthorBio';
import BookingForm from '../components/BookingForm';
import RoomPlan, { type Room } from '../components/RoomPlan';
import { MoreTools, Questions, ToolSection } from '../components/ToolPage';
import { trackEvent } from '../lib/analytics';
import { CORP_PACKAGES } from '../data/packages';
import '../tools.css';
import '../budget.css';

// /office-holiday-party-budget-calculator: an editable NYC holiday party budget.
//
// RULES: every default comes from a source listed in SOURCES (checked Nov 2026)
// or from DJ DX's own published packages. Nothing is invented. Defaults are
// starting points the planner edits, and the page says so. If a source changes
// or 404s, update the number and its note together.

const URL = 'https://djdxmusic.com/office-holiday-party-budget-calculator';
const TITLE = 'NYC Office Holiday Party Cost: $65-$200 a Person (2026)';
const DESC = 'An NYC office holiday party runs $65 to $200 per person in 2026. Enter guests, venue and bar to see your real total with service charge, tax and DJ. Free.';

const SOURCES = {
  tagvenue: { name: 'Tagvenue, How Much Does a Holiday Party Cost in NYC? (Oct 2026)', url: 'https://www.tagvenue.com/blog/how-much-does-a-holiday-party-cost-in-nyc/' },
  zerocater: { name: 'ZeroCater, Office Catering Cost in New York City (2026)', url: 'https://zerocater.com/blog/office-catering-cost-new-york-city/' },
  lastword: { name: 'The Last Word, open bar price list on Tagvenue', url: 'https://www.tagvenue.com/us/rooms/new-york/57774/the-last-word/entire-venue' },
  ezcater: { name: 'ezCater 2025 Workplace Holiday Party Trends (BusinessWire, Nov 2025)', url: 'https://www.businesswire.com/news/home/20251112228610/en/' },
  nav: { name: 'Nav, Office Christmas Party Budget (2025)', url: 'https://www.nav.com/blog/office-christmas-party-budget-25705' },
  maher: { name: 'James Maher Photography, Event Photography Cost NYC (2026)', url: 'https://jamesmaherphotography.com/event-photography-cost-nyc/' },
} as const;

const FORMATS = [
  { key: 'reception', short: 'Cocktail reception', label: 'Cocktail reception (passed bites, stations)', food: 65, note: 'ZeroCater: $65-130 per person for client-facing events in NYC' },
  { key: 'dinner', short: 'Seated dinner', label: 'Seated dinner', food: 95, note: 'ZeroCater: $95-130 per person for plated dinner with passed appetizers' },
] as const;
const BARS = [
  { key: 'none', short: 'No bar', label: 'No bar / cash bar', rate: 0 },
  { key: 'beerwine', short: 'Beer and wine', label: 'Beer and wine', rate: 20 },
  { key: 'well', short: 'Full bar', label: 'Full bar, well spirits', rate: 30 },
  { key: 'premium', short: 'Premium', label: 'Premium cocktails', rate: 50 },
] as const;
const DJS = [
  { key: 'none', short: 'No DJ', label: 'No DJ', price: 0 },
  ...CORP_PACKAGES.map(p => ({ key: p.name.toLowerCase(), short: p.name, label: `DJ DX ${p.name} (${p.hours.toLowerCase()})`, price: p.price })),
  { key: 'other', short: 'Someone else', label: 'Another DJ or band (enter amount)', price: 0 },
];
const TAX = 8.875;

type Inputs = { n: number; f: string; fp: number; b: string; bh: number; sc: number; dj: string; djx: number; ph: number; pr: number; v: number; o: number; tb: number };
const DEFAULTS: Inputs = { n: 75, f: 'reception', fp: 65, b: 'beerwine', bh: 3, sc: 20, dj: 'essentials', djx: 0, ph: 0, pr: 300, v: 0, o: 0, tb: 0 };

const money = (x: number) => '$' + Math.round(x).toLocaleString('en-US');
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Number.isFinite(x) ? x : lo));

function price(v: Inputs) {
  const rate = BARS.find(b => b.key === v.b)!.rate;
  const food = v.n * v.fp, drinks = v.n * rate * v.bh, fb = food + drinks;
  const service = fb * v.sc / 100, tax = fb * TAX / 100;
  const djCost = v.dj === 'other' ? v.djx : DJS.find(d => d.key === v.dj)!.price, photo = v.ph * v.pr;
  return { food, drinks, fb, service, tax, djCost, photo, total: fb + service + tax + djCost + photo + v.v + v.o };
}

// Ways to bring this exact budget down, priced by running the same sums again
function savings(v: Inputs): { text: string; change: Partial<Inputs>; off: number }[] {
  const ideas: { text: string; change: Partial<Inputs> }[] = [];
  if (v.b !== 'none' && v.bh > 1) ideas.push({ text: 'Close the bar an hour earlier', change: { bh: v.bh - 1 } });
  if (v.b === 'premium') ideas.push({ text: 'Pour well spirits, not premium', change: { b: 'well' } });
  if (v.b === 'well' || v.b === 'premium') ideas.push({ text: 'Serve beer and wine only', change: { b: 'beerwine' } });
  if (v.f === 'dinner') ideas.push({ text: 'Make it a cocktail reception', change: { f: 'reception', fp: FORMATS[0].food } });
  if (v.n > 30) ideas.push({ text: 'Invite 10 fewer guests', change: { n: v.n - 10 } });
  if (v.ph > 1) ideas.push({ text: 'Book the photographer for an hour less', change: { ph: v.ph - 1 } });
  const now = price(v).total;
  return ideas.map(i => ({ ...i, off: now - price({ ...v, ...i.change }).total })).filter(i => i.off > 0).sort((x, y) => y.off - x.off).slice(0, 3);
}

/** Counts to a new amount instead of jumping; the first render is already right. */
function useCount(to: number) {
  const [x, setX] = useState(to);
  const from = useRef(to);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { from.current = to; setX(to); return; }   // eslint-disable-line react-hooks/set-state-in-effect
    const a = from.current, t0 = performance.now(); let raf = 0;
    const step = (t: number) => { const k = Math.min(1, Math.max(0, (t - t0) / 420)), v = a + (to - a) * (1 - (1 - k) ** 4); from.current = v; setX(v); if (k < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return x;
}
// Counts on its own, so the rest of the page doesn't redraw with every digit
const Counted = ({ to }: { to: number }) => <>{money(useCount(to))}</>;

// Tagvenue's NYC minimum-spend bands by group size
function minimumSpend(n: number): string {
  if (n <= 65) return 'about $2,750 on average for up to 65 guests';
  if (n <= 125) return '$2,500 to $7,000 for 65 to 125 guests';
  if (n <= 300) return 'from $5,000 for 125 to 300 guests';
  return 'from $10,000 for 300+ guests';
}

const FAQ = [
  { q: 'How much does an office holiday party cost in NYC per person?', a: 'Tagvenue puts NYC holiday parties at $65 to $200 per person in 2026: $30 to $70 at bars, $50 to $100 at restaurants (private dining averages about $65), and $55 to $105 for cocktail parties. Venue, food, drinks, service charge and tax are most of it; entertainment and photos are added on top.' },
  { q: 'How much should a company spend per employee on a holiday party?', a: 'Nav suggests about $75 to $200 per employee. ezCater\'s 2025 survey found companies spent an average of $59 per employee on food and drink alone, up 31% from 2024. In NYC, plan toward the upper half of those ranges.' },
  { q: 'What service charge and tax should I budget for in NYC?', a: 'Catering and venue service charges in NYC usually run 18% to 22% (ZeroCater), and New York City sales tax is 8.875%. Ask the venue whether its service charge is taxed and whether there is a separate admin fee; some add one.' },
  { q: 'What is a food and beverage minimum?', a: 'Many NYC venues waive a room fee if your food and drink spend reaches a set minimum. Tagvenue reports minimums averaging about $2,750 for up to 65 guests, $4,250 for 100 to 125 guests and $5,000 for 175 or more. If your food and bar total is below the minimum, you pay the difference anyway, so spend it on the menu.' },
  { q: 'How much is a DJ for an office holiday party in NYC?', a: 'DJ DX\'s corporate packages start at $2,800 for up to 5 hours, including professional sound, two wireless mics for speeches, MC announcements, a planning call, and a contract, COI and W-9. Signature is $4,500 with lighting and a second sound zone, and Production is $8,000 with live violin or piano and videography.' },
  { q: 'Is this calculator accurate for my party?', a: 'It is a starting budget, not a quote. Every default is editable and comes from the published sources listed on this page. Your venue\'s menu, minimum and fees decide the real number.' },
];

type SetFn = <K extends keyof Inputs>(k: K, x: Inputs[K]) => void;
function Num({ id, label, k, max, prefix, suffix, hint, v, set }: { id: string; label: string; k: keyof Inputs; max: number; prefix?: string; suffix?: string; hint?: string; v: Inputs; set: SetFn }) {
  // Only the maximum is enforced while typing, so a field can be cleared and retyped
  return (
    <div className="hb-field">
      <label htmlFor={id}>{label}</label>
      <div className="hb-num">{prefix && <span>{prefix}</span>}<input id={id} type="number" inputMode="decimal" min={0} max={max} placeholder="0" value={(v[k] as number) || ''} onChange={e => set(k, clamp(Number(e.target.value), 0, max) as never)} />{suffix && <span>{suffix}</span>}</div>
      {hint && <small>{hint}</small>}
    </div>
  );
}

function Pick({ legend, name, options, hint, v, set }: { legend: string; name: 'f' | 'b' | 'dj'; options: { key: string; label: string; sub?: string }[]; hint?: string; v: Inputs; set: SetFn }) {
  return (
    <fieldset className="bd-pick">
      <legend>{legend}</legend>
      <div>{options.map(o => <label key={o.key}><input type="radio" name={`hb-${name}`} checked={v[name] === o.key} onChange={() => set(name, o.key)} /><span>{o.label}{o.sub && <small>{o.sub}</small>}</span></label>)}</div>
      {hint && <p>{hint}</p>}
    </fieldset>
  );
}

export default function HolidayBudget() {
  const [sp, setSp] = useSearchParams();
  const fromUrl = useRef(sp.has('n'));
  const [v, setV] = useState<Inputs>(() => {
    if (!sp.has('n')) return DEFAULTS;
    const num = (k: keyof Inputs, lo: number, hi: number) => sp.has(k) ? clamp(Number(sp.get(k)), lo, hi) : DEFAULTS[k] as number;
    const pick = (k: keyof Inputs, ok: readonly string[]) => { const x = sp.get(k) || ''; return ok.includes(x) ? x : DEFAULTS[k] as string; };
    return {
      n: num('n', 5, 2000), f: pick('f', FORMATS.map(f => f.key)), fp: num('fp', 0, 1000), b: pick('b', BARS.map(b => b.key)), bh: num('bh', 0, 8),
      sc: num('sc', 0, 40), dj: pick('dj', DJS.map(d => d.key)), djx: num('djx', 0, 100000), ph: num('ph', 0, 12), pr: num('pr', 0, 2000), v: num('v', 0, 500000), o: num('o', 0, 500000), tb: num('tb', 0, 2000000),
    };
  });
  const [copied, setCopied] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const touched = useRef(false);

  useEffect(() => { if (!fromUrl.current) window.scrollTo(0, 0); else trackEvent('budget_opened_shared', {}); }, []);

  const set: SetFn = (k, x) => {
    if (!touched.current) { touched.current = true; trackEvent('budget_started', {}); }
    setUndo(null);
    setV(cur => {
      const next = { ...cur, [k]: x };
      // Switching format resets food to that format's sourced default
      if (k === 'f') next.fp = FORMATS.find(f => f.key === x)?.food ?? cur.fp;
      return next;
    });
  };

  const r = useMemo(() => {
    const p = price(v);
    const lines = [
      { k: 'Food', x: p.food }, { k: 'Open bar', x: p.drinks }, { k: `Service charge (${v.sc}%)`, x: p.service }, { k: `NYC sales tax (${TAX}%)`, x: p.tax },
      { k: 'Venue or room fee', x: v.v }, { k: 'DJ', x: p.djCost }, { k: 'Photographer', x: p.photo }, { k: 'Other (decor, gifts, rentals)', x: v.o },
    ].filter(l => l.x > 0);
    return { ...p, per: p.total / Math.max(1, v.n), lines };
  }, [v]);
  const cuts = useMemo(() => savings(v), [v]);
  const [undo, setUndo] = useState<Inputs | null>(null);
  const apply = (cut: (typeof cuts)[number]) => { setUndo(v); setV({ ...v, ...cut.change }); trackEvent('budget_saving_applied', { saving: cut.text }); };

  const shareUrl = () => {
    const q = new URLSearchParams(Object.entries(v).map(([k, x]) => [k, String(x)]));
    return `${URL}?${q.toString()}`;
  };
  const share = async () => {
    const link = shareUrl();
    setSp(new URLSearchParams(link.split('?')[1]), { replace: true });
    try {
      if (navigator.share && window.matchMedia('(pointer: coarse)').matches) await navigator.share({ title: 'Holiday party budget', url: link });
      else { await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 2000); }
      trackEvent('budget_shared', { guests: v.n, total: Math.round(r.total) });
    } catch { /* share cancelled */ }
  };
  const message = `Holiday party budget from your calculator: ${v.n} guests, ${FORMATS.find(f => f.key === v.f)!.label.toLowerCase()}, ${BARS.find(b => b.key === v.b)!.label.toLowerCase()}. Estimated total ${money(r.total)} (${money(r.per)} per guest). DJ: ${DJS.find(d => d.key === v.dj)!.label}. Budget link: ${shareUrl()}`;
  const toBooking = () => {
    trackEvent('budget_to_booking', { guests: v.n, total: Math.round(r.total), dj: v.dj });
    setFormKey(k => k + 1);
    requestAnimationFrame(() => document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' }));
  };

  const printBudget = () => {
    trackEvent('budget_printed', {});
    document.body.classList.add('is-printing-budget');
    const done = () => { document.body.classList.remove('is-printing-budget'); window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    window.print();
  };

  const schema = [
    { '@context': 'https://schema.org', '@type': 'Service', serviceType: 'Free online planning tool', name: 'Office Holiday Party Budget Calculator (NYC)', url: URL, offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' }, provider: { '@id': 'https://djdxmusic.com/#djdx' }, description: 'Free, editable NYC office holiday party budget: food, open bar, service charge, sales tax, DJ and photographer, per guest and in total, with sourced defaults.' },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://djdxmusic.com/' },
      { '@type': 'ListItem', position: 2, name: 'Holiday Party DJ', item: 'https://djdxmusic.com/holiday-party-dj-nyc-nj-ct' },
      { '@type': 'ListItem', position: 3, name: 'Holiday Party Budget Calculator', item: URL },
    ] },
  ];

  const fmt = FORMATS.find(f => f.key === v.f)!;
  const room: Room = { guests: Math.max(1, v.n), seated: v.f === 'dinner', bar: v.b as Room['bar'], dj: v.dj as Room['dj'], photo: v.ph > 0 };
  const place = (x: number) => `${Math.min(100, (x / 260) * 100)}%`;
  const left = v.tb - r.total;
  const changed = (Object.keys(DEFAULTS) as (keyof Inputs)[]).some(k => v[k] !== DEFAULTS[k]);

  return (
    <>
      <Helmet>
        <title>{TITLE}</title>
        <meta name="description" content={DESC} />
        <link rel="canonical" href={URL} />
        <meta property="og:title" content={TITLE} />
        <meta property="og:description" content={DESC} />
        <meta property="og:url" content={URL} />
        <meta property="og:type" content="website" />
        <meta property="og:image" content="https://djdxmusic.com/corporate-holiday-party-dj-manhattan-nyc.jpg" />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">{JSON.stringify(schema)}</script>
      </Helmet>
      <SiteNav />
      <main className="tl bd">
        <div className="tl-hero tl-sky-gold">
          <div className="tl-in">
            <nav className="tl-crumbs" aria-label="Breadcrumb"><Link to="/holiday-party-dj-nyc-nj-ct">Holiday Party DJ</Link> / Budget Calculator</nav>
            <div className="tl-head">
              <h1>Office holiday party <span>budget calculator</span></h1>
              <p>Build the party and watch the bill. Every starting number is a published NYC figure, cited below, and every one is yours to change.</p>
            </div>

            <div className="bd-work">
              <form className="bd-form" onSubmit={e => e.preventDefault()} aria-label="Budget inputs">
                <RoomPlan {...room} />
                <div className="bd-guests">
                  <label htmlFor="hb-n">Guests</label>
                  <input type="range" min={10} max={500} step={5} value={Math.min(500, Math.max(10, v.n))} aria-label="Guests, slide to change" style={{ '--p': `${((Math.min(500, Math.max(10, v.n)) - 10) / 490) * 100}%` } as CSSProperties} onChange={e => set('n', +e.target.value)} />
                  <input id="hb-n" type="number" inputMode="numeric" min={0} max={2000} placeholder="0" value={v.n || ''} onChange={e => set('n', clamp(Math.round(+e.target.value), 0, 2000))} />
                </div>
                <Pick legend="Format" name="f" options={FORMATS.map(f => ({ key: f.key, label: f.short }))} v={v} set={set} />
                <Pick legend="Bar" name="b" options={BARS.map(b => ({ key: b.key, label: b.short, sub: b.rate ? `$${b.rate} an hour` : undefined }))} v={v} set={set} hint="Per guest. From a published NYC venue price list (The Last Word)." />
                <Pick legend="DJ" name="dj" options={DJS.map(d => ({ key: d.key, label: d.short, sub: d.price ? money(d.price) : undefined }))} v={v} set={set} hint="Essentials, Signature and Production are DJ DX packages." />
                <div className="bd-fine">
                  <Num v={v} set={set} id="hb-fp" label="Food per guest" k="fp" max={1000} prefix="$" hint={fmt.note} />
                  {v.b !== 'none' && <Num v={v} set={set} id="hb-bh" label="Bar hours" k="bh" max={8} />}
                  <Num v={v} set={set} id="hb-sc" label="Service charge" k="sc" max={40} suffix="%" hint="NYC catering usually 18-22% (ZeroCater)" />
                  {v.dj === 'other' && <Num v={v} set={set} id="hb-djx" label="DJ or band amount" k="djx" max={100000} prefix="$" />}
                  <Num v={v} set={set} id="hb-ph" label="Photographer hours" k="ph" max={12} hint="0 if you don't need one" />
                  {v.ph > 0 && <Num v={v} set={set} id="hb-pr" label="Photographer rate" k="pr" max={2000} prefix="$" suffix="/hr" hint="Most NYC event photographers: $300-500 per hour (James Maher)" />}
                  <Num v={v} set={set} id="hb-v" label="Venue or room fee" k="v" max={500000} prefix="$" hint="Often $0 when you meet the venue's food and drink minimum" />
                  <Num v={v} set={set} id="hb-o" label="Decor, gifts, rentals" k="o" max={500000} prefix="$" hint="Rentals if the venue doesn't supply them: $5-18 per guest (ZeroCater)" />
                </div>
              </form>

              <aside className="bill" aria-label="Your budget">
                <p className="bill-print">NYC office holiday party budget, djdxmusic.com/office-holiday-party-budget-calculator</p>
                <header><h2>Estimated total</h2><span>{v.n} guests</span></header>
                <p className="bill-total" aria-hidden="true"><Counted to={r.total} /></p>
                <p className="bill-per">{money(r.per)} per guest</p>
                <p className="bill-sr" role="status">{`Estimated total ${money(r.total)}, ${money(r.per)} per guest`}</p>
                <div className="bill-range" aria-hidden="true"><i style={{ left: place(65), right: `calc(100% - ${place(200)})` }} /><b style={{ left: place(r.per) }} /><span style={{ left: place(65) }}>$65</span><span style={{ left: place(200) }}>$200</span></div>
                <p className="bill-note">{r.per < 65 ? 'Below' : r.per > 200 ? 'Above' : 'Inside'} the $65-200 per person range Tagvenue reports for NYC holiday parties.</p>
                <ul>{r.lines.map(l => <li key={l.k}><span>{l.k}</span><b>{money(l.x)}</b></li>)}</ul>
                <div className={`bill-goal${v.tb ? '' : ' is-blank'}`}>
                  <label htmlFor="hb-tb">Budget you were given</label>
                  <div><span>$</span><input id="hb-tb" type="number" inputMode="numeric" min={0} max={2000000} placeholder="Optional" value={v.tb || ''} onChange={e => set('tb', clamp(+e.target.value, 0, 2000000))} /></div>
                  {v.tb > 0 && <p className={left < 0 ? 'is-over' : ''}>{left < 0 ? `${money(-left)} over budget` : `${money(left)} left to spend`}</p>}
                </div>
                {(cuts.length > 0 || undo) && (
                  <div className="bill-cuts vs-noprint">
                    <h3>Ways to spend less</h3>
                    {cuts.map(x => <button key={x.text} type="button" onClick={() => apply(x)}><span>{x.text}</span><b>-{money(x.off)}</b></button>)}
                    {undo && <button type="button" className="tl-link" onClick={() => { setV(undo); setUndo(null); }}>Undo the last change</button>}
                  </div>
                )}
                <p className="bill-note">Typical NYC food and drink minimum: {minimumSpend(v.n)}. Your food and bar: {money(r.fb)}.</p>
                <div className="bill-acts vs-noprint">
                  <button type="button" className="tl-btn tl-btn-ink" onClick={toBooking}>Send this budget to DJ DX</button>
                  <p><button type="button" className="tl-link" onClick={share}>{copied ? 'Link copied' : 'Share with finance'}</button><button type="button" className="tl-link" onClick={printBudget}>Print it</button></p>
                </div>
                <p className="bill-note">A planning estimate, not a quote. Venue menus, minimums and fees set the final number.</p>
              </aside>
            </div>
          </div>
        </div>

        <div className="tl-in">
          <ToolSection title="NYC office holiday party cost per person">
            <table className="lp-table hb-bench">
              <thead><tr><th scope="col">What</th><th scope="col">Per person</th><th scope="col">Source</th></tr></thead>
              <tbody>
                <tr><td>Holiday party, all in (NYC)</td><td>$65 to $200</td><td>Tagvenue, 2026</td></tr>
                <tr><td>At a bar</td><td>$30 to $70</td><td>Tagvenue, 2026</td></tr>
                <tr><td>At a restaurant</td><td>$50 to $100</td><td>Tagvenue, 2026</td></tr>
                <tr><td>Cocktail party</td><td>$55 to $105</td><td>Tagvenue, 2026</td></tr>
                <tr><td>Catering only, client-facing event</td><td>$65 to $130</td><td>ZeroCater, 2026</td></tr>
                <tr><td>Catering only, large company holiday party</td><td>$85 to $225+</td><td>ZeroCater, 2026</td></tr>
                <tr><td>Open bar, per hour</td><td>$20 to $50</td><td>The Last Word price list</td></tr>
                <tr><td>US average, food and drink per employee</td><td>$59</td><td>ezCater, 2025</td></tr>
                <tr><td>Rule of thumb per employee, all in (US)</td><td>$75 to $200</td><td>Nav, 2025</td></tr>
              </tbody>
            </table>
            <p>
              Tagvenue's 2026 NYC numbers put a holiday party at <strong>$65 to $200 per person</strong>. Where you hold it moves that most:
              bars run about $30 to $70 per person, restaurants $50 to $100 (private dining averages about $65), and cocktail parties
              $55 to $105. Catering alone is $65 to $130 per person for a client-facing event and $85 to $225 or more for a large company
              holiday party, according to ZeroCater, before an 18 to 22% service charge and 8.875% sales tax.
            </p>
            <p>
              Nationally, ezCater's 2025 survey found companies spent an average of $59 per employee on holiday party food and drink,
              up 31% from 2024, and about half of decision makers planned to raise their budgets. Nav's rule of thumb is $75 to $200 per
              employee all in.
            </p>
          </ToolSection>

          <ToolSection title="Where the budget goes further">
            <ul className="tl-advice">
              <li><strong>Meet the minimum on food, not fees.</strong> If the venue has a food and drink minimum, a richer menu often costs the same as paying the shortfall.</li>
              <li><strong>Beer and wine plus one signature cocktail.</strong> On the price list above, a full bar is $10 more per guest per hour than beer and wine. Over three hours for 75 guests that is $2,250 before service and tax.</li>
              <li><strong>Shorten the bar, not the party.</strong> Close the bar 30 minutes before the last song. People keep dancing.</li>
              <li><strong>One vendor for sound, mics and music.</strong> DJ DX's packages include the speech mics and the PA for toasts and awards, so there is no separate AV rental for a standard room.</li>
              <li><strong>Ask the team what they want to hear.</strong> The free <Link to="/office-party-music-poll">office party music poll</Link> gives you a crowd report in a day, so the music lands for the people who are actually there.</li>
            </ul>
          </ToolSection>

          <ToolSection id="faq" title="Questions planners ask"><Questions items={FAQ} /></ToolSection>

          <ToolSection title="Sources">
            <p>Figures checked November 2026. DJ prices are DJ DX's published <Link to="/corporate-event-dj-nyc-nj-ct">corporate packages</Link>.</p>
            <ul className="hb-src">{Object.values(SOURCES).map(s => <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.name}</a></li>)}</ul>
          </ToolSection>

          <ToolSection title="More for the holiday party">
            <ul className="tl-links">
              <li><Link to="/holiday-party-dj-nyc-nj-ct">Holiday party DJ in NYC, NJ and CT</Link></li>
              <li><Link to="/office-holiday-party-playlist">Office holiday party playlist</Link></li>
              <li><Link to="/new-years-eve-dj-nyc">New Year's Eve DJ</Link></li>
            </ul>
          </ToolSection>
          <MoreTools here="/office-holiday-party-budget-calculator" />
        </div>
      </main>

      <section id="booking" className="booking vs-noprint" style={{ padding: '80px 24px' }}>
        <div className="section-inner">
          <div className="booking-layout">
            <div className="booking-left">
              <h2 className="sec-title">Budget set? <span>Lock the DJ.</span></h2>
              <p style={{ color: 'color-mix(in srgb, var(--white) 55%, transparent)', lineHeight: 1.8, marginTop: '16px' }}>
                Send your date and venue. Your budget goes in the message, and you hear back within 24 hours with availability and a fixed quote.
              </p>
            </div>
            <div className="booking-right">
              <BookingForm key={formKey} formName="holiday_budget" initial={formKey ? { eventType: 'Corporate Event / Holiday Party', message } : { eventType: 'Corporate Event / Holiday Party' }} />
            </div>
          </div>
        </div>
      </section>
      <AuthorBio />
      <StickyMobileCTA formName="holiday_budget_sticky" label={changed ? `See the bill: ${money(r.total)}` : 'Check My Date'}
        onPress={changed ? () => document.querySelector('.bill')?.scrollIntoView({ behavior: 'smooth' }) : undefined} />
      <SiteFooter />
    </>
  );
}
