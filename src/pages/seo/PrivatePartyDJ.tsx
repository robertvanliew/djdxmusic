import { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import SiteNav from '../../components/SiteNav';
import SiteFooter from '../../components/SiteFooter';
import RelatedServices from '../../components/RelatedServices';
import BookingForm from '../../components/BookingForm';
import { Link } from 'react-router-dom';

import ProofBlock from '../../components/ProofBlock';
import AuthorBio from '../../components/AuthorBio';
import StickyMobileCTA from '../../components/StickyMobileCTA';
import OpenDatesStrip from '../../components/OpenDatesStrip';
import EventMedia from '../../components/EventMedia';
import { BookingProof } from '../../components/ProofBlock';
import { SHOWCASE } from '../../data/showcase';
import { textHref, trackTextClick, TEXT_NUMBER_DISPLAY } from '../../lib/textLink';

// Private-event proof comes from the homepage showcase so the two never drift.
// The Hutong client is not named (no OK yet); Saks is approved.
const HUTONG = SHOWCASE.find(s => s.id === 'hutong')!;
const SAKS = SHOWCASE.find(s => s.id === 'saks')!;
export default function PrivatePartyDJ() {
  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <>
      <Helmet>
        <title>Private Party DJ NYC | Milestone Birthdays & Private Events | DJ DX</title>
        <meta name="description" content="Private party DJ in NYC and NJ for milestone birthdays, anniversaries and private dinners. Recent: a private event at Hutong in Bloomberg Tower. Sound, mic and MC included. From $2,800." />
        <link rel="canonical" href="https://djdxmusic.com/private-party-dj-nyc-nj" />
        <meta property="og:title" content="Private Party DJ NYC | Milestone Birthdays & Private Events | DJ DX" />
        <meta property="og:description" content="Private party DJ in NYC and NJ for milestone birthdays, anniversaries and private dinners. Recent: a private event at Hutong in Bloomberg Tower. Sound, mic and MC included. From $2,800." />
        <meta property="og:url" content="https://djdxmusic.com/private-party-dj-nyc-nj" />
        <meta property="og:image" content="https://djdxmusic.com/venues/hutong-nyc-dj-dx-booth-private-event.jpg" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@djdxmusic" />
        <meta name="twitter:title" content="Private Party DJ NYC | Milestone Birthdays & Private Events | DJ DX" />
        <meta name="twitter:description" content="Private party DJ in NYC and NJ for milestone birthdays, anniversaries and private dinners. Recent: a private event at Hutong in Bloomberg Tower. Sound, mic and MC included. From $2,800." />
        <meta name="twitter:image" content="https://djdxmusic.com/venues/hutong-nyc-dj-dx-booth-private-event.jpg" />
        <script type="application/ld+json">
          {`[
            {
              "@context": "https://schema.org",
              "@type": "Service",
              "name": "Private Party DJ NYC & NJ — Birthdays, Anniversaries & Milestones",
              "serviceType": "Private Party DJ",
              "url": "https://djdxmusic.com/private-party-dj-nyc-nj",
              "description": "DJ DX is a professional private party DJ in New York City and New Jersey available for birthday parties, anniversary celebrations, milestone events, launch parties, and exclusive private gatherings. R&B, Hip-Hop, Afrobeats, House, and more. 25+ years experience. 500+ events performed.",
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
                  "https://www.ted.com/talks/dj_dx_finally_moving",
                  "https://voyageatl.com/interview/life-work-with-robert-van-liew-of-national/"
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
                {"@type": "City", "name": "Jersey City"},
                {"@type": "City", "name": "Hoboken"},
                {"@type": "State", "name": "New Jersey"},
                {"@type": "AdministrativeArea", "name": "Tri-State Area"}
              ],
              "hasOfferCatalog": {
                "@type": "OfferCatalog",
                "name": "Private Party DJ Packages",
                "itemListElement": [
                  {"@type": "Offer", "itemOffered": {"@type": "Service", "name": "Birthday Party DJ NYC"}},
                  {"@type": "Offer", "itemOffered": {"@type": "Service", "name": "Anniversary Party DJ New York"}},
                  {"@type": "Offer", "itemOffered": {"@type": "Service", "name": "Milestone Celebration DJ NJ"}},
                  {"@type": "Offer", "itemOffered": {"@type": "Service", "name": "Launch Party DJ NYC"}},
                  {"@type": "Offer", "itemOffered": {"@type": "Service", "name": "Exclusive Private Event DJ New Jersey"}}
                ]
              }
            },
            {
              "@context": "https://schema.org",
              "@type": "FAQPage",
              "mainEntity": [
                {
                  "@type": "Question",
                  "name": "What types of private parties does DJ DX perform at in NYC?",
                  "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "DJ DX performs at birthday parties (18th, 21st, 30th, 40th, 50th milestones), anniversary celebrations, retirement parties, graduation parties, launch events, housewarming parties, and any private gathering where the music needs to be exceptional. Venues range from Manhattan rooftops and Brooklyn lofts to New Jersey estates."
                  }
                },
                {
                  "@type": "Question",
                  "name": "Can DJ DX customize the music for a specific birthday party theme?",
                  "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "Yes. DJ DX works directly with the host before every event to build a custom setlist — including the guest of honor's favorite artists, must-play songs, and any theme the party is built around. Decade-specific sets (80s, 90s, 2000s), genre themes, and artist tributes are all available."
                  }
                },
                {
                  "@type": "Question",
                  "name": "Does DJ DX bring sound and lighting equipment to private parties?",
                  "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "Yes. DJ DX provides professional-grade sound systems and can coordinate lighting for private events. Setup requirements depend on the venue size and type. When you fill out the booking form, include the venue details and we'll advise on the appropriate equipment package."
                  }
                },
                {
                  "@type": "Question",
                  "name": "How far in advance should I book a private party DJ in New York City?",
                  "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "Ideally 4–8 weeks in advance for most private parties in NYC and NJ. For peak dates (summer weekends, holiday weekends, New Year's Eve), book 3–6 months ahead. DJ DX does accommodate last-minute bookings when the calendar allows — check availability by contacting bookings@djdxmusic.com."
                  }
                }
              ]
            },
            {
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "Home", "item": "https://djdxmusic.com/"},
                {"@type": "ListItem", "position": 2, "name": "Private Party DJ NYC NJ", "item": "https://djdxmusic.com/private-party-dj-nyc-nj"}
              ]
            }
          ]`}
        </script>
      </Helmet>

      <SiteNav />

      {/* ── HERO ── */}
      <section className="epk-hero" style={{ minHeight: '65vh', display: 'flex', alignItems: 'center', position: 'relative', overflow: 'hidden' }}>
        <div className="epk-hero-bg" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}>
          <img src="/epk-hero.jpg" srcSet="/epk-hero-900.webp 900w, /epk-hero.webp 1920w" sizes="100vw" alt="Private Party DJ New York City — DJ DX birthday and milestone events" width="1920" height="1080" fetchPriority="high" loading="eager" decoding="async" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 20%', filter: 'contrast(1.05) saturate(1.1)' }} />
        </div>
        <div className="epk-hero-overlay" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', background: 'linear-gradient(to bottom, rgba(12,12,12,0.2) 0%, rgba(12,12,12,0.92) 100%)' }} />
        <div className="section-inner" style={{ position: 'relative', zIndex: 10, textAlign: 'center' }}>
          <div className="sec-overline" style={{ justifyContent: 'center' }}>
            <span className="sec-label">Private Party DJ — New York & New Jersey</span>
          </div>
          <h1 className="sec-title" style={{ fontSize: 'clamp(2.4rem, 6vw, 4.5rem)', marginBottom: '1.2rem' }}>
            NYC's Private <span>Party DJ</span>
          </h1>
          <p style={{ maxWidth: '600px', margin: '0 auto 2rem', fontSize: '1.1rem', color: 'color-mix(in srgb, var(--white) 72%, transparent)', lineHeight: 1.7 }}>
            For the 40th, the 50th, and the anniversary dinner. DJ DX plays private events across NYC and NJ,
            most recently inside Bloomberg Tower. Sound, mic, and MC included, from $2,800.
          </p>
          <div className="pp-hero-ctas">
            <a href="#booking" className="btn-gold">Check My Date</a>
            <a href={textHref("Hi DJ DX, I'd like to check a date for a private party: ")} className="pp-hero-text" onClick={() => trackTextClick('private_party_hero')}>or text {TEXT_NUMBER_DISPLAY}</a>
          </div>
        </div>
      </section>

      {/* ── ABOUT ── */}
      <section className="about">
        <div className="section-inner">
          <div className="about-layout">
            <div>
              <div className="sec-header sr">
                <div className="sec-overline"><span className="sec-label">Custom From the Start</span></div>
                <h2 className="sec-title">Your Party. <span>Your Music.</span></h2>
              </div>
              <div className="about-body sr" data-sr-delay="0.1s">
                <p>A private party is exactly that — personal. The music isn't supposed to feel like a venue's house playlist. It should feel like the person being celebrated: their tastes, their memories, their energy. DJ DX has spent over two decades learning how to translate a person into a setlist — researching the guest of honor's musical identity and building something that feels singularly theirs.</p>
                <p>From intimate birthday gatherings in Brooklyn lofts to sprawling anniversary galas at New Jersey estates, DJ DX brings the same level of craft to every private event regardless of scale. The pre-event consultation is thorough: DJ DX reviews the guest list age range, the host's musical preferences, any must-plays and never-plays, and the venue dimensions to build a sound plan that serves the space.</p>
                <p>Private parties also demand real-time responsiveness — knowing when to drop the tempo, when to ignite it, and when a surprise song will make twenty people rush the floor. That instinct is the product of 500+ events and a genuine love for DJing as a performing art.</p>
              </div>
            </div>
            <div className="about-aside">
              {[
                { num: '500+', label: 'Events Performed', sub: 'Every type of private event — birthdays, anniversaries, launches, milestones, and more.' },
                { label: 'Pre-Event Consultation', sub: 'DJ DX works with you ahead of every booking to map must-plays, guest preferences, and the evening\'s arc.' },
                { label: 'Every Genre, Every Era', sub: 'R&B, Hip-Hop, Afrobeats, House, Old School — private party setlists are built from scratch every time.' },
              ].map(s => (
                <div className="stat-row sr" key={s.label}>
                  {'num' in s && <div className="stat-num">{(s as {num: string; label: string; sub: string}).num}</div>}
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

      {/* ── RECENT PRIVATE EVENTS ── */}
      <section className="wp pp-recent" aria-labelledby="pp-recent-title">
        <div className="section-inner wp-inner">
          <div className="sec-overline"><span className="sec-overline-line" /><span className="sec-label">Recent Private Events</span></div>
          <div className="wp-top">
            <h2 className="sec-title" id="pp-recent-title">Speeches First, <span>Then the Floor</span></h2>
            <p className="wp-lead">A private night usually has two halves: the toasts, then the dancing. Here is what that looked like in November. Tap any clip to see it full screen.</p>
          </div>
          <header className="wp-head">
            <div>
              <p className="wp-meta">{HUTONG.date}</p>
              <h3 className="wp-title">{HUTONG.title} <span>at {HUTONG.venue}</span></h3>
              <p className="wp-sub">{HUTONG.sub}</p>
              <Link to={HUTONG.href} className="wp-more">{HUTONG.hrefLabel} <span aria-hidden="true">→</span></Link>
            </div>
            <dl className="wp-specs">
              {HUTONG.specs.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
            </dl>
          </header>
          <EventMedia items={HUTONG.media} label={`${HUTONG.title} at ${HUTONG.venue}: photos and video`} />
          <div className="pp-also">
            <p className="wp-meta">{SAKS.date}</p>
            <p className="pp-also-text">
              <strong>{SAKS.title}, private estate in Water Mill.</strong> A golden-hour set under a sailcloth tent that
              became a dance floor after dark.{' '}
              <Link to={SAKS.href} className="wp-more">{SAKS.hrefLabel} <span aria-hidden="true">→</span></Link>
            </p>
          </div>
        </div>
      </section>

      <OpenDatesStrip mode="soon" source="private_party" heading="Planning a party soon? The next three weeks" />

      {/* ── SERVICES ── */}
      <section className="services">
        <div className="section-inner">
          <div className="sec-header center sr">
            <div className="sec-overline" style={{ justifyContent: 'center' }}>
              <span className="sec-overline-line" /><span className="sec-label">Event Types</span><span className="sec-overline-line" />
            </div>
            <h2 className="sec-title">Private <span>Party Services</span></h2>
          </div>
          <div className="services-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', marginTop: '48px' }}>
            {[
              { title: 'Birthday Party DJ', desc: 'Custom age-appropriate sets for 18th through 50th birthdays — built around the guest of honor\'s taste with crowd-reading expertise.' },
              { title: 'Anniversary Celebrations', desc: 'Romantic, sophisticated, and celebratory — DJ DX builds anniversary party setlists that honor the couple while keeping the floor active.' },
              { title: 'Milestone Events', desc: 'Graduations, retirements, 50th birthday galas — music that marks the moment and creates lasting memories for everyone in the room.' },
              { title: 'Launch Parties', desc: 'Brand launches, product unveilings, and entrepreneurial celebrations with a high-energy soundtrack that amplifies the event\'s identity.' },
              { title: 'Themed Private Parties', desc: '80s night, 90s throwback, Afrobeats fete, hip-hop block party — DJ DX executes theme-specific sets with full commitment and depth.' },
              { title: 'Intimate Gatherings', desc: 'From 20-person loft parties to 200-guest estate events — DJ DX scales the performance to the setting without sacrificing quality.' },
            ].map(s => (
              <div key={s.title} className="service-cell sr">
                <div className="service-name">{s.title}</div>
                <p className="service-desc">{s.desc}</p>
              </div>
            ))}
          </div>
          <p style={{ textAlign: 'center', color: 'color-mix(in srgb, var(--white) 62%, transparent)', margin: '32px auto 0', maxWidth: '720px', fontSize: '0.98rem', lineHeight: 1.75 }}>
            Planning a 30th, 40th, or 50th? See the <Link to="/birthday-party-dj-nyc-nj" style={{ color: 'var(--gold)' }}>birthday party DJ</Link> page
            for milestone birthdays at homes, restaurants, and rooftops.
          </p>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section style={{ padding: '80px 40px' }}>
        <div className="section-inner" style={{ maxWidth: '760px' }}>
          <div className="sec-header center sr">
            <h2 className="sec-title">Private Party DJ <span>FAQ</span></h2>
          </div>
          <div style={{ marginTop: '40px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {[
              { q: 'What types of private parties does DJ DX perform at in NYC?', a: 'DJ DX performs at birthday parties (18th, 21st, 30th, 40th, 50th milestones), anniversary celebrations, retirement parties, graduation parties, launch events, and housewarming parties. Venues range from Manhattan rooftops and Brooklyn lofts to New Jersey estates.' },
              { q: 'Can DJ DX customize the music for a specific birthday party theme?', a: 'Yes. DJ DX works directly with the host before every event to build a custom setlist — including the guest of honor\'s favorite artists, must-play songs, and any theme the party is built around. Decade-specific sets, genre themes, and artist tributes are all available.' },
              { q: 'Does DJ DX bring sound and lighting equipment to private parties?', a: 'Yes. DJ DX provides professional-grade sound systems and can coordinate lighting for private events. Setup requirements depend on the venue size and type. Include the venue details in the booking form and we\'ll advise on the appropriate equipment package.' },
              { q: 'How far in advance should I book a private party DJ in New York City?', a: 'Ideally 4–8 weeks in advance for most private parties in NYC and NJ. For peak dates (summer weekends, holidays, New Year\'s Eve), book 3–6 months ahead. Last-minute bookings are accommodated when the calendar allows — contact bookings@djdxmusic.com to check availability.' },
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

      <section id="booking" className="booking" style={{ padding: '80px 40px' }}>
        <div className="section-inner">
          <div className="booking-layout">
            <div className="booking-left">
              <div className="sec-overline"><span className="sec-label">Book Your Date</span></div>
              <h2 className="sec-title">Tell Me About <span>the Night</span></h2>
              <p style={{ color: 'color-mix(in srgb, var(--white) 55%, transparent)', lineHeight: 1.8, marginTop: '16px' }}>
                Send the date, the venue, and who the night is for. You will have a quote within 24 hours. Prefer to talk it through? Text {TEXT_NUMBER_DISPLAY}.
              </p>
              <BookingProof />
            </div>
            <div className="booking-right">
              <BookingForm initial={{ eventType: 'Private Party / Birthday' }} formName="private_party_form" />
            </div>
          </div>
        </div>
      </section>

      <RelatedServices />
      <StickyMobileCTA formName="private_party_d_j_sticky" label="Check My Date" />
      <SiteFooter />
    </>
  );
}
