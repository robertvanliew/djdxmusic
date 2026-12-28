import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { Helmet } from 'react-helmet-async';
import { useNow } from '../lib/useNow';
import { trackEvent } from '../lib/analytics';

/* "Get Up", the new Soul Shades single (Julie Schatz and DJ DX), mirrored
   from soulshadesmusic.com/get-up. Before midnight Eastern on December 18,
   2026 it is a countdown with a pre-save button; from then on it flips to
   "Out now" by itself, no deploy needed. Facts here match the Soul Shades
   site: soul house duet, 3:03, Soul Shades Music. */

export const RELEASE = {
  title: 'Get Up',
  date: new Date('2026-12-18T00:00:00-05:00'),
  iso: '2026-12-18',
  length: '3:03',
  page: 'https://soulshadesmusic.com/get-up',
  presave: 'https://too.fm/wjy0w4',
  spotify: 'https://open.spotify.com/artist/2GES5fSFNcx25lv9RFcQjP',
  apple: 'https://music.apple.com/us/album/6836767201?i=6836767202',
  teaser: 'https://www.youtube.com/watch?v=Bu575Z1D1o8',
  cover: '/releases/get-up.jpg',
};

export const releaseJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'MusicRecording',
  '@id': `${RELEASE.page}#recording`,
  name: RELEASE.title,
  url: RELEASE.page,
  datePublished: RELEASE.iso,
  duration: 'PT3M3S',
  genre: ['Soul house', 'Deep house'],
  image: `https://djdxmusic.com${RELEASE.cover}`,
  byArtist: { '@type': 'MusicGroup', '@id': 'https://soulshadesmusic.com/#soulshades', name: 'Soul Shades', url: 'https://soulshadesmusic.com/' },
  recordingOf: {
    '@type': 'MusicComposition',
    name: RELEASE.title,
    composer: [{ '@type': 'Person', name: 'Julie Schatz' }, { '@id': 'https://djdxmusic.com/#djdx', name: 'DJ DX' }],
  },
  recordLabel: { '@type': 'Organization', name: 'Soul Shades Music' },
  sameAs: [RELEASE.page, RELEASE.apple, 'https://www.youtube.com/watch?v=kG-cZaHpAVo'],
};

function useCountdown(target: Date) {
  const first = useNow();
  const [now, setNow] = useState(first.getTime());
  useEffect(() => { setNow(first.getTime()); }, [first]);
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1_000);
    return () => clearInterval(id);
  }, []);
  const ms = Math.max(0, target.getTime() - now);
  return {
    out: ms === 0,
    hours: Math.floor(ms / 3_600_000),
    minutes: Math.floor(ms / 60_000) % 60,
    seconds: Math.floor(ms / 1_000) % 60,
  };
}

const pad = (n: number) => String(n).padStart(2, '0');

function Cover() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  // The motion layer is added after mount: the prerendered snapshot has no
  // video, so rendering it during hydration would not match the saved HTML.
  const [mounted, setMounted] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- mount flag, see above
  useEffect(() => { setMounted(true); }, []);
  useEffect(() => {
    const v = ref.current;
    if (!v || reduce || !mounted) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { v.muted = true; v.preload = 'auto'; v.play().catch(() => {}); } else v.pause();
    }, { rootMargin: '200px 0px' });
    io.observe(v);
    return () => io.disconnect();
  }, [reduce, mounted]);
  return (
    <div className="gr-art">
      <picture>
        <source type="image/webp" srcSet="/releases/get-up-640.webp 640w, /releases/get-up-1280.webp 1280w" sizes="(min-width: 901px) 420px, 86vw" />
        <img className="gr-cover" src={RELEASE.cover} width={1500} height={1500} decoding="async" loading="lazy"
          alt="Get Up by Soul Shades, cover art: a blue New York skyline under a burst of orange light" />
      </picture>
      {mounted && !reduce && (
        <video ref={ref} className={`gr-cover gr-motion${playing ? ' is-on' : ''}`} muted loop playsInline preload="none" controlsList="nodownload" disablePictureInPicture
          aria-hidden="true" tabIndex={-1} onPlaying={() => setPlaying(true)}>
          <source src="/releases/get-up-motion.webm" type="video/webm" />
          <source src="/releases/get-up-motion.mp4" type="video/mp4" />
        </video>
      )}
    </div>
  );
}

export default function NewRelease({ where }: { where: string }) {
  const { out, hours, minutes, seconds } = useCountdown(RELEASE.date);
  const click = (target: string) => () => trackEvent('release_click', { release: 'get-up', target, where, out });

  return (
    <section className="gr" aria-labelledby={`gr-title-${where}`}>
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(releaseJsonLd)}</script>
      </Helmet>
      <img className="gr-ambient" src="/releases/get-up-ambient-640.webp" alt="" aria-hidden="true" />
      <div className="gr-inner">
        <Cover />
        <div className="gr-body">
          <p className="gr-kicker">
            <span className={`gr-dot${out ? '' : ' gr-dot--live'}`} aria-hidden="true" />
            {out ? 'Out now · Soul Shades' : 'New release · Friday, December 18'}
          </p>
          <h2 className="gr-title" id={`gr-title-${where}`}>Get Up</h2>
          <p className="gr-sub">
            {out
              ? 'The new Soul Shades single is out now: a soul house duet sung by Julie Schatz and DJ DX.'
              : 'The new Soul Shades single: a soul house duet sung by Julie Schatz and DJ DX. Pre-save it and it lands in your library the moment it drops.'}
          </p>

          {!out && (
            <>
              <dl className="gr-count" aria-label="Time until release" role="timer">
                <div><dt>Hours</dt><dd suppressHydrationWarning>{pad(hours)}</dd></div>
                <div><dt>Minutes</dt><dd suppressHydrationWarning>{pad(minutes)}</dd></div>
                <div><dt>Seconds</dt><dd suppressHydrationWarning>{pad(seconds)}</dd></div>
              </dl>
              <p className="gr-note">Drops at 12:00 AM Eastern, Friday, December 18.</p>
            </>
          )}

          <dl className="gr-facts">
            <div><dt>Artist</dt><dd>Soul Shades (Julie Schatz &amp; DJ DX)</dd></div>
            <div><dt>Genre</dt><dd>Soul house</dd></div>
            <div><dt>Length</dt><dd>{RELEASE.length}</dd></div>
          </dl>

          <div className="gr-actions">
            {out ? (
              <>
                <a className="btn-gold" href={RELEASE.presave} target="_blank" rel="noopener noreferrer" onClick={click('listen')}>Listen now</a>
                <a className="btn-ghost" href={RELEASE.spotify} target="_blank" rel="noopener noreferrer" onClick={click('spotify')}>Spotify</a>
                <a className="btn-ghost" href={RELEASE.apple} target="_blank" rel="noopener noreferrer" onClick={click('apple')}>Apple Music</a>
              </>
            ) : (
              <>
                <a className="btn-gold" href={RELEASE.presave} target="_blank" rel="noopener noreferrer" onClick={click('presave')}>Pre-save Get Up</a>
                <a className="btn-ghost" href={RELEASE.teaser} target="_blank" rel="noopener noreferrer" onClick={click('teaser')}>Watch the teaser</a>
              </>
            )}
          </div>
          <a className="gr-more" href={RELEASE.page} target="_blank" rel="noopener noreferrer" onClick={click('page')}>
            More about Get Up on soulshadesmusic.com <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </section>
  );
}
