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
 * Jersey Shore wedding DJ page. Targets "jersey shore wedding dj" / "dj jersey
 * shore" (~170 searches/month, ~$15 CPC, Dec 2026), focused on Monmouth County
 * and the northern Ocean County shore, about 1 to 1.5 hours from Manhattan.
 * No existing page got Jersey Shore impressions in GSC, so nothing competes.
 *
 * Facts rule: prices come from src/lib/pricing.ts / public/pricing.txt.
 * Venues are listed as places DJ DX is available for, never as past events.
 * Do not add "we played X" until the owner confirms the event.
 * Reuses the ct-coast / ct-venues / ct-checks layout from the Connecticut page.
 */

const TITLE = 'Jersey Shore Wedding DJ: Rumson to Spring Lake, From $2,800';
const DESC = 'Wedding DJ for the Jersey Shore: Rumson, Red Bank, Long Branch, Asbury Park and Spring Lake. From $2,800 for 5 hours, travel quoted up front. Check your date.';
const URL = 'https://djdxmusic.com/wedding-dj-jersey-shore';

const FAQ_ITEMS = [
  {
    q: 'How much does a wedding DJ cost at the Jersey Shore?',
    a: 'DJ DX weddings at the Jersey Shore start at $2,800 for up to five hours, the same starting rate as New York City, with sound, wireless mics, MC announcements and a planning call included. Travel from NYC is quoted up front as its own line, so the full total is on the quote before you sign. DJ and live violin together start at $3,500. Uplighting adds from $650 and a photo booth from $1,100; at the shore, travel and labor for add-ons are quoted with the wedding.',
  },
  {
    q: 'Do you travel to the Jersey Shore for weddings?',
    a: 'Yes. Monmouth County is about an hour to an hour and a half from Manhattan, so Rumson, Red Bank, Long Branch, Asbury Park and Spring Lake are regular tri-state travel. Point Pleasant and Long Beach Island are further south and are available with travel quoted, as are Atlantic City and Cape May. Summer weekend traffic is built into the arrival time.',
  },
  {
    q: 'Can you do a beach ceremony and then the reception?',
    a: 'Yes. Ceremony sound with a mic for the officiant can be set up on the sand, a lawn or a deck. If the ceremony is in a separate spot from the reception, the second sound setup is quoted as an add-on. Many shore towns have their own rules for ceremonies on the beach, so check with the town or venue before you book the spot.',
  },
  {
    q: 'Who actually DJs our Jersey Shore wedding?',
    a: 'DJ DX. You book DJ DX, you get DJ DX. There is no roster of associate DJs: the person on your planning call is the person behind the decks at your wedding.',
  },
  {
    q: 'Can you DJ a tent wedding or a private home at the shore?',
    a: 'Yes. Tent and backyard receptions need power close to the DJ setup, usually a generator or a circuit the tent company plans for, and many neighborhoods set a music end time. Send the tent and venue details with your inquiry and the sound plan is built around them. A certificate of insurance is available on request.',
  },
  {
    q: 'Do you DJ shore house parties and wedding welcome parties?',
    a: 'Yes. Private parties start at $2,800 for up to five hours with sound, wireless mics and MC announcements, with travel quoted. That covers a summer shore house party, a welcome party the night before the wedding or an after-party.',
  },
  {
    q: 'What music do you play at Jersey Shore weddings?',
    a: 'R&B, Hip-Hop, Afrobeats and Old School are the specialty, blended with the classics every generation in the room knows. Must-play and do-not-play lists are built with you on the planning call, and the DJ + live violin duo (Soul Shades) is available starting at $3,500.',
  },
  {
    q: 'How far in advance should we book a Jersey Shore wedding DJ?',
    a: 'Nine to fourteen months out for summer and early fall Saturdays, which are the busiest dates at the shore. DJ DX books one wedding per day, so popular dates go first. Off-season and weekday dates can often be booked three to six months out.',
  },
];

const SHORE = [
  { town: 'Rumson & Sea Bright', note: 'Estate tents and clubs between the Navesink River and the ocean.' },
  { town: 'Red Bank', note: 'Riverfront receptions on the Navesink and in-town venues.' },
  { town: 'Long Branch', note: 'Pier Village hotels on the boardwalk, steps from the beach.' },
  { town: 'Asbury Park', note: 'Boardwalk hotels and venues with a music-town crowd.' },
  { town: 'Spring Lake & Sea Girt', note: 'Quiet beachfront weddings and Victorian-era hotels.' },
  { town: 'Point Pleasant & Brielle', note: 'Marinas and receptions on the Manasquan River.' },
  { town: 'Long Beach Island', note: 'Bay-side estates and summer weddings by the water.' },
];

const VENUES = [
  { name: 'Shadowbrook at Shrewsbury', town: 'Shrewsbury' },
  { name: 'Molly Pitcher Inn', town: 'Red Bank' },
  { name: 'Wave Resort', town: 'Long Branch' },
  { name: 'Ocean Place Resort', town: 'Long Branch' },
  { name: 'The Asbury Hotel', town: 'Asbury Park' },
  { name: 'Berkeley Oceanfront Hotel', town: 'Asbury Park' },
  { name: 'The Breakers on the Ocean', town: 'Spring Lake' },
  { name: 'Bonnet Island Estate', town: 'Manahawkin' },
];

const SHORE_CHECKS = [
  ['Beach rules for the ceremony', 'Many shore towns set their own rules for ceremonies and sound on the beach. Confirm with the town or venue before you lock in the spot.'],
  ['Wind off the water', 'An ocean breeze carries vows away. The officiant gets a mic, and speakers are placed so guests hear the words, not the wind.'],
  ['Power for tents and lawns', 'Tents and lawns need a generator or a power circuit near the DJ. Ask the tent company to plan for sound and lighting.'],
  ['Summer traffic and the end time', 'Summer weekend traffic sets the load-in plan, and many venues and neighborhoods set a music end time. Plan the last dance before it.'],
];

export default function WeddingDJJerseyShore() {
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
              "name": "Jersey Shore Wedding DJ",
              "serviceType": "Wedding DJ",
              "url": "${URL}",
              "description": "Wedding DJ for the Jersey Shore, focused on Monmouth County and the northern Ocean County shore: Rumson, Red Bank, Long Branch, Asbury Park, Spring Lake and Point Pleasant. Starting at $2,800 for up to five hours, with travel from New York City quoted up front.",
              "provider": { "@id": "https://djdxmusic.com/#service" },
              "areaServed": [
                {"@type": "AdministrativeArea", "name": "Monmouth County, New Jersey"},
                {"@type": "AdministrativeArea", "name": "Ocean County, New Jersey"},
                {"@type": "City", "name": "Rumson"},
                {"@type": "City", "name": "Red Bank"},
                {"@type": "City", "name": "Long Branch"},
                {"@type": "City", "name": "Asbury Park"},
                {"@type": "City", "name": "Spring Lake"},
                {"@type": "City", "name": "Point Pleasant"}
              ],
              "offers": {
                "@type": "Offer",
                "name": "Jersey Shore wedding DJ",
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
                {"@type": "ListItem", "position": 3, "name": "Jersey Shore Wedding DJ", "item": "${URL}"}
              ]
            }
          ]`}
        </script>
      </Helmet>

      <SiteNav />

      {/* ── HERO ── */}
      <section className="epk-hero" style={{ minHeight: '62vh', display: 'flex', alignItems: 'center', position: 'relative', overflow: 'hidden' }}>
        <div className="epk-hero-bg" style={{ position: 'absolute', inset: 0 }}>
          <img src="/epk-hero.jpg" srcSet="/epk-hero-900.webp 900w, /epk-hero.webp 1920w" sizes="100vw" alt="Jersey Shore wedding DJ DX at the decks and mic, lit in violet" width="1920" height="1080" fetchPriority="high" loading="eager" decoding="async" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 20%' }} />
        </div>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(12,12,12,0.35) 0%, rgba(12,12,12,0.95) 100%)' }} />
        <div className="section-inner" style={{ position: 'relative', zIndex: 10, textAlign: 'center', paddingTop: '110px', paddingBottom: '48px' }}>
          <div className="sec-overline" style={{ justifyContent: 'center' }}>
            <span className="sec-label">Rumson · Red Bank · Long Branch · Asbury Park · Spring Lake</span>
          </div>
          <h1 className="sec-title" style={{ fontSize: 'clamp(2.2rem, 5.6vw, 4.2rem)', marginBottom: '1.1rem', maxWidth: '900px', marginLeft: 'auto', marginRight: 'auto' }}>
            Jersey Shore Wedding DJ <span>from Rumson to LBI</span>
          </h1>
          <p style={{ maxWidth: '660px', margin: '0 auto 1.8rem', fontSize: '1.08rem', color: 'color-mix(in srgb, var(--white) 75%, transparent)', lineHeight: 1.75 }}>
            A New York DJ for weddings on the Jersey Shore, about an hour to an hour and a half from Manhattan. Weddings start at{' '}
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
      <section className="wc-quick" aria-label="Quick answers for Jersey Shore weddings">
        <div className="section-inner wc-quick-grid">
          <article>
            <h2>What does a shore wedding DJ cost?</h2>
            <p>DJ DX weddings at the shore start at <strong>$2,800</strong> for up to five hours, with sound, mics, MC and a planning call. Travel from NYC is quoted up front.</p>
          </article>
          <article>
            <h2>Beach ceremony?</h2>
            <p>Yes. <strong>Ceremony sound on the sand</strong> with a mic for the officiant, then the reception. A separate ceremony spot is quoted as a second setup.</p>
          </article>
          <article>
            <h2>Who shows up?</h2>
            <p><strong>DJ DX, personally.</strong> No associate DJs. The person on your planning call is the person at your wedding.</p>
          </article>
        </div>
      </section>

      {/* ── THE SHORE ── */}
      <section className="ct-coast-sec" aria-labelledby="shore-coast-title">
        <div className="section-inner" style={{ maxWidth: '1100px' }}>
          <div className="sec-overline"><span className="sec-label">North to south along the coast</span></div>
          <h2 id="shore-coast-title" className="sec-title">The Jersey Shore, <span>Town by Town</span></h2>
          <p className="ct-coast-intro">
            From the river towns behind Sandy Hook down to Long Beach Island, the shore changes every few miles.
            A boardwalk ballroom, a tent on a lawn and a ceremony on the sand each need a different sound plan.
          </p>
          <ol className="ct-coast">
            {SHORE.map((c, i) => (
              <li key={c.town}>
                <span className="ct-coast-num">{String(i + 1).padStart(2, '0')}</span>
                <h3>{c.town}</h3>
                <p>{c.note}</p>
              </li>
            ))}
          </ol>
          <p className="ct-coast-foot">
            Further south: Atlantic City and Cape May are available, with travel quoted.
          </p>
        </div>
      </section>

      {/* ── PHOTO RECORD ── */}
      <section className="prec-sec" aria-label="A photo from a recent event">
        <div className="section-inner">
          <PhotoRecord
            src="/saks-dj-dx-dancefloor-water-mill-hamptons.jpg"
            eyebrow="From a recent tented estate event"
            pageUrl={URL}
            note={"Photographed in Water Mill, on Long Island, not at the Shore. An open-sided tent on a lawn is a common setup for Monmouth County and Long Beach Island receptions, and the checks below (wind, power for the tent, the end time) apply to it."}
          />
        </div>
      </section>

      <CostScenarios
        keys={['shoreWedding', 'shoreViolin', 'shoreFull', 'shoreParty']}
        title={<>What a Jersey Shore Wedding <span>Actually Costs</span></>}
        intro="Starting prices from the published rate card. Travel from NYC, and labor for add-ons, is quoted as its own line."
      />

      {/* ── VENUES + SHORE CHECKLIST ── */}
      <section className="ct-venues-sec">
        <div className="section-inner ct-venues-layout">
          <div>
            <div className="sec-overline"><span className="sec-label">Venues</span></div>
            <h2 className="sec-title">Available For <span>Jersey Shore Venues</span></h2>
            <ul className="ct-venues">
              {VENUES.map(v => (
                <li key={v.name}><strong>{v.name}</strong><span>{v.town}</span></li>
              ))}
            </ul>
            <p className="ct-venues-note">Plus tents, beach clubs and private homes up and down the shore.</p>
          </div>
          <div className="ct-checks">
            <h3>Getting married near the water? Confirm these four things</h3>
            <ol>
              {SHORE_CHECKS.map(([h, p]) => (
                <li key={h}><strong>{h}</strong><span>{p}</span></li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section style={{ padding: '80px 24px' }}>
        <div className="section-inner" style={{ maxWidth: '780px' }}>
          <h2 className="sec-title" style={{ textAlign: 'center', marginBottom: '40px' }}>Jersey Shore Wedding DJ <span>FAQ</span></h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
            {FAQ_ITEMS.map(({ q, a }) => (
              <div key={q} style={{ borderBottom: '1px solid rgba(255,255,255,0.07)', paddingBottom: '22px' }}>
                <h3 style={{ fontSize: '1.02rem', fontWeight: 700, color: 'var(--white)', marginBottom: '8px' }}>{q}</h3>
                <p style={{ fontSize: '0.93rem', color: 'color-mix(in srgb, var(--white) 60%, transparent)', lineHeight: 1.75, margin: 0 }}>{a}</p>
              </div>
            ))}
          </div>
          <p style={{ marginTop: '28px', fontSize: '0.92rem', color: 'color-mix(in srgb, var(--white) 55%, transparent)', lineHeight: 1.7, textAlign: 'center' }}>
            Getting married closer to the city? See the <Link to="/wedding-dj-northern-nj" style={{ color: 'var(--gold)' }}>Northern NJ wedding DJ</Link> page,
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
              <div className="sec-overline"><span className="sec-label">Book Your Shore Wedding</span></div>
              <h2 className="sec-title">Check Your <span>Jersey Shore Date</span></h2>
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

      <QuoteCalculator formName="wedding_dj_jersey_shore" defaultRegion="tristate" />
      <RelatedServices />
      <StickyMobileCTA formName="wedding_dj_jersey_shore_sticky" label="Check My Date" />
      <SiteFooter />
    </>
  );
}
