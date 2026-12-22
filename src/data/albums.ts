// Album pages (/music/<slug>): facts, credits, tracks, videos and photos.
//
// RULES
// - Confirmed facts only. Release dates and ℗ lines come from Apple Music;
//   credits, places and the track order from the owner (December 22, 2026).
// - Artist name DJ DX only. Never a legal name, never in square brackets.
// - Never publish the street address of the home studio (a private home).
// - No gear brands.
// - People in photos are named only as the owner's own file names name them;
//   duo shots say "DJ DX and DJ Madden" without saying who stands where.

export interface AlbumTrack {
  title: string;
  featuring?: string;
  /** 40-second preview; omitted when no audio is on file yet. */
  preview?: string;
  /** Length in seconds, from the master file. */
  seconds?: number;
}

export interface AlbumVideo {
  /** Self-hosted HD file, without .mp4 (from the original 1080p master). */
  file: string;
  /** The same video on YouTube (schema sameAs). */
  youtubeId: string;
  title: string;
  featuring?: string;
  /** "2015-08-28" (YouTube publish date). */
  published: string;
  seconds: number;
  filmedBy: string;
  /** Places seen in the video, in plain words. */
  locations: string[];
  poster: string;
  posterAlt: string;
}

export interface AlbumPhoto {
  /** Path without extension under public/; .jpg and .webp both exist. */
  src: string;
  w: number;
  h: number;
  title: string;
  alt: string;
  /** 'shoot' = the album photo shoot at Mana Contemporary; 'video' = the Shining Stars video shoot. */
  set: 'shoot' | 'video';
}

export interface Album {
  slug: string;
  title: string;
  artist: string;
  producers: string[];
  /** "2015-08-31" */
  released: string;
  phonographic: string;
  genre: string;
  /** Official running time from Apple Music, in minutes. */
  minutes: number;
  cover: string;
  coverAlt: string;
  appleMusic: string;
  recordedAt: string;
  intro: string;
  making: string[];
  tracks: AlbumTrack[];
  videos: AlbumVideo[];
  photos: AlbumPhoto[];
  /** Album-shoot photos shown first, in this order (file names without folder). The rest follow. */
  featured: string[];
  /** Shown as a wide tile in the mosaic so every row ends flush. */
  wide: string[];
  /** Short questions and answers (the "In short" section and FAQPage schema). Facts only. */
  faq: { q: string; a: string }[];
  shoot: { event: string; place: string; date: string; credit: string };
  videoShoot: { event: string; place: string; credit: string };
}

const P = '/music/made-from-scratch/';

export const MADE_FROM_SCRATCH: Album = {
  slug: 'made-from-scratch',
  title: 'Made From Scratch',
  artist: 'DJ DX',
  producers: ['DJ DX', 'DJ Madden'],
  released: '2015-08-31',
  phonographic: '℗ 2015 DJ DX',
  genre: 'Hip-hop',
  minutes: 31,
  cover: `${P}made-from-scratch-album-cover`,
  coverAlt: 'Made From Scratch album cover: DJ DX and DJ Madden sit against a white wall holding vinyl records, under the DJ DX logo',
  appleMusic: 'https://music.apple.com/us/album/made-from-scratch/1037191135',
  recordedAt: "DJ Madden's home studio, Jersey City, New Jersey",
  intro: "Made From Scratch is a hip hop album by DJ DX, produced by DJ DX and DJ Madden and released on August 31, 2015. The whole album was recorded in DJ Madden's home studio in Jersey City, New Jersey.",
  making: [
    "Every track was recorded in DJ Madden's home studio in Jersey City. DJ DX and DJ Madden produced the album together, and DJ Madden is featured on most of it.",
    'The album photos were shot by Alejandra Rincón at Mana Contemporary in Jersey City on August 4, 2015: in its long white hallways, a stairwell full of records, and on the rooftop by the water tower, with the Jersey City skyline behind.',
    'Fernando Redondo filmed both music videos. "So Simple" moves between DJ Madden\'s home studio, at the turntables in front of a wall of records, and the Mana Contemporary rooftop. "Shining Stars" takes the album across the river to Manhattan: Times Square, the Manhattan Bridge walkway with the Brooklyn Bridge and One World Trade Center behind, the subway, then back to Jersey City for the turntable scenes in a white studio at Mana Contemporary.',
  ],
  tracks: [
    { title: 'So Simple', preview: '/previews/mfs-so-simple.mp3', seconds: 162 },
    { title: 'Ninja of Rap', featuring: 'DJ Madden', preview: '/previews/mfs-ninja-of-rap.mp3', seconds: 200 },
    { title: "You Don't Stop", featuring: 'DJ Madden', preview: '/previews/mfs-you-dont-stop.mp3', seconds: 133 },
    { title: 'Tape Pop', featuring: 'DJ Madden, Beast Mode Billy', preview: '/previews/mfs-tape-pop.mp3', seconds: 183 },
    { title: "Don't Worry", featuring: 'DJ Madden', preview: '/previews/mfs-dont-worry.mp3', seconds: 214 },
    { title: 'Bond', featuring: 'DJ Madden', preview: '/previews/mfs-bond.mp3', seconds: 199 },
    { title: "This Ain't Living" },
    { title: 'Shining Stars', featuring: 'DJ Madden', preview: '/previews/mfs-shining-stars.mp3', seconds: 210 },
    { title: 'Twerk It', featuring: 'DJ Madden', preview: '/previews/mfs-twerk-it.mp3', seconds: 171 },
    { title: 'We Love Hip-Hop' },
  ],
  videos: [
    {
      file: '/videos/so-simple-music-video-dj-dx',
      youtubeId: 'sqIUE0M54VE',
      title: 'So Simple',
      published: '2015-08-28',
      seconds: 163,
      filmedBy: 'Fernando Redondo',
      locations: ["DJ Madden's home studio, Jersey City", 'Mana Contemporary rooftop, Jersey City'],
      poster: `${P}so-simple-video-poster.jpg`,
      posterAlt: 'DJ DX and DJ Madden on the Mana Contemporary rooftop, the Jersey City skyline behind them, in the So Simple music video',
    },
    {
      file: '/videos/shining-stars-music-video-dj-dx-dj-madden',
      youtubeId: '00V8Q92N5Ig',
      title: 'Shining Stars',
      featuring: 'DJ Madden',
      published: '2015-12-19',
      seconds: 228,
      filmedBy: 'Fernando Redondo',
      locations: ['Times Square, Manhattan', 'Manhattan Bridge walkway', 'New York City subway', 'A white studio at Mana Contemporary, Jersey City'],
      poster: `${P}shining-stars-video-poster.jpg`,
      posterAlt: 'DJ DX and DJ Madden under the steel arch of the Manhattan Bridge walkway, cables and sky behind, in the Shining Stars music video',
    },
  ],
  shoot: { event: 'Made From Scratch album photo shoot', place: 'Mana Contemporary, Jersey City, New Jersey', date: '2015-08-04', credit: 'Alejandra Rincón' },
  videoShoot: { event: 'Shining Stars music video shoot', place: 'Mana Contemporary, Jersey City, New Jersey', credit: 'Alejandra Rincón' },
  featured: [
    'dj-dx-dj-madden-mana-rooftop-water-tower', 'dj-dx-portrait-mana-contemporary-wall', 'dj-dx-dj-madden-stairwell-records',
    'dj-dx-dj-madden-rooftop-jersey-city-skyline', 'dj-dx-dj-madden-mana-contemporary-hallway', 'dj-madden-portrait-shadow-mana-contemporary-wall',
    'dj-dx-dj-madden-crouching-rooftop-wall', 'dj-dx-shadow-portrait-mana-contemporary', 'dj-dx-dj-madden-stairwell-from-above',
    'dj-dx-dj-madden-close-up-water-tower', 'dj-dx-dj-madden-rooftop-full-length', 'dj-dx-mana-contemporary-long-hallway',
    'dj-dx-dj-madden-rooftop-ledge',
  ],
  wide: ['dj-dx-dj-madden-rooftop-low-angle', 'dj-dx-dj-madden-rooftop-wall-wide'],
  faq: [
    { q: 'Who made Made From Scratch?', a: 'Made From Scratch is a 2015 hip hop album by DJ DX, produced by DJ DX and DJ Madden. DJ Madden is featured on seven of its ten tracks.' },
    { q: 'When was Made From Scratch released?', a: 'August 31, 2015. The album has 10 tracks and runs 31 minutes. It is on Apple Music and Spotify.' },
    { q: 'Where was Made From Scratch recorded?', a: "Every track was recorded in DJ Madden's home studio in Jersey City, New Jersey." },
    { q: 'Who took the album photos?', a: 'Alejandra Rincón photographed the album, including the cover, at Mana Contemporary in Jersey City on August 4, 2015.' },
    { q: 'Who filmed the music videos?', a: 'Fernando Redondo filmed both music videos: So Simple, released August 28, 2015, and Shining Stars featuring DJ Madden, released December 19, 2015.' },
    { q: 'Where was Shining Stars filmed?', a: 'In Manhattan, in Times Square, on the Manhattan Bridge walkway and in the subway, and in Jersey City, in a white studio at Mana Contemporary for the turntable scenes.' },
  ],
  photos: [
    { set: 'shoot', src: `${P}dj-dx-dj-madden-vinyl-records-white-wall`, w: 1800, h: 1200, title: 'Records against the white wall', alt: 'DJ DX and DJ Madden sit on the floor against a white brick wall, one holding a vinyl record, records spread at their feet, Mana Contemporary, Jersey City' },
    { set: 'shoot', src: `${P}dj-dx-dj-madden-mana-rooftop-water-tower`, w: 1800, h: 1200, title: 'By the water tower', alt: 'DJ DX and DJ Madden stand on the Mana Contemporary rooftop in red sneakers, a rusted water tower and a clear blue sky behind them, Jersey City' },
    { set: 'shoot', src: `${P}dj-dx-dj-madden-rooftop-jersey-city-view`, w: 1800, h: 1200, title: 'Over Jersey City', alt: 'DJ DX and DJ Madden lean on the rooftop wall at Mana Contemporary, Jersey City rooftops and towers stretching behind them' },
    { set: 'shoot', src: `${P}dj-dx-dj-madden-mana-contemporary-hallway`, w: 1200, h: 1800, title: 'The long white hallway', alt: 'DJ DX and DJ Madden lean against a glass wall in a long white hallway at Mana Contemporary, their reflections beside them' },
    { set: 'shoot', src: `${P}dj-dx-mana-contemporary-long-hallway`, w: 1200, h: 1800, title: 'End of the hall', alt: 'DJ DX leans on a glass wall in a long white gallery hallway at Mana Contemporary, a figure standing far down the corridor' },
    { set: 'shoot', src: `${P}dj-dx-portrait-mana-contemporary-wall`, w: 1800, h: 1200, title: 'Against the wall', alt: 'DJ DX in aviator sunglasses and a chain leans his head against a white wall at Mana Contemporary, Jersey City' },
    { set: 'shoot', src: `${P}dj-dx-shadow-portrait-mana-contemporary`, w: 1800, h: 1200, title: 'Portrait with shadow', alt: 'DJ DX looks into the camera, his shadow cast large on the wall behind him, inside Mana Contemporary, Jersey City' },
    { set: 'shoot', src: `${P}dj-dx-dj-madden-stairwell-records`, w: 1800, h: 1200, title: 'The stairwell session', alt: 'DJ DX and DJ Madden sit in a white stairwell beside a green railing, vinyl records and sleeves scattered across the floor, Mana Contemporary' },
    { set: 'shoot', src: `${P}dj-dx-dj-madden-rooftop-jersey-city-skyline`, w: 1800, h: 1200, title: 'The skyline behind', alt: 'DJ DX and DJ Madden on the Mana Contemporary rooftop, Jersey City buildings and towers on the horizon behind them' },
    { set: 'shoot', src: `${P}dj-dx-dj-madden-crouching-rooftop-wall`, w: 1800, h: 1200, title: 'Down by the wall', alt: 'DJ DX and DJ Madden crouch side by side in front of a stone rooftop wall in late-day sun at Mana Contemporary, Jersey City' },
    { set: 'shoot', src: `${P}dj-dx-dj-madden-rooftop-ledge`, w: 1800, h: 1200, title: 'On the rooftop ledge', alt: 'DJ DX and DJ Madden lean on a long rooftop ledge under a clear sky at Mana Contemporary, Jersey City' },
    { set: 'shoot', src: `${P}dj-dx-dj-madden-mana-rooftop-portrait`, w: 1077, h: 1800, title: 'Rooftop portrait', alt: 'Full-length portrait of DJ DX and DJ Madden on the Mana Contemporary rooftop, the water tower rising behind them' },
    { set: 'shoot', src: `${P}dj-dx-dj-madden-close-up-water-tower`, w: 1800, h: 1200, title: 'Close-up under the tower', alt: 'Close-up of DJ DX and DJ Madden looking into the camera on the Mana Contemporary rooftop, the water tower above them' },
    { set: 'shoot', src: `${P}dj-dx-dj-madden-stairwell-from-above`, w: 1800, h: 1200, title: 'From the top of the stairs', alt: 'Looking down a white stairwell at Mana Contemporary on DJ DX and DJ Madden, seated on the floor with vinyl records and sleeves around them, a green newel post in front' },
    { set: 'shoot', src: `${P}dj-dx-dj-madden-stairwell-landing-records`, w: 1800, h: 1200, title: 'On the landing', alt: 'DJ DX and DJ Madden sit on a stairwell landing at Mana Contemporary beside a green railing, record sleeves spread across the floor' },
    { set: 'shoot', src: `${P}dj-dx-dj-madden-hallway-shadow`, w: 1800, h: 1200, title: 'Shadows in the hallway', alt: 'DJ DX and DJ Madden in a white Mana Contemporary hallway, one resting a hand on the wall, their shadows falling beside them' },
    { set: 'shoot', src: `${P}dj-madden-smiling-mana-contemporary-hallway`, w: 1800, h: 1200, title: 'DJ Madden in the hallway', alt: 'DJ Madden in a red cap and aviator sunglasses smiles over his shoulder in a bright white hallway at Mana Contemporary, Jersey City' },
    { set: 'shoot', src: `${P}dj-madden-portrait-shadow-mana-contemporary-wall`, w: 1800, h: 1200, title: 'DJ Madden in the afternoon light', alt: 'DJ Madden in a red cap, aviator sunglasses and a gold chain, his shadow on the wall behind him, inside Mana Contemporary, Jersey City' },
    { set: 'shoot', src: `${P}dj-dx-dj-madden-rooftop-low-angle`, w: 1800, h: 1200, title: 'Looking down from the ledge', alt: 'Low-angle shot of DJ DX and DJ Madden at the Mana Contemporary rooftop wall, Jersey City spread out in the haze behind them' },
    { set: 'shoot', src: `${P}dj-dx-dj-madden-water-tower-two-shot`, w: 1800, h: 1200, title: 'Under the water tower', alt: 'DJ DX and DJ Madden side by side in front of the rusted rooftop water tower at Mana Contemporary, a clear blue sky above' },
    { set: 'shoot', src: `${P}dj-dx-dj-madden-water-tower-arms-crossed`, w: 1800, h: 1200, title: 'Arms crossed', alt: 'DJ DX and DJ Madden pose below the Mana Contemporary water tower, one with arms crossed, one with hands clasped, Jersey City' },
    { set: 'shoot', src: `${P}dj-dx-dj-madden-close-up-under-tower`, w: 1800, h: 1200, title: 'Up close', alt: 'Close-up of DJ DX and DJ Madden leaning into the frame on the Mana Contemporary rooftop, the water tower rising behind them' },
    { set: 'shoot', src: `${P}dj-dx-dj-madden-rooftop-wall-wide`, w: 1800, h: 1200, title: 'The wide shot', alt: 'Wide shot of DJ DX and DJ Madden leaning on the long rooftop wall at Mana Contemporary, the water tower at the edge of the frame' },
    { set: 'shoot', src: `${P}dj-dx-dj-madden-rooftop-full-length`, w: 1138, h: 1800, title: 'Full length on the roof', alt: 'Full-length portrait of DJ DX and DJ Madden in red sneakers on the Mana Contemporary rooftop, the water tower behind them' },
    { set: 'shoot', src: `${P}dj-dx-dj-madden-rooftop-tower-portrait`, w: 1200, h: 1800, title: 'Tower behind', alt: 'DJ DX and DJ Madden stand on the Mana Contemporary rooftop, the rusted water tower and blue sky framing them from behind' },
    { set: 'shoot', src: `${P}dj-dx-dj-madden-rooftop-wall-sky-portrait`, w: 1200, h: 1800, title: 'Against the sky', alt: 'DJ DX and DJ Madden stand at the Mana Contemporary rooftop wall under a wide pale-blue sky, Jersey City' },
    { set: 'shoot', src: `${P}dj-dx-dj-madden-crouching-stone-wall-portrait`, w: 1200, h: 1800, title: 'Crouched at the wall', alt: 'DJ DX and DJ Madden crouch in front of a tall stone wall on the Mana Contemporary rooftop, red sneakers in the late-day sun' },
    { set: 'video', src: `${P}dj-dx-turntables-shining-stars-shoot`, w: 1600, h: 1067, title: 'At the turntables', alt: 'DJ DX in a blue Knicks track jacket and headphones works the turntables in a white studio at Mana Contemporary, Jersey City, DJ Madden sitting in the window behind' },
    { set: 'video', src: `${P}dj-dx-dj-madden-turntables-white-studio`, w: 1600, h: 1067, title: 'The two of them at the decks', alt: 'DJ DX and DJ Madden at the turntables in a bright white studio at Mana Contemporary, one in a black number 99 jersey, one in a blue Knicks track jacket' },
    { set: 'video', src: `${P}dj-dx-knicks-cap-portrait-shining-stars-shoot`, w: 1600, h: 1067, title: 'Knicks cap portrait', alt: 'Close portrait of DJ DX in a Knicks cap and blue track jacket by a studio window at Mana Contemporary, Jersey City' },
  ],
};

export const ALBUMS: Album[] = [MADE_FROM_SCRATCH];
export const albumBySlug = (slug: string) => ALBUMS.find(a => a.slug === slug);
