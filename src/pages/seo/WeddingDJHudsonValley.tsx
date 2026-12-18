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
 * Hudson Valley wedding DJ page. Targets "hudson valley wedding dj" (~140
 * searches/month, Dec 2026), focused on the mid and upper Valley (Putnam,
 * Dutchess, Ulster, Columbia, Greene, Orange). Westchester has its own page and
 * no longer uses "Hudson Valley" wording, so the two do not compete.
 *
 * Facts rule: prices come from src/lib/pricing.ts / public/pricing.txt.
 * Venues are listed as places DJ DX is available for, never as past events.
 * Do not add "we played X" until the owner confirms the event.
 * Reuses the ct-coast / ct-venues / ct-checks layout from the Connecticut page.
 */

const TITLE = 'Hudson Valley Wedding DJ: Beacon to Hudson, From $2,800';
const DESC = 'Wedding DJ for the Hudson Valley: Beacon, New Paltz, Kingston, Rhinebeck and Hudson. From $2,800 for 5 hours, travel quoted up front. Check your date.';
const URL = 'https://djdxmusic.com/wedding-dj-hudson-valley-ny';

const FAQ_ITEMS = [
  {
    q: 'How much does a wedding DJ cost in the Hudson Valley?',
    a: 'DJ DX weddings in the Hudson Valley start at $2,800 for up to five hours, the same starting rate as New York City, with sound, wireless mics, MC announcements and a planning call included. Travel from NYC is quoted up front as its own line, so the full total is on the quote before you sign. DJ and live violin together start at $3,500. Uplighting adds from $650 and a photo booth from $1,100; in the Hudson Valley, travel and labor for add-ons are quoted with the wedding.',
  },
  {
    q: 'Do you travel to the Hudson Valley for weddings?',
    a: 'Yes. Cold Spring and Beacon are about an hour and a half from Manhattan, and Kingston, Rhinebeck and Hudson are about two to two and a half hours. Travel is quoted as its own line. For a late finish far upstate, an overnight stay may be part of the travel quote, and you see it before you sign.',
  },
  {
    q: 'Can you DJ a barn, orchard or farm wedding?',
    a: 'Yes. Barns, orchards and farms often have limited power, so the DJ setup needs a dedicated circuit or a generator, planned with the venue or tent company. If the ceremony is in a field or garden away from the reception, the second sound setup is quoted as an add-on.',
  },
  {
    q: 'Who actually DJs our Hudson Valley wedding?',
    a: 'DJ DX. You book DJ DX, you get DJ DX. There is no roster of associate DJs: the person on your planning call is the person behind the decks at your wedding.',
  },
  {
    q: 'Can you play the welcome party or after-party too?',
    a: 'Yes. Hudson Valley weddings are often weekend events. A welcome party or after-party starts at $2,800 for up to five hours with sound, wireless mics and MC announcements, and booked with the wedding, the travel is planned as one trip.',
  },
  {
    q: 'What music do you play at Hudson Valley weddings?',
    a: 'R&B, Hip-Hop, Afrobeats and Old School are the specialty, blended with the classics every generation in the room knows. Must-play and do-not-play lists are built with you on the planning call, and the DJ + live violin duo (Soul Shades) is available starting at $3,500.',
  },
  {
    q: 'Do Hudson Valley venues have a music end time?',
    a: 'Many do, especially estates, farms and inns near neighbors. Ask your venue for the end time and any sound limits, then the last dance and the send-off are planned before it, not cut off by it.',
  },
  {
    q: 'How far in advance should we book a Hudson Valley wedding DJ?',
    a: 'Twelve to eighteen months out for September and October Saturdays, the busiest months in the Valley, and nine to fourteen months for the rest of the season. DJ DX books one wedding per day, so popular dates go first.',
  },
];

const VALLEY = [
  { town: 'Cold Spring & Garrison', note: 'River views across from West Point, and estate lawns.' },
  { town: 'Beacon', note: 'Restored factory spaces and in-town receptions on the river.' },
  { town: 'New Paltz', note: 'Mountain resorts, orchards and farms under the Shawangunk Ridge.' },
  { town: 'Kingston & Saugerties', note: 'Riverfront brickyards and lighthouse views.' },
  { town: 'Rhinebeck & Red Hook', note: 'Historic inns, estates and farm weddings.' },
  { town: 'Hudson', note: 'Industrial halls and Columbia County farms.' },
  { town: 'The Catskills', note: 'Mountain lodges and weekend weddings.' },
];

const VENUES = [
  { name: 'The Garrison', town: 'Garrison' },
  { name: 'Glenmere Mansion', town: 'Chester' },
  { name: 'Mohonk Mountain House', town: 'New Paltz' },
  { name: 'Buttermilk Falls Inn', town: 'Milton' },
  { name: 'Hutton Brickyards', town: 'Kingston' },
  { name: 'Diamond Mills Hotel', town: 'Saugerties' },
  { name: 'Basilica Hudson', town: 'Hudson' },
  { name: "Scribner's Catskill Lodge", town: 'Hunter' },
];

const VALLEY_CHECKS = [
  ['Power at barns and tents', 'Barns, farms and tents often need a generator or a dedicated circuit for sound and lighting. Ask the venue or tent company early.'],
  ['End time and sound limits', 'Estates and inns near neighbors often set a music end time. Plan the last dance and the send-off before it.'],
  ['A rain plan for the ceremony', 'An orchard or field ceremony needs a covered backup. Sound moves with it, so pick the backup spot before the week of the wedding.'],
  ['Travel and timing', 'Upstate venues are two hours or more from the city. Load-in, and any overnight stay, are planned and quoted up front.'],
];

export default function WeddingDJHudsonValley() {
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
              "name": "Hudson Valley Wedding DJ",
              "serviceType": "Wedding DJ",
              "url": "${URL}",
              "description": "Wedding DJ for the Hudson Valley: Cold Spring, Beacon, New Paltz, Kingston, Saugerties, Rhinebeck, Hudson and the Catskills. Starting at $2,800 for up to five hours, with travel from New York City quoted up front.",
              "provider": { "@id": "https://djdxmusic.com/#service" },
              "areaServed": [
                {"@type": "Place", "name": "Hudson Valley, New York"},
                {"@type": "AdministrativeArea", "name": "Dutchess County, New York"},
                {"@type": "AdministrativeArea", "name": "Ulster County, New York"},
                {"@type": "AdministrativeArea", "name": "Putnam County, New York"},
                {"@type": "AdministrativeArea", "name": "Columbia County, New York"},
                {"@type": "City", "name": "Beacon"},
                {"@type": "City", "name": "New Paltz"},
                {"@type": "City", "name": "Kingston"},
                {"@type": "City", "name": "Rhinebeck"},
                {"@type": "City", "name": "Hudson"}
              ],
              "offers": {
                "@type": "Offer",
                "name": "Hudson Valley wedding DJ",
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
                {"@type": "ListItem", "position": 3, "name": "Hudson Valley Wedding DJ", "item": "${URL}"}
              ]
            }
          ]`}
        </script>
      </Helmet>

      <SiteNav />

      {/* ── HERO ── */}
      <section className="epk-hero" style={{ minHeight: '62vh', display: 'flex', alignItems: 'center', position: 'relative', overflow: 'hidden' }}>
        <div className="epk-hero-bg" style={{ position: 'absolute', inset: 0 }}>
          <img src="/epk-hero.jpg" srcSet="/epk-hero-900.webp 900w, /epk-hero.webp 1920w" sizes="100vw" alt="Hudson Valley wedding DJ DX at the decks and mic, lit in violet" width="1920" height="1080" fetchPriority="high" loading="eager" decoding="async" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 20%' }} />
        </div>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(12,12,12,0.35) 0%, rgba(12,12,12,0.95) 100%)' }} />
        <div className="section-inner" style={{ position: 'relative', zIndex: 10, textAlign: 'center', paddingTop: '110px', paddingBottom: '48px' }}>
          <div className="sec-overline" style={{ justifyContent: 'center' }}>
            <span className="sec-label">Beacon · New Paltz · Kingston · Rhinebeck</span>
          </div>
          <h1 className="sec-title" style={{ fontSize: 'clamp(2.2rem, 5.6vw, 4.2rem)', marginBottom: '1.1rem', maxWidth: '900px', marginLeft: 'auto', marginRight: 'auto' }}>
            Hudson Valley Wedding DJ <span>from Beacon to Hudson</span>
          </h1>
          <p style={{ maxWidth: '660px', margin: '0 auto 1.8rem', fontSize: '1.08rem', color: 'color-mix(in srgb, var(--white) 75%, transparent)', lineHeight: 1.75 }}>
            A New York DJ for barn, estate and river weddings up the Hudson. Weddings start at{' '}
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
      <section className="wc-quick" aria-label="Quick answers for Hudson Valley weddings">
        <div className="section-inner wc-quick-grid">
          <article>
            <h2>What does it cost?</h2>
            <p>DJ DX weddings in the Valley start at <strong>$2,800</strong> for up to five hours, with sound, mics, MC and a planning call. Travel from NYC is quoted up front.</p>
          </article>
          <article>
            <h2>Barn or farm?</h2>
            <p>Yes. <strong>Power is planned with the venue</strong>, and a ceremony in a separate field or garden is quoted as a second setup.</p>
          </article>
          <article>
            <h2>Who shows up?</h2>
            <p><strong>DJ DX, personally.</strong> No associate DJs. The person on your planning call is the person at your wedding.</p>
          </article>
        </div>
      </section>

      {/* ── THE VALLEY ── */}
      <section className="ct-coast-sec" aria-labelledby="hv-valley-title">
        <div className="section-inner" style={{ maxWidth: '1100px' }}>
          <div className="sec-overline"><span className="sec-label">South to north up the river</span></div>
          <h2 id="hv-valley-title" className="sec-title">The Hudson Valley, <span>Town by Town</span></h2>
          <p className="ct-coast-intro">
            From the river towns across from West Point up to Hudson and the Catskills, the Valley is barns, estates and old factories.
            Each one needs a different sound plan.
          </p>
          <ol className="ct-coast">
            {VALLEY.map((c, i) => (
              <li key={c.town}>
                <span className="ct-coast-num">{String(i + 1).padStart(2, '0')}</span>
                <h3>{c.town}</h3>
                <p>{c.note}</p>
              </li>
            ))}
          </ol>
          <p className="ct-coast-foot">
            Closer to the city? See the <Link to="/wedding-dj-westchester-ny" style={{ color: 'var(--gold)' }}>Westchester wedding DJ</Link> page.
          </p>
        </div>
      </section>

      {/* ── PHOTO RECORD ── */}
      <section className="prec-sec" aria-label="A photo from a recent event">
        <div className="section-inner">
          <PhotoRecord
            src="/nautadutilh-soul-shades-violin-nyc.jpg"
            eyebrow="Live violin, outdoors"
            pageUrl={URL}
            note={"Photographed on a Manhattan rooftop garden, not in the Hudson Valley. Live violin beside the DJ booth outdoors is how a Soul Shades ceremony or cocktail hour works on a lawn or terrace upstate."}
          />
        </div>
      </section>

      <CostScenarios
        keys={['hvWedding', 'hvViolin', 'hvFull', 'hvWeekend']}
        title={<>What a Hudson Valley Wedding <span>Actually Costs</span></>}
        intro="Starting prices from the published rate card. Travel from NYC, and labor for add-ons, is quoted as its own line."
      />

      {/* ── VENUES + VALLEY CHECKLIST ── */}
      <section className="ct-venues-sec">
        <div className="section-inner ct-venues-layout">
          <div>
            <div className="sec-overline"><span className="sec-label">Venues</span></div>
            <h2 className="sec-title">Available For <span>Hudson Valley Venues</span></h2>
            <ul className="ct-venues">
              {VENUES.map(v => (
                <li key={v.name}><strong>{v.name}</strong><span>{v.town}</span></li>
              ))}
            </ul>
            <p className="ct-venues-note">Plus barns, farms, tents and private estates up and down the Valley.</p>
          </div>
          <div className="ct-checks">
            <h3>Booking a barn, farm or estate? Confirm these four things</h3>
            <ol>
              {VALLEY_CHECKS.map(([h, p]) => (
                <li key={h}><strong>{h}</strong><span>{p}</span></li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section style={{ padding: '80px 24px' }}>
        <div className="section-inner" style={{ maxWidth: '780px' }}>
          <h2 className="sec-title" style={{ textAlign: 'center', marginBottom: '40px' }}>Hudson Valley Wedding DJ <span>FAQ</span></h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
            {FAQ_ITEMS.map(({ q, a }) => (
              <div key={q} style={{ borderBottom: '1px solid rgba(255,255,255,0.07)', paddingBottom: '22px' }}>
                <h3 style={{ fontSize: '1.02rem', fontWeight: 700, color: 'var(--white)', marginBottom: '8px' }}>{q}</h3>
                <p style={{ fontSize: '0.93rem', color: 'color-mix(in srgb, var(--white) 60%, transparent)', lineHeight: 1.75, margin: 0 }}>{a}</p>
              </div>
            ))}
          </div>
          <p style={{ marginTop: '28px', fontSize: '0.92rem', color: 'color-mix(in srgb, var(--white) 55%, transparent)', lineHeight: 1.7, textAlign: 'center' }}>
            Planning a Sweet 16 upstate? See the <Link to="/sweet-16-dj-hudson-valley-ny" style={{ color: 'var(--gold)' }}>Hudson Valley Sweet 16 DJ</Link> page,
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
              <div className="sec-overline"><span className="sec-label">Book Your Hudson Valley Wedding</span></div>
              <h2 className="sec-title">Check Your <span>Hudson Valley Date</span></h2>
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

      <QuoteCalculator formName="wedding_dj_hudson_valley" defaultRegion="tristate" />
      <RelatedServices />
      <StickyMobileCTA formName="wedding_dj_hudson_valley_sticky" label="Check My Date" />
      <SiteFooter />
    </>
  );
}
