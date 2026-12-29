import { useCallback, useEffect, useRef, useState, type RefObject, type VideoHTMLAttributes } from 'react';
import type { Moment } from '../data/videoMoments';
import '../wave.css';

/* The wave: every video's own sound drawn like the display on a DJ deck, tall
   where the music is loud, deep gold where the bass is, pale where the highs
   are. On a player it is the timeline (drag or tap to move through the clip);
   on a tile it is a thin strip. A player also names the key moment on screen,
   marks where each one starts under the wave, and lists them all. Shapes are measured from the files by
   scripts/build-waves.mjs, so nothing is analysed in the visitor's browser and
   a clip never downloads just to show its wave. */

const BARS = 120;
type Shape = { level: number; bass: number }[];
let store: Promise<Record<string, string>> | undefined;
const loadWaves = () => (store ??= import('../data/waves.json').then(m => m.default as Record<string, string>).catch((): Record<string, string> => { store = undefined; return {}; }));
const keyOf = (src: string) => src.split('/').pop()!.replace(/(-preview)?\.\w+$/, '');
const decode = (s: string): Shape => Array.from({ length: s.length / 2 }, (_, i) => ({ level: parseInt(s[i * 2], 36) / 35, bass: parseInt(s[i * 2 + 1], 36) / 35 }));

const PALE = [250, 240, 214], DEEP = [201, 146, 44];
const tone = (bass: number, alpha: number) => `rgba(${PALE.map((p, i) => Math.round(p + (DEEP[i] - p) * bass)).join(',')},${alpha})`;
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/** undefined while loading, null when the video has no sound. */
function useShape(src: string, el: RefObject<HTMLElement | null>) {
  const [got, setGot] = useState<{ src: string; shape: Shape | null }>();
  useEffect(() => {
    const node = el.current;
    if (!node) return;
    let live = true;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      loadWaves().then(all => { if (live) setGot({ src, shape: all[keyOf(src)] ? decode(all[keyOf(src)]) : null }); });
    }, { rootMargin: '300px 0px' });
    io.observe(node);
    return () => { live = false; io.disconnect(); };
  }, [src, el]);
  return got?.src === src ? got.shape : undefined;
}

/** The clip's key moments and length, from src/data, so both are known before it downloads. */
function useMoments(src: string) {
  const [got, setGot] = useState<{ src: string; list: Moment[]; seconds: number }>();
  useEffect(() => {
    let live = true;
    Promise.all([import('../data/videoMoments'), import('../data/videoMeta')]).then(([m, meta]) => {
      const seconds = meta.VIDEO_META[`/videos/${keyOf(src)}`]?.seconds ?? 0;
      if (live) setGot({ src, seconds, list: m.momentsFor(keyOf(src), seconds) });
    }).catch(() => {});
    return () => { live = false; };
  }, [src]);
  return got?.src === src ? got : NO_MOMENTS;
}
const NO_MOMENTS = { src: '', list: [] as Moment[], seconds: 0 };

function paint(cv: HTMLCanvasElement, shape: Shape | null, at: number, opts: { hover?: number; live?: boolean; strip?: boolean }) {
  const w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (!w || !h) return;
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
  const c = cv.getContext('2d');
  if (!c) return;
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.clearRect(0, 0, w, h);
  const n = Math.min(BARS, Math.max(24, Math.floor(w / 4)));
  const step = w / n, bw = Math.max(1.5, Math.min(step - 1.25, 4)), head = at * n;
  for (let i = 0; i < n; i++) {
    let level = 0.1, bass = 0.5;
    if (shape) {
      const a = Math.floor(i * BARS / n), b = Math.max(a + 1, Math.floor((i + 1) * BARS / n));
      level = 0; bass = 0;
      for (let k = a; k < b; k++) { level = Math.max(level, shape[k].level); bass += shape[k].bass / (b - a); }
    }
    // The bars at the playhead lift as the music passes through them.
    const near = opts.live ? Math.max(0, 1 - Math.abs(i + 0.5 - head) / 3.5) : 0;
    const bar = Math.max(2, Math.min(h, h * (level * 0.8 + near * near * 0.2)));
    const done = i + 0.5 <= head, aimed = opts.hover !== undefined && i / n <= opts.hover;
    c.fillStyle = tone(bass, done ? 1 : aimed ? 0.62 : opts.strip ? 0.5 : 0.36);
    c.fillRect(i * step + (step - bw) / 2, (h - bar) / 2, bw, bar);
  }
  if (!opts.strip && at > 0) { c.fillStyle = '#fff'; c.fillRect(Math.min(w - 2, Math.max(0, at * w - 1)), 0, 2, h); }
}

/** A thin, still wave for tiles and posters. With `video`, it fills as that loop plays. */
export function WaveStrip({ src, video, className = '' }: { src: string; video?: RefObject<HTMLVideoElement | null>; className?: string }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const shape = useShape(src, cv);
  useEffect(() => {
    const c = cv.current, v = video?.current;
    if (!c || !shape) return;
    const draw = () => paint(c, shape, v?.duration ? v.currentTime / v.duration : 0, { strip: true });
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(c);
    v?.addEventListener('timeupdate', draw);
    return () => { ro.disconnect(); v?.removeEventListener('timeupdate', draw); };
  }, [shape, video]);
  return <canvas ref={cv} className={`wv-strip ${className}`} aria-hidden="true" />;
}

const Glyph = ({ d }: { d: string }) => <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={d} /></svg>;
const PLAY = 'M7 4.5v15l12.5-7.5z', PAUSE = 'M6 4.5h4v15H6zM14 4.5h4v15h-4z';
const SOUND = 'M4 9v6h4l5 4.5v-15L8 9zM15.5 8.2v7.6a4.2 4.2 0 0 0 0-7.6zM15.5 4.2v2a6.2 6.2 0 0 1 0 11.6v2a8.2 8.2 0 0 0 0-15.6z';
const MUTE = 'M4 9v6h4l5 4.5v-15L8 9zM21 9.6 19.6 8.2 17.5 10.3 15.4 8.2 14 9.6 16.1 11.7 14 13.8 15.4 15.2 17.5 13.1 19.6 15.2 21 13.8 18.9 11.7z';
const SHUT = 'M6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12 19 6.4 17.6 5 12 10.6z';
const FULL = 'M4 4h6v2H6v4H4zM14 4h6v6h-2V6h-4zM4 14h2v4h4v2H4zM18 14h2v6h-6v-2h4z';

// Nothing is downloaded until play, so an early tap on the wave starts the clip there.
const moveTo = (v: HTMLVideoElement, to: number) => {
  const go = () => { v.currentTime = Math.max(0, Math.min(1, to)) * v.duration; };
  if (v.readyState >= 1) go();
  else { v.addEventListener('loadedmetadata', go, { once: true }); v.play().catch(() => {}); }
};
const flipSound = (v: HTMLVideoElement) => { v.muted = !v.muted; };

type AppleVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };

/** Key moments, play, wave timeline, time, sound and full screen, laid over the <video> in `video`. `title` shows when a clip has no moments. */
export function WaveBar({ video, src, box, title }: { video: RefObject<HTMLVideoElement | null>; src: string; box?: RefObject<HTMLElement | null>; title?: string }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const shape = useShape(src, cv);
  const hover = useRef<number | undefined>(undefined);
  const dragging = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [time, setTime] = useState(0);
  const [loaded, setDur] = useState(0);
  const { list, seconds } = useMoments(src);
  const dur = loaded || seconds;
  const now = Math.max(0, list.findLastIndex(m => time >= m.start - 0.05));
  const [open, setOpen] = useState(false);
  const tip = useRef<HTMLSpanElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);

  const draw = useCallback(() => {
    const c = cv.current, v = video.current;
    if (c && v) paint(c, shape ?? null, v.duration ? v.currentTime / v.duration : 0, { hover: hover.current, live: !v.paused && !calm() });
  }, [shape, video]);

  const toggle = useCallback(() => {
    const v = video.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => {}); else v.pause();
  }, [video]);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    let raf = 0;
    const loop = () => { draw(); raf = requestAnimationFrame(loop); };
    const sync = () => {
      setPlaying(!v.paused); setMuted(v.muted); setTime(v.currentTime); setDur(Number.isFinite(v.duration) ? v.duration : 0);
      cancelAnimationFrame(raf);
      if (v.paused) draw(); else loop();
    };
    const tick = () => { setTime(v.currentTime); if (v.paused) draw(); };
    const state = ['play', 'pause', 'ended', 'loadedmetadata', 'durationchange', 'volumechange', 'emptied'];
    state.forEach(n => v.addEventListener(n, sync));
    v.addEventListener('timeupdate', tick); v.addEventListener('seeking', tick);
    v.addEventListener('click', toggle);
    sync();
    const ro = new ResizeObserver(draw);
    if (cv.current) ro.observe(cv.current);
    return () => {
      cancelAnimationFrame(raf); ro.disconnect();
      state.forEach(n => v.removeEventListener(n, sync));
      v.removeEventListener('timeupdate', tick); v.removeEventListener('seeking', tick);
      v.removeEventListener('click', toggle);
    };
  }, [video, draw, toggle, src]);

  const seek = (to: number) => { if (video.current) moveTo(video.current, to); };
  const share = (e: React.PointerEvent) => { const r = e.currentTarget.getBoundingClientRect(); return (e.clientX - r.left) / r.width; };
  const onKey = (e: React.KeyboardEvent) => {
    const v = video.current;
    if (!v) return;
    const by: Record<string, number> = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5, PageUp: 15, PageDown: -15 };
    if (e.key in by) { if (v.duration) seek((v.currentTime + by[e.key]) / v.duration); }
    else if (e.key === 'Home') seek(0);
    else if (e.key === 'End') seek(1);
    else if (e.key === ' ' || e.key === 'Enter') toggle();
    else return;
    e.preventDefault(); e.stopPropagation();
  };
  const full = () => {
    const el = box?.current, v = video.current as AppleVideo | null;
    if (document.fullscreenElement) document.exitFullscreen();
    else if (el?.requestFullscreen) el.requestFullscreen().catch(() => {});
    else v?.webkitEnterFullscreen?.();
  };
  const shut = () => { setOpen(false); opener.current?.focus({ preventScroll: true }); };
  useEffect(() => {
    const el = menu.current;
    if (!open || !el) return;
    el.querySelector<HTMLElement>('[aria-current]')?.focus({ preventScroll: true });
    // Capture, on window: Escape closes this list before the photo viewer hears it.
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); setOpen(false); opener.current?.focus({ preventScroll: true }); } };
    window.addEventListener('keydown', esc, true);
    return () => window.removeEventListener('keydown', esc, true);
  }, [open]);
  const jump = (m: Moment) => {
    const v = video.current;
    if (!v) return;
    seek((m.start + 0.05) / dur);
    v.play().catch(() => {});
    shut();
  };
  /** Names the time and moment under the pointer. */
  const point = (e: React.PointerEvent) => {
    const el = tip.current;
    if (!el || !dur) return;
    const r = e.currentTarget.getBoundingClientRect(), u = Math.min(1, Math.max(0, share(e)));
    el.textContent = [clock(u * dur), list.findLast(m => u * dur >= m.start)?.label].filter(Boolean).join('  ');
    const b = e.currentTarget.parentElement!.getBoundingClientRect(), half = el.offsetWidth / 2;
    el.style.left = `${Math.min(b.right - 8 - half, Math.max(b.left + 8 + half, r.left + u * r.width)) - r.left}px`;
  };
  const hold = (e: React.SyntheticEvent) => e.stopPropagation(); // a drag on the wave must not page the viewer

  return (
    <>
    {open && (
      <div ref={menu} className="wv-menu" role="group" aria-label="Key moments" onPointerDown={hold} onPointerMove={hold} onPointerUp={hold} onClick={hold}>
        <p>Key moments<button type="button" className="wv-btn" onClick={shut} aria-label="Close key moments"><Glyph d={SHUT} /></button></p>
        <ol>
          {list.map((m, i) => (
            <li key={m.start}><button type="button" aria-current={i === now ? 'step' : undefined} onClick={() => jump(m)}><i>{clock(m.start)}</i><span>{m.label}</span></button></li>
          ))}
        </ol>
      </div>
    )}
    <div className="wv-bar" onPointerDown={hold} onPointerMove={hold} onPointerUp={hold} onClick={hold} aria-live="off">
      {list.length > 0
        ? <button ref={opener} type="button" className="wv-now" onClick={() => setOpen(o => !o)} aria-expanded={open} aria-label={`Key moments. Now: ${list[now].label}`}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" /></svg>
            <span>{list[now].label}</span>
          </button>
        : <span className="wv-now">{title && <span>{title}</span>}</span>}
      <button type="button" className="wv-btn" onClick={toggle} aria-label={playing ? 'Pause' : 'Play'}><Glyph d={playing ? PAUSE : PLAY} /></button>
      <div
        className="wv-line" role="slider" tabIndex={0} aria-label="Move through the video"
        aria-valuemin={0} aria-valuemax={Math.round(dur)} aria-valuenow={Math.round(time)} aria-valuetext={dur ? `${clock(time)} of ${clock(dur)}` : 'Not started'}
        onKeyDown={onKey}
        onPointerDown={e => { point(e); e.currentTarget.setPointerCapture(e.pointerId); dragging.current = true; seek(share(e)); }}
        onPointerMove={e => { point(e); if (dragging.current) { if (video.current?.duration) seek(share(e)); } else if (e.pointerType === 'mouse') { hover.current = share(e); draw(); } }}
        onPointerUp={() => { dragging.current = false; }}
        onPointerCancel={() => { dragging.current = false; }}
        onPointerLeave={() => { hover.current = undefined; draw(); }}
      >
        <canvas ref={cv} aria-hidden="true" />
        {dur > 0 && list.slice(1).map(m => <i key={m.start} className="wv-dot" style={{ left: `${m.start / dur * 100}%` }} aria-hidden="true" />)}
        <span ref={tip} className="wv-tip" aria-hidden="true" />
      </div>
      <span className="wv-time" aria-hidden="true">{clock(time)} / {clock(dur)}</span>
      {shape !== null && (
        <button type="button" className="wv-btn" onClick={() => { if (video.current) flipSound(video.current); }} aria-label={muted ? 'Turn sound on' : 'Mute'}><Glyph d={muted ? MUTE : SOUND} /></button>
      )}
      {box && <button type="button" className="wv-btn" onClick={full} aria-label="Full screen"><Glyph d={FULL} /></button>}
    </div>
    </>
  );
}

/** A <video> with the wave as its controls. Takes the same props as <video>, minus `controls`. */
export function WaveVideo({ src, videoRef, className = '', style, ...rest }: Omit<VideoHTMLAttributes<HTMLVideoElement>, 'controls' | 'src'> & { src: string; videoRef?: RefObject<HTMLVideoElement | null> }) {
  const own = useRef<HTMLVideoElement>(null);
  const ref = videoRef ?? own;
  const box = useRef<HTMLDivElement>(null);
  return (
    <div ref={box} className={`wv ${className}`} style={style}>
      <video ref={ref} src={src} playsInline data-pv-skip controlsList="nodownload" {...rest} />
      <WaveBar video={ref} src={src} box={box} />
    </div>
  );
}
