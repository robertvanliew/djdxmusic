import { useEffect, useRef, useState, type ClipboardEvent, type FormEvent } from 'react';

// The client's must-plays and do-not-plays. Only the edit link can change them,
// so the DJ can't adjust the list a Set Receipt is checked against. The booth
// sees the same lists and, while a set runs, which songs already played.

export interface Song { artist: string; title: string }
export interface Plan { mustPlay: Song[]; doNotPlay: string[] }
/** From the server: one flag per must-play, and the do-not-play entries that were played. */
export interface PlanCheck { must: boolean[]; dnp: string[] }
const MAX = 40;
const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
const Cross = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12" /></svg>;
const Tick = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>;
const Ban = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M5.8 5.8l12.4 12.4" /></svg>;
/** One pasted line -> a song. "Song - Artist" and "Artist - Song" both match later. */
const fromLine = (line: string): Song => {
  const t = line.replace(/^\s*(?:\d+[.)]|[-*•])\s*/, '').trim(), cut = t.search(/\s[-–—]\s/);
  return cut > 0 ? { title: t.slice(0, cut).trim(), artist: t.slice(cut + 3).trim() } : { title: t, artist: '' };
};

export function MusicEditor({ plan, check, djName, post }: { plan: Plan; check?: PlanCheck; djName: string; post: (body: object) => Promise<string> }) {
  const [list, setList] = useState(plan);
  const [song, setSong] = useState(''), [artist, setArtist] = useState(''), [no, setNo] = useState('');
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [err, setErr] = useState('');
  const songRef = useRef<HTMLInputElement>(null);
  const turn = useRef(0);
  const commit = async (next: Plan) => {
    const prev = list, mine = ++turn.current;
    setList(next); setErr(''); setStatus('saving');
    const e = await post({ action: 'plan', plan: next });
    if (mine !== turn.current) return;                 // a newer change is already on its way
    if (e) { setList(prev); setErr(`Not saved. ${e}`); setStatus('idle'); } else setStatus('saved');
  };
  const addMust = (songs: Song[]) => {
    const fresh = songs.filter((s, i) => s.title.length > 1 && !list.mustPlay.some(m => same(m.title, s.title) && same(m.artist, s.artist)) && songs.findIndex(o => same(o.title, s.title) && same(o.artist, s.artist)) === i);
    const room = MAX - list.mustPlay.length;
    if (fresh.length) commit({ ...list, mustPlay: [...list.mustPlay, ...fresh.slice(0, room)] });
    if (fresh.length > room) setErr(`The list holds ${MAX} songs. We kept the first ones.`);
  };
  const addNo = (items: string[]) => {
    const fresh = items.map(x => x.trim()).filter((x, i, a) => x.length > 2 && !list.doNotPlay.some(d => same(d, x)) && a.findIndex(o => same(o, x)) === i);
    if (fresh.length) commit({ ...list, doNotPlay: [...list.doNotPlay, ...fresh].slice(0, MAX) });
  };
  const lines = (e: ClipboardEvent) => e.clipboardData.getData('text').split(/\r?\n/).filter(x => x.trim());
  const submitMust = (e: FormEvent) => { e.preventDefault(); if (song.trim().length < 2) return; addMust([{ title: song.trim(), artist: artist.trim() }]); setSong(''); setArtist(''); songRef.current?.focus(); };
  const submitNo = (e: FormEvent) => { e.preventDefault(); if (no.trim().length < 3) return; addNo([no]); setNo(''); };
  return (
    <section className="rs-part" aria-labelledby="rs-lists">
      <div className="rs-part-head">
        <div><h2 id="rs-lists">Pick the music</h2><p>{djName} sees both lists at the booth, and the Set Receipt is checked against them. Only this page can change them.</p></div>
        <p className="rs-saved" aria-live="polite">{status === 'saving' ? 'Saving' : status === 'saved' ? 'Saved' : 'Saves as you add'}</p>
      </div>
      {err && <p className="rs-error" role="alert">{err}</p>}
      <div className="rs-lists">
        <div>
          <h3 id="rs-must">Must play{list.mustPlay.length > 0 && <span>{list.mustPlay.length}</span>}</h3>
          <form className="rs-list-add" onSubmit={submitMust}>
            <div><label htmlFor="rs-must-song">Song</label><input ref={songRef} id="rs-must-song" value={song} maxLength={200} autoComplete="off" onChange={e => setSong(e.target.value)} onPaste={e => { const l = lines(e); if (l.length > 1) { e.preventDefault(); addMust(l.map(fromLine)); } }} /></div>
            <div><label htmlFor="rs-must-artist">Artist</label><input id="rs-must-artist" value={artist} maxLength={200} autoComplete="off" onChange={e => setArtist(e.target.value)} /></div>
            <button type="submit" className="rs-btn" disabled={song.trim().length < 2 || list.mustPlay.length >= MAX}>Add</button>
          </form>
          {list.mustPlay.length === 0 && <p className="rs-small">First dance, the boss's favorite, the song that fills the floor. You can paste a whole list, one song per line.</p>}
          <ul className="rs-list" aria-labelledby="rs-must">
            {list.mustPlay.map((m, i) => (
              <li key={`${m.title}|${m.artist}`} className={check?.must[i] ? 'rs-hit' : ''}>
                <span className="rs-mark" aria-hidden="true">{check?.must[i] && <Tick />}</span>
                <p><b>{m.title}</b>{m.artist && <span>{m.artist}</span>}</p>
                {check?.must[i] && <em>Played</em>}
                <button type="button" aria-label={`Remove ${m.title}`} onClick={() => commit({ ...list, mustPlay: list.mustPlay.filter((_, n) => n !== i) })}><Cross /></button>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 id="rs-dont">Do not play{list.doNotPlay.length > 0 && <span>{list.doNotPlay.length}</span>}</h3>
          <form className="rs-list-add rs-list-one" onSubmit={submitNo}>
            <div><label htmlFor="rs-dont-in">Song or artist</label><input id="rs-dont-in" value={no} maxLength={120} autoComplete="off" onChange={e => setNo(e.target.value)} onPaste={e => { const l = lines(e); if (l.length > 1) { e.preventDefault(); addNo(l); } }} /></div>
            <button type="submit" className="rs-btn rs-quiet" disabled={no.trim().length < 3 || list.doNotPlay.length >= MAX}>Add</button>
          </form>
          {list.doNotPlay.length === 0 && <p className="rs-small">You can add a genre too. {djName} will see it, but the receipt can only check songs and artists.</p>}
          <ul className="rs-list" aria-labelledby="rs-dont">
            {list.doNotPlay.map((d, i) => (
              <li key={d} className={check?.dnp.includes(d) ? 'rs-miss' : ''}>
                <span className="rs-mark" aria-hidden="true"><Ban /></span>
                <p><b>{d}</b></p>
                {check?.dnp.includes(d) && <em>Was played</em>}
                <button type="button" aria-label={`Remove ${d}`} onClick={() => commit({ ...list, doNotPlay: list.doNotPlay.filter((_, n) => n !== i) })}><Cross /></button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function MusicBooth({ plan, check }: { plan: Plan; check?: PlanCheck }) {
  const done = check?.must.filter(Boolean).length || 0, total = plan.mustPlay.length;
  // A song that just turned up gets one short flash
  const before = useRef<boolean[] | undefined>(undefined);
  const [fresh, setFresh] = useState<number[]>([]);
  useEffect(() => {
    const was = before.current, is = check?.must;
    before.current = is;
    if (!was || !is) return;
    const hit = is.flatMap((v, i) => v && !was[i] ? [i] : []);
    if (!hit.length) return;
    setFresh(hit);
    const id = window.setTimeout(() => setFresh([]), 4000);
    return () => window.clearTimeout(id);
  }, [check]);
  if (!total && !plan.doNotPlay.length) return null;
  return (
    <section className="rs-part" aria-labelledby="rs-lists">
      <div className="rs-part-head"><div><h2 id="rs-lists">The client's music</h2><p>{total > 0 && (check ? (done === total ? 'Every must-play is done.' : `${total - done} of ${total} must-plays still to go.`) : 'Songs get checked off here as Serato shows them.')}</p></div></div>
      <div className="rs-lists">
        {total > 0 && <div>
          <h3 id="rs-must">Must play<span>{check ? `${done} of ${total}` : total}</span></h3>
          <ul className="rs-list" aria-labelledby="rs-must">{plan.mustPlay.map((m, i) => (
            <li key={`${m.title}|${m.artist}`} className={`${check?.must[i] ? 'rs-hit' : ''}${fresh.includes(i) ? ' rs-flash' : ''}`}>
              <span className="rs-mark" aria-hidden="true">{check?.must[i] && <Tick />}</span><p><b>{m.title}</b>{m.artist && <span>{m.artist}</span>}</p>{check?.must[i] && <em>Played</em>}
            </li>))}</ul>
        </div>}
        {plan.doNotPlay.length > 0 && <div>
          <h3 id="rs-dont">Do not play<span>{plan.doNotPlay.length}</span></h3>
          <ul className="rs-list" aria-labelledby="rs-dont">{plan.doNotPlay.map(d => (
            <li key={d} className={check?.dnp.includes(d) ? 'rs-miss' : ''}><span className="rs-mark" aria-hidden="true"><Ban /></span><p><b>{d}</b></p>{check?.dnp.includes(d) && <em>Was played</em>}</li>))}</ul>
        </div>}
      </div>
    </section>
  );
}
