import { useEffect, useRef, useState, type ReactNode } from 'react';
import { duskFor, sayTime, skyAt } from '../lib/nightline';
import { NIGHT_WAVE } from '../data/nightWave';
import '../nightdemo.css';

// The first screen of /live-run-of-show: one sample night you can play or drag
// through. The planner's phone, the booth screen and the receipt all follow the
// same clock, and the night is laid out like a track in a DAW: markers, one audio
// clip, a ruler and a playhead. Everything is visible in
// the prerendered HTML at START; JavaScript only adds the movement.

const FROM = 1080, TO = 1480, START = 1106, CHANGE = 1128, END = 1452;
const at = (t: number) => (t - FROM) / (TO - FROM);
const DUSK = duskFor('2026-10-16', 1110);
const MOMENTS = [
  { id: 'doors', t: 1110, label: 'Doors open', short: 'Doors' }, { id: 'welcome', t: 1155, later: 1185, label: 'CEO welcome', short: 'Welcome' }, { id: 'dinner', t: 1215, label: 'Dinner', short: 'Dinner' },
  { id: 'awards', t: 1260, label: 'Awards', short: 'Awards' }, { id: 'floor', t: 1290, label: 'Dance floor opens', short: 'Dancing' }, { id: 'last', t: 1440, label: 'Last song', short: 'Last song' },
];
const SONGS = [
  { t: 1080, title: 'Lovely Day', artist: 'Bill Withers' }, { t: 1150, title: 'Golden', artist: 'Jill Scott' }, { t: 1215, title: 'At Last', artist: 'Etta James', must: true },
  { t: 1260, title: 'Celebration', artist: 'Kool & The Gang' }, { t: 1290, title: 'September', artist: 'Earth, Wind & Fire', must: true }, { t: 1320, title: 'I Wanna Dance with Somebody', artist: 'Whitney Houston', must: true },
  { t: 1350, title: 'Uptown Funk', artist: 'Mark Ronson, Bruno Mars' }, { t: 1380, title: 'Crazy in Love', artist: 'Beyoncé', must: true }, { t: 1410, title: 'Gypsy Woman', artist: 'Crystal Waters' }, { t: 1440, title: 'Last Dance', artist: 'Donna Summer', must: true },
];
const MUSTS = SONGS.filter(s => s.must).length;
const ASKS = [{ t: 1306, song: 'Uptown Funk', played: 1350 }, { t: 1364, song: 'Gypsy Woman', played: 1410 }];

// The clip: real audio from DJ DX events, drawn the way a DAW draws it. The outer
// shape is the lowest and highest sample in each column, the inner one the average.
const COLS = NIGHT_WAVE.length / 3, MID = 64;
const ABC = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';
const level = (n: number, k: number) => ABC.indexOf(NIGHT_WAVE[n * 3 + k]);
const clip = (lo: (n: number) => number, hi: (n: number) => number) => {
  let d = `M0 ${MID - hi(0)}`, y = hi(0);
  for (let n = 1; n < COLS; n++) { d += `l1 ${y - hi(n)}`; y = hi(n); }
  d += `L${COLS - 1} ${MID + lo(COLS - 1)}`; y = lo(COLS - 1);
  for (let n = COLS - 2; n >= 0; n--) { d += `l-1 ${lo(n) - y}`; y = lo(n); }
  return `${d}z`;
};
const PEAKS = clip(n => level(n, 0), n => level(n, 1)), BODY = clip(n => level(n, 2), n => level(n, 2));
const HOURS = [1080, 1140, 1200, 1260, 1320, 1380, 1440];
const STARS = Array.from({ length: 54 }, (_, i) => ({ x: (i * 61.803) % 100, y: (i * 37.3) % 66, o: 0.3 + ((i * 7) % 6) / 10 }));

interface Scene { moment: number; song: number; asks: number; played: number; moved: boolean; late: boolean; done: boolean }
const sceneAt = (t: number): Scene => ({
  moment: MOMENTS.reduce((n, m, i) => (t >= (t >= CHANGE && m.later ? m.later : m.t) ? i : n), -1),
  song: SONGS.reduce((n, s, i) => (t >= s.t ? i : n), 0), asks: ASKS.filter(a => t >= a.t).length, played: ASKS.filter(a => t >= a.played).length, moved: t >= CHANGE, late: t > 1366, done: t >= END,
});

export default function NightDemo({ children }: { children: ReactNode }) {
  const [s, setS] = useState(() => sceneAt(START));
  const [late, setLate] = useState<boolean | null>(null);   // the visitor's own answer to "running late?"
  const [playing, setPlaying] = useState(false);
  const [touched, setTouched] = useState(false);
  const root = useRef<HTMLElement>(null), shade = useRef<HTMLDivElement>(null), here = useRef<HTMLDivElement>(null), clock = useRef<HTMLElement>(null), face = useRef<HTMLElement>(null), rest = useRef<HTMLDivElement>(null), range = useRef<HTMLInputElement>(null);
  const t = useRef(START), last = useRef(JSON.stringify(sceneAt(START)));
  const moved = late ?? s.moved;

  const show = (v: number) => {
    t.current = v;
    const p = `${at(v) * 100}%`;
    if (shade.current) shade.current.style.transform = `translateX(${p})`;
    if (here.current) here.current.style.transform = `translateX(${p})`;
    if (rest.current) rest.current.style.transform = `translateX(${p})`;
    const said = sayTime(Math.floor(v / 5) * 5);
    if (clock.current && clock.current.textContent !== said) { clock.current.textContent = said; if (face.current) face.current.textContent = said.slice(0, -3); }
    const next = sceneAt(v), key = JSON.stringify(next);
    if (key !== last.current) { last.current = key; setS(next); }
    if (range.current) {
      range.current.value = String(Math.round(v));
      range.current.setAttribute('aria-valuetext', `${said}. ${next.done ? 'Set Receipt sent' : `Playing ${SONGS[next.song].title}`}`);
    }
  };
  const showRef = useRef(show);
  useEffect(() => { showRef.current = show; });

  // Starts by itself unless the visitor prefers less motion
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setTimeout(() => setPlaying(true), 900);
    return () => window.clearTimeout(id);
  }, []);
  useEffect(() => {
    if (!playing) return;
    let raf = 0, was = 0, seen = true;
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; });
    if (root.current) io.observe(root.current);
    const step = (now: number) => {
      const dt = was ? Math.min(0.05, (now - was) / 1000) : 0; was = now;
      if (seen && dt) {
        const v = t.current, speed = v > CHANGE - 8 && v < CHANGE + 22 ? 9 : v > END - 14 ? 9 : 24;
        showRef.current(Math.min(TO - 6, v + dt * speed));
        if (t.current >= TO - 6) { setPlaying(false); return; }
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [playing]);

  const over = s.done && !playing;
  const toggle = () => { if (!playing && t.current >= TO - 10) { setLate(null); show(START); } setPlaying(p => !p); };
  const song = SONGS[s.song], done = SONGS.slice(0, s.song + 1).filter(x => x.must).length;
  const gradient = Array.from({ length: 13 }, (_, n) => skyAt(FROM + ((TO - FROM) * n) / 12, DUSK)).join(',');

  return (
    <section className={`nd${s.done ? ' nd-done' : ''}${playing ? ' nd-live' : ''}`} ref={root} style={{ backgroundImage: `linear-gradient(rgb(10 8 5 / .58), rgb(10 8 5 / 0) 62%), linear-gradient(90deg, ${gradient})` }}>
      <div className="nd-stars" aria-hidden="true">{STARS.map((d, i) => d.x > 26 && <i key={i} style={{ left: `${d.x}%`, top: `${d.y}%`, opacity: d.o }} />)}</div>
      <div className="nd-shade" ref={shade} style={{ transform: `translateX(${at(START) * 100}%)` }} aria-hidden="true" />

      <div className="nd-in">
        <div className="nd-copy">{children}</div>
        <div className="nd-stage" role="group" aria-label="Sample night: the planner's phone and the DJ's booth screen">
          <div className="nd-phone">
            <i className="nd-key nd-key-a" /><i className="nd-key nd-key-b" /><i className="nd-key nd-key-c" />
            <div className="nd-screen">
            <div className="nd-status" aria-hidden="true">
              <b ref={face}>{sayTime(Math.floor(START / 5) * 5).slice(0, -3)}</b><i className="nd-island" />
              <svg viewBox="0 0 66 13" width="62" height="12" fill="currentColor"><rect x="0" y="8" width="3" height="4.5" rx="1" /><rect x="4.7" y="5.6" width="3" height="6.9" rx="1" /><rect x="9.4" y="3" width="3" height="9.5" rx="1" /><rect x="14.1" y="0.4" width="3" height="12.1" rx="1" /><path d="M29.5 2.6c2.5 0 4.8 1 6.5 2.6l1.2-1.3A11.3 11.3 0 0 0 29.5.9c-3 0-5.7 1.1-7.7 3l1.2 1.300a9.5 9.5 0 0 1 6.5-2.600zm0 4c1.4 0 2.7.5 3.7 1.400l1.3-1.300a7.4 7.4 0 0 0-10 0l1.3 1.300c1-.9 2.3-1.4 3.7-1.400zm2.2 2.900a3.4 3.4 0 0 0-4.4 0l2.2 2.300z" /><rect x="42.5" y="1" width="20" height="11" rx="3.4" fill="none" stroke="currentColor" strokeOpacity="0.5" /><rect x="44" y="2.5" width="17" height="8" rx="2.1" /><path d="M64 4.700v3.600c.8-.3 1.3-1 1.3-1.800s-.5-1.5-1.3-1.800z" opacity="0.5" /></svg>
            </div>
            <p className="nd-phone-title">Company Holiday Party</p>
            <ul>{MOMENTS.map((m, i) => (
              <li key={m.id} className={`${i === s.moment ? 'is-now' : ''}${m.later && moved ? ' is-moved' : ''}`}>
                <time>{sayTime(m.later && moved ? m.later : m.t)}</time><span>{m.label}</span>
                {m.later && <button type="button" onClick={() => { setTouched(true); setLate(!moved); }} aria-label={moved ? 'Move the CEO welcome back to 7:15 PM' : 'Move the CEO welcome 30 minutes later'}>{moved ? 'Undo' : '+30 min'}</button>}
              </li>))}</ul>
            </div>
          </div>
          <div className="nd-booth">
            <p className="nd-booth-head"><b>DJ booth</b><span>{done} of {MUSTS} must-plays</span></p>
            <p className="nd-now"><small>Playing now</small><strong key={song.title}>{song.title}</strong><span>{song.artist}</span></p>
            <p className={`nd-note${moved ? ' is-in' : ''}`} role={touched ? 'status' : undefined}><b>{moved ? '7:45 PM' : '7:15 PM'}</b> CEO welcome{moved && <em>Moved</em>}</p>
            {s.asks === 0 && <p className="nd-note nd-wait">Guest requests land here</p>}
            {ASKS.map((a, i) => <p key={a.song} className={`nd-note nd-ask${s.asks > i ? ' is-in' : ''}`} aria-hidden={s.asks <= i}><b>Request</b> {a.song}{s.played > i && <em>Played</em>}</p>)}
          </div>
          <div className="nd-receipt" aria-hidden={!s.done}>
            <p><b>SET RECEIPT</b><span>Sample</span></p>
            <p className="nd-sum"><span>{MUSTS} of {MUSTS} must-plays played.</span> <span>0 do-not-plays played.</span></p>
            <ol>{SONGS.slice(-5).map(x => <li key={x.title}><span>{x.title}</span>{x.must && <em>MUST-PLAY</em>}</li>)}</ol>
          </div>
        </div>
      </div>

      <div className="nd-ground">
        <div className="nd-track">
          <div className="nd-marks" aria-hidden="true">{MOMENTS.map((m, i) => <i key={m.id} className={i <= s.moment ? 'is-lit' : ''} style={{ left: `${at(m.later && moved ? m.later : m.t) * 100}%` }}><span>{m.short}</span></i>)}</div>
          <svg className="nd-clip" viewBox={`0 0 ${COLS - 1} ${MID * 2}`} preserveAspectRatio="none" aria-hidden="true"><path className="nd-peaks" d={PEAKS} /><path className="nd-body" d={BODY} /><path className="nd-zero" d={`M0 ${MID}H${COLS}`} /></svg>
          <div className="nd-hours" aria-hidden="true">{HOURS.map(h => <i key={h} style={{ left: `${at(h) * 100}%` }}>{sayTime(h).replace(':00', '')}</i>)}</div>
          <div className="nd-rest" ref={rest} style={{ transform: `translateX(${at(START) * 100}%)` }} aria-hidden="true" />
          <input ref={range} type="range" min={FROM} max={TO} step={1} defaultValue={START} aria-label="Move through the sample night" aria-valuetext={`${sayTime(START - 1)}. Playing ${SONGS[0].title}`}
            onPointerDown={() => setPlaying(false)} onKeyDown={() => setPlaying(false)} onInput={e => { setPlaying(false); setLate(null); show(+e.currentTarget.value); }} />
          <div className={`nd-here${s.late ? ' is-late' : ''}`} ref={here} style={{ transform: `translateX(${at(START) * 100}%)` }} aria-hidden="true"><span><b ref={clock}>{sayTime(Math.floor(START / 5) * 5)}</b></span></div>
        </div>
        <div className="nd-foot">
          <button type="button" onClick={toggle}><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">{playing ? <path d="M6 5h4v14H6zM14 5h4v14h-4z" /> : <path d="M7 4.5v15l12-7.5z" />}</svg>{playing ? 'Pause' : over ? 'Play it again' : 'Play the night'}</button>
          <p>{s.done ? 'The client has proof before the lights come up.' : moved ? 'The booth saw that change within seconds.' : 'Sample night. Click anywhere on the wave, or move the CEO welcome.'}</p>
        </div>
      </div>
    </section>
  );
}
