// Times and sky colors for the run of show (ShowPage.tsx, NightLine.tsx).
// Minutes count from noon-day midnight; anything before 6 AM belongs to the
// same night, so 1 AM sorts after 11 PM.

/** "730", "7:30pm", "19:30", "7" -> minutes, or null if it isn't a time. */
export function toMinutes(text: string, after?: number | null): number | null {
  const m = /^\s*(\d{1,2})(?:[:.]?(\d{2}))?\s*([ap])?\.?\s*m?\.?\s*$/i.exec(text);
  if (!m) return null;
  let h = +m[1]; const min = +(m[2] || 0), p = m[3]?.toLowerCase();
  if (h > 24 || min > 59 || (p && (h > 12 || h === 0))) return null;
  if (p === 'p' && h < 12) h += 12;
  else if (p === 'a' && h === 12) h = 0;
  else if (!p && h > 0 && h < 12) h += 12;                                  // events: 7 means 7 PM
  else if (!p && h === 12 && after != null && after >= 17 * 60) h = 24;     // 12 after dinner is midnight
  const t = h * 60 + min;
  return t < 360 ? t + 1440 : t;
}
export const sayTime = (t: number) => {
  const d = ((t % 1440) + 1440) % 1440, h = Math.floor(d / 60);
  return `${h % 12 || 12}:${String(d % 60).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};

// Roughly when the sun sets in New York on that date. Only used for color.
export function duskOf(date: string): number {
  const d = new Date(`${date}T12:00:00Z`);
  if (Number.isNaN(+d)) return 1080;
  const day = (+d - Date.UTC(d.getUTCFullYear(), 0, 1)) / 864e5;
  return Math.round(1075 + 78 * Math.sin((2 * Math.PI * (day - 81)) / 365)) + (day > 68 && day < 305 ? 60 : 0);
}
const SKY: [number, number, number, number][] = [
  [-300, 34, 92, 138], [-130, 64, 96, 130], [-50, 166, 96, 30], [0, 178, 74, 38], [50, 160, 52, 74], [110, 112, 46, 116], [190, 62, 50, 142], [300, 34, 46, 122], [460, 24, 34, 92],
];
export function skyAt(t: number, dusk: number): string {
  const x = t - dusk;
  let i = 0;
  while (i < SKY.length - 2 && x > SKY[i + 1][0]) i++;
  const a = SKY[i], b = SKY[i + 1], k = Math.min(1, Math.max(0, (x - a[0]) / (b[0] - a[0])));
  return `rgb(${[1, 2, 3].map(n => Math.round(a[n] + (b[n] - a[n]) * k)).join(' ')})`;
}

/** Winter nights start after dark, so the first moment always gets the sunset. */
export const duskFor = (date: string, from: number) => Math.max(duskOf(date), from + 10);

/** Where each moment sits. Ones without a time share the gap between neighbors. */
export function placeMoments(times: string[]): { at: (number | null)[]; x: number[]; from: number; to: number } {
  const at: (number | null)[] = [];
  let last: number | null = null;
  for (const t of times) { const v = toMinutes(t, last); at.push(v); if (v !== null) last = v; }
  const known = at.filter((v): v is number => v !== null);
  let from = known.length ? Math.min(...known) : 1080, to = known.length ? Math.max(...known) : 1440;
  // Leave room at the ends for moments that have no time yet
  if (at.length && at[0] === null) from -= 60;
  if (at.length && at[at.length - 1] === null) to += 60;
  if (to - from < 180) to = from + 180;
  const pos = at.map((v, i) => {
    if (v !== null) return v;
    let p = i - 1, n = i + 1;
    while (p >= 0 && at[p] === null) p--;
    while (n < at.length && at[n] === null) n++;
    const lo = p >= 0 ? at[p]! : from, hi = n < at.length ? at[n]! : to;
    return lo + ((hi - lo) * (i - p)) / (n - p);
  });
  return { at, x: pos.map(v => (v - from) / (to - from)), from, to };
}

/** A Serato name or any Serato playlist link -> the link we listen to. */
export function seratoLink(text: string): string | null {
  const t = text.trim().replace(/^@/, '');
  const m = /^(?:https?:\/\/)?(?:www\.)?serato\.com\/playlists\/([\w.:-]+)(?:\/([\w.-]+))?\/?(?:[?#].*)?$/i.exec(t);
  if (m) return `https://serato.com/playlists/${m[1]}/${m[2] || 'live'}`;
  return /^(?:id:\d+|[\w.-]{2,40})$/i.test(t) ? `https://serato.com/playlists/${t}/live` : null;
}
