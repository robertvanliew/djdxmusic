import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Helmet } from 'react-helmet-async';
import { useParams, useSearchParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import NightLine from '../components/NightLine';
import RequestScene from '../components/RequestScene';
import { MusicBooth, MusicEditor, type Plan, type PlanCheck } from '../components/MusicLists';
import { duskFor, placeMoments, sayTime, seratoLink, skyAt, toMinutes } from '../lib/nightline';
import { decodeSetlist, parseSetlist, type FileTrack } from '../lib/setlistFile';
import '../show.css';
import '../runshow.css';

// /show/:id?t=<token>: one event, two views (see api/agent.ts namespace Show).
//   edit  -> planner/client edits the run of show from a phone, autosaved
//   booth -> DJ DX's read-only booth screen: refreshes every 5 s, highlights
//            what just changed, shows now playing, sends the Set Receipt.

interface Item { id: string; time: string; label: string; note: string }
interface Track { at: string; artist: string; title: string; raw: string }
interface Receipt { createdAt: number; tracks: Track[]; mustPlay: { song: { artist: string; title: string }; playedAt: string | null }[]; doNotPlayHits: { entry: string; track: Track }[] }
interface Show {
  id: string; role: 'edit' | 'booth'; title: string; date: string; clientName: string;
  items: Item[]; log: { at: number; text: string }[]; plan: Plan; check?: PlanCheck;
  seratoUrl: string; receipt: Receipt | null; updatedAt: number; boothUrl?: string;
  dj?: 'djdx' | 'other'; djName?: string;
  guestUrl?: string; guestTitle?: string; requestsOn?: boolean; guestEmailCount?: number; uploadedCount?: number;
  requests?: { id: string; at: number; song: string; name: string }[];
}
interface NowPlaying { status: 'none' | 'missing' | 'empty' | 'live' | 'finished' | 'past' | 'busy'; live: boolean; url: string; recent: Track[]; count: number; first: string; last: string; date?: string; check?: PlanCheck }
const djOf = (s: Show) => s.dj === 'other' ? (s.djName || 'Your DJ') : 'DJ DX';

const ago = (ms: number) => {
  const s = Math.max(0, Math.round((Date.now() - ms) / 1000));
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.round(s / 60)} min ago`;
  if (s < 86400) return `${Math.round(s / 3600)} h ago`;
  return new Date(ms).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};
const prettyDate = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
const newId = () => Math.random().toString(36).slice(2, 10);
const Icon = ({ d }: { d: string }) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
const UP = 'M18 15l-6-6-6 6', DOWN = 'M6 9l6 6 6-6', X = 'M18 6L6 18M6 6l12 12';

export default function ShowPage() {
  const { id = '' } = useParams();
  const [sp] = useSearchParams();
  const t = sp.get('t') || '';
  const reduce = useReducedMotion();
  const [show, setShow] = useState<Show | null>(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [changed, setChanged] = useState<Record<string, number>>({});
  const prevItems = useRef<Item[] | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const [np, setNp] = useState<NowPlaying | null>(null);
  const saveTimer = useRef<number | undefined>(undefined);

  const load = useCallback(async () => {
    try {
      const r = await fetch(`/api/show?id=${encodeURIComponent(id)}&t=${encodeURIComponent(t)}`, { cache: 'no-store' });
      if (!r.ok) { setError('This link is not valid or has expired.'); return; }
      const s: Show = await r.json();
      // Booth: mark items that changed since the last refresh
      if (prevItems.current && s.role === 'booth') {
        const before = new Map(prevItems.current.map(i => [i.id, i]));
        const marks: Record<string, number> = {};
        for (const i of s.items) { const o = before.get(i.id); if (!o || o.time !== i.time || o.label !== i.label || o.note !== i.note) marks[i.id] = Date.now(); }
        if (Object.keys(marks).length) setChanged(c => ({ ...c, ...marks }));
      }
      prevItems.current = s.items;
      setShow(s);
    } catch { setError('Could not load. Check your connection.'); }
  }, [id, t]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    if (show?.role !== 'booth') return;
    const iv = window.setInterval(load, 5000);
    return () => window.clearInterval(iv);
  }, [show?.role, load]);

  const listen = useCallback(() => fetch(`/api/show?id=${encodeURIComponent(id)}&t=${encodeURIComponent(t)}&now=1`, { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(d => { if (d) setNp(d); }).catch(() => {}), [id, t]);
  const loaded = !!show;
  useEffect(() => {
    if (!loaded) return;
    listen(); const iv = window.setInterval(listen, 20000);
    return () => window.clearInterval(iv);
  }, [loaded, listen]);

  // Edit: autosave shortly after the last keystroke
  const update = (items: Item[]) => {
    if (!show) return;
    setShow({ ...show, items });
    setSaving('saving');
    window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(async () => {
      try {
        const r = await fetch('/api/show', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'update', id, t, items }) });
        if (!r.ok) throw new Error();
        const s: Show = await r.json();
        setShow(cur => cur ? { ...cur, log: s.log, updatedAt: s.updatedAt } : s);
        setSaving('saved');
      } catch { setSaving('error'); }
    }, 700);
  };

  if (error) return <div className="sh-wrap"><p className="sh-empty">{error}</p></div>;
  if (!show) return <div className="sh-wrap"><p className="sh-empty" aria-live="polite">Loading the run of show…</p></div>;

  const pick = (mid: string) => {
    setActive(mid);
    const el = document.getElementById(`m-${mid}`);
    el?.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
    el?.querySelector<HTMLInputElement>('.rs-label')?.focus({ preventScroll: true });
  };
  const take = (s: Show) => { prevItems.current = s.items; setShow(s); };
  const guestPost = async (body: object) => {
    try {
      const r = await fetch('/api/show', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, t, ...body }) });
      const d = await r.json();
      if (!r.ok) return String(d.error || 'Something went wrong. Try again.');
      setShow(cur => cur ? { ...d, items: cur.items } : d);
      return '';
    } catch { return 'No connection. Check your internet and try again.'; }
  };
  const booth = show.role === 'booth';
  const song = np?.live ? np.recent[0] : undefined;

  const requests = show.guestUrl && <RequestScene key={show.id} role={show.role} url={show.guestUrl} title={show.guestTitle || 'Live set'} on={!!show.requestsOn} requests={show.requests || []}
    djdx={show.dj !== 'other'} djName={show.djName || ''} emails={show.guestEmailCount || 0} playing={song ? { title: song.title, artist: song.artist } : null} post={guestPost} />;

  return (
    <div className={`rs rs-${show.role}`}>
      <Helmet>
        <title>{`${show.title} | Run of Show`}</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <NightLine date={show.date} moments={show.items} active={active} onPick={pick}>
        <h1>{show.title}</h1>
        <p>{prettyDate(show.date)}{booth ? '. Booth screen' : ''}</p>
      </NightLine>

      <main className="rs-main">
        {booth
          ? <Booth show={show} np={np} changed={changed} reduce={!!reduce} id={id} t={t} onUpdate={take} listen={listen}>{requests}</Booth>
          : <Editor show={show} update={update} saving={saving} active={active} setActive={setActive} />}

        {!booth && <MusicEditor key={show.id} plan={show.plan} check={show.check ?? np?.check} djName={djOf(show)} post={guestPost} />}
        {!booth && requests}

        {show.receipt && <ReceiptView r={show.receipt} />}

        <details className="rs-log">
          <summary>Changes, last one {ago(show.updatedAt)}</summary>
          <ul>{[...show.log].reverse().slice(0, 15).map((l, i) => <li key={l.at + '-' + i}><time>{ago(l.at)}</time><span>{l.text}</span></li>)}</ul>
        </details>
        <p className="rs-foot">Free from <a href="/">DJ DX</a>. <a href="/live-run-of-show#create">Make one for your next event</a></p>
      </main>
    </div>
  );
}

const IDEAS = ['Cocktail hour', 'Grand entrance', 'First dance', 'Toasts', 'Awards', 'Cake cutting', 'Open dancing', 'Last song'];

function Editor({ show, update, saving, active, setActive }: { show: Show; update: (i: Item[]) => void; saving: string; active: string | null; setActive: (id: string) => void }) {
  const [copied, setCopied] = useState(false);
  const items = show.items;
  const set = (idx: number, k: keyof Item, v: string) => update(items.map((it, i) => i === idx ? { ...it, [k]: v } : it));
  // "730" becomes "7:30 PM" once you leave the field
  const tidy = (idx: number) => {
    const before = items.slice(0, idx).map(i => toMinutes(i.time)).filter((v): v is number => v !== null).pop();
    const m = toMinutes(items[idx].time, before);
    if (m !== null && sayTime(m) !== items[idx].time) set(idx, 'time', sayTime(m));
  };
  const move = (idx: number, d: -1 | 1) => {
    const j = idx + d; if (j < 0 || j >= items.length) return;
    const next = [...items]; [next[idx], next[j]] = [next[j], next[idx]]; update(next);
  };
  const add = (label = '') => {
    const it = { id: newId(), time: '', label, note: '' };
    // A last song stays last
    const end = label && label !== 'Last song' && /last song/i.test(items[items.length - 1]?.label || '') ? items.length - 1 : items.length;
    update([...items.slice(0, end), it, ...items.slice(end)]);
    setActive(it.id);
    window.setTimeout(() => document.querySelector<HTMLInputElement>(`#m-${it.id} ${label ? '.rs-time' : '.rs-label'}`)?.focus(), 60);
  };
  const { at, x, from, to } = placeMoments(items.map(i => i.time)), dusk = duskFor(show.date, from);
  const ideas = IDEAS.filter(i => !items.some(it => it.label.toLowerCase() === i.toLowerCase()));
  return (
    <>
      <section className="rs-part" aria-labelledby="rs-night">
        <div className="rs-part-head">
          <div><h2 id="rs-night">Plan the night</h2><p>Add a time and its light takes its place in the sky.</p></div>
          <p className="rs-saved" aria-live="polite">{saving === 'saving' ? 'Saving' : saving === 'saved' ? `Saved. ${djOf(show)} sees it now` : saving === 'error' ? 'Not saved. Check your connection' : 'Saves as you type'}</p>
        </div>
        <ol className="rs-items">
          {items.map((it, idx) => (
            <li key={it.id} id={`m-${it.id}`} className={`rs-item${active === it.id ? ' rs-on' : ''}`} style={{ '--sky': skyAt(from + x[idx] * (to - from), dusk) } as CSSProperties} onFocus={() => setActive(it.id)}>
              <span className={`rs-dot${at[idx] === null ? ' rs-untimed' : ''}`} aria-hidden="true" />
              <input className="rs-time" aria-label="Time" placeholder="Time" value={it.time} onChange={e => set(idx, 'time', e.target.value)} onBlur={() => tidy(idx)} maxLength={20} />
              <input className="rs-label" aria-label="Moment" placeholder="What happens?" value={it.label} onChange={e => set(idx, 'label', e.target.value)} maxLength={120} />
              <input className="rs-sub" aria-label="Note for the DJ" placeholder="Note for the DJ: song, who speaks, mic" value={it.note} onChange={e => set(idx, 'note', e.target.value)} maxLength={300} />
              <div className="rs-tools">
                <button type="button" onClick={() => move(idx, -1)} aria-label={`Move ${it.label || 'item'} earlier`} disabled={idx === 0}><Icon d={UP} /></button>
                <button type="button" onClick={() => move(idx, 1)} aria-label={`Move ${it.label || 'item'} later`} disabled={idx === items.length - 1}><Icon d={DOWN} /></button>
                <button type="button" onClick={() => update(items.filter((_, i) => i !== idx))} aria-label={`Remove ${it.label || 'item'}`}><Icon d={X} /></button>
              </div>
            </li>
          ))}
        </ol>
        {items.length < 40 && (
          <div className="rs-add">
            <button type="button" className="rs-btn" onClick={() => add()}>Add a moment</button>
            {ideas.map(i => <button key={i} type="button" className="rs-idea" onClick={() => add(i)}>{i}</button>)}
          </div>
        )}
      </section>
      {show.boothUrl && (
        <section className="rs-part rs-handoff" aria-labelledby="rs-booth">
          <div><h2 id="rs-booth">{show.dj === 'other' ? 'Hand it to your DJ' : 'The booth screen'}</h2>
            <p>{show.dj === 'other' ? `${show.djName || 'Your DJ'} opens it on a laptop or phone. Every change you make shows up within seconds.` : 'DJ DX already has this link. It follows every change you make, and other vendors can use it too.'} {show.dj === 'other' ? 'Are you the DJ? Open it here to connect your music.' : ''}</p></div>
          <div className="rs-row">
            <a className="rs-btn" href={show.boothUrl}>Open the booth screen</a>
            <button type="button" className="rs-btn rs-quiet" onClick={async () => { try { await navigator.clipboard.writeText(show.boothUrl!); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* clipboard blocked */ } }}>{copied ? 'Copied' : 'Copy the link'}</button>
          </div>
        </section>
      )}
    </>
  );
}

function Booth({ show, np, changed, reduce, id, t, onUpdate, listen, children }: { children: ReactNode; show: Show; np: NowPlaying | null; changed: Record<string, number>; reduce: boolean; id: string; t: string; onUpdate: (s: Show) => void; listen: () => Promise<void> }) {
  const [text, setText] = useState('');
  const [edit, setEdit] = useState(false);
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState('');
  const [sendErr, setSendErr] = useState('');
  const [linkMsg, setLinkMsg] = useState('');
  const [found, setFound] = useState<FileTrack[] | null>(null);
  const [fileMsg, setFileMsg] = useState('');
  const post = async (body: object, label: string): Promise<string> => {
    setBusy(label); setMsg(''); setSendErr('');
    let err = '';
    try {
      const r = await fetch('/api/show', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, t, ...body }) });
      const d = await r.json();
      if (!r.ok) err = d.error || 'Something went wrong. Try again.'; else onUpdate(d);
    } catch { err = 'No connection. Check your internet and try again.'; }
    setBusy('');
    return err;
  };
  const connect = async (value: string) => {
    const url = seratoLink(value);
    if (!url) { setLinkMsg('Type your Serato username, or paste a serato.com playlist link.'); return; }
    setLinkMsg(await post({ action: 'serato', url }, 'serato'));
    await listen(); setEdit(false); setText('');
  };
  const addFile = async (file?: File) => {
    if (!file) return;
    setFileMsg(''); setFound(null);
    const tracks = file.size > 3_000_000 ? [] : parseSetlist(decodeSetlist(await file.arrayBuffer()));
    if (!tracks.length) { setFileMsg('No songs found in that file. Export the set as .txt, .csv or .m3u and try again.'); return; }
    setFound(tracks);
    setFileMsg(await post({ action: 'tracks', tracks }, 'tracks'));
  };
  const sendReceipt = async () => {
    const what = show.uploadedCount ? `${show.uploadedCount} songs from your file` : `${np?.count || 0} songs, from "${np?.first}" to "${np?.last}"${np?.date ? `\nPlayed ${np.date}` : ''}`;
    if (!window.confirm(`Send the Set Receipt to the client now?\n\n${what}`)) return;
    const err = await post({ action: 'receipt' }, 'receipt');
    setSendErr(err); setMsg(err ? '' : 'Set Receipt sent to the client.');
    if (err) await listen();
  };
  // Re-read on every poll render on purpose: "changed recently" is relative to now.
  // eslint-disable-next-line react-hooks/purity
  const recent = Date.now() - 10 * 60 * 1000;
  const st = np?.status || 'none', who = /playlists\/([^/]+)/.exec(show.seratoUrl)?.[1] || 'your profile';
  const asking = edit || (np !== null && (st === 'none' || st === 'missing'));
  const ready = !!show.uploadedCount || st === 'finished';
  const song = np?.live ? np.recent[0] : null;
  // The DJ picked one finished playlist instead of following the live one
  // Sets run past midnight, so a day either side still counts as this event
  const sameNight = !!np?.date && Math.abs(Date.parse(np.date) - Date.parse(`${show.date}T00:00:00`)) < 1.5 * 864e5;
  const picked = !!show.seratoUrl && !show.seratoUrl.endsWith('/live');
  return (
    <>
      <div className="rs-duo">
      <section className="rs-part rs-music" aria-labelledby="rs-music">
        {song ? (
          <>
            <h2 id="rs-music" className="rs-playing">Playing now<span>Started {song.at}</span></h2>
            <motion.div key={song.raw} initial={reduce ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}>
              <p className="rs-song">{song.title}</p><p className="rs-artist">{song.artist}</p>
            </motion.div>
            {np!.recent.length > 1 && <ul className="rs-before">{np!.recent.slice(1, 4).map((tr, i) => <li key={tr.raw + i}><span>{tr.raw}</span><time>{tr.at}</time></li>)}</ul>}
          </>
        ) : (
          <>
            <h2 id="rs-music">{np === null ? 'Checking Serato' : st === 'finished' ? 'Your set is ready' : st === 'past' ? (sameNight ? 'Is this your set?' : 'You are not live yet') : st === 'busy' ? 'Waiting for Serato' : st === 'empty' ? 'Listening for your first song' : 'Connect your music'}</h2>
            <p>{np === null ? 'One moment.'
              : st === 'finished' ? <>{np.count} songs{np.date && `, played ${np.date}`}. First: {np.first}. Last: {np.last}.</>
              : st === 'busy' ? 'Serato is not answering right now. We keep trying, and your songs show up here by themselves.'
              : st === 'past' && sameNight ? <>Nothing is live on <b>{who}</b> right now, but there is a finished set from this event's date. If it is yours, use it. If you have not played yet, start your set in Serato.</>
              : st === 'past' ? <>Nothing is playing live on <b>{who}</b> right now. Start your set in Serato and the songs show up here by themselves.</>
              : st === 'empty' ? <>We found <b>{who}</b>, but Serato shows no public playlist there yet. Start a Live Playlist, set it to Public, and songs show up here a few minutes later.</>
              : st === 'missing' ? <>We could not open <b>{who}</b> on Serato. Check the spelling, and make sure the playlist is public.</>
              : 'Guests see what is playing, and the client gets proof of every song.'}</p>
            {(st === 'none' || st === 'missing' || st === 'empty' || (st === 'past' && !sameNight)) && np !== null && (
              <ol className="rs-how">
                <li><b>In Serato DJ Pro</b><span>Open the History panel and click Start Live Playlist. If a Serato window opens, click Start live playlist there too and skip the Twitch box.</span></li>
                <li><b>On serato.com</b><span>Open the live playlist, click Edit Details and set it to Public.</span></li>
                <li><b>Here</b><span>{st === 'empty' || st === 'past' ? 'Nothing to do. We keep checking, and songs can take a few minutes.' : 'Type your Serato username. We take it from there.'}</span></li>
              </ol>
            )}
            {np !== null && st !== 'finished' && <p><a href="/live-run-of-show#djs" target="_blank" rel="noopener noreferrer">See the full setup guide for DJs</a></p>}
            {np !== null && st === 'past' && (
              <div className="rs-older">
                <h3>{sameNight ? 'Finished set' : 'Older set'}{np.date && `, played ${np.date}`}</h3>
                <p>{np.count} songs. First: {np.first}. Last: {np.last}.</p>
                <button type="button" className="rs-btn rs-quiet" disabled={!!busy} onClick={() => connect(np.url)}>{busy === 'serato' ? 'Loading the set' : sameNight ? 'Use this set' : 'Use this older set'}</button>
              </div>
            )}
            {np !== null && st === 'finished' && picked && <button type="button" className="rs-text" disabled={!!busy} onClick={() => connect(who)}>Follow my live set instead</button>}
          </>
        )}
        {asking ? (
          <form className="rs-connect" onSubmit={e => { e.preventDefault(); connect(text); }}>
            <label htmlFor="rs-serato">Serato username or playlist link</label>
            <div><input id="rs-serato" value={text} autoCapitalize="none" autoCorrect="off" spellCheck={false} autoComplete="off" onChange={e => setText(e.target.value)} onPaste={e => { const v = e.clipboardData.getData('text'); if (/serato\.com/i.test(v)) { e.preventDefault(); setText(v.trim()); connect(v); } }} />
              <button type="submit" className="rs-btn" disabled={!!busy || !text.trim()}>{busy === 'serato' ? 'Connecting' : 'Connect'}</button></div>
          </form>
        ) : np !== null && <button type="button" className="rs-text" onClick={() => setEdit(true)}>Change the Serato account</button>}
        {linkMsg && <p className="rs-error" role="alert">{linkMsg}</p>}
      </section>

      <section className="rs-part" aria-labelledby="rs-night">
        <div className="rs-part-head"><h2 id="rs-night">The night</h2><p className="rs-saved">Last change {ago(show.updatedAt)}</p></div>
        <BoothList items={show.items} date={show.date} changed={changed} recent={recent} reduce={reduce} />
      </section>

      </div>

      <MusicBooth plan={show.plan} check={show.check ?? np?.check} />

      {children}

      <section className="rs-part" aria-labelledby="rs-receipt">
        <h2 id="rs-receipt">Set Receipt</h2>
        <p>{np?.live && !show.uploadedCount ? 'Your set is still running. After the last song, stop the Live Playlist in Serato and this button wakes up.' : st === 'past' && !show.uploadedCount ? 'This button wakes up after your live set ends, or when you pick the finished set above.' : 'After the last song, send the client every track you played, in order.'}{show.plan.mustPlay.length + show.plan.doNotPlay.length > 0 && ` It is checked against ${show.plan.mustPlay.length} must-plays and ${show.plan.doNotPlay.length} do-not-plays.`}</p>
        <div className="rs-row">
          <button type="button" className="rs-btn" disabled={!!busy || !ready} onClick={sendReceipt}>{busy === 'receipt' ? 'Building the receipt' : show.receipt ? 'Send it again' : 'Send the Set Receipt'}</button>
          <label className="rs-btn rs-quiet rs-file">{show.uploadedCount ? 'Change the file' : 'Use a set list file'}
            <input type="file" accept=".txt,.csv,.m3u,.m3u8,text/plain,text/csv" disabled={!!busy} onChange={e => { addFile(e.target.files?.[0]); e.target.value = ''; }} /></label>
        </div>
        {show.uploadedCount
          ? <p role="status"><b>{show.uploadedCount} songs ready.</b>{found && found.length > 1 && <> First: {found[0].raw}. Last: {found[found.length - 1].raw}.</>} <button type="button" className="rs-text" disabled={!!busy} onClick={async () => { setFound(null); setFileMsg(await post({ action: 'tracks', tracks: [] }, 'tracks')); }}>Remove the file</button></p>
          : <p className="rs-small">No internet at the venue, or not on Serato? Export the set from your DJ software as .txt, .csv or .m3u and add it here.</p>}
        {fileMsg && <p className="rs-error" role="alert">{fileMsg}</p>}
        {sendErr && <p className="rs-error" role="alert">{sendErr}</p>}
        {msg && <p className="rs-ok" role="status">{msg}</p>}
      </section>
    </>
  );
}

function BoothList({ items, date, changed, recent, reduce }: { items: Item[]; date: string; changed: Record<string, number>; recent: number; reduce: boolean }) {
  const { at, x, from, to } = placeMoments(items.map(i => i.time)), dusk = duskFor(date, from);
  return (
    <ol className="rs-items">
      {items.map((it, i) => {
        const fresh = (changed[it.id] || 0) > recent;
        return (
          <motion.li key={it.id} id={`m-${it.id}`} layout={!reduce} className={`rs-item${fresh ? ' rs-fresh' : ''}`} style={{ '--sky': skyAt(from + x[i] * (to - from), dusk) } as CSSProperties}>
            <span className={`rs-dot${at[i] === null ? ' rs-untimed' : ''}`} aria-hidden="true" />
            <span className="rs-time">{it.time || 'Any time'}</span>
            <strong className="rs-label">{it.label}</strong>
            {it.note && <span className="rs-sub">{it.note}</span>}
            {fresh && <span className="rs-new">Changed {ago(changed[it.id])}</span>}
          </motion.li>
        );
      })}
    </ol>
  );
}

function ReceiptView({ r }: { r: Receipt }) {
  const hit = r.mustPlay.filter(m => m.playedAt).length;
  return (
    <section className="rs-paper" aria-labelledby="rs-paper">
      <h2 id="rs-paper">Set Receipt</h2>
      <p className="rs-paper-sum">{r.tracks.length} songs played{r.mustPlay.length > 0 && `. ${hit} of ${r.mustPlay.length} must-plays played`}{r.doNotPlayHits.length > 0 && `. ${r.doNotPlayHits.length} do-not-play ${r.doNotPlayHits.length === 1 ? 'song' : 'songs'} played`}.</p>
      {r.mustPlay.length > 0 && <ul>{r.mustPlay.map((m, i) => <li key={i}><span>{m.song.title}{m.song.artist ? `, ${m.song.artist}` : ''}</span><time>{!m.playedAt ? 'Not played' : m.playedAt.startsWith('#') ? `Song ${m.playedAt.slice(1)}` : m.playedAt === 'yes' ? 'Played' : m.playedAt}</time></li>)}</ul>}
      <details><summary>Every song, in order</summary><ol>{r.tracks.map((tr, i) => <li key={i}><span>{tr.raw}</span><time>{tr.at}</time></li>)}</ol></details>
    </section>
  );
}
