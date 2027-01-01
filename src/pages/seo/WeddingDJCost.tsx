import { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import SiteNav from '../../components/SiteNav';
import SiteFooter from '../../components/SiteFooter';
import RelatedServices from '../../components/RelatedServices';
import StickyMobileCTA from '../../components/StickyMobileCTA';
import QuoteCalculator from '../../components/QuoteCalculator';
import BookingForm from '../../components/BookingForm';

import ProofBlock from '../../components/ProofBlock';
import AuthorBio from '../../components/AuthorBio';
import BookingPrompt from '../../components/BookingPrompt';
import CostScenarios from '../../components/CostScenarios';
// Outside figures only from pages that state them; checked January 1, 2027.
const AVERAGES: { where: string; cost: string; source: string; href?: string }[] = [
  { where: 'United States, WeddingWire', cost: '$1,000 average; most couples pay $780 to $1,495', source: 'WeddingWire cost guide, from couples’ reviews', href: 'https://www.weddingwire.com/cost/wedding-dj' },
  { where: 'United States, The Knot', cost: '$1,800 average', source: 'The Knot Real Weddings Study', href: 'https://www.theknot.com/content/average-cost-wedding-band-dj' },
  { where: 'Manhattan', cost: 'Around $2,252', source: 'Zola Wedding Cost Index', href: 'https://www.zola.com/expert-advice/wedding-dj-cost-and-budget-guide-average-prices' },
  { where: 'NYC and New Jersey, established DJs', cost: '$2,000 to $4,000', source: 'Typical quotes for a full reception, as seen by DJ DX' },
  { where: 'DJ DX', cost: 'From $2,800', source: 'Published starting rate, up to five hours with sound, wireless mics and MC' },
];

const FAQ_ITEMS = [
  {
    q: 'How much does a wedding DJ cost in NYC?',
    a: 'Established NYC wedding DJs typically quote $2,000 to $4,000 for a full reception. The Knot\'s national average is $1,800, and NYC runs higher because of venue access rules, insurance minimums, and travel. Budget DJs advertise under $1,000 but usually cut corners on equipment, backup gear, or experience. DJ DX weddings start at $2,800 for up to five hours, with sound, wireless mics, and MC announcements included.',
  },
  {
    q: 'What affects the price of a wedding DJ?',
    a: 'Five things move the number most: total performance hours (ceremony + cocktail hour + reception costs more than reception only), the date (peak Saturdays in May–October price higher than weekdays or winter), guest count and room size (bigger rooms need more sound), travel outside NYC, and add-ons like uplighting, a second sound system for the ceremony, or live musicians.',
  },
  {
    q: 'What is included in a wedding DJ package?',
    a: 'With DJ DX: professional DJ performance, full sound system sized to your room, wireless microphones for toasts and officiant, MC announcements (introductions, first dance, cake cutting), a planning consultation to build your must-play and do-not-play lists, and backup equipment on site. There is no separate charge for the planning call or the mic.',
  },
  {
    q: 'How do we know the DJ played our songs?',
    a: 'You get a Set Receipt. After the event DJ DX sends a list of the songs played, in order, checked against your must-play and do-not-play lists, so you can see for yourself that the lists were followed.',
  },
  {
    q: 'Do you send an associate or trainee DJ?',
    a: 'No. You book DJ DX, you get DJ DX. Many NYC wedding entertainment companies quote you a price and then assign an associate or trainee DJ you have never spoken to. That does not happen here — the person you talk to on the planning call is the person behind the decks at your wedding.',
  },
  {
    q: 'Is a DJ cheaper than a live band for a NYC wedding?',
    a: 'Significantly. A professional wedding band in NYC runs $8,000–$20,000+. A top-tier DJ is $2,000–$5,000 and can cover every genre and era your guest list spans. If you want live music without band pricing, DJ DX offers a live violin + DJ duo (Soul Shades) starting at $3,500 — live performance layered over a full DJ set.',
  },
  {
    q: 'Do you charge for travel?',
    a: 'Travel within New York City is included in the quoted total. For weddings in New Jersey, Long Island, Westchester, and Connecticut, travel is quoted up front as its own line, so the full total is on the quote before you sign.',
  },
  {
    q: 'How much should a wedding DJ charge for 4 hours?',
    a: 'At DJ DX, the $2,800 wedding starting rate covers up to five hours of performance, so a four-hour reception starts at the same $2,800 rather than being billed by the hour. Setup and breakdown happen outside those hours and are not charged as extra time. If you only need a shorter ceremony or cocktail hour set, ask for a quote, since that changes what equipment and staffing the day needs.',
  },
  {
    q: 'What is the average wedding DJ cost in NJ?',
    a: 'Our event DJ pricing report puts typical wedding DJ quotes across NYC, New Jersey, and Connecticut at $2,000 to $4,000. DJ DX weddings in New Jersey start at $2,800, the same starting rate as New York City, with travel quoted up front as its own line item instead of built into a higher base price.',
  },
  {
    q: 'How much does a wedding DJ cost on Long Island?',
    a: 'DJ DX weddings on Long Island start at $2,800, with travel quoted up front as its own line. Hamptons and East End weddings start at $3,000 because of the longer travel and setup day. The final number depends on hours, date, and add-ons, and you can see a starting estimate in about 30 seconds with the price calculator.',
  },
  {
    q: 'Can we add a photo booth or uplighting to our wedding DJ package?',
    a: 'Yes. With a DJ DX wedding in NYC, uplighting (12 wireless uplights in your colors) is $650 and a photo booth with an attendant, prints, props and a backdrop is $1,100, with delivery, setup and breakdown included. A wedding with both starts at $4,550. Outside NYC, travel and labor for add-ons are quoted with the wedding.',
  },
  {
    q: 'Are there hidden fees?',
    a: 'No. Your quote is itemized and includes setup, breakdown, equipment, and travel for the NYC area. If the party is going too hard to stop, overtime is available and the rate is agreed before the wedding, not invented at 11pm.',
  },
  {
    q: 'How far in advance should we book a wedding DJ in NYC?',
    a: 'Nine to fourteen months out for peak-season Saturdays (May–October). Popular dates go first, and DJ DX books one wedding per day — there is no roster of backup DJs to absorb double bookings. Off-season and weekday dates can often be booked three to six months out.',
  },
  {
    q: 'Can you cover both the ceremony and the reception?',
    a: 'Yes. Ceremony sound (processional music, officiant mic), cocktail hour, reception, and after-party can all be covered under one package. If the ceremony is in a separate space, a second sound setup is quoted as an add-on.',
  },
  {
    q: 'How do we get an exact quote?',
    a: 'Send the date, venue, guest count, and hours through the booking form on this page or email bookings@djdxmusic.com. You get an itemized quote within 24 hours. Full starting rates for every service are published at djdxmusic.com/pricing.md — nothing is hidden behind a sales call.',
  },
];

export default function WeddingDJCost() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      <Helmet>
        <title>Wedding DJ Cost in NYC &amp; NJ (2027): Averages and Real Prices</title>
        <meta name="description" content="Average wedding DJ cost in NYC and NJ, with sources: most established DJs quote $2,000–$4,000. DJ DX starts at $2,800 for up to 5 hours. See real examples." />
        <link rel="canonical" href="https://djdxmusic.com/wedding-dj-cost-nyc" />
        <meta property="og:title" content="Wedding DJ Cost in NYC &amp; NJ (2027): Averages and Real Prices" />
        <meta property="og:description" content="Average wedding DJ cost in NYC and NJ, with sources: most established DJs quote $2,000–$4,000. DJ DX starts at $2,800 for up to 5 hours. See real examples." />
        <meta property="og:url" content="https://djdxmusic.com/wedding-dj-cost-nyc" />
        <meta property="og:image" content="https://djdxmusic.com/epk-hero.jpg" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@djdxmusic" />
        <meta name="twitter:title" content="Wedding DJ Cost in NYC &amp; NJ (2027): Averages and Real Prices" />
        <meta name="twitter:description" content="Average wedding DJ cost in NYC and NJ, with sources: most established DJs quote $2,000–$4,000. DJ DX starts at $2,800 for up to 5 hours. See real examples." />
        <meta name="twitter:image" content="https://djdxmusic.com/epk-hero.jpg" />
        <script type="application/ld+json">
          {`[
            {
              "@context": "https://schema.org",
              "@type": "Article",
              "headline": "Wedding DJ Cost in NYC & NJ (2027): Averages and Real Prices",
              "url": "https://djdxmusic.com/wedding-dj-cost-nyc",
              "mainEntityOfPage": "https://djdxmusic.com/wedding-dj-cost-nyc",
              "image": "https://djdxmusic.com/epk-hero.jpg",
              "datePublished": "2026-07-01",
              "dateModified": "2027-01-01",
              "inLanguage": "en-US",
              "author": { "@type": "Person", "@id": "https://djdxmusic.com/#djdx", "name": "DJ DX", "url": "https://djdxmusic.com/" },
              "publisher": { "@id": "https://djdxmusic.com/#service" }
            },
            {
              "@context": "https://schema.org",
              "@type": "Service",
              "name": "Wedding DJ — NYC & New Jersey",
              "serviceType": "Wedding DJ",
              "url": "https://djdxmusic.com/wedding-dj-cost-nyc",
              "description": "Professional wedding DJ services in New York City and New Jersey with published starting rates. Ceremony, cocktail hour, reception, and after-party coverage by DJ DX — TED-featured, 25+ years, 500+ events.",
              "provider": {
                "@type": ["EntertainmentBusiness", "LocalBusiness"],
                "name": "DJ DX",
                "url": "https://djdxmusic.com/",
                "image": "https://djdxmusic.com/epk-hero.jpg",
                "email": "bookings@djdxmusic.com",
                "priceRange": "$$-$$$",
                "sameAs": ["https://djdxmusic.com/", "https://www.ted.com/talks/dj_dx_finally_moving", "https://share.google/v7RARn4fdsghIcXyX", "https://profile.google.com/@djdxmusic"]
              },
              "areaServed": [
                {"@type": "City", "name": "New York City"},
                {"@type": "State", "name": "New Jersey"},
                {"@type": "State", "name": "Connecticut"},
                {"@type": "AdministrativeArea", "name": "Long Island"},
                {"@type": "AdministrativeArea", "name": "Westchester County"}
              ],
              "offers": [
                {
                  "@type": "Offer",
                  "name": "Wedding DJ package",
                  "priceSpecification": {"@type": "PriceSpecification", "minPrice": "2800", "priceCurrency": "USD"},
                  "description": "Full reception coverage from $2,800 — sound system, wireless mics, MC announcements, planning consultation."
                },
                {
                  "@type": "Offer",
                  "name": "DJ + Live Violin Duo (Soul Shades)",
                  "priceSpecification": {"@type": "PriceSpecification", "minPrice": "3500", "priceCurrency": "USD"},
                  "description": "Live violin over DJ sets for ceremony, cocktail hour, and reception, starting at $3,500."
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
                {"@type": "ListItem", "position": 2, "name": "Wedding DJ NYC & NJ", "item": "https://djdxmusic.com/wedding-dj-nyc-nj"},
                {"@type": "ListItem", "position": 3, "name": "Wedding DJ Cost NYC", "item": "https://djdxmusic.com/wedding-dj-cost-nyc"}
              ]
            }
          ]`}
        </script>
      </Helmet>

      <SiteNav />

      {/* ── HERO ── */}
      <section style={{
        minHeight: '48vh',
        display: 'flex',
        alignItems: 'center',
        position: 'relative',
        overflow: 'hidden',
        paddingTop: '120px',
        paddingBottom: '48px',
        background: 'var(--dark)',
      }}>
        <img
          src="/epk-hero.jpg"
          alt="New York wedding DJ DX at the decks and mic, lit in violet"
          width="1920"
          height="1080"
          loading="eager"
          decoding="async"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 30%', opacity: 0.35 }}
        />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(12,12,12,0.55) 0%, rgba(12,12,12,0.97) 100%)' }} />
        <div className="section-inner" style={{ position: 'relative', zIndex: 10, textAlign: 'center' }}>
          <div className="sec-overline" style={{ justifyContent: 'center' }}>
            <span className="sec-label">2027 Wedding Pricing</span>
          </div>
          <h1 className="sec-title" style={{ fontSize: 'clamp(1.9rem, 4.6vw, 3.2rem)', marginBottom: '1rem', maxWidth: '900px', marginLeft: 'auto', marginRight: 'auto' }}>
            How Much Does a Wedding DJ <span>Cost in NYC and NJ?</span>
          </h1>
          <p style={{ maxWidth: '680px', margin: '0 auto', fontSize: '1.08rem', color: 'color-mix(in srgb, var(--white) 75%, transparent)', lineHeight: 1.75 }}>
            Established wedding DJs in New York City and New Jersey typically quote <strong style={{ color: 'var(--gold)' }}>$2,000 to $4,000</strong> for
            a full reception, against a national average of $1,800 in The Knot&apos;s Real Weddings Study. The price moves with the number of hours,
            the date, and add-ons like live violin or ceremony sound. DJ DX weddings start at <strong style={{ color: 'var(--gold)' }}>$2,800</strong> for
            up to five hours and include sound, wireless mics, MC announcements, and a planning call, with travel outside NYC quoted up front as its own line.
          </p>
          <p style={{ marginTop: '18px' }}>
            <Link to="/event-dj-cost-nyc-nj-ct#quote-calculator" className="btn-gold">Get your exact starting price</Link>
          </p>
          <p style={{ marginTop: '14px', fontSize: '12px', color: 'color-mix(in srgb, var(--white) 55%, transparent)', letterSpacing: '0.08em' }}>
            Last updated: January 1, 2027 · Rates good for 2027 weddings · Written by DJ DX · 25+ years, 500+ events, TED-featured
          </p>
        </div>
      </section>

      {/* ── QUICK ANSWERS: the exact cost questions people search ── */}
      <section className="wc-quick" aria-label="Quick answers on wedding DJ cost">
        <div className="section-inner wc-quick-grid">
          <article>
            <h2>How much does a wedding DJ cost?</h2>
            <p>Established wedding DJs in New York City and New Jersey charge <strong>$2,000 to $4,000</strong> for a full reception, against a national average of $1,800. DJ DX weddings start at <strong>$2,800</strong> for up to five hours.</p>
          </article>
          <article>
            <h2>How much is a wedding DJ for 4 hours?</h2>
            <p>A four-hour wedding with DJ DX starts at <strong>$2,800</strong>, the same as five hours, because the starting rate covers up to five hours of performance. Setup and breakdown are not billed as extra time.</p>
          </article>
          <article>
            <h2>How much does a wedding DJ cost in New Jersey or on Long Island?</h2>
            <p>DJ DX weddings in New Jersey and on Long Island start at <strong>$2,800</strong>, with travel quoted up front as its own line. Hamptons and East End weddings start at <strong>$3,000</strong>.</p>
          </article>
        </div>
      </section>

      <BookingPrompt />

      {/* ── AVERAGES: most people who reach this page searched for "average" ── */}
      <section style={{ padding: '72px 24px', background: 'color-mix(in srgb, var(--white) 2%, transparent)' }}>
        <div className="section-inner" style={{ maxWidth: '1000px' }}>
          <h2 className="sec-title" style={{ textAlign: 'center', marginBottom: '12px' }}>
            Average Wedding DJ Cost: <span>National vs. New York</span>
          </h2>
          <p className="cost-scen-intro">
            National averages run from about $1,000 to $1,800, depending on who is counting. Manhattan couples spend more, around $2,252 according to Zola.
          </p>
          <div style={{ overflowX: 'auto' }}>
            <table className="cost-table">
              <thead><tr><th>Where</th><th>Wedding DJ cost</th><th>Source</th></tr></thead>
              <tbody>
                {AVERAGES.map(r => (
                  <tr key={r.where}>
                    <td data-label="Where"><strong>{r.where}</strong></td>
                    <td data-label="Wedding DJ cost" style={{ color: 'var(--gold)', fontWeight: 700 }}>{r.cost}</td>
                    <td data-label="Source" style={{ color: 'color-mix(in srgb, var(--white) 66%, transparent)' }}>{r.href ? <a href={r.href} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--gold)' }}>{r.source}</a> : r.source}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="cost-scen-foot">
            Averages mix short bookings with full days, and new DJs with established ones. Compare the hours, the equipment and who will actually perform before you compare the price.
          </p>
        </div>
      </section>

      {/* ── PRICE TABLE ── */}
      <section style={{ padding: '72px 24px', background: 'var(--dark)' }}>
        <div className="section-inner" style={{ maxWidth: '860px' }}>
          <h2 className="sec-title" style={{ textAlign: 'center', marginBottom: '10px' }}>
            DJ DX Starting Rates — <span>Published, Not Hidden</span>
          </h2>
          <p style={{ textAlign: 'center', color: 'color-mix(in srgb, var(--white) 60%, transparent)', maxWidth: '640px', margin: '0 auto 40px', lineHeight: 1.7 }}>
            Most NYC DJ companies make you request a quote to see a single number. These are real starting rates —
            final quotes depend on date, hours, venue, and guest count, and arrive itemized within 24 hours.
          </p>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.98rem' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid rgba(201,168,76,0.4)' }}>
                  <th style={{ textAlign: 'left', padding: '14px 12px', color: 'var(--gold)', fontSize: '12px', letterSpacing: '0.14em', textTransform: 'uppercase' }}>Package</th>
                  <th style={{ textAlign: 'left', padding: '14px 12px', color: 'var(--gold)', fontSize: '12px', letterSpacing: '0.14em', textTransform: 'uppercase' }}>Starting At</th>
                  <th style={{ textAlign: 'left', padding: '14px 12px', color: 'var(--gold)', fontSize: '12px', letterSpacing: '0.14em', textTransform: 'uppercase' }}>Typical For</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['Wedding DJ (reception)', '$2,800', 'Reception coverage, sound, mics, MC announcements'],
                  ['Ceremony + reception', 'Quoted', 'Separate ceremony sound, processional cues, officiant mic'],
                  ['DJ + Live Violin Duo (Soul Shades)', '$3,500', 'Live violin over DJ sets — ceremony through reception'],
                  ['Uplighting add-on', '$650', '12 wireless uplights in your colors, with your DJ booking in NYC'],
                  ['Photo booth add-on', '$1,100', '3 hours with an attendant, prints, props and a backdrop, with your DJ booking in NYC'],
                  ['Destination wedding', '$3,000', 'The Hamptons, Catskills, anywhere in the US and Puerto Rico; travel coordinated'],
                ].map(([pkg, price, desc]) => (
                  <tr key={pkg as string} style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                    <td style={{ padding: '16px 12px', color: 'var(--white)', fontWeight: 600 }}>{pkg}</td>
                    <td style={{ padding: '16px 12px', color: 'var(--gold)', fontWeight: 700, whiteSpace: 'nowrap' }}>{price}</td>
                    <td style={{ padding: '16px 12px', color: 'color-mix(in srgb, var(--white) 60%, transparent)', lineHeight: 1.6 }}>{desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p style={{ marginTop: '20px', fontSize: '0.88rem', color: 'color-mix(in srgb, var(--white) 50%, transparent)', textAlign: 'center' }}>
            Machine-readable rates for every service: <a href="/pricing.md" style={{ color: 'var(--gold)' }}>djdxmusic.com/pricing.md</a>
          </p>
        </div>
      </section>

      <CostScenarios
        keys={['wedding5', 'weddingViolin', 'weddingFull', 'weddingOutside', 'hamptons']}
        title={<>What Real Weddings <span>Actually Cost</span></>}
        intro="Common wedding setups priced from the published rate card, from a reception-only night to the full room."
      />

      {/* ── WHAT MOVES THE PRICE ── */}
      <section style={{ padding: '72px 24px', background: 'color-mix(in srgb, var(--white) 2%, transparent)', borderTop: '1px solid rgba(201,168,76,0.12)', borderBottom: '1px solid rgba(201,168,76,0.12)' }}>
        <div className="section-inner" style={{ maxWidth: '860px' }}>
          <h2 className="sec-title" style={{ marginBottom: '28px' }}>What Actually Moves the <span>Price</span></h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '24px' }}>
            {[
              ['Hours', 'Reception-only is the baseline. Adding ceremony and cocktail hour extends the day to 7–9 hours of coverage and adds equipment for a second space.'],
              ['The date', 'Peak Saturdays from May through October carry the highest demand. Fridays, Sundays, and winter dates leave real room in the budget.'],
              ['Room and guest count', 'A 250-guest ballroom needs more sound than a 75-guest loft. Quotes size the system to the room so the dance floor hits without drowning dinner conversation.'],
              ['Travel', 'NYC is included. For New Jersey, Long Island, Westchester, and Connecticut, travel is quoted up front as its own line, so you see the full total before signing.'],
              ['Add-ons', 'Uplighting from $650 and a photo booth from $1,100, priced for a DJ booking in NYC. DJ and live violin together start at $3,500. A second ceremony sound system or extra hours are quoted. Each is itemized, and you approve every line before signing.'],
              ['Who shows up', 'Agencies quote one price and send whichever roster DJ is free. With DJ DX the quote and the performer are the same person. That is what the rate buys.'],
            ].map(([h, body]) => (
              <div key={h as string} style={{ padding: '24px', background: 'color-mix(in srgb, var(--white) 3%, transparent)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '10px' }}>
                <h3 style={{ fontFamily: 'var(--font-body)', fontSize: '1.15rem', fontWeight: 700, color: 'var(--gold)', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</h3>
                <p style={{ color: 'color-mix(in srgb, var(--white) 65%, transparent)', fontSize: '0.93rem', lineHeight: 1.7, margin: 0 }}>{body}</p>
              </div>
            ))}
          </div>

          <div style={{ marginTop: '48px', padding: '32px', background: 'color-mix(in srgb, var(--gold) 6%, transparent)', border: '1px solid rgba(201,168,76,0.25)', borderRadius: '12px' }}>
            <h2 style={{ fontFamily: 'var(--font-body)', fontSize: '1.5rem', fontWeight: 800, color: 'var(--white)', marginBottom: '12px' }}>
              DJ vs. Band: the honest math
            </h2>
            <p style={{ color: 'color-mix(in srgb, var(--white) 70%, transparent)', lineHeight: 1.75, margin: 0 }}>
              A professional wedding band in NYC runs $8,000–$20,000+. A top-tier DJ covers every era and genre your
              guest list spans for $2,000–$5,000. The middle path most couples never hear about: live musicians layered
              over a DJ set. The <Link to="/violin-dj-duo-nyc-nj" style={{ color: 'var(--gold)' }}>Soul Shades violin + DJ duo</Link> starts
              at $3,500, a fraction of band pricing for live performance.
            </p>
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section style={{ padding: '72px 24px', background: 'var(--dark)' }}>
        <div className="section-inner" style={{ maxWidth: '780px' }}>
          <h2 className="sec-title" style={{ textAlign: 'center', marginBottom: '40px' }}>Wedding DJ Pricing <span>FAQ</span></h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
            {FAQ_ITEMS.map(({ q, a }) => (
              <div key={q} style={{ borderBottom: '1px solid rgba(255,255,255,0.07)', paddingBottom: '22px' }}>
                <h3 style={{ fontSize: '1.02rem', fontWeight: 700, color: 'var(--white)', marginBottom: '8px' }}>{q}</h3>
                <p style={{ fontSize: '0.93rem', color: 'color-mix(in srgb, var(--white) 60%, transparent)', lineHeight: 1.75, margin: 0 }}>{a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── BOOKING ── */}
      <ProofBlock />
      <AuthorBio />

      <section className="booking" id="booking">
        <div className="section-inner">
          <div className="booking-layout">
            <div className="booking-left sr" data-sr-delay="0s">
              <div className="sec-overline">
                <span className="sec-label">Get Your Number</span>
              </div>
              <h2 className="booking-big-title">
                An Itemized Quote<br />Within <span>24 Hours</span>
              </h2>
              <p className="booking-blurb">
                Date, venue, guest count, hours — that's all it takes. The quote is itemized, travel outside NYC is its own line,
                and the DJ on the quote is the DJ at your wedding.
              </p>
            </div>
            <div className="booking-right sr" data-sr-delay="0.15s">
              <BookingForm />
            </div>
          </div>
        </div>
      </section>

      <QuoteCalculator formName="wedding_dj_cost" />
      <RelatedServices />
      <StickyMobileCTA formName="wedding_cost_sticky" label="Check My Date" />
      <SiteFooter />
    </>
  );
}
