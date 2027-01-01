import { useEffect, useRef, useState, type ReactNode } from 'react';
import '../djguide.css';

// Setup directions for the DJ, grouped by when each step happens. Ticks are
// kept on this device so a DJ can start at home and finish at the venue. Beside
// the steps, a screen shows what each one looks like (samples, not screenshots of
// Serato); the pads under it light up like performance pads as steps get done.

type Kind = 'serato' | 'other';
interface Step { id: string; h: string; p: string }
const LINK: Step = { id: 'link', h: 'Open your booth link', p: 'The planner sends it to you. Running the event yourself? Create a run of show above and the booth link comes in the same email.' };
const CARD: Step = { id: 'card', h: 'Put out the request card', p: 'On the booth screen, turn requests on and print the QR card. Requests arrive on that same web page, not inside your DJ software, so keep it open on your phone or next to your decks. You decide what gets played.' };
const GUIDE: Record<Kind, [string, Step[]][]> = {
  serato: [
    ['Before the gig', [
      LINK,
      { id: 'name', h: 'Check your name on Serato', p: 'Sign in at serato.com and open Account. Your display name shows on public playlists and cannot be changed once set, so use your DJ name.' },
    ]],
    ['At the venue', [
      { id: 'start', h: 'Start a Live Playlist', p: 'Get your laptop online, by phone hotspot if you have to. In Serato DJ Pro, open History and click Start Live Playlist. If a Serato window opens, click Start live playlist there too. Leave the Twitch box empty.' },
      { id: 'public', h: 'Play a song, then make it public', p: 'Playlists start out private. Open yours on serato.com, click Edit Details and choose Public.' },
      { id: 'connect', h: 'Connect it to the booth screen', p: 'Type your Serato username and click Connect. Songs can take a few minutes to appear.' },
      CARD,
    ]],
    ['After the last song', [
      { id: 'stop', h: 'Stop the Live Playlist in Serato', p: 'The Set Receipt stays locked while your set is still running.' },
      { id: 'send', h: 'Send the Set Receipt', p: 'Check the first and last song, then send. The client gets every song you played, in order.' },
    ]],
  ],
  other: [
    ['Before the gig', [
      LINK,
      { id: 'history', h: 'Find your history export', p: 'Make sure you can save a night from your DJ software as a .txt, .csv or .m3u file. That file becomes the Set Receipt.' },
    ]],
    ['At the venue', [
      { id: 'screen', h: 'Keep the booth screen open', p: 'Timeline changes show up within seconds, on your phone or your laptop. The live song display works with Serato only.' },
      CARD,
    ]],
    ['After the last song', [
      { id: 'export', h: 'Export your set', p: 'Save the night from your history as .txt, .csv or .m3u.' },
      { id: 'send', h: 'Add the file and send the receipt', p: 'On the booth screen, click Use a set list file. Check the first and last song, then send.' },
    ]],
  ],
};
const KEY = 'dj-guide';

// ── What each step looks like ────────────────────────────────────────────────
// Scans to https://djdxmusic.com/live-run-of-show
const QR = 'M0 0h7v1h-7zM8 0h1v1h-1zM10 0h1v1h-1zM12 0h2v1h-2zM16 0h5v1h-5zM22 0h7v1h-7zM0 1h1v1h-1zM6 1h1v1h-1zM9 1h5v1h-5zM17 1h2v1h-2zM22 1h1v1h-1zM28 1h1v1h-1zM0 2h1v1h-1zM2 2h3v1h-3zM6 2h1v1h-1zM8 2h3v1h-3zM13 2h2v1h-2zM16 2h1v1h-1zM20 2h1v1h-1zM22 2h1v1h-1zM24 2h3v1h-3zM28 2h1v1h-1zM0 3h1v1h-1zM2 3h3v1h-3zM6 3h1v1h-1zM8 3h3v1h-3zM12 3h3v1h-3zM17 3h1v1h-1zM19 3h1v1h-1zM22 3h1v1h-1zM24 3h3v1h-3zM28 3h1v1h-1zM0 4h1v1h-1zM2 4h3v1h-3zM6 4h1v1h-1zM8 4h1v1h-1zM11 4h2v1h-2zM15 4h2v1h-2zM19 4h2v1h-2zM22 4h1v1h-1zM24 4h3v1h-3zM28 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM10 5h2v1h-2zM14 5h1v1h-1zM19 5h2v1h-2zM22 5h1v1h-1zM28 5h1v1h-1zM0 6h7v1h-7zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM20 6h1v1h-1zM22 6h7v1h-7zM10 7h1v1h-1zM12 7h1v1h-1zM15 7h1v1h-1zM17 7h2v1h-2zM0 8h4v1h-4zM6 8h1v1h-1zM8 8h1v1h-1zM10 8h4v1h-4zM17 8h2v1h-2zM21 8h1v1h-1zM24 8h3v1h-3zM28 8h1v1h-1zM7 9h1v1h-1zM10 9h1v1h-1zM12 9h2v1h-2zM16 9h1v1h-1zM19 9h6v1h-6zM28 9h1v1h-1zM1 10h1v1h-1zM4 10h1v1h-1zM6 10h1v1h-1zM9 10h5v1h-5zM16 10h1v1h-1zM18 10h1v1h-1zM21 10h3v1h-3zM26 10h2v1h-2zM0 11h1v1h-1zM2 11h1v1h-1zM4 11h2v1h-2zM7 11h1v1h-1zM9 11h2v1h-2zM20 11h3v1h-3zM24 11h1v1h-1zM28 11h1v1h-1zM1 12h1v1h-1zM3 12h2v1h-2zM6 12h1v1h-1zM8 12h3v1h-3zM12 12h1v1h-1zM14 12h1v1h-1zM17 12h1v1h-1zM19 12h1v1h-1zM23 12h1v1h-1zM25 12h2v1h-2zM1 13h3v1h-3zM9 13h1v1h-1zM11 13h2v1h-2zM14 13h2v1h-2zM17 13h1v1h-1zM19 13h1v1h-1zM21 13h2v1h-2zM26 13h3v1h-3zM0 14h1v1h-1zM5 14h3v1h-3zM10 14h2v1h-2zM13 14h1v1h-1zM16 14h1v1h-1zM18 14h5v1h-5zM26 14h3v1h-3zM0 15h3v1h-3zM4 15h2v1h-2zM8 15h1v1h-1zM10 15h2v1h-2zM14 15h1v1h-1zM16 15h1v1h-1zM19 15h1v1h-1zM23 15h2v1h-2zM27 15h1v1h-1zM0 16h1v1h-1zM3 16h1v1h-1zM5 16h2v1h-2zM9 16h1v1h-1zM12 16h1v1h-1zM14 16h1v1h-1zM20 16h2v1h-2zM23 16h3v1h-3zM27 16h1v1h-1zM3 17h2v1h-2zM7 17h3v1h-3zM14 17h2v1h-2zM17 17h1v1h-1zM20 17h2v1h-2zM23 17h1v1h-1zM25 17h3v1h-3zM0 18h1v1h-1zM5 18h2v1h-2zM10 18h1v1h-1zM13 18h4v1h-4zM21 18h1v1h-1zM26 18h1v1h-1zM3 19h2v1h-2zM8 19h4v1h-4zM13 19h7v1h-7zM21 19h4v1h-4zM26 19h1v1h-1zM1 20h1v1h-1zM4 20h3v1h-3zM8 20h1v1h-1zM13 20h6v1h-6zM20 20h7v1h-7zM8 21h1v1h-1zM10 21h1v1h-1zM16 21h1v1h-1zM20 21h1v1h-1zM24 21h5v1h-5zM0 22h7v1h-7zM9 22h2v1h-2zM14 22h1v1h-1zM16 22h1v1h-1zM19 22h2v1h-2zM22 22h1v1h-1zM24 22h2v1h-2zM27 22h1v1h-1zM0 23h1v1h-1zM6 23h1v1h-1zM9 23h1v1h-1zM11 23h4v1h-4zM19 23h2v1h-2zM24 23h2v1h-2zM0 24h1v1h-1zM2 24h3v1h-3zM6 24h1v1h-1zM9 24h1v1h-1zM11 24h1v1h-1zM17 24h1v1h-1zM20 24h5v1h-5zM26 24h1v1h-1zM0 25h1v1h-1zM2 25h3v1h-3zM6 25h1v1h-1zM8 25h4v1h-4zM13 25h1v1h-1zM15 25h1v1h-1zM17 25h3v1h-3zM21 25h1v1h-1zM23 25h3v1h-3zM28 25h1v1h-1zM0 26h1v1h-1zM2 26h3v1h-3zM6 26h1v1h-1zM8 26h1v1h-1zM10 26h1v1h-1zM12 26h1v1h-1zM14 26h1v1h-1zM16 26h1v1h-1zM18 26h2v1h-2zM23 26h1v1h-1zM26 26h1v1h-1zM28 26h1v1h-1zM0 27h1v1h-1zM6 27h1v1h-1zM8 27h1v1h-1zM10 27h1v1h-1zM12 27h2v1h-2zM16 27h1v1h-1zM20 27h3v1h-3zM24 27h2v1h-2zM27 27h1v1h-1zM0 28h7v1h-7zM8 28h1v1h-1zM11 28h1v1h-1zM15 28h1v1h-1zM18 28h4v1h-4zM27 28h1v1h-1z';
const Hand = () => <svg className="gd-hand" width="26" height="30" viewBox="0 0 26 30" aria-hidden="true"><path d="M3 2l19 14.5-8.6 1.1 5 9.200-4 2.100-4.900-9.300L3 26z" fill="#fffaf0" stroke="#0a0805" strokeWidth="1.8" strokeLinejoin="round" /></svg>;
/** The button the step is about: the pointer lands on it once. */
const Press = ({ children, ghost }: { children: ReactNode; ghost?: boolean }) => <span className={`gd-press${ghost ? ' gd-ghost' : ''}`}>{children}<Hand /></span>;
const Win = ({ bar, children }: { bar: string; children: ReactNode }) => <div className="gd-win"><p className="gd-bar"><i /><i /><i /><span>{bar}</span></p><div className="gd-body">{children}</div></div>;
const Tracks = ({ live }: { live?: boolean }) => <ul className="gd-tracks">{[['September', 'Earth, Wind & Fire'], ['At Last', 'Etta James'], ['Golden', 'Jill Scott']].map(([t, a], i) => <li key={t} className={live && !i ? 'is-on' : ''}><b>{t}</b><span>{a}</span></li>)}</ul>;
const Receipt = ({ button }: { button: string }) => <div className="gd-paper"><p><b>SET RECEIPT</b><span>Sample</span></p><ol><li>Lovely Day</li><li>September <em>MUST-PLAY</em></li><li>Last Dance <em>MUST-PLAY</em></li></ol><Press>{button}</Press></div>;
const Files = () => <p className="gd-files"><span>.txt</span><span>.csv</span><span>.m3u</span></p>;
const SCENES: Record<string, () => ReactNode> = {
  link: () => <Win bar="Inbox"><p className="gd-big">Your booth link is ready</p><p>Company Holiday Party</p><Press>Open the booth screen</Press></Win>,
  name: () => <Win bar="serato.com"><p className="gd-big">Account</p><p className="gd-label">Display name</p><p className="gd-field"><b>Your DJ name</b><i className="gd-caret" /></p></Win>,
  start: () => <Win bar="History"><Press>Start Live Playlist</Press><Tracks /></Win>,
  public: () => <Win bar="serato.com"><p className="gd-big">Edit Details</p><p className="gd-opt"><i />Private</p><p className="gd-opt is-on"><i />Public<Hand /></p></Win>,
  connect: () => <Win bar="Booth screen"><p className="gd-label">Serato username</p><div className="gd-row"><p className="gd-field"><b>yourname</b></p><Press>Connect</Press></div><p className="gd-label gd-gap">Playing now</p><p className="gd-song">September</p><p className="gd-by">Earth, Wind & Fire</p></Win>,
  card: () => <div className="gd-duo"><div className="gd-card"><p>Request a song</p><svg viewBox="-2 -2 33 33" shapeRendering="crispEdges"><path d="M-2-2h33v33h-33z" fill="#fff" /><path d={QR} fill="#0a0805" /></svg></div><div className="gd-asks"><p className="gd-toggle"><i />Requests on</p><p><b>Uptown Funk</b><span>Just now</span></p><p><b>Gypsy Woman</b><span>2 min ago</span></p></div></div>,
  stop: () => <Win bar="History"><Press ghost>Stop Live Playlist</Press><Tracks live /></Win>,
  send: () => <Receipt button="Send the receipt" />,
  history: () => <Win bar="History"><p className="gd-big">Save this night as</p><Files /></Win>,
  screen: () => <Win bar="Booth screen"><ul className="gd-times"><li><b>6:30 PM</b>Doors open</li><li className="is-on"><b>7:45 PM</b>CEO welcome<em>Moved</em></li><li><b>8:15 PM</b>Dinner</li></ul></Win>,
  export: () => <Win bar="History"><p className="gd-big">Tonight's set</p><Files /><Press>Save</Press></Win>,
  file: () => <Receipt button="Use a set list file" />,
};
const sceneOf = (kind: Kind, id: string) => SCENES[kind === 'other' && id === 'send' ? 'file' : id]();

export default function DjGuide() {
  const [kind, setKind] = useState<Kind>('serato');
  const [done, setDone] = useState<string[]>([]);
  const [now, setNow] = useState(0);
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // Read after the first paint so the prerendered page hydrates unticked
    // eslint-disable-next-line react-hooks/set-state-in-effect
    try { const d = JSON.parse(localStorage.getItem(KEY) || '[]'); if (Array.isArray(d)) setDone(d.filter(x => typeof x === 'string')); } catch { /* private mode */ }
  }, []);
  // The screen follows whichever step is in the middle of the window
  useEffect(() => {
    const io = new IntersectionObserver(es => { const e = es.filter(x => x.isIntersecting).pop(); if (e) setNow(Number((e.target as HTMLElement).dataset.i)); }, { rootMargin: '-49% 0px -50% 0px' });
    list.current?.querySelectorAll('li[data-i]').forEach(li => io.observe(li));
    return () => io.disconnect();
  }, [kind]);
  const save = (next: string[]) => { setDone(next); try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* private mode */ } };
  const steps = GUIDE[kind].flatMap(([, list], phase) => list.map(s => ({ ...s, phase, key: `${kind}-${s.id}` })));
  const ids = steps.map(s => s.key);
  const count = ids.filter(i => done.includes(i)).length;
  const at = Math.min(now, steps.length - 1);
  const tick = (i: number) => {
    const key = ids[i], on = done.includes(key), next = on ? done.filter(x => x !== key) : [...done, key];
    save(next);
    const todo = ids.findIndex(k => !next.includes(k));
    setNow(on || todo < 0 ? i : todo);                 // done: show the next step
  };
  const jump = (i: number) => { setNow(i); list.current?.querySelector(`li[data-i="${i}"]`)?.scrollIntoView({ block: 'center', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
  return (
    <section className="ls-sec gd" id="djs">
      <div className="ls-inner">
        <h2 className="ls-h2">For DJs: how to hook it up</h2>
        <p className="ls-p ls-dj-lead">Nothing to install and no account with us. Tick each step as you go, and your place is saved on this device.</p>
        <fieldset className="ls-dj-pick">
          <legend>What do you play on?</legend>
          {([['serato', 'Serato DJ Pro'], ['other', 'rekordbox, VirtualDJ or other']] as const).map(([k, label]) => (
            <label key={k}><input type="radio" name="dj-software" checked={kind === k} onChange={() => { setKind(k); setNow(0); }} /><span>{label}</span></label>
          ))}
        </fieldset>
        <div className="gd-grid">
          <div className="gd-list" ref={list}>
            {GUIDE[kind].map(([when], phase) => (
              <div className={`gd-when gd-p${phase}`} key={when}>
                <h3>{when}</h3>
                <ul>
                  {steps.map((s, i) => s.phase === phase && (
                    <li key={s.key} data-i={i} className={i === at ? 'is-now' : ''}>
                      <div className="gd-stage gd-inline" aria-hidden="true">{sceneOf(kind, s.id)}</div>
                      <label><input type="checkbox" checked={done.includes(s.key)} onChange={() => tick(i)} /><strong>{s.h}</strong><span>{s.p}</span></label>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="gd-side">
            <div className="gd-sticky">
              <div className={`gd-stage gd-main gd-p${steps[at].phase}`} aria-hidden="true"><div className="gd-scene" key={ids[at]}>{sceneOf(kind, steps[at].id)}</div></div>
              <div className="gd-pads" role="group" aria-label="Steps">{steps.map((s, i) => (
                <button key={s.key} type="button" className={`gd-p${s.phase}${done.includes(s.key) ? ' is-done' : ''}${i === at ? ' is-now' : ''}`} aria-label={`${s.h}${done.includes(s.key) ? ', done' : ''}`} aria-current={i === at ? 'step' : undefined} onClick={() => jump(i)} />))}</div>
              <p className="gd-count"><span role="status">{count === ids.length ? 'All done. Have a great set.' : `${count} of ${ids.length} done`}</span>
                {count > 0 && <button type="button" onClick={() => { save(done.filter(x => !ids.includes(x))); setNow(0); }}>Clear for the next gig</button>}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
