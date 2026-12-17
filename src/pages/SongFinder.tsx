import { Fragment, useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useSearchParams } from 'react-router-dom';
import SiteNav from '../components/SiteNav';
import SiteFooter from '../components/SiteFooter';
import StickyMobileCTA from '../components/StickyMobileCTA';
import AuthorBio from '../components/AuthorBio';
import BookingForm from '../components/BookingForm';
import { trackEvent } from '../lib/analytics';
import { ENTRANCE, LAST_DANCE, CAKE, DNP, SWEET16, ENTRANCE_VIBES, LAST_VIBES, CAKE_VIBES, DNP_VIBES, SWEET16_VIBES, type WSong, type Genre } from '../data/weddingSongs';

// Four wedding song tools built from one component:
//   /wedding-entrance-songs     (grand entrance + wedding party intros)
//   /last-dance-songs-wedding   (the final song of the night and the exit)
//   /cake-cutting-songs         (the cake cutting moment)
//   /wedding-do-not-play-list   (songs the couple rules out; "ban" mode)
//   /sweet-16-songs             (Sweet 16: entrance, candle lighting, father-daughter, dance floor)
// The whole list is in the prerendered HTML so search engines read every song;
// filters only hide rows. A couple's picks live in the URL (?list=e01,e14) so
// they can send the list to a partner, the wedding party or their DJ.
//
// Moments can be played on live violin by Julie Schatz with DJ DX mixing
// underneath (Soul Shades). The "Make it live" option adds that request to the
// inquiry message so the lead email shows it.

type Kind = 'entrance' | 'last' | 'cake' | 'dnp' | 'sweet16';
interface Cfg {
  path: string; title: string; description: string; h1: [string, string]; over: string; lead: string;
  songs: WSong[]; vibes: readonly string[]; vibeLabel: string; others: { to: string; label: string }[];
  howH2: string; how: string[]; faq: { q: string; a: string }[]; event: string;
  listName: string; published: string; modified: string;
  ban?: boolean; live?: string;
  // Non-wedding finders: breadcrumb parent, booking event type, FAQ heading
  crumb?: { to: string; label: string }; eventType?: string; faqH2?: string;
}
const WEDDING_CRUMB = { to: '/wedding-dj-nyc-nj', label: 'Wedding DJ' };

const CFG: Record<Kind, Cfg> = {
  entrance: {
    path: '/wedding-entrance-songs',
    title: 'Wedding Entrance Songs: 40+ Picks by Vibe & Genre | DJ DX',
    description: 'Find your wedding grand entrance song: 42 picks filtered by vibe, genre and decade, with clean edits marked. Save a list and send it to your DJ.',
    h1: ['Wedding Entrance', 'Song Finder'],
    over: 'Free song finder',
    lead: 'The grand entrance is the moment the party starts. Filter by vibe, genre and decade, tap the songs you love, and send the list to your partner, your wedding party or your DJ. Every pick here has worked on a real dance floor, and the ones with explicit originals are played as clean edits.',
    songs: ENTRANCE, vibes: ENTRANCE_VIBES, vibeLabel: 'Vibe',
    others: [{ to: '/last-dance-songs-wedding', label: 'Last dance & exit songs' }, { to: '/cake-cutting-songs', label: 'Cake cutting songs' }, { to: '/wedding-do-not-play-list', label: 'Do-not-play list' }],
    listName: 'entrance', published: '2026-11-03', modified: '2026-12-17',
    live: 'Walk in to live violin: Julie Schatz plays the hook of your entrance song while DJ DX mixes the full track underneath, then the dance floor opens.',
    howH2: 'How to pick an entrance song that works',
    how: [
      'Pick for the hook, not the whole song. An entrance lasts 30 to 60 seconds, so the DJ starts the track at the part everyone knows. A song with a long, quiet intro needs a cue point, which is normal: tell your DJ the moment you want to walk in on.',
      'Match the room you want after you walk in. A hype song tells guests the dance floor is about to open. A classy or romantic song suits a formal dinner that starts right after. If dinner comes first, a feel-good song bridges both.',
      'Give the wedding party a different song from yours. The usual order is parents, then the wedding party in pairs, then the couple. One upbeat track for the wedding party and a bigger moment for the two of you keeps it from dragging.',
      'Send the name pronunciations with the song. The emcee reads every name over the music, so the list of names in walk-in order matters as much as the song.',
    ],
    faq: [
      { q: 'How long should a wedding entrance song play?', a: 'About 30 to 60 seconds for the couple, a little longer if the whole wedding party walks in on the same song. The DJ starts at the most recognizable part and fades into the next moment, usually the first dance or the welcome.' },
      { q: 'Can we walk in to a song with explicit lyrics?', a: 'Yes, as a clean edit. Songs marked "Clean edit" here have explicit originals, and DJ DX plays the radio version at every wedding. The hook is the same; the words grandparents would notice are not.' },
      { q: 'Should the wedding party and the couple have different songs?', a: 'Usually, yes. A separate song for the couple makes your entrance its own moment. Some couples use one song for everyone and have the DJ hold the big drop for when they walk in.' },
      { q: 'What if our venue does a formal introduction?', a: 'Pick a classy or romantic song and the emcee introduces you over it. You can still switch to something upbeat once you reach the dance floor.' },
    ],
    event: 'entrance',
  },
  last: {
    path: '/last-dance-songs-wedding',
    title: 'Last Dance & Wedding Exit Songs: 40 Picks by Vibe | DJ DX',
    description: 'Find your wedding last dance and exit song: 40 sing-alongs, slow dances and send-offs for a sparkler exit, by genre and decade. Save a list for your DJ.',
    h1: ['Last Dance & Exit', 'Song Finder'],
    over: 'Free song finder',
    lead: 'The last song is what guests sing on the way to the car, and the exit song plays while they line up with sparklers or bubbles. Choose a sing-along, a slow dance or an upbeat send-off, filter by genre and decade, then send your shortlist to your partner or your DJ.',
    songs: LAST_DANCE, vibes: LAST_VIBES, vibeLabel: 'Vibe',
    others: [{ to: '/wedding-entrance-songs', label: 'Entrance songs' }, { to: '/cake-cutting-songs', label: 'Cake cutting songs' }, { to: '/wedding-do-not-play-list', label: 'Do-not-play list' }],
    listName: 'last dance and exit', published: '2026-11-03', modified: '2026-12-17',
    live: 'End on live violin: Julie Schatz plays your last dance over DJ DX\'s mix, or leads the send-off as guests walk out.',
    howH2: 'How to pick a last dance song',
    how: [
      'Decide what you want the last memory to be. A sing-along puts the whole room in one circle. A slow dance gives the two of you a quiet moment with everyone watching. An upbeat send-off sends people out still dancing.',
      'Plan the last two songs, not one. Many couples pair them: a big sing-along for everyone, then a slow song for the couple to end on, or the other way around.',
      'Know the hard stop. Venues end music at a fixed time, so the last song has to start a few minutes before it. Your DJ should time it from the venue cutoff, not from the clock on the wall.',
      'Tell the DJ about the exit. If there is a sparkler or bubble exit, the last song may play outside or loop while guests line up. That changes which song works.',
      'Pick an exit song with a long, steady chorus. Lining up guests, lighting sparklers and walking through takes three to five minutes, so a song that builds and repeats works better than one with a quiet bridge in the middle.',
    ],
    faq: [
      { q: 'What is the most popular last dance song at weddings?', a: 'Sing-alongs like Don\'t Stop Believin\', Sweet Caroline and Livin\' on a Prayer are the most common in the New York area because the whole room knows the words. For a quieter ending, Can\'t Help Falling in Love and At Last are classics.' },
      { q: 'Should the last dance be slow or fast?', a: 'Either works. Fast keeps the energy up until the lights come on. Slow gives you one more moment together. Pairing them as the last two songs gives you both.' },
      { q: 'When should the last song start?', a: 'A few minutes before the venue\'s music cutoff, so it finishes on time. The DJ times it from the contracted end time and lets you know when it is coming.' },
      { q: 'Can the last song be a surprise for guests?', a: 'Yes. Tell the DJ privately and keep it off the shared plan. Announcing "last song" right before it starts brings everyone back to the floor.' },
      { q: 'What is the difference between the exit song and the recessional?', a: 'The recessional plays as you walk back up the aisle at the end of the ceremony. The exit song plays at the end of the night as you leave the reception, often through a line of sparklers or bubbles. This finder covers the end of the night; for ceremony music, see Julie Schatz\'s walk down the aisle finder linked below.' },
      { q: 'Do sparkler exits need anything from the DJ?', a: 'A speaker near the exit path, or a wireless one carried outside, and a cue from the planner. Some venues do not allow sparklers, so check with yours first; bubbles, ribbon wands and confetti cannons are the usual alternatives.' },
    ],
    event: 'last_dance',
  },
  cake: {
    path: '/cake-cutting-songs',
    title: 'Cake Cutting Songs: 30 Picks from Sweet to Romantic | DJ DX',
    description: 'Find your wedding cake cutting song: 30 picks from sugar puns to slow R&B, filtered by vibe, genre and decade. Save a shortlist and send it to your DJ.',
    h1: ['Cake Cutting', 'Song Finder'],
    over: 'Free song finder',
    lead: 'The cake cutting lasts about two minutes and every phone in the room is pointed at you. Pick a sweet pun, something playful or a romantic classic, filter by genre and decade, and send the shortlist to your partner or your DJ.',
    songs: CAKE, vibes: CAKE_VIBES, vibeLabel: 'Vibe',
    others: [{ to: '/wedding-entrance-songs', label: 'Entrance songs' }, { to: '/last-dance-songs-wedding', label: 'Last dance & exit songs' }, { to: '/wedding-do-not-play-list', label: 'Do-not-play list' }],
    listName: 'cake cutting', published: '2026-12-17', modified: '2026-12-17',
    live: 'Cut the cake to live violin: Julie Schatz plays your song beside the cake table while DJ DX mixes underneath, so the moment sounds as good on everyone\'s phone video as it does in the room.',
    howH2: 'How to pick a cake cutting song',
    how: [
      'Decide on the joke or the moment. A sugar pun gets a laugh and the photographers love it. A romantic song turns it into a quieter moment between the two of you. Either works; it just sets the tone for the next half hour.',
      'Think in two minutes. The cutting, the first bite and the photos take about two minutes, so the DJ starts at the chorus and fades out when you step away from the table.',
      'Time it with dessert. Most couples cut the cake right after dinner so the caterer can plate it while the dance floor opens. Tell your DJ the order so the next song is ready the moment you finish.',
      'If guests should gather round, say so. The emcee can call everyone to the cake table before the song starts, which is the difference between a moment and something half the room misses.',
    ],
    faq: [
      { q: 'When do you cut the cake at a wedding?', a: 'Usually right after dinner, before the dance floor fully opens, so the caterer can serve it while guests dance. Some couples cut it near the end of the night instead. Your DJ and planner set the time in the timeline.' },
      { q: 'How long should the cake cutting song be?', a: 'About two minutes is enough. The DJ starts at the most recognizable part and fades out when you are done with photos.' },
      { q: 'Is a funny cake cutting song a good idea?', a: 'Yes, if it suits you. Sugar-themed songs like Sugar, Sugar or Pour Some Sugar on Me get a laugh and photograph well. A romantic song works better if your grandparents are front and center.' },
      { q: 'Can the cake cutting song be played live?', a: 'Yes. Julie Schatz can play it on violin by the cake table while DJ DX mixes underneath. You can book live violin for one moment like this without booking a full ceremony set.' },
    ],
    event: 'cake',
  },
  dnp: {
    path: '/wedding-do-not-play-list',
    title: 'Wedding Do-Not-Play List: Build Yours & Send It to Your DJ',
    description: 'Build your wedding do-not-play list: line dances, overplayed hits, breakup songs and more, sorted by reason. Add your own, then send the list to your DJ.',
    h1: ['Wedding Do-Not-Play', 'List Builder'],
    over: 'Free list builder',
    lead: 'Every couple has songs they never want to hear at their wedding. Tick the ones you want gone, add your own at the bottom, and send the list to your partner or your DJ. These are the songs couples rule out most often, sorted by why.',
    songs: DNP, vibes: DNP_VIBES, vibeLabel: 'Reason',
    others: [{ to: '/wedding-entrance-songs', label: 'Entrance songs' }, { to: '/cake-cutting-songs', label: 'Cake cutting songs' }, { to: '/last-dance-songs-wedding', label: 'Last dance & exit songs' }],
    listName: 'do-not-play', published: '2026-12-17', modified: '2026-12-17',
    ban: true,
    howH2: 'How to write a do-not-play list your DJ can use',
    how: [
      'Keep it short. Ten to twenty songs is a clear list. A list of a hundred tells the DJ you do not trust them, and it rules out songs that might save the dance floor with a crowd you did not expect.',
      'Rule out the song, not the whole genre. "No country" also rules out the one song your uncle requests at every party. If a genre really is off the table, say so separately.',
      'Decide what happens with guest requests. If a guest asks for a song on your list, a good DJ says no politely and plays something close. Tell your DJ whether that holds even for parents.',
      'Line dances are the hardest call. Some couples hate them; for a room with several generations, one well-timed line dance can fill the floor. If you are unsure, allow one and ban the rest.',
    ],
    faq: [
      { q: 'What songs are usually on a wedding do-not-play list?', a: 'Line dances like the Cha Cha Slide and the Macarena, overplayed hits, breakup songs, novelty songs and anything too suggestive for grandparents. The reasons are personal, which is why this list lets you pick rather than banning anything for you.' },
      { q: 'Will a DJ actually follow a do-not-play list?', a: 'A professional DJ should, including when a guest asks. Your list belongs in the run of show next to the timeline, so requests get checked against it on the night.' },
      { q: 'How long should a do-not-play list be?', a: 'Ten to twenty songs works well. Long lists tie the DJ\'s hands when the crowd is different from what you expected.' },
      { q: 'Should we also give the DJ a must-play list?', a: 'Yes, and keep it to around ten songs. The must-play list tells the DJ your taste; the do-not-play list tells them where the lines are. The entrance, cake and last dance finders linked below help with the key moments.' },
    ],
    event: 'do_not_play',
  },
  sweet16: {
    path: '/sweet-16-songs',
    title: 'Sweet 16 Songs: Entrance, Candle Lighting & Father-Daughter | DJ DX',
    description: 'Find Sweet 16 songs for every moment: grand entrance, candle lighting ceremony, father-daughter dance and the dance floor. Save a list and send it to your DJ.',
    h1: ['Sweet 16', 'Song Finder'],
    over: 'Free song finder',
    lead: 'A Sweet 16 has four music moments that matter: the grand entrance, the candle lighting, the father-daughter dance and the dance floor. Filter by moment, genre and decade, tap the songs you like, and send the list to your daughter, the family or your DJ. Songs with explicit originals are marked and played as clean edits.',
    songs: SWEET16, vibes: SWEET16_VIBES, vibeLabel: 'Moment',
    others: [{ to: '/sweet-16-dj-nyc-nj', label: 'Sweet 16 DJ in NYC & NJ' }, { to: '/birthday-party-dj-nyc-nj', label: 'Birthday party DJ' }, { to: '/wedding-do-not-play-list', label: 'Do-not-play list builder' }],
    listName: 'Sweet 16', published: '2026-12-17', modified: '2026-12-17',
    crumb: { to: '/sweet-16-dj-nyc-nj', label: 'Sweet 16 DJ' }, eventType: 'Sweet 16 / Quinceañera / Mitzvah', faqH2: 'Questions parents ask',
    live: 'Make the father-daughter dance or the candle lighting live: Julie Schatz plays it on violin while DJ DX mixes underneath, so the room goes quiet for the moment and the party picks straight back up after.',
    howH2: 'How to plan the music for a Sweet 16',
    how: [
      'Start with the entrance. It sets the tone for the whole night, so pick a song your daughter actually loves, not one the adults think is fun. The DJ starts at the hook and the emcee introduces her over it.',
      'Plan the candle lighting as a list, not one song. Each candle honors a person or a group (grandparents, parents, siblings, best friends, someone being remembered) and each gets a short song. Most families use 16 candles; some add a 17th for good luck. Write the names in order with a song next to each and send it to your DJ a week before.',
      'Keep the father-daughter dance short. About two minutes is enough. Many families start with a slow song and have the DJ switch to something upbeat halfway, which gets a laugh and brings everyone to the floor.',
      'Build the dance floor for two crowds. Teens want what is on their phones right now; grandparents want songs they know. A good DJ plays the teens\' music for most of the night and drops in a few crossovers everyone sings.',
    ],
    faq: [
      { q: 'How many songs do you need for a Sweet 16 candle lighting?', a: 'One per candle or per group. With 16 candles that can be 16 short songs, but many families group candles (all the cousins, all the friends from school) so there are 6 to 10 songs, each played for 30 to 60 seconds.' },
      { q: 'What is a good father-daughter dance song for a Sweet 16?', a: 'Classics like My Girl and Isn\'t She Lovely work for every family. For something more personal, Never Grow Up by Taylor Swift and Daughters by John Mayer are written about growing up. A short slow song into an upbeat switch is a popular way to do it.' },
      { q: 'Can the DJ play clean versions of the songs teens want?', a: 'Yes. Songs marked Clean edit here have explicit originals, and DJ DX plays the radio edit at Sweet 16s. Parents can also add any song or artist to a do-not-play list.' },
      { q: 'Can a Sweet 16 have live violin?', a: 'Yes. Julie Schatz can play the father-daughter dance or part of the candle lighting on violin while DJ DX mixes underneath. It can be booked for one moment without a full set.' },
    ],
    event: 'sweet16',
  },
};

const GENRES: Genre[] = ['R&B & Soul', 'Hip-Hop', 'Pop', 'Rock', 'Latin', 'Afrobeats', 'House & Dance', 'Classics'];
// Keep hyphenated words ("Do-Not-Play") on one line in the headline.
const keepWords = (t: string) => t.split(' ').map((w, i) => <Fragment key={i}>{i ? ' ' : ''}{w.includes('-') ? <span className="sf-nw">{w}</span> : w}</Fragment>);
const decade = (y: number) => `${Math.floor(y / 10) * 10}s`;
const store = (k: string) => { try { return (localStorage.getItem(k) || '').split(',').filter(Boolean); } catch { return []; } };
const keep = (k: string, v: string[]) => { try { localStorage.setItem(k, v.join(',')); } catch { /* storage blocked */ } };

export default function SongFinder({ kind }: { kind: Kind }) {
  const c = CFG[kind];
  const crumb = c.crumb ?? WEDDING_CRUMB;
  const URL = `https://djdxmusic.com${c.path}`;
  const KEY = `djdx-songs-${kind}`;
  const valid = useMemo(() => new Set(c.songs.map(s => s.id)), [c.songs]);
  const [params] = useSearchParams();
  const shared = (params.get('list') || '').split(',').filter(id => valid.has(id));

  const [vibe, setVibe] = useState('');
  const [genre, setGenre] = useState('');
  const [dec, setDec] = useState('');
  const [cleanOnly, setCleanOnly] = useState(false);
  const [list, setList] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const [live, setLive] = useState(false);
  const [extra, setExtra] = useState('');

  useEffect(() => { window.scrollTo(0, 0); setLive(false); setExtra(''); }, [kind]);
  // Load saved picks after hydration (prerendered HTML never has them), merging a shared link
  useEffect(() => {
    const saved = store(KEY).filter(id => valid.has(id));
    setList([...new Set([...shared, ...saved])]);
    if (shared.length) trackEvent('song_list_opened', { finder: c.event, count: shared.length });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [KEY]);

  const decades = useMemo(() => [...new Set(c.songs.map(s => decade(s.year)))].sort(), [c.songs]);
  const shown = c.songs.filter(s => (!vibe || s.vibe === vibe) && (!genre || s.genre === genre) && (!dec || decade(s.year) === dec) && (!cleanOnly || !s.edit));
  const picked = c.songs.filter(s => list.includes(s.id));

  const toggle = (id: string) => {
    const next = list.includes(id) ? list.filter(x => x !== id) : [...list, id];
    setList(next); keep(KEY, next);
    if (!list.includes(id)) trackEvent('song_added', { finder: c.event, song: id });
  };
  const shareUrl = `${URL}?list=${picked.map(s => s.id).join(',')}`;
  const share = async () => {
    trackEvent('song_list_shared', { finder: c.event, count: picked.length });
    try {
      if (navigator.share) await navigator.share({ title: `Our ${c.listName} ${c.ban ? 'list' : 'song shortlist'}`, url: shareUrl });
      else { await navigator.clipboard.writeText(shareUrl); setCopied(true); setTimeout(() => setCopied(false), 2000); }
    } catch { /* cancelled */ }
  };
  const custom = extra.split('\n').map(l => l.trim()).filter(Boolean).slice(0, 30);
  const lines = [...picked.map(s => `- ${s.title}, ${s.artist}`), ...custom.map(l => `- ${l}`)];
  const message = lines.length
    ? `Our ${c.listName} ${c.ban ? 'list (please do not play)' : 'song shortlist'}:\n${lines.join('\n')}` +
      (live && c.live ? `\n\nWe would like live violin with Julie Schatz for this moment.` : '')
    : '';
  const toggleLive = (on: boolean) => {
    setLive(on);
    if (on) trackEvent('live_violin_interest', { finder: c.event });
  };
  const sendToDJ = () => {
    trackEvent('song_list_to_booking', { finder: c.event, count: picked.length + custom.length, live_violin: live ? 'yes' : 'no' });
    setFormKey(k => k + 1);
    document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' });
  };

  const schema = [
    { '@context': 'https://schema.org', '@type': 'Article', headline: c.title, url: URL, mainEntityOfPage: URL, image: 'https://djdxmusic.com/epk-hero.jpg', datePublished: c.published, dateModified: c.modified, inLanguage: 'en-US', author: { '@type': 'Person', '@id': 'https://djdxmusic.com/#djdx', name: 'DJ DX', url: 'https://djdxmusic.com/' }, publisher: { '@id': 'https://djdxmusic.com/#service' } },
    {
      '@context': 'https://schema.org', '@type': 'ItemList', '@id': `${URL}#songs`, name: `${c.h1.join(' ')}`, numberOfItems: c.songs.length,
      itemListElement: c.songs.map((s, i) => ({ '@type': 'ListItem', position: i + 1, item: { '@type': 'MusicRecording', name: s.title, byArtist: { '@type': 'MusicGroup', name: s.artist }, genre: s.genre, datePublished: String(s.year) } })),
    },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: c.faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://djdxmusic.com/' },
        { '@type': 'ListItem', position: 2, name: crumb.label, item: `https://djdxmusic.com${crumb.to}` },
        { '@type': 'ListItem', position: 3, name: c.h1.join(' '), item: URL },
      ],
    },
  ];

  const Chip = ({ on, label, onClick }: { on: boolean; label: string; onClick: () => void }) => (
    <button type="button" className={`sf-chip${on ? ' is-on' : ''}`} aria-pressed={on} onClick={onClick}>{label}</button>
  );

  return (
    <>
      <Helmet>
        <title>{c.title}</title>
        <meta name="description" content={c.description} />
        <link rel="canonical" href={URL} />
        <meta property="og:title" content={c.title} />
        <meta property="og:description" content={c.description} />
        <meta property="og:url" content={URL} />
        <meta property="og:type" content="website" />
        <meta property="og:image" content="https://djdxmusic.com/epk-hero.jpg" />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">{JSON.stringify(schema)}</script>
      </Helmet>
      <SiteNav />
      <main className="vn-main">
        <div className="vn-inner">
          <nav className="vn-crumbs" aria-label="Breadcrumb"><Link to={crumb.to}>{crumb.label}</Link> / {c.h1.join(' ')}</nav>
          <div className="sec-overline"><span className="sec-label">{c.over}</span></div>
          <h1 className="sec-title vn-h1">{keepWords(c.h1[0])} <span>{keepWords(c.h1[1])}</span></h1>
          <p className="vn-p vn-lead">{c.lead}</p>

          <div className="sf-filters" role="group" aria-label="Filter songs">
            <div className="sf-row"><span className="sf-lab">{c.vibeLabel}</span>
              <Chip on={!vibe} label="All" onClick={() => setVibe('')} />
              {c.vibes.map(v => <Chip key={v} on={vibe === v} label={v} onClick={() => setVibe(vibe === v ? '' : v)} />)}
            </div>
            <div className="sf-row"><span className="sf-lab">Genre</span>
              <Chip on={!genre} label="All" onClick={() => setGenre('')} />
              {GENRES.filter(g => c.songs.some(s => s.genre === g)).map(g => <Chip key={g} on={genre === g} label={g} onClick={() => setGenre(genre === g ? '' : g)} />)}
            </div>
            <div className="sf-row"><span className="sf-lab">Decade</span>
              <Chip on={!dec} label="All" onClick={() => setDec('')} />
              {decades.map(d => <Chip key={d} on={dec === d} label={d} onClick={() => setDec(dec === d ? '' : d)} />)}
            </div>
            {c.songs.some(s => s.edit) && <label className="sf-clean"><input type="checkbox" checked={cleanOnly} onChange={e => setCleanOnly(e.target.checked)} /> Only songs with clean originals</label>}
          </div>

          <p className="sf-count" aria-live="polite">{shown.length} of {c.songs.length} songs{list.length ? ` · ${list.length} on your list` : ''}</p>
          <ul className="sf-list">
            {shown.map(s => {
              const on = list.includes(s.id);
              return (
                <li key={s.id} className={on ? 'is-on' : ''}>
                  <div className="sf-song">
                    <strong>{s.title}</strong>
                    <span>{s.artist}</span>
                    <small>{s.year} · {s.genre} · {s.vibe}{s.edit ? ' · ' : ''}{s.edit && <em>Clean edit</em>}</small>
                  </div>
                  <button type="button" className="sf-add" aria-pressed={on} aria-label={`${on ? 'Remove' : 'Add'} ${s.title} ${on ? 'from' : 'to'} your ${c.ban ? 'do-not-play ' : ''}list`} onClick={() => toggle(s.id)}>
                    {c.ban ? (on ? 'Banned' : "Don't play") : (on ? 'Added' : '+ Add')}
                  </button>
                </li>
              );
            })}
            {!shown.length && <li className="sf-empty">No songs match all of those. Clear a filter.</li>}
          </ul>

          {c.live && (
            <aside className="sf-live" aria-label="Live violin for this moment">
              <div className="sf-live-copy">
                <span className="sf-live-tag">Make it live</span>
                <p>{c.live}</p>
                <p className="sf-fine">Live violin can be booked for a single moment, added to your DJ booking. <a href="https://soulshadesmusic.com/">Hear Soul Shades</a></p>
              </div>
              <label className="sf-clean sf-live-check">
                <input type="checkbox" checked={live} onChange={e => toggleLive(e.target.checked)} /> Add live violin to my request
              </label>
            </aside>
          )}

          <section className="vn-sec sf-mine" id="my-list" aria-label="Your list">
            <h2 className="vn-h2">{c.ban ? 'Your do-not-play list' : 'Your shortlist'}</h2>
            {picked.length > 0 && <ol className="pl-list">{picked.map(s => <li key={s.id}><strong>{s.title}</strong><span>{s.artist}</span></li>)}</ol>}
            {c.ban && (
              <div className="sf-extra">
                <label htmlFor="sf-extra">Anything else to rule out? One song or artist per line.</label>
                <textarea id="sf-extra" rows={4} maxLength={1500} value={extra} onChange={e => setExtra(e.target.value)} placeholder={'Song title, artist\nAny song by ...'} />
              </div>
            )}
            {lines.length ? (
              <>
                <div className="sf-actions">
                  <button type="button" className="btn-gold" onClick={sendToDJ}>Send it to DJ DX with my date</button>
                  {picked.length > 0 && <button type="button" className="btn-ghost" onClick={share}>{copied ? 'Link copied' : 'Share this list'}</button>}
                </div>
                <p className="vn-p sf-fine">{c.ban ? 'The share link opens this page with your picks ticked, so your partner can add to it. Songs you type in go with the list when you send it to DJ DX.' : 'The share link opens this page with your songs already picked, so your partner can add to it.'}</p>
              </>
            ) : <p className="vn-p">Tap <strong>{c.ban ? "Don't play" : '+ Add'}</strong> on any song. Your picks stay on this device and you can share them as a link.</p>}
          </section>

          <section className="vn-sec">
            <h2 className="vn-h2">{c.howH2}</h2>
            {c.how.map(p => <p className="vn-p" key={p.slice(0, 24)}>{p}</p>)}
          </section>

          <section className="vn-sec" id="faq">
            <h2 className="vn-h2">{c.faqH2 ?? 'Questions couples ask'}</h2>
            {c.faq.map(f => <div key={f.q} className="pl-faq"><h3>{f.q}</h3><p className="vn-p">{f.a}</p></div>)}
          </section>

          <section className="vn-sec">
            <h2 className="vn-h2">More for the music plan</h2>
            {kind === 'sweet16' ? (
              <p className="vn-p">
                {c.others.map((o, n) => <span key={o.to}>{n ? ' · ' : ''}<Link to={o.to}>{o.label}</Link></span>)} ·{' '}
                <Link to="/violin-dj-duo-nyc-nj">DJ and live violin</Link> · <Link to="/sweet-16-dj-hudson-valley-ny">Sweet 16 DJ in the Hudson Valley</Link>
              </p>
            ) : (<>
            <p className="vn-p">
              {c.others.map(o => <span key={o.to}><Link to={o.to}>{o.label}</Link> · </span>)}<Link to="/plan">Full wedding music plan</Link> ·{' '}
              <Link to="/wedding-entertainment-package-nyc-nj">Ceremony violin and reception DJ, one booking</Link> ·{' '}
              <Link to="/wedding-dj-nyc-nj">Wedding DJ in NYC and NJ</Link>
            </p>
            <p className="vn-p">
              Still choosing your first dance? Violinist Julie Schatz has a <a href="https://julieschatzmusic.com/first-dance-song-finder/">first dance song finder</a>, plus finders for the <a href="https://julieschatzmusic.com/walking-down-the-aisle-song-finder/">walk down the aisle</a> and <a href="https://julieschatzmusic.com/parent-dance-song-finder/">parent dances</a>.
              She and DJ DX perform together as <a href="https://soulshadesmusic.com/">Soul Shades</a>.
            </p>
            </>)}
          </section>
        </div>
      </main>

      <section id="booking" className="booking" style={{ padding: '80px 24px' }}>
        <div className="section-inner">
          <div className="booking-layout">
            <div className="booking-left">
              <div className="sec-overline"><span className="sec-label">Check a Date</span></div>
              {c.ban
                ? <h2 className="sec-title">A DJ who <span>reads the list</span></h2>
                : <h2 className="sec-title">Want these <span>mixed live?</span></h2>}
              <p style={{ color: 'color-mix(in srgb, var(--white) 55%, transparent)', lineHeight: 1.8, marginTop: '16px' }}>
                Send your date and venue. Your {c.ban ? 'list' : 'shortlist'} goes in the message, and you hear back within 24 hours.
              </p>
            </div>
            <div className="booking-right">
              <BookingForm key={formKey} formName={`song_finder_${c.event}`} initial={{ eventType: c.eventType ?? 'Wedding', message }} />
            </div>
          </div>
        </div>
      </section>
      <AuthorBio />
      <StickyMobileCTA formName={`song_finder_${c.event}_sticky`} label="Check My Date" />
      <SiteFooter />
    </>
  );
}
