// The free tools, grouped the way a planner works. Used by the Free Tools menu
// (SiteNav) and the "More free tools" strip on each tool page.
export type ToolIconName = 'show' | 'qr' | 'poll' | 'price' | 'budget' | 'timeline' | 'date' | 'playlist' | 'entrance' | 'last' | 'dnp';
export interface Tool { label: string; to: string; line: string; icon: ToolIconName }

export const TOOL_GROUPS: { name: string; tools: Tool[] }[] = [
  { name: 'Run the event', tools: [
    { label: 'Live Run of Show', to: '/live-run-of-show', line: 'One timeline, live at the DJ booth', icon: 'show' },
    { label: 'Song Request QR Card', to: '/song-request-qr-code', line: 'Guests scan, save and request songs', icon: 'qr' },
    { label: 'Office Party Music Poll', to: '/office-party-music-poll', line: 'Let the team vote on the music', icon: 'poll' },
  ] },
  { name: 'Plan time and money', tools: [
    { label: 'Instant Price Estimate', to: '/event-dj-cost-nyc-nj-ct#quote-calculator', line: 'What a DJ costs for your event', icon: 'price' },
    { label: 'Holiday Budget Calculator', to: '/office-holiday-party-budget-calculator', line: 'Food, bar, tax and DJ, per guest', icon: 'budget' },
    { label: 'Holiday Party Timeline', to: '/office-holiday-party-run-of-show', line: 'An hour-by-hour plan to start from', icon: 'timeline' },
    { label: 'Check a Date', to: '/open-dates', line: 'Ask DJ DX about your night', icon: 'date' },
  ] },
  { name: 'Choose the songs', tools: [
    { label: 'Wedding Entrance Songs', to: '/wedding-entrance-songs', line: 'Search any song or flip the shelf', icon: 'entrance' },
    { label: 'Last Dance Songs', to: '/last-dance-songs-wedding', line: 'End the night on the right record', icon: 'last' },
    { label: 'Do-Not-Play List', to: '/wedding-do-not-play-list', line: 'Rule songs out before the party', icon: 'dnp' },
    { label: 'Holiday Party Playlist', to: '/office-holiday-party-playlist', line: 'Songs that work for a whole office', icon: 'playlist' },
  ] },
];
export const ALL_TOOLS = TOOL_GROUPS.flatMap(g => g.tools);
