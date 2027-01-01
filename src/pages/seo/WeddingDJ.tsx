import { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import SiteNav from '../../components/SiteNav';
import SiteFooter from '../../components/SiteFooter';
import RelatedServices from '../../components/RelatedServices';
import BookingForm from '../../components/BookingForm';

import ProofBlock from '../../components/ProofBlock';
import { Link } from 'react-router-dom';
import AuthorBio from '../../components/AuthorBio';
import SongFinderPromo from '../../components/SongFinderPromo';
import StickyMobileCTA from '../../components/StickyMobileCTA';
import QuoteCalculator from '../../components/QuoteCalculator';
import BookingPrompt from '../../components/BookingPrompt';
export default function WeddingDJ() {
  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <>
      <Helmet>
        <title>Wedding DJ NYC & NJ | R&B, Hip-Hop, Afrobeats, From $2,800</title>
        <meta name="description" content="R&B and hip-hop wedding DJ for NYC and NJ. Afrobeats and old school too, ceremony to last dance, live violin option. From $2,800. Check your date." />
        <link rel="canonical" href="https://djdxmusic.com/wedding-dj-nyc-nj" />
        <meta property="og:title" content="Wedding DJ NYC & NJ — DJ DX" />
        <meta property="og:description" content="Professional wedding DJ in New York and New Jersey specializing in R&B, Hip-Hop, Afrobeats, and Old School. Book DJ DX for your wedding reception, cocktail hour, and after-party." />
        <meta property="og:url" content="https://djdxmusic.com/wedding-dj-nyc-nj" />
        <meta property="og:image" content="https://djdxmusic.com/epk-hero.jpg" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@djdxmusic" />
        <meta name="twitter:title" content="Wedding DJ NYC & NJ — DJ DX" />
        <meta name="twitter:description" content="Professional wedding DJ in New York and New Jersey specializing in R&B, Hip-Hop, Afrobeats, and Old School. TED-featured, 500+ events." />
        <meta name="twitter:image" content="https://djdxmusic.com/epk-hero.jpg" />
        <script type="application/ld+json">
          {`[
            {
              "@context": "https://schema.org",
              "@type": "Service",
              "name": "Wedding DJ NYC & NJ — R&B, Hip-Hop, Afrobeats",
              "serviceType": "Wedding DJ",
              "url": "https://djdxmusic.com/wedding-dj-nyc-nj",
              "description": "DJ DX is a professional wedding DJ in New York and New Jersey specializing in R&B, Hip-Hop, Afrobeats, Old School, and Blends. With 25+ years of experience and 500+ events performed, DJ DX delivers seamless entertainment from cocktail hour through the last dance. TED-featured artist.",
              "provider": {
                "@type": ["EntertainmentBusiness", "LocalBusiness"],
                "name": "DJ DX",
                "url": "https://djdxmusic.com/",
                "image": "https://djdxmusic.com/epk-hero.jpg",
                "email": "bookings@djdxmusic.com",
                "priceRange": "$$-$$$",
                "sameAs": [
                  "https://djdxmusic.com/",
                  "https://open.spotify.com/artist/4gGFdpDwEe8zIY1XSE3dGe",
                  "https://www.ted.com/talks/dj_dx_finally_moving"
                ],
                "address": {
                  "@type": "PostalAddress",
                  "addressLocality": "New York",
                  "addressRegion": "NY",
                  "addressCountry": "US"
                }
              },
              "areaServed": [
                {"@type": "City", "name": "New York City"},
                {"@type": "City", "name": "Manhattan"},
                {"@type": "City", "name": "Brooklyn"},
                {"@type": "City", "name": "Queens"},
                {"@type": "City", "name": "The Bronx"},
                {"@type": "City", "name": "Long Island"},
                {"@type": "City", "name": "Westchester"},
                {"@type": "City", "name": "Jersey City"},
                {"@type": "City", "name": "Hoboken"},
                {"@type": "City", "name": "Newark"},
                {"@type": "City", "name": "Stamford"},
                {"@type": "City", "name": "Greenwich"},
                {"@type": "City", "name": "New Haven"},
                {"@type": "State", "name": "New York"},
                {"@type": "State", "name": "New Jersey"},
                {"@type": "State", "name": "Connecticut"},
                {"@type": "AdministrativeArea", "name": "Tri-State Area (NY, NJ, CT)"}
              ],
              "hasOfferCatalog": {
                "@type": "OfferCatalog",
                "name": "Wedding DJ Packages",
                "itemListElement": [
                  {"@type": "Offer", "itemOffered": {"@type": "Service", "name": "Wedding Cocktail Hour DJ NYC"}},
                  {"@type": "Offer", "itemOffered": {"@type": "Service", "name": "Wedding Reception DJ New York"}},
                  {"@type": "Offer", "itemOffered": {"@type": "Service", "name": "Wedding After-Party DJ NJ"}},
                  {"@type": "Offer", "itemOffered": {"@type": "Service", "name": "Live Violin and DJ Wedding Package"}},
                  {"@type": "Offer", "itemOffered": {"@type": "Service", "name": "R&B Hip-Hop Wedding DJ NYC"}}
                ]
              }
            },
            {
              "@context": "https://schema.org",
              "@type": "FAQPage",
              "mainEntity": [
                {
                  "@type": "Question",
                  "name": "How much does a wedding DJ cost in NYC?",
                  "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "Established wedding DJs in New York City typically quote $2,000 to $4,000 for a full reception, depending on hours, date, and venue. DJ DX weddings start at $2,800 for up to five hours, with sound, wireless mics, and MC announcements included. DJ DX — a TED-featured DJ and producer with 25+ years of experience and 500+ events performed across NYC and NJ — offers custom quotes based on your specific date, venue, and package. Contact bookings@djdxmusic.com for transparent pricing within 24 hours."
                  }
                },
                {
                  "@type": "Question",
                  "name": "What genres does DJ DX play at weddings?",
                  "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "DJ DX specializes in R&B, Hip-Hop, Afrobeats, Amapiano, Old School, House, Reggaeton, and custom genre blends — the music that actually fills dance floors at multicultural New York and New Jersey weddings. Every wedding set is custom-built around the couple's preferences and guest demographics, with 100+ original blends and transitions not available from cookie-cutter DJ services."
                  }
                },
                {
                  "@type": "Question",
                  "name": "Does DJ DX cover both the ceremony and reception?",
                  "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "Yes. DJ DX is available for the complete wedding day — ceremony processional and recessional, cocktail hour, reception, and late-night after-party. For couples seeking an elevated experience, the Soul Shades live violin and DJ package layers live strings over DJ sets, creating a one-of-a-kind atmosphere that guests consistently describe as the highlight of the evening."
                  }
                },
                {
                  "@type": "Question",
                  "name": "How do we know the DJ played our songs?",
                  "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "You get a Set Receipt. After the event DJ DX sends a list of the songs played, in order, checked against your must-play and do-not-play lists, so you can see for yourself that the lists were followed."
                  }
                },
                {
                  "@type": "Question",
                  "name": "How far in advance should I book a wedding DJ in NYC?",
                  "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "For NYC and NJ weddings, booking 6–12 months in advance is strongly recommended — especially for peak season dates from May through October, when top DJs fill calendars quickly. Reach out as early as possible to confirm availability for your date."
                  }
                }
              ]
            },
            {
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "Home", "item": "https://djdxmusic.com/"},
                {"@type": "ListItem", "position": 2, "name": "Wedding DJ NYC NJ", "item": "https://djdxmusic.com/wedding-dj-nyc-nj"}
              ]
            }
          ]`}
        </script>
      </Helmet>

      <SiteNav />

      {/* ── HERO ── */}
      <section className="epk-hero" style={{ minHeight: '65vh', display: 'flex', alignItems: 'center', position: 'relative', overflow: 'hidden' }}>
        <div className="epk-hero-bg" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}>
          <img src="/epk-hero.jpg" srcSet="/epk-hero-900.webp 900w, /epk-hero.webp 1920w" sizes="100vw" alt="New York wedding DJ DX at the decks and mic, lit in violet" width="1920" height="1080" fetchPriority="high" loading="eager" decoding="async" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 20%', filter: 'contrast(1.05) saturate(1.1)' }} />
        </div>
        <div className="epk-hero-overlay" style={{
          position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
          background: 'linear-gradient(to bottom, rgba(12,12,12,0.2) 0%, rgba(12,12,12,0.92) 100%)'
        }} />
        <div className="section-inner" style={{ position: 'relative', zIndex: 10, textAlign: 'center' }}>
          <div className="sec-overline" style={{ justifyContent: 'center' }}>
            <span className="sec-label">Wedding DJ — New York & New Jersey</span>
          </div>
          <h1 className="sec-title" style={{ fontSize: 'clamp(2.4rem, 6vw, 4.5rem)', marginBottom: '1.2rem' }}>
            Wedding DJ in NYC &amp; NJ: <span>R&amp;B, Hip-Hop, Afrobeats</span>
          </h1>
          <p style={{ maxWidth: '600px', margin: '0 auto 2rem', fontSize: '1.1rem', color: 'color-mix(in srgb, var(--white) 72%, transparent)', lineHeight: 1.7 }}>
            R&amp;B, Hip-Hop, Afrobeats, and soulful blends — custom-curated for your day.
            25+ years of experience. 500+ events. TED-featured artist. Weddings from $2,800.
          </p>
          <a href="#booking" className="btn-gold">Check Availability</a>
          <p style={{ margin: '14px auto 0', fontSize: '0.92rem' }}>
            <a href="#quote-calculator" style={{ color: 'var(--gold)' }}>Or get an instant starting price</a>
          </p>
        </div>
      </section>

      <BookingPrompt />

      {/* ── WHY DJ DX FOR WEDDINGS ── */}
      <section className="about">
        <div className="section-inner">
          <div className="about-layout">
            <div>
              <div className="sec-header sr">
                <div className="sec-overline"><span className="sec-label">Wedding Expertise</span></div>
                <h2 className="sec-title">More Than a DJ — <span>A Music Director</span></h2>
              </div>
              <div className="about-body sr" data-sr-delay="0.1s">
                <p>DJ DX treats every wedding like a curated concert experience. From the first song of cocktail hour to the last dance of the night, every transition is intentional, every energy shift is deliberate.</p>
                <p>Specializing in R&amp;B, Hip-Hop, Afrobeats, and Old School — the genres that actually fill dance floors at New York and New Jersey weddings. No cookie-cutter playlists. No boring top-40 filler.</p>
                <p>And for couples who want something truly unforgettable — the <strong>live violin + DJ package</strong> with Soul Shades brings a one-of-a-kind live music experience that guests talk about for years.</p>
              </div>
            </div>
            <div className="about-aside">
              {[
                { num: '25+', label: 'Years Experience', sub: 'Wedding DJ in NY & NJ' },
                { num: '500+', label: 'Events Performed', sub: 'Weddings, galas, receptions' },
                { num: '100+', label: 'Original Blends', sub: 'Music you won\'t hear anywhere else' },
              ].map(s => (
                <div className="stat-row sr" key={s.label}>
                  <div className="stat-num">{s.num}</div>
                  <div className="stat-meta">
                    <div className="stat-label">{s.label}</div>
                    <div className="stat-sub">{s.sub}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── SERVICES ── */}
      <section className="services">
        <div className="section-inner">
          <div className="sec-header center sr">
            <div className="sec-overline" style={{ justifyContent: 'center' }}>
              <span className="sec-overline-line" /><span className="sec-label">What's Included</span><span className="sec-overline-line" />
            </div>
            <h2 className="sec-title">Wedding DJ <span>Services</span></h2>
          </div>
          <div className="services-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', marginTop: '48px' }}>
            {[
              { title: 'Ceremony Music', desc: 'Processional, recessional, and prelude music curated to your style and vibe.' },
              { title: 'Cocktail Hour', desc: 'Smooth, soulful background music — jazz, R&B, and chill house to set the mood.' },
              { title: 'Reception DJ', desc: 'High-energy floor-fillers from R&B, Hip-Hop, Afrobeats, and Old School classics.' },
              { title: 'Live Violin + DJ', desc: 'Upgrade to Soul Shades — live violin over DJ sets for an unforgettable atmosphere.' },
              { title: 'Custom Playlists', desc: 'Every set is researched and built around your music preferences and guest profile.' },
              { title: 'Emcee Services', desc: 'Smooth introductions, toasts coordination, and seamless event flow management.' },
            ].map(s => (
              <div key={s.title} className="service-cell sr">
                <div className="service-name">{s.title}</div>
                <p className="service-desc">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section style={{ padding: '80px 40px' }}>
        <div className="section-inner" style={{ maxWidth: '760px' }}>
          <div className="sec-header center sr">
            <h2 className="sec-title">Wedding DJ <span>FAQ</span></h2>
          </div>
          <div style={{ marginTop: '40px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {[
              { q: 'How much does a wedding DJ cost in NYC?', a: 'Established wedding DJs in New York City typically quote $2,000 to $4,000 for a full reception, depending on hours, date, and venue. DJ DX weddings start at $2,800 for up to five hours, with sound, wireless mics, and MC announcements included. DJ DX — a TED-featured DJ and producer with 25+ years of experience and 500+ events performed across NYC and NJ — offers custom quotes based on your specific date, venue, and package. Contact bookings@djdxmusic.com for transparent pricing within 24 hours.' },
              { q: 'What genres does DJ DX play at weddings?', a: 'DJ DX specializes in R&B, Hip-Hop, Afrobeats, Amapiano, Old School, House, Reggaeton, and custom genre blends — the music that actually fills dance floors at multicultural New York and New Jersey weddings. Every wedding set is custom-built around the couple\'s preferences and guest demographics, with 100+ original blends and transitions not available from cookie-cutter DJ services.' },
              { q: 'Does DJ DX cover both the ceremony and reception?', a: 'Yes. DJ DX is available for the complete wedding day — ceremony processional and recessional, cocktail hour, reception, and late-night after-party. For couples seeking an elevated experience, the Soul Shades live violin and DJ package layers live strings over DJ sets, creating a one-of-a-kind atmosphere that guests consistently describe as the highlight of the evening.' },
              { q: 'How do we know the DJ played our songs?', a: 'You get a Set Receipt. After the event DJ DX sends a list of the songs played, in order, checked against your must-play and do-not-play lists, so you can see for yourself that the lists were followed.' },
              { q: 'How far in advance should I book a wedding DJ in NYC?', a: 'For NYC and NJ weddings, booking 6–12 months in advance is strongly recommended — especially for peak season dates from May through October, when top DJs fill calendars quickly. Reach out as early as possible to confirm availability for your date.' },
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
      <p className="cost-pointer">
        Planning the budget? See <Link to="/wedding-dj-cost-nyc">how much a wedding DJ costs in NYC and NJ</Link>, with published starting rates and what's included.
      </p>
      <ProofBlock />
      <SongFinderPromo />
      <AuthorBio />

      <section id="booking" className="booking" style={{ padding: '80px 40px' }}>
        <div className="section-inner">
          <div className="booking-layout">
            <div className="booking-left">
              <div className="sec-overline"><span className="sec-label">Book Your Date</span></div>
              <h2 className="sec-title">Request a <span>Wedding DJ Quote</span></h2>
              <p style={{ color: 'color-mix(in srgb, var(--white) 55%, transparent)', lineHeight: 1.8, marginTop: '16px' }}>
                Fill out the form and DJ DX will get back to you within 24 hours with availability and pricing for your wedding date.
              </p>
            </div>
            <div className="booking-right">
              <BookingForm />
            </div>
          </div>
        </div>
      </section>

      <QuoteCalculator formName="wedding_dj" defaultEvent="wedding" />
      <RelatedServices />
      <StickyMobileCTA formName="wedding_d_j_sticky" label="Check My Date" />
      <SiteFooter />
    </>
  );
}
