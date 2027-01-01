import { useEffect, useState } from 'react';

// Setup directions for the DJ, grouped by when each step happens. Ticks are
// kept on this device so a DJ can start at home and finish at the venue.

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

export default function DjGuide() {
  const [kind, setKind] = useState<Kind>('serato');
  const [done, setDone] = useState<string[]>([]);
  useEffect(() => {
    // Read after the first paint so the prerendered page hydrates unticked
    // eslint-disable-next-line react-hooks/set-state-in-effect
    try { const d = JSON.parse(localStorage.getItem(KEY) || '[]'); if (Array.isArray(d)) setDone(d.filter(x => typeof x === 'string')); } catch { /* private mode */ }
  }, []);
  const save = (next: string[]) => { setDone(next); try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* private mode */ } };
  const ids = GUIDE[kind].flatMap(([, steps]) => steps.map(s => `${kind}-${s.id}`));
  const count = ids.filter(i => done.includes(i)).length;
  return (
    <section className="ls-sec" id="djs">
      <div className="ls-inner">
        <h2 className="ls-h2">For DJs: how to hook it up</h2>
        <p className="ls-p ls-dj-lead">Nothing to install and no account with us. Tick each step as you go, and your place is saved on this device.</p>
        <fieldset className="ls-dj-pick">
          <legend>What do you play on?</legend>
          {([['serato', 'Serato DJ Pro'], ['other', 'rekordbox, VirtualDJ or other']] as const).map(([k, label]) => (
            <label key={k}><input type="radio" name="dj-software" checked={kind === k} onChange={() => setKind(k)} /><span>{label}</span></label>
          ))}
        </fieldset>
        {GUIDE[kind].map(([when, steps]) => (
          <div className="ls-dj-when" key={when}>
            <h3>{when}</h3>
            <ul>
              {steps.map(s => {
                const i = `${kind}-${s.id}`, on = done.includes(i);
                return (
                  <li key={i}>
                    <label><input type="checkbox" checked={on} onChange={() => save(on ? done.filter(x => x !== i) : [...done, i])} /><strong>{s.h}</strong><span>{s.p}</span></label>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        <p className="ls-dj-count"><span role="status">{count === ids.length ? 'All done. Have a great set.' : `${count} of ${ids.length} done`}</span>
          {count > 0 && <button type="button" onClick={() => save(done.filter(x => !ids.includes(x)))}>Clear for the next gig</button>}</p>
      </div>
    </section>
  );
}
