import { useEffect, useState, type ReactNode } from 'react';
import { duskFor, placeMoments, sayTime, skyAt } from '../lib/nightline';

// The top of a run of show: the sky on that date, left to right through the
// night, with one light per moment. Lights slide as times are typed, and on
// the night itself a line shows where the evening is now.

export interface Moment { id: string; time: string; label: string }
const ridge = (x: number) => 78 - 24 * Math.sin(Math.PI * (0.08 + x * 0.84)) ** 1.4;
const STARS = Array.from({ length: 46 }, (_, i) => ({ x: (i * 61.8) % 100, y: (i * 37.3) % 52, o: 0.25 + ((i * 7) % 6) / 10 }));
const todayIso = () => new Date().toLocaleDateString('en-CA');

export default function NightLine({ date, moments, active, onPick, children }: { date: string; moments: Moment[]; active: string | null; onPick: (id: string) => void; children: ReactNode }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const iv = window.setInterval(() => setNow(new Date()), 30000); return () => window.clearInterval(iv); }, []);
  const { at, x, from, to } = placeMoments(moments.map(m => m.time));
  const dusk = duskFor(date, from);
  const pad = (to - from) * 0.09, left = from - pad, span = to - from + pad * 2;
  const pos = x.map(v => (v * (to - from) + pad) / span);

  // After midnight the night still belongs to the day it started
  let clock = now.getHours() * 60 + now.getMinutes();
  let day = todayIso();
  if (clock < 360) { clock += 1440; const y = new Date(now); y.setDate(y.getDate() - 1); day = y.toLocaleDateString('en-CA'); }
  const here = (clock - left) / span;
  const tonight = day === date && here >= 0 && here <= 1;
  const nextIdx = tonight ? at.findIndex(v => v !== null && v >= clock) : -1;

  const shown = moments.findIndex(m => m.id === active);
  const i = shown >= 0 ? shown : nextIdx >= 0 ? nextIdx : 0;
  const cur = moments[i];
  const mins = nextIdx >= 0 && i === nextIdx ? at[nextIdx]! - clock : null;
  const line = Array.from({ length: 49 }, (_, n) => `${n ? 'L' : 'M'}${(n / 48) * 100} ${ridge(n / 48)}`).join(' ');

  return (
    <header className="rs-sky">
      <svg className="rs-sky-art" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="rs-night">{Array.from({ length: 15 }, (_, n) => <stop key={n} offset={`${(n / 14) * 100}%`} stopColor={skyAt(left + (span * n) / 14, dusk)} />)}</linearGradient>
          <linearGradient id="rs-high" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0a0805" stopOpacity="0.5" /><stop offset="0.6" stopColor="#0a0805" stopOpacity="0" /></linearGradient>
          <linearGradient id="rs-ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0a0805" stopOpacity="0.38" /><stop offset="0.55" stopColor="#0a0805" stopOpacity="0.66" /><stop offset="1" stopColor="#0a0805" /></linearGradient>
        </defs>
        <rect width="100" height="100" fill="url(#rs-night)" />
        <rect width="100" height="100" fill="url(#rs-high)" />
        <path d={`${line} L100 100 L0 100 Z`} fill="url(#rs-ground)" />
        <path d={line} fill="none" stroke="#f6f2e8" strokeOpacity="0.5" strokeWidth="1.25" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="rs-stars" aria-hidden="true">{STARS.map((s, n) => left + span * (s.x / 100) > dusk + 90 && <i key={n} style={{ left: `${s.x}%`, top: `${s.y}%`, opacity: s.o }} />)}</div>
      <div className="rs-sky-head">{children}</div>
      {tonight && <span className="rs-here" style={{ left: `${here * 100}%` }}><b>Now {sayTime(clock)}</b></span>}
      <div className="rs-lights" role="group" aria-label="Moments of the night">
        {moments.map((m, n) => (
          <button key={m.id} type="button" className={`rs-light${at[n] === null ? ' rs-untimed' : ''}${cur?.id === m.id ? ' rs-on' : ''}`}
            style={{ left: `${pos[n] * 100}%`, top: `${ridge(pos[n])}%` }} onClick={() => onPick(m.id)}
            aria-label={`${m.label || 'Untitled moment'}, ${at[n] === null ? 'no time yet' : sayTime(at[n]!)}`}><i /></button>
        ))}
      </div>
      {cur && (
        <p className="rs-readout" aria-live="off">
          <span>{at[i] === null ? 'No time yet' : sayTime(at[i]!)}{mins !== null && (mins < 1 ? ', now' : `, in ${mins < 60 ? `${mins} min` : `${Math.floor(mins / 60)} h ${mins % 60} min`}`)}</span>
          <strong>{cur.label || 'Name this moment'}</strong>
        </p>
      )}
    </header>
  );
}
