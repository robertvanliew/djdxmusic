import { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import SiteNav from '../../components/SiteNav';
import SiteFooter from '../../components/SiteFooter';
import RelatedServices from '../../components/RelatedServices';
import ProcurementNote from '../../components/ProcurementNote';
import StickyMobileCTA from '../../components/StickyMobileCTA';
import QuoteCalculator from '../../components/QuoteCalculator';
import BookingForm from '../../components/BookingForm';
import ProofBlock from '../../components/ProofBlock';
import AuthorBio from '../../components/AuthorBio';
import { CORP_PACKAGES } from '../../data/packages';
import { textHref, trackTextClick, TEXT_NUMBER_DISPLAY } from '../../lib/textLink';
import HeroImg from '../../components/HeroImg';

// Company summer parties, summer socials and company picnics. Added December
// 2026 from the conferences and summer socials brief: "summer social" and
// "company picnic" appeared nowhere on the site, and summer was one line on
// the corporate page. Live by February, when companies start planning.
//
// Facts here are confirmed by the owner (battery backup, February to April
// booking window, two to four months lead time) or come from src/data/showcase.ts
// (NautaDutilh rooftop, June 2026; Saks Water Mill, August 2026). Saks photos
// are (c) Linsey Kromer: keep the credit.

const URL = 'https://djdxmusic.com/summer-party-dj-nyc-nj-ct';
const TITLE = 'Company Summer Party and Summer Social DJ | NYC, NJ, CT';
const DESC = 'DJ for company summer parties, rooftop socials and picnics in NYC, New Jersey and Connecticut. Clean sets, outdoor-ready sound, COI on request. From $2,800.';
const HERO_IMG = '/hero-saks-tent-night-hamptons.jpg'; // (c) Linsey Kromer: the credit under the button must stay

const FAQ_ITEMS = [
  { q: 'How much does a DJ for a company summer party cost in NYC?', a: 'DJ DX starts at $2,800 for company events. Hours, travel and sound for larger or outdoor spaces affect the final price. A 50% deposit holds the date, with the balance due 14 days before the event.' },
  { q: 'Can you play outdoors without power nearby?', a: 'Yes, for most setups. DJ DX carries battery backup power. Tell us about the location and we will confirm what it needs.' },
  { q: 'What happens if it rains?', a: 'We agree on a weather plan with you before the event, including a covered setup spot or an indoor backup.' },
  { q: 'Is the music appropriate for families and mixed ages?', a: 'Yes. Sets are clean and built around songs a mixed crowd knows. You can also choose genres, must plays and do-not-plays with the planner.' },
  { q: 'How far ahead should we book?', a: 'Two to four months is typical for summer dates. Popular dates in June and July go earlier, and most companies book between February and April.' },
  { q: 'Do you bring a microphone for welcomes and raffles?', a: 'Yes. Every company booking includes a wireless microphone for welcomes, toasts, raffle winners and announcements, and DJ DX can MC the run of show.' },
  { q: 'Can you provide a COI for a park or venue?', a: 'Yes. A certificate of insurance (COI) is issued to match the venue or park permit requirements, and a W-9 is available for your accounts payable team.' },
];

const SCHEMA = [
  {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: 'Company Summer Party and Summer Social DJ, NYC, NJ and CT',
    serviceType: 'Company summer party DJ',
    url: URL,
    description: 'DJ DX plays company summer parties, rooftop summer socials, company picnics, team outings, client appreciation events and intern socials across New York City, New Jersey and Connecticut. Outdoor-ready sound with battery backup power, a wireless microphone and a COI on request. From $2,800.',
    provider: { '@id': 'https://djdxmusic.com/#djdx' },
    areaServed: [
      { '@type': 'City', name: 'New York City' },
      { '@type': 'City', name: 'Manhattan' },
      { '@type': 'City', name: 'Brooklyn' },
      { '@type': 'City', name: 'Jersey City' },
      { '@type': 'City', name: 'Hoboken' },
      { '@type': 'AdministrativeArea', name: 'Long Island' },
      { '@type': 'AdministrativeArea', name: 'Westchester County' },
      { '@type': 'State', name: 'New Jersey' },
      { '@type': 'State', name: 'Connecticut' },
    ],
    offers: { '@type': 'Offer', price: '2800', priceCurrency: 'USD', description: 'Starting price for a company summer party DJ booking' },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Summer Event DJ Services',
      itemListElement: ['Summer Social DJ', 'Company Picnic DJ', 'Team Outing and Offsite DJ', 'Client Appreciation Event DJ', 'Intern and New-Hire Social DJ']
        .map(name => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name } })),
    },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ_ITEMS.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  },
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://djdxmusic.com/' },
      { '@type': 'ListItem', position: 2, name: 'Corporate Event DJ', item: 'https://djdxmusic.com/corporate-event-dj-nyc-nj-ct' },
      { '@type': 'ListItem', position: 3, name: 'Summer Party DJ', item: URL },
    ],
  },
];

const EVENT_TYPES = [
  { title: 'Summer socials', desc: 'After-work rooftop and terrace gatherings.' },
  { title: 'Company picnics', desc: 'Parks, lawns and outdoor venues, families welcome.' },
  { title: 'Team outings and offsites', desc: 'Music for the social part of the day.' },
  { title: 'Client appreciation events', desc: 'A relaxed evening for the people who keep you in business.' },
  { title: 'Intern and new-hire socials', desc: 'Welcome events and end-of-summer send-offs.' },
];

const STEPS = [
  { title: 'Arrival', desc: 'Upbeat background music while people get a drink and find each other.' },
  { title: 'Food and conversation', desc: 'The volume stays where two people can talk without leaning in.' },
  { title: 'The lift', desc: 'Once people have eaten, the set moves to songs everyone knows, across decades, so every age group has something.' },
  { title: 'The close', desc: "A strong finish, timed to your end time and the venue's sound rules." },
];

const OUTDOOR = [
  'Sound sized for open air, where music carries differently than it does indoors',
  'Battery backup power for locations where outlets are limited',
  'A wireless microphone for welcomes, toasts and raffle winners',
  'A weather plan agreed with you ahead of time',
  'COI and W-9 on request, for venues and parks that require them',
];

const muted = 'color-mix(in srgb, var(--white) 66%, transparent)';

export default function SummerPartyDJ() {
  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <>
      <Helmet>
        <title>{TITLE}</title>
        <meta name="description" content={DESC} />
        <link rel="canonical" href={URL} />
        <meta property="og:title" content={TITLE} />
        <meta property="og:description" content={DESC} />
        <meta property="og:url" content={URL} />
        <meta property="og:image" content={`https://djdxmusic.com${HERO_IMG}`} />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@djdxmusic" />
        <meta name="twitter:title" content={TITLE} />
        <meta name="twitter:description" content={DESC} />
        <meta name="twitter:image" content={`https://djdxmusic.com${HERO_IMG}`} />
        <script type="application/ld+json">{JSON.stringify(SCHEMA)}</script>
      </Helmet>

      <SiteNav />

      {/* ── HERO ── */}
      <section className="epk-hero" style={{ minHeight: '65svh', display: 'flex', alignItems: 'center', position: 'relative', overflow: 'hidden' }}>
        <div className="epk-hero-bg" style={{ position: 'absolute', inset: 0 }}>
          <HeroImg src={HERO_IMG} alt="A sailcloth tent glowing warm against a deep blue evening sky, guests at the bar inside, at a Saks Fifth Avenue summer event DJ DX played in Water Mill, New York" width="1920" height="1279" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 42%' }} />
        </div>
        <div className="epk-hero-overlay" style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, color-mix(in srgb, var(--surface) 12%, transparent) 0%, color-mix(in srgb, var(--surface) 42%, transparent) 60%, color-mix(in srgb, var(--surface) 88%, transparent) 100%)' }} />
        <div className="section-inner" style={{ position: 'relative', zIndex: 10, textAlign: 'center' }}>
          <div className="sec-overline" style={{ justifyContent: 'center' }}>
            <span className="sec-label">Summer Socials and Company Picnics</span>
          </div>
          <h1 className="sec-title" style={{ fontSize: 'clamp(2.1rem, 5.6vw, 4rem)', marginBottom: '1.2rem' }}>
            Company Summer Party and Summer Social DJ <span>in NYC, NJ and CT</span>
          </h1>
          <p style={{ maxWidth: '640px', margin: '0 auto 2rem', fontSize: '1.1rem', color: 'color-mix(in srgb, var(--white) 94%, transparent)', lineHeight: 1.7 }}>
            Rooftop socials, company picnics and outdoor team days, with sound built for open air. From $2,800.
          </p>
          <a href="#booking" className="btn-gold">Check Your Summer Date</a>
          <p style={{ margin: '14px auto 0', fontSize: '0.92rem', color: muted }}>
            Or text <a href={textHref("Hi DJ DX, I'd like to check a date for a company summer party: ")} onClick={() => trackTextClick('summer_hero')} style={{ color: 'var(--gold)' }}>{TEXT_NUMBER_DISPLAY}</a> with your date and guest count
          </p>
          <p style={{ margin: '18px auto 0', fontSize: '0.8rem', color: 'color-mix(in srgb, var(--white) 75%, transparent)' }}>Saks Fifth Avenue summer event, Water Mill. Photo: Linsey Kromer</p>
        </div>
      </section>

      {/* ── INTRO ── */}
      <section className="about">
        <div className="section-inner">
          <div className="about-layout">
            <div>
              <div className="sec-header sr">
                <div className="sec-overline"><span className="sec-label">Nothing on the Agenda</span></div>
                <h2 className="sec-title">The Day the Whole Company <span>Is in One Place</span></h2>
              </div>
              <div className="about-body sr" data-sr-delay="0.1s">
                <p>Summer is when a company gets everyone in the same place with nothing on the agenda. The right music makes that easy: low enough to talk over at the start, and good enough that people stay after the food is gone.</p>
                <p>DJ DX plays summer socials, rooftop parties and company picnics for teams across New York City, New Jersey and Connecticut, with more than 25 years behind the decks.</p>
                <p>Every set is clean and family-friendly unless you ask for something different.</p>
              </div>
            </div>
            <div className="about-aside">
              {[
                { label: 'From $2,800', sub: 'Sound sized for the space, a wireless microphone, and a planning call before the day.' },
                { label: 'Built for outdoors', sub: 'Battery backup power for lawns and parks, and a weather plan agreed ahead of time.' },
                { label: 'Book by spring', sub: 'Summer Thursdays, Fridays and Saturdays go first. Most companies book between February and April.' },
              ].map(s => (
                <div className="stat-row sr" key={s.label}>
                  <div className="stat-meta">
                    <div className="stat-label" style={{ color: 'var(--gold)' }}>{s.label}</div>
                    <div className="stat-sub">{s.sub}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── RECENT SUMMER EVENTS (confirmed, from showcase.ts) ── */}
      <section className="corporate-booking" style={{ padding: '80px 24px' }}>
        <div className="section-inner">
          <div className="sec-overline" style={{ justifyContent: 'center' }}>
            <span className="sec-overline-line" /><span className="sec-label">Summer 2026</span><span className="sec-overline-line" />
          </div>
          <h2 className="sec-title" style={{ textAlign: 'center', marginBottom: '40px' }}>
            Outside, <span>This Past Summer</span>
          </h2>
          <div className="sm-proof">
            <Link to="/work/nautadutilh-620-loft-garden" className="sm-proof-card">
              <img src="/nautadutilh-violin-skyline-nyc.jpg" alt="Live violin over the DJ set on the 620 Loft & Garden rooftop, with the Manhattan skyline behind" width="1600" height="2133" loading="lazy" decoding="async" />
              <div className="sm-proof-body">
                <p className="sm-proof-when">June 2, 2026</p>
                <h3>NautaDutilh rooftop reception</h3>
                <p>175 guests on the 620 Loft &amp; Garden rooftop at Rockefeller Center. DJ DX with Julie Schatz on live violin, cocktail hour through the after-party.</p>
                <span className="sm-proof-link">Read the case study</span>
              </div>
            </Link>
            <Link to="/work/saks-fifth-avenue-water-mill" className="sm-proof-card">
              <img src="/saks-dj-dx-dancefloor-water-mill-hamptons.jpg" alt="Guests dancing under a sailcloth tent as DJ DX performs at a Saks Fifth Avenue estate event in Water Mill, New York" width="1400" height="2099" loading="lazy" decoding="async" />
              <div className="sm-proof-body">
                <p className="sm-proof-when">August 2026</p>
                <h3>Saks Fifth Avenue, Water Mill</h3>
                <p>A golden-hour set under a sailcloth tent on a private estate that turned into a dance floor after dark.</p>
                <span className="sm-proof-link">Read the case study</span>
                <small className="sm-proof-credit">Photo: Linsey Kromer</small>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* ── EVENT TYPES ── */}
      <section className="services">
        <div className="section-inner">
          <div className="sec-header center sr">
            <div className="sec-overline" style={{ justifyContent: 'center' }}>
              <span className="sec-overline-line" /><span className="sec-label">Summer Events</span><span className="sec-overline-line" />
            </div>
            <h2 className="sec-title">Summer Events <span>DJ DX Plays</span></h2>
          </div>
          <div className="services-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', marginTop: '48px' }}>
            {EVENT_TYPES.map(s => (
              <div key={s.title} className="service-cell sr">
                <div className="service-name">{s.title}</div>
                <p className="service-desc">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT RUNS ── */}
      <section style={{ padding: '80px 24px' }}>
        <div className="section-inner" style={{ maxWidth: '860px' }}>
          <div className="sec-header center sr">
            <h2 className="sec-title">How the <span>Event Runs</span></h2>
          </div>
          <ol className="sm-steps">
            {STEPS.map((s, i) => (
              <li key={s.title}>
                <span className="sm-step-n" aria-hidden="true">{i + 1}</span>
                <div><strong>{s.title}.</strong> {s.desc}</div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── OUTDOOR + VIOLIN ── */}
      <section style={{ padding: '72px 24px', background: 'color-mix(in srgb, var(--white) 2%, transparent)', borderTop: '1px solid var(--gold-dim)', borderBottom: '1px solid var(--gold-dim)' }}>
        <div className="section-inner sm-split" style={{ maxWidth: '1000px' }}>
          <div>
            <h2 className="sec-title" style={{ marginBottom: '20px' }}>Built for <span>Outdoor Events</span></h2>
            <ul className="lp-list">
              {OUTDOOR.map(o => <li key={o}>{o}</li>)}
            </ul>
          </div>
          <div>
            <h2 className="sec-title" style={{ marginBottom: '20px' }}>Add <span>Live Violin</span></h2>
            <p style={{ color: muted, lineHeight: 1.8 }}>
              For a reception or rooftop evening, add violinist Julie Schatz. The two perform together
              as <a href="https://soulshadesmusic.com" style={{ color: 'var(--gold)' }}>Soul Shades</a>, with live violin over the DJ set.
            </p>
          </div>
        </div>
      </section>

      {/* ── PACKAGES ── */}
      <section style={{ padding: '72px 24px' }} id="packages">
        <div className="section-inner" style={{ maxWidth: '1100px' }}>
          <h2 className="sec-title" style={{ textAlign: 'center', marginBottom: '12px' }}>
            Pricing for <span>Summer Events</span>
          </h2>
          <p style={{ textAlign: 'center', color: muted, maxWidth: '680px', margin: '0 auto 40px', fontSize: '1rem', lineHeight: 1.7 }}>
            Company summer events start at $2,800. The final number depends on the hours, the location and the sound the space needs.
            A 50% deposit holds the date, with the balance due 14 days before the event.
          </p>
          <div className="pkg-grid">
            {CORP_PACKAGES.map(t => (
              <div className="pkg" key={t.name}>
                <div className="pkg-name">{t.name}</div>
                <div className="pkg-price">From ${t.price.toLocaleString('en-US')}{t.name === 'Production' ? '+' : ''}</div>
                <div className="pkg-hours">{t.hours}</div>
                <p className="pkg-blurb">{t.blurb}</p>
                <ul className="pkg-list">{t.includes.map(i => <li key={i}>{i}</li>)}</ul>
                <a href="#booking" className="btn-gold pkg-cta">Check Your Date</a>
              </div>
            ))}
          </div>
          <p style={{ textAlign: 'center', color: muted, margin: '32px auto 0', fontSize: '0.98rem', lineHeight: 1.75 }}>
            Summer Thursdays, Fridays and Saturdays go first. Most companies book between February and April.
            Already booked? <Link to="/plan" style={{ color: 'var(--gold)' }}>Build your playlist</Link>.
          </p>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section style={{ padding: '80px 24px' }}>
        <div className="section-inner" style={{ maxWidth: '780px' }}>
          <div className="sec-header center sr">
            <h2 className="sec-title">Summer Party DJ <span>FAQ</span></h2>
          </div>
          <div style={{ marginTop: '40px', display: 'flex', flexDirection: 'column', gap: '22px' }}>
            {FAQ_ITEMS.map(({ q, a }) => (
              <div key={q} style={{ borderBottom: '1px solid var(--dim3)', paddingBottom: '22px' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--white)', marginBottom: '10px' }}>{q}</h3>
                <p style={{ fontSize: '0.95rem', color: muted, lineHeight: 1.75 }}>{a}</p>
              </div>
            ))}
          </div>
          <p style={{ textAlign: 'center', color: muted, margin: '36px auto 0', fontSize: '0.98rem', lineHeight: 1.75 }}>
            Planning for December too? See the <Link to="/holiday-party-dj-nyc-nj-ct" style={{ color: 'var(--gold)' }}>office holiday party DJ</Link> page,
            or <Link to="/corporate-event-dj-nyc-nj-ct" style={{ color: 'var(--gold)' }}>corporate events and conferences</Link> year-round.
          </p>
        </div>
      </section>

      <ProcurementNote />
      <ProofBlock />
      <AuthorBio />

      <section id="booking" className="booking" style={{ padding: '80px 24px' }}>
        <div className="section-inner">
          <div className="booking-layout">
            <div className="booking-left">
              <div className="sec-overline"><span className="sec-label">Summer Bookings</span></div>
              <h2 className="sec-title">Check Your <span>Summer Date</span></h2>
              <p style={{ color: muted, lineHeight: 1.8, marginTop: '16px' }}>
                Send your date, the location, your guest count and whether it is indoors or out.
                You will get a straight yes or no on availability and an itemized quote within 24 hours.
              </p>
            </div>
            <div className="booking-right">
              <BookingForm initial={{ eventType: 'Corporate Event / Holiday Party' }} />
            </div>
          </div>
        </div>
      </section>

      <QuoteCalculator formName="summer_party" defaultEvent="corporate" />
      <RelatedServices />
      <StickyMobileCTA formName="summer_sticky" label="Check Summer Dates" />
      <SiteFooter />
    </>
  );
}
