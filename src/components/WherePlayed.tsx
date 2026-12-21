import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import EventMedia from './EventMedia';
import { SHOWCASE } from '../data/showcase';
import { trackEvent } from '../lib/analytics';
import { recordEventBrowse } from '../lib/proofTracking';
import { keepName } from '../lib/keepName';

/* Homepage "Where I've Played": recent events as switchable case studies.
   Desktop: a sticky vertical rail of events (tabs) beside one panel.
   Phones and tablets: the rail becomes a swipeable picker with a thumbnail on
   every event, an "Event 2 of 6" counter with previous/next buttons, a
   progress track, and an edge fade while more events sit off screen. Each
   event ends with a "Next event" card, so a planner who has scrolled through
   a gallery never has to scroll back up to keep browsing.
   Content: src/data/showcase.ts. */

const EASE = [0.23, 1, 0.32, 1] as const;
const N = SHOWCASE.length;

function Chevron({ dir }: { dir: 'left' | 'right' }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d={dir === 'left' ? 'M15 6l-6 6 6 6' : 'M9 6l6 6-6 6'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function WherePlayed() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const rail = useRef<HTMLDivElement>(null);
  const picker = useRef<HTMLDivElement>(null);
  const firstRun = useRef(true);
  const reduce = useReducedMotion();
  const g = SHOWCASE[active];
  const prev = active > 0 ? SHOWCASE[active - 1] : null;
  const next = active < N - 1 ? SHOWCASE[active + 1] : null;

  const select = useCallback((n: number, via: string) => {
    const i = Math.max(0, Math.min(N - 1, n));
    setActive(i);
    trackEvent('showcase_select', { event: SHOWCASE[i].id, via });
    recordEventBrowse(SHOWCASE[i].venue);
  }, []);

  // Edge fades: mark which ends of the horizontal picker still hide events.
  // Written straight to the DOM so scrolling never re-renders the section.
  useEffect(() => {
    const el = rail.current;
    const wrap = picker.current;
    if (!el || !wrap) return;
    const update = () => {
      const max = el.scrollWidth - el.clientWidth;
      wrap.dataset.start = el.scrollLeft > 2 ? 'true' : 'false';
      wrap.dataset.end = max > 2 && el.scrollLeft < max - 2 ? 'true' : 'false';
    };
    update();
    el.addEventListener('scroll', update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => { el.removeEventListener('scroll', update); ro.disconnect(); };
  }, []);

  // Keep the chosen event fully in view inside the horizontal picker.
  useEffect(() => {
    if (firstRun.current) { firstRun.current = false; return; }
    const el = rail.current;
    const t = tabs.current[active];
    if (!el || !t || el.scrollWidth <= el.clientWidth + 1) return; // desktop: vertical rail
    const pad = parseFloat(getComputedStyle(el).scrollPaddingLeft) || 0;
    el.scrollTo({ left: t.offsetLeft - pad, behavior: reduce ? 'auto' : 'smooth' });
  }, [active, reduce]);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (active + d + N) % N;
    select(n, 'keyboard');
    tabs.current[n]?.focus();
  };

  // From the end of an event: switch, then bring the picker back under the nav
  // so the new event reads from its top.
  const jump = (n: number) => {
    select(n, 'pager');
    const el = picker.current;
    if (!el) return;
    const nav = document.querySelector('.nav') as HTMLElement | null;
    const top = el.getBoundingClientRect().top + window.scrollY - ((nav?.offsetHeight ?? 70) + 12);
    window.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <section className="wp" id="where-played" aria-labelledby="wp-title">
      <div className="section-inner wp-inner">
        <div className="sec-overline"><span className="sec-overline-line" /><span className="sec-label">Recent Events</span></div>
        <div className="wp-top">
          <h2 className="sec-title" id="wp-title">Where I&apos;ve <span>Played</span></h2>
          <p className="wp-lead">Real rooms, real crowds. Pick an event, then tap any photo or clip to see it full screen.</p>
        </div>

        <div className="wp-layout">
          <div className="wp-picker" ref={picker} data-start="false" data-end="true">
            <div className="wp-picker-bar">
              <p className="wp-count" aria-hidden="true">
                Event <strong>{active + 1}</strong> of {N}
              </p>
              <div className="wp-step">
                <button type="button" className="wp-step-btn" aria-label="Previous event" disabled={!prev} onClick={() => select(active - 1, 'arrow')}>
                  <Chevron dir="left" />
                </button>
                <button type="button" className="wp-step-btn" aria-label="Next event" disabled={!next} onClick={() => select(active + 1, 'arrow')}>
                  <Chevron dir="right" />
                </button>
              </div>
            </div>

            <div className="wp-rail" ref={rail} role="tablist" aria-label="Recent events" onKeyDown={onKey}>
              {SHOWCASE.map((s, i) => (
                <button
                  key={s.id}
                  ref={el => { tabs.current[i] = el; }}
                  type="button"
                  role="tab"
                  id={`wp-tab-${s.id}`}
                  aria-selected={i === active}
                  aria-controls={`wp-panel-${s.id}`}
                  tabIndex={i === active ? 0 : -1}
                  className="wp-tab"
                  onClick={() => select(i, 'tab')}
                >
                  {s.thumb && <img className="wp-tab-thumb" src={s.thumb} alt="" width={56} height={56} loading="lazy" decoding="async" draggable={false} />}
                  <span className="wp-tab-text">
                    <span className="wp-tab-date">{s.date}</span>
                    <span className="wp-tab-title">{s.title}</span>
                    <span className="wp-tab-venue">{s.venue}</span>
                  </span>
                  {i === active && <motion.span layoutId="wp-tab-glow" className="wp-tab-glow" transition={{ duration: reduce ? 0 : 0.35, ease: EASE }} />}
                </button>
              ))}
            </div>

            <div className="wp-track" aria-hidden="true">
              <span className="wp-track-fill" style={{ width: `${100 / N}%`, transform: `translateX(${active * 100}%)` }} />
            </div>
          </div>

          <div className="wp-stage">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={g.id}
                id={`wp-panel-${g.id}`}
                role="tabpanel"
                aria-labelledby={`wp-tab-${g.id}`}
                className="wp-panel"
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: 18, filter: 'blur(6px)' }}
                animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: -10, filter: 'blur(4px)' }}
                transition={{ duration: 0.4, ease: EASE }}
              >
                <header className="wp-head">
                  <div>
                    <p className="wp-meta">{g.date}</p>
                    <h3 className="wp-title">{keepName(g.title)} <span>at {g.venue}</span></h3>
                    <p className="wp-sub">{keepName(g.sub)}</p>
                    {g.quote && (
                      <blockquote className="wp-quote">
                        <p>&ldquo;{g.quote.text}&rdquo;</p>
                        <cite>{g.quote.by}</cite>
                      </blockquote>
                    )}
                    <Link to={g.href} className="wp-more">{g.hrefLabel} <span aria-hidden="true">→</span></Link>
                  </div>
                  <dl className="wp-specs">
                    {g.specs.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
                  </dl>
                </header>
                <EventMedia items={g.media} label={`${g.title} at ${g.venue}: photos and video`} />

                <nav className="wp-pager" aria-label="Browse events">
                  {next && (
                    <button type="button" className="wp-next" onClick={() => jump(active + 1)}>
                      {next.thumb && <img className="wp-next-thumb" src={next.thumb} alt="" width={64} height={64} loading="lazy" decoding="async" draggable={false} />}
                      <span className="wp-next-text">
                        <span className="wp-next-label">Next event · {active + 2} of {N}</span>
                        <span className="wp-next-title">{next.title}</span>
                        <span className="wp-next-venue">{next.venue}</span>
                      </span>
                      <span className="wp-next-go" aria-hidden="true"><Chevron dir="right" /></span>
                    </button>
                  )}
                  {prev && (
                    <button type="button" className="wp-prev" onClick={() => jump(active - 1)}>
                      <Chevron dir="left" /> Previous: {prev.title}
                    </button>
                  )}
                </nav>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <div className="wp-cta">
          <div>
            <h3>Planning something like these?</h3>
            <p>Send your date and you will hear back within 24 hours. <Link to="/venues">See every venue</Link> or <Link to="/work">read the case studies</Link>.</p>
          </div>
          <a href="#booking" className="btn-gold">Check Your Date</a>
        </div>
      </div>
    </section>
  );
}
