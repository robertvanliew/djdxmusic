import { pageTitle } from '../lib/pageTitle';
import { WaveStrip, WaveVideo } from '../components/Wave';
import { useEffect, useRef } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useParams } from 'react-router-dom';
import SiteNav from '../components/SiteNav';
import SiteFooter from '../components/SiteFooter';
import { humanDate } from '../data/photos';
import { contextFor } from '../data/photoContext';
import { photoGroups, thumbOf } from '../data/photoPages';
import { clipMoments, momentsFor } from '../data/videoMoments';
import { clock, videoGroupOf, videoGroups, videoPage, videoThumbOf, type VideoPage as Page } from '../data/videoPages';
import { ACQUIRE_URL, LICENSE_PATH, SITE, rightsFor, videoRights } from '../lib/mediaRights';
import { recordVideoHalf, recordVideoPlay } from '../lib/proofTracking';
import '../photos.css';

/* /videos/<slug>: a watch page for one clip, the video twin of the photo
   pages. The clip is the page's main content (first thing on screen, with
   its VideoObject), then the record (event, place, date, who filmed it,
   copyright, licence, length, format), the performers, the rest of that
   event's clips and its photos. Data: src/data/videoPages.ts. */

const DJDX_ID = `${SITE}/#djdx`;
const JULIE_ID = 'https://julieschatzmusic.com/#julie';
const ARCHIVE = `${SITE}/videos`;

/** "A." -> "A.", "A" -> "A." */
const sentence = (t: string) => `${t.replace(/[.\s]+$/, '')}.`;
/** Clip title plus its event, unless the title already names it. */
export const fullName = (title: string, event: string) => (!event || title.toLowerCase().includes(event.toLowerCase()) ? title : `${title}: ${event}`);

export const videoUrl = (slug: string) => `${ARCHIVE}/${slug}`;

/** VideoObject for a clip; unconfirmed camera operators get no creator or copyright claim. */
export function archiveVideoSchema(p: Page, url: string) {
  const { rec } = p;
  const g = videoGroupOf(p);
  const rights = videoRights(rec.credit ?? undefined, rec.date) as Record<string, unknown>;
  if (rec.holderUnconfirmed) { delete rights.copyrightHolder; delete rights.copyrightNotice; delete rights.copyrightYear; }
  if (rec.credit === null) {
    delete rights.creator; delete rights.copyrightHolder; delete rights.copyrightNotice; delete rights.copyrightYear;
    rights.creditText = 'Courtesy of DJ DX';
  }
  const mentions = [
    ...(/DJ DX/.test(rec.alt + rec.title) ? [{ '@id': DJDX_ID }] : []),
    ...(/Julie Schatz|violin/i.test(rec.alt + rec.title) && rec.ctx !== 'news:groove-on-grove-jersey-journal' ? [{ '@id': JULIE_ID }] : []),
  ];
  const venue = rec.ctx?.startsWith('venue:') ? rec.ctx.slice(6) : undefined;
  const when = humanDate(rec.date);
  // Key moments: one Clip per moment, each linking to this page at its start
  // time (?t=), which the player below honours.
  const moments = clipMoments(p.slug, p.seconds);
  return {
    '@context': 'https://schema.org', '@type': 'VideoObject', '@id': `${url}#video`, url,
    name: fullName(rec.title, rec.ctx ? g.title : ''),
    description: `${sentence(rec.alt)}${when && !rec.alt.includes(when) ? ` ${when}.` : ''}`,
    thumbnailUrl: [`${SITE}${rec.poster}`, `${SITE}${videoThumbOf(p.slug)}`],
    ...(p.uploadDate ? { uploadDate: p.uploadDate } : {}),
    ...(p.duration ? { duration: p.duration } : {}),
    contentUrl: `${SITE}${rec.full}`,
    encodingFormat: 'video/mp4',
    width: rec.w, height: rec.h,
    isFamilyFriendly: true,
    publisher: { '@id': DJDX_ID },
    ...(rec.place ? { contentLocation: { '@type': 'Place', name: rec.place } } : {}),
    ...(mentions.length ? { mentions } : {}),
    ...(venue && rec.event ? { about: { '@id': `${SITE}/venues/${venue}#event` } } : {}),
    ...(moments.length ? {
      hasPart: moments.map(m => ({
        '@type': 'Clip', name: m.label, startOffset: m.start, endOffset: m.end, url: `${url}?t=${m.start}`,
      })),
    } : {}),
    ...rights,
  };
}

function Facts({ p }: { p: Page }) {
  const { rec } = p;
  const confirmed = rec.credit !== null;
  const r = rightsFor(rec.credit ?? undefined, rec.date);
  const g = videoGroupOf(p);
  const rows: [string, React.ReactNode][] = [];
  if (rec.event) rows.push(['Event', g.href ? <Link to={g.href}>{rec.event}</Link> : rec.event]);
  if (rec.place) rows.push(['Place', rec.place]);
  if (rec.date) rows.push(['Date', <time dateTime={rec.date}>{humanDate(rec.date)}</time>]);
  rows.push(['Filmed by', confirmed ? r.holder : 'Not yet confirmed']);
  rows.push(['Copyright', confirmed && !rec.holderUnconfirmed ? r.notice : 'All rights reserved.']);
  rows.push(['License', <><Link to={LICENSE_PATH}>Rights managed, permission required</Link>. <a href={ACQUIRE_URL.replace(SITE, '')}>Request a license</a></>]);
  if (p.seconds) rows.push(['Length', <time dateTime={p.duration}>{clock(p.seconds)}</time>]);
  rows.push(['Format', `${rec.h > rec.w ? 'Vertical' : 'Horizontal'} video, ${rec.w} × ${rec.h}, MP4, with sound`]);
  if (p.uploadDate) rows.push(['Published', <time dateTime={p.uploadDate}>{humanDate(p.uploadDate.slice(0, 10))}</time>]);
  return <dl className="phr-facts">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;
}

/** Poster tile with a play mark and the clip's length, linking to its watch page. */
export function VideoTile({ p, current }: { p: Page; current?: boolean }) {
  return (
    <Link to={`/videos/${p.slug}`} className="pa-tile vw-tile" aria-current={current ? 'page' : undefined}>
      <span className="vw-thumb">
        <img src={videoThumbOf(p.slug)} alt={p.rec.alt} width="480" height={Math.round(480 * p.rec.h / p.rec.w)} loading="lazy" decoding="async" />
        <WaveStrip src={p.rec.full} />
        <span className="vw-len" aria-hidden="true"><svg width="8" height="8" viewBox="0 0 10 10" fill="currentColor"><path d="M2 1l7 4-7 4z" /></svg>{clock(p.seconds)}</span>
      </span>
      <span>{p.rec.title}</span>
    </Link>
  );
}

export default function VideoPage() {
  const { slug = '' } = useParams();
  const p = videoPage(slug);
  const played = useRef(false);
  const half = useRef(false);
  const player = useRef<HTMLVideoElement>(null);
  useEffect(() => { if (!location.hash) window.scrollTo(0, 0); played.current = false; half.current = false; }, [slug]);
  // ?t=<seconds> (the key-moment links) starts the clip at that point.
  useEffect(() => {
    const t = Number(new URLSearchParams(window.location.search).get('t'));
    const v = player.current;
    if (!v || !Number.isFinite(t) || t <= 0) return;
    const seek = () => { v.currentTime = t; };
    if (v.readyState >= 1) seek(); else v.addEventListener('loadedmetadata', seek, { once: true });
    return () => v.removeEventListener('loadedmetadata', seek);
  }, [slug]);
  const jump = (e: React.MouseEvent, t: number) => {
    const v = player.current;
    if (!v) return;
    e.preventDefault();
    v.currentTime = t;
    v.play().catch(() => {});
    window.history.replaceState(window.history.state, '', `?t=${t}`);
    v.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };

  if (!p) {
    return (
      <>
        <Helmet><title>Video not found | DJ DX</title><meta name="robots" content="noindex" /></Helmet>
        <SiteNav />
        <main className="phr-main"><div className="phr-inner"><h1 className="phr-title">Video not found</h1>
          <p className="phr-lead">See the <Link to="/videos">video archive</Link>.</p></div></main>
        <SiteFooter />
      </>
    );
  }

  const { rec } = p;
  const g = videoGroupOf(p);
  const ctx = rec.ctx ? contextFor(rec.ctx) : undefined;
  const url = videoUrl(p.slug);
  const i = g.videos.indexOf(p);
  const prev = g.videos[(i - 1 + g.videos.length) % g.videos.length];
  const next = g.videos[(i + 1) % g.videos.length];
  const photos = photoGroups().find(s => s.id === g.id);
  const others = videoGroups().filter(o => o.id !== g.id);
  const when = humanDate(rec.date);
  const moments = momentsFor(p.slug, p.seconds);
  const event = rec.title.toLowerCase().includes(g.title.toLowerCase()) ? '' : ` | ${g.title}`;
  const name = /video/i.test(rec.title) ? rec.title : `${rec.title} (Video)`;
  const title = pageTitle(`${name}${event} | DJ DX`, `${name}${event}`, `${name} | DJ DX`, name, rec.title);
  const desc = `${sentence(rec.alt)}${when && !rec.alt.includes(when) ? ` ${when}.` : ''} Watch the clip, with its event, place, date and credit.`;
  const schema = [
    {
      '@context': 'https://schema.org', '@type': 'ItemPage', '@id': url, url, name: fullName(rec.title, rec.ctx ? g.title : ''), description: rec.alt,
      mainEntity: { '@id': `${url}#video` },
      isPartOf: { '@type': 'CollectionPage', '@id': ARCHIVE, name: 'DJ DX video archive', url: ARCHIVE },
      breadcrumb: { '@id': `${url}#breadcrumb` },
    },
    archiveVideoSchema(p, url),
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: 'Video archive', item: ARCHIVE },
        { '@type': 'ListItem', position: 3, name: rec.title, item: url },
      ],
    },
  ];

  return (
    <>
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={desc.length > 160 ? `${desc.slice(0, 157).replace(/\s+\S*$/, '')}…` : desc} />
        <link rel="canonical" href={url} />
        <meta property="og:title" content={fullName(rec.title, rec.ctx ? g.title : '')} />
        <meta property="og:description" content={rec.alt} />
        <meta property="og:url" content={url} />
        <meta property="og:type" content="video.other" />
        <meta property="og:image" content={`${SITE}${rec.poster}`} />
        <meta property="og:image:alt" content={rec.alt} />
        <meta property="og:video" content={`${SITE}${rec.full}`} />
        <meta property="og:video:secure_url" content={`${SITE}${rec.full}`} />
        <meta property="og:video:type" content="video/mp4" />
        <meta property="og:video:width" content={String(rec.w)} />
        <meta property="og:video:height" content={String(rec.h)} />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">{JSON.stringify(schema)}</script>
      </Helmet>
      <SiteNav />

      <main className="phr-main">
        <div className="phr-inner">
          <nav className="phr-crumbs" aria-label="Breadcrumb">
            <Link to="/videos">Video archive</Link>
            <span aria-hidden="true">/</span>
            {g.href ? <Link to={g.href}>{g.title}</Link> : <span>{g.title}</span>}
          </nav>

          <article className="phr-sheet">
            <figure className="phr-figure">
              <div className="phr-frame vw-frame">
                <WaveVideo
                  key={p.slug}
                  videoRef={player}
                  src={rec.full} poster={rec.poster} width={rec.w} height={rec.h}
                  preload="metadata" disablePictureInPicture
                  aria-label={rec.alt}
                  style={{ aspectRatio: `${rec.w} / ${rec.h}`, maxWidth: `min(100%, calc(min(78vh, 900px) * ${(rec.w / rec.h).toFixed(4)}))` }}
                  onContextMenu={e => e.preventDefault()}
                  onPlay={() => { if (!played.current) { played.current = true; recordVideoPlay(rec.place, rec.title); } }}
                  onTimeUpdate={e => { const v = e.currentTarget; if (!half.current && v.duration && v.currentTime / v.duration >= 0.5) { half.current = true; recordVideoHalf(rec.place, rec.title); } }}
                />
              </div>
              <figcaption className="phr-hint">{p.seconds ? `${clock(p.seconds)} · ` : ''}Drag the wave to move through the clip.</figcaption>
            </figure>

            <div className="phr-record">
              <p className="phr-kicker">Video record · {String(i + 1).padStart(2, '0')} of {String(g.videos.length).padStart(2, '0')}</p>
              <h1 className="phr-title">{rec.title}</h1>
              <p className="phr-lead">{sentence(rec.alt)}</p>
              <Facts p={p} />

              {moments.length > 0 && (
                <div className="vw-moments">
                  <p className="phr-label" id="vw-moments-label">Key moments</p>
                  <ol aria-labelledby="vw-moments-label">
                    {moments.map(m => (
                      <li key={m.start}>
                        <a href={`?t=${m.start}`} onClick={e => jump(e, m.start)}>
                          <time className="vw-moment-t">{clock(m.start)}</time>
                          <span>{m.label}</span>
                        </a>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {ctx && ctx.people.length > 0 && (
                <div className="phr-people">
                  <p className="phr-label">Performers at this event</p>
                  <ul>
                    {ctx.people.map(person => {
                      const inner = <><img src={person.thumb} alt="" width="44" height="44" loading="lazy" /><span><b>{person.name}</b><span>{person.meta}</span></span></>;
                      return <li key={person.name}>{person.external ? <a href={person.href}>{inner}</a> : <Link to={person.href}>{inner}</Link>}</li>;
                    })}
                  </ul>
                </div>
              )}

              <div className="phr-ctas">
                {g.href && <Link className="phr-cta" to={g.href}>{g.cta ?? 'See the event'}<span aria-hidden="true">→</span></Link>}
                <a className="phr-cta phr-cta--line" href="/#booking" data-book="video_page">Check your date</a>
              </div>

              {g.videos.length > 1 && (
                <nav className="phr-step" aria-label="More clips from this event">
                  <Link to={`/videos/${prev.slug}`} rel="prev"><span aria-hidden="true">←</span> Previous clip</Link>
                  <Link to={`/videos/${next.slug}`} rel="next">Next clip <span aria-hidden="true">→</span></Link>
                </nav>
              )}
            </div>
          </article>

          {g.videos.length > 1 && (
            <div className="phr-sec">
              <div className="phr-sec-head">
                <h2 className="phr-h2">{g.title}: every clip</h2>
                <p className="phr-meta">{g.meta}{g.meta ? ' · ' : ''}{g.videos.length} clips</p>
              </div>
              {g.text && <p className="phr-text">{g.text}</p>}
              <ul className="pa-grid pa-grid--tight vw-grid">
                {g.videos.map(o => <li key={o.slug}><VideoTile p={o} current={o === p} /></li>)}
              </ul>
            </div>
          )}

          {photos && (
            <div className="phr-sec">
              <div className="phr-sec-head">
                <h2 className="phr-h2">Photos from this event</h2>
                <p className="phr-meta">{photos.photos.length} {photos.photos.length === 1 ? 'photo' : 'photos'}, each with its record</p>
              </div>
              {g.videos.length === 1 && g.text && <p className="phr-text">{g.text}</p>}
              <ul className="pa-grid pa-grid--tight">
                {photos.photos.map(o => (
                  <li key={o.slug}>
                    <Link to={`/photos/${o.slug}`} className="pa-tile">
                      <img src={thumbOf(o.slug)} alt={o.rec.alt} width="480" height={o.rec.w && o.rec.h ? Math.round(480 * o.rec.h / o.rec.w) : 480} loading="lazy" decoding="async" />
                      <span>{o.rec.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="phr-sec">
            <h2 className="phr-h2">More from the video archive</h2>
            <ul className="pa-events">
              {others.map(o => (
                <li key={o.id}>
                  <Link to={`/videos/${o.videos[0].slug}`}>
                    <img src={videoThumbOf(o.videos[0].slug)} alt="" width="88" height="88" loading="lazy" decoding="async" />
                    <span><b>{o.title}</b><span>{o.videos.length} {o.videos.length === 1 ? 'clip' : 'clips'}{o.meta ? ` · ${o.meta}` : ''}</span></span>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="phr-text"><Link to="/videos">See every clip</Link> or the <Link to="/photos">photo archive</Link>.</p>
          </div>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
