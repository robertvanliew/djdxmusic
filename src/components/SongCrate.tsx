import { useEffect, useState } from 'react';
import { playPreview, searchSongs, usePreview, type Track } from '../lib/appleSongs';
import '../crate.css';

// Search results stand on the same shelf as the records, covers facing out.
// Tap a cover to hear 30 seconds; the button puts it on the list.

export default function SongCrate({ term, picked, ban, onToggle, onTyped }: { term: string; picked: string[]; ban?: boolean; onToggle: (t: Track) => void; onTyped: (t: string) => void }) {
  const [got, setGot] = useState<{ term: string; hits: Track[]; failed?: boolean }>({ term: '', hits: [] });
  const on = usePreview();

  useEffect(() => {
    let live = true;
    const id = window.setTimeout(() => {
      searchSongs(term).then(hits => { if (live) setGot({ term, hits }); }, () => { if (live) setGot({ term, hits: [], failed: true }); });
    }, 320);
    return () => { live = false; window.clearTimeout(id); };
  }, [term]);

  const waiting = got.term !== term;
  const typed = <button type="button" className="tl-link" onClick={() => onTyped(term)}>{ban ? `Rule out “${term}” as typed` : `Add “${term}” as typed`}</button>;
  return (
    <div className="crate" aria-busy={waiting}>
      <div className="crate-in">
        {waiting && !got.hits.length && <ul className="crate-row" aria-hidden="true">{[0, 1, 2, 3, 4, 5].map(i => <li key={i} className="slv is-blank"><span className="slv-art" /></li>)}</ul>}
        {got.hits.length > 0 && (
          <ul className={`crate-row${waiting ? ' is-old' : ''}`} aria-label="Songs found on Apple Music" key={got.term}>
            {got.hits.map(t => {
              const has = picked.includes(t.id), mine = on.key === t.id, going = mine && on.state !== 'missing';
              return (
                <li key={t.id} className={`slv${has ? ' is-on' : ''}${ban ? ' is-ban' : ''}`}>
                  <button type="button" className="slv-art" disabled={!t.preview} aria-label={`${going ? 'Stop' : 'Play 30 seconds of'} ${t.title} by ${t.artist}`} onClick={() => playPreview(t.id, t.preview)}>
                    <img src={t.art} width="400" height="400" alt="" decoding="async" />
                    {t.preview && <svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><circle cx="20" cy="20" r="20" fill="#0a0805" fillOpacity="0.78" />{going ? <path d="M14 14h12v12H14z" fill="#f6f2e8" /> : <path d="m16 12.500 12 7.500-12 7.500z" fill="#f6f2e8" />}{mine && on.state === 'playing' && <circle cx="20" cy="20" r="18" fill="none" stroke="#f5e5a8" strokeWidth="3" pathLength="1" strokeDasharray={`${on.part} 1`} transform="rotate(-90 20 20)" />}</svg>}
                  </button>
                  <div className="slv-text"><strong title={t.title}>{t.title}</strong><span title={t.artist}>{t.artist}</span><small>{t.year}{t.edit && ', explicit original'}</small></div>
                  <div className="slv-acts">
                    <button type="button" className="sl-add" aria-pressed={has} aria-label={`${has ? 'Remove' : 'Add'} ${t.title} by ${t.artist} ${has ? 'from' : 'to'} your ${ban ? 'do-not-play ' : ''}list`} onClick={() => onToggle(t)}>{ban ? (has ? 'Ruled out' : "Don't play") : (has ? 'Added' : 'Add')}</button>
                    <a href={t.url} target="_blank" rel="noopener noreferrer" aria-label={`${t.title} on Apple Music`}>Apple Music</a>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        {!waiting && !got.hits.length && (
          <div className="shelf-none"><p>{got.failed ? 'Apple’s song search isn’t answering right now.' : `Nothing on Apple Music for “${term}”.`}</p><span>{got.failed ? 'You can still put the song on your list.' : 'Check the spelling, or put it on your list the way you typed it.'}</span><div>{typed}</div></div>
        )}
      </div>
      <p className="crate-foot" aria-live="polite">{waiting ? 'Searching Apple Music' : got.hits.length ? <>{got.hits.length} found on Apple Music. Tap a cover to hear 30 seconds. Not here? {typed}</> : ''}</p>
    </div>
  );
}
