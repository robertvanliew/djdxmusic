import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import type { ShelfSong } from '../data/weddingSongs';
import { playPreview, sameSong, usePreview, type Track } from '../lib/appleSongs';

// The song list as a shelf of records, oldest to newest. Spines are colored by
// vibe; records that don't match the filters thin out so the rest get wider.
// Opening a spine turns that record to face you. The full text list under the
// shelf holds the same songs, so nothing here is the only way to do something.

const decadeOf = (y: number) => `${Math.floor(y / 10) * 10}s`;
const spotify = (s: ShelfSong) => `https://open.spotify.com/search/${encodeURIComponent(`${s.title} ${s.artist.split(/ feat\.| & |, /)[0]}`)}`;
// A little wear, so forty records don't look like one record forty times
const wear = (id: string) => [...id].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) % 97, 7);

interface Props {
  songs: ShelfSong[]; tone: (vibe: string) => number; match: (s: ShelfSong) => boolean; none: ReactNode; picked: string[]; ban?: boolean;
  open: string; onOpen: (id: string) => void; onToggle: (id: string) => void; decade: string; onDecade: (d: string) => void;
}

export default function SongShelf({ songs, tone, match, none, picked, ban, open, onOpen, onToggle, decade, onDecade }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  const groups = useMemo(() => {
    const by = new Map<string, ShelfSong[]>();
    for (const s of [...songs].sort((a, b) => a.year - b.year)) by.set(decadeOf(s.year), [...(by.get(decadeOf(s.year)) || []), s]);
    return [...by];
  }, [songs]);
  const live = groups.flatMap(([, g]) => g).filter(match);
  const shown = live.some(s => s.id === open) ? open : '';
  const on30 = usePreview();
  const [heard, setHeard] = useState<Record<string, Track>>({});   // covers and links for records already played
  const hear = (s: ShelfSong) => playPreview(s.id, s.preview || (async () => {
    const t = heard[s.id] ?? await sameSong(s);
    if (t) setHeard(h => ({ ...h, [s.id]: t }));
    return t?.preview ?? '';
  }));

  // Keep the open record in view when the shelf is wider than the screen
  useEffect(() => {
    if (first.current) { first.current = false; if (window.innerWidth > 760) return; }
    const b = box.current, el = b?.querySelector<HTMLElement>('.rec.is-open');
    if (!b || !el || b.scrollWidth <= b.clientWidth) return;
    const go = () => b.scrollTo({ left: b.scrollLeft + el.getBoundingClientRect().left - b.getBoundingClientRect().left - (b.clientWidth - el.offsetWidth) / 2, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    const id = window.setTimeout(go, 430);   // once the records have finished moving
    return () => window.clearTimeout(id);
  }, [shown]);

  // One tab stop for the whole shelf; arrows flip through it
  const onKey = (e: KeyboardEvent) => {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!step || !live.length) return;
    e.preventDefault();
    const at = live.findIndex(s => s.id === shown);
    const next = live[(at + step + live.length) % live.length];
    onOpen(next.id);
    requestAnimationFrame(() => box.current?.querySelector<HTMLElement>(`[data-spine="${next.id}"]`)?.focus({ preventScroll: true }));
  };

  return (
    <div className="shelf-wrap">
    {!live.length && <div className="shelf-none">{none}</div>}
    <div className={`shelf${live.length ? '' : ' is-bare'}`} ref={box} role="group" aria-label="Record shelf, oldest to newest. Use the left and right arrow keys to flip through it." onKeyDown={onKey}>
      <div className="shelf-row" style={{ '--w': `${Math.max(15, Math.min(20, Math.floor(790 / Math.max(1, live.length - 1))))}px` } as CSSProperties}>
        {groups.map(([d, g]) => {
          const m = g.filter(match), has = g.some(s => s.id === shown);
          return (
            <div key={d} className={`dec${m.length ? '' : ' is-empty'}`} style={{ flexGrow: live.length ? Math.max(0.01, m.length - (has ? 1 : 0)) : 1, '--n': m.length, '--thin': g.length - m.length } as CSSProperties} data-open={has || undefined}>
              <ul>
                {g.map(s => {
                  const on = picked.includes(s.id), is = s.id === shown, ok = match(s), k = wear(s.id);
                  const cover = s.art ?? heard[s.id]?.art, link = s.url ?? heard[s.id]?.url, sound = on30.key === s.id ? on30.state : '';
                  return (
                    <li key={s.id} className={`rec rec-t${tone(s.vibe)}${is ? ' is-open' : ''}${on ? (ban ? ' is-banned' : ' is-picked') : ''}${ok ? '' : ' is-thin'}`} style={{ '--k': `${k % 16}%`, '--drop': `${k % 5}px` } as CSSProperties}>
                      {is ? (
                        <div className="rec-front">
                          {cover ? <img className="rec-art" src={cover} width="104" height="104" alt="" /> : <i className="rec-year" aria-hidden="true">{s.year}</i>}
                          {cover && link && <a className="rec-art-link" href={link} target="_blank" rel="noopener noreferrer">{s.year}, on Apple Music</a>}
                          <button type="button" className="rec-name" data-spine={s.id} onClick={() => onToggle(s.id)} aria-pressed={on} aria-label={`${s.title} by ${s.artist}, ${s.year}. ${ban ? (on ? 'Ruled out. Allow it again' : 'Rule it out') : (on ? 'On your list. Take it off' : 'Add to your list')}`}>
                            <strong>{s.title}</strong><span>{s.artist}</span>
                          </button>
                          <p>{s.vibe}, {s.genre}{s.edit && <>. Played as a clean edit</>}</p>
                          <div className="rec-acts">
                            <button type="button" className="rec-add" tabIndex={-1} aria-hidden="true" onClick={() => onToggle(s.id)}>{ban ? (on ? 'Allow it' : "Don't play") : (on ? 'Remove' : 'Add to list')}</button>
                            {sound === 'missing'
                              ? <a href={spotify(s)} target="_blank" rel="noopener noreferrer" aria-label={`Find ${s.title} on Spotify`}>Find on Spotify</a>
                              : <button type="button" className="rec-hear" aria-label={`${sound ? 'Stop' : 'Play 30 seconds of'} ${s.title}`} onClick={() => hear(s)}>{sound === 'playing' ? 'Stop' : sound === 'loading' ? 'Loading' : 'Hear it'}</button>}
                          </div>
                        </div>
                      ) : (
                        <button type="button" className="rec-spine" data-spine={s.id} tabIndex={ok && !shown && s.id === live[0]?.id ? 0 : -1} disabled={!ok} title={ok ? `${s.title}, ${s.artist}` : undefined} aria-label={`${s.title} by ${s.artist}, ${s.year}${on ? (ban ? ', ruled out' : ', on your list') : ''}`} onClick={() => onOpen(s.id)}>
                          <span><b>{s.title}</b> {s.artist}</span>
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
              <button type="button" className="dec-tab" aria-pressed={decade === d} aria-label={`Only the ${d}`} onClick={() => onDecade(decade === d ? '' : d)}>{d}</button>
            </div>
          );
        })}
      </div>
    </div>
    </div>
  );
}
