import { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import SiteNav from '../components/SiteNav';
import SiteFooter from '../components/SiteFooter';
import { videoGroups, videoPages } from '../data/videoPages';
import { SITE } from '../lib/mediaRights';
import { VideoTile } from './VideoPage';
import '../photos.css';

/* /videos: every clip on the site, grouped by event, newest first. Each tile
   opens that clip's own watch page (/videos/<slug>). The clip files
   themselves stay at /videos/<slug>.mp4. */

const URL = `${SITE}/videos`;

export default function VideoArchive() {
  useEffect(() => { if (!location.hash) window.scrollTo(0, 0); }, []);
  const groups = videoGroups();
  const pages = videoPages();
  const secs = pages.reduce((t, p) => t + (p.seconds ?? 0), 0);
  const runtime = `${Math.floor(secs / 60)}:${String(Math.round(secs % 60)).padStart(2, '0')}`;
  const title = 'Video Archive: Live Clips from DJ DX Events | NYC Event DJ';
  const desc = `${pages.length} clips from ${groups.length} events DJ DX has played, from The Met's Engelhard Court to Manhattan rooftops, each with its event, venue and date. Sound on.`;
  const schema = [
    {
      '@context': 'https://schema.org', '@type': 'CollectionPage', '@id': URL, url: URL, name: 'DJ DX video archive', description: desc,
      about: { '@id': `${SITE}/#djdx` },
      mainEntity: {
        '@type': 'ItemList', numberOfItems: pages.length,
        itemListElement: pages.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${URL}/${p.slug}`, name: p.rec.title })),
      },
    },
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: 'Video archive', item: URL },
      ],
    },
  ];

  return (
    <>
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={desc} />
        <link rel="canonical" href={URL} />
        <meta property="og:title" content="DJ DX video archive" />
        <meta property="og:description" content={desc} />
        <meta property="og:url" content={URL} />
        <meta property="og:type" content="website" />
        <meta property="og:image" content={`${SITE}/videos/met-engelhard-court-dj-dx-baron-capital-holiday-party-poster.jpg`} />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">{JSON.stringify(schema)}</script>
      </Helmet>
      <SiteNav />

      <main className="phr-main">
        <div className="phr-inner">
          <header className="pa-head">
            <p className="phr-kicker">DJ DX · Video archive</p>
            <h1 className="pa-title">Hear the room</h1>
            <p className="pa-intro">
              Clips from the events DJ DX has played, filmed on the night with the sound as it was. Each has its own page
              with the event, the venue and the date. Select any clip to watch it.
            </p>
            <dl className="pa-stats">
              <div><dt>Clips</dt><dd>{pages.length}</dd></div>
              <div><dt>Events</dt><dd>{groups.length}</dd></div>
              <div><dt>Running time</dt><dd>{runtime}</dd></div>
              <div><dt>Photos</dt><dd><Link to="/photos">Photo archive</Link></dd></div>
            </dl>
          </header>

          <nav className="pa-index" aria-label="Events in the video archive">
            <ul>{groups.map(g => <li key={g.id}><a href={`#${g.videos[0].slug}-set`}>{g.title}</a></li>)}</ul>
          </nav>

          {groups.map(g => (
            <div className="phr-sec pa-set" key={g.id} id={`${g.videos[0].slug}-set`}>
              <div className="phr-sec-head">
                <h2 className="phr-h2">{g.title}</h2>
                <p className="phr-meta">{g.meta}{g.meta ? ' · ' : ''}{g.videos.length} {g.videos.length === 1 ? 'clip' : 'clips'}</p>
                {g.photoSet && <Link className="pa-event-link" to={`/photos#${g.photoSet.slug}-set`}>{g.photoSet.count} photos <span aria-hidden="true">→</span></Link>}
                {g.href && <Link className="pa-event-link vw-event-link" to={g.href}>{g.cta ?? 'See the event'} <span aria-hidden="true">→</span></Link>}
              </div>
              <ul className="pa-grid vw-grid">
                {g.videos.map(p => <li key={p.slug}><VideoTile p={p} /></li>)}
              </ul>
            </div>
          ))}

          <div className="pa-cta">
            <h2 className="phr-h2">Want this sound at your event?</h2>
            <p className="phr-text">Send the date and venue. You hear back within 24 hours.</p>
            <a className="phr-cta" href="/#booking" data-book="video_archive">Check your date <span aria-hidden="true">→</span></a>
          </div>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
