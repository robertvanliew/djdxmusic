import { memo, useEffect, useRef } from 'react';
import { SPRITES } from '../data/roomSprites';

// The party the budget pays for, as a room you can look into: tables of ten
// with the right number of seats filled, or groups standing at high tables with
// some people dancing, the bar you chose, and what the DJ package brings. Each
// piece was modeled and rendered in 3D once; this places them on the floor with
// the same camera. A picture of the inputs, not a venue plan. Positions come
// from arithmetic only, so the prerendered HTML matches.

export interface Room { guests: number; seated: boolean; bar: 'none' | 'beerwine' | 'well' | 'premium'; dj: 'none' | 'essentials' | 'signature' | 'production' | 'other'; photo: boolean }

// The render camera: 33 m back, 32 degrees up, looking at (0, 0.9, -0.5)
const VIEW = 20.6, RATIO = 760 / 430, DIST = 33, SIN = Math.sin(32 * Math.PI / 180), COS = Math.cos(32 * Math.PI / 180);
function spot(x: number, z: number) {
  const ry = -0.9 - DIST * SIN, rz = z + 0.5 - DIST * COS, d = -(ry * SIN + rz * COS), k = DIST / d / VIEW;
  return { u: 0.5 + x * k, v: 0.5 / RATIO - (ry * COS - rz * SIN) * k, k: DIST / d };   // in widths of the picture
}
const jit = (n: number, k: number) => { const x = Math.sin(n * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

interface Piece { key: string; sprite: string; x: number; z: number; size: number }
type Drawn = Piece & { u: number; v: number; w: number; a: number };
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// One canvas for everybody: hundreds of guests move with the slider without
// adding anything to the page.
function Crowd({ pieces }: { pieces: Piece[] }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const was = useRef(new Map<string, Drawn>()), sheets = useRef(new Map<string, HTMLImageElement>()), redraw = useRef(() => {});
  useEffect(() => {
    const el = ref.current, g = el?.getContext('2d');
    if (!el || !g) return;
    const to = new Map<string, Drawn>(pieces.map(p => { const at = spot(p.x, p.z); return [p.key, { ...p, u: at.u, v: at.v, w: SPRITES[p.sprite][1] / VIEW * at.k * p.size, a: 1 }]; }));
    const from = was.current, quick = still() || !from.size, t0 = performance.now();
    let raf = 0, k = quick ? 1 : 0;
    const draw = () => {
      raf = 0;
      const wide = Math.round(el.clientWidth * Math.min(2, window.devicePixelRatio || 1)), high = Math.round(wide / RATIO);
      if (!wide) return;
      if (el.width !== wide) { el.width = wide; el.height = high; }
      if (k < 1) k = Math.min(1, (performance.now() - t0) / 420);
      const e = 1 - (1 - k) ** 4, mix = (a: number, b: number) => a + (b - a) * e, now: Drawn[] = [];
      for (const [key, p] of to) { const f = from.get(key); now.push(f ? { ...p, u: mix(f.u, p.u), v: mix(f.v, p.v), w: mix(f.w, p.w), a: mix(f.a, 1) } : { ...p, a: e }); }
      if (k < 1) for (const [key, f] of from) if (!to.has(key)) now.push({ ...f, a: f.a * (1 - e) });
      now.sort((a, b) => a.v - b.v);
      g.clearRect(0, 0, wide, high);
      g.imageSmoothingQuality = 'high';
      for (const p of now) {
        const [sheet, , tall, ax, ay, zoom, px, py] = SPRITES[p.sprite], img = sheets.current.get(sheet);
        if (!img?.complete || !img.naturalWidth) continue;
        const sw = img.naturalWidth / zoom, sh = sw * tall, w = p.w * wide, h = w * tall;
        g.globalAlpha = p.a;
        g.drawImage(img, px * (img.naturalWidth - sw), py * (img.naturalHeight - sh), sw, sh, p.u * wide - ax * w, p.v * wide - ay * h, w, h);
      }
      was.current = new Map(now.map(p => [p.key, p]));
      if (k < 1) raf = requestAnimationFrame(draw);
    };
    // `from` must stay as it was when this move began
    const ask = () => { if (!raf) raf = requestAnimationFrame(draw); };
    redraw.current = ask;
    for (const { sprite } of pieces) {
      const sheet = SPRITES[sprite][0];
      if (sheets.current.has(sheet)) continue;
      const img = new Image(); img.decoding = 'async'; img.onload = () => redraw.current(); img.src = `/room/${sheet}.webp`; sheets.current.set(sheet, img);
    }
    ask();
    const ro = new ResizeObserver(() => redraw.current()); ro.observe(el);
    return () => { ro.disconnect(); cancelAnimationFrame(raf); };
  }, [pieces]);
  return <canvas ref={ref} className="rm-crowd" width="760" height="430" aria-hidden="true" />;
}

// Rows of tables (or groups) across the open floor, as large as they'll fit
function lay(sets: number, each: number, x0: number, x1: number, z0: number, z1: number, loose: number) {
  const w = x1 - x0, h = z1 - z0;
  let best = { cols: 1, rows: 1, cell: 0 };
  for (let cols = 1; cols <= sets; cols++) { const rows = Math.ceil(sets / cols), cell = Math.min(w / cols, h / rows); if (cell > best.cell) best = { cols, rows, cell }; }
  const { cols, rows, cell } = best, dx = Math.min(w / cols, each * 1.5), dz = Math.min(h / rows, each * 1.35), size = Math.min(1, cell / each);
  return Array.from({ length: sets }, (_, i) => {
    const row = Math.floor(i / cols), n = Math.min(cols, sets - row * cols), slack = row % 2 && n === cols && cols > 2 ? Math.min(dx * 0.2, 0.5) : 0;
    return { x: (x0 + x1) / 2 + ((i % cols) - (n - 1) / 2) * dx + slack + (jit(i, 1) - 0.5) * loose * dx, z: (z0 + z1) / 2 + (row - (rows - 1) / 2) * dz + (jit(i, 2) - 0.5) * loose * dz, size };
  });
}

const MOST = { tables: 60, groups: 70 };
export default memo(function RoomPlan({ guests, seated, bar, dj, photo }: Room) {
  const music = dj !== 'none', lit = dj === 'signature' || dj === 'production';
  const dancing = seated || !music ? 0 : Math.min(64, Math.round(guests * 0.28));
  const per = seated ? 10 : 5, sets = Math.ceil((guests - dancing) / per), drawn = Math.min(sets, seated ? MOST.tables : MOST.groups);
  const spare = sets * per - (guests - dancing);
  const floor = lay(drawn, seated ? 2.9 : 2.15, -8.2, music ? 2.75 : 8.2, bar === 'none' ? -4.4 : -2.6, 5.9, seated ? 0 : 0.16);
  const fixed = drawn ? Math.max(0.72, Math.min(1, Math.pow(floor[0].size, 0.35))) : 1;   // a fuller room is a bigger room

  const things: Piece[] = floor.map((t, i) => {
    const here = i === sets - 1 ? per - spare : per;
    const sprite = seated ? (here === 10 ? `t10${'abcd'[(i * 3 + (i >> 2)) % 4]}` : `t${here}`) : (here === 5 ? `h5${'abcde'[(i * 2 + (i >> 2)) % 5]}` : `h${here}`);
    return { key: `s${i}`, sprite, ...t };
  });
  for (let i = 0; i < dancing; i++) {
    const a = i * 2.39996, d = Math.sqrt((i + 0.5) / dancing) * Math.min(1, 0.5 + dancing / 44);
    things.push({ key: `d${i}`, sprite: `d${(i * 5) % 12}`, x: 5.75 + Math.cos(a) * d * 2.35, z: 1.05 + Math.sin(a) * d * 2.75, size: Math.max(0.66, Math.min(1, floor[0].size * 1.25)) });
  }
  if (bar !== 'none') things.push({ key: `bar-${bar}`, sprite: `bar_${bar}`, x: -5.9, z: -4.35, size: fixed });
  if (music) things.push({ key: 'dj', sprite: dj === 'other' ? 'band' : 'dj', x: 5.75, z: -4.3, size: fixed });
  if (lit) things.push({ key: 'zone', sprite: 'spk', x: -1.35, z: -5.1, size: fixed });
  if (dj === 'production') things.push({ key: 'violin', sprite: 'violin', x: 1.35, z: -4.3, size: 1.08 });
  if (photo) things.push({ key: 'photo', sprite: 'photo', x: 3.3, z: 5.1, size: 0.94 });

  const say = [`${guests} guests`, seated ? `${sets} round tables` : 'standing at high tables', bar === 'none' ? 'no bar' : 'open bar', music ? 'DJ and dance floor' : 'no DJ', dj === 'production' ? 'live violin or piano' : '', photo ? 'photographer' : ''].filter(Boolean).join(', ');
  const back = music ? 'floor' : 'floor-plain';
  return (
    <figure className="room">
      <div className="rm" role="img" aria-label={`The party this budget pays for: ${say}.`}>
        <img src={`/room/${back}.webp`} srcSet={`/room/${back}-800.webp 800w, /room/${back}.webp 1600w`} sizes="(max-width: 860px) 100vw, 800px" width="1600" height="905" alt="" decoding="async" fetchPriority="high" />
        {lit && <img className="rm-lit" src="/room/floor-lit.webp" srcSet="/room/floor-lit-800.webp 800w, /room/floor-lit.webp 1600w" sizes="(max-width: 860px) 100vw, 800px" width="1600" height="905" alt="" decoding="async" />}
        <Crowd pieces={things} />
        {lit && <svg className="rm-beams" viewBox="0 0 760 430" aria-hidden="true">
          <defs>{[['a', '#ff7a4a'], ['b', '#ffd27a'], ['c', '#a07bff']].map(([k, c]) => <linearGradient key={k} id={`rm-${k}`} x2="0" y2="1"><stop offset="0" stopColor={c} stopOpacity=".42" /><stop offset="1" stopColor={c} stopOpacity="0" /></linearGradient>)}</defs>
          <path d="M520 0h10l-6 300h-92z" fill="url(#rm-a)" /><path d="M588 0h10l42 330h-104z" fill="url(#rm-b)" /><path d="M664 0h10l86 250v70z" fill="url(#rm-c)" />
        </svg>}
      </div>
      <figcaption>{!guests ? 'Add guests and the room fills up.' : seated
        ? `${guests} guests at ${sets} ${sets === 1 ? 'table' : 'tables'} of ten${spare ? `, ${spare} ${spare === 1 ? 'seat' : 'seats'} free` : ''}.${drawn < sets ? ` The first ${drawn} tables are drawn.` : ''}`
        : `${guests - dancing} guests at high tables${dancing ? `, ${dancing} dancing` : ''}.${drawn < sets ? ' Part of the crowd is drawn.' : ''}`}{dj === 'production' ? ' Signature extras plus live violin or piano.' : lit ? ' Uplighting, dance-floor lights and a second sound zone are on.' : ''}</figcaption>
    </figure>
  );
});
