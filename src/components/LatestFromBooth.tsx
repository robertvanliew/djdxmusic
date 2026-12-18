import { Link } from 'react-router-dom';
import { latestItems } from '../data/latest';
import { trackEvent } from '../lib/analytics';

/* Homepage "Latest from the booth": the four newest events and posts on the
   site, dated, each linking to its page and to its photos and clips in the
   archives. Data and ordering: src/data/latest.ts. */

const items = latestItems(4);

export default function LatestFromBooth() {
  if (!items.length) return null;
  const updated = items[0];
  return (
    <section className="lb" aria-labelledby="lb-title">
      <div className="section-inner">
        <div className="lb-head sr" data-sr-delay="0s">
          <div>
            <div className="sec-overline"><span className="sec-label">Latest from the booth</span></div>
            <h2 className="sec-title" id="lb-title">What&rsquo;s <span>new</span></h2>
          </div>
          <p className="lb-updated">Updated <time dateTime={updated.date.slice(0, 10)}>{updated.when}</time></p>
        </div>

        <ol className="lb-list">
          {items.map((it, i) => (
            <li className="lb-card sr" data-sr-delay={`${0.06 * i}s`} key={it.id}>
              <div className="lb-media">
                <img src={it.image} alt="" data-pv-skip loading="lazy" decoding="async" width={480} height={360} />
              </div>
              <div className="lb-body">
                <p className="lb-kicker">
                  <span className="lb-kind">{it.kind}</span>
                  <time dateTime={it.date.slice(0, 10)}>{it.when}</time>
                </p>
                <h3 className="lb-title">
                  <Link to={it.href} className="lb-main" onClick={() => trackEvent('latest_click', { item: it.id, position: i + 1 })}>
                    {it.title}
                  </Link>
                </h3>
                {it.where && <p className="lb-where">{it.where}</p>}
                {(it.photos || it.clips) && (
                  <p className="lb-links">
                    {it.photos && <Link to={it.photos.href}>{it.photos.count} photo{it.photos.count === 1 ? '' : 's'}</Link>}
                    {it.clips && <Link to={it.clips.href}>{it.clips.count} clip{it.clips.count === 1 ? '' : 's'}</Link>}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ol>

        <p className="lb-more">
          <Link to="/photos">Photo archive <span aria-hidden="true">→</span></Link>
          <Link to="/videos">Video archive <span aria-hidden="true">→</span></Link>
          <Link to="/news">All news <span aria-hidden="true">→</span></Link>
        </p>
      </div>
    </section>
  );
}
