import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import SiteNav from '../../components/SiteNav';
import SiteFooter from '../../components/SiteFooter';
import RelatedServices from '../../components/RelatedServices';
import BookingForm from '../../components/BookingForm';
import StickyMobileCTA from '../../components/StickyMobileCTA';

import ProofBlock from '../../components/ProofBlock';
import AuthorBio from '../../components/AuthorBio';
// Real photos from the Saks Fifth Avenue private estate event, Water Mill NY.
// Every photo from this event is shot by Linsey Kromer (@linseyslens_ on
// Instagram; "Linsey Kromer" for press/online/print per her terms). Credit must
// stay attached wherever these are used — keep the `credit` field on any photo
// added to this array.
const SAKS_GALLERY_PHOTOS = [
  { src: '/saks-dj-dx-dancefloor-water-mill-hamptons.jpg', w: 1400, h: 2099, alt: 'Guests dancing as DJ DX performs at a Saks Fifth Avenue private estate event in Water Mill, New York', caption: 'Packed Floor', credit: 'Linsey Kromer' },
  { src: '/saks-dj-dx-behind-the-decks-water-mill-hamptons.jpg', w: 1400, h: 2099, alt: 'DJ DX behind the decks at a Saks Fifth Avenue private estate event in Water Mill, New York', caption: 'Behind the Decks', credit: 'Linsey Kromer' },
  { src: '/saks-tent-night-water-mill-hamptons.jpg', w: 1400, h: 934, alt: 'Sailcloth tent lit up at night during a Saks Fifth Avenue private estate event in Water Mill, New York', caption: 'After Dark', credit: 'Linsey Kromer' },
  { src: '/saks-dj-dx-booth-setup-water-mill-hamptons.jpg', w: 1400, h: 2099, alt: 'DJ DX and the full DJ booth setup with speakers under the sailcloth tent at a Saks Fifth Avenue private estate event in Water Mill, New York', caption: 'The Setup', credit: 'Linsey Kromer' },
  { src: '/saks-estate-poolside-water-mill-hamptons.jpg', w: 1400, h: 933, alt: 'Poolside lounge and sailcloth tent at a Saks Fifth Avenue private estate event in Water Mill, New York', caption: 'Poolside', credit: 'Linsey Kromer' },
  { src: '/saks-dj-dx-water-mill-hamptons.jpg', w: 900, h: 1200, alt: 'DJ DX performing at a Saks Fifth Avenue private estate event in Water Mill, New York', caption: 'Golden Hour', credit: 'Linsey Kromer' },
  { src: '/saks-golden-hour-tent-water-mill-hamptons.jpg', w: 1400, h: 933, alt: 'Golden-hour sailcloth tent reception at a Saks Fifth Avenue private estate event in Water Mill, New York', caption: 'Sunset at the Estate', credit: 'Linsey Kromer' },
  { src: '/saks-dj-dx-mixing-water-mill-hamptons.jpg', w: 900, h: 1200, alt: 'DJ DX mixing during a Saks Fifth Avenue private estate reception in Water Mill, New York', caption: 'Dialed In', credit: 'Linsey Kromer' },
  { src: '/saks-jared-lehr-showcase-water-mill-hamptons.jpg', w: 1400, h: 934, alt: 'Jared Lehr jewelry showcase and guests at a Saks Fifth Avenue private estate event in Water Mill, New York', caption: 'The Showcase', credit: 'Linsey Kromer' },
  { src: '/saks-dj-booth-tent-water-mill-nyc.jpg', w: 900, h: 1200, alt: 'DJ booth under a sailcloth tent at a Saks Fifth Avenue private estate event in Water Mill, New York', caption: 'Under the Tent', credit: 'Linsey Kromer' },
  { src: '/saks-jared-lehr-place-card-water-mill-hamptons.jpg', w: 1400, h: 2099, alt: 'Saks Fifth Avenue and Jared Lehr co-branded place card beside florals at a private estate event in Water Mill, New York', caption: 'The Details', credit: 'Linsey Kromer' },
  { src: '/saks-tent-bar-lounge-water-mill-nyc.jpg', w: 900, h: 1200, alt: 'Cocktail lounge and bar setup at a Saks Fifth Avenue private estate event in Water Mill, New York', caption: 'Cocktail Hour', credit: 'Linsey Kromer' },
];

const SAKS_VIDEOS = [
  { src: '/videos/saks-watermill-djing-clip.mp4', poster: '/saks-watermill-video-poster.jpg', w: 1080, h: 1920, caption: 'Live on the Decks', label: 'DJ DX djing under a sailcloth tent at a Saks Fifth Avenue private estate event in Water Mill, New York' },
  { src: '/videos/saks-watermill-djing-clip2.mp4', poster: '/saks-watermill-video2-poster.jpg', w: 1080, h: 1920, caption: 'Setting the Mood', label: 'DJ DX djing under a sailcloth tent at a Saks Fifth Avenue private estate event in Water Mill, New York, second clip' },
];

function PlayIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M8 5v14l11-7z" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

function ChevronIcon({ direction }: { direction: 'left' | 'right' }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ transform: direction === 'left' ? 'rotate(180deg)' : undefined }}>
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}

export default function Hamptons() {
  // Always start at top on load
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const [activeVideo, setActiveVideo] = useState<typeof SAKS_VIDEOS[number] | null>(null);
  const [activePhotoIndex, setActivePhotoIndex] = useState<number | null>(null);

  useEffect(() => {
    if (!activeVideo) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setActiveVideo(null); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [activeVideo]);

  // Full-size interactive photo lightbox — click any gallery photo to pop it
  // out, arrow-key/swipe through the rest of the set, see the full frame
  // instead of the cropped 9:16 thumbnail.
  useEffect(() => {
    if (activePhotoIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActivePhotoIndex(null);
      if (e.key === 'ArrowRight') setActivePhotoIndex(i => i === null ? null : (i + 1) % SAKS_GALLERY_PHOTOS.length);
      if (e.key === 'ArrowLeft') setActivePhotoIndex(i => i === null ? null : (i - 1 + SAKS_GALLERY_PHOTOS.length) % SAKS_GALLERY_PHOTOS.length);
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [activePhotoIndex]);

  return (
    <>
      <Helmet>
        <title>Hamptons DJ | Estate Parties, Brand Events & Weddings | DJ DX</title>
        <meta name="description" content="The DJ Saks Fifth Avenue booked for its Water Mill estate event. Estate parties, brand events and weddings from Southampton to Montauk. From $3,000, sound and MC included." />
        <link rel="canonical" href="https://djdxmusic.com/hamptons-luxury-dj" />
        <meta property="og:title" content="Hamptons DJ | Estate Parties, Brand Events & Weddings | DJ DX" />
        <meta property="og:description" content="The DJ Saks Fifth Avenue booked for its Water Mill estate event. Estate parties, brand events and weddings from Southampton to Montauk. From $3,000, sound and MC included." />
        <meta property="og:url" content="https://djdxmusic.com/hamptons-luxury-dj" />
        <meta property="og:image" content="https://djdxmusic.com/hero-hamptons.jpg" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@djdxmusic" />
        <meta name="twitter:title" content="Hamptons DJ | Estate Parties, Brand Events & Weddings | DJ DX" />
        <meta name="twitter:description" content="The DJ Saks Fifth Avenue booked for its Water Mill estate event. Estate parties, brand events and weddings from Southampton to Montauk. From $3,000, sound and MC included." />
        <meta name="twitter:image" content="https://djdxmusic.com/hero-hamptons.jpg" />
        <link rel="preload" as="image" href="/hero-hamptons-1600.webp" fetchPriority="high" imageSrcSet="/hero-hamptons-800.webp 800w, /hero-hamptons-1600.webp 1600w, /hero-hamptons-2560.webp 2560w" imageSizes="100vw" />
        <script type="application/ld+json">
          {`[
            {
              "@context": "https://schema.org",
              "@type": "Service",
              "name": "Luxury DJ in The Hamptons — Private Estates & Summer Events",
              "serviceType": "Luxury DJ Entertainment",
              "url": "https://djdxmusic.com/hamptons-luxury-dj",
              "description": "DJ DX is a premier luxury DJ serving The Hamptons — from Southampton to Montauk. Available for private estate parties, yacht events, summer galas, and exclusive weddings. TED-featured artist with 500+ luxury events performed.",
              "provider": {
                "@type": ["EntertainmentBusiness", "LocalBusiness"],
                "name": "DJ DX",
                "url": "https://djdxmusic.com/",
                "image": "https://djdxmusic.com/epk-hero.jpg",
                "email": "bookings@djdxmusic.com",
                "priceRange": "$$$$"
              },
              "areaServed": [
                {"@type": "City", "name": "East Hampton"},
                {"@type": "City", "name": "Southampton"},
                {"@type": "City", "name": "Montauk"},
                {"@type": "City", "name": "Bridgehampton"},
                {"@type": "City", "name": "Sag Harbor"},
                {"@type": "City", "name": "Water Mill"},
                {"@type": "City", "name": "Amagansett"},
                {"@type": "AdministrativeArea", "name": "The Hamptons, NY"}
              ],
              "hasOfferCatalog": {
                "@type": "OfferCatalog",
                "name": "Hamptons DJ Packages",
                "itemListElement": [
                  {"@type": "Offer", "itemOffered": {"@type": "Service", "name": "Private Estate Party DJ Hamptons"}},
                  {"@type": "Offer", "itemOffered": {"@type": "Service", "name": "Luxury Wedding DJ Southampton"}},
                  {"@type": "Offer", "itemOffered": {"@type": "Service", "name": "Yacht Party DJ Montauk"}},
                  {"@type": "Offer", "itemOffered": {"@type": "Service", "name": "Summer Gala DJ East Hampton"}}
                ]
              }
            },
            {
              "@context": "https://schema.org",
              "@type": "FAQPage",
              "mainEntity": [
                {
                  "@type": "Question",
                  "name": "How much does a Hamptons DJ cost?",
                  "acceptedAnswer": {"@type": "Answer", "text": "Hamptons events with DJ DX start at $3,000, with sound, wireless microphones and MC announcements included, and the live violin duo (Soul Shades) starts at $3,500. Price depends on estate size, hours and season, and peak July and August weekends book first. Send your date and location to bookings@djdxmusic.com for a quote within 24 hours."}
                },
                {
                  "@type": "Question",
                  "name": "Is DJ DX available for Hamptons private estates and yacht events?",
                  "acceptedAnswer": {"@type": "Answer", "text": "Yes. DJ DX performs private estate parties, yacht events, and summer galas from Southampton to Montauk, including Sag Harbor, Bridgehampton, East Hampton, Water Mill, and Amagansett."}
                },
                {
                  "@type": "Question",
                  "name": "Can I book the DJ + live violin duo for a Hamptons event?",
                  "acceptedAnswer": {"@type": "Answer", "text": "Yes. Soul Shades — DJ DX paired with violinist Julie Schatz — is available for Hamptons bookings starting at $3,500, adding live strings over the DJ set for cocktail hour and reception."}
                },
                {
                  "@type": "Question",
                  "name": "How early should I book a Hamptons DJ?",
                  "acceptedAnswer": {"@type": "Answer", "text": "Summer Hamptons dates (June-September) book up 6-12 months in advance given tight peak-season demand. Reach out as early as possible to confirm your date."}
                }
              ]
            },
            {
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "Home", "item": "https://djdxmusic.com/"},
                {"@type": "ListItem", "position": 2, "name": "Hamptons Luxury DJ", "item": "https://djdxmusic.com/hamptons-luxury-dj"}
              ]
            },
            {
              "@context": "https://schema.org",
              "@type": "ImageObject",
              "name": "DJ DX — Packed Dance Floor, Saks Fifth Avenue Private Estate Event, Water Mill",
              "contentUrl": "https://djdxmusic.com/saks-dj-dx-dancefloor-water-mill-hamptons.jpg",
              "creator": {"@type": "Person", "name": "Linsey Kromer"}, "creditText": "Linsey Kromer", "copyrightNotice": "© Linsey Kromer. Used by DJ DX with permission.", "license": "https://djdxmusic.com/media-license", "acquireLicensePage": "https://djdxmusic.com/media-license#request", "acquireLicensePage": "https://djdxmusic.com/contact",
              "uploadDate": "2026-08-21T12:00:00-04:00"
            },
            {
              "@context": "https://schema.org",
              "@type": "ImageObject",
              "name": "DJ DX — Behind the Decks, Saks Fifth Avenue Private Estate Event, Water Mill",
              "contentUrl": "https://djdxmusic.com/saks-dj-dx-behind-the-decks-water-mill-hamptons.jpg",
              "creator": {"@type": "Person", "name": "Linsey Kromer"}, "creditText": "Linsey Kromer", "copyrightNotice": "© Linsey Kromer. Used by DJ DX with permission.", "license": "https://djdxmusic.com/media-license", "acquireLicensePage": "https://djdxmusic.com/media-license#request", "acquireLicensePage": "https://djdxmusic.com/contact",
              "uploadDate": "2026-08-21T12:00:00-04:00"
            },
            {
              "@context": "https://schema.org",
              "@type": "ImageObject",
              "name": "DJ DX — Full DJ Booth Setup, Saks Fifth Avenue Private Estate Event, Water Mill",
              "contentUrl": "https://djdxmusic.com/saks-dj-dx-booth-setup-water-mill-hamptons.jpg",
              "creator": {"@type": "Person", "name": "Linsey Kromer"}, "creditText": "Linsey Kromer", "copyrightNotice": "© Linsey Kromer. Used by DJ DX with permission.", "license": "https://djdxmusic.com/media-license", "acquireLicensePage": "https://djdxmusic.com/media-license#request", "acquireLicensePage": "https://djdxmusic.com/contact",
              "uploadDate": "2026-09-11T12:00:00-04:00"
            },
            {
              "@context": "https://schema.org",
              "@type": "ImageObject",
              "name": "Sailcloth Tent After Dark — Saks Fifth Avenue Private Estate Event, Water Mill",
              "contentUrl": "https://djdxmusic.com/saks-tent-night-water-mill-hamptons.jpg",
              "creator": {"@type": "Person", "name": "Linsey Kromer"}, "creditText": "Linsey Kromer", "copyrightNotice": "© Linsey Kromer. Used by DJ DX with permission.", "license": "https://djdxmusic.com/media-license", "acquireLicensePage": "https://djdxmusic.com/media-license#request", "acquireLicensePage": "https://djdxmusic.com/contact",
              "uploadDate": "2026-09-11T12:00:00-04:00"
            },
            {
              "@context": "https://schema.org",
              "@type": "ImageObject",
              "name": "Poolside Lounge — Saks Fifth Avenue Private Estate Event, Water Mill",
              "contentUrl": "https://djdxmusic.com/saks-estate-poolside-water-mill-hamptons.jpg",
              "creator": {"@type": "Person", "name": "Linsey Kromer"}, "creditText": "Linsey Kromer", "copyrightNotice": "© Linsey Kromer. Used by DJ DX with permission.", "license": "https://djdxmusic.com/media-license", "acquireLicensePage": "https://djdxmusic.com/media-license#request", "acquireLicensePage": "https://djdxmusic.com/contact",
              "uploadDate": "2026-09-11T12:00:00-04:00"
            },
            {
              "@context": "https://schema.org",
              "@type": "ImageObject",
              "name": "DJ DX — Golden Hour, Saks Fifth Avenue Private Estate Event, Water Mill",
              "contentUrl": "https://djdxmusic.com/saks-dj-dx-water-mill-hamptons.jpg",
              "creator": {"@type": "Person", "name": "Linsey Kromer"}, "creditText": "Linsey Kromer", "copyrightNotice": "© Linsey Kromer. Used by DJ DX with permission.", "license": "https://djdxmusic.com/media-license", "acquireLicensePage": "https://djdxmusic.com/media-license#request", "acquireLicensePage": "https://djdxmusic.com/contact",
              "uploadDate": "2026-08-03T12:00:00-04:00"
            },
            {
              "@context": "https://schema.org",
              "@type": "ImageObject",
              "name": "DJ DX Mixing — Saks Fifth Avenue Private Estate Event, Water Mill",
              "contentUrl": "https://djdxmusic.com/saks-dj-dx-mixing-water-mill-hamptons.jpg",
              "creator": {"@type": "Person", "name": "Linsey Kromer"}, "creditText": "Linsey Kromer", "copyrightNotice": "© Linsey Kromer. Used by DJ DX with permission.", "license": "https://djdxmusic.com/media-license", "acquireLicensePage": "https://djdxmusic.com/media-license#request", "acquireLicensePage": "https://djdxmusic.com/contact",
              "uploadDate": "2026-08-03T12:00:00-04:00"
            },
            {
              "@context": "https://schema.org",
              "@type": "ImageObject",
              "name": "DJ Booth Under the Tent — Saks Fifth Avenue Private Estate Event, Water Mill",
              "contentUrl": "https://djdxmusic.com/saks-dj-booth-tent-water-mill-nyc.jpg",
              "creator": {"@type": "Person", "name": "Linsey Kromer"}, "creditText": "Linsey Kromer", "copyrightNotice": "© Linsey Kromer. Used by DJ DX with permission.", "license": "https://djdxmusic.com/media-license", "acquireLicensePage": "https://djdxmusic.com/media-license#request", "acquireLicensePage": "https://djdxmusic.com/contact",
              "uploadDate": "2026-08-03T12:00:00-04:00"
            },
            {
              "@context": "https://schema.org",
              "@type": "ImageObject",
              "name": "Cocktail Lounge and Bar — Saks Fifth Avenue Private Estate Event, Water Mill",
              "contentUrl": "https://djdxmusic.com/saks-tent-bar-lounge-water-mill-nyc.jpg",
              "creator": {"@type": "Person", "name": "Linsey Kromer"}, "creditText": "Linsey Kromer", "copyrightNotice": "© Linsey Kromer. Used by DJ DX with permission.", "license": "https://djdxmusic.com/media-license", "acquireLicensePage": "https://djdxmusic.com/media-license#request", "acquireLicensePage": "https://djdxmusic.com/contact",
              "uploadDate": "2026-08-03T12:00:00-04:00"
            },
            {
              "@context": "https://schema.org",
              "@type": "ImageObject",
              "name": "Saks Fifth Avenue x Jared Lehr Place Card — Private Estate Event, Water Mill",
              "contentUrl": "https://djdxmusic.com/saks-jared-lehr-place-card-water-mill-hamptons.jpg",
              "creator": {"@type": "Person", "name": "Linsey Kromer"}, "creditText": "Linsey Kromer", "copyrightNotice": "© Linsey Kromer. Used by DJ DX with permission.", "license": "https://djdxmusic.com/media-license", "acquireLicensePage": "https://djdxmusic.com/media-license#request", "acquireLicensePage": "https://djdxmusic.com/contact",
              "uploadDate": "2026-09-11T12:00:00-04:00"
            },
            {
              "@context": "https://schema.org",
              "@type": "ImageObject",
              "name": "Golden Hour Under the Tent — Saks Fifth Avenue Private Estate Event, Water Mill",
              "contentUrl": "https://djdxmusic.com/saks-golden-hour-tent-water-mill-hamptons.jpg",
              "creator": {"@type": "Person", "name": "Linsey Kromer"}, "creditText": "Linsey Kromer", "copyrightNotice": "© Linsey Kromer. Used by DJ DX with permission.", "license": "https://djdxmusic.com/media-license", "acquireLicensePage": "https://djdxmusic.com/media-license#request", "acquireLicensePage": "https://djdxmusic.com/contact",
              "uploadDate": "2026-08-21T12:00:00-04:00"
            },
            {
              "@context": "https://schema.org",
              "@type": "ImageObject",
              "name": "Jared Lehr Showcase — Saks Fifth Avenue Private Estate Event, Water Mill",
              "contentUrl": "https://djdxmusic.com/saks-jared-lehr-showcase-water-mill-hamptons.jpg",
              "creator": {"@type": "Person", "name": "Linsey Kromer"}, "creditText": "Linsey Kromer", "copyrightNotice": "© Linsey Kromer. Used by DJ DX with permission.", "license": "https://djdxmusic.com/media-license", "acquireLicensePage": "https://djdxmusic.com/media-license#request", "acquireLicensePage": "https://djdxmusic.com/contact",
              "uploadDate": "2026-08-21T12:00:00-04:00"
            },
            {
              "@context": "https://schema.org",
              "@type": "VideoObject",
              "name": "DJ DX — Saks Fifth Avenue Private Estate Event, Water Mill",
              "description": "DJ DX performing a golden-hour open-air set under a sailcloth tent at a private estate event for Saks Fifth Avenue in Water Mill, New York.",
              "thumbnailUrl": "https://djdxmusic.com/saks-watermill-video-poster.jpg",
              "uploadDate": "2026-07-30T12:00:00-04:00",
              "contentUrl": "https://djdxmusic.com/videos/saks-watermill-djing-clip.mp4"
            },
            {
              "@context": "https://schema.org",
              "@type": "VideoObject",
              "name": "DJ DX — Saks Fifth Avenue Private Estate Event, Water Mill (Clip 2)",
              "description": "DJ DX setting the mood under a sailcloth tent at a private estate event for Saks Fifth Avenue in Water Mill, New York.",
              "thumbnailUrl": "https://djdxmusic.com/saks-watermill-video2-poster.jpg",
              "uploadDate": "2026-07-30T12:00:00-04:00",
              "contentUrl": "https://djdxmusic.com/videos/saks-watermill-djing-clip2.mp4"
            }
          ]`}
        </script>
      </Helmet>

      <SiteNav />

      {/* ── HERO ── */}
      <section className="epk-hero" style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', position: 'relative', overflow: 'hidden' }}>
        <div className="epk-hero-bg" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}>
          <picture>
            <source
              type="image/webp"
              srcSet="/hero-hamptons-800.webp 800w, /hero-hamptons-1600.webp 1600w, /hero-hamptons-2560.webp 2560w"
              sizes="100vw"
            />
            <source
              type="image/jpeg"
              srcSet="/hero-hamptons-800.jpg 800w, /hero-hamptons-1600.jpg 1600w, /hero-hamptons-2560.jpg 2560w"
              sizes="100vw"
            />
            <img
              src="/hero-hamptons-1600.jpg"
              alt="DJ DX performing a golden-hour set under a sailcloth tent at a private Saks Fifth Avenue estate event in Water Mill, NY"
              width="1920"
              height="1080"
              fetchPriority="high"
              loading="eager"
              decoding="async"
              style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 25%', filter: 'contrast(1.05) saturate(1.1)' }}
            />
          </picture>
        </div>
        <div className="epk-hero-overlay" style={{
          position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
          background: 'linear-gradient(to bottom, rgba(12,12,12,0.58) 0%, rgba(12,12,12,0.96) 100%), radial-gradient(circle at 50% 30%, rgba(235, 191, 109, 0.15) 0%, transparent 60%)'
        }} />
        
        <div className="section-inner" style={{ position: 'relative', zIndex: 10, textAlign: 'center' }}>
          <div className="sec-overline" style={{ justifyContent: 'center' }}>
            <span className="sec-label">The Hamptons & Montauk</span>
          </div>
          <h1 className="epk-title" style={{ fontSize: 'var(--text-6xl)', marginBottom: '1rem' }}>
            Exclusive Estate <br />Entertainment
          </h1>
          <p className="epk-lead" style={{ maxWidth: '600px', margin: '0 auto', fontSize: 'var(--text-lg)' }}>
            Premium, high-energy DJ services for luxury summer events, private white parties, 
            and exclusive galas from Southampton to Montauk.
          </p>
          <div style={{ marginTop: '2rem' }}>
            <a href="#booking" className="btn-gold">Secure Your Date</a>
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
                  <span className="sec-label">Summer Luxury Standard</span>
                </div>
                <h2 className="sec-title">Tailored For The <span>Hamptons</span></h2>
              </div>
              <div className="about-body sr" data-sr-delay="0.12s">
                <p>
                  Throwing an event in the Hamptons requires a DJ who understands the assignment. Whether it's a sprawling private estate, a beachfront rental, or an exclusive country club, you need music curation that matches the sophistication of your guest list without losing the energy of a true summer celebration.
                </p>
                <p>
                  <strong>Upscale and dialed in.</strong> I specialize in reading rooms of high-profile guests, blending classic house, modern hits, disco, and cocktail lounge vibes exactly when the moment calls for it. No awkward pauses, no club cliché routines—just purely refined, high-end entertainment.
                </p>
                <p>
                  With years of experience packing dance floors at the most prestigious venues in the North East, DJ DX and the Soul Shades duo deliver a premium musical experience worthy of a Hamptons summer.
                </p>
              </div>
            </div>

            <div className="about-aside">
              <div className="stat-row sr" data-sr-delay="0.05s">
                <div className="stat-meta">
                  <div className="stat-label" style={{ color: 'var(--gold)' }}>Curated Summer Soundscapes</div>
                  <div className="stat-sub">From sun-drenched poolside deep house to sunset cocktail jazz, moving into high-energy dance anthems after dark.</div>
                </div>
              </div>
              <div className="stat-row sr" data-sr-delay="0.15s">
                <div className="stat-meta">
                  <div className="stat-label" style={{ color: 'var(--gold)' }}>Absolute Discretion</div>
                  <div className="stat-sub">Accustomed to performing for VIPs, celebrities, and executives. Maximum professionalism and privacy for your exclusive estate.</div>
                </div>
              </div>
              <div className="stat-row sr" data-sr-delay="0.25s">
                <div className="stat-meta">
                  <div className="stat-label" style={{ color: 'var(--gold)' }}>Premium Sound & Lighting</div>
                  <div className="stat-sub">We can source full-scale, sleek audio and ambient lighting packages that look incredible without disrupting your high-end decor.</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── RECENT EVENT ── */}
      <section style={{ padding: '80px 24px', background: 'color-mix(in srgb, var(--white) 2%, transparent)', borderTop: '1px solid rgba(201,168,76,0.12)', borderBottom: '1px solid rgba(201,168,76,0.12)' }}>
        <div className="section-inner" style={{ maxWidth: '1100px' }}>
          <div className="sec-overline" style={{ justifyContent: 'center' }}>
            <span className="sec-overline-line" />
            <span className="sec-label">Recently</span>
            <span className="sec-overline-line" />
          </div>
          <h2 className="sec-title" style={{ textAlign: 'center', marginBottom: '12px' }}>
            Saks Fifth Avenue — <span>Private Estate, Water Mill</span>
          </h2>
          <p style={{ textAlign: 'center', color: 'color-mix(in srgb, var(--white) 62%, transparent)', maxWidth: '680px', margin: '0 auto 32px', fontSize: '1rem', lineHeight: 1.7 }}>
            Most recently, I brought a golden-hour open-air set to a private estate in Water Mill for Saks Fifth Avenue — an intimate jewelry showcase featuring Jared Lehr, with a portion of the evening's sales supporting St. Jude Children's Research Hospital. Under a sailcloth tent with string lights overhead, the night moved from cocktail-hour house and disco into a full late-set groove as the sky shifted from gold to navy.
            {' '}<Link to="/work/saks-fifth-avenue-water-mill" style={{ color: 'var(--gold)' }}>Read the case study</Link>.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: '32px', marginBottom: '48px', opacity: 0.85 }}>
            <img src="/logo-saks-fifth-avenue.png" alt="Saks Fifth Avenue" style={{ height: '22px', width: 'auto' }} loading="lazy" />
            <img src="/logo-jared-lehr.png" alt="Jared Lehr" style={{ height: '26px', width: 'auto' }} loading="lazy" />
            <img src="/logo-st-jude.png" alt="St. Jude Children's Research Hospital" style={{ height: '30px', width: 'auto' }} loading="lazy" />
          </div>

          <div className="event-shelf">
            {SAKS_VIDEOS.map((v, i) => (
              <div
                key={v.src}
                className="event-shelf-item sr"
                data-sr-delay={`${i * 0.05}s`}
                style={{ '--ar': `${v.w} / ${v.h}` } as React.CSSProperties}
              >
                <button
                  type="button"
                  className="event-shelf-frame event-shelf-frame--video"
                  onClick={() => setActiveVideo(v)}
                  aria-label={`Play video: ${v.caption}`}
                >
                  <img src={v.poster} alt={v.label} width={v.w} height={v.h} loading={i === 0 ? 'eager' : 'lazy'} />
                  <span className="event-play-btn"><PlayIcon /></span>
                  <span className="event-shelf-caption">{v.caption}</span>
                </button>
              </div>
            ))}
            {SAKS_GALLERY_PHOTOS.map((photo, i) => (
              <div
                key={photo.src}
                className="event-shelf-item sr"
                data-sr-delay={`${Math.min(i + SAKS_VIDEOS.length, 8) * 0.05}s`}
                style={{ '--ar': `${photo.w} / ${photo.h}` } as React.CSSProperties}
              >
                <button
                  type="button"
                  className="event-shelf-frame event-shelf-frame--photo"
                  onClick={() => setActivePhotoIndex(i)}
                  aria-label={`View full photo: ${photo.caption}`}
                >
                  <img src={photo.src} alt={photo.alt} width={photo.w} height={photo.h} loading="lazy" />
                  <span className="event-expand-btn" aria-hidden="true">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="15 3 21 3 21 9" /><polyline points="9 21 3 21 3 15" /><line x1="21" y1="3" x2="14" y2="10" /><line x1="3" y1="21" x2="10" y2="14" />
                    </svg>
                  </span>
                  <span className="event-shelf-caption">
                    {photo.caption}
                    {photo.credit && <span className="event-shelf-credit">Photo: {photo.credit}</span>}
                  </span>
                </button>
              </div>
            ))}
          </div>

          {/* TODO: client testimonial goes here when received */}
        </div>
      </section>

      {activeVideo && (
        <div className="event-modal-backdrop" onClick={() => setActiveVideo(null)}>
          <div className="event-modal" onClick={e => e.stopPropagation()}>
            <button type="button" className="event-modal-close" onClick={() => setActiveVideo(null)} aria-label="Close video">
              <CloseIcon />
            </button>
            <video
              key={activeVideo.src}
              src={activeVideo.src}
              poster={activeVideo.poster}
              autoPlay
              controls
              playsInline
              aria-label={activeVideo.label}
            />
          </div>
        </div>
      )}

      {activePhotoIndex !== null && (
        <div className="photo-lightbox-backdrop" onClick={() => setActivePhotoIndex(null)}>
          <button type="button" className="event-modal-close photo-lightbox-close" onClick={() => setActivePhotoIndex(null)} aria-label="Close photo">
            <CloseIcon />
          </button>

          <button
            type="button"
            className="photo-lightbox-nav photo-lightbox-nav--prev"
            onClick={e => { e.stopPropagation(); setActivePhotoIndex(i => i === null ? null : (i - 1 + SAKS_GALLERY_PHOTOS.length) % SAKS_GALLERY_PHOTOS.length); }}
            aria-label="Previous photo"
          >
            <ChevronIcon direction="left" />
          </button>

          <div className="photo-lightbox" onClick={e => e.stopPropagation()}>
            <img
              key={SAKS_GALLERY_PHOTOS[activePhotoIndex].src}
              src={SAKS_GALLERY_PHOTOS[activePhotoIndex].src}
              alt={SAKS_GALLERY_PHOTOS[activePhotoIndex].alt}
            />
            <div className="photo-lightbox-caption">
              <span>{SAKS_GALLERY_PHOTOS[activePhotoIndex].caption}</span>
              {SAKS_GALLERY_PHOTOS[activePhotoIndex].credit && (
                <span className="photo-lightbox-credit">Photo: {SAKS_GALLERY_PHOTOS[activePhotoIndex].credit}</span>
              )}
              <span className="photo-lightbox-count">{activePhotoIndex + 1} / {SAKS_GALLERY_PHOTOS.length}</span>
            </div>
          </div>

          <button
            type="button"
            className="photo-lightbox-nav photo-lightbox-nav--next"
            onClick={e => { e.stopPropagation(); setActivePhotoIndex(i => i === null ? null : (i + 1) % SAKS_GALLERY_PHOTOS.length); }}
            aria-label="Next photo"
          >
            <ChevronIcon direction="right" />
          </button>
        </div>
      )}

      {/* ── FAQ ── */}
      <section style={{ padding: '80px 40px' }}>
        <div className="section-inner" style={{ maxWidth: '760px' }}>
          <div className="sec-header center sr">
            <h2 className="sec-title">Hamptons DJ <span>FAQ</span></h2>
          </div>
          <div style={{ marginTop: '40px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {[
              { q: 'How much does a Hamptons DJ cost?', a: 'Hamptons events with DJ DX start at $3,000, with sound, wireless microphones and MC announcements included, and the live violin duo (Soul Shades) starts at $3,500. Price depends on estate size, hours and season, and peak July and August weekends book first. Send your date and location to bookings@djdxmusic.com for a quote within 24 hours.' },
              { q: 'Is DJ DX available for Hamptons private estates and yacht events?', a: 'Yes. DJ DX performs private estate parties, yacht events, and summer galas from Southampton to Montauk, including Sag Harbor, Bridgehampton, East Hampton, Water Mill, and Amagansett.' },
              { q: 'Can I book the DJ + live violin duo for a Hamptons event?', a: 'Yes. Soul Shades — DJ DX paired with violinist Julie Schatz — is available for Hamptons bookings starting at $3,500, adding live strings over the DJ set for cocktail hour and reception.' },
              { q: 'How early should I book a Hamptons DJ?', a: 'Summer Hamptons dates (June-September) book up 6-12 months in advance given tight peak-season demand. Reach out as early as possible to confirm your date.' },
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
                Reserve Your <br /><span>Hamptons</span> Date
              </h2>
              <p className="booking-blurb">
                Summer dates in the Hamptons fill up fast. Whether you are in East Hampton, Sag Harbor, or Montauk, fill out the form below and I will respond within 24 hours to discuss the vibe and vision for your event.
              </p>
            </div>

            <div className="booking-right sr" data-sr-delay="0.15s">
              <BookingForm />
            </div>
          </div>
        </div>
      </section>

      <RelatedServices />
      <SiteFooter />

      <StickyMobileCTA formName="hamptons_sticky_cta" title="Check Your Hamptons Date" />
    </>
  );
}
