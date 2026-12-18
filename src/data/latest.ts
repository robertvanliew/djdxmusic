import { newsPosts } from '../news';
import { photoGroups, thumbOf, pageForSrc } from './photoPages';
import { videoGroups, videoThumbOf } from './videoPages';

/* "Latest from the booth": the newest dated things on the site, events
   (from the photo and video archives) and news posts, newest first. It fills
   itself: add an event's photos or clips, or publish a news post, and the
   homepage strip moves on with no edit here. */

export type LatestItem = {
  id: string;
  kind: 'Event' | 'News' | 'Release';
  date: string; // ISO, for sorting and <time>
  when: string; // human date
  title: string;
  where?: string;
  href: string;
  image: string;
  photos?: { count: number; href: string };
  clips?: { count: number; href: string };
};

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const human = (iso: string) => {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  return d ? `${MONTHS[m - 1]} ${d}, ${y}` : `${MONTHS[m - 1]} ${y}`;
};

// Smaller files for news images that are only large on disk.
const SMALL: Record<string, string> = { '/releases/get-up.jpg': '/releases/get-up-640.webp' };
const smallImage = (src: string) => {
  const p = pageForSrc(src);
  return p ? thumbOf(p.slug) : SMALL[src] || src;
};

function build(): LatestItem[] {
  const events = new Map<string, LatestItem>();
  for (const g of photoGroups()) {
    if (!g.date || !g.href) continue;
    events.set(g.id, {
      id: g.id,
      kind: 'Event',
      date: g.date,
      when: human(g.date),
      title: g.title,
      where: g.meta.split(' · ')[0],
      href: g.href,
      image: thumbOf(g.photos[0].slug),
      photos: { count: g.photos.length, href: `/photos#${g.photos[0].slug}-set` },
    });
  }
  for (const g of videoGroups()) {
    if (!g.date || !g.href) continue;
    const clips = { count: g.videos.length, href: `/videos#${g.videos[0].slug}-set` };
    const e = events.get(g.id);
    if (e) e.clips = clips;
    else events.set(g.id, {
      id: g.id, kind: 'Event', date: g.date, when: human(g.date), title: g.title,
      where: g.meta.split(' · ')[0], href: g.href, image: videoThumbOf(g.videos[0].slug), clips,
    });
  }
  // A news story about an event that already has a card is left to that card.
  const news: LatestItem[] = newsPosts
    .filter(p => !events.has(`news:${p.slug}`))
    .map(p => ({
      id: `news:${p.slug}`,
      kind: p.category === 'Release' ? 'Release' : 'News',
      date: p.datePublished,
      when: human(p.datePublished),
      title: p.headline,
      href: `/news/${p.slug}`,
      image: smallImage(p.image),
    }));
  return [...events.values(), ...news].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

const ALL = build();
export const latestItems = (n = 4) => ALL.slice(0, n);
