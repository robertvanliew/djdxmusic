import { useEffect, useRef, useState } from 'react';
import { createConfetti, type Confetti, type Paper } from '../lib/confetti';
import './holiday-confetti.css';

/* One-time holiday greeting: real 3D gold foil and tissue confetti falls and a
   small card wishes the visitor happy holidays. Loaded by HolidayBoot only before
   the cut-off date, once per browser session. No library, one canvas. */

const PAPER: Paper[] = [
  [[226, 184, 92], [214, 170, 80], 1],
  [[240, 210, 140], [226, 192, 118], 1],
  [[196, 146, 58], [214, 166, 78], 1],
  [[222, 224, 230], [206, 208, 216], 1],
  [[252, 247, 236], [240, 232, 216], 0],
  [[240, 222, 178], [228, 206, 156], 0],
];
const RAIN_S = 7;        // pieces that leave the page come round again until this
const CARD_MS = 10000;   // the card closes itself after this

export default function HolidayConfetti() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const show = useRef<Confetti | null>(null);
  const [cardOpen, setCardOpen] = useState(true);
  const [canvasOn, setCanvasOn] = useState(
    () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  useEffect(() => {
    const t = setTimeout(() => setCardOpen(false), CARD_MS);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvasOn || !canvas) return;
    const made = createConfetti(canvas, { palette: PAPER, card: () => cardRef.current, onEnd: () => setCanvasOn(false) });
    if (!made) return;   // no WebGL 2: the empty canvas is invisible
    show.current = made;
    made.drop(RAIN_S);
    const t = setTimeout(made.measure, 460);   // once the card has slid into place
    return () => { clearTimeout(t); show.current = null; made.destroy(); };
  }, [canvasOn]);

  // Pieces resting on the card fall when it closes.
  useEffect(() => { show.current?.measure(); }, [cardOpen]);

  return (
    <>
      {canvasOn && <canvas ref={canvasRef} className="hc-canvas" aria-hidden="true" />}
      {cardOpen && (
        <div ref={cardRef} className="hc-card" role="status">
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
