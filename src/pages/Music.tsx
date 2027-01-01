import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Check } from 'lucide-react';
import SiteNav from '../components/SiteNav';
import SiteFooter from '../components/SiteFooter';
import { useCart, CartFab, CartPanel } from '../components/CartContext';
import { usePlayer } from '../components/PlayerContext';
import { defaultCatalog, type Track } from '../catalog';
import { RELEASE_STORE } from '../data/releaseStore';
import NewRelease from '../components/NewRelease';
import { MADE_FROM_SCRATCH_LINKS, SINGLES, UNFORTUNATE_CHILD, appleUrl, musicSchema, youtubeUrl, type OfficialSong } from '../data/releases';

/* ── Types ── */
interface ReleaseTrack {
  title: string;
  featuring?: string;
  preview: string;
}

interface Release {
  id: string;
  title: string;
  type: 'Album' | 'Single' | 'EP';
  year: string;
  cover: string;
  genre: string;
  tracks: ReleaseTrack[];
  buyUrl?: string;
  streamUrl?: string;
}

/* ── Data ── */
const albums: Release[] = [
  {
    id: 'unfortunate-child',
    title: 'The Unfortunate Child',
    type: 'Album',
    year: '2014',
    cover: '/covers/the-unfortunate-child.png',
    genre: 'Hip-Hop',
    tracks: [
      { title: 'Deep Inside',       featuring: 'Goldie',                   preview: '/previews/tuc-deep-inside.mp3' },
      { title: 'In The Park',       featuring: 'DJ Madden',                preview: '/previews/tuc-in-the-park.mp3' },
      { title: 'Left Right',        featuring: 'DJ Madden',                preview: '/previews/tuc-left-right.mp3' },
      { title: 'Many Dreams',       featuring: 'DJ Madden',                preview: '/previews/tuc-many-dreams.mp3' },
      { title: 'Shot Down',         featuring: 'Simeon Gold',              preview: '/previews/tuc-shot-down.mp3' },
      { title: 'Summer Solstice',   featuring: 'Goldie & Kate Kilbourne',  preview: '/previews/tuc-summer-solstice.mp3' },
      { title: 'The Chorus',                                                preview: '/previews/tuc-the-chorus.mp3' },
      { title: "Thug Doesn't Rest", featuring: 'Goldie',                   preview: '/previews/tuc-thug-doesnt-rest.mp3' },
    ],
  },
  {
    id: 'made-from-scratch',
    title: 'Made From Scratch',
    type: 'Album',
    year: '2015',
    cover: '/covers/made-from-scratch.jpg',
    genre: 'Hip-Hop',
    tracks: [
      { title: 'So Simple',                                                 preview: '/previews/mfs-so-simple.mp3' },
      { title: 'Ninja of Rap',   featuring: 'DJ Madden',                   preview: '/previews/mfs-ninja-of-rap.mp3' },
      { title: "You Don't Stop", featuring: 'DJ Madden',                   preview: '/previews/mfs-you-dont-stop.mp3' },
      { title: 'Tape Pop',       featuring: 'DJ Madden, Beast Mode Billy', preview: '/previews/mfs-tape-pop.mp3' },
      { title: "Don't Worry",    featuring: 'DJ Madden',                   preview: '/previews/mfs-dont-worry.mp3' },
      { title: 'Bond',           featuring: 'DJ Madden',                   preview: '/previews/mfs-bond.mp3' },
      { title: 'Shining Stars',  featuring: 'DJ Madden',                   preview: '/previews/mfs-shining-stars.mp3' },
      { title: 'Twerk It',       featuring: 'DJ Madden',                   preview: '/previews/mfs-twerk-it.mp3' },
      { title: 'Riots',                                                     preview: '/previews/mfs-riots.mp3' },
    ],
  },
];

/* Remixes, blends and collaborations sold here but not on the stores as DJ DX
   releases. They stay out of the song data Google reads (src/data/releases.ts). */
const vault: ReleaseTrack[] = [
  { title: 'Hello',                featuring: 'Adele',               preview: '/previews/single-adele-feat.-dj-dx--hello.mp3' },
  { title: 'My Baby',              featuring: 'El DaBarge',           preview: '/previews/single-el-dabarge--my-baby.mp3' },
  { title: 'Make It a Better Day', featuring: '2Pac',                 preview: '/previews/single-2-pac--make-it-a-better-day.mp3' },
  { title: 'Two of Us',            featuring: 'Bill Withers',         preview: '/previews/single-bill-withers--two-of-us.mp3' },
  { title: "I'm Outstanding",      featuring: 'Catamounts',           preview: '/previews/single-catamounts--im-outstanding.mp3' },
  { title: 'Crime Side',           featuring: 'DJ Madden',            preview: '/previews/single-dj-madden--crime-side.mp3' },
  { title: 'How Deep Is Our Bond', featuring: 'DJ Madden',            preview: '/previews/single-dj-madden--how-deep-is-our-bond.mp3' },
  { title: 'March It Out',         featuring: 'DJ Madden',            preview: '/previews/single-dj-madden--march-it-out.mp3' },
  { title: 'Radio Shook',          featuring: 'DJ Madden',            preview: '/previews/single-dj-madden--radio-shook.mp3' },
  { title: 'This Is Hip-Hop',      featuring: 'DJ Madden',            preview: '/previews/single-dj-madden--this-is-hip-hop.mp3' },
  { title: 'When I Rhyme',         featuring: 'DJ Madden',            preview: '/previews/single-dj-madden--when-i-rhyme.mp3' },
  { title: 'Dark Paradise',        featuring: 'Lana Del Rey',         preview: '/previews/single-lana-del-rey--dark-paradise.mp3' },
  { title: 'Lonely Girl',          featuring: 'The Weeknd',           preview: '/previews/single-the-weeknd--lonely-girl.mp3' },
  { title: 'Harmonia',             featuring: 'Funkerman',            preview: '/previews/single-funkerman_feat.dj_dx_-_harmonia.mp3' },
  { title: 'Help Me Stand',        featuring: 'Deniz Reno',           preview: '/previews/single-deniz-reno--help-me-stand.mp3' },
  { title: 'Boys',                 featuring: 'KEMPEL, DJ Madden',    preview: '/previews/single-kempel-feat.-dj-dx-dj-madden---boys.mp3' },
];

/* ── Helpers — convert to Track shape for the shared cart ── */
let _nextId = 2000;
function makeTrack(title: string, artists: string, preview: string): Track {
  const forSale = preview ? RELEASE_STORE.find(r => r.preview === preview) ?? defaultCatalog.find(r => r.preview === preview && r.r2FileName) : undefined;
  return { id: forSale?.id ?? _nextId++, title, artists, tag: 'Original', preview, visible: true, order: 0, r2FileName: forSale?.r2FileName };
}

/** Checkout can only deliver songs listed in src/data/releaseStore.ts or src/catalog.ts; the rest show no Buy button. */
const sellable = (t: Track) => !!t.r2FileName;

/* ── Icons ── */
const PlayIcon = () => (
  <svg viewBox="0 0 16 16" fill="currentColor" width="12" height="12" aria-hidden="true">
    <polygon points="3,1 14,8 3,15" />
  </svg>
);
const PauseIcon = () => (
  <svg viewBox="0 0 16 16" fill="currentColor" width="12" height="12" aria-hidden="true">
    <rect x="2" y="1" width="4" height="14" rx="1"/><rect x="10" y="1" width="4" height="14" rx="1"/>
  </svg>
);
const ShareIcon = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/>
    <polyline points="16 6 12 2 8 6"/>
    <line x1="12" y1="2" x2="12" y2="15"/>
  </svg>
);

/** Where to hear the official release. */
function Listen({ song, title }: { song?: Pick<OfficialSong, 'apple' | 'youtube'>; title: string }) {
  const links = song ? ([['Apple Music', appleUrl(song)], ['YouTube', youtubeUrl(song)]] as const).filter(l => l[1]) : [];
  if (!links.length) return null;
  return (
    <span className="rl-listen">
      {links.map(([name, href]) => <a key={name} href={href} target="_blank" rel="noopener noreferrer" aria-label={`${title} on ${name}`}>{name}</a>)}
    </span>
  );
}

/* ── Component ── */
export default function Music() {
  const [toastKey, setToastKey] = useState<string | null>(null);
  const { cart, addToCart } = useCart();
  const { play, playingTrack, isPlaying } = usePlayer();
  const playingPreview = playingTrack?.preview ?? null;

  async function handleShare(
    e: React.MouseEvent,
    title: string,
    key: string,
    albumId?: string,
  ) {
    e.stopPropagation();
    const origin = window.location.origin;
    const pageUrl = `${origin}/music`;
    const shareData = {
      title: `${title} · DJ DX`,
      text: `🎵 ${title} by DJ DX. Listen at djdxmusic.com`,
      url: pageUrl,
    };
    if (navigator.share) {
      // On mobile, try attaching the OG image as a file for richer previews
      if (albumId && navigator.canShare) {
        try {
          const ogUrl = `${origin}/api/og?type=album&track=${encodeURIComponent(title)}&album=${encodeURIComponent(albumId)}`;
          const imgRes = await fetch(ogUrl);
          const blob   = await imgRes.blob();
          const file   = new File([blob], 'djdx-track.png', { type: 'image/png' });
          if (navigator.canShare({ files: [file] })) {
            await navigator.share({ ...shareData, files: [file] });
            return;
          }
        } catch { /* fall through to text share */ }
      }
      try { await navigator.share(shareData); } catch { /* cancelled */ }
    } else {
      await navigator.clipboard.writeText(pageUrl);
      setToastKey(key);
      setTimeout(() => setToastKey(null), 2500);
    }
  }

  // Stable track objects per session (ids fixed after first render)
  const [albumTrackObjects] = useState(() => new Map<string, Track>());
  const [singleTrackObjects] = useState(() => new Map<string, Track>());

  function getAlbumTrack(albumTitle: string, track: ReleaseTrack): Track {
    const key = `${albumTitle}::${track.title}`;
    if (!albumTrackObjects.has(key)) {
      const artists = track.featuring ? `DJ DX ft. ${track.featuring}` : 'DJ DX';
      albumTrackObjects.set(key, makeTrack(`${track.title} (${albumTitle})`, artists, track.preview));
    }
    return albumTrackObjects.get(key)!;
  }

  function getSingleTrack(track: ReleaseTrack): Track {
    if (!singleTrackObjects.has(track.preview)) {
      const artists = track.featuring ? `DJ DX ft. ${track.featuring}` : 'DJ DX';
      singleTrackObjects.set(track.preview, makeTrack(track.title, artists, track.preview));
    }
    return singleTrackObjects.get(track.preview)!;
  }

  function playPreview(e: React.MouseEvent, trackObj: Track) {
    e.stopPropagation();
    play(trackObj);
  }

  function scrollTo(id: string) {
    const el = document.getElementById(id);
    if (el) {
      const nav = document.querySelector('.nav') as HTMLElement | null;
      const offset = (nav?.offsetHeight ?? 70) + 16;
      const top = el.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  }

  /** One row of the Singles or Vault table. Previews need an audio file here. */
  function row(kind: string, track: ReleaseTrack, i: number, song?: OfficialSong) {
    const cartTrack = getSingleTrack(track);
    const inCart = cart.some(t => t.id === cartTrack.id);
    const listen = song && (youtubeUrl(song) ?? appleUrl(song));
    const meta = [song?.by, track.featuring && `feat. ${track.featuring}`, song?.released.slice(0, 4)].filter(Boolean).join(' · ');
    return (
      <div key={track.title} className={`rl-single-row${playingPreview === track.preview ? ' rl-single-row--playing' : ''}`}>
        {track.preview ? (
        <button
          className="rl-track-play"
          onClick={e => playPreview(e, cartTrack)}
          aria-label={playingPreview === track.preview && isPlaying ? 'Pause' : 'Play preview'}
        >
          {playingPreview === track.preview && isPlaying ? <PauseIcon /> : <PlayIcon />}
        </button>
        ) : listen ? (
          <a className="rl-track-play rl-track-play--out" href={listen} target="_blank" rel="noopener noreferrer" aria-label={`Listen to ${track.title} on ${song?.youtube ? 'YouTube' : 'Apple Music'}`}><PlayIcon /></a>
        ) : <span />}
        <span className="rl-track-num">{String(i + 1).padStart(2, '0')}</span>
        <div className="rl-track-info">
          <span className="rl-track-title">{track.title}</span>
          {meta && <span className="rl-track-feat">{meta}</span>}
          <Listen title={track.title} song={song} />
        </div>
        <div className="rl-track-actions">
          <button
            className="rl-share-btn"
            onClick={e => handleShare(e, track.title, `${kind}-${i}`)}
            aria-label={`Share ${track.title}`}
          >
            <ShareIcon />
            <span>Share</span>
            {toastKey === `${kind}-${i}` && <span className="rl-share-toast">Link Copied!</span>}
          </button>
          {sellable(cartTrack) && (
          <button
            className={`rl-track-buy${inCart ? ' rl-track-buy--added' : ''}`}
            onClick={e => addToCart(e, cartTrack)}
          >
            {inCart ? '✓' : 'Buy'}
          </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="rl-page">
      <Helmet>
        <title>DJ DX Discography | Albums, Singles & Productions</title>
        <meta name="description" content="Every DJ DX album and single with links to Apple Music and YouTube, plus remixes and collaborations. Preview 40 seconds of each track and buy downloads." />
        <link rel="canonical" href="https://djdxmusic.com/music" />
        <meta property="og:type" content="music.musician" />
        <meta property="og:url" content="https://djdxmusic.com/music" />
        <meta property="og:title" content="DJ DX Discography | Albums, Singles & Productions" />
        <meta property="og:description" content="Browse the full DJ DX discography — albums, singles, and original productions. Preview the tracks." />
        <meta property="og:image" content="https://djdxmusic.com/og-image.jpg" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="DJ DX Discography | Albums, Singles & Productions" />
        <meta name="twitter:description" content="Browse the full DJ DX discography — albums, singles, and original productions." />
        <meta name="twitter:image" content="https://djdxmusic.com/og-image.jpg" />
        <script type="application/ld+json">{JSON.stringify(musicSchema(albums[0].tracks))}</script>
      </Helmet>
      <SiteNav />

      {/* ── HERO ── */}
      <section className="rl-hero">
        <div className="rl-hero-bg" aria-hidden="true" />
        <div className="rl-hero-content">
          <p className="rl-hero-overline">Discography</p>
          <h1 className="rl-hero-title">DJ DX</h1>
          <p className="rl-hero-sub">DJ · Producer · Recording Artist</p>
          <div className="rl-hero-counts">
            <span><strong>{albums.length}</strong> Albums</span>
            <span className="rl-hero-div" />
            <span><strong>{SINGLES.length}</strong> Singles</span>
            <span className="rl-hero-div" />
            <span><strong>{albums.reduce((s, a) => s + a.tracks.length, 0) + SINGLES.length + vault.length}</strong> Tracks</span>
          </div>
        </div>
      </section>

      {/* ── STICKY SUBNAV ── */}
      <nav className="rl-subnav">
        <div className="rl-subnav-inner">
          <button className="rl-subnav-link" onClick={() => scrollTo('rl-albums')}>Albums</button>
          {albums.map(a => (
            <button key={a.id} className="rl-subnav-link rl-subnav-link--album" onClick={() => scrollTo(a.id)}>
              {a.title}
            </button>
          ))}
          <button className="rl-subnav-link" onClick={() => scrollTo('rl-singles')}>Singles</button>
          <button className="rl-subnav-link" onClick={() => scrollTo('rl-vault')}>Vault</button>
        </div>
      </nav>

      {/* ── ALBUMS ── */}
      <NewRelease where="music" />

      <section id="rl-albums" className="rl-section">
        <div className="rl-section-label">
          <span className="rl-section-num">01</span>
          <span>Albums</span>
        </div>

        {albums.map((album, ai) => (
          <div key={album.id} id={album.id} className={`rl-album${ai % 2 === 1 ? ' rl-album--flip' : ''}`}>
            {/* Cover */}
            <div className="rl-album-cover-wrap">
              {album.cover ? (
                <img src={album.cover} alt={album.title} className="rl-album-cover" />
              ) : (
                <div className="rl-album-cover rl-album-cover--empty">
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="0.8" width="80" height="80" opacity="0.15">
                    <circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/>
                  </svg>
                </div>
              )}
              <div className="rl-album-cover-glow" aria-hidden="true" />
            </div>

            {/* Info + tracks */}
            <div className="rl-album-body">
              <div className="rl-album-meta">
                <span className="rl-album-type">{album.type}</span>
                <span className="rl-album-year">{album.year}</span>
              </div>
              <h2 className="rl-album-title">{album.id === 'made-from-scratch' ? <Link to="/music/made-from-scratch">{album.title}</Link> : album.title}</h2>
              <p className="rl-album-genre">{album.genre} · {album.tracks.length} tracks</p>

              <div className="rl-album-ctas">
                {album.tracks.every(t => sellable(getAlbumTrack(album.title, t))) && <button
                  className="rl-cta"
                  onClick={e => album.tracks.forEach(t => addToCart(e, getAlbumTrack(album.title, t)))}
                >
                  Add Full Album to Cart
                </button>}
                {album.id === 'made-from-scratch' && <Link className="rl-cta" to="/music/made-from-scratch">Credits, videos and photos</Link>}
              </div>

              {/* Track list */}
              <div className="rl-tracklist">
                {album.tracks.map((track, ti) => {
                  const cartTrack = getAlbumTrack(album.title, track);
                  const inCart = cart.some(t => t.id === cartTrack.id);
                  return (
                    <div key={ti} className={`rl-track${playingPreview === track.preview ? ' rl-track--playing' : ''}`}>
                      <button
                        className="rl-track-play"
                        onClick={e => playPreview(e, cartTrack)}
                        aria-label={playingPreview === track.preview && isPlaying ? 'Pause' : 'Play preview'}
                      >
                        {playingPreview === track.preview && isPlaying ? <PauseIcon /> : <PlayIcon />}
                      </button>
                      <span className="rl-track-num">{String(ti + 1).padStart(2, '0')}</span>
                      <div className="rl-track-info">
                        <span className="rl-track-title">{track.title}</span>
                        {track.featuring && <span className="rl-track-feat">feat. {track.featuring}</span>}
                        <Listen title={track.title} song={(album.id === 'made-from-scratch' ? MADE_FROM_SCRATCH_LINKS : UNFORTUNATE_CHILD)[track.title]} />
                      </div>
                      <div className="rl-track-actions">
                        <button
                          className="rl-share-btn"
                          onClick={e => handleShare(e, track.title, `album-${album.id}-${ti}`, album.id)}
                          aria-label={`Share ${track.title}`}
                        >
                          <ShareIcon />
                          <span>Share</span>
                          {toastKey === `album-${album.id}-${ti}` && <span className="rl-share-toast">Link Copied!</span>}
                        </button>
                        {sellable(cartTrack) && <button
                          className={`rl-track-buy${inCart ? ' rl-track-buy--added' : ''}`}
                          onClick={e => addToCart(e, cartTrack)}
                        >
                          {inCart ? <><Check size={12} strokeWidth={3} /><span>Added</span></> : 'Buy'}
                        </button>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* ── SINGLES ── */}
      <section id="rl-singles" className="rl-section rl-section--singles">
        <div className="rl-section-label">
          <span className="rl-section-num">02</span>
          <span>Singles</span>
          <span className="rl-section-count">{SINGLES.length} releases · 2015–2026</span>
        </div>
        <div className="rl-singles-table">
          {SINGLES.map((s, i) => row('single', { title: s.title, featuring: s.featuring?.join(', '), preview: s.preview ?? '' }, i, s))}
        </div>
      </section>

      {/* ── VAULT ── */}
      <section id="rl-vault" className="rl-section rl-section--singles">
        <div className="rl-section-label">
          <span className="rl-section-num">03</span>
          <span>Vault</span>
          <span className="rl-section-count">{vault.length} remixes and collaborations</span>
        </div>
        <div className="rl-singles-table">
          {vault.map((t, i) => row('vault', t, i))}
        </div>
      </section>

      <CartFab />
      <CartPanel />
      <SiteFooter />
    </div>
  );
}
