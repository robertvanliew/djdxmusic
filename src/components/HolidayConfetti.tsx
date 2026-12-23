import { useEffect, useRef, useState } from 'react';
import './holiday-confetti.css';

/* One-time holiday greeting: gold confetti falls for a few seconds and a small
   card wishes the visitor happy holidays. Loaded by HolidayBoot only before the
   cut-off date, once per browser session. No library, one canvas. */

const COLORS = ['#C9A84C', '#E2C97E', '#f5e5a8', '#8a6d1f', '#ffffff', '#d8c08a'];
const FALL_MS = 12000;   // pieces keep raining from the top until this
const FADE_MS = 2500;   // then everything fades out over this
const CARD_MS = 10000;   // the card closes itself after this

type Piece = {
  x: number; y: number; vx: number; vy: number;
  w: number; h: number; rot: number; vr: number;
  tilt: number; vt: number; color: string; round: boolean;
};

function makePiece(W: number, H: number, startAbove: boolean): Piece {
  const round = Math.random() < 0.22;
  const size = 5 + Math.random() * 6;
  return {
    x: Math.random() * W,
    // The first wave is stacked one screen high above the top, so it covers
    // the whole page as it falls; later pieces enter just above the top edge.
    y: startAbove ? -20 - Math.random() * H * 1.1 : -20 - Math.random() * 60,
    vx: (Math.random() - 0.5) * 1.2,
    vy: 2.8 + Math.random() * 2.2,   // px per 60 fps frame, scaled by real time
    w: size, h: round ? size : size * (0.45 + Math.random() * 0.35),
    rot: Math.random() * Math.PI * 2,
    vr: (Math.random() - 0.5) * 0.18,
    tilt: Math.random() * Math.PI * 2,
    vt: 0.05 + Math.random() * 0.08,
    color: COLORS[(Math.random() * COLORS.length) | 0],
    round,
  };
}

export default function HolidayConfetti() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [cardOpen, setCardOpen] = useState(true);
  const [canvasOn, setCanvasOn] = useState(
    () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  useEffect(() => {
    const t = setTimeout(() => setCardOpen(false), CARD_MS);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!canvasOn) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let W = 0, H = 0;
    const size = () => {
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    window.addEventListener('resize', size);

    const count = W < 640 ? 110 : 220;
    const pieces: Piece[] = Array.from({ length: count }, () => makePiece(W, H, true));
    const start = performance.now();
    let raf = 0;
    let last = start;

    const frame = (now: number) => {
      const elapsed = now - start;
      // Same speed on 60 Hz and 120 Hz screens
      const dt = Math.min((now - last) / 16.67, 3);
      last = now;
      ctx.clearRect(0, 0, W, H);
      // Fade everything out after the fall, so the show ends cleanly
      const fade = elapsed < FALL_MS ? 1 : 1 - (elapsed - FALL_MS) / FADE_MS;
      if (fade <= 0) { setCanvasOn(false); return; }
      ctx.globalAlpha = fade;
      let alive = 0;
      for (const p of pieces) {
        p.tilt += p.vt * dt;
        p.rot += p.vr * dt;
        p.x += (p.vx + Math.sin(p.tilt) * 0.6) * dt;
        p.y += p.vy * dt;
        if (p.y > H + 20) {
          if (elapsed < FALL_MS) Object.assign(p, makePiece(W, H, false));
          else continue;
        }
        alive++;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, Math.cos(p.tilt));   // the flutter: pieces flip as they fall
        ctx.fillStyle = p.color;
        if (p.round) { ctx.beginPath(); ctx.arc(0, 0, p.w / 2, 0, Math.PI * 2); ctx.fill(); }
        else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      if (alive > 0) raf = requestAnimationFrame(frame);
      else setCanvasOn(false);
    };
    raf = requestAnimationFrame(frame);

    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', size); };
  }, [canvasOn]);

  return (
    <>
      {canvasOn && <canvas ref={canvasRef} className="hc-canvas" aria-hidden="true" />}
      {cardOpen && (
        <div className="hc-card" role="status">
          <p className="hc-title">Happy Holidays <span>from DJ DX</span></p>
          <p className="hc-sub">Wishing everyone a happy holiday and a happy 2027!</p>
          <button type="button" className="hc-close" aria-label="Close holiday greeting" onClick={() => setCardOpen(false)}>
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          </button>
        </div>
      )}
    </>
  );
}
