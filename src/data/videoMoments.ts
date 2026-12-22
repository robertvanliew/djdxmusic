/* Key moments for the watch pages (/videos/<slug>): [start second, label].
   Each label names only what is on screen at that point, checked frame by
   frame against the clip. No gear brands. Google shows key moments only for
   videos of 30 seconds or more, and no two moments may share a start time;
   VideoPage.tsx skips clips shorter than that. The page links each moment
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
};

export type Moment = { start: number; end: number; label: string };

/** Moments with end times, or [] when the clip is too short or has none. */
export function momentsFor(slug: string, seconds?: number): Moment[] {
  const list = VIDEO_MOMENTS[slug];
  if (!list || !seconds || seconds < MIN_SECONDS_FOR_MOMENTS) return [];
  const end = Math.floor(seconds);
  return list
    .filter(([s]) => s < end)
    .map(([start, label], i, a) => ({ start, label, end: i + 1 < a.length ? a[i + 1][0] : end }));
}
