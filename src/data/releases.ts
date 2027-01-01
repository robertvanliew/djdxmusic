// The official DJ DX catalog: only songs that are out on the stores, each with
// its own Apple Music and YouTube page. /music and the album page read from
// here, and it is the ONLY source of the song data Google sees, so remixes,
// blends and store exclusives never get listed as official recordings.
//
// RULES
// - Dates and links come from Apple Music, YouTube (the Official Artist
//   Channel's releases) and MusicBrainz, checked December 28, 2026. Lengths
//   match the owner's master files.
// - Guest credits are the owner's (December 22, 2026). Where the stores name
//   someone else (Deep Inside, Thug Doesn't Rest), the owner's credit stands.
// - "Summer Solstice" is not linked: the store song "Summer Time" has a
//   different length and guest, so it is a different recording.

const SITE = 'https://djdxmusic.com';
export const DJDX_ID = `${SITE}/#djdx`;

export interface OfficialSong {
  title: string;
  featuring?: string[];
  by?: 'Soul Shades';
  released: string;
  seconds: number;
  /** Apple Music: "<album id>?i=<song id>" */
  apple?: string;
  youtube?: string;
  musicbrainz?: string;
  /** 40-second preview on this site. */
  preview?: string;
}

export const appleUrl = (s: Pick<OfficialSong, 'apple'>) => (s.apple ? `https://music.apple.com/us/album/${s.apple}` : undefined);
export const youtubeUrl = (s: Pick<OfficialSong, 'youtube'>) => (s.youtube ? `https://www.youtube.com/watch?v=${s.youtube}` : undefined);

/** Newest first. */
export const SINGLES: OfficialSong[] = [
  { title: 'Get Up', by: 'Soul Shades', released: '2026-12-18', seconds: 183, apple: '6836767201?i=6836767202', youtube: 'kG-cZaHpAVo', musicbrainz: '90da27d6-1528-4dc6-aee5-4a5c2fdbf0c6', preview: '/previews/ss-get-up.mp3' },
  { title: 'Wait For Me', by: 'Soul Shades', released: '2025-03-14', seconds: 189, apple: '1800388913?i=1800388925', youtube: 'Y7mlSGOK2ZU', preview: '/previews/ss-wait-for-me.mp3' },
  { title: 'Beyond Your Mind', by: 'Soul Shades', released: '2025-02-07', seconds: 198, apple: '1793706673?i=1793706674', youtube: 'xfQMAstfnpE', preview: '/previews/ss-beyond-your-mind.mp3' },
  { title: 'Buzz in London', by: 'Soul Shades', released: '2024-12-20', seconds: 193, apple: '1784185761?i=1784185762', preview: '/previews/ss-buzz-in-london.mp3' },
  { title: 'Finally Moving', released: '2022-12-10', seconds: 190, apple: '1659216486?i=1659216487', youtube: 'y1DWzC3hsjI', musicbrainz: '5b2fe464-4740-438c-8fd1-cc9f0bebde48' },
  { title: 'Blessings', released: '2021-09-09', seconds: 155, apple: '1585198961?i=1585198964', youtube: 'SkbQpkTEaOU', musicbrainz: 'ec813ebd-c0cc-4d06-acd2-74bc0b492f85', preview: '/previews/single-blessings.mp3' },
  { title: 'Elements', released: '2020-10-23', seconds: 165, apple: '1537184531?i=1537184533', youtube: 'xFKZ2tmvkg4' },
  { title: 'Stop Playing', featuring: ['DJ Madden'], released: '2020-08-14', seconds: 147, apple: '1527941097?i=1527941098', youtube: 'dyjlkO0ADMs', preview: '/previews/single-dj-madden--stop-playing.mp3' },
  { title: 'Chick', featuring: ['Marc Ronin', 'Junglegum'], released: '2020-05-05', seconds: 218, apple: '1512294264?i=1512294266', youtube: 's1ExyKhpir4', musicbrainz: '0d993631-2789-418c-bb6f-954d7991582c', preview: '/previews/single-chick.mp3' },
  { title: 'Bring the Money', featuring: ['Nadia Gold'], released: '2019-08-30', seconds: 226, apple: '1477861810?i=1477861812', youtube: 'ppTIuHvQy90', musicbrainz: 'e4634c95-531a-44b0-8bc3-c037967d3157' },
  { title: 'Run Bro', featuring: ['Nadia Gold'], released: '2019-02-17', seconds: 256, apple: '1453896544?i=1453896549', youtube: 'bdNVGEpmTuc', musicbrainz: 'b9b3c96b-fe48-41d1-a793-650b30f289fb', preview: '/previews/single-nadia-gold--run-bro.mp3' },
  { title: 'I Will', released: '2016-03-01', seconds: 225, youtube: '3TxdhCh6r4Y', musicbrainz: '27a3de8c-39f7-40f3-aa35-deaa89fc981b', preview: '/previews/single-i-will.mp3' },
  { title: 'Keeps Me Going', featuring: ['DJ Madden'], released: '2015-04-13', seconds: 158, apple: '1528762341?i=1528762342', youtube: 'kTp7bwZarDc', musicbrainz: 'ddc3098f-2431-419d-a471-b6c86e948696', preview: '/previews/single-dj-dx-feat.-pooh-bear-dj-madden--keep-me-going.mp3' },
  { title: '1000 Reasons', featuring: ['DJ Madden'], released: '2015-04-13', seconds: 215, apple: '1531746946?i=1531746947', youtube: 'CX1uuzDjhGM', musicbrainz: 'de74e5d6-bb4e-4e12-8663-e0217bc54a5c', preview: '/previews/single-1000-reasons-feat.-dj-madden.mp3' },
];

type AlbumLinks = Record<string, Pick<OfficialSong, 'apple' | 'youtube' | 'musicbrainz'> & { seconds?: number }>;

export const UNFORTUNATE_CHILD_APPLE = 'https://music.apple.com/us/album/the-unfortunate-child/881172900';
export const UNFORTUNATE_CHILD: AlbumLinks = {
  'Deep Inside': { seconds: 127, apple: '881172900?i=881173182', musicbrainz: '96cc0568-30fd-4667-b6da-acd4d2b60c11' },
  'In The Park': { seconds: 213, apple: '881172900?i=881173178', youtube: '7nz7xjaW_wY', musicbrainz: 'f797a1bb-bdb7-46e0-8d27-6ca9be9b1c83' },
  'Left Right': { seconds: 208, apple: '881172900?i=881173143', youtube: 'VX2g-u3qsQE', musicbrainz: 'a0882839-4fd9-47cb-ac3a-e3eecce2dc18' },
  'Many Dreams': { seconds: 195, apple: '881172900?i=881173053', youtube: 'ut5ukF-SL60', musicbrainz: 'dab891cd-3ef7-42b5-864c-477d1fd2f0c4' },
  'Shot Down': { seconds: 200, apple: '881172900?i=881173076', youtube: 'Fn_II-_YeHU', musicbrainz: 'f2981fb7-0601-455f-be9b-a568099ac71c' },
  'The Chorus': { seconds: 177, apple: '881172900?i=881173186', youtube: '8dtpXQo8Q10', musicbrainz: '11a9fdcb-3240-4de8-87cc-5100c8e5b2b5' },
  "Thug Doesn't Rest": { seconds: 157, apple: '881172900?i=881173174', musicbrainz: '050a9da7-bea1-435e-bc45-bcb1462b9782' },
};

export const MADE_FROM_SCRATCH_LINKS: AlbumLinks = {
  'So Simple': { seconds: 162, apple: '1037191135?i=1037191141', youtube: 'sqIUE0M54VE', musicbrainz: 'ea72dede-afc8-45ca-a509-641ce1f3b76a' },
  'Ninja of Rap': { seconds: 199, apple: '1037191135?i=1037191142', youtube: 'daDDm-vjNQE', musicbrainz: 'ef683bb6-a033-421b-b15a-7072edc26501' },
  "You Don't Stop": { seconds: 133, apple: '1037191135?i=1037191143', youtube: 'Ml8PEAjJqh4', musicbrainz: '6a3503bd-c696-4999-baf8-af527e4e22ed' },
  'Tape Pop': { seconds: 183, apple: '1037191135?i=1037191144', youtube: 'G1TI0o-RrGc', musicbrainz: '5ce6d851-f320-4186-ad93-f3dcdc0cac07' },
  "Don't Worry": { seconds: 214, apple: '1037191135?i=1037191445', youtube: 'AccmO3-mvQ8', musicbrainz: '7bbd2395-a4b4-4fd5-9409-88c7eb6e6389' },
  Bond: { seconds: 198, apple: '1037191135?i=1037191446', youtube: 'pOxmv43pAMI', musicbrainz: '0a4855a1-3b87-409a-a436-dafbe134aabf' },
  "This Ain't Living": { youtube: '-7iWTtNbrqw' },
  'Shining Stars': { seconds: 210, apple: '1037191135?i=1037191448', youtube: '00V8Q92N5Ig', musicbrainz: '7d2bcaa9-5b56-4cc6-a7a2-43f637a711cf' },
  'Twerk It': { seconds: 170, apple: '1037191135?i=1037191449', youtube: 'x0MF9YlN9io', musicbrainz: '0b6e0323-9088-49b4-b281-1b9ac0d5bdd2' },
  'We Love Hip-Hop': { youtube: '6depfZ3H_qQ' },
  Riots: { seconds: 230, apple: '1037191135?i=1037191447', musicbrainz: '3d0378f4-762d-4996-bdd9-e15664326e25' },
};

/** The store, YouTube and MusicBrainz pages of one song, for schema sameAs. */
export const songLinks = (s: Pick<OfficialSong, 'apple' | 'youtube' | 'musicbrainz'>) =>
  [appleUrl(s), youtubeUrl(s), s.musicbrainz && `https://musicbrainz.org/recording/${s.musicbrainz}`].filter(Boolean) as string[];

const iso = (s: number) => `PT${Math.floor(s / 60)}M${s % 60}S`;
const slug = (t: string) => t.toLowerCase().replace(/'/g, '').replace(/[^a-z0-9]+/g, '-');
const artist = (by?: 'Soul Shades') => by
  ? { '@type': 'MusicGroup', '@id': 'https://soulshadesmusic.com/#soulshades', name: 'Soul Shades' }
  : { '@type': 'MusicGroup', '@id': DJDX_ID, name: 'DJ DX' };

const recording = (s: Pick<OfficialSong, 'title' | 'featuring' | 'by' | 'apple' | 'youtube' | 'musicbrainz'> & { released?: string; seconds?: number }) => ({
  '@type': 'MusicRecording',
  // Get Up already has its full record on this page (NewRelease.tsx): same @id, one song.
  '@id': s.title === 'Get Up' ? 'https://soulshadesmusic.com/get-up#recording' : `${SITE}/music#${slug(s.title)}`,
  name: s.title,
  byArtist: artist(s.by),
  ...(s.by ? { contributor: [{ '@id': DJDX_ID, '@type': 'MusicGroup', name: 'DJ DX' }, { '@type': 'Person', '@id': 'https://julieschatzmusic.com/#julie', name: 'Julie Schatz' }] }
    : s.featuring ? { contributor: s.featuring.map(name => ({ '@type': 'Person', name })) } : {}),
  ...(s.released ? { datePublished: s.released } : {}),
  ...(s.seconds ? { duration: iso(s.seconds) } : {}),
  ...(songLinks(s).length ? { sameAs: songLinks(s) } : {}),
});

/** Structured data for /music: the two albums and every official single. */
export function musicSchema(childTracks: { title: string; featuring?: string }[]) {
  const split = (f?: string) => f?.split(/, | & /);
  return [
    {
      '@context': 'https://schema.org', '@type': 'MusicAlbum', '@id': `${SITE}/music#the-unfortunate-child`,
      name: 'The Unfortunate Child', url: `${SITE}/music`, datePublished: '2014-05-21', genre: 'Hip-Hop',
      image: `${SITE}/covers/the-unfortunate-child.png`, byArtist: artist(), numTracks: childTracks.length, sameAs: [UNFORTUNATE_CHILD_APPLE],
      track: childTracks.map(t => recording({ title: t.title, featuring: split(t.featuring), ...UNFORTUNATE_CHILD[t.title] })),
    },
    {
      // Its full record, with every track, is on the album page.
      '@context': 'https://schema.org', '@type': 'MusicAlbum', '@id': `${SITE}/music/made-from-scratch#album`,
      name: 'Made From Scratch', url: `${SITE}/music/made-from-scratch`, datePublished: '2015-08-31', genre: 'Hip-Hop',
      image: `${SITE}/covers/made-from-scratch.jpg`, byArtist: artist(), sameAs: ['https://music.apple.com/us/album/made-from-scratch/1037191135'],
    },
    {
      '@context': 'https://schema.org', '@type': 'ItemList', name: 'DJ DX singles', url: `${SITE}/music`, numberOfItems: SINGLES.length,
      itemListElement: SINGLES.map((s, i) => ({ '@type': 'ListItem', position: i + 1, item: recording(s) })),
    },
  ];
}
