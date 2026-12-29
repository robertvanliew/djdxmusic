// One source for who owns every photo and video on the site, and how that is
// stated: the Wikipedia-style credit line in the full-screen viewer, the
// ImageObject / VideoObject schema (Google's image-licence fields), and the
// /media-license page. The same facts are embedded in the files themselves
// (IPTC/XMP in photos, copyright tags in videos) by scripts/embed-rights.mjs.
//
// RULES
// - The rights holder is the artist name "DJ DX" only, never a legal name.
// - Saks Fifth Avenue Water Mill photos are (c) Linsey Kromer: pass
//   credit: 'Linsey Kromer' and her name replaces DJ DX as creator and holder.

export const SITE = 'https://djdxmusic.com';
export const LICENSE_PATH = '/media-license';
export const LICENSE_URL = `${SITE}${LICENSE_PATH}`;
export const ACQUIRE_URL = `${LICENSE_URL}#request`;
export const RIGHTS_HOLDER = 'DJ DX';
const DJDX = { '@id': `${SITE}/#djdx`, name: RIGHTS_HOLDER };

// Photos passed on by an organisation, photographer unknown (owner's call, Dec 23
// 2026: credit the agency; Dec 29 2026: credit Rebel for the photo DJ Madden is in). Credited "Courtesy of", with no copyright claim in its name.
const COURTESY = new Set(['Scarlett Entertainment', 'Rebel NYC']);
export const isCourtesy = (credit?: string | null) => !!credit && COURTESY.has(credit);

export interface Rights {
  holder: string;        // "DJ DX" or the photographer
  year?: string;         // "2026"
  notice: string;        // "© 2026 DJ DX. All rights reserved."
  creditText: string;    // "DJ DX / djdxmusic.com"
}

export function rightsFor(credit?: string, date?: string): Rights {
  const holder = credit || RIGHTS_HOLDER;
  const year = date?.match(/\b(19|20)\d{2}\b/)?.[0];
  if (isCourtesy(credit)) return { holder, year, notice: 'All rights reserved.', creditText: `Courtesy of ${holder}` };
  return {
    holder,
    year,
    notice: `© ${year ? `${year} ` : ''}${holder}. All rights reserved.`,
    creditText: credit ? credit : `${RIGHTS_HOLDER} / djdxmusic.com`,
  };
}

// Credits that are organisations or the duo, or people with their own entity.
const KNOWN_CREDITS: Record<string, object> = {
  'TEDxYouth@RVA': { '@type': 'Organization', name: 'TEDxYouth@RVA' },
  'Soul Shades': { '@type': 'MusicGroup', '@id': 'https://soulshadesmusic.com/#soulshades', name: 'Soul Shades' },
  'Scarlett Entertainment': { '@type': 'Organization', name: 'Scarlett Entertainment' },
  'Rebel NYC': { '@type': 'Organization', name: 'Rebel NYC' },
  'Julie Schatz': { '@type': 'Person', '@id': 'https://julieschatzmusic.com/#julie', name: 'Julie Schatz' },
};
const creatorOf = (credit?: string) => (credit ? KNOWN_CREDITS[credit] ?? { '@type': 'Person', name: credit } : DJDX);

type Place = { name: string; address?: object } | object;

// ImageObject with every field Google reads for image credit and licensing
// (license + contentUrl make a photo eligible for the "Licensable" badge).
export function imageSchema(p: {
  src: string; alt: string; caption?: string; date?: string;
  credit?: string | null; // null: photographer not confirmed, so no creator or copyright claim
  place?: Place; w?: number; h?: number; pageUrl?: string;
}) {
  const r = rightsFor(p.credit ?? undefined, p.date);
  const abs = p.src.startsWith('http') ? p.src : `${SITE}${p.src}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'ImageObject',
    contentUrl: abs,
    url: abs,
    name: p.caption || p.alt,
    caption: p.caption || p.alt,
    description: p.alt,
    ...(p.w && p.h ? { width: p.w, height: p.h } : {}),
    ...(p.date && /^\d{4}-\d{2}/.test(p.date) ? { dateCreated: p.date } : {}),
    ...(p.place ? { contentLocation: { '@type': 'Place', ...p.place } } : {}),
    ...(p.pageUrl ? { mainEntityOfPage: p.pageUrl } : {}),
    ...(p.credit === null ? { creditText: 'Courtesy of DJ DX' } : isCourtesy(p.credit) ? { creator: creatorOf(p.credit), creditText: r.creditText } : {
      creator: creatorOf(p.credit),
      copyrightHolder: creatorOf(p.credit),
      ...(r.year ? { copyrightYear: Number(r.year) } : {}),
      copyrightNotice: r.notice,
      creditText: r.creditText,
    }),
    license: LICENSE_URL,
    acquireLicensePage: ACQUIRE_URL,
  };
}

// Rights fields to spread into a VideoObject.
export function videoRights(credit?: string, date?: string) {
  const r = rightsFor(credit, date);
  return {
    creator: creatorOf(credit),
    copyrightHolder: creatorOf(credit),
    ...(r.year ? { copyrightYear: Number(r.year) } : {}),
    copyrightNotice: r.notice,
    creditText: r.creditText,
    license: LICENSE_URL,
    acquireLicensePage: ACQUIRE_URL,
  };
}
