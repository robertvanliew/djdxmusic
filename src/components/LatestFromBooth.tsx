import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { latestItems } from '../data/latest';
import { trackEvent } from '../lib/analytics';
import { keepName } from '../lib/keepName';

/* Homepage "Latest from the booth": the four newest events and posts on the
   site, dated, each linking to its page and to its photos and clips in the
   archives. Data and ordering: src/data/latest.ts. */

const items = latestItems(4);

function Chevron({ dir }: { dir: 'left' | 'right' }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d={dir === 'left' ? 'M15 6l-6 6 6 6' : 'M9 6l6 6-6 6'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function LatestFromBooth() {
  // Phones show the cards as a swipe row; the bar above it (same as Where
  // I've Played) shows which card is in view and steps with arrows. On wider
  // screens the cards sit in a grid and the bar is hidden by CSS.
  const list = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);
  useEffect(() => {
    const el = list.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const cards = Array.from(el.children) as HTMLElement[];
        const left = el.scrollLeft + parseFloat(getComputedStyle(el).scrollPaddingLeft || '0');
        let best = 0;
        cards.forEach((c, i) => { if (Math.abs(c.offsetLeft - left) < Math.abs(cards[best].offsetLeft - left)) best = i; });
        const max = el.scrollWidth - el.clientWidth;
        if (max > 2 && el.scrollLeft >= max - 2) best = cards.length - 1;
        setActive(best);
        const wrap = el.parentElement;
        if (wrap) {
          wrap.dataset.start = el.scrollLeft > 2 ? 'true' : 'false';
          wrap.dataset.end = max > 2 && el.scrollLeft < max - 2 ? 'true' : 'false';
        }
      });
    };
    update();
    el.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => { cancelAnimationFrame(raf); el.removeEventListener('scroll', update); window.removeEventListener('resize', update); };
  }, []);
  const go = (i: number) => {
    const el = list.current;
    const card = el?.children[i] as HTMLElement | undefined;
    if (!el || !card) return;
    const pad = parseFloat(getComputedStyle(el).scrollPaddingLeft || '0');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollTo({ left: card.offsetLeft - pad, behavior: reduce ? 'auto' : 'smooth' });
    trackEvent('latest_step', { to: i + 1 });
  };

  if (!items.length) return null;
  const updated = items[0];
  const N = items.length;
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

        <div className="lb-rail-wrap" data-start="false" data-end="true">
        <div className="wp-picker-bar lb-bar">
          <p className="wp-count" aria-live="polite">
            <span className="sr-only">Showing </span>Update <strong>{active + 1}</strong> of {N}
          </p>
          <div className="wp-step">
            <button type="button" className="wp-step-btn" aria-label="Previous update" disabled={active === 0} onClick={() => go(active - 1)}>
              <Chevron dir="left" />
            </button>
            <button type="button" className="wp-step-btn" aria-label="Next update" disabled={active === N - 1} onClick={() => go(active + 1)}>
              <Chevron dir="right" />
            </button>
          </div>
        </div>
        <ol className="lb-list" ref={list}>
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
                    {keepName(it.title)}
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
        <div className="wp-track lb-track" aria-hidden="true">
          <span className="wp-track-fill" style={{ width: `${100 / N}%`, transform: `translateX(${active * 100}%)` }} />
        </div>
        </div>

        <p className="lb-more">
          <Link to="/photos">Photo archive <span aria-hidden="true">→</span></Link>
          <Link to="/videos">Video archive <span aria-hidden="true">→</span></Link>
          <Link to="/news">All news <span aria-hidden="true">→</span></Link>
        </p>
      </div>
    </section>
  );
}
