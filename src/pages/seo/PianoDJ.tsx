import { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import SiteNav from '../../components/SiteNav';
import SiteFooter from '../../components/SiteFooter';
import RelatedServices from '../../components/RelatedServices';
import BookingForm from '../../components/BookingForm';

import ProofBlock from '../../components/ProofBlock';
import AuthorBio from '../../components/AuthorBio';
import StickyMobileCTA from '../../components/StickyMobileCTA';
export default function PianoDJ() {
  // Always start at top on load
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      <Helmet>
        <title>Piano & DJ Duo NYC | Luxury Live Entertainment | DJ DX</title>
        <meta name="description" content="Looking for a Piano and DJ Duo for your NYC, NJ, or CT event? DJ DX provides a premium live keys and DJ experience for luxury weddings and corporate galas." />
        <link rel="canonical" href="https://djdxmusic.com/piano-dj-duo-nyc-nj" />
        <meta property="og:title" content="Piano & DJ Duo NYC — DJ DX" />
        <meta property="og:description" content="Live piano and DJ duo for luxury weddings and corporate galas in NYC, NJ, and CT. The ultimate hybrid of live keys and club DJ energy." />
        <meta property="og:url" content="https://djdxmusic.com/piano-dj-duo-nyc-nj" />
        <meta property="og:image" content="https://djdxmusic.com/nautadutilh-dj-dx-620-loft-garden-nyc.jpg" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@djdxmusic" />
        <meta name="twitter:title" content="Piano & DJ Duo NYC — DJ DX" />
        <meta name="twitter:description" content="Live piano and DJ duo for luxury weddings and corporate galas in NYC, NJ, and CT. The ultimate hybrid of live keys and club DJ energy." />
        <meta name="twitter:image" content="https://djdxmusic.com/nautadutilh-dj-dx-620-loft-garden-nyc.jpg" />
        <script type="application/ld+json">
          {`[
            {
              "@context": "https://schema.org",
              "@type": "Service",
              "name": "Live Piano and DJ Duo NYC & NJ",
              "serviceType": "Live Music Entertainment",
              "url": "https://djdxmusic.com/piano-dj-duo-nyc-nj",
              "description": "Premium live piano and DJ duo based in New York City — available for luxury weddings, cocktail hours, rooftop parties, and corporate galas across NYC, NJ, and CT. A unique fusion of live keys and DJ production.",
              "provider": {
                "@type": ["EntertainmentBusiness", "LocalBusiness"],
                "name": "DJ DX",
                "url": "https://djdxmusic.com/",
                "image": "https://djdxmusic.com/epk-hero.jpg",
                "email": "bookings@djdxmusic.com",
                "priceRange": "$$$-$$$$"
              },
              "areaServed": [
                {"@type": "City", "name": "New York City"},
                {"@type": "City", "name": "Manhattan"},
                {"@type": "State", "name": "New Jersey"},
                {"@type": "State", "name": "Connecticut"},
                {"@type": "AdministrativeArea", "name": "Tri-State Area"}
              ],
              "hasOfferCatalog": {
                "@type": "OfferCatalog",
                "name": "Piano DJ Packages",
                "itemListElement": [
                  {"@type": "Offer", "itemOffered": {"@type": "Service", "name": "Wedding Cocktail Hour Piano DJ NYC"}},
                  {"@type": "Offer", "itemOffered": {"@type": "Service", "name": "Corporate Gala Piano and DJ"}},
                  {"@type": "Offer", "itemOffered": {"@type": "Service", "name": "Luxury Event Live Keys DJ"}},
                  {"@type": "Offer", "itemOffered": {"@type": "Service", "name": "Rooftop Party Piano DJ New York"}}
                ]
              }
            },
            {
              "@context": "https://schema.org",
              "@type": "FAQPage",
              "mainEntity": [
                {
                  "@type": "Question",
                  "name": "How much does a Piano and DJ duo cost?",
                  "acceptedAnswer": {"@type": "Answer", "text": "Piano and DJ duo pricing is quoted per event based on venue, hours, and guest count. Contact bookings@djdxmusic.com for a custom quote within 24 hours."}
                },
                {
                  "@type": "Question",
                  "name": "What's included in the Piano and DJ duo package?",
                  "acceptedAnswer": {"@type": "Answer", "text": "Live piano covers cocktail hour and ceremony moments — R&B, jazz, and modern hits played on live keys — then transitions into a full DJ set for the reception, with piano solos layered directly over the DJ's mix on the dance floor."}
                },
                {
                  "@type": "Question",
                  "name": "How far in advance should I book the Piano and DJ duo?",
                  "acceptedAnswer": {"@type": "Answer", "text": "Because it requires coordinating two musicians, book 6-12 months in advance to confirm availability for your date."}
                },
                {
                  "@type": "Question",
                  "name": "Where is the Piano and DJ duo available?",
                  "acceptedAnswer": {"@type": "Answer", "text": "The Piano and DJ duo is available for weddings and corporate galas across New York City, New Jersey, and Connecticut."}
                }
              ]
            },
            {
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "Home", "item": "https://djdxmusic.com/"},
                {"@type": "ListItem", "position": 2, "name": "Piano DJ Duo NYC NJ", "item": "https://djdxmusic.com/piano-dj-duo-nyc-nj"}
              ]
            }
          ]`}
        </script>
      </Helmet>

      <SiteNav />

      {/* ── HERO ── */}
      <section className="epk-hero" style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', position: 'relative', overflow: 'hidden' }}>
        <div className="epk-hero-bg" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}>
          <img src="/nautadutilh-dj-dx-620-loft-garden-nyc.jpg" srcSet="/nautadutilh-dj-dx-620-loft-garden-nyc-900.webp 900w, /nautadutilh-dj-dx-620-loft-garden-nyc.webp 1600w" sizes="100vw" alt="DJ DX at his booth with live keys on the 620 Loft &amp; Garden rooftop, St. Patrick&#39;s Cathedral behind" width="1600" height="2133" fetchPriority="high" loading="eager" decoding="async" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 70%', filter: 'contrast(1.05) saturate(1.1)' }} />
        </div>
        <div className="epk-hero-overlay" style={{ 
          position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
          background: 'radial-gradient(circle at bottom right, rgba(12,12,12,1) 0%, rgba(12,12,12,1) 8%, transparent 20%), linear-gradient(to bottom, rgba(12,12,12,0.1) 0%, rgba(12,12,12,0.95) 100%), radial-gradient(circle at 50% 30%, rgba(235, 191, 109, 0.2) 0%, transparent 60%)'
        }} />
        
        <div className="section-inner" style={{ position: 'relative', zIndex: 10, textAlign: 'center' }}>
          <div className="sec-overline" style={{ justifyContent: 'center' }}>
            <span className="sec-label">Live Instrument & DJ</span>
          </div>
          <h1 className="epk-title" style={{ fontSize: 'var(--text-6xl)', marginBottom: '1rem' }}>
            Live Piano & DJ Duo
          </h1>
          <p className="epk-lead" style={{ maxWidth: '600px', margin: '0 auto', fontSize: 'var(--text-lg)' }}>
            The ultimate hybrid of timeless live keys and high-energy DJ sets. 
            Live piano and DJ for luxury weddings and corporate galas in NYC, NJ, and CT.
          </p>
          <div style={{ marginTop: '2rem' }}>
            <a href="#booking" className="btn-gold">Check Availability</a>
          </div>
        </div>
      </section>

      {/* ── THE DIFFERENCE ── */}
      <section className="about">
        <div className="section-inner">
          <div className="about-layout">
            <div>
              <div className="sec-header sr" data-sr-delay="0s">
                <div className="sec-overline">
                  <span className="sec-label">Why DJ DX / Soul Shades?</span>
                </div>
                <h2 className="sec-title">The Best of <span>Both Worlds</span></h2>
              </div>
              <div className="about-body sr" data-sr-delay="0.12s">
                <p>
                  Why choose between a live band and a DJ when you can have both? The Piano & DJ duo is the perfect option for luxury events that want to start with elegance and end with a massive dance party.
                </p>
                <p>
                  <strong>One flow from cocktails to the dance floor.</strong> Imagine your guests arriving to gorgeous, soulful live piano versions of classic R&B, jazz, and modern hits during cocktail hour. Then, as dinner transitions into the reception, the heavy bass and dynamic drums of the DJ setup take over without a break. In between, experience jaw-dropping live piano solos played directly over deep house and top 40 anthems.
                </p>
                <p>
                  This hybrid approach gives you the organic, emotional feel of live instrumentation combined with the limitless song choices, heavy bass, and perfect mixing of a professional nightclub DJ.
                </p>
              </div>
            </div>

            <div className="about-aside">
              <div className="stat-row sr" data-sr-delay="0.05s">
                <div className="stat-meta">
                  <div className="stat-label" style={{ color: 'var(--gold)' }}>Elegant Ceremonies & Cocktails</div>
                  <div className="stat-sub">Beautiful live piano renditions of your favorite songs for walking down the aisle, first dances, or sophisticated networking hours.</div>
                </div>
              </div>
              <div className="stat-row sr" data-sr-delay="0.15s">
                <div className="stat-meta">
                  <div className="stat-label" style={{ color: 'var(--gold)' }}>High-Energy "Live" Dance Floors</div>
                  <div className="stat-sub">Live piano solos layered on top of bumping house music and club edits that look and sound incredible to your guests.</div>
                </div>
              </div>
              <div className="stat-row sr" data-sr-delay="0.25s">
                <div className="stat-meta">
                  <div className="stat-label" style={{ color: 'var(--gold)' }}>Premium Sound & Lighting</div>
                  <div className="stat-sub">We provide full-scale audio and lighting add-ons tailored to your venue size, ensuring a pristine auditory and visual experience without the hassle of third-party rentals.</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section style={{ padding: '80px 40px' }}>
        <div className="section-inner" style={{ maxWidth: '760px' }}>
          <div className="sec-header center sr">
            <h2 className="sec-title">Piano & DJ Duo <span>FAQ</span></h2>
          </div>
          <div style={{ marginTop: '40px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {[
              { q: 'How much does a Piano and DJ duo cost?', a: 'Piano and DJ duo pricing is quoted per event based on venue, hours, and guest count. Contact bookings@djdxmusic.com for a custom quote within 24 hours.' },
              { q: "What's included in the Piano and DJ duo package?", a: "Live piano covers cocktail hour and ceremony moments — R&B, jazz, and modern hits played on live keys — then transitions into a full DJ set for the reception, with piano solos layered directly over the DJ's mix on the dance floor." },
              { q: 'How far in advance should I book the Piano and DJ duo?', a: 'Because it requires coordinating two musicians, book 6-12 months in advance to confirm availability for your date.' },
              { q: 'Where is the Piano and DJ duo available?', a: 'The Piano and DJ duo is available for weddings and corporate galas across New York City, New Jersey, and Connecticut.' },
            ].map(({ q, a }) => (
              <div key={q} style={{ borderBottom: '1px solid rgba(255,255,255,0.07)', paddingBottom: '20px' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--white)', marginBottom: '8px' }}>{q}</h3>
                <p style={{ fontSize: '0.92rem', color: 'color-mix(in srgb, var(--white) 58%, transparent)', lineHeight: 1.7 }}>{a}</p>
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
                <span className="sec-label">Bookings</span>
              </div>
              <h2 className="booking-big-title">
                Secure Your Date<br />in the <span>Tri-State</span>
              </h2>
              <p className="booking-blurb">
                Because this requires coordination between two elite musicians, dates for the Piano and DJ duo book up 6–12 months in advance. Fill out the form below to confirm availability and discuss packages for your NYC, NJ, or CT event.
              </p>
            </div>

            <div className="booking-right sr" data-sr-delay="0.15s">
              <BookingForm />
            </div>
          </div>
        </div>
      </section>

      <RelatedServices />
      <StickyMobileCTA formName="piano_d_j_sticky" label="Check My Date" />
      <SiteFooter />
    </>
  );
}
