// Shared entities for structured data: venues, the buildings and
// neighborhoods they sit in, and approved clients, each tied to its Wikidata
// item (and English Wikipedia article where one exists) so search engines and
// AI assistants can tell exactly which Met, which Rockefeller Center and which
// NautaDutilh a page is about.
//
// Every ID here was checked against Wikidata on Dec 17, 2026 (label,
// description, type and, for buildings, the street address). Do not add one
// from memory: look it up.
//
// RULES
// - Clients appear only when already approved for naming on the site.
// - Baron Capital: name only. No website, no Wikidata, no sameAs of any kind.
// - The Hutong client is never named.

export type Entity = {
  name: string;
  type?: string;            // schema.org type; defaults to Place / Organization
  wikidata?: string;        // Q-id
  wikipedia?: string;       // English Wikipedia article title
  containedIn?: Entity;
};

const sameAs = (e: Entity) => [
  ...(e.wikidata ? [`https://www.wikidata.org/wiki/${e.wikidata}`] : []),
  ...(e.wikipedia ? [`https://en.wikipedia.org/wiki/${encodeURIComponent(e.wikipedia.replace(/ /g, '_'))}`] : []),
];

/** schema.org Place node, nested through containedInPlace. */
export function placeNode(e: Entity): Record<string, unknown> {
  const links = sameAs(e);
  return {
    '@type': e.type ?? 'Place',
    name: e.name,
    ...(links.length ? { sameAs: links } : {}),
    ...(e.containedIn ? { containedInPlace: placeNode(e.containedIn) } : {}),
  };
}

/** schema.org Organization node for a client. */
export function orgNode(e: Entity): Record<string, unknown> {
  const links = sameAs(e);
  return { '@type': e.type ?? 'Organization', name: e.name, ...(links.length ? { sameAs: links } : {}) };
}

/* ── Neighborhoods, cities, buildings ── */
const UPPER_EAST_SIDE: Entity = { name: 'Upper East Side', wikidata: 'Q455587' };
const MIDTOWN: Entity = { name: 'Midtown Manhattan', wikidata: 'Q11249' };
const HELLS_KITCHEN: Entity = { name: "Hell's Kitchen", wikidata: 'Q840133' };
const CHELSEA: Entity = { name: 'Chelsea', wikidata: 'Q1069129' };
const LONG_ISLAND_CITY: Entity = { name: 'Long Island City', wikidata: 'Q1190597' };
const BALDWIN: Entity = { name: 'Baldwin', wikidata: 'Q607108' };
const JERSEY_CITY: Entity = { name: 'Jersey City', wikidata: 'Q26339' };
const ROCKEFELLER_CENTER: Entity = { name: 'Rockefeller Center', type: 'LandmarksOrHistoricalBuildings', wikidata: 'Q11277', wikipedia: 'Rockefeller Center', containedIn: MIDTOWN };
const BRITISH_EMPIRE_BUILDING: Entity = { name: 'British Empire Building (620 Fifth Avenue)', type: 'LandmarksOrHistoricalBuildings', wikidata: 'Q2925720', wikipedia: 'British Empire Building', containedIn: ROCKEFELLER_CENTER };
const LEX_731: Entity = { name: '731 Lexington Avenue (Bloomberg Tower)', wikidata: 'Q875078', wikipedia: '731 Lexington Avenue', containedIn: MIDTOWN };

/** Per venue slug (src/data/venues.ts): what the venue itself is, and where it sits. */
export const VENUE_ENTITY: Record<string, Omit<Entity, 'name'>> = {
  'the-met-engelhard-court': { type: 'Museum', wikidata: 'Q160236', wikipedia: 'Metropolitan Museum of Art', containedIn: UPPER_EAST_SIDE },
  'hutong-nyc': { containedIn: LEX_731 },
  'the-glasshouse-hells-kitchen': { containedIn: HELLS_KITCHEN },
  'the-argyle-chelsea': { containedIn: CHELSEA },
  '620-loft-garden-rockefeller-center': { containedIn: BRITISH_EMPIRE_BUILDING },
  'coral-house-baldwin-ny': { containedIn: BALDWIN },
  'culture-lab-lic': { containedIn: LONG_ISLAND_CITY },
  'santacruzan-festival-jersey-city': { containedIn: JERSEY_CITY },
};

/** A named room inside a venue, used as the event location. */
export const VENUE_ROOM: Record<string, string> = {
  'the-met-engelhard-court': 'Charles Engelhard Court, The American Wing',
};

/** Approved clients, keyed by the name used in the site data. */
export const CLIENTS: Record<string, Entity> = {
  'Baron Capital': { name: 'Baron Capital' }, // name only, by rule
  Contentsquare: { name: 'Contentsquare', wikidata: 'Q86676634' },
  NautaDutilh: { name: 'NautaDutilh', wikidata: 'Q2324974', wikipedia: 'NautaDutilh' },
  'LS Power': { name: 'LS Power', wikidata: 'Q126367251', wikipedia: 'LS Power' },
  'Saks Fifth Avenue': { name: 'Saks Fifth Avenue', wikidata: 'Q2723882', wikipedia: 'Saks Fifth Avenue' },
};

/** Who hosted the event shown on each venue page (only approved names). */
export const VENUE_ORGANIZER: Record<string, string> = {
  'the-met-engelhard-court': 'Baron Capital',
  'the-glasshouse-hells-kitchen': 'Contentsquare',
  '620-loft-garden-rockefeller-center': 'NautaDutilh',
};
