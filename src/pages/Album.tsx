import { WaveStrip, WaveVideo } from '../components/Wave';
import { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useParams } from 'react-router-dom';
import SiteNav from '../components/SiteNav';
import SiteFooter from '../components/SiteFooter';
import { usePlayer } from '../components/PlayerContext';
import type { Track } from '../catalog';
import { albumBySlug, type Album as AlbumData, type AlbumVideo } from '../data/albums';
import { humanDate } from '../data/photos';
import { pageForSrc, thumbOf } from '../data/photoPages';
import { SITE } from '../lib/mediaRights';
import { MADE_FROM_SCRATCH_LINKS, songLinks } from '../data/releases';
import AuthorBio from '../components/AuthorBio';
import '../photos.css';
import '../album.css';

const DJDX_ID = `${SITE}/#djdx`;

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
const iso = (s: number) => `PT${Math.floor(s / 60)}M${Math.round(s % 60)}S`;

function albumSchema(a: AlbumData, url: string) {
  const videos = a.videos.map(v => ({
    '@type': 'VideoObject',
    '@id': `${url}#video-${v.youtubeId}`,
    name: `${v.title} (official music video)`,
    description: `Official music video for ${v.title} by DJ DX${v.featuring ? ` featuring ${v.featuring}` : ''}, from the album ${a.title}. Filmed by ${v.filmedBy}: ${v.locations.join('; ')}.`,
    thumbnailUrl: `${SITE}${v.poster}`,
    uploadDate: `${v.published}T12:00:00-05:00`,
    duration: iso(v.seconds),
    contentUrl: `${SITE}${v.file}.mp4`,
    url: `${SITE}/videos/${v.file.split('/').pop()}`,
    sameAs: `https://www.youtube.com/watch?v=${v.youtubeId}`,
    creator: { '@type': 'Person', name: v.filmedBy },
    contentLocation: v.locations.map(name => ({ '@type': 'Place', name })),
    isPartOf: { '@id': `${url}#album` },
  }));
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'MusicAlbum',
      '@id': `${url}#album`,
      name: a.title,
      url,
      description: a.intro,
      image: `${SITE}${a.cover}.jpg`,
      datePublished: a.released,
      genre: a.genre,
      numTracks: a.tracks.length,
      albumProductionType: 'https://schema.org/StudioAlbum',
      albumReleaseType: 'https://schema.org/AlbumRelease',
      byArtist: { '@id': DJDX_ID, '@type': 'MusicGroup', name: a.artist },
      producer: [{ '@id': DJDX_ID }, { '@type': 'Person', name: 'DJ Madden' }],
      copyrightHolder: { '@id': DJDX_ID },
      copyrightYear: Number(a.released.slice(0, 4)),
      sameAs: [a.appleMusic],
      track: {
        '@type': 'ItemList',
        numberOfItems: a.tracks.length,
        itemListElement: a.tracks.map((t, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          item: {
            '@type': 'MusicRecording',
            name: t.title,
            url: `${url}#track-${i + 1}`,
            byArtist: { '@id': DJDX_ID },
            ...(t.featuring ? { contributor: t.featuring.split(', ').map(name => ({ '@type': 'Person', name })) } : {}),
            ...(t.seconds ? { duration: iso(t.seconds) } : {}),
            ...(MADE_FROM_SCRATCH_LINKS[t.title] ? { sameAs: songLinks(MADE_FROM_SCRATCH_LINKS[t.title]) } : {}),
            inAlbum: { '@id': `${url}#album` },
          },
        })),
      },
      subjectOf: videos.map(v => ({ '@id': v['@id'] })),
    },
    ...videos.map(v => ({ '@context': 'https://schema.org', ...v })),
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      about: { '@id': `${url}#album` },
      mainEntity: a.faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: 'Music', item: `${SITE}/music` },
        { '@type': 'ListItem', position: 3, name: a.title, item: url },
      ],
    },
  ];
}

/** The HD file loads only when the visitor presses play: the page stays fast. */
function MusicVideo({ v, album }: { v: AlbumVideo; album: string }) {
  const [on, setOn] = useState(false);
  return (
    <figure className="al-video">
      <div className="al-video-frame">
        {on ? (
          <WaveVideo
            src={`${v.file}.mp4`}
            poster={v.poster}
            title={`${v.title}, official music video by DJ DX`}
            autoPlay preload="auto"
          />
        ) : (
          <button type="button" className="al-video-play" onClick={() => setOn(true)} aria-label={`Play the ${v.title} music video`}>
            <img src={v.poster} alt={v.posterAlt} width="1280" height="720" loading="lazy" decoding="async" />
            <WaveStrip src={`${v.file}.mp4`} />
            <span className="al-video-mark" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 10 10" fill="currentColor"><path d="M2.5 1.2l6 3.8-6 3.8z" /></svg></span>
            <span className="al-video-len">{clock(v.seconds)}</span>
          </button>
        )}
      </div>
      <figcaption>
        <h3 className="al-video-title">{v.title}{v.featuring && <span> feat. {v.featuring}</span>}</h3>
        <dl className="phr-facts al-video-facts">
          <div><dt>Album</dt><dd>{album}</dd></div>
          <div><dt>Filmed by</dt><dd>{v.filmedBy}</dd></div>
          <div><dt>Filmed at</dt><dd>{v.locations.join(' · ')}</dd></div>
          <div><dt>Released</dt><dd><time dateTime={v.published}>{humanDate(v.published)}</time></dd></div>
        </dl>
        <a className="al-video-page" href={`/videos/${v.file.split('/').pop()}`}>Open the video page</a>
      </figcaption>
    </figure>
  );
}

const base = (src: string) => src.split('/').pop() || '';

/** Mosaic: first tile large, captions always shown. `show` limits how many are visible; the rest stay in the page for search. */
function PhotoGrid({ list, wide = [], show, three }: { list: AlbumData['photos']; wide?: string[]; show?: number; three?: boolean }) {
  const [all, setAll] = useState(false);
  const cut = show && !all && list.length > show ? show : 0;
  return (
    <>
    <ul className={`al-grid${three ? ' al-grid--three' : ' al-mosaic'}${cut ? ' is-cut' : ''}`} style={cut ? { ['--al-show' as string]: cut } : undefined}>
      {list.map((ph, i) => {
        const page = pageForSrc(`${ph.src}.jpg`);
        // The big tiles are shown wider than the 480 px copy
        const big = (!three && i === 0) || wide.includes(base(ph.src));
        const img = <img srcSet={page && big ? `${thumbOf(page.slug)} 480w, ${ph.src}.webp ${ph.w}w` : undefined} sizes={page && big ? '(max-width: 700px) 92vw, 640px' : undefined} src={page ? thumbOf(page.slug) : `${ph.src}.webp`} alt={ph.alt} width="480" height={Math.round(480 * ph.h / ph.w)} loading="lazy" decoding="async" />;
        return (
          <li key={ph.src} className={[ph.h > ph.w ? 'is-tall' : '', !three && i === 0 ? 'al-lead' : '', wide.includes(base(ph.src)) ? 'al-wide' : '', cut && i >= cut ? 'is-more' : ''].filter(Boolean).join(' ') || undefined}>
            {page ? <Link to={`/photos/${page.slug}`}>{img}<span>{ph.title}</span></Link> : img}
          </li>
        );
      })}
    </ul>
    {show && list.length > show && (
      <button type="button" className="al-show-all" aria-expanded={all} onClick={() => setAll(v => !v)}>
        {all ? 'Show fewer photos' : `Show all ${list.length} photos`}
      </button>
    )}
    </>
  );
}

export default function Album() {
  const { slug = '' } = useParams();
  const a = albumBySlug(slug);
  const { play, playingTrack, isPlaying } = usePlayer();
  useEffect(() => { if (!location.hash) window.scrollTo(0, 0); }, [slug]);

  const tracks = useMemo<(Track | null)[]>(() => (a?.tracks ?? []).map((t, i) => t.preview ? {
    id: 3000 + i, title: `${t.title} (${a!.title})`, artists: t.featuring ? `DJ DX ft. ${t.featuring}` : 'DJ DX',
    tag: 'Original', preview: t.preview, visible: true, order: 0,
  } : null), [a]);

  if (!a) {
    return (
      <>
        <Helmet><title>Album not found | DJ DX</title><meta name="robots" content="noindex" /></Helmet>
        <SiteNav />
        <main className="phr-main"><div className="phr-inner"><h1 className="phr-title">Album not found</h1>
          <p className="phr-lead">See all <Link to="/music">DJ DX music</Link>.</p></div></main>
        <SiteFooter />
      </>
    );
  }

  const url = `${SITE}/music/${a.slug}`;
  const year = a.released.slice(0, 4);
  const title = `${a.title} (${year}) · Hip Hop Album by DJ DX`;
  const desc = `${a.title}, the ${year} hip hop album by DJ DX, produced with DJ Madden in Jersey City. Tracks, credits, music videos and photos.`;
  const shootAll = a.photos.filter(p => p.set === 'shoot');
  const rank = (p: AlbumData['photos'][number]) => { const i = a.featured.indexOf(base(p.src)); return i < 0 ? a.featured.length : i; };
  const shoot = [...shootAll].sort((x, y) => rank(x) - rank(y));
  const videoStills = a.photos.filter(p => p.set === 'video');
  const withAudio = a.tracks.filter(t => t.preview).length;


  return (
    <>
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={desc} />
        <link rel="canonical" href={url} />
        <meta property="og:type" content="music.album" />
        <meta property="og:title" content={`${a.title} by DJ DX`} />
        <meta property="og:description" content={desc} />
        <meta property="og:url" content={url} />
        <meta property="og:image" content={`${SITE}${a.cover}.jpg`} />
        <meta property="og:image:alt" content={a.coverAlt} />
        <meta property="music:release_date" content={a.released} />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">{JSON.stringify(albumSchema(a, url))}</script>
      </Helmet>
      <SiteNav />

      <main className="phr-main al-main">
        <div className="phr-inner">
          <nav className="phr-crumbs" aria-label="Breadcrumb">
            <Link to="/music">Music</Link>
            <span aria-hidden="true">/</span>
            <span>{a.title}</span>
          </nav>

          <article className="phr-sheet al-sheet">
            <figure className="phr-figure al-figure">
              <div className="al-pin">
                <div className="phr-frame al-cover">
                  <img src={`${a.cover}.webp`} alt={a.coverAlt} width="1200" height="1200" fetchPriority="high" />
                </div>
                <figcaption className="al-credits">
                  <p className="al-credits-label">Visual credits</p>
                  <dl>
                    <div><dt>Photography and video</dt><dd>{a.shoot.credit}</dd></div>
                    <div><dt>Music videos</dt><dd>{a.videos[0].filmedBy}</dd></div>
                  </dl>
                  <p className="al-credits-note">{a.shoot.credit} and {a.videos[0].filmedBy}, artists from Colombia, created the look of Made From Scratch: the album cover, the photographs and the So Simple and Shining Stars music videos.</p>
                </figcaption>
              </div>
            </figure>

            <div className="phr-record">
              <p className="phr-kicker">Album · {year}</p>
              <h1 className="phr-title al-title">{a.title}</h1>
              <p className="phr-lead">{a.intro}</p>

              <dl className="phr-facts">
                <div><dt>Artist</dt><dd>{a.artist}</dd></div>
                <div><dt>Produced by</dt><dd>{a.producers.join(' and ')}</dd></div>
                <div><dt>Released</dt><dd><time dateTime={a.released}>{humanDate(a.released)}</time></dd></div>
                <div><dt>Genre</dt><dd>{a.genre}</dd></div>
                <div><dt>Length</dt><dd>{a.tracks.length} tracks, {a.minutes} minutes</dd></div>
                <div><dt>Recorded at</dt><dd>{a.recordedAt}</dd></div>
                <div><dt>Album photos</dt><dd>{a.shoot.credit}, at {a.shoot.place.replace(', New Jersey', '')}, {humanDate(a.shoot.date)}</dd></div>
                <div><dt>Music videos</dt><dd>{a.videos.map(v => v.title).join(' and ')}, filmed by {a.videos[0].filmedBy}</dd></div>
                <div><dt>Copyright</dt><dd>{a.phonographic}</dd></div>
                <div><dt>Listen</dt><dd><a href={a.appleMusic} target="_blank" rel="noopener noreferrer">Apple Music</a> · <a href="https://open.spotify.com/artist/4gGFdpDwEe8zIY1XSE3dGe" target="_blank" rel="noopener noreferrer">Spotify</a></dd></div>
              </dl>

              <div className="al-tracks" id="tracks">
                <h2 className="phr-label al-tracks-h">Track list</h2>
                <ol>
                  {a.tracks.map((t, i) => {
                    const tr = tracks[i];
                    const on = !!tr && playingTrack?.preview === tr.preview;
                    return (
                      <li key={t.title} id={`track-${i + 1}`} className={on ? 'is-on' : undefined}>
                        {tr ? (
                          <button type="button" className="al-play" onClick={() => play(tr)} aria-label={on && isPlaying ? `Pause ${t.title}` : `Play a preview of ${t.title}`}>
                            {on && isPlaying
                              ? <svg width="11" height="11" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="2" y="1" width="4" height="14" rx="1" /><rect x="10" y="1" width="4" height="14" rx="1" /></svg>
                              : <svg width="11" height="11" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><polygon points="3,1 14,8 3,15" /></svg>}
                          </button>
                        ) : <span className="al-play al-play--off" aria-hidden="true" />}
                        <span className="al-num">{String(i + 1).padStart(2, '0')}</span>
                        <span className="al-name">{t.title}{t.featuring && <small>feat. {t.featuring}</small>}</span>
                        <span className="al-len">{t.seconds ? clock(t.seconds) : ''}</span>
                      </li>
                    );
                  })}
                </ol>
                <p className="al-note">{withAudio} of {a.tracks.length} tracks have a 40-second preview here. The full album is on <a href={a.appleMusic} target="_blank" rel="noopener noreferrer">Apple Music</a>.</p>
              </div>
            </div>
          </article>

          <section className="al-section" aria-labelledby="al-videos">
            <p className="phr-kicker">Music videos</p>
            <h2 className="phr-h2" id="al-videos">{a.videos.map(v => v.title).join(' and ')}</h2>
            <div className="al-videos">
              {a.videos.map(v => <MusicVideo key={v.youtubeId} v={v} album={a.title} />)}
            </div>
          </section>

          <div className="al-section al-duo">
          <section className="al-story" aria-labelledby="al-making">
            <p className="phr-kicker">The making of</p>
            <h2 className="phr-h2" id="al-making">Made in Jersey City</h2>
            {a.making.map(p => <p key={p.slice(0, 24)} className="phr-text">{p}</p>)}
          </section>

          <section className="al-faq" aria-labelledby="al-faq">
            <p className="phr-kicker">Quick answers</p>
            <h2 className="phr-h2" id="al-faq">{a.title}, in short</h2>
            <dl className="al-faq-list">
              {a.faq.map(f => <div key={f.q}><dt>{f.q}</dt><dd>{f.a}</dd></div>)}
            </dl>
          </section>
          </div>

          <section className="al-section" aria-labelledby="al-shoot">
            <p className="phr-kicker">The album photo shoot · {humanDate(a.shoot.date)}</p>
            <h2 className="phr-h2" id="al-shoot">At Mana Contemporary</h2>
            <p className="phr-meta">Photos by {a.shoot.credit} · {a.shoot.place}</p>
            <PhotoGrid list={shoot} wide={a.wide} show={13} />
          </section>

          <section className="al-section" aria-labelledby="al-stills">
            <p className="phr-kicker">On set</p>
            <h2 className="phr-h2" id="al-stills">The Shining Stars video shoot</h2>
            <p className="phr-meta">Photos by {a.videoShoot.credit}</p>
            <PhotoGrid list={videoStills} three />
          </section>

          <div className="al-section al-bio"><AuthorBio /></div>

          <nav className="al-section al-more" aria-label="More music">
            <Link to="/music" className="al-more-link">All DJ DX music: albums and singles</Link>
          </nav>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
