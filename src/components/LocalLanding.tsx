import { useEffect, type ReactNode } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import SiteNav from './SiteNav';
import SiteFooter from './SiteFooter';
import RelatedServices from './RelatedServices';
import StickyMobileCTA from './StickyMobileCTA';
import QuoteCalculator from './QuoteCalculator';
import BookingForm from './BookingForm';
import ProofBlock from './ProofBlock';
import AuthorBio from './AuthorBio';
import { heroSrcSet } from '../lib/heroSrcSet';

// Shared layout for the local landing pages (corporate Jersey City, corporate
// Brooklyn, birthday). Each page supplies its own copy; this file only owns
// the structure so every page gets the same sections in the same order.
//
// Everything on these pages must be true today: the "proof" section shows a
// real booking (labelled with where it actually happened) or a clearly
// labelled example, never an invented venue or event.

export type FaqItem = { q: string; a: string };

type Props = {
  path: string;
  title: string;
  description: string;
  heroImage: string;
  heroAlt: string;
  overline: string;
  h1: ReactNode;
  answer: ReactNode;           // 2-3 sentence direct answer with the starting price
  localHeading: ReactNode;
  local: ReactNode;            // unique local copy
  planning: { heading: ReactNode; items: [string, string][] };
  proof: { overline: string; title: ReactNode; body: ReactNode; image?: { src: string; alt: string }; note?: ReactNode };
  afterHero?: ReactNode;       // optional block right under the hero (e.g. a live date strip)
  children?: ReactNode;        // extra unique sections
  included: [string, string][];
  faq: FaqItem[];
  links: ReactNode;            // parent, holiday page, sibling
  bookingEventType: string;
  calcEvent: 'corporate' | 'private' | 'sweet16';
  formName: string;
  serviceType: string;
  areaServed: { '@type': string; name: string }[];
  breadcrumb: { name: string; path: string }[];
};

export default function LocalLanding(p: Props) {
  useEffect(() => { window.scrollTo(0, 0); }, []);
  const url = `https://djdxmusic.com${p.path}`;

  const schema = [
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: p.title.replace(/ \| DJ DX$/, ''),
      serviceType: p.serviceType,
      url,
      description: p.description,
      provider: { '@id': 'https://djdxmusic.com/#djdx' },
      areaServed: p.areaServed,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: p.faq.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [{ name: 'Home', path: '/' }, ...p.breadcrumb].map((b, i) => ({
        '@type': 'ListItem', position: i + 1, name: b.name, item: `https://djdxmusic.com${b.path}`,
      })),
    },
  ];

  const textStyle = { color: 'color-mix(in srgb, var(--white) 68%, transparent)', fontSize: '1rem', lineHeight: 1.8 };

  return (
    <>
      <Helmet>
        <title>{p.title}</title>
        <meta name="description" content={p.description} />
        <link rel="canonical" href={url} />
        <meta property="og:title" content={p.title} />
        <meta property="og:description" content={p.description} />
        <meta property="og:url" content={url} />
        <meta property="og:image" content={`https://djdxmusic.com${p.heroImage}`} />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@djdxmusic" />
        <meta name="twitter:title" content={p.title} />
        <meta name="twitter:description" content={p.description} />
        <meta name="twitter:image" content={`https://djdxmusic.com${p.heroImage}`} />
        <script type="application/ld+json">{JSON.stringify(schema)}</script>
      </Helmet>

      <SiteNav />

      {/* ── HERO + DIRECT ANSWER ── */}
      <section className="epk-hero" style={{ minHeight: '72vh', display: 'flex', alignItems: 'center', position: 'relative', overflow: 'hidden' }}>
        <div className="epk-hero-bg" style={{ position: 'absolute', inset: 0 }}>
          <img src={p.heroImage} srcSet={heroSrcSet(p.heroImage)} sizes="100vw" alt={p.heroAlt} width="1920" height="1080" fetchPriority="high" loading="eager" decoding="async" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 30%' }} />
        </div>
        <div className="epk-hero-overlay" style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(12,12,12,0.3) 0%, rgba(12,12,12,0.94) 100%)' }} />
        <div className="section-inner" style={{ position: 'relative', zIndex: 10, textAlign: 'center' }}>
          <div className="sec-overline" style={{ justifyContent: 'center' }}><span className="sec-label">{p.overline}</span></div>
          <h1 className="sec-title" style={{ fontSize: 'clamp(2.1rem, 5.6vw, 4rem)', marginBottom: '1.2rem' }}>{p.h1}</h1>
          <p style={{ maxWidth: '680px', margin: '0 auto 2rem', fontSize: '1.08rem', color: 'color-mix(in srgb, var(--white) 78%, transparent)', lineHeight: 1.7 }}>{p.answer}</p>
          <div className="lp-cta" style={{ marginTop: 0 }}>
            <a href="#booking" className="btn-gold">Check My Date</a>
            <a href="#quote-calculator" className="lp-cta-alt">Get an instant starting price</a>
          </div>
        </div>
      </section>

      {p.afterHero}

      {/* ── LOCAL ── */}
      <section style={{ padding: '80px 24px' }}>
        <div className="section-inner" style={{ maxWidth: '860px' }}>
          <h2 className="sec-title" style={{ marginBottom: '24px' }}>{p.localHeading}</h2>
          <div style={textStyle}>{p.local}</div>
        </div>
      </section>

      {/* ── PLANNING CHECKLIST ── */}
      <section style={{ padding: '0 24px 72px' }}>
        <div className="section-inner" style={{ maxWidth: '860px' }}>
          <h2 className="sec-title" style={{ marginBottom: '20px' }}>{p.planning.heading}</h2>
          <ul className="lp-list">
            {p.planning.items.map(([k, v]) => <li key={k}><strong>{k}</strong> {v}</li>)}
          </ul>
        </div>
      </section>

      {/* ── PROOF: a real booking or a labelled example ── */}
      <section style={{ padding: '72px 24px', background: 'color-mix(in srgb, var(--white) 2%, transparent)', borderTop: '1px solid rgba(201,168,76,0.12)', borderBottom: '1px solid rgba(201,168,76,0.12)' }}>
        <div className="section-inner" style={{ maxWidth: '860px' }}>
          <div className="sec-overline"><span className="sec-label">{p.proof.overline}</span></div>
          <h2 className="sec-title" style={{ marginBottom: '18px' }}>{p.proof.title}</h2>
          {p.proof.image && (
            <img src={p.proof.image.src} alt={p.proof.image.alt} loading="lazy" decoding="async"
              style={{ width: '100%', height: 'auto', aspectRatio: '16 / 10', objectFit: 'cover', borderRadius: '10px', margin: '0 0 22px' }} />
          )}
          <div style={textStyle}>{p.proof.body}</div>
          {p.proof.note && <p style={{ ...textStyle, fontSize: '0.88rem', marginTop: '14px', color: 'color-mix(in srgb, var(--white) 50%, transparent)' }}>{p.proof.note}</p>}
        </div>
      </section>

      {p.children}

      {/* ── WHAT'S INCLUDED ── */}
      <section style={{ padding: '72px 24px' }}>
        <div className="section-inner" style={{ maxWidth: '860px' }}>
          <h2 className="sec-title" style={{ marginBottom: '18px' }}>What's <span>Included</span></h2>
          <table className="lp-table">
            <thead><tr><th scope="col">Item</th><th scope="col">Details</th></tr></thead>
            <tbody>
              {p.included.map(([k, v]) => <tr key={k}><td>{k}</td><td>{v}</td></tr>)}
            </tbody>
          </table>
          <div className="lp-cta">
            <a href="#booking" className="btn-gold">Get a Quote in 24 Hours</a>
            <a href="#quote-calculator" className="lp-cta-alt">Or estimate your price now</a>
          </div>
        </div>
      </section>

      <ProofBlock />

      {/* ── FAQ ── */}
      <section style={{ padding: '80px 24px' }}>
        <div className="section-inner" style={{ maxWidth: '780px' }}>
          <h2 className="sec-title" style={{ textAlign: 'center' }}>Questions <span>and Answers</span></h2>
          <div style={{ marginTop: '36px', display: 'flex', flexDirection: 'column', gap: '22px' }}>
            {p.faq.map(({ q, a }) => (
              <div key={q} style={{ borderBottom: '1px solid rgba(255,255,255,0.07)', paddingBottom: '22px' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--white)', marginBottom: '10px' }}>{q}</h3>
                <p style={{ fontSize: '0.92rem', color: 'color-mix(in srgb, var(--white) 62%, transparent)', lineHeight: 1.75 }}>{a}</p>
              </div>
            ))}
          </div>
          <p style={{ ...textStyle, textAlign: 'center', marginTop: '32px', fontSize: '0.95rem' }}>{p.links}</p>
        </div>
      </section>

      <AuthorBio />

      {/* ── BOOKING ── */}
      <section id="booking" className="booking" style={{ padding: '80px 40px' }}>
        <div className="section-inner">
          <div className="booking-layout">
            <div className="booking-left">
              <div className="sec-overline"><span className="sec-label">Book Your Date</span></div>
              <h2 className="sec-title">Check Your <span>Date</span></h2>
              <p style={{ color: 'color-mix(in srgb, var(--white) 55%, transparent)', lineHeight: 1.8, marginTop: '16px' }}>
                Send your date, venue, and guest count. You will hear back within 24 hours with availability and an itemized quote.
                Every booking has a written contract, and a 50% deposit holds the date.
              </p>
              <p style={{ marginTop: '14px' }}>
                <a href="#quote-calculator" style={{ color: 'var(--gold)' }}>Want a number first? Get an instant starting price</a>
              </p>
              <p style={{ marginTop: '8px', fontSize: '0.9rem' }}>
                <Link to="/booking-policy" style={{ color: 'color-mix(in srgb, var(--white) 60%, transparent)' }}>Read the booking policy</Link>
              </p>
            </div>
            <div className="booking-right">
              <BookingForm initial={{ eventType: p.bookingEventType }} />
            </div>
          </div>
        </div>
      </section>

      <QuoteCalculator formName={p.formName} defaultEvent={p.calcEvent} />
      <RelatedServices />
      <StickyMobileCTA formName={`${p.formName}_sticky`} label="Check My Date" />
      <SiteFooter />
    </>
  );
}
