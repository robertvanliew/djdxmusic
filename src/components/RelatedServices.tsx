import { Link, useLocation } from 'react-router-dom';

type Item = { slug: string; title: string; desc: string };

const ALL: Record<string, Item> = {
  'corporate-event-dj-nyc-nj-ct':  { slug: 'corporate-event-dj-nyc-nj-ct',  title: 'Corporate Event DJ',          desc: 'Galas, brand activations, holiday parties — NYC, NJ, CT.' },
  'violin-dj-duo-nyc-nj':          { slug: 'violin-dj-duo-nyc-nj',          title: 'Live Violin + DJ Duo',         desc: 'Soul Shades — live violin layered over DJ sets.' },
  'piano-dj-duo-nyc-nj':           { slug: 'piano-dj-duo-nyc-nj',           title: 'Live Piano + DJ Duo',          desc: 'Premium piano-and-DJ pairing for luxury weddings and galas.' },
  'hamptons-luxury-dj':            { slug: 'hamptons-luxury-dj',            title: 'Hamptons Luxury DJ',           desc: 'Private estates, summer galas — Southampton to Montauk.' },
  'destination-wedding-dj':        { slug: 'destination-wedding-dj',        title: 'Destination Wedding DJ',       desc: 'NYC-based. All 50 states and Puerto Rico.' },
  'wedding-dj-nyc-nj':             { slug: 'wedding-dj-nyc-nj',             title: 'Wedding DJ NYC & NJ',          desc: 'R&B, Hip-Hop, and Afrobeats wedding sets.' },
  'wedding-entertainment-package-nyc-nj': { slug: 'wedding-entertainment-package-nyc-nj', title: 'Full Entertainment Package', desc: 'DJ, live music, and videography — one team, one price.' },
  'dj-services-nyc-nj':            { slug: 'dj-services-nyc-nj',            title: 'All Services',                 desc: 'Sound, uplighting, photo booth, live violin and videography.' },
  'wedding-dj-cost-nyc':           { slug: 'wedding-dj-cost-nyc',           title: 'Wedding DJ Cost Guide',        desc: 'Real NYC pricing — what a wedding DJ costs and why.' },
  'event-dj-cost-nyc-nj-ct':       { slug: 'event-dj-cost-nyc-nj-ct',       title: '2027 Event DJ Pricing Guide', desc: 'What event DJs charge across NYC, NJ, and CT — rates, drivers, and ranges.' },
  'summer-party-dj-nyc-nj-ct':     { slug: 'summer-party-dj-nyc-nj-ct',     title: 'Company Summer Party DJ',     desc: 'Rooftop socials and company picnics in NYC, NJ, and CT. From $2,800.' },
  'holiday-party-dj-nyc-nj-ct':    { slug: 'holiday-party-dj-nyc-nj-ct',    title: 'Office Holiday Party DJ',     desc: 'Office and private holiday parties in NYC, NJ, and CT. From $2,800.' },
  'wedding-dj-manhattan-nyc':      { slug: 'wedding-dj-manhattan-nyc',      title: 'Wedding DJ Manhattan',         desc: 'Cipriani, Tribeca Rooftop, Pier Sixty, and beyond.' },
  'wedding-dj-long-island-ny':     { slug: 'wedding-dj-long-island-ny',     title: 'Wedding DJ Long Island',       desc: 'Nassau, Suffolk, and the Hamptons.' },
  'wedding-dj-connecticut':        { slug: 'wedding-dj-connecticut',        title: 'Connecticut Wedding DJ',       desc: 'Greenwich, Stamford, Darien, New Canaan and Westport.' },
  'corporate-event-dj-philadelphia': { slug: 'corporate-event-dj-philadelphia', title: 'Philadelphia Event DJ',  desc: 'Corporate events in Center City and private parties on the Main Line.' },
  'wedding-dj-hudson-valley-ny':   { slug: 'wedding-dj-hudson-valley-ny',   title: 'Hudson Valley Wedding DJ',     desc: 'Beacon, New Paltz, Kingston, Rhinebeck and Hudson.' },
  'wedding-dj-jersey-shore':       { slug: 'wedding-dj-jersey-shore',       title: 'Jersey Shore Wedding DJ',      desc: 'Rumson, Red Bank, Long Branch, Asbury Park and Spring Lake.' },
  'wedding-dj-northern-nj':        { slug: 'wedding-dj-northern-nj',        title: 'Wedding DJ Northern NJ',       desc: 'Newark, Jersey City, Hoboken, Bergen County.' },
  'wedding-dj-westchester-ny':     { slug: 'wedding-dj-westchester-ny',     title: 'Wedding DJ Westchester',       desc: 'Tarrytown, Rye, Scarsdale, Hudson Valley.' },
  'afrobeats-amapiano-dj-nyc-nj':  { slug: 'afrobeats-amapiano-dj-nyc-nj',  title: 'Afrobeats & Amapiano DJ',      desc: 'Afrobeats, Amapiano, Dancehall, Soca.' },
  'rb-hip-hop-dj-nyc-nj':          { slug: 'rb-hip-hop-dj-nyc-nj',          title: 'R&B & Hip-Hop Wedding DJ',     desc: 'Soul, 90s R&B, old school and a clean-edit dance floor.' },
  'dj-for-hire-nyc':               { slug: 'dj-for-hire-nyc',               title: 'DJ for Hire NYC',              desc: 'Birthdays, private parties, and events across NYC and NJ.' },
  'new-years-eve-dj-nyc':          { slug: 'new-years-eve-dj-nyc',          title: 'New Year’s Eve DJ',       desc: 'Private parties, galas, rooftop countdowns.' },
  'private-party-dj-nyc-nj':       { slug: 'private-party-dj-nyc-nj',       title: 'Private Party DJ',             desc: 'Birthdays, anniversaries, milestones.' },
  'hip-hop-dj-nyc-nj':             { slug: 'hip-hop-dj-nyc-nj',             title: 'Hip-Hop DJ NYC & NJ',          desc: 'Golden era to current — for clubs and events.' },
  'sweet-16-dj-nyc-nj':            { slug: 'sweet-16-dj-nyc-nj',            title: 'Sweet 16 DJ',                  desc: 'Hip-hop, pop, and Afrobeats for milestone teen events.' },
  'sweet-16-dj-hudson-valley-ny':  { slug: 'sweet-16-dj-hudson-valley-ny',  title: 'Hudson Valley Sweet 16 DJ',    desc: 'Kingston, New Paltz, Saugerties and Red Hook, NY.' },
  'rooftop-party-dj-nyc':          { slug: 'rooftop-party-dj-nyc',          title: 'Rooftop Party DJ',             desc: 'Outdoor summer events — Manhattan, Brooklyn, Hamptons.' },
  'rb-dj-nyc-nj':                  { slug: 'rb-dj-nyc-nj',                  title: 'R&B DJ',                       desc: 'Classic soul, 90s R&B, neo-soul.' },
  'corporate-event-dj-jersey-city-nj': { slug: 'corporate-event-dj-jersey-city-nj', title: 'Corporate Event DJ Jersey City', desc: 'Office parties and client events in Jersey City and Hudson County.' },
  'corporate-event-dj-brooklyn-ny': { slug: 'corporate-event-dj-brooklyn-ny', title: 'Corporate Event DJ Brooklyn', desc: 'DUMBO, Williamsburg, Navy Yard, and beyond.' },
  'birthday-party-dj-nyc-nj':      { slug: 'birthday-party-dj-nyc-nj',      title: 'Birthday Party DJ',            desc: '30th, 40th, 50th and milestone birthdays in NYC and NJ.' },
  'house-jersey-club-dj-nyc-nj':   { slug: 'house-jersey-club-dj-nyc-nj',   title: 'House & Jersey Club DJ',       desc: 'Club edits and Jersey Club for venues and events.' },
  'office-holiday-party-budget-calculator': { slug: 'office-holiday-party-budget-calculator', title: 'Holiday Party Budget Calculator', desc: 'Free NYC budget: food, open bar, service, tax, DJ, per guest.' },
  'song-request-qr-code':          { slug: 'song-request-qr-code',          title: 'Song Request QR Code',         desc: 'Free QR card: guests see what is playing and request songs.' },
  'office-holiday-party-run-of-show': { slug: 'office-holiday-party-run-of-show', title: 'Holiday Party Run of Show', desc: 'Free sample timelines for 2, 3 and 4 hour office parties.' },
  'last-minute-dj-nyc':            { slug: 'last-minute-dj-nyc',            title: 'Last-Minute DJ NYC',           desc: 'Dates in the next three weeks, live from the calendar.' },
  'museum-landmark-event-dj-nyc': { slug: 'museum-landmark-event-dj-nyc', title: 'Museum & Landmark Events', desc: 'Galas and holiday parties in museum and landmark rooms. Played The Met.' },
  'law-firm-finance-event-dj-nyc': { slug: 'law-firm-finance-event-dj-nyc', title: 'Law Firm & Finance Events',    desc: 'Holiday parties, client receptions and in-office events.' },
  'store-opening-retail-event-dj-nyc': { slug: 'store-opening-retail-event-dj-nyc', title: 'Store Openings & Retail Events', desc: 'Pop-ups, trunk shows and in-store brand events.' },
  'wedding-welcome-party-after-party-dj-nyc-nj': { slug: 'wedding-welcome-party-after-party-dj-nyc-nj', title: 'Welcome Party & After-Party DJ', desc: 'The events around the wedding, one DJ for the weekend.' },
  'how-to-hire-corporate-event-dj-nyc': { slug: 'how-to-hire-corporate-event-dj-nyc', title: 'How to Hire a Corporate DJ', desc: 'Costs, nine questions to ask, red flags and when to book December.' },
  'prom-dj-nyc-nj':                { slug: 'prom-dj-nyc-nj',                title: 'Prom DJ',                      desc: 'School proms and after-proms. Clean edits, COI and W-9. From $1,500.' },
};

const RELATED: Record<string, string[]> = {
  'corporate-event-dj-nyc-nj-ct':  ['holiday-party-dj-nyc-nj-ct', 'museum-landmark-event-dj-nyc', 'law-firm-finance-event-dj-nyc', 'corporate-event-dj-philadelphia'],
  'summer-party-dj-nyc-nj-ct':     ['corporate-event-dj-nyc-nj-ct', 'holiday-party-dj-nyc-nj-ct', 'violin-dj-duo-nyc-nj', 'event-dj-cost-nyc-nj-ct'],
  'corporate-event-dj-philadelphia': ['corporate-event-dj-nyc-nj-ct', 'holiday-party-dj-nyc-nj-ct', 'law-firm-finance-event-dj-nyc', 'violin-dj-duo-nyc-nj'],
  'corporate-event-dj-jersey-city-nj': ['corporate-event-dj-nyc-nj-ct', 'holiday-party-dj-nyc-nj-ct', 'corporate-event-dj-brooklyn-ny', 'law-firm-finance-event-dj-nyc'],
  'corporate-event-dj-brooklyn-ny': ['corporate-event-dj-nyc-nj-ct', 'holiday-party-dj-nyc-nj-ct', 'corporate-event-dj-jersey-city-nj', 'store-opening-retail-event-dj-nyc'],
  'birthday-party-dj-nyc-nj':      ['private-party-dj-nyc-nj', 'sweet-16-dj-nyc-nj', 'rb-hip-hop-dj-nyc-nj', 'event-dj-cost-nyc-nj-ct'],
  'violin-dj-duo-nyc-nj':          ['piano-dj-duo-nyc-nj', 'wedding-dj-cost-nyc', 'wedding-entertainment-package-nyc-nj', 'hamptons-luxury-dj'],
  'piano-dj-duo-nyc-nj':           ['violin-dj-duo-nyc-nj', 'corporate-event-dj-nyc-nj-ct', 'hamptons-luxury-dj', 'wedding-entertainment-package-nyc-nj'],
  'wedding-entertainment-package-nyc-nj': ['wedding-dj-nyc-nj', 'violin-dj-duo-nyc-nj', 'piano-dj-duo-nyc-nj', 'wedding-dj-cost-nyc'],
  'hamptons-luxury-dj':            ['wedding-dj-long-island-ny', 'rooftop-party-dj-nyc', 'destination-wedding-dj', 'store-opening-retail-event-dj-nyc'],
  'destination-wedding-dj':        ['wedding-dj-manhattan-nyc', 'hamptons-luxury-dj', 'violin-dj-duo-nyc-nj', 'wedding-dj-nyc-nj'],
  'wedding-dj-nyc-nj':             ['wedding-dj-cost-nyc', 'rb-hip-hop-dj-nyc-nj', 'wedding-welcome-party-after-party-dj-nyc-nj', 'wedding-entertainment-package-nyc-nj'],
  'wedding-dj-cost-nyc':           ['event-dj-cost-nyc-nj-ct', 'wedding-dj-nyc-nj', 'wedding-dj-connecticut', 'violin-dj-duo-nyc-nj'],
  'event-dj-cost-nyc-nj-ct':       ['wedding-dj-cost-nyc', 'corporate-event-dj-nyc-nj-ct', 'holiday-party-dj-nyc-nj-ct', 'dj-for-hire-nyc'],
  'holiday-party-dj-nyc-nj-ct':    ['office-holiday-party-budget-calculator', 'office-holiday-party-run-of-show', 'law-firm-finance-event-dj-nyc', 'how-to-hire-corporate-event-dj-nyc'],
  'wedding-dj-manhattan-nyc':      ['wedding-dj-nyc-nj', 'wedding-dj-cost-nyc', 'wedding-welcome-party-after-party-dj-nyc-nj', 'hamptons-luxury-dj'],
  'wedding-dj-long-island-ny':     ['wedding-dj-cost-nyc', 'wedding-dj-manhattan-nyc', 'hamptons-luxury-dj', 'wedding-dj-northern-nj'],
  'wedding-dj-connecticut':        ['wedding-dj-cost-nyc', 'wedding-dj-westchester-ny', 'violin-dj-duo-nyc-nj', 'corporate-event-dj-nyc-nj-ct'],
  'wedding-dj-jersey-shore':       ['wedding-dj-cost-nyc', 'wedding-dj-northern-nj', 'violin-dj-duo-nyc-nj', 'wedding-welcome-party-after-party-dj-nyc-nj'],
  'wedding-dj-northern-nj':        ['wedding-dj-cost-nyc', 'wedding-dj-nyc-nj', 'wedding-dj-jersey-shore', 'wedding-dj-connecticut'],
  'wedding-dj-westchester-ny':     ['wedding-dj-cost-nyc', 'wedding-dj-hudson-valley-ny', 'wedding-dj-connecticut', 'wedding-dj-northern-nj'],
  'wedding-dj-hudson-valley-ny':   ['wedding-dj-cost-nyc', 'wedding-dj-westchester-ny', 'violin-dj-duo-nyc-nj', 'wedding-welcome-party-after-party-dj-nyc-nj'],
  'afrobeats-amapiano-dj-nyc-nj':  ['rb-hip-hop-dj-nyc-nj', 'hip-hop-dj-nyc-nj', 'house-jersey-club-dj-nyc-nj', 'dj-for-hire-nyc'],
  'rb-hip-hop-dj-nyc-nj':          ['wedding-dj-nyc-nj', 'wedding-dj-cost-nyc', 'violin-dj-duo-nyc-nj', 'afrobeats-amapiano-dj-nyc-nj'],
  'dj-for-hire-nyc':               ['last-minute-dj-nyc', 'birthday-party-dj-nyc-nj', 'song-request-qr-code', 'private-party-dj-nyc-nj'],
  'new-years-eve-dj-nyc':          ['holiday-party-dj-nyc-nj-ct', 'last-minute-dj-nyc', 'corporate-event-dj-nyc-nj-ct', 'private-party-dj-nyc-nj'],
  'private-party-dj-nyc-nj':       ['birthday-party-dj-nyc-nj', 'last-minute-dj-nyc', 'dj-for-hire-nyc', 'event-dj-cost-nyc-nj-ct'],
  'hip-hop-dj-nyc-nj':             ['rb-hip-hop-dj-nyc-nj', 'rb-dj-nyc-nj', 'afrobeats-amapiano-dj-nyc-nj', 'sweet-16-dj-nyc-nj'],
  'sweet-16-dj-nyc-nj':            ['sweet-16-dj-hudson-valley-ny', 'prom-dj-nyc-nj', 'private-party-dj-nyc-nj', 'hip-hop-dj-nyc-nj'],
  'sweet-16-dj-hudson-valley-ny':  ['sweet-16-dj-nyc-nj', 'prom-dj-nyc-nj', 'wedding-dj-hudson-valley-ny', 'private-party-dj-nyc-nj'],
  'rooftop-party-dj-nyc':          ['hamptons-luxury-dj', 'new-years-eve-dj-nyc', 'private-party-dj-nyc-nj', 'house-jersey-club-dj-nyc-nj'],
  'rb-dj-nyc-nj':                  ['rb-hip-hop-dj-nyc-nj', 'hip-hop-dj-nyc-nj', 'wedding-dj-nyc-nj', 'afrobeats-amapiano-dj-nyc-nj'],
  'house-jersey-club-dj-nyc-nj':   ['rooftop-party-dj-nyc', 'hip-hop-dj-nyc-nj', 'afrobeats-amapiano-dj-nyc-nj', 'dj-for-hire-nyc'],
  'last-minute-dj-nyc':            ['dj-for-hire-nyc', 'holiday-party-dj-nyc-nj-ct', 'private-party-dj-nyc-nj', 'corporate-event-dj-nyc-nj-ct'],
  'law-firm-finance-event-dj-nyc': ['corporate-event-dj-nyc-nj-ct', 'holiday-party-dj-nyc-nj-ct', 'museum-landmark-event-dj-nyc', 'violin-dj-duo-nyc-nj'],
  'museum-landmark-event-dj-nyc': ['corporate-event-dj-nyc-nj-ct', 'holiday-party-dj-nyc-nj-ct', 'law-firm-finance-event-dj-nyc', 'violin-dj-duo-nyc-nj'],
  'store-opening-retail-event-dj-nyc': ['corporate-event-dj-nyc-nj-ct', 'hamptons-luxury-dj', 'corporate-event-dj-brooklyn-ny', 'violin-dj-duo-nyc-nj'],
  'wedding-welcome-party-after-party-dj-nyc-nj': ['wedding-dj-nyc-nj', 'rb-hip-hop-dj-nyc-nj', 'violin-dj-duo-nyc-nj', 'wedding-dj-cost-nyc'],
  'how-to-hire-corporate-event-dj-nyc': ['corporate-event-dj-nyc-nj-ct', 'holiday-party-dj-nyc-nj-ct', 'law-firm-finance-event-dj-nyc', 'office-holiday-party-budget-calculator'],
  'prom-dj-nyc-nj':                ['sweet-16-dj-nyc-nj', 'sweet-16-dj-hudson-valley-ny', 'song-request-qr-code', 'private-party-dj-nyc-nj'],
};

export default function RelatedServices() {
  const { pathname } = useLocation();
  const currentSlug = pathname.replace(/^\/+|\/+$/g, '');
  const relatedSlugs = RELATED[currentSlug] ?? ['dj-for-hire-nyc', 'wedding-dj-nyc-nj', 'corporate-event-dj-nyc-nj-ct', 'hamptons-luxury-dj'];
  const items = relatedSlugs.map(s => ALL[s]).filter(Boolean);

  return (
    <section
      aria-label="Related DJ services"
      style={{
        background: 'var(--dark)',
        padding: '72px 24px 96px',
        borderTop: '1px solid rgba(201,168,76,0.15)',
      }}
    >
      <div className="section-inner" style={{ maxWidth: '1180px' }}>
        <div className="sec-overline" style={{ justifyContent: 'center' }}>
          <span className="sec-overline-line" />
          <span className="sec-label">Explore More</span>
          <span className="sec-overline-line" />
        </div>
        <h2 className="sec-title" style={{ textAlign: 'center', marginBottom: '8px' }}>
          Related <span>DJ Services</span>
        </h2>
        <p style={{ textAlign: 'center', color: 'color-mix(in srgb, var(--white) 60%, transparent)', maxWidth: '620px', margin: '0 auto 48px', fontSize: '1rem', lineHeight: 1.7 }}>
          Other ways DJ DX serves the NYC, NJ, and CT area.
        </p>

        <ul
          style={{
            listStyle: 'none',
            padding: 0,
            margin: 0,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '20px',
          }}
        >
          {items.map(item => (
            <li key={item.slug}>
              <Link
                to={`/${item.slug}`}
                style={{
                  display: 'block',
                  padding: '24px',
                  background: 'color-mix(in srgb, var(--white) 3%, transparent)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: '10px',
                  textDecoration: 'none',
                  color: 'inherit',
                  height: '100%',
                  transition: 'border-color 0.2s ease, transform 0.2s ease, background 0.2s ease',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.borderColor = 'color-mix(in srgb, var(--gold) 50%, transparent)';
                  e.currentTarget.style.background = 'color-mix(in srgb, var(--white) 5%, transparent)';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.borderColor = 'color-mix(in srgb, var(--white) 8%, transparent)';
                  e.currentTarget.style.background = 'color-mix(in srgb, var(--white) 3%, transparent)';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <h3 style={{
                  fontFamily: 'var(--font-body)',
                  fontSize: '1.2rem',
                  fontWeight: 700,
                  color: 'var(--white)',
                  margin: '0 0 8px',
                  lineHeight: 1.2,
                }}>
                  {item.title}
                </h3>
                <p style={{
                  color: 'color-mix(in srgb, var(--white) 65%, transparent)',
                  fontSize: '0.9rem',
                  lineHeight: 1.6,
                  margin: '0 0 14px',
                }}>
                  {item.desc}
                </p>
                <span style={{
                  color: 'var(--gold)',
                  fontSize: '12px',
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  fontWeight: 600,
                }}>
                  Learn more →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
