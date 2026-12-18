import { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import SiteNav from '../../components/SiteNav';
import SiteFooter from '../../components/SiteFooter';
import RelatedServices from '../../components/RelatedServices';
import BookingForm from '../../components/BookingForm';
import ProofBlock from '../../components/ProofBlock';
import AuthorBio from '../../components/AuthorBio';
import SongFinderPromo from '../../components/SongFinderPromo';
import StickyMobileCTA from '../../components/StickyMobileCTA';
import CostScenarios from '../../components/CostScenarios';
import PhotoRecord from '../../components/PhotoRecord';
import QuoteCalculator from '../../components/QuoteCalculator';

/*
 * Connecticut wedding DJ page (replaces /wedding-dj-stamford-ct, which now
 * 301s here). Targets the statewide terms ("wedding dj connecticut", "ct
 * wedding dj", ~860 searches/month, Dec 2026) with Fairfield County as the
 * focus, since single-town terms have almost no volume.
 *
 * Facts rule: prices come from src/lib/pricing.ts / public/pricing.txt.
 * Venues are listed as places DJ DX is available for, never as past events.
 * Do not add "we played X" until the owner confirms the event.
 */

const TITLE = 'Connecticut Wedding DJ: Greenwich to Westport, From $2,800';
const DESC = 'Wedding DJ for Connecticut\u2019s Gold Coast: Greenwich, Darien, New Canaan, Westport and Stamford. From $2,800 for 5 hours, travel quoted up front. Check your date.';
const URL = 'https://djdxmusic.com/wedding-dj-connecticut';

const FAQ_ITEMS = [
  {
    q: 'How much does a wedding DJ cost in Connecticut?',
    a: 'DJ DX weddings in Connecticut start at $2,800 for up to five hours, the same starting rate as New York City, with sound, wireless mics, MC announcements and a planning call included. Travel from NYC is quoted up front as its own line, so the full total is on the quote before you sign. DJ and live violin together start at $3,500. Uplighting adds from $650 and a photo booth from $1,100; in Connecticut, travel and labor for add-ons are quoted with the wedding.',
  },
  {
    q: 'Do you travel to Connecticut for weddings?',
    a: 'Yes. Fairfield County is 45 minutes to an hour from Manhattan depending on traffic, so Greenwich, Stamford, Darien, New Canaan, Norwalk, Westport and Fairfield are regular tri-state travel, not a destination trip. Weddings further out, such as New Haven, the shoreline or the Litchfield Hills, are available with travel quoted.',
  },
  {
    q: 'Can you DJ at a Greenwich or Darien private club?',
    a: 'Yes. Private clubs usually ask vendors for a certificate of insurance naming the club, and they often set load-in windows, sound levels and a music end time. DJ DX provides a COI and W-9 on request. Send your club\u2019s vendor rules with your inquiry and the setup plan is built around them.',
  },
  {
    q: 'Who actually DJs our Connecticut wedding?',
    a: 'DJ DX. You book DJ DX, you get DJ DX. There is no roster of associate DJs: the person on your planning call is the person behind the decks at your wedding.',
  },
  {
    q: 'Can you cover the ceremony and the reception?',
    a: 'Yes. Ceremony sound with an officiant mic, cocktail hour and the reception can all be covered under one booking. If the ceremony is in a separate space, such as a lawn or a beach, a second sound setup is quoted as an add-on.',
  },
  {
    q: 'What music do you play at Connecticut weddings?',
    a: 'R&B, Hip-Hop, Afrobeats and Old School are the specialty, blended with the classics every generation in the room knows. Must-play and do-not-play lists are built with you on the planning call, and the DJ + live violin duo (Soul Shades) is available starting at $3,500.',
  },
  {
    q: 'Do you DJ corporate events in Stamford and Greenwich?',
    a: 'Yes. Corporate Essentials starts at $2,800 for up to five hours with sound sized to the room, two wireless mics, MC and a planning call, with a COI and W-9 on request. Travel to Connecticut is quoted up front.',
  },
  {
    q: 'How far in advance should we book a Connecticut wedding DJ?',
    a: 'Nine to fourteen months out for peak-season Saturdays from May through October. DJ DX books one wedding per day, so popular dates go first. Off-season and weekday dates can often be booked three to six months out.',
  },
];

const COAST = [
  { town: 'Greenwich', note: 'Harbor hotels, yacht and country clubs, private estates. Closest to the city.' },
  { town: 'Stamford', note: 'Downtown lofts and hotel ballrooms, and the county\u2019s corporate hub.' },
  { town: 'Darien', note: 'Shoreline clubs and backyard tent weddings.' },
  { town: 'New Canaan', note: 'Estates and historic houses, including Waveny House.' },
  { town: 'Norwalk & Rowayton', note: 'Lockwood-Mathews Mansion and receptions on the water.' },
  { town: 'Westport', note: 'Beach, river and The Inn at Longshore.' },
  { town: 'Fairfield & Southport', note: 'Shoreline country clubs and in-town receptions.' },
];

const VENUES = [
  { name: 'Riverside Yacht Club', town: 'Greenwich' },
  { name: 'Belle Haven Club', town: 'Greenwich' },
  { name: 'Greenwich Country Club', town: 'Greenwich' },
  { name: 'Delamar Greenwich Harbor', town: 'Greenwich' },
  { name: 'The Loading Dock', town: 'Stamford' },
  { name: 'Waveny House', town: 'New Canaan' },
  { name: 'Lockwood-Mathews Mansion', town: 'Norwalk' },
  { name: 'The Inn at Longshore', town: 'Westport' },
];

const CLUB_CHECKS = [
  ['Certificate of insurance', 'Most clubs want a COI naming the club before load-in. DJ DX provides a COI and W-9 on request.'],
  ['Load-in window and route', 'Service entrances and elevator times are set by the club. The setup plan works around them.'],
  ['Sound levels and end time', 'Many clubs and residential estates set a music end time. Plan the last dance before it, not after.'],
  ['Ceremony power outdoors', 'Lawn and beach ceremonies need a power source close by, or battery sound. Ask the venue early.'],
];

export default function WeddingDJConnecticut() {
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
        <meta property="og:image" content="https://djdxmusic.com/epk-hero.jpg" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@djdxmusic" />
        <meta name="twitter:title" content={TITLE} />
        <meta name="twitter:description" content={DESC} />
        <meta name="twitter:image" content="https://djdxmusic.com/epk-hero.jpg" />
        <script type="application/ld+json">
          {`[
            {
              "@context": "https://schema.org",
              "@type": "Service",
              "name": "Connecticut Wedding DJ",
              "serviceType": "Wedding DJ",
              "url": "${URL}",
              "description": "Wedding DJ for Connecticut, focused on Fairfield County: Greenwich, Stamford, Darien, New Canaan, Norwalk, Westport and Fairfield. Starting at $2,800 for up to five hours, with travel from New York City quoted up front.",
              "provider": { "@id": "https://djdxmusic.com/#service" },
              "areaServed": [
                {"@type": "State", "name": "Connecticut"},
                {"@type": "AdministrativeArea", "name": "Fairfield County, Connecticut"},
                {"@type": "City", "name": "Greenwich"},
                {"@type": "City", "name": "Stamford"},
                {"@type": "City", "name": "Darien"},
                {"@type": "City", "name": "New Canaan"},
                {"@type": "City", "name": "Norwalk"},
                {"@type": "City", "name": "Westport"},
                {"@type": "City", "name": "Fairfield"}
              ],
              "offers": {
                "@type": "Offer",
                "name": "Connecticut wedding DJ",
                "priceSpecification": {"@type": "PriceSpecification", "minPrice": "2800", "priceCurrency": "USD"},
                "description": "Up to five hours with sound, wireless mics, MC announcements and a planning call. Travel from NYC quoted as its own line."
              }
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
                {"@type": "ListItem", "position": 2, "name": "Wedding DJ NYC & NJ", "item": "https://djdxmusic.com/wedding-dj-nyc-nj"},
                {"@type": "ListItem", "position": 3, "name": "Connecticut Wedding DJ", "item": "${URL}"}
              ]
            }
          ]`}
        </script>
      </Helmet>

      <SiteNav />

      {/* ── HERO ── */}
      <section className="epk-hero" style={{ minHeight: '62vh', display: 'flex', alignItems: 'center', position: 'relative', overflow: 'hidden' }}>
        <div className="epk-hero-bg" style={{ position: 'absolute', inset: 0 }}>
          <img src="/epk-hero.jpg" srcSet="/epk-hero-900.webp 900w, /epk-hero.webp 1920w" sizes="100vw" alt="Connecticut wedding DJ DX at the decks and mic, lit in violet" width="1920" height="1080" fetchPriority="high" loading="eager" decoding="async" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 20%' }} />
        </div>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(12,12,12,0.35) 0%, rgba(12,12,12,0.95) 100%)' }} />
        <div className="section-inner" style={{ position: 'relative', zIndex: 10, textAlign: 'center', paddingTop: '110px', paddingBottom: '48px' }}>
          <div className="sec-overline" style={{ justifyContent: 'center' }}>
            <span className="sec-label">Greenwich · Stamford · Darien · New Canaan · Westport</span>
          </div>
          <h1 className="sec-title" style={{ fontSize: 'clamp(2.2rem, 5.6vw, 4.2rem)', marginBottom: '1.1rem', maxWidth: '900px', marginLeft: 'auto', marginRight: 'auto' }}>
            Connecticut Wedding DJ <span>for the Gold Coast</span>
          </h1>
          <p style={{ maxWidth: '660px', margin: '0 auto 1.8rem', fontSize: '1.08rem', color: 'color-mix(in srgb, var(--white) 75%, transparent)', lineHeight: 1.75 }}>
            A New York DJ for Fairfield County weddings, 45 minutes to an hour from Manhattan. Weddings start at{' '}
            <strong style={{ color: 'var(--gold)' }}>$2,800</strong> for up to five hours, the same as the city, with travel on its own line
            so you see the full total before you sign.
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <a href="#booking" className="btn-gold">Check My Date</a>
            <a href="#quote-calculator" className="btn-ghost">Estimate My Price</a>
          </div>
        </div>
      </section>

      {/* ── QUICK ANSWERS ── */}
      <section className="wc-quick" aria-label="Quick answers for Connecticut weddings">
        <div className="section-inner wc-quick-grid">
          <article>
            <h2>What does a CT wedding DJ cost?</h2>
            <p>DJ DX weddings in Connecticut start at <strong>$2,800</strong> for up to five hours, with sound, mics, MC and a planning call. Travel from NYC is quoted up front.</p>
          </article>
          <article>
            <h2>Private clubs?</h2>
            <p>Yes. A <strong>COI and W-9</strong> are available on request, and setup is planned around your club&apos;s load-in window and end time.</p>
          </article>
          <article>
            <h2>Who shows up?</h2>
            <p><strong>DJ DX, personally.</strong> No associate DJs. The person on your planning call is the person at your wedding.</p>
          </article>
        </div>
      </section>

      {/* ── THE COAST ── */}
      <section className="ct-coast-sec" aria-labelledby="ct-coast-title">
        <div className="section-inner" style={{ maxWidth: '1100px' }}>
          <div className="sec-overline"><span className="sec-label">West to east along the shore</span></div>
          <h2 id="ct-coast-title" className="sec-title">Fairfield County, <span>Town by Town</span></h2>
          <p className="ct-coast-intro">
            Fairfield County runs about thirty miles along the shore, from the New York line to Fairfield.
            Each town has its own kind of room, and the room decides the sound plan.
          </p>
          <ol className="ct-coast">
            {COAST.map((c, i) => (
              <li key={c.town}>
                <span className="ct-coast-num">{String(i + 1).padStart(2, '0')}</span>
                <h3>{c.town}</h3>
                <p>{c.note}</p>
              </li>
            ))}
          </ol>
          <p className="ct-coast-foot">
            Beyond Fairfield County: New Haven, the shoreline and the Litchfield Hills are available, with travel quoted.
          </p>
        </div>
      </section>

      {/* ── PHOTO RECORD ── */}
      <section className="prec-sec" aria-label="A photo from a recent event">
        <div className="section-inner">
          <PhotoRecord
            src="/saks-golden-hour-tent-water-mill-hamptons.jpg"
            eyebrow="From a recent tented estate event"
            pageUrl={URL}
            note={"Photographed in Water Mill, on Long Island, not in Connecticut. A tented evening on an estate lawn is a common setup for Fairfield County receptions, and it needs the same planning: power for the tent, a rain plan and a confirmed end time."}
          />
        </div>
      </section>

      <CostScenarios
        keys={['ctWedding', 'ctViolin', 'ctFull', 'ctCorporate']}
        title={<>What a Connecticut Wedding <span>Actually Costs</span></>}
        intro="Starting prices from the published rate card. Travel from NYC, and labor for add-ons, is quoted as its own line."
      />

      {/* ── VENUES + CLUB CHECKLIST ── */}
      <section className="ct-venues-sec">
        <div className="section-inner ct-venues-layout">
          <div>
            <div className="sec-overline"><span className="sec-label">Venues</span></div>
            <h2 className="sec-title">Available For <span>Fairfield County Venues</span></h2>
            <ul className="ct-venues">
              {VENUES.map(v => (
                <li key={v.name}><strong>{v.name}</strong><span>{v.town}</span></li>
              ))}
            </ul>
            <p className="ct-venues-note">Plus private estates, tents and backyard weddings across the county.</p>
          </div>
          <div className="ct-checks">
            <h3>Booking a club or estate? Confirm these four things</h3>
            <ol>
              {CLUB_CHECKS.map(([h, p]) => (
                <li key={h}><strong>{h}</strong><span>{p}</span></li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section style={{ padding: '80px 24px' }}>
        <div className="section-inner" style={{ maxWidth: '780px' }}>
          <h2 className="sec-title" style={{ textAlign: 'center', marginBottom: '40px' }}>Connecticut Wedding DJ <span>FAQ</span></h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
            {FAQ_ITEMS.map(({ q, a }) => (
              <div key={q} style={{ borderBottom: '1px solid rgba(255,255,255,0.07)', paddingBottom: '22px' }}>
                <h3 style={{ fontSize: '1.02rem', fontWeight: 700, color: 'var(--white)', marginBottom: '8px' }}>{q}</h3>
                <p style={{ fontSize: '0.93rem', color: 'color-mix(in srgb, var(--white) 60%, transparent)', lineHeight: 1.75, margin: 0 }}>{a}</p>
              </div>
            ))}
          </div>
          <p style={{ marginTop: '28px', fontSize: '0.92rem', color: 'color-mix(in srgb, var(--white) 55%, transparent)', lineHeight: 1.7, textAlign: 'center' }}>
            Planning a corporate event instead? See the <Link to="/corporate-event-dj-nyc-nj-ct" style={{ color: 'var(--gold)' }}>corporate event DJ</Link> page,
            or the full <Link to="/wedding-dj-cost-nyc" style={{ color: 'var(--gold)' }}>wedding DJ cost guide</Link>.
          </p>
        </div>
      </section>

      <ProofBlock />
      <SongFinderPromo />
      <AuthorBio />

      <section id="booking" className="booking" style={{ padding: '80px 24px' }}>
        <div className="section-inner">
          <div className="booking-layout">
            <div className="booking-left">
              <div className="sec-overline"><span className="sec-label">Book Your Connecticut Wedding</span></div>
              <h2 className="sec-title">Check Your <span>Connecticut Date</span></h2>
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

      <QuoteCalculator formName="wedding_dj_connecticut" defaultRegion="tristate" />
      <RelatedServices />
      <StickyMobileCTA formName="wedding_dj_connecticut_sticky" label="Check My Date" />
      <SiteFooter />
    </>
  );
}
