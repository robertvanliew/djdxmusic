import { useEffect, useRef, useState, type FormEvent } from 'react';
import { SAMPLE_QR, SAMPLE_QR_SIZE } from '../data/sampleQr';
import { trackEvent } from '../lib/analytics';

// First screen of /song-request-qr-code: the printed card standing on the bar,
// the phone that scans it, and the booth a request lands on. The name typed on
// the page appears on the card and the phone. The QR code is real and opens
// this page; songs and requests here are a sample and never leave the screen.

const SONGS = [
  { title: 'Lovely Day', artist: 'Bill Withers' }, { title: 'September', artist: 'Earth, Wind & Fire' }, { title: 'I Wanna Dance with Somebody', artist: 'Whitney Houston' },
  { title: 'Golden', artist: 'Jill Scott' }, { title: 'Uptown Funk', artist: 'Mark Ronson, Bruno Mars' }, { title: 'Gypsy Woman', artist: 'Crystal Waters' },
];
const N = SONGS.length;
const find = (s: { title: string; artist: string }) => encodeURIComponent(`${s.title} ${s.artist}`);
const QR = () => <svg viewBox={`0 0 ${SAMPLE_QR_SIZE} ${SAMPLE_QR_SIZE}`} shapeRendering="crispEdges" role="img" aria-label="A working sample QR code. It opens this page."><path d={SAMPLE_QR} fill="#14110c" /></svg>;

export function GuestCard({ name }: { name: string }) {
  return (
    <div className="gcard">
      {name && <p className="gcard-name">{name}</p>}
      <strong>What song is this?</strong>
      <QR />
      <p>Scan to see what's playing, request a song and get tonight's set list.</p>
    </div>
  );
}

export default function CardScene({ name }: { name: string }) {
  const [song, setSong] = useState(0);
  const [scan, setScan] = useState(false);           // the phone is showing its camera
  const [ask, setAsk] = useState('');
  const [asks, setAsks] = useState<string[]>([]);
  const root = useRef<HTMLDivElement>(null), timer = useRef(0);
  const shoot = () => { window.clearTimeout(timer.current); setScan(true); timer.current = window.setTimeout(() => setScan(false), 1900); };

  // Scans itself once, then the sample set moves on while it is on screen
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || (window as unknown as { __PRERENDER?: boolean }).__PRERENDER) return;
    let seen = true;
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; });
    if (root.current) io.observe(root.current);
    const first = window.setTimeout(shoot, 1100);
    const iv = window.setInterval(() => { if (seen && document.visibilityState === 'visible') setSong(n => (n + 1) % N); }, 7500);
    return () => { io.disconnect(); window.clearTimeout(first); window.clearTimeout(timer.current); window.clearInterval(iv); };
  }, []);

  const send = (e: FormEvent) => {
    e.preventDefault();
    const s = ask.trim(); if (s.length < 2) return;
    setAsks(a => [s, ...a].slice(0, 2)); setAsk(''); trackEvent('qr_sample_request', {});
  };
  const now = SONGS[song];

  return (
    <div className="cs" ref={root} role="group" aria-label="Sample: the card, a guest's phone and the DJ booth">
      <div className="cs-left">
        <div className="cs-stand"><GuestCard name={name} /><i aria-hidden="true" /></div>
        <button type="button" className="tl-link cs-scan" onClick={shoot}>Scan it again</button>
        <div className="cs-booth" aria-live="polite">
          <b>DJ booth</b>
          {asks.length ? asks.map((a, i) => <p key={a + (asks.length - i)}><span>Request</span>{a}</p>) : <p className="is-wait">Requests land here</p>}
        </div>
      </div>

      <div className="cs-phone" id="guest">
        <div className={`cs-screen${scan ? ' is-scanning' : ''}`}>
          <div className="cs-status" aria-hidden="true"><b>10:40</b><i /><svg viewBox="0 0 66 13" width="62" height="12" fill="currentColor"><rect x="0" y="8" width="3" height="4.5" rx="1" /><rect x="4.7" y="5.6" width="3" height="6.9" rx="1" /><rect x="9.4" y="3" width="3" height="9.5" rx="1" /><rect x="14.1" y=".4" width="3" height="12.1" rx="1" /><rect x="42.5" y="1" width="20" height="11" rx="3.4" fill="none" stroke="currentColor" strokeOpacity=".5" /><rect x="44" y="2.5" width="17" height="8" rx="2.1" /></svg></div>
          <p className="cs-title">{name || 'Live set'}</p>
          <div className="cs-now">
            <span>Playing now</span>
            <strong key={now.title}>{now.title}</strong>
            <em>{now.artist}</em>
            <p><a href={`https://open.spotify.com/search/${find(now)}`} target="_blank" rel="noopener noreferrer">Spotify</a><a href={`https://music.apple.com/us/search?term=${find(now)}`} target="_blank" rel="noopener noreferrer">Apple Music</a></p>
          </div>
          <form onSubmit={send}>
            <label htmlFor="cs-ask">Request a song</label>
            <input id="cs-ask" value={ask} maxLength={60} autoComplete="off" placeholder="Song and artist" onChange={e => setAsk(e.target.value)} />
            <button type="submit" disabled={ask.trim().length < 2}>{asks.length && !ask ? 'Sent to the booth' : 'Send to the booth'}</button>
          </form>
          <div className="cs-was"><span>Just played</span>{[1, 2].map(k => { const s = SONGS[(song - k + N) % N]; return <p key={k}><b>{s.title}</b>{s.artist}</p>; })}</div>
          <div className="cs-cam" aria-hidden="true"><div><QR /><svg viewBox="0 0 100 100" fill="none" stroke="#f5e5a8" strokeWidth="3.4" strokeLinecap="round"><path d="M3 20V8a5 5 0 0 1 5-5h12M80 3h12a5 5 0 0 1 5 5v12M97 80v12a5 5 0 0 1-5 5H80M20 97H8a5 5 0 0 1-5-5V80" /></svg></div><p>djdxmusic.com</p></div>
        </div>
      </div>
    </div>
  );
}
