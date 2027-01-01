import { HUTONG_REVIEW, MET_REVIEW } from './quotes';
// Venues DJ DX has played: one entry per /venues/<slug> page, plus the hub at
// /venues and the "Venues DJ DX has played" row on service pages
// (VenuesPlayed in src/components/ProofBlock.tsx).
//
// RULES
// - Only facts that are confirmed: by DJ DX, his public posts, or the venue's
//   own public information. No invented details, crowd sizes or quotes.
// - Private clients are never named (Coral House) unless they said yes.
// - Text supports [link text](/path) links; nothing else is parsed.
// - Adding a venue: add an entry, then add its path to STATIC_ROUTES in
//   scripts/prerender.mjs and to public/sitemap.xml.

export interface VenueSection { h2: string; paras?: string[]; bullets?: string[] }
export interface VenueVideo { src: string; preview?: string; poster: string; name: string; description: string; uploadDate: string; duration: string; w: number; h: number; cap?: string }
export interface Venue {
  slug: string;
  name: string;
  area: string;                 // shown on the hub and in the service-page row
  summary: string;              // one line for the hub and service-page row
  title: string;                // <title>, 60 chars max
  description: string;          // meta description, 160 chars max
  h1: string;
  overline: string;
  address?: { street: string; locality: string; region: string; postalCode: string };
  image?: { src: string; alt: string; caption?: string };
  // Gallery photos live in public/venues/<name>.jpg and .webp; give the base path without extension.
  // `cap` is the short label printed on the gallery tile (falls back to the alt text's first clause).
  // alt: what is in the frame (for screen readers and image search). caption: the editorial line in the viewer.
  photos?: { src: string; alt: string; w: number; h: number; cap?: string; caption?: string; credit?: string | null }[];
  // Self-hosted highlight reel (public/videos). Emitted as VideoObject schema and listed in the video sitemap.
  video?: VenueVideo;
  // More clips for the gallery (muted loops that play on screen, full screen with sound on click). VideoObject schema each.
  videos?: VenueVideo[];
  offer?: string;               // the line under the H1 on a page that leads with its own booking form (src/lib/ownForm.ts)
  intro: string[];
  review?: { text: string; by: string };  // the client's own words from this event
  sections: VenueSection[];
  cta: string;
  bookingEventType: string;
  event?: { name: string; startDate: string };  // only when the date is confirmed
  soulShades?: boolean;         // performed as Soul Shades (DJ DX + Julie Schatz on violin)
  pages: string[];              // service pages that list this venue
}

const CORPORATE = '/corporate-event-dj-nyc-nj-ct';
const HOLIDAY = '/holiday-party-dj-nyc-nj-ct';
const NYE = '/new-years-eve-dj-nyc';

export const VENUES: Venue[] = [
  // The Met, December 16, 2026. Confirmed by DJ DX: Baron Capital's holiday
  // party in the Charles Engelhard Court (American Wing), played as Soul
  // Shades with Julie Schatz. Booked through Scarlett; she and the client
  // cleared naming Baron Capital (2026-12-17): name it, never link it.
  // Room details (glass roof, pool, stained glass, gilded Diana) are only what
  // the owner's photos show; the Diana is Saint-Gaudens'. Guest count, set
  // times and music were not provided, so they are left off. Speech clips
  // (guests and speakers up close) are deliberately not published.
  {
    slug: 'the-met-engelhard-court',
    soulShades: true,
    name: 'The Metropolitan Museum of Art',
    area: 'Upper East Side, Manhattan',
    summary: "Baron Capital's holiday party in the Engelhard Court, with live violin",
    title: "DJ at The Met's Engelhard Court | Holiday Party | DJ DX",
    description: "DJ DX and violinist Julie Schatz (Soul Shades) played Baron Capital's holiday party in the Engelhard Court at The Met on December 16, 2026.",
    h1: 'DJ at The Met, Charles Engelhard Court',
    review: { text: MET_REVIEW, by: 'Client feedback, passed on by the booking agency, December 2026' },
    overline: 'Venue: The Metropolitan Museum of Art, 1000 Fifth Avenue',
    address: { street: '1000 Fifth Ave', locality: 'New York', region: 'NY', postalCode: '10028' },
    offer: 'DJ and live violin for corporate events, weddings and private parties in NYC, the Hamptons, Westchester, NJ and CT.',
    intro: [
      "The Charles Engelhard Court is the glass-roofed sculpture court in the American Wing of The Metropolitan Museum of Art. On December 16, 2026, DJ DX played Baron Capital's holiday party there, performing as Soul Shades, his DJ and live violin duo with Julie Schatz. The booth stood under the stained-glass windows at the end of the court, with the reflecting pool in front of it and Augustus Saint-Gaudens' gilded Diana above the crowd.",
    ],
    sections: [
      {
        h2: "Baron Capital's holiday party",
        paras: [
          "Guests filled the court between the sculptures and the lounge seating around the pool. Julie played live violin among them, walking the edge of the pool, while DJ DX ran the music from the booth across the water.",
          "Julie's side of the night, with her violin clips from the court and a guide to the artworks around the booth, is on the Soul Shades site: [live violin at The Met](https://soulshadesmusic.com/events/live-violin-the-met-engelhard-court).",
          "Planning a company holiday party in a landmark room? See [museum and landmark venue events](/museum-landmark-event-dj-nyc), [holiday party DJ in NYC](/holiday-party-dj-nyc-nj-ct), [corporate event DJ in NYC](/corporate-event-dj-nyc-nj-ct) and [DJ and live violin duo](/violin-dj-duo-nyc-nj).",
        ],
      },
      {
        h2: 'What a museum court needs from the DJ',
        bullets: [
          'Sound tuned for a tall room of stone, glass and water, so music carries without bouncing off every surface.',
          'A clean, white booth that sits quietly in front of the art instead of looking like a nightclub rig.',
          'Music that sits under conversation while guests walk the room, with live violin that can move through the crowd.',
        ],
      },
    ],
    cta: 'Planning a holiday party, gala or company event at The Met or another museum? Send your date, or just the event if you don\'t have one yet, and you will hear back within 24 hours.',
    bookingEventType: 'Corporate Event / Holiday Party',
    photos: [
      // The next three came from the client through the booking agency (Dec 21
      // 2026). Photographer unknown: credited to the agency (owner, Dec 23 2026); never stamp them.
      { src: '/venues/baron-capital-holiday-party-the-met-dj-dx-julie-schatz-violin', alt: "DJ DX, in a white shirt and headphones, smiles behind a white booth while Julie Schatz plays violin beside him, amber lanterns and stained-glass windows behind them", caption: "DJ DX and violinist Julie Schatz (Soul Shades) playing Baron Capital's holiday party in the Engelhard Court, The Met.", w: 2062, h: 1563, cap: 'DJ DX and Julie Schatz', credit: 'Scarlett Entertainment' },
      { src: '/venues/baron-capital-holiday-party-the-met-dj-dx-under-the-loggia', alt: "DJ DX at a white booth beneath a tiled loggia with flower-topped columns, hanging lanterns and three stained-glass windows, two bronze fountain figures in the pool in front", caption: "DJ DX under the loggia of the Charles Engelhard Court, The Met, at Baron Capital's holiday party.", w: 1554, h: 1547, cap: 'Under the loggia', credit: 'Scarlett Entertainment' },
      { src: '/venues/baron-capital-holiday-party-the-met-engelhard-court-set-for-the-party', alt: "The glass-roofed Engelhard Court at night set with green-draped tables among marble and bronze sculptures, the gilded Diana and a lit classical facade beyond", caption: "The Charles Engelhard Court at The Met, set for Baron Capital's holiday party.", w: 2370, h: 1484, cap: 'The court set for the party', credit: 'Scarlett Entertainment' },
      { src: '/venues/met-engelhard-court-dj-dx-booth-by-the-reflecting-pool', alt: "DJ DX at a white booth under three glowing stained-glass landscape windows and painted columns, a winged bronze sculpture rising from the dark reflecting pool in front", caption: "DJ DX's booth at the far end of the Charles Engelhard Court, The Met, across the reflecting pool, for Baron Capital's holiday party.", w: 1800, h: 2400, cap: 'The booth across the pool' },
      { src: '/venues/met-engelhard-court-julie-schatz-violin-soul-shades', alt: "Julie Schatz, seen from behind in a burgundy top, plays violin at the edge of the pool as guests and marble sculptures fill the glass-roofed court", caption: "Julie Schatz of Soul Shades playing live violin among the guests in the Engelhard Court, The Met.", w: 1800, h: 2400, cap: 'Soul Shades in the court' },
      { src: '/venues/met-engelhard-court-baron-capital-holiday-party-crowd', alt: "Party guests gather beneath Saint-Gaudens' gilded Diana on her column, a lit classical facade behind them, seen from the DJ booth's laptop", caption: "Baron Capital's holiday party in the Engelhard Court, The Met, seen from the DJ booth.", w: 1800, h: 2400, cap: 'The party from the booth' },
      { src: '/venues/met-engelhard-court-dj-dx-at-the-decks', alt: "DJ DX in white, headphones on, working the decks at a white booth beside stained glass and a hanging amber lantern", caption: "DJ DX at the decks in the Charles Engelhard Court, The Metropolitan Museum of Art.", w: 1800, h: 2400, cap: 'DJ DX at the decks' },
      { src: '/venues/met-engelhard-court-dj-booth-stained-glass', alt: "Wide view of the white DJ booth framed by tall columns with red-and-gold capitals, stained-glass windows and warm uplighting", caption: "The DJ DX booth beneath the columns and stained glass of the Engelhard Court, The Met.", w: 1800, h: 2400, cap: 'Under the stained glass' },
      { src: '/venues/met-engelhard-court-view-from-the-dj-booth', alt: "A DJ laptop with live waveforms in the foreground, the reflecting pool and fountain beyond, and the gilded Diana above the crowd", caption: "The view from DJ DX's decks across the Engelhard Court at The Met.", w: 1800, h: 2400, cap: 'View from the decks' },
      { src: '/venues/metropolitan-museum-of-art-fifth-avenue-night', alt: "The Met's columned Beaux-Arts facade lit gold at night under a cloudy sky, banners hanging between the columns above the empty steps", caption: "The Metropolitan Museum of Art, 1000 Fifth Avenue, on the night of Baron Capital's holiday party.", w: 1800, h: 2400, cap: '1000 Fifth Avenue' },
    ],
    video: {
      src: '/videos/met-engelhard-court-dj-dx-baron-capital-holiday-party.mp4',
      preview: '/videos/met-engelhard-court-dj-dx-baron-capital-holiday-party-preview.mp4',
      poster: '/videos/met-engelhard-court-dj-dx-baron-capital-holiday-party-poster.jpg',
      name: "DJ DX at the decks, Baron Capital's holiday party at The Met",
      description: "DJ DX at the booth in the Charles Engelhard Court, The Metropolitan Museum of Art, for Baron Capital's holiday party, December 16, 2026.",
      uploadDate: '2026-12-17T12:00:00-05:00',
      duration: 'PT21S',
      w: 1080, h: 1920,
      cap: 'DJ DX at the booth',
    },
    videos: [
      ['met-engelhard-court-julie-schatz-violin', 'Julie Schatz on live violin in the Engelhard Court at The Met', 'Julie Schatz on violin', 'PT23S'],
      ['met-engelhard-court-party-under-diana', "Baron Capital's holiday party under the gilded Diana in the Engelhard Court at The Met", 'Under the Diana', 'PT35S'],
      ['met-engelhard-court-violin-by-the-pool', 'Live violin by the reflecting pool in the Engelhard Court at The Met', 'Violin by the pool', 'PT25S'],
      ['met-engelhard-court-from-the-crowd-to-the-decks', 'From the crowd to the decks in the Engelhard Court at The Met', 'Crowd to the decks', 'PT15S'],
      ['met-engelhard-court-party-by-the-fountain', 'Guests by the fountain at a holiday party in the Engelhard Court at The Met', 'By the fountain', 'PT14S'],
      ['met-engelhard-court-the-booth-under-the-loggia', 'Across the reflecting pool to the DJ DX booth in the Engelhard Court at The Met', 'Across the pool to the booth', 'PT37S'],
      ['met-engelhard-court-guests-among-the-sculptures', 'Guests among the sculptures in the Engelhard Court at The Met', 'Among the sculptures', 'PT14S'],
      ['met-engelhard-court-room-filling-up', 'The Engelhard Court at The Met filling up for a holiday party', 'The court fills up', 'PT16S'],
    ].map(([slug, name, cap, duration]) => ({
      src: `/videos/${slug}.mp4`,
      preview: `/videos/${slug}-preview.mp4`,
      poster: `/videos/${slug}-poster.jpg`,
      name,
      description: `${name}, December 16, 2026.`,
      uploadDate: '2026-12-17T12:00:00-05:00',
      duration,
      // every clip is now encoded at 1080x1920 from the camera originals
      w: 1080, h: 1920,
      cap,
    })),
    event: { name: 'Baron Capital holiday party, Engelhard Court at The Metropolitan Museum of Art', startDate: '2026-12-16' },
    pages: [CORPORATE, HOLIDAY, '/violin-dj-duo-nyc-nj'],
  },
  // Hutong, November 21, 2026. Confirmed by DJ DX: venue, date, private event,
  // Bloomberg Tower (731 Lexington Avenue). Address, "Midtown" and room capacities are quoted from
  // Hutong's own site (hutong-nyc.com, read 2026-11-28). Event type, guest
  // count, room used, music and load-in were not provided, so they are left
  // off; "How the night ran" says only what the footage shows (speeches, then
  // a full dance floor). Client not named (no permission given). All event
  // photos and clips published at the owner's request (2026-11-28), dancing
  // and guest footage included; violinist confirmed as Julie Schatz by the owner (2026-11-28).
  {
    slug: 'hutong-nyc',
    name: 'Hutong',
    area: 'Midtown Manhattan',
    summary: 'Private event, November 21, 2026',
    title: 'Hutong NYC DJ | Private Events in Midtown | DJ DX',
    description: 'DJ DX played a private event at Hutong NYC, 731 Lexington Avenue in Midtown, on November 21, 2026. DJ for private and corporate events at Hutong.',
    h1: 'DJ for Private Events at Hutong NYC',
    review: { text: HUTONG_REVIEW, by: 'Event host, November 21, 2026' },
    overline: 'Venue: Hutong, 731 Lexington Avenue',
    address: { street: '731 Lexington Avenue', locality: 'New York', region: 'NY', postalCode: '10022' },
    intro: [
      'Hutong is the Chinese restaurant at 731 Lexington Avenue in Midtown Manhattan, inside Bloomberg Tower. On November 21, 2026, DJ DX was the DJ for a private event there, playing from a lit booth set up by the tall windows.',
    ],
    sections: [
      {
        h2: 'How the night ran',
        paras: [
          'Guests gathered for speeches on the mic first. Then the music took over, and the floor in front of the bar filled up and stayed full late into the night. Tap any photo or clip above to see it full screen.',
        ],
      },
      {
        h2: 'The spaces at Hutong',
        paras: [
          "Hutong lists several spaces for events on its own site. The Main Dining Room holds up to 150 seated or 200 standing, and The Shanghai Bar & Lounge up to 90 seated or 150 standing. Four private dining rooms on the mezzanine hold up to 70 seated or 90 standing when combined, and full and partial buyouts take groups of 100 to 350. Details are on [Hutong's private dining page](https://www.hutong-nyc.com/private-dining-events/).",
        ],
        bullets: [
          'Before you book, ask the venue which space your group will use, the load-in time and entrance, and any sound limits.',
          'Send those details over and the setup and sound are planned around them.',
        ],
      },
      {
        h2: 'What Hutong suits',
        paras: [
          'With a main dining room for up to 200 standing and a bar and lounge for cocktail receptions, Hutong works for company dinners, holiday parties, client receptions and private celebrations in Midtown. See [corporate event DJ in NYC](/corporate-event-dj-nyc-nj-ct) and [DJ for hire in NYC](/dj-for-hire-nyc).',
        ],
      },
    ],
    cta: 'Planning a private dinner, holiday party or company event at Hutong? Send your date and guest count, and you will hear back within 24 hours.',
    bookingEventType: 'Private Party / Birthday',
    photos: [
      { src: '/venues/hutong-nyc-dj-dx-booth-private-event', alt: "DJ DX behind a booth glowing violet, speakers on stands either side, a carved screen and tall windows of city lights behind", caption: "DJ DX's booth by the windows at a private event at Hutong, Bloomberg Tower.", w: 1800, h: 2400, cap: 'The booth by the windows' },
      { src: '/venues/hutong-nyc-speeches-before-the-dance-floor', alt: "Guests raise their phones as a man in a grey suit speaks on the geometric dance floor under a brass-and-glass chandelier, DJ decks in the corner", caption: "Speeches on the mic before the dancing at a private event at Hutong NYC.", w: 1536, h: 2048, cap: 'Speeches before the dancing' },
      { src: '/venues/hutong-nyc-dj-equipment-load-in', alt: "Black equipment cases, a speaker and a red cable reel staged on Hutong's patterned floor under an octagonal brass chandelier before setup", caption: "Load-in: DJ DX's equipment staged in Hutong's dining room before a private event.", w: 1536, h: 2048, cap: 'Load-in' },
      { src: '/venues/hutong-nyc-bar-dining-room', alt: "Hutong's octagonal bar under a brass-and-glass canopy, staff setting up on a floor inlaid with white geometric lines", caption: "The bar and dining room at Hutong NYC before doors.", w: 1536, h: 2048, cap: 'The bar before doors' },
      { src: '/venues/hutong-nyc-street-entrance-midtown', alt: "Polished steel columns and a lit doorway on a Midtown sidewalk at night, traffic lights glowing down the avenue", caption: "The street entrance to Hutong at 731 Lexington Avenue, Midtown Manhattan.", w: 1536, h: 2048, cap: 'The entrance' },
      { src: '/venues/hutong-nyc-731-lexington-avenue-night', alt: "Bloomberg Tower's curved glass atrium at night, its ribs lit in bands of blue and red above the entrance", caption: "Bloomberg Tower, 731 Lexington Avenue, home of Hutong NYC.", w: 1536, h: 2048, cap: 'Bloomberg Tower' },
    ],
    video: {
      src: '/videos/hutong-nyc-private-event-dj-dx.mp4',
      preview: '/videos/hutong-nyc-private-event-dj-dx-preview.mp4',
      poster: '/videos/hutong-nyc-private-event-dj-dx-poster.jpg',
      name: 'DJ DX at the decks, private event at Hutong NYC',
      description: 'DJ DX mixing at a private event at Hutong, 731 Lexington Avenue, Midtown Manhattan, November 21, 2026.',
      uploadDate: '2026-11-28T12:00:00-05:00',
      duration: 'PT16S',
      w: 720, h: 1280,
      cap: 'DJ DX on the decks',
    },
    videos: [
      ['hutong-nyc-dance-floor-opens', 'The dance floor filling up at a private event at Hutong NYC', 'The dance floor opens', 'PT23S'],
      ['hutong-nyc-dance-floor-by-the-bar', 'Guests dancing in front of the bar at Hutong NYC', 'In front of the bar', 'PT19S'],
      ['hutong-nyc-violin-over-the-dj-set', 'Julie Schatz on live violin over the DJ set beside the booth at Hutong NYC', 'Julie Schatz over the set', 'PT29S'],
      ['hutong-nyc-dance-floor-from-the-booth', 'The dance floor seen from the DJ booth at Hutong NYC', 'From the booth', 'PT18S'],
      ['hutong-nyc-dance-floor-full', 'A full dance floor at a private event at Hutong NYC', 'A full floor', 'PT10S'],
      ['hutong-nyc-dance-floor-late-night', 'Guests dancing late in the night at Hutong NYC', 'Late night', 'PT14S'],
      ['hutong-nyc-guest-dancing-at-the-bar', 'A guest dancing by the bar at Hutong NYC', 'Dancing by the bar', 'PT13S'],
      ['hutong-nyc-view-from-the-booth', 'The view from the DJ booth over the crowd at Hutong NYC', 'View from the booth', 'PT12S'],
      ['hutong-nyc-guests-gather-by-the-booth', 'Guests gathered near the DJ booth at Hutong NYC', 'Guests gather', 'PT12S'],
      ['hutong-nyc-live-moment-by-the-windows', 'Guests filming a live moment by the windows at Hutong NYC', 'A moment by the windows', 'PT12S'],
    ].map(([slug, name, cap, duration]) => ({
      src: `/videos/${slug}.mp4`,
      preview: `/videos/${slug}-preview.mp4`,
      poster: `/videos/${slug}-poster.jpg`,
      name,
      description: `${name}, November 21, 2026.`,
      uploadDate: '2026-11-28T12:00:00-05:00',
      duration,
      w: 720, h: 1280,
      cap,
    })),
    event: { name: 'Private event at Hutong NYC', startDate: '2026-11-21' },
    pages: [CORPORATE],
  },
  {
    slug: 'the-glasshouse-hells-kitchen',
    soulShades: true,
    name: 'The Glasshouse',
    area: "Hell's Kitchen, Manhattan",
    summary: "Contentsquare's CX Circle NYC 2026, 1,000+ guests, with live violin",
    title: 'The Glasshouse NYC DJ | Contentsquare CX Circle 2026 | DJ DX',
    description: "DJ DX and violinist Julie Schatz (Soul Shades) played Contentsquare's CX Circle NYC 2026 at The Glasshouse, 660 12th Avenue, for 1,000+ guests.",
    h1: "DJ at The Glasshouse, Hell's Kitchen",
    overline: 'Venue: The Glasshouse, 660 12th Avenue',
    address: { street: '660 12th Ave', locality: 'New York', region: 'NY', postalCode: '10019' },
    intro: [
      "The Glasshouse is the large event space at 660 12th Avenue in Hell's Kitchen, on the Hudson River side of Midtown, with floor-to-ceiling windows looking out over the water. On October 13, 2026, DJ DX played Contentsquare's CX Circle NYC 2026 there, performing as Soul Shades, his DJ and live violin duo with Julie Schatz, for a crowd of more than 1,000 guests.",
    ],
    sections: [
      {
        h2: "Contentsquare's CX Circle NYC 2026",
        paras: [
          "CX Circle is Contentsquare's customer-experience conference, a one-day event for marketing, product and digital leaders. DJ DX and Julie Schatz played from 5 to 7 pm as the day moved into the evening, with the sun going down over the Hudson behind the DJ booth.",
          "Running a conference, product launch or company event in a large room? See [corporate event DJ in NYC](/corporate-event-dj-nyc-nj-ct) and [DJ and live violin duo](/violin-dj-duo-nyc-nj).",
        ],
      },
      {
        h2: 'What a conference crowd this size needs',
        bullets: [
          'Music that sits under conversation while people are networking, then lifts as the room fills.',
          'Sound sized for a room of 1,000+ guests, set up and tested before doors open.',
          'One point of contact for the music, with live violin available for the reception.',
        ],
      },
    ],
    cta: 'Planning an event at The Glasshouse? DJ DX knows the room. Send your date and guest count, and you will hear back within 24 hours.',
    bookingEventType: 'Corporate Event / Holiday Party',
    photos: [
      { src: '/venues/glasshouse-dj-dx-contentsquare-cx-circle-hells-kitchen', alt: "DJ DX in a white jacket and headphones mixing on a controller at a white counter, a pink sunset sky and Hudson-side towers through the window", caption: "DJ DX at Contentsquare's CX Circle NYC 2026 reception, The Glasshouse, Hell's Kitchen.", w: 1200, h: 1600 },
      { src: '/venues/glasshouse-event-space-hudson-views-hells-kitchen-nyc', alt: "A bright white loft with columns, ceiling rigging and sun pouring through floor-to-ceiling windows as the first guests arrive", caption: "The Glasshouse, 660 12th Avenue, before guests arrived for CX Circle NYC 2026.", w: 1200, h: 1600 },
      { src: '/venues/glasshouse-dj-booth-setup-12th-avenue-nyc', alt: "A Rane mixer and laptop on the white DJ booth in the foreground, the sunlit loft and river-view windows stretching behind", caption: "The DJ DX booth set up for Contentsquare's CX Circle at The Glasshouse.", w: 1200, h: 1600 },
    ],
    video: {
      src: '/videos/glasshouse-contentsquare-cx-circle-2026-dj-dx.mp4',
      poster: '/videos/glasshouse-contentsquare-cx-circle-2026-dj-dx-poster.jpg',
      name: "DJ DX at Contentsquare's CX Circle NYC 2026, The Glasshouse",
      description: "The crowd and the Contentsquare booth at CX Circle NYC 2026, then DJ DX at the decks, at The Glasshouse, 660 12th Avenue, Hell's Kitchen, October 13, 2026.",
      uploadDate: '2026-10-24T12:00:00-04:00',
      duration: 'PT36S',
      w: 720, h: 1280,
    },
    event: { name: "Contentsquare CX Circle NYC 2026 at The Glasshouse", startDate: '2026-10-13' },
    pages: [CORPORATE, '/violin-dj-duo-nyc-nj'],
  },
  {
    slug: 'the-argyle-chelsea',
    soulShades: true,
    name: 'The Argyle',
    area: 'Chelsea, Manhattan',
    summary: "New Year's Eve 2025 and a Recognize company event with Crystal Waters live",
    title: "The Argyle NYC DJ | New Year's Eve & Private Events | DJ DX",
    description: "DJ DX has played The Argyle in Chelsea twice: the lounge's New Year's Eve party and a Recognize company event with Crystal Waters live. Book the same setup.",
    h1: 'DJ at The Argyle, Chelsea',
    overline: 'Venue: The Argyle, 326 7th Avenue',
    address: { street: '326 7th Ave', locality: 'New York', region: 'NY', postalCode: '10001' },
    intro: [
      "The Argyle is the cocktail lounge beneath Markette at 326 7th Avenue in Chelsea, a few blocks south of Madison Square Garden and Penn Station. DJ DX has played the room twice: The Argyle's own New Year's Eve party, and a private company event where he DJed the night and ran the sound for a live performance by house music icon Crystal Waters.",
    ],
    sections: [
      {
        h2: "New Year's Eve at The Argyle",
        paras: [
          "The Argyle booked DJ DX for its New Year's Eve party on December 31, 2025, with Julie Schatz on live violin as Soul Shades. The night built from cocktail-hour soul and R&B into open-format dance sets, then a countdown into midnight and a dance floor that stayed full well past it.",
          "Planning a New Year's Eve party in a lounge or private room? See [New Year's Eve DJ NYC](/new-years-eve-dj-nyc).",
        ],
      },
      {
        h2: 'Recognize company event with Crystal Waters',
        paras: [
          "For a 2025 company event for Recognize, the technology investment firm co-founded by Charles Phillips (former president of Oracle and CEO of Infor), DJ DX handled both the DJ sets and the full sound for Crystal Waters' live performance. That meant one point of contact for the whole night: music before and after her set, and a clean, tuned sound system for a headline vocalist in an intimate lounge.",
          'If your event includes a live performer, a speaker or a toast, DJ DX can supply and run the sound for it. See [corporate event DJ in NYC](/corporate-event-dj-nyc-nj-ct).',
        ],
      },
      {
        h2: 'Soul Shades at The Argyle',
        paras: ['DJ DX has also brought [Soul Shades](https://soulshadesmusic.com/), his duo with Julie Schatz, to The Argyle.'],
      },
      {
        h2: 'Planning notes for The Argyle',
        bullets: [
          'An intimate lounge of about 50 seats: sound is sized to the room, not the guest count, so it is full without being harsh.',
          'A good fit for holiday parties, New Year\'s Eve, after-work company events and private buyouts.',
        ],
      },
    ],
    cta: 'Already booked The Argyle or Markette for your event? DJ DX knows the room. Send your date and you will hear back within 24 hours.',
    bookingEventType: 'Corporate Event / Holiday Party',
    photos: [
      { src: '/venues/argyle-new-years-eve-dance-floor-chelsea', alt: "A packed dance floor under a ceiling of silver and black balloons, a backlit bar glowing behind the crowd, the DJ laptop at the edge of frame", caption: "New Year's Eve 2025 at The Argyle, Chelsea, with DJ DX and Soul Shades.", w: 611, h: 814 },
      { src: '/venues/argyle-crystal-waters-live-chelsea', alt: "A singer in white lit on a low stage in a dark lounge, silhouetted figures and guests around her, the DJ booth in the foreground", caption: "Crystal Waters performing live at a Recognize company event at The Argyle, with sound run by DJ DX.", w: 848, h: 1507 },
      { src: '/venues/argyle-lounge-chelsea-nyc', alt: "An empty lounge in wood and brass: a blue-lit bar with stools, a curved patterned sofa, mustard armchairs and a glowing coffered ceiling", caption: "The Argyle, the cocktail lounge beneath Markette at 326 7th Avenue, Chelsea, before guests arrived.", w: 1600, h: 1200 },
    ],
    video: {
      src: '/videos/argyle-new-years-eve-2025-dj-dx-soul-shades.mp4',
      poster: '/videos/argyle-new-years-eve-2025-dj-dx-soul-shades-poster.jpg',
      name: "New Year's Eve 2025 at The Argyle, Chelsea NYC | DJ DX and Soul Shades",
      description: "Highlights from The Argyle's New Year's Eve party in Chelsea, NYC, December 31, 2025: DJ DX on the decks with Julie Schatz on live violin, and a full dance floor past midnight.",
      uploadDate: '2026-10-07T18:00:00-04:00',
      duration: 'PT44S',
      w: 720, h: 1280,
    },
    event: { name: "New Year's Eve at The Argyle", startDate: '2025-12-31' },
    pages: [NYE, CORPORATE, HOLIDAY],
  },
  {
    slug: '620-loft-garden-rockefeller-center',
    soulShades: true,
    name: '620 Loft & Garden',
    area: 'Rockefeller Center, Manhattan',
    summary: 'Soul Shades rooftop reception for NautaDutilh, June 2, 2026',
    title: '620 Loft & Garden DJ | Rockefeller Center Rooftop | DJ DX',
    description: 'DJ DX and Soul Shades played the 620 Loft & Garden rooftop at Rockefeller Center. DJ with live violin and keys for corporate, holiday and private events.',
    h1: 'DJ at 620 Loft & Garden, Rockefeller Center',
    overline: 'Venue: 620 Loft & Garden, Fifth Avenue',
    address: { street: '620 5th Ave', locality: 'New York', region: 'NY', postalCode: '10020' },
    image: { src: '/nautadutilh-dj-dx-620-loft-garden-nyc.jpg', alt: "DJ DX in a cream shirt and sunglasses beside a white booth with a keyboard on a rooftop garden, St. Patrick's spires and Midtown towers behind", caption: "DJ DX at the NautaDutilh reception on the 620 Loft & Garden rooftop, Rockefeller Center." },
    intro: [
      "620 Loft & Garden is the rooftop garden above Fifth Avenue at Rockefeller Center, facing St. Patrick's Cathedral. On June 2, 2026, DJ DX brought [Soul Shades](https://soulshadesmusic.com/) to the rooftop for a 175-guest reception for the international law firm NautaDutilh: DJ mixing with live violin from Julie Schatz layered on top, from cocktail hour through the after-party.",
    ],
    sections: [
      {
        h2: 'Planning notes for 620 Loft & Garden',
        bullets: [
          'Rooftop garden and indoor loft: plan the sound for open air outside and a more reflective room inside.',
          'Rockefeller Center is the busiest place in New York from late November through New Year\'s. Book holiday dates early and plan load-in around tree-season crowds.',
          'A good fit for holiday parties, client receptions, product launches and private events.',
        ],
      },
      {
        h2: 'DJ solo, or with live violin',
        paras: [
          'Read the [NautaDutilh case study](/work/nautadutilh-620-loft-garden) from this rooftop. Book DJ DX on his own, or add live violin and keys with Soul Shades. See the [violin and DJ duo](/violin-dj-duo-nyc-nj), [office holiday party DJ](/holiday-party-dj-nyc-nj-ct) and [corporate event DJ in NYC](/corporate-event-dj-nyc-nj-ct).',
        ],
      },
    ],
    cta: 'Hosting a holiday party, product launch or private event at 620 Loft & Garden? Send your date and you will hear back within 24 hours.',
    bookingEventType: 'Corporate Event / Holiday Party',
    event: { name: 'NautaDutilh reception with Soul Shades at 620 Loft & Garden', startDate: '2026-06-02' },
    pages: [CORPORATE, HOLIDAY, '/violin-dj-duo-nyc-nj', '/rooftop-party-dj-nyc'],
  },
  {
    slug: 'coral-house-baldwin-ny',
    soulShades: true,
    name: 'Coral House',
    area: 'Baldwin, Long Island',
    summary: 'Private birthday celebration for 300 guests with live violin, 2025',
    title: 'Coral House Baldwin DJ | Long Island Party DJ | DJ DX',
    description: 'DJ DX and violinist Julie Schatz (Soul Shades) played a 300-guest birthday at the Coral House in Baldwin, NY in 2025. Long Island party and birthday DJ.',
    h1: 'DJ at the Coral House, Baldwin NY',
    overline: 'Venue: Coral House, Milburn Lake',
    address: { street: '70 Milburn Ave', locality: 'Baldwin', region: 'NY', postalCode: '11510' },
    intro: [
      "The Coral House is the waterfront event venue on Milburn Lake in Baldwin, on Long Island's South Shore. In 2025 DJ DX played a private birthday celebration there for 300 guests, a family-and-friends crowd that spanned generations, with Julie Schatz on live violin as Soul Shades, his DJ and violin duo.",
      'A room like that is where open-format DJing pays off: classic soul and R&B for the elders, hip-hop and current hits for everyone else, live violin over the mix, and a DJ reading the floor all night instead of one playlist on shuffle.',
    ],
    sections: [
      {
        h2: 'What a Coral House birthday needs',
        bullets: [
          'A DJ who also emcees: entrances, toasts, cake, and the moments the family wants on camera.',
          'Music that works for every age in the room.',
          'Sound sized to the ballroom, set up and tested before guests arrive.',
        ],
      },
      {
        h2: 'Other Long Island events',
        paras: ['DJ DX plays birthdays, milestone parties and weddings across Nassau and Suffolk, solo or with live violin. See [birthday party DJ](/birthday-party-dj-nyc-nj), [private party DJ](/private-party-dj-nyc-nj), [Long Island wedding DJ](/wedding-dj-long-island-ny) and [DJ and violin duo](/violin-dj-duo-nyc-nj).'],
      },
    ],
    cta: 'Celebrating at the Coral House? Send your date and guest count, and you will hear back within 24 hours with availability and pricing.',
    bookingEventType: 'Private Party / Birthday',
    photos: [
      { src: '/venues/coral-house-dj-dx-booth-baldwin-ny', alt: "DJ DX in a cream shirt with headphones around his neck at a booth with keys and a laptop, white wainscoting and chandeliers behind", caption: "DJ DX at his booth for a private birthday at the Coral House, Baldwin, NY.", w: 978, h: 1303 },
      { src: '/venues/coral-house-ballroom-from-dj-booth-baldwin', alt: "The view over a laptop running DJ software, between two speakers, down a long white ballroom of chandeliers and guests dressed in white", caption: "The Coral House ballroom from DJ DX's booth during a 300-guest birthday.", w: 978, h: 1303 },
      { src: '/venues/coral-house-ballroom-baldwin-ny', alt: "A white ballroom with a beamed glass ceiling and crystal chandeliers, round tables set in white, the DJ console in the foreground", caption: "The Coral House ballroom in Baldwin, Long Island, set for a private birthday.", w: 978, h: 1303 },
    ],
    pages: ['/birthday-party-dj-nyc-nj', '/private-party-dj-nyc-nj', '/wedding-dj-long-island-ny'],
  },
  {
    slug: 'culture-lab-lic',
    soulShades: true,
    name: 'Culture Lab LIC',
    area: 'Long Island City, Queens',
    summary: 'Culture Lab Festival, Soul Shades set, October 2024',
    title: 'Culture Lab LIC DJ | Soul Shades Festival Set | DJ DX',
    description: 'DJ DX and Soul Shades played the Culture Lab Festival at Culture Lab LIC in Long Island City, Queens, in October 2024. Festival and outdoor event DJ.',
    h1: 'DJ DX and Soul Shades at Culture Lab LIC, Long Island City',
    overline: 'Venue: Culture Lab LIC, 46th Avenue',
    address: { street: '5-25 46th Ave', locality: 'Long Island City', region: 'NY', postalCode: '11101' },
    intro: [
      'Culture Lab LIC is a nonprofit gallery, performance venue and community hub at 5-25 46th Avenue in Long Island City, Queens, with an outdoor lot that hosts free concerts and festivals. On October 27, 2024, Culture Lab booked DJ DX for the Culture Lab Festival on its outdoor stage, performing as Soul Shades with Julie Schatz on violin and keys for an all-ages, walk-in crowd.',
    ],
    sections: [
      {
        h2: 'What a festival set takes',
        bullets: [
          'Reading a crowd that changes every hour: families in the afternoon, a dance crowd by evening.',
          'Smooth handoffs around live performers, speakers and announcements.',
          'Outdoor-ready sound that carries across the lot without blasting the neighbors.',
        ],
      },
      {
        h2: 'Other arts and community events',
        paras: [
          "DJ DX plays gallery openings, galas, fundraisers and public festivals across NYC and New Jersey. He made the cover of the Jersey Journal's weekend section when he headlined [Groove on Grove](/news/groove-on-grove-jersey-journal) in Jersey City. See [corporate and gala DJ](/corporate-event-dj-nyc-nj-ct) and [house and Jersey Club DJ](/house-jersey-club-dj-nyc-nj).",
        ],
      },
    ],
    cta: 'Running a festival, block party or gala? Send the date and format, and you will hear back within 24 hours. A certificate of insurance and W-9 are available for nonprofits and municipalities.',
    bookingEventType: 'Corporate Event / Holiday Party',
    photos: [
      { src: '/venues/culture-lab-lic-soul-shades-stage', alt: "Julie Schatz plays violin in a camel coat beside DJ DX at a keyboard and controller on an outdoor wooden stage under the Culture Lab LIC sign", caption: "Soul Shades on the Culture Lab LIC stage, Long Island City, Queens.", w: 1261, h: 1392 },
      { src: '/venues/culture-lab-lic-festival-lot-crowd-queens', alt: "A crowd fills a sunny festival lot under orange umbrellas, brick warehouses and a clear blue sky behind", caption: "The festival lot at Culture Lab LIC, Long Island City, October 2024.", w: 977, h: 1302 },
    ],
    video: {
      src: '/videos/culture-lab-lic-soul-shades-2024.mp4',
      poster: '/videos/culture-lab-lic-soul-shades-2024-poster.jpg',
      name: 'Soul Shades live at the Culture Lab Festival, Long Island City (October 2024)',
      description: 'DJ DX and Julie Schatz (Soul Shades) performing on the outdoor stage at Culture Lab LIC, Long Island City, Queens, on October 27, 2024.',
      uploadDate: '2026-10-07T18:00:00-04:00',
      duration: 'PT24S',
      w: 720, h: 1280,
    },
    event: { name: 'Culture Lab Festival', startDate: '2024-10-27' },
    pages: [CORPORATE, '/house-jersey-club-dj-nyc-nj', '/violin-dj-duo-nyc-nj'],
  },
  {
    slug: 'santacruzan-festival-jersey-city',
    name: 'Santacruzan Festival',
    area: 'Manila Avenue, Jersey City',
    summary: '37th Santacruzan & Flores de Mayo Festival, May 2015',
    title: 'Santacruzan Festival Jersey City | DJ DX Live (2015) | DJ DX',
    description: 'DJ DX performed at the 37th Santacruzan & Flores de Mayo Festival on Manila Avenue in Jersey City, May 24, 2015. Video and photos from the stage.',
    h1: 'DJ DX at the Santacruzan Festival, Jersey City',
    overline: 'Festival: Manila Avenue, Jersey City',
    address: { street: 'Manila Ave', locality: 'Jersey City', region: 'NJ', postalCode: '07302' },
    intro: [
      'The Santacruzan & Flores de Mayo Festival is the largest and longest-running Santacruzan celebration on the East Coast, held every May on Manila Avenue in Downtown Jersey City by the Filipino community. On May 24, 2015, at the 37th edition, DJ DX took the stage in his hometown.',
    ],
    sections: [
      {
        h2: 'A Jersey City stage',
        paras: [
          'Jersey City is where DJ DX started DJing in 1998, and its street festivals are where a lot of the city hears live music for the first time each year. The year before, he headlined [Groove on Grove](/news/groove-on-grove-jersey-journal) at the Grove Street PATH Plaza.',
          'Planning an event in Hudson County? See [corporate event DJ in Jersey City](/corporate-event-dj-jersey-city-nj) and [private party DJ](/private-party-dj-nyc-nj).',
        ],
      },
      {
        h2: 'What a street festival set takes',
        bullets: [
          'A set that works for every age on the block, from families to the evening crowd.',
          'Quick changeovers on a shared stage with other performers.',
          'Sound that carries down the street without drowning out the vendors.',
        ],
      },
    ],
    cta: 'Running a street festival, block party or community event in Jersey City? Send the date and format, and you will hear back within 24 hours.',
    bookingEventType: 'Corporate Event / Holiday Party',
    photos: [
      { src: '/venues/santacruzan-festival-jersey-city-2015-stage', alt: "Two performers on an outdoor stage, one at the decks in a cap and one on the mic, under a hand-painted 37th Santacruzan banner", caption: "The 37th Santacruzan and Flores de Mayo Festival stage, Manila Avenue, Jersey City, May 2015.", w: 640, h: 640 },
      { src: '/venues/santacruzan-festival-jersey-city-2015-keys', alt: "DJ DX and a keyboard player working side by side at a long stage table, power lines and a painted festival banner behind them", caption: "DJ DX on stage at the Santacruzan Festival, Jersey City, 2015.", w: 640, h: 640 },
    ],
    video: {
      src: '/videos/santacruzan-festival-jersey-city-2015-dj-dx.mp4',
      poster: '/videos/santacruzan-festival-jersey-city-2015-dj-dx-poster.jpg',
      name: 'DJ DX live at the 37th Santacruzan & Flores de Mayo Festival, Jersey City (May 24, 2015)',
      description: 'DJ DX performing at the 37th Santacruzan & Flores de Mayo Festival on Manila Avenue in Jersey City, NJ, on May 24, 2015.',
      uploadDate: '2026-10-07T19:00:00-04:00',
      duration: 'PT38S',
      w: 568, h: 320,
    },
    event: { name: '37th Santacruzan & Flores de Mayo Festival', startDate: '2015-05-24' },
    pages: ['/corporate-event-dj-jersey-city-nj'],
  },
];

export const venueBySlug = (slug: string) => VENUES.find(v => v.slug === slug);
export const venuesForPage = (path: string) => VENUES.filter(v => v.pages.includes(path));

// Closed venues, shown in the "Past venues" section of /venues and listed in
// the signed passport. Only add venues DJ DX has confirmed.
export interface PastVenue { name: string; area: string; summary: string; period: string | null }
export const PAST_VENUES: PastVenue[] = [
  {
    name: 'Rebel NYC (Club Rebel)',
    area: 'Midtown Manhattan (251 West 30th Street, near Madison Square Garden)',
    summary: 'Three-level Midtown nightclub; DJ DX played there before it closed in April 2013.',
    period: null,
  },
  {
    name: 'LITM',
    area: 'Downtown Jersey City (Newark Avenue)',
    summary: 'Art bar that anchored Downtown Jersey City nightlife for 17 years; DJ DX played there 2007 to 2009.',
    period: '2007/2009',
  },
];
