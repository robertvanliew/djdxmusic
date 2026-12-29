/* Key moments, marked on the wave of every player (Wave.tsx) and listed on the
   watch pages (/videos/<slug>): [start second, label].
   Each label names only what is on screen at that point, checked frame by
   frame against the clip. No gear brands. Google shows key moments only for
   videos of 30 seconds or more, and no two moments may share a start time;
   clipMoments() skips shorter clips. The page links each moment
   as /videos/<slug>?t=<seconds>, and the player starts there. */

export const MIN_SECONDS_FOR_MOMENTS = 30;

export const VIDEO_MOMENTS: Record<string, [number, string][]> = {
  'dj-dx-hourglass-sessions-highlight': [
    [0, 'Headphones on, close up'],
    [12, 'Wide shot of the booth'],
    [24, 'Working the mix'],
    [40, 'Cueing the next track'],
    [64, 'Hands on the mixer'],
  ],
  'dj-dx-metaverse-hourglass-sessions': [
    [0, 'Opening close-up'],
    [5, 'Hands on the decks'],
    [25, 'Wide shot of the full setup'],
    [40, 'Feeling the groove'],
    [52, 'Closing on the jog wheels'],
  ],
  'argyle-new-years-eve-2025-dj-dx-soul-shades': [
    [0, 'Julie Schatz on live violin'],
    [5, 'The dance floor under the balloons'],
    [15, 'The view from the DJ booth'],
    [27, 'The room in full swing'],
  ],
  'met-engelhard-court-the-booth-under-the-loggia': [
    [0, 'Walking into the Engelhard Court'],
    [5, 'The fountain and reflecting pool'],
    [20, 'Across the pool to the booth'],
    [27, 'DJ DX at the decks under the loggia'],
  ],
  'met-engelhard-court-party-under-diana': [
    [0, 'Julie Schatz on violin by the pool'],
    [5, 'Guests around the reflecting pool'],
    [17, 'The gilded Diana above the party'],
    [27, 'The fountain'],
  ],
  'glasshouse-contentsquare-cx-circle-2026-dj-dx': [
    [0, 'Attendees fill the floor'],
    [7, 'Conference booths'],
    [15, 'DJ DX at the booth by the windows'],
    [20, 'Across the event space'],
    [27, 'Mixing as the sun sets over the Hudson'],
  ],
  'saks-watermill-howdeepisyourlove': [
    [0, 'The DJ booth under the tent'],
    [10, 'Guests mingle under the tent'],
    [15, 'Back at the booth'],
    [30, 'Front view of the booth'],
  ],
  'saks-watermill-djset-camelphat-robertmiles': [
    [0, 'The DJ booth under the tent'],
    [10, 'The lounge seating'],
    [15, 'The estate lawn at dusk'],
    [22, 'Back to the booth'],
  ],
  'hutong-nyc-dance-floor-by-the-bar': [
    [0, 'Dancing in front of the bar'],
    [9, 'Across the floor to the windows'],
    [11, 'Back to the bar'],
  ],
  'hutong-nyc-dance-floor-from-the-booth': [
    [0, 'The dance floor from the booth'],
    [9, 'Over the DJ laptop'],
    [11, 'Back to the floor'],
  ],
  'hutong-nyc-dance-floor-late-night': [
    [0, 'Guests on the dance floor'],
    [3, 'Over the DJ laptop'],
    [6, 'Back to the dancing'],
    [10, 'Behind the decks'],
  ],
  'hutong-nyc-dance-floor-opens': [
    [0, 'On the dance floor'],
    [10, 'From behind the laptop'],
    [17, 'Turntable and mixer'],
    [21, 'Back to the dancing'],
  ],
  'hutong-nyc-guest-dancing-at-the-bar': [
    [0, 'By the bar'],
    [1, 'A guest takes the floor'],
    [10, 'Arms in the air'],
  ],
  'hutong-nyc-guests-gather-by-the-booth': [
    [0, 'Guests in front of the booth'],
    [4, 'Toward the windows'],
    [8, 'Back across the room'],
  ],
  'hutong-nyc-live-moment-by-the-windows': [
    [0, 'Guests gather by the windows'],
    [2, 'Phones in the air'],
    [8, 'Under the hanging lights'],
  ],
  'hutong-nyc-private-event-dj-dx': [
    [0, 'DJ DX at the booth'],
    [3, 'The dance floor'],
    [7, 'Back to the decks'],
    [11, 'Over the decks to the crowd'],
  ],
  'hutong-nyc-view-from-the-booth': [
    [0, 'The crowd from the booth'],
    [7, 'DJ DX films the room'],
    [9, 'Back over the decks'],
  ],
  'hutong-nyc-violin-over-the-dj-set': [
    [0, 'Close on Julie Schatz'],
    [8, 'Around the booth'],
    [12, 'Violin and booth together'],
    [25, 'Closer on Julie'],
  ],
  'met-engelhard-court-dj-dx-baron-capital-holiday-party': [
    [0, 'Across the reflecting pool'],
    [6, 'Up to the booth'],
    [11, 'DJ DX in the mix'],
    [17, 'Out to the party'],
  ],
  'met-engelhard-court-from-the-crowd-to-the-decks': [
    [0, 'The party across the pool'],
    [2, 'The gilded Diana'],
    [5, 'The reflecting pool'],
    [9, 'DJ DX at the decks'],
    [13, 'Back to the court'],
  ],
  'met-engelhard-court-guests-among-the-sculptures': [
    [0, 'Across the pool'],
    [2, 'Guests among the sculptures'],
    [9, 'The fountain'],
    [12, 'DJ DX at the decks'],
  ],
  'met-engelhard-court-julie-schatz-violin': [
    [0, 'Julie Schatz on violin'],
    [8, 'Facing the court'],
    [11, 'Close on the violin'],
    [19, 'The court and the Diana'],
  ],
  'met-engelhard-court-party-by-the-fountain': [
    [0, 'Guests under the gilded Diana'],
    [3, 'The fountain'],
    [9, 'Sculptures across the court'],
    [13, 'DJ DX at the decks'],
  ],
  'met-engelhard-court-room-filling-up': [
    [0, 'Guests by the tables'],
    [6, 'Sculptures in the court'],
    [10, 'Julie Schatz on violin'],
    [12, 'Over the DJ laptop'],
    [13, 'The reflecting pool'],
  ],
  'met-engelhard-court-violin-by-the-pool': [
    [0, 'Julie Schatz on violin'],
    [6, 'Close on the violin'],
    [15, 'The party behind her'],
    [21, 'Out to the pool'],
  ],
  'nautadutilh-rooftop-night-nyc': [
    [0, 'The booth after dark'],
    [6, 'DJ DX at the decks'],
    [12, 'DJ DX from the side'],
    [15, 'Out to the guests'],
  ],
  'saks-watermill-djing-clip': [
    [0, 'The booth from the side'],
    [12, 'DJ DX from the front'],
  ],
  'culture-lab-lic-soul-shades-2024': [
    [0, 'Julie Schatz on keys'],
    [4, 'DJ DX across the stage'],
    [7, 'Violin over the set'],
  ],
  'corporate-dj-manhattan-office-party-nyc': [
    [0, 'The office event space'],
    [4, 'The catering table'],
    [8, 'DJ DX at the booth'],
    [24, 'The room after dark'],
  ],
  'santacruzan-festival-jersey-city-2015-dj-dx': [
    [0, 'Live on the festival stage'],
    [29, 'A hand up to the crowd'],
  ],
  'so-simple-music-video-dj-dx': [
    [0, 'Opening'],
    [8, 'Close up by the window'],
    [14, 'On the rooftop'],
    [18, 'In the kitchen'],
    [42, 'Hands on the turntable'],
    [50, 'At the decks by the record wall'],
    [67, 'On the couch'],
    [89, 'The rooftop at dusk'],
    [111, 'Back to the turntable'],
    [143, 'Last time on the rooftop'],
  ],
  'shining-stars-music-video-dj-dx-dj-madden': [
    [0, 'Opening'],
    [2, 'On a city street'],
    [7, 'The subway platform'],
    [24, 'By the bridge fence'],
    [29, 'In the studio'],
    [66, 'Under the bridge arch'],
    [114, 'Under the marquee lights'],
    [143, 'On the steps'],
    [180, 'City streets by day'],
    [222, 'DJ DX at the decks'],
  ],
};

export type Moment = { start: number; end: number; label: string };

/** Moments with end times, or [] when the clip has none. */
export function momentsFor(slug: string, seconds?: number): Moment[] {
  const list = VIDEO_MOMENTS[slug];
  if (!list || !seconds) return [];
  const end = Math.floor(seconds);
  return list
    .filter(([s]) => s < end)
    .map(([start, label], i, a) => ({ start, label, end: i + 1 < a.length ? a[i + 1][0] : end }));
}

/** The same, for Google's Clip markup: [] when the clip is under 30 seconds. */
export const clipMoments = (slug: string, seconds?: number): Moment[] =>
  seconds && seconds >= MIN_SECONDS_FOR_MOMENTS ? momentsFor(slug, seconds) : [];
