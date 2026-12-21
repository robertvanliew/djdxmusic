import { Link } from 'react-router-dom';
import LocalLanding, { type FaqItem } from '../../components/LocalLanding';
import { STARTING_PRICES, UPLIGHTING_ADDON, PHOTO_BOOTH_ADDON } from '../../lib/pricing';
import { CORP_PACKAGES } from '../../data/packages';
import { HUTONG_REVIEW } from '../../data/quotes';

// /dj-services-nyc-nj: every service DJ DX books, on one page. The nav's
// "Services" menu links here (each service has an id for #links) and to the
// services that have their own page (violin, piano, bilingual MC, packages).
// Every price comes from src/lib/pricing.ts and src/data/packages.ts, so it
// stays in step with the calculator, pricing.txt and the AI assistant.
// Facts only as approved: violin is "starting at" and never hourly; add-on
// travel and labor outside NYC are quoted; no gear brands; never claim who
// films the videography.

const usd = (n: number) => `$${n.toLocaleString('en-US')}`;
const [, SIG, PROD] = CORP_PACKAGES;

type Service = { id: string; kicker: string; name: string; price: string; body: string; points: string[]; link?: { to: string; label: string } };

const SERVICES: Service[] = [
  {
    id: 'dj', kicker: 'The core', name: 'DJ and MC', price: `From ${usd(STARTING_PRICES.wedding)}`,
    body: 'Weddings, corporate events and private parties across New York, New Jersey and Connecticut, with the microphone handled for you.',
    points: ['Up to 5 hours of music', 'MC announcements and run of show', 'Planning call and do-not-play list', 'Clean edits for company events'],
    link: { to: '/event-dj-cost-nyc-nj-ct#quote-calculator', label: 'Get your price' },
  },
  {
    id: 'sound', kicker: 'Included', name: 'Sound and microphones', price: 'In every booking',
    body: 'The sound system is sized to the room, so speeches are clear and the music carries without shouting over dinner.',
    points: ['Professional sound sized to the room', 'Two wireless mics for speeches and awards', `A second sound zone for a dinner room or terrace (Signature, from ${usd(SIG.price)})`],
  },
  {
    id: 'lighting', kicker: 'Add-on', name: 'Uplighting and lighting', price: `From ${usd(UPLIGHTING_ADDON)}`,
    body: 'Wireless uplights wash the walls in your colors and change the feel of a room the moment guests walk in.',
    points: ['12 wireless uplights in your colors', `Uplighting and dance-floor lighting included in Signature (from ${usd(SIG.price)})`, `Full lighting design included in Production (from ${usd(PROD.price)})`],
  },
  {
    id: 'photo-booth', kicker: 'Add-on', name: 'Photo booth', price: `From ${usd(PHOTO_BOOTH_ADDON)}`,
    body: 'An attended photo booth that guests take home with them, booked together with the DJ so there is one team and one setup.',
    points: ['3 hours with an attendant', 'Prints, props and a backdrop', 'Delivery, setup and breakdown included in NYC'],
  },
  {
    id: 'violin', kicker: 'Live music', name: 'Live violin with the DJ', price: `Starting at ${usd(STARTING_PRICES.duo)}`,
    body: 'Soul Shades: violinist Julie Schatz plays live over the DJ set, from the ceremony or cocktail hour to the dance floor.',
    points: ['DJ and live violin, one booking', 'Ceremony, cocktail hour and dance floor', 'Played at The Met, 620 Loft & Garden and The Glasshouse'],
    link: { to: '/violin-dj-duo-nyc-nj', label: 'DJ and live violin' },
  },
  {
    id: 'piano', kicker: 'Live music', name: 'Live piano with the DJ', price: 'Quoted',
    body: 'Keys played live alongside the DJ set, for receptions and galas that want something the room has not heard before.',
    points: ['Live piano with the DJ set', `Included in Production (from ${usd(PROD.price)})`],
    link: { to: '/piano-dj-duo-nyc-nj', label: 'DJ and live piano' },
  },
  {
    id: 'videography', kicker: 'In packages', name: 'Videography', price: `In packages from ${usd(6200)}`,
    body: 'Professional videography with an edited highlight reel, so the night lives on after the last song.',
    points: [`Wedding entertainment packages from ${usd(6200)}`, `Corporate Production package from ${usd(PROD.price)}`, 'Edited highlight reel'],
    link: { to: '/wedding-entertainment-package-nyc-nj', label: 'Wedding packages' },
  },
  {
    id: 'bilingual', kicker: 'Included', name: 'Bilingual MC', price: 'English and Spanish',
    body: 'Announcements, toasts and introductions in English and Spanish, with reggaeton, salsa and bachata next to hip-hop and R&B.',
    points: ['Weddings, quinceañeras and company events', 'One voice for the whole room'],
    link: { to: '/bilingual-dj-emcee-nyc-nj', label: 'Bilingual DJ and MC' },
  },
  {
    id: 'packages', kicker: 'One price', name: 'Packages', price: `Corporate from ${usd(CORP_PACKAGES[0].price)}`,
    body: 'The DJ, lighting, live music and videography bundled into one package, one price and one contract.',
    points: CORP_PACKAGES.map(p => `${p.name}: from ${usd(p.price)}, ${p.hours.toLowerCase()}`).concat([`Wedding entertainment packages from ${usd(6200)}`]),
    link: { to: '/corporate-event-dj-nyc-nj-ct', label: 'Corporate packages' },
  },
];

const FAQ: FaqItem[] = [
  { q: 'What services does DJ DX offer?', a: `DJ and MC for weddings, corporate events and private parties, with sound and wireless microphones included. Add uplighting from ${usd(UPLIGHTING_ADDON)}, a photo booth from ${usd(PHOTO_BOOTH_ADDON)}, live violin with the DJ starting at ${usd(STARTING_PRICES.duo)}, live piano, and videography in packages. Everything is booked through one contact and one contract.` },
  { q: 'How much is a photo booth with the DJ in NYC?', a: `The photo booth starts at ${usd(PHOTO_BOOTH_ADDON)} added to a DJ booking: 3 hours with an attendant, prints, props and a backdrop. In New York City, delivery, setup and breakdown are included. Outside NYC, travel and labor are quoted, and a photo booth booked without a DJ is quoted separately.` },
  { q: 'How much does uplighting cost?', a: `Uplighting starts at ${usd(UPLIGHTING_ADDON)} for 12 wireless uplights in your colors, added to a DJ booking. It is included in the corporate Signature package (from ${usd(SIG.price)}) together with dance-floor lighting, and Production (from ${usd(PROD.price)}) includes full lighting design.` },
  { q: 'Is sound included?', a: `Yes. Every booking includes a professional sound system sized to the room and two wireless microphones for speeches and awards. The Signature package adds a second sound zone for a dinner room or terrace.` },
  { q: 'Can I add live violin to the DJ?', a: `Yes. Soul Shades is DJ DX with violinist Julie Schatz playing live over the DJ set. DJ and live violin together start at ${usd(STARTING_PRICES.duo)}.` },
  { q: 'Do you offer videography?', a: `Yes, as part of a package. Wedding entertainment packages with professional videography start at ${usd(6200)}, and the corporate Production package (from ${usd(PROD.price)}) includes videography with an edited highlight reel.` },
];

export default function Services() {
  return (
    <LocalLanding
      path="/dj-services-nyc-nj"
      title="DJ Services NYC & NJ: Lighting, Photo Booth & More | DJ DX"
      description={`DJ and MC with sound included, plus uplighting from ${usd(UPLIGHTING_ADDON)}, photo booth from ${usd(PHOTO_BOOTH_ADDON)}, live violin and videography. One team for NYC, NJ and CT.`}
      heroImage="/violin-dj-hero.jpg"
      heroAlt="Julie Schatz plays violin beside a keyboard while DJ DX mixes at a white booth in a bright room with tall windows"
      overline="DJ, sound, lighting, photo booth, live music"
      h1={<>DJ Services in <span>NYC, NJ and CT</span></>}
      answer={<>
        DJ DX books the music and everything around it: DJ and MC with sound and wireless microphones included, uplighting
        from {usd(UPLIGHTING_ADDON)}, a photo booth from {usd(PHOTO_BOOTH_ADDON)}, live violin with the DJ starting
        at {usd(STARTING_PRICES.duo)}, live piano, and videography in packages. One contact and one contract for New York,
        New Jersey and Connecticut.
      </>}
      afterHero={
        <section className="svc" aria-labelledby="svc-title">
          <div className="section-inner">
            <div className="sec-overline"><span className="sec-overline-line" /><span className="sec-label">Everything you can book</span></div>
            <h2 className="sec-title" id="svc-title">Every Service, <span>One Team</span></h2>
            <nav className="svc-jump" aria-label="Jump to a service">
              {SERVICES.map(s => <a key={s.id} href={`#${s.id}`}>{s.name}</a>)}
            </nav>
            <ol className="svc-grid">
              {SERVICES.map(s => (
                <li className="svc-card" id={s.id} key={s.id}>
                  <p className="svc-kicker">{s.kicker}</p>
                  <h3 className="svc-name">{s.name}</h3>
                  <p className="svc-price">{s.price}</p>
                  <p className="svc-body">{s.body}</p>
                  <ul className="svc-points">{s.points.map(p => <li key={p}>{p}</li>)}</ul>
                  {s.link && <Link className="svc-link" to={s.link.to}>{s.link.label} <span aria-hidden="true">→</span></Link>}
                </li>
              ))}
            </ol>
          </div>
        </section>
      }
      localHeading={<>One Team, <span>One Contract</span></>}
      local={<>
        <p style={{ marginBottom: '16px' }}>
          Most events end up with four or five vendors for the entertainment: a DJ, someone for lighting, a photo booth company,
          a musician, a videographer. Each one has its own contract, its own load-in and its own idea of the timeline.
        </p>
        <p style={{ marginBottom: '16px' }}>
          Booked together, it runs as one plan. The lighting matches the music, the photo booth opens when the dance floor does,
          and the violin comes in exactly where the DJ set makes room for it. You have one person to call.
        </p>
        <p>
          Every price is <Link to="/pricing" style={{ color: 'var(--gold)' }}>published</Link>, and the{' '}
          <Link to="/event-dj-cost-nyc-nj-ct#quote-calculator" style={{ color: 'var(--gold)' }}>quote calculator</Link> adds
          uplighting and the photo booth for you.
        </p>
      </>}
      planning={{
        heading: <>Choosing What <span>Your Event Needs</span></>,
        items: [
          ['Start with the room.', 'A loud, tall room needs more from the sound and lighting than a private dining room. Send the venue and guest count first.'],
          ['Count the speeches.', 'Two wireless microphones are included. Tell us about awards, toasts or a band handoff so the run of show is ready.'],
          ['Pick one showpiece.', 'Live violin, a photo booth or full lighting each change how a night feels. Most events need one of them, not all three.'],
          ['Check the venue rules.', 'Some venues limit lighting, haze or where a photo booth can stand. Ask for the vendor packet early.'],
          ['Book the add-ons with the date.', 'Add-ons follow the DJ booking, so the date is held for everything at once.'],
        ],
      }}
      proof={{
        overline: 'Private event, November 21, 2026',
        title: <>DJ and Live Violin <span>at Hutong NYC</span></>,
        image: { src: '/venues/hutong-nyc-dj-dx-booth-private-event.jpg', alt: 'DJ DX behind a glowing violet DJ booth with speakers and a keyboard, beside tall windows at Hutong NYC' },
        body: <>
          <blockquote className="wp-quote"><p>&ldquo;{HUTONG_REVIEW}&rdquo;</p><cite>Event host, private event at Hutong NYC</cite></blockquote>
          <p>DJ DX and violinist Julie Schatz played the night as Soul Shades: sound, microphones, DJ and live violin from one booking.</p>
        </>,
        note: <>Photos and video from the night: <Link to="/venues/hutong-nyc" style={{ color: 'var(--gold)' }}>DJ at Hutong NYC</Link>.</>,
      }}
      included={[
        ['Sound system', 'Sized to the room'],
        ['Wireless microphones', 'Two, for speeches, toasts and awards'],
        ['MC announcements', 'Introductions and run-of-show calls'],
        ['Planning call', 'Timeline, must-play and do-not-play list'],
        ['Paperwork', 'Written contract, certificate of insurance and W-9'],
      ]}
      faq={FAQ}
      links={<>
        More: <Link to="/wedding-dj-nyc-nj" style={{ color: 'var(--gold)' }}>wedding DJ</Link>
        {' · '}<Link to="/corporate-event-dj-nyc-nj-ct" style={{ color: 'var(--gold)' }}>corporate event DJ</Link>
        {' · '}<Link to="/private-party-dj-nyc-nj" style={{ color: 'var(--gold)' }}>private party DJ</Link>
        {' · '}<Link to="/event-dj-cost-nyc-nj-ct" style={{ color: 'var(--gold)' }}>event DJ pricing</Link>
      </>}
      bookingEventType="Corporate Event / Holiday Party"
      calcEvent="corporate"
      formName="services"
      serviceType="DJ, sound, lighting, photo booth and live music for events"
      areaServed={[
        { '@type': 'City', name: 'New York City' },
        { '@type': 'State', name: 'New Jersey' },
        { '@type': 'State', name: 'Connecticut' },
      ]}
      breadcrumb={[{ name: 'Services', path: '/dj-services-nyc-nj' }]}
    />
  );
}

