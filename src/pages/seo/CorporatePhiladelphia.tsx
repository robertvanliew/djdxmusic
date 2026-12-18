import { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import SiteNav from '../../components/SiteNav';
import SiteFooter from '../../components/SiteFooter';
import RelatedServices from '../../components/RelatedServices';
import BookingForm from '../../components/BookingForm';
import ProofBlock from '../../components/ProofBlock';
import AuthorBio from '../../components/AuthorBio';
import StickyMobileCTA from '../../components/StickyMobileCTA';
import CostScenarios from '../../components/CostScenarios';
import PhotoRecord from '../../components/PhotoRecord';
import QuoteCalculator from '../../components/QuoteCalculator';

/*
 * Philadelphia corporate + private event DJ page. Owner direction (Dec 2026):
 * corporate events and upscale private events only (Center City firms and
 * hotels, the Main Line), not weddings and not budget party work.
 * No GSC impressions for Philadelphia existed, so nothing competes.
 *
 * Facts rule: prices come from src/lib/pricing.ts / public/pricing.txt.
 * Venues are listed as places DJ DX is available for, never as past events.
 * Client names used here (Contentsquare, Saks Fifth Avenue, NautaDutilh) are
 * already published case studies. Reuses the ct-coast / ct-venues / ct-checks
 * layout from the Connecticut page.
 */

const TITLE = 'Philadelphia Corporate & Private Event DJ | From $2,800';
const DESC = 'Corporate event DJ for Philadelphia: holiday parties, galas and client events in Center City, plus private parties on the Main Line. From $2,800, travel quoted.';
const URL = 'https://djdxmusic.com/corporate-event-dj-philadelphia';

const FAQ_ITEMS = [
  {
    q: 'How much does a corporate event DJ cost in Philadelphia?',
    a: 'Corporate Essentials with DJ DX starts at $2,800 for up to five hours, with sound sized to the room, two wireless mics, MC announcements and a planning call. Corporate Signature, with uplighting, dance-floor lighting, a custom intro and a second sound zone, starts at $4,500. Travel from New York is quoted up front as its own line, so the full total is on the quote before anything is signed.',
  },
  {
    q: 'Do you travel to Philadelphia for events?',
    a: 'Yes. Philadelphia is about an hour and a half to two hours from Manhattan, so Center City, University City, the Navy Yard and the Main Line are regular travel, quoted as a line item. Bucks County and the Philadelphia suburbs in New Jersey are available too.',
  },
  {
    q: 'Can you provide a COI and W-9 for our venue and accounts payable?',
    a: 'Yes. A certificate of insurance naming your venue and a W-9 are available on request, and every booking has a written contract. Send the venue\u2019s vendor requirements with your inquiry.',
  },
  {
    q: 'What music do you play at corporate events?',
    a: 'Clean edits only, read to the room: classics every age knows during dinner and networking, then a dance floor built from Motown, 80s and 90s, R&B, Hip-Hop and current hits. Must-play and do-not-play lists are set on the planning call, and nothing plays that you would not want your CEO to hear.',
  },
  {
    q: 'Can you MC our awards, toasts and speeches?',
    a: 'Yes. MC announcements are included in every package: welcome, speeches, awards and the last call, run from a timeline set on the planning call. Two wireless mics are included with Corporate Essentials.',
  },
  {
    q: 'Do you DJ private parties on the Main Line?',
    a: 'Yes. Milestone birthdays, anniversaries and private parties at homes and clubs on the Main Line start at $2,800 for up to five hours with sound, wireless mics and MC announcements, with travel quoted. The DJ + live violin duo (Soul Shades) starts at $3,500 for an evening that needs something more.',
  },
  {
    q: 'Who actually shows up to our event?',
    a: 'DJ DX. You book DJ DX, you get DJ DX. There is no roster of associate DJs: the person on your planning call is the person behind the decks.',
  },
  {
    q: 'How far in advance should we book for a Philadelphia holiday party?',
    a: 'Book December dates by late summer or early fall. Thursdays and Fridays in the first three weeks of December go first. Other corporate events can usually be booked two to three months out.',
  },
];

const AREAS = [
  { town: 'Center City', note: 'Law firms, banks and hotel ballrooms around City Hall and Market Street.' },
  { town: 'Rittenhouse Square', note: 'Hotel ballrooms, private dining rooms and holiday parties off the square.' },
  { town: 'Old City', note: 'Historic event spaces and loft venues near the waterfront.' },
  { town: 'University City', note: 'Life science, health and university events west of the Schuylkill.' },
  { town: 'Navy Yard', note: 'Corporate campuses and company-wide gatherings.' },
  { town: 'The Main Line', note: 'Private clubs, estates and milestone parties at home.' },
  { town: 'Bucks County', note: 'Country estates and private parties around New Hope.' },
];

const VENUES = [
  { name: 'The Union League of Philadelphia', town: 'Center City' },
  { name: 'The Ritz-Carlton Philadelphia', town: 'Center City' },
  { name: 'Four Seasons Hotel Philadelphia', town: 'Comcast Center' },
  { name: 'Ballroom at the Ben', town: 'Center City' },
  { name: 'Loews Philadelphia Hotel', town: 'Center City' },
  { name: 'The Rittenhouse Hotel', town: 'Rittenhouse Square' },
  { name: 'Appleford Estate', town: 'Villanova' },
  { name: 'Elkins Estate', town: 'Elkins Park' },
];

const PLANNER_CHECKS = [
  ['Certificate of insurance', 'Most hotels and clubs want a COI naming the venue before load-in. DJ DX provides a COI and W-9 on request.'],
  ['In-house AV rules', 'Many hotels use an in-house AV company and may charge a fee to connect outside sound. Ask the venue early so it is in the budget.'],
  ['Loading dock and timing', 'Center City buildings set dock times and freight elevator windows. The setup plan is built around them.'],
  ['Run of show', 'Speeches, awards and the last dance go on one timeline, set on the planning call, so the MC and the venue are working from the same page.'],
];

export default function CorporatePhiladelphia() {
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
        <meta property="og:image" content="https://djdxmusic.com/corporate-dj-manhattan-office-party-nyc.jpg" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@djdxmusic" />
        <meta name="twitter:title" content={TITLE} />
        <meta name="twitter:description" content={DESC} />
        <meta name="twitter:image" content="https://djdxmusic.com/corporate-dj-manhattan-office-party-nyc.jpg" />
        <script type="application/ld+json">
          {`[
            {
              "@context": "https://schema.org",
              "@type": "Service",
              "name": "Philadelphia Corporate and Private Event DJ",
              "serviceType": "Corporate event DJ",
              "url": "${URL}",
              "description": "Corporate event DJ and MC for Philadelphia: holiday parties, galas and client events in Center City, University City and the Navy Yard, plus private parties on the Main Line and in Bucks County. Starting at $2,800 for up to five hours, with travel from New York City quoted up front.",
              "provider": { "@id": "https://djdxmusic.com/#service" },
              "areaServed": [
                {"@type": "City", "name": "Philadelphia"},
                {"@type": "Place", "name": "Main Line, Pennsylvania"},
                {"@type": "AdministrativeArea", "name": "Montgomery County, Pennsylvania"},
                {"@type": "AdministrativeArea", "name": "Delaware County, Pennsylvania"},
                {"@type": "AdministrativeArea", "name": "Bucks County, Pennsylvania"}
              ],
              "offers": [
                {
                  "@type": "Offer",
                  "name": "Corporate Essentials",
                  "priceSpecification": {"@type": "PriceSpecification", "minPrice": "2800", "priceCurrency": "USD"},
                  "description": "Up to five hours with sound sized to the room, two wireless mics, MC announcements and a planning call. Travel from NYC quoted as its own line."
                },
                {
                  "@type": "Offer",
                  "name": "Corporate Signature",
                  "priceSpecification": {"@type": "PriceSpecification", "minPrice": "4500", "priceCurrency": "USD"},
                  "description": "Adds uplighting and dance-floor lighting, a custom intro produced for the event and a second sound zone. Travel from NYC quoted as its own line."
                }
              ]
            },
            {
              "@context": "https://schema.org",
              "@type": "FAQPage",
              "mainEntity": [
                ${FAQ_ITEMS.map(({ q, a }) => `{
                  "@type": "Question",
                  "name": ${JSON.stringify(q)},
                  "acceptedAnswer": {"@type": "Answer", "text": ${JSON.stringify(a)}}
                }`).join(',\n                ')}
              ]
            },
            {
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "Home", "item": "https://djdxmusic.com/"},
                {"@type": "ListItem", "position": 2, "name": "Corporate Event DJ", "item": "https://djdxmusic.com/corporate-event-dj-nyc-nj-ct"},
                {"@type": "ListItem", "position": 3, "name": "Philadelphia", "item": "${URL}"}
              ]
            }
          ]`}
        </script>
      </Helmet>

      <SiteNav />

      {/* ── HERO ── */}
      <section className="epk-hero" style={{ minHeight: '62vh', display: 'flex', alignItems: 'center', position: 'relative', overflow: 'hidden' }}>
        <div className="epk-hero-bg" style={{ position: 'absolute', inset: 0 }}>
          <img src="/corporate-dj-manhattan-office-party-nyc.jpg" srcSet="/corporate-dj-manhattan-office-party-nyc-900.webp 900w, /corporate-dj-manhattan-office-party-nyc.webp 1920w" sizes="100vw" alt="DJ DX behind the decks at a corporate office party with city views" width="1920" height="1080" fetchPriority="high" loading="eager" decoding="async" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 30%' }} />
        </div>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(12,12,12,0.45) 0%, rgba(12,12,12,0.95) 100%)' }} />
        <div className="section-inner" style={{ position: 'relative', zIndex: 10, textAlign: 'center', paddingTop: '110px', paddingBottom: '48px' }}>
          <div className="sec-overline" style={{ justifyContent: 'center' }}>
            <span className="sec-label">Center City · Rittenhouse · The Main Line</span>
          </div>
          <h1 className="sec-title" style={{ fontSize: 'clamp(2.2rem, 5.6vw, 4.2rem)', marginBottom: '1.1rem', maxWidth: '900px', marginLeft: 'auto', marginRight: 'auto' }}>
            Philadelphia Corporate Event DJ <span>&amp; Private Parties</span>
          </h1>
          <p style={{ maxWidth: '680px', margin: '0 auto 1.8rem', fontSize: '1.08rem', color: 'color-mix(in srgb, var(--white) 75%, transparent)', lineHeight: 1.75 }}>
            The New York DJ and MC behind client events for Contentsquare, Saks Fifth Avenue and NautaDutilh, available for
            holiday parties, galas and private celebrations in Philadelphia. Events start at{' '}
            <strong style={{ color: 'var(--gold)' }}>$2,800</strong>, with travel on its own line so the full total is clear before you sign.
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <a href="#booking" className="btn-gold">Check My Date</a>
            <a href="#quote-calculator" className="btn-ghost">Estimate My Price</a>
          </div>
        </div>
      </section>

      {/* ── QUICK ANSWERS ── */}
      <section className="wc-quick" aria-label="Quick answers for Philadelphia events">
        <div className="section-inner wc-quick-grid">
          <article>
            <h2>What does it cost?</h2>
            <p>Corporate Essentials starts at <strong>$2,800</strong> for up to five hours with sound, two mics, MC and a planning call. Travel from NYC is quoted up front.</p>
          </article>
          <article>
            <h2>Paperwork?</h2>
            <p>A <strong>COI naming your venue and a W-9</strong> on request, and a written contract on every booking.</p>
          </article>
          <article>
            <h2>The music?</h2>
            <p><strong>Clean edits only</strong>, read to the room, with your do-not-play list set on the planning call.</p>
          </article>
        </div>
      </section>

      {/* ── THE CITY ── */}
      <section className="ct-coast-sec" aria-labelledby="phl-areas-title">
        <div className="section-inner" style={{ maxWidth: '1100px' }}>
          <div className="sec-overline"><span className="sec-label">Where the events are</span></div>
          <h2 id="phl-areas-title" className="sec-title">Philadelphia, <span>Area by Area</span></h2>
          <p className="ct-coast-intro">
            From a partners&apos; dinner in a Center City club to a company-wide party at the Navy Yard,
            the room and the guest list decide the sound plan.
          </p>
          <ol className="ct-coast">
            {AREAS.map((c, i) => (
              <li key={c.town}>
                <span className="ct-coast-num">{String(i + 1).padStart(2, '0')}</span>
                <h3>{c.town}</h3>
                <p>{c.note}</p>
              </li>
            ))}
          </ol>
          <p className="ct-coast-foot">
            Also available: Princeton and the New Jersey suburbs of Philadelphia, with travel quoted.
          </p>
        </div>
      </section>

      {/* ── PHOTO RECORD ── */}
      <section className="prec-sec" aria-label="A photo from a recent event">
        <div className="section-inner">
          <PhotoRecord
            src="/venues/glasshouse-dj-dx-contentsquare-cx-circle-hells-kitchen.jpg"
            webp="/venues/glasshouse-dj-dx-contentsquare-cx-circle-hells-kitchen.webp"
            eyebrow="From a recent corporate event"
            pageUrl={URL}
            note={"Photographed in Manhattan, at The Glasshouse on 12th Avenue, for Contentsquare's CX Circle NYC reception. A Philadelphia event gets the same preparation: a COI for the venue, a load-in plan and a run of show agreed in advance."}
          />
        </div>
      </section>

      <CostScenarios
        keys={['phlHoliday', 'phlGlow', 'phlSignature', 'phlPrivate', 'phlDuo']}
        title={<>What a Philadelphia Event <span>Actually Costs</span></>}
        intro="Starting prices from the published rate card. Travel from NYC, and labor for add-ons, is quoted as its own line."
      />

      {/* ── VENUES + PLANNER CHECKLIST ── */}
      <section className="ct-venues-sec">
        <div className="section-inner ct-venues-layout">
          <div>
            <div className="sec-overline"><span className="sec-label">Venues</span></div>
            <h2 className="sec-title">Available For <span>Philadelphia Venues</span></h2>
            <ul className="ct-venues">
              {VENUES.map(v => (
                <li key={v.name}><strong>{v.name}</strong><span>{v.town}</span></li>
              ))}
            </ul>
            <p className="ct-venues-note">Plus offices, private dining rooms, clubs and homes across the city and the Main Line.</p>
          </div>
          <div className="ct-checks">
            <h3>Planning at a hotel or club? Confirm these four things</h3>
            <ol>
              {PLANNER_CHECKS.map(([h, p]) => (
                <li key={h}><strong>{h}</strong><span>{p}</span></li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section style={{ padding: '80px 24px' }}>
        <div className="section-inner" style={{ maxWidth: '780px' }}>
          <h2 className="sec-title" style={{ textAlign: 'center', marginBottom: '40px' }}>Philadelphia Event DJ <span>FAQ</span></h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
            {FAQ_ITEMS.map(({ q, a }) => (
              <div key={q} style={{ borderBottom: '1px solid rgba(255,255,255,0.07)', paddingBottom: '22px' }}>
                <h3 style={{ fontSize: '1.02rem', fontWeight: 700, color: 'var(--white)', marginBottom: '8px' }}>{q}</h3>
                <p style={{ fontSize: '0.93rem', color: 'color-mix(in srgb, var(--white) 60%, transparent)', lineHeight: 1.75, margin: 0 }}>{a}</p>
              </div>
            ))}
          </div>
          <p style={{ marginTop: '28px', fontSize: '0.92rem', color: 'color-mix(in srgb, var(--white) 55%, transparent)', lineHeight: 1.7, textAlign: 'center' }}>
            See the full <Link to="/corporate-event-dj-nyc-nj-ct" style={{ color: 'var(--gold)' }}>corporate event DJ</Link> page with case studies,
            or the <Link to="/planners" style={{ color: 'var(--gold)' }}>planner resources</Link> with the stage plot and input list.
          </p>
        </div>
      </section>

      <ProofBlock />
      <AuthorBio />

      <section id="booking" className="booking" style={{ padding: '80px 24px' }}>
        <div className="section-inner">
          <div className="booking-layout">
            <div className="booking-left">
              <div className="sec-overline"><span className="sec-label">Book Your Philadelphia Event</span></div>
              <h2 className="sec-title">Check Your <span>Philadelphia Date</span></h2>
              <p style={{ color: 'color-mix(in srgb, var(--white) 55%, transparent)', lineHeight: 1.8, marginTop: '16px' }}>
                Send the date, venue and guest count. You get availability and an itemized quote within 24 hours, with travel on its own line.
              </p>
            </div>
            <div className="booking-right">
              <BookingForm />
            </div>
          </div>
        </div>
      </section>

      <QuoteCalculator formName="corporate_event_dj_philadelphia" defaultEvent="corporate" defaultRegion="tristate" />
      <RelatedServices />
      <StickyMobileCTA formName="corporate_event_dj_philadelphia_sticky" label="Check My Date" />
      <SiteFooter />
    </>
  );
}
