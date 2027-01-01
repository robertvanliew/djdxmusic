import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'motion/react';

// Song requests, explained by doing them: the QR card, the page a guest sees,
// and the booth, side by side. Typing in the phone is a practice run that
// never leaves this screen; real requests arrive in the same booth list.

export interface GuestRequest { id: string; at: number; song: string; name: string }
interface Props {
  role: 'edit' | 'booth'; url: string; title: string; on: boolean; requests: GuestRequest[]; djdx: boolean; djName: string; emails: number;
  playing?: { title: string; artist: string } | null;
  post: (body: object) => Promise<string>; // resolves to an error, or ''
}
const clockOf = (ms: number) => new Date(ms).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

export default function RequestScene({ role, url, title, on, requests, djdx, djName, emails, playing, post }: Props) {
  const reduce = useReducedMotion();
  const [qr, setQr] = useState('');
  const [name, setName] = useState(title);
  const [song, setSong] = useState('');
  const [flying, setFlying] = useState<GuestRequest | null>(null);
  const [practice, setPractice] = useState<GuestRequest[]>([]);
  const [isOn, setIsOn] = useState(on);
  const [msg, setMsg] = useState('');
  useEffect(() => { setIsOn(on); }, [on]);
  useEffect(() => {
    let alive = true;
    import('qrcode').then(QR => QR.toDataURL(url, { width: 640, margin: 2, color: { dark: '#0a0805', light: '#ffffff' } })).then(d => { if (alive) setQr(d); }).catch(() => {});
    return () => { alive = false; };
  }, [url]);

  const toggle = async () => { const next = !isOn; setIsOn(next); const e = await post({ action: 'requests', on: next }); setMsg(e); if (e) setIsOn(!next); };
  const saveName = async () => { if (name.trim() === title) return; setMsg(await post({ action: 'guestTitle', guestTitle: name.trim() })); };
  const send = (e: FormEvent) => {
    e.preventDefault();
    const s = song.trim(); if (s.length < 2 || flying) return;
    const r = { id: `practice-${Date.now()}`, at: Date.now(), song: s, name: '' };
    setSong(''); setFlying(r);
    window.setTimeout(() => { setPractice(p => [r, ...p].slice(0, 3)); setFlying(null); }, reduce ? 0 : 420);
  };
  const printCard = () => {
    document.body.classList.add('is-printing-card');
    const done = () => { document.body.classList.remove('is-printing-card'); window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    window.print();
  };
  const real = [...requests].reverse();

  return (
    <section className="rs-part" aria-labelledby="rs-req">
      <div className="rs-part-head">
        <div>
          <h2 id="rs-req">Song requests</h2>
          <p>{practice.length ? 'That is the whole thing. Print the card and you are ready.' : 'Try it: type a song in the phone and send it. Practice runs stay on this screen.'}</p>
        </div>
        <button type="button" role="switch" aria-checked={isOn} className="rs-switch" onClick={toggle}><i aria-hidden="true" /><span>{isOn ? 'Requests are on' : 'Requests are off'}</span></button>
      </div>
      {msg && <p className="rs-error" role="alert">{msg}</p>}

      <LayoutGroup>
        <ol className="rs-scene">
          <li className="rs-step">
            <h3>Guests scan</h3>
            <div className="rs-card">
              <strong>What song is this?</strong>
              {qr ? <img src={qr} alt="QR code for the guest page" width={168} height={168} /> : <span className="rs-card-wait" />}
              <small>{djdx ? 'DJ DX' : djName || 'Scan me'}</small>
            </div>
            <button type="button" className="rs-btn" onClick={printCard} disabled={!qr}>Print the card</button>
            <p>Put it on the booth and the bar. No app needed.</p>
          </li>

          <li className="rs-step">
            <h3>They send a song</h3>
            <div className="rs-phone">
              {role === 'edit'
                ? <label className="rs-phone-title"><span>Name guests see</span><input value={name} maxLength={80} onChange={e => setName(e.target.value)} onBlur={saveName} onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur(); }} /></label>
                : <p className="rs-phone-title"><strong>{title}</strong></p>}
              <div className="rs-phone-now"><span>{playing ? 'Playing now' : 'When you play, they see'}</span><strong>{playing?.title || 'September'}</strong><em>{playing ? playing.artist : 'Earth, Wind & Fire'}</em></div>
              <form onSubmit={send}>
                <label htmlFor="rs-try">Request a song</label>
                <input id="rs-try" value={song} maxLength={120} autoComplete="off" placeholder="Song and artist" onChange={e => setSong(e.target.value)} />
                <button type="submit" disabled={song.trim().length < 2}>Send request</button>
              </form>
              <div className="rs-launch">{flying && <motion.span layoutId={flying.id} className="rs-note">{flying.song}</motion.span>}</div>
            </div>
            <a href={url} target="_blank" rel="noopener noreferrer">Open the real guest page</a>
          </li>

          <li className="rs-step">
            <h3>You see it at the booth</h3>
            <div className="rs-booth" aria-live="polite">
              <AnimatePresence initial={false}>
                {practice.map(r => (
                  <motion.p key={r.id} layoutId={r.id} className="rs-note" exit={{ opacity: 0 }} transition={{ type: 'spring', duration: 0.55, bounce: 0.18 }}>
                    <span>{r.song}</span><small>Practice</small>
                  </motion.p>
                ))}
                {real.map(r => (
                  <motion.p key={r.id} layout={!reduce} className="rs-note rs-real" initial={reduce ? false : { opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}>
                    <span>{r.song}</span><small>{r.name ? `${r.name}, ` : ''}{clockOf(r.at)}</small>
                  </motion.p>
                ))}
              </AnimatePresence>
              {!real.length && !practice.length && <p className="rs-booth-empty">{isOn ? 'Waiting for the first request.' : 'Turn requests on when you want guests to send songs.'}</p>}
            </div>
            <p>You decide what gets played. Guests are told there are no promises.{emails > 0 && ` ${emails} ${emails === 1 ? 'guest wants' : 'guests want'} the set list by email.`}</p>
          </li>
        </ol>
      </LayoutGroup>

      <div className="sh-print-card" aria-hidden="true">
        {name.trim() && name.trim() !== 'Live set' && <h3>{name.trim()}</h3>}
        <h2>What song is this?</h2>
        {qr && <img src={qr} alt="" />}
        <p>Scan to see what's playing{isOn ? ', request a song' : ''} and get tonight's set list.</p>
        <small>{djdx ? 'DJ DX · djdxmusic.com' : djName}</small>
      </div>
    </section>
  );
}
