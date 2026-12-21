import { HUTONG_REVIEW, MET_REVIEW } from './quotes';
import type { Media } from '../components/EventMedia';

// "Where I've Played" on the homepage: recent events as short case studies
// with photos and video (src/components/WherePlayed.tsx). Newest first.
//
// RULES (same as src/data/events.ts and src/data/venues.ts)
// - Only confirmed facts. Clients named only with their OK (Contentsquare,
//   NautaDutilh, Saks Fifth Avenue and Baron Capital are approved; the Hutong
//   client is not). Baron Capital: name only, never link their site.
// - Saks photos are (c) Linsey Kromer: keep `credit` on every one.
// - Keep these in step with the venue and case study pages they link to.

export type Showcase = {
  id: string;
  date: string;
  title: string;
  venue: string;
  sub: string;
  specs: [string, string][];
  href: string;
  hrefLabel: string;
  quote?: { text: string; by: string };
  media: Media[];
  /** 176px square crop for the event picker: public/showcase/<id>-thumb.webp
      (made from the event's first photo or poster; no rights metadata, since
      the Saks frame is Linsey Kromer's). */
  thumb?: string;
};

const V = (name: string) => `/videos/${name}.mp4`;
const P = (name: string) => `/videos/${name}-poster.jpg`;
const VP = (name: string) => `/videos/${name}-preview.mp4`;

const RAW: Showcase[] = [
  {
    id: 'the-met',
    date: 'December 16, 2026',
    title: 'Baron Capital Holiday Party',
    venue: 'The Metropolitan Museum of Art',
    sub: "DJ DX and violinist Julie Schatz played Baron Capital's holiday party in the Charles Engelhard Court, the Met's glass-roofed sculpture court, with the booth under the stained glass and the reflecting pool in front of it.",
    specs: [
      ['Client', 'Baron Capital'],
      ['Venue', 'Charles Engelhard Court, The Met, 1000 Fifth Avenue'],
      ['Event', 'Company holiday party'],
      ['Set', 'DJ with live violin (Soul Shades)'],
    ],
    href: '/venues/the-met-engelhard-court',
    hrefLabel: 'See every photo and clip from The Met',
    quote: { text: MET_REVIEW, by: 'Client feedback, passed on by the booking agency' },
    media: [
      { kind: 'img', src: '/venues/baron-capital-holiday-party-the-met-dj-dx-julie-schatz-violin.jpg', webp: '/venues/baron-capital-holiday-party-the-met-dj-dx-julie-schatz-violin.webp', alt: "DJ DX, in a white shirt and headphones, smiles behind a white booth while Julie Schatz plays violin beside him, amber lanterns and stained-glass windows behind them", caption: "DJ DX and violinist Julie Schatz (Soul Shades) playing Baron Capital's holiday party in the Engelhard Court, The Met.", cap: 'DJ DX and Julie Schatz', credit: null },
      { kind: 'img', src: '/venues/met-engelhard-court-dj-dx-booth-by-the-reflecting-pool.jpg', webp: '/venues/met-engelhard-court-dj-dx-booth-by-the-reflecting-pool.webp', alt: "DJ DX at a white booth under three glowing stained-glass landscape windows and painted columns, a winged bronze sculpture rising from the dark reflecting pool in front", caption: "DJ DX's booth at the far end of the Charles Engelhard Court, The Met, across the reflecting pool, for Baron Capital's holiday party.", cap: 'The booth across the pool', w: 1200, h: 1600 },
      { kind: 'video', src: V('met-engelhard-court-julie-schatz-violin'), preview: VP('met-engelhard-court-julie-schatz-violin'), poster: P('met-engelhard-court-julie-schatz-violin'), alt: 'Julie Schatz on live violin in the Engelhard Court at The Met', cap: 'Julie Schatz on violin' },
      { kind: 'video', src: V('met-engelhard-court-party-under-diana'), preview: VP('met-engelhard-court-party-under-diana'), poster: P('met-engelhard-court-party-under-diana'), alt: "Baron Capital's holiday party under the gilded Diana in the Engelhard Court at The Met", cap: 'Under the Diana' },
      { kind: 'video', src: V('met-engelhard-court-dj-dx-baron-capital-holiday-party'), preview: VP('met-engelhard-court-dj-dx-baron-capital-holiday-party'), poster: P('met-engelhard-court-dj-dx-baron-capital-holiday-party'), alt: 'DJ DX at the booth in the Engelhard Court at The Met', cap: 'DJ DX at the booth' },
      { kind: 'img', src: '/venues/baron-capital-holiday-party-the-met-dj-dx-under-the-loggia.jpg', webp: '/venues/baron-capital-holiday-party-the-met-dj-dx-under-the-loggia.webp', alt: "DJ DX at a white booth beneath a tiled loggia with flower-topped columns, hanging lanterns and three stained-glass windows, two bronze fountain figures in the pool in front", caption: "DJ DX under the loggia of the Charles Engelhard Court, The Met, at Baron Capital's holiday party.", cap: 'Under the loggia', credit: null },
      { kind: 'img', src: '/venues/met-engelhard-court-baron-capital-holiday-party-crowd.jpg', webp: '/venues/met-engelhard-court-baron-capital-holiday-party-crowd.webp', alt: "Party guests gather beneath Saint-Gaudens' gilded Diana on her column, a lit classical facade behind them, seen from the DJ booth's laptop", caption: "Baron Capital's holiday party in the Engelhard Court, The Met, seen from the DJ booth.", cap: 'The party from the booth', w: 1200, h: 1600 },
      { kind: 'img', src: '/venues/met-engelhard-court-dj-booth-stained-glass.jpg', webp: '/venues/met-engelhard-court-dj-booth-stained-glass.webp', alt: "Wide view of the white DJ booth framed by tall columns with red-and-gold capitals, stained-glass windows and warm uplighting", caption: "The DJ DX booth beneath the columns and stained glass of the Engelhard Court, The Met.", cap: 'Under the stained glass' },
      { kind: 'img', src: '/venues/baron-capital-holiday-party-the-met-engelhard-court-set-for-the-party.jpg', webp: '/venues/baron-capital-holiday-party-the-met-engelhard-court-set-for-the-party.webp', alt: "The glass-roofed Engelhard Court at night set with green-draped tables among marble and bronze sculptures, the gilded Diana and a lit classical facade beyond", caption: "The Charles Engelhard Court at The Met, set for Baron Capital's holiday party.", cap: 'The court set for the party', credit: null },
    ],
  },
  {
    id: 'hutong',
    date: 'November 21, 2026',
    title: 'Private Event',
    venue: 'Hutong NYC',
    sub: 'A private event inside Bloomberg Tower in Midtown. Speeches on the mic, then a dance floor that filled the room in front of the bar.',
    specs: [
      ['Event', 'Private event'],
      ['Venue', 'Hutong, Bloomberg Tower, 731 Lexington Avenue'],
      ['Area', 'Midtown Manhattan'],
    ],
    href: '/venues/hutong-nyc',
    hrefLabel: 'See every photo and clip from Hutong',
    quote: { text: HUTONG_REVIEW, by: 'Event host, private event at Hutong NYC' },
    media: [
      { kind: 'video', src: V('hutong-nyc-dance-floor-opens'), preview: VP('hutong-nyc-dance-floor-opens'), poster: P('hutong-nyc-dance-floor-opens'), alt: 'The dance floor filling up at a private event at Hutong NYC', cap: 'The dance floor opens' },
      { kind: 'img', src: '/venues/hutong-nyc-dj-dx-booth-private-event.jpg', webp: '/venues/hutong-nyc-dj-dx-booth-private-event.webp', alt: "DJ DX behind a booth glowing violet, speakers on stands either side, a carved screen and tall windows of city lights behind", caption: "DJ DX's booth by the windows at a private event at Hutong, Bloomberg Tower.", cap: 'The booth by the windows', w: 1200, h: 1600 },
      { kind: 'video', src: V('hutong-nyc-dance-floor-by-the-bar'), preview: VP('hutong-nyc-dance-floor-by-the-bar'), poster: P('hutong-nyc-dance-floor-by-the-bar'), alt: 'Guests dancing in front of the bar at Hutong NYC', cap: 'In front of the bar' },
      { kind: 'video', src: V('hutong-nyc-violin-over-the-dj-set'), preview: VP('hutong-nyc-violin-over-the-dj-set'), poster: P('hutong-nyc-violin-over-the-dj-set'), alt: 'Julie Schatz on live violin over the DJ set beside the booth at Hutong NYC', cap: 'Julie Schatz over the set' },
      { kind: 'video', src: V('hutong-nyc-view-from-the-booth'), preview: VP('hutong-nyc-view-from-the-booth'), poster: P('hutong-nyc-view-from-the-booth'), alt: 'The view from the DJ booth over the dance floor at Hutong NYC', cap: 'View from the booth' },
    ],
  },
  {
    id: 'contentsquare',
    date: 'October 13, 2026',
    title: 'Contentsquare CX Circle NYC',
    venue: 'The Glasshouse',
    sub: "DJ DX and violinist Julie Schatz played the evening reception of Contentsquare's customer-experience conference, as the sun went down over the Hudson behind the booth.",
    specs: [
      ['Client', 'Contentsquare'],
      ['Venue', "The Glasshouse, Hell's Kitchen"],
      ['Guests', '1,000+'],
      ['Set', 'Evening reception, 5 to 7 pm, DJ with live violin'],
    ],
    href: '/venues/the-glasshouse-hells-kitchen',
    hrefLabel: 'Read about The Glasshouse',
    media: [
      { kind: 'img', src: '/venues/glasshouse-dj-dx-contentsquare-cx-circle-hells-kitchen.jpg', webp: '/venues/glasshouse-dj-dx-contentsquare-cx-circle-hells-kitchen.webp', alt: "DJ DX in a white jacket and headphones mixing on a controller at a white counter, a pink sunset sky and Hudson-side towers through the window", caption: "DJ DX at Contentsquare's CX Circle NYC 2026 reception, The Glasshouse, Hell's Kitchen.", cap: 'Sunset over the Hudson', w: 1200, h: 1600 },
      { kind: 'video', src: V('glasshouse-contentsquare-cx-circle-2026-dj-dx'), poster: P('glasshouse-contentsquare-cx-circle-2026-dj-dx'), alt: "The crowd at CX Circle NYC 2026, then DJ DX at the decks, The Glasshouse", cap: 'On the floor during the reception' },
      { kind: 'img', src: '/venues/glasshouse-event-space-hudson-views-hells-kitchen-nyc.jpg', webp: '/venues/glasshouse-event-space-hudson-views-hells-kitchen-nyc.webp', alt: "A bright white loft with columns, ceiling rigging and sun pouring through floor-to-ceiling windows as the first guests arrive", caption: "The Glasshouse, 660 12th Avenue, before guests arrived for CX Circle NYC 2026.", cap: 'The Glasshouse, 660 12th Avenue', w: 1200, h: 1600 },
      { kind: 'img', src: '/venues/glasshouse-dj-booth-setup-12th-avenue-nyc.jpg', webp: '/venues/glasshouse-dj-booth-setup-12th-avenue-nyc.webp', alt: "A Rane mixer and laptop on the white DJ booth in the foreground, the sunlit loft and river-view windows stretching behind", caption: "The DJ DX booth set up for Contentsquare's CX Circle at The Glasshouse.", cap: 'The booth', w: 1200, h: 1600 },
    ],
  },
  {
    id: 'ls-power',
    date: 'September 2026',
    title: 'LS Power',
    venue: 'Their Midtown Office',
    sub: "An in-office reception in LS Power's own Midtown event space, floor-to-ceiling windows over the city. Full DJ setup and sound brought onto a working office floor, opening with house and soul at talking volume and building into an open dance floor.",
    specs: [
      ['Client', 'LS Power'],
      ['Venue', 'Their own event space, Midtown Manhattan'],
      ['Event', 'In-office corporate reception'],
      ['Set', 'House and soul into an open dance floor'],
    ],
    href: '/corporate-event-dj-nyc-nj-ct',
    hrefLabel: 'See corporate event DJ in NYC',
    quote: { text: 'The music selection was well suited for the event, you read the crowd perfectly, and everyone had a great time.', by: 'Senior Office Manager, LS Power' },
    media: [
      { kind: 'img', src: '/corporate-dj-manhattan-office-party-nyc.jpg', alt: "DJ DX in a plaid shirt and headphones mixing at a white booth, brass pendant lamps above and glass walls onto the Midtown skyline", caption: "DJ DX at LS Power's in-office reception, Midtown Manhattan.", cap: 'Skyline behind the booth' },
      { kind: 'video', src: V('corporate-dj-manhattan-office-party-nyc'), poster: '/corporate-dj-manhattan-office-party-nyc-poster.jpg', alt: 'Highlights from the LS Power office party in Midtown Manhattan', cap: 'Office party highlights' },
      { kind: 'img', src: '/corporate-event-dj-booth-manhattan-nyc.jpg', alt: "Through a clear booth panel and past a speaker stand, DJ DX sets up in a bright office event space with a large screen on the wall", caption: "The DJ DX booth set up in LS Power's event space, Midtown Manhattan.", cap: 'The booth' },
      { kind: 'img', src: '/corporate-event-venue-manhattan-skyline-nyc.jpg', alt: "A curved white bar with candles in front of floor-to-ceiling windows framing Midtown towers, guests gathering by the glass", caption: "LS Power's event space with skyline views, Midtown Manhattan.", cap: 'The room before doors' },
    ],
  },
  {
    id: 'saks',
    date: 'August 2026',
    title: 'Saks Fifth Avenue',
    venue: 'Water Mill Estate',
    sub: "A private estate evening for Saks Fifth Avenue with a Jared Lehr jewelry showcase, a portion of sales supporting St. Jude. A golden-hour set under a sailcloth tent that turned into a dance floor after dark.",
    specs: [
      ['Client', 'Saks Fifth Avenue'],
      ['Venue', 'Private estate, Water Mill, NY'],
      ['Event', 'Jared Lehr jewelry showcase'],
      ['Set', 'Golden hour through a late dance floor'],
    ],
    href: '/work/saks-fifth-avenue-water-mill',
    hrefLabel: 'Read the Saks case study',
    media: [
      { kind: 'img', src: '/saks-dj-dx-dancefloor-water-mill-hamptons.jpg', alt: "A woman in a white gown dances with a little girl in a pink tutu under a white tent, DJ DX at the lit booth behind them", caption: "Dancing under the tent at a Saks Fifth Avenue private estate event, Water Mill.", cap: 'Packed floor under the tent', credit: 'Linsey Kromer', w: 1400, h: 2099 },
      { kind: 'video', src: V('saks-watermill-djing-clip'), poster: '/saks-watermill-video-poster.jpg', alt: 'DJ DX djing under a sailcloth tent at a Saks Fifth Avenue private estate event in Water Mill, New York', cap: 'Live on the decks' },
      { kind: 'img', src: '/saks-golden-hour-tent-water-mill-hamptons.jpg', alt: "A peaked sailcloth tent glowing at dusk on a striped lawn, pastel lounge seating beside it and dark trees against a violet sky", caption: "Golden hour at a Saks Fifth Avenue private estate event, Water Mill.", cap: 'Golden hour', credit: 'Linsey Kromer', w: 1400, h: 933 },
      { kind: 'img', src: '/saks-jared-lehr-showcase-water-mill-hamptons.jpg', alt: "Guests browse jewelry on white pedestals beneath a sailcloth tent, tall floral arrangements and string lights overhead", caption: "The Jared Lehr jewelry showcase at a Saks Fifth Avenue private estate event, Water Mill.", cap: 'The Jared Lehr showcase', credit: 'Linsey Kromer', w: 1400, h: 934 },
      { kind: 'img', src: '/saks-tent-night-water-mill-hamptons.jpg', alt: "The sailcloth tent lit warm against a deep blue night sky, a modern glass house and striped lawn beside it", caption: "The tent after dark at a Saks Fifth Avenue private estate event, Water Mill.", cap: 'After dark', credit: 'Linsey Kromer', w: 1400, h: 934 },
    ],
  },
  {
    id: 'nautadutilh',
    date: 'June 2, 2026',
    title: 'NautaDutilh Reception',
    venue: '620 Loft & Garden',
    sub: "A 175-guest law firm reception on the rooftop at Rockefeller Center, St. Patrick's Cathedral behind the booth. DJ DX on the decks with Julie Schatz on live violin, cocktail hour through the after-party.",
    specs: [
      ['Client', 'NautaDutilh New York P.C.'],
      ['Venue', '620 Loft & Garden, Rockefeller Center'],
      ['Guests', '175'],
      ['Set', 'DJ with live violin, cocktail hour to after-party'],
    ],
    href: '/work/nautadutilh-620-loft-garden',
    hrefLabel: 'Read the NautaDutilh case study',
    quote: { text: "Your performance set the tone for our event, and the addition of the violin amplified our guests' experience and made the evening memorable.", by: 'Anna Naraine, NautaDutilh New York P.C.' },
    media: [
      { kind: 'img', src: '/nautadutilh-violin-skyline-nyc.jpg', alt: "Julie Schatz in a black-and-white zebra-print dress plays violin beside a white DJ booth and keyboard, St. Patrick's Gothic spires rising behind", caption: "Live violin over the DJ set on the 620 Loft & Garden rooftop, NautaDutilh reception.", cap: 'Live violin, skyline behind', w: 1600, h: 2133 },
      { kind: 'video', src: V('nautadutilh-rooftop-night-nyc'), poster: '/nautadutilh-rooftop-night-poster.jpg', alt: 'The rooftop setup at night, Manhattan skyline, NautaDutilh reception at 620 Loft & Garden', cap: 'After dark on the rooftop' },
      { kind: 'img', src: '/nautadutilh-dj-dx-620-loft-garden-nyc.jpg', alt: "DJ DX in a cream shirt and sunglasses beside a white booth with a keyboard on a rooftop garden, St. Patrick's spires and Midtown towers behind", caption: "DJ DX at the NautaDutilh reception on the 620 Loft & Garden rooftop, Rockefeller Center.", cap: 'DJ DX at the booth', w: 1600, h: 2133 },
      { kind: 'img', src: '/nautadutilh-dj-booth-cathedral-nyc.jpg', alt: "DJ DX, headphones pressed to one ear, at a laptop on the booth while suited guests gather on the rooftop steps beside a white tent", caption: "DJ DX at the booth during the NautaDutilh rooftop reception, Rockefeller Center.", cap: "St. Patrick's Cathedral", w: 1920, h: 720 },
    ],
  },
];

// Every photo and clip carries where and when it was taken, for the viewer's
// credit line (Lightbox) and the rights data (src/lib/mediaRights.ts).
export const SHOWCASE: Showcase[] = RAW.map(s => {
  const venue = s.specs.find(([k]) => k === 'Venue')?.[1] ?? s.venue;
  return {
    ...s,
    thumb: s.thumb ?? `/showcase/${s.id}-thumb.webp`,
    media: s.media.map(m => ({ ...m, ctx: m.ctx ?? `show:${s.id}`, event: m.event ?? s.title, place: m.place ?? venue, date: m.date ?? s.date })),
  };
});
