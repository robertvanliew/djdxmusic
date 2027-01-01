import { useState, type FormEvent } from 'react';
import { trackEvent } from '../lib/analytics';
import { seratoLink } from '../lib/nightline';

// The free "create a live run of show" form, used on /live-run-of-show,
// /song-request-qr-code and /office-holiday-party-run-of-show. Creates the
// record and opens its edit link. `items` starts the timeline from a template
// (the API trims and caps them); without it the API uses its own five defaults.
// `quick` adds a second way in for a DJ who is already playing: Serato username
// and email only, then straight to the booth screen with the set connected.
// `guestTitle` is the name guests see on the card and their page; without one
// they see "Live set".

export interface ShowItem { time: string; label: string; note: string }

export default function ShowCreateForm({ idp = 'ls', cta = 'Create my run of show', source = 'live-run-of-show', items, quick = false, guestTitle = '' }: { quick?: boolean; guestTitle?: string; idp?: string; cta?: string; source?: string; items?: ShowItem[] }) {
  const [f, setF] = useState({ title: '', date: '', email: '', name: '', website: '', dj: 'djdx', djName: '' });
  const [st, setSt] = useState<'idle' | 'sending' | 'error'>('idle');
  const [err, setErr] = useState('');
  const [now, setNow] = useState(false);
  const [serato, setSerato] = useState('');
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setErr('');
    const url = now ? seratoLink(serato) : '';
    if (url === null) { setErr('Type your Serato username, or paste a serato.com playlist link.'); setSt('error'); return; }
    setSt('sending');
    const user = /playlists\/([^/]+)/.exec(url)?.[1] || '';
    const own = user.toLowerCase() === 'djdxmusic', d0 = new Date();
    const live = { title: own ? 'DJ DX live' : user && !user.startsWith('id:') ? `${user} live` : 'Live set', date: `${d0.getFullYear()}-${String(d0.getMonth() + 1).padStart(2, '0')}-${String(d0.getDate()).padStart(2, '0')}`, dj: own ? 'djdx' : 'other', djName: own || user.startsWith('id:') ? '' : user, seratoUrl: url, items: [{ time: '', label: 'First song', note: '' }, { time: '', label: 'Last song', note: '' }] };
    try {
      const r = await fetch('/api/show', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'create', ...f, ...(guestTitle.trim() ? { guestTitle: guestTitle.trim() } : {}), ...(items?.length ? { items } : {}), ...(now ? live : {}) }) });
      const d = await r.json();
      if (!r.ok) { setErr(d.error || 'Something went wrong.'); setSt('error'); return; }
      trackEvent('show_created', { source, dj: now ? live.dj : f.dj, start: now ? 'playing_now' : 'planned', template: items?.length ? 'yes' : 'no' });
      window.location.href = (now ? d.boothUrl : d.editUrl).replace('https://djdxmusic.com', '');
    } catch { setErr('No connection. Try again.'); setSt('error'); }
  };
  return (
    <form className="booking-form ls-form" onSubmit={submit}>
      {quick && (
        <fieldset className="ls-dj-pick ls-form-pick">
          <legend>What do you need?</legend>
          {([[false, 'I am planning an event'], [true, 'I am DJing right now']] as const).map(([v, label]) => (
            <label key={label}><input type="radio" name={`${idp}-start`} checked={now === v} onChange={() => { setNow(v); setErr(''); setSt('idle'); }} /><span>{label}</span></label>
          ))}
        </fieldset>
      )}
      <div aria-hidden="true" style={{ position: 'absolute', left: '-9999px' }}><label htmlFor={`${idp}-w`}>Leave blank</label><input id={`${idp}-w`} tabIndex={-1} autoComplete="off" value={f.website} onChange={e => setF({ ...f, website: e.target.value })} /></div>
      {now ? (
        <>
          <div className="form-row">
            <div className="form-field"><label htmlFor={`${idp}-serato`}>Serato username</label><input id={`${idp}-serato`} required autoCapitalize="none" autoCorrect="off" spellCheck={false} autoComplete="off" maxLength={200} value={serato} onChange={e => setSerato(e.target.value)} /></div>
            <div className="form-field"><label htmlFor={`${idp}-email`}>Your email</label><input id={`${idp}-email`} type="email" required autoComplete="email" placeholder="you@company.com" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} /></div>
          </div>
          <p className="ls-p">Your Live Playlist has to be running in Serato and set to Public. Not there yet? <a href="#djs">See the setup steps</a>. We email you the links, and the Set Receipt when you send it.</p>
        </>
      ) : (<>
      <div className="form-field"><label htmlFor={`${idp}-title`}>Event name</label><input id={`${idp}-title`} required maxLength={120} placeholder="Acme Holiday Party" value={f.title} onChange={e => setF({ ...f, title: e.target.value })} /></div>
      <div className="form-row">
        <div className="form-field"><label htmlFor={`${idp}-date`}>Event date</label><input id={`${idp}-date`} type="date" data-past="" required value={f.date} onChange={e => setF({ ...f, date: e.target.value })} /></div>
        <div className="form-field"><label htmlFor={`${idp}-email`}>Your email</label><input id={`${idp}-email`} type="email" required autoComplete="email" placeholder="you@company.com" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} /></div>
      </div>
      <div className="form-row">
        <div className="form-field"><label htmlFor={`${idp}-dj`}>Who is DJing?</label>
          <select id={`${idp}-dj`} value={f.dj} onChange={e => setF({ ...f, dj: e.target.value })}>
            <option value="djdx">DJ DX</option>
            <option value="other">Another DJ or band</option>
          </select>
        </div>
        {f.dj === 'other' && <div className="form-field"><label htmlFor={`${idp}-djname`}>Their name (optional)</label><input id={`${idp}-djname`} maxLength={80} placeholder="DJ or band name" value={f.djName} onChange={e => setF({ ...f, djName: e.target.value })} /></div>}
      </div>
      </>)}
      {err && <p className="form-error" role="alert">{err}</p>}
      <button type="submit" className="form-submit" disabled={st === 'sending'}>{st === 'sending' ? 'Creating…' : now ? 'Open my booth screen' : cta}</button>
    </form>
  );
}
