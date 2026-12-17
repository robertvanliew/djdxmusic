import { Link } from 'react-router-dom';
import LocalLanding, { type FaqItem } from '../../components/LocalLanding';
import EventMedia from '../../components/EventMedia';
import { SHOWCASE } from '../../data/showcase';

// /museum-landmark-event-dj-nyc: museum, gala and landmark-room events in NYC.
// Built on proof no other NYC DJ page can copy: Baron Capital's holiday party in
// The Met's Engelhard Court (Dec 16, 2026), NautaDutilh on the 620 Loft & Garden
// rooftop at Rockefeller Center (Jun 2, 2026) and Contentsquare's 1,000+ guest
// CX Circle at The Glasshouse (Oct 13, 2026). Facts match src/data/venues.ts and
// src/data/showcase.ts. Do not name museums DJ DX has not played, and do not
// state any museum's vendor rules as fact: the planning list is framed as what
// to ask the venue. Baron Capital: name only, never link.

const MET = SHOWCASE.find(s => s.id === 'the-met')!;

const FAQ: FaqItem[] = [
  { q: 'Have you DJed at a museum in New York?', a: "Yes. On December 16, 2026, DJ DX played Baron Capital's holiday party in the Charles Engelhard Court at The Metropolitan Museum of Art, performing as Soul Shades with violinist Julie Schatz. The booth stood under the stained-glass windows at the end of the court, across the reflecting pool from the guests." },
  { q: 'How much does a DJ cost for a museum or landmark venue event in NYC?', a: 'Corporate packages are published: Essentials is from $2,800 for up to 5 hours, Signature is from $4,500 with lighting and a second sound zone, and Production is from $8,000 for up to 6 hours with live violin or piano and videography. Travel inside New York City is included.' },
  { q: 'Can you meet a museum or landmark venue\'s vendor requirements?', a: "Yes. Every booking has a written contract, a certificate of insurance issued to match the venue's wording, and a W-9 for vendor setup. Send the venue's vendor packet with load-in times, entrances and end time, and the setup is planned around it." },
  { q: 'Will the DJ setup look right in a room full of art?', a: 'The booth used at The Met and at 620 Loft & Garden is a clean white facade that sits quietly in the room instead of looking like a nightclub rig. Placement is agreed with the venue before the day.' },
  { q: 'How loud is it in a stone, glass or open-air room?', a: 'Sound is tuned to the room. In the Engelhard Court, a tall space of stone, glass and water, it is tuned so music carries without bouncing off every surface. On a rooftop the opposite problem applies: open air outside, a more reflective loft inside. The first hour of a gala or reception stays at a level people can talk over.' },
  { q: 'Can we add live music to a museum gala or reception?', a: 'Yes. Soul Shades pairs the DJ set with live violin from Julie Schatz. At The Met she played among the guests, walking the edge of the reflecting pool, while DJ DX ran the music from the booth across the water. It is included in the Production package.' },
];

const ROOMS: { kind: string; name: string; where: string; date: string; problem: string; answer: string; href: string; img: string; alt: string }[] = [
  {
    kind: 'Museum court',
    name: 'The Met, Charles Engelhard Court',
    where: '1000 Fifth Avenue',
    date: 'December 16, 2026',
    problem: 'A tall room of stone, glass and water, with sculpture on every side and the guests across a reflecting pool from the booth.',
    answer: 'Sound tuned so music carries without bouncing, a white booth under the stained glass, and live violin moving through the crowd.',
    href: '/venues/the-met-engelhard-court',
    img: '/showcase/the-met-thumb.webp',
    alt: 'DJ DX booth under the stained-glass windows of the Engelhard Court at The Met',
  },
  {
    kind: 'Landmark rooftop',
    name: '620 Loft & Garden',
    where: 'Rockefeller Center',
    date: 'June 2, 2026',
    problem: "A rooftop garden above Fifth Avenue facing St. Patrick's Cathedral, with open air outside and a more reflective loft inside.",
    answer: 'Live violin over the DJ set from cocktail hour through the after-party, for a 175-guest law firm reception.',
    href: '/venues/620-loft-garden-rockefeller-center',
    img: '/showcase/nautadutilh-thumb.webp',
    alt: "Julie Schatz on violin beside the DJ booth on the 620 Loft & Garden rooftop, St. Patrick's spires behind",
  },
  {
    kind: 'Glass hall on the Hudson',
    name: 'The Glasshouse',
    where: '660 12th Avenue',
    date: 'October 13, 2026',
    problem: 'Floor-to-ceiling glass and more than 1,000 guests moving from a conference day into an evening reception.',
    answer: 'Sound sized for the full room, with DJ and live violin from 5 to 7 pm as the conference day turned into the evening.',
    href: '/venues/the-glasshouse-hells-kitchen',
    img: '/showcase/contentsquare-thumb.webp',
    alt: "DJ DX at the booth at The Glasshouse during Contentsquare's CX Circle NYC, the Hudson behind",
  },
];

export default function MuseumLandmarkDJ() {
  return (
    <LocalLanding
      path="/museum-landmark-event-dj-nyc"
      title="Museum & Landmark Venue Event DJ NYC | The Met | DJ DX"
      description="DJ for museum galas, holiday parties and landmark venue events in NYC. Played Baron Capital's holiday party at The Met. Live violin option. From $2,800."
      heroImage="/venues/met-engelhard-court-dj-dx-booth-hero.jpg"
      heroAlt="DJ DX in a white shirt at a white DJ booth in the Engelhard Court at The Met, stained-glass windows behind him, a violin on its stand beside the booth and a marble sculpture across the court"
      overline="Museums, galas and landmark venues"
      h1={<>DJ for Museum and Landmark <span>Venue Events in NYC</span></>}
      answer={<>
        DJ DX plays galas, holiday parties and receptions in New York's museums and landmark rooms. In December 2026 he played
        Baron Capital's holiday party in the Engelhard Court at The Metropolitan Museum of Art with violinist Julie Schatz.
        Packages start at $2,800, with a contract, a certificate of insurance matched to the venue and a W-9 ready for the vendor file.
      </>}
      localHeading={<>Rooms That Were Not Built <span>for a Party</span></>}
      local={<>
        <p style={{ marginBottom: '16px' }}>
          A museum court or a landmark hall is a beautiful place to host, and a hard place to play. The surfaces are stone and glass,
          so sound bounces. The art sets the rules for where a booth can stand and how equipment comes in. The guests are often
          clients, donors or a whole company, and the first hour is for conversation, not a dance floor.
        </p>
        <p style={{ marginBottom: '16px' }}>
          So the setup is planned with the venue before the day: where the booth goes, how load-in runs, when the room has to be
          clear. On the night, the music starts under the conversation and builds only when the room is ready. Speeches get a
          clean microphone and a quiet room.
        </p>
        <p>
          Rates are <Link to="/pricing" style={{ color: 'var(--gold)' }}>published</Link>. The <Link to="/planners" style={{ color: 'var(--gold)' }}>planner sheet</Link> has
          the stage plot, power and load-in needs for the venue's events team.
        </p>
      </>}
      planning={{
        heading: <>Planning an Event in a <span>Museum or Landmark Room</span></>,
        items: [
          ["Get the venue's vendor packet first.", 'Load-in window, which entrance and elevator to use, protected areas, and the time the room must be empty. The setup is planned around it.'],
          ['Match the insurance wording.', 'Museums and landmark buildings often name specific additional insureds. The certificate is issued to match, before the event.'],
          ['Agree where the booth stands.', 'Away from the art and the walkways, with a clean look that suits the room. Send a floor plan if the venue has one.'],
          ['Ask about effects.', 'Haze, open flame, confetti and some lighting are restricted in many cultural venues. Check before you plan around them.'],
          ['Plan the first hour for talking.', 'Galas and receptions open with conversation. The music sits under it, then lifts when the room wants it to.'],
          ['Book holiday dates early.', 'Landmark rooms fill first in November and December, and Midtown load-in runs slower in tree season.'],
        ],
      }}
      proof={{
        overline: 'Museum holiday party, December 16, 2026',
        title: <>Baron Capital <span>at The Met</span></>,
        image: { src: '/venues/met-engelhard-court-baron-capital-holiday-party-crowd.jpg', alt: "Party guests under Saint-Gaudens' gilded Diana in the Engelhard Court at The Met, seen from the DJ booth" },
        body: <>
          <p style={{ marginBottom: '16px' }}>
            On December 16, 2026, DJ DX and violinist Julie Schatz played Baron Capital's holiday party in the Charles Engelhard
            Court, the glass-roofed sculpture court in the American Wing of The Metropolitan Museum of Art. They performed as
            Soul Shades.
          </p>
          <p>
            The booth stood under the stained-glass windows at the end of the court, with the reflecting pool in front of it and
            Augustus Saint-Gaudens' gilded Diana above the crowd. Julie played among the guests, walking the edge of the pool,
            while DJ DX ran the music from the booth across the water.
          </p>
        </>,
        note: <>Every photo and clip from the night: <Link to="/venues/the-met-engelhard-court" style={{ color: 'var(--gold)' }}>DJ at The Met, Engelhard Court</Link>.</>,
      }}
      included={[
        ['Sound system', 'Sized and tuned to the room, including hard stone and glass spaces'],
        ['Clean booth', 'A white facade that suits a museum or landmark room'],
        ['Wireless microphones', 'Two, for welcome remarks, toasts and award presentations'],
        ['MC announcements', 'Speaker introductions and run-of-show calls, kept brief'],
        ['Planning call', 'Venue rules, timeline, do-not-play list and how the night should build'],
        ['Clean music', 'Radio edits only, at a volume people can talk over'],
        ['Paperwork', 'Written contract, certificate of insurance matched to the venue, and W-9'],
      ]}
      faq={FAQ}
      links={<>
        More: <Link to="/corporate-event-dj-nyc-nj-ct" style={{ color: 'var(--gold)' }}>corporate event DJ in NYC</Link>
        {' · '}<Link to="/holiday-party-dj-nyc-nj-ct" style={{ color: 'var(--gold)' }}>office holiday party DJ</Link>
        {' · '}<Link to="/violin-dj-duo-nyc-nj" style={{ color: 'var(--gold)' }}>DJ and live violin duo</Link>
        {' · '}<Link to="/law-firm-finance-event-dj-nyc" style={{ color: 'var(--gold)' }}>law firm and finance events</Link>
        {' · '}<Link to="/venues" style={{ color: 'var(--gold)' }}>every venue DJ DX has played</Link>
      </>}
      bookingEventType="Corporate Event / Holiday Party"
      calcEvent="corporate"
      formName="museum_landmark"
      serviceType="Event DJ for museum, gala and landmark venue events"
      areaServed={[
        { '@type': 'City', name: 'New York City' },
        { '@type': 'City', name: 'Manhattan' },
        { '@type': 'City', name: 'Brooklyn' },
        { '@type': 'State', name: 'New Jersey' },
      ]}
      breadcrumb={[
        { name: 'Corporate Event DJ', path: '/corporate-event-dj-nyc-nj-ct' },
        { name: 'Museum and Landmark Venue Events', path: '/museum-landmark-event-dj-nyc' },
      ]}
    >
      {/* ── THE MET: full gallery ── */}
      <section className="wp" aria-labelledby="ml-met-title">
        <div className="section-inner wp-inner">
          <div className="sec-overline"><span className="sec-overline-line" /><span className="sec-label">Inside the Engelhard Court</span></div>
          <div className="wp-top">
            <h2 className="sec-title" id="ml-met-title">The Met, <span>Photos and Video</span></h2>
            <p className="wp-lead">From the night itself. Tap any photo or clip to see it full screen.</p>
          </div>
          <EventMedia items={MET.media} label={`${MET.title} at ${MET.venue}: photos and video`} />
        </div>
      </section>

      {/* ── THREE ROOMS, THREE PROBLEMS ── */}
      <section className="ml" aria-labelledby="ml-rooms-title">
        <div className="section-inner ml-inner">
          <div className="sec-overline"><span className="sec-label">Recent rooms</span></div>
          <h2 className="sec-title" id="ml-rooms-title">Every Room Has <span>Its Own Problem</span></h2>
          <p className="ml-lead">Three recent events, three different rooms. What each one asked for, and how the music answered it.</p>
          <ol className="ml-rooms">
            {ROOMS.map(r => (
              <li className="ml-room" key={r.name}>
                <img className="ml-room-img" src={r.img} alt={r.alt} width={88} height={88} loading="lazy" decoding="async" />
                <div className="ml-room-body">
                  <p className="ml-room-kind">{r.kind} · {r.date}</p>
                  <h3 className="ml-room-name"><Link to={r.href}>{r.name}</Link> <span>{r.where}</span></h3>
                  <dl className="ml-room-dl">
                    <div><dt>The room</dt><dd>{r.problem}</dd></div>
                    <div><dt>The answer</dt><dd>{r.answer}</dd></div>
                  </dl>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </LocalLanding>
  );
}
