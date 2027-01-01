import { useEffect, useRef, useState, type FormEvent } from 'react';
import { trackEvent, trackLead, trackQualifiedLead, trackFormSubmit, trackFormError } from '../lib/analytics';
import AddressAutocomplete from './AddressAutocomplete';
import { getAiReferral } from '../lib/aiReferral';
import { visitFields } from '../lib/visitSource';
import { proofParams, proofSummary } from '../lib/proofTracking';
import { STARTING_PRICES, FORM_TYPE_TO_PRICE } from '../lib/pricing';
import { textHref, trackTextClick, TEXT_NUMBER_DISPLAY } from '../lib/textLink';

const Arrow = () => (
  <svg className="fs-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <line x1="5" y1="12" x2="19" y2="12" /><polyline points="13 6 19 12 13 18" />
  </svg>
);
const Tick = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12" /></svg>
);
const alt = (d: React.ReactNode) => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
);

// Line icons for the commitments panel (24px grid, stroke inherits currentColor).
const ico = (d: React.ReactNode) => (
  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">{d}</svg>
);

// The five documented fears people have hiring a DJ (substitutes, silence,
// ignored playlists, surprise pricing, a bad MC) plus "is it in writing".
// Every line is backed by public/pricing.txt or the published booking policy;
// keep them in sync with /booking-policy if a term changes.
const TRUST = [
  { title: 'The DJ you book, plays', text: 'One person, not an agency. A vetted backup covers emergencies.',
    icon: ico(<><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" /></>) },
  { title: 'Answer within 24 hours', text: 'A straight yes or no on your date.',
    icon: ico(<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>) },
  { title: 'Your music, your rules', text: 'Must-play and do-not-play lists, set together.',
    icon: ico(<><path d="M9 18V5l11-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="17" cy="16" r="3" /></>) },
  { title: 'No surprise pricing', text: 'Published rates. Travel quoted upfront.',
    icon: ico(<><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z" /><circle cx="7.5" cy="7.5" r="1.5" /></>) },
  { title: '25+ years on the mic', text: 'Names and run of show confirmed in advance.',
    icon: ico(<><rect x="9" y="2" width="6" height="12" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v4M8 22h8" /></>) },
  { title: 'Insured, in writing', text: 'Contract on every booking. Free certificate of insurance for your venue, W-9 on request.',
    icon: ico(<><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M8 13h8M8 17h5" /></>) },
];

interface BookingFormProps {
  // Prefill for contextual entry points (e.g. "Book DJ DX to play this crowd"
  // on a music poll's results page). Omit for the normal empty form.
  initial?: Partial<{ name: string; email: string; eventType: string; eventDate: string; message: string }>;
  formName?: string;
  // Sent with the inquiry so a booking can be matched back to its music poll
  pollId?: string;
  // Asks for name, email, event type and date only (the date can be skipped);
  // everything else waits under "Add details". Same fields, same API.
  short?: boolean;
}

const EMPTY = { name: '', email: '', phone: '', eventType: '', eventDate: '', eventStartTime: '', eventEndTime: '', location: '', locationCity: '', locationState: '', locationCountry: '', message: '', company: '', guests: '', budget: '', heard: '' };

const GUESTS = ['Under 50', '50 to 100', '100 to 150', '150 to 250', 'Over 250'];
const BUDGETS = ['Under $3,000', '$3,000 to $5,000', '$5,000 to $8,000', '$8,000 and up', 'Not sure yet'];
/** What the email and the lead log say when the visitor ticks "I don't have a date yet". api/booking.ts knows this text. */
const NO_DATE = 'No date yet';
const HEARD = ['Instagram ad', 'Instagram', 'Google', 'TikTok', 'YouTube', 'Referral', 'Past client', 'Other'];

export default function BookingForm({ initial, formName = 'booking_widget', pollId, short = false }: BookingFormProps = {}) {
  const aiRef = typeof window !== 'undefined' ? getAiReferral() : null;
  const [fields, setFields] = useState({ ...EMPTY, ...(initial || {}) });
  // How they found the site. Filled in after mount, so the prerendered page stays empty.
  const [visit, setVisit] = useState<Record<string, string>>({});
  useEffect(() => { setVisit(visitFields()); }, []);
  // Commitments card: staggered reveal once it scrolls into view.
  const trustRef = useRef<HTMLDivElement>(null);
  const [trustIn, setTrustIn] = useState(false);
  useEffect(() => {
    const el = trustRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') { setTrustIn(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setTrustIn(true); io.disconnect(); } }, { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const [estimate, setEstimate] = useState<{ type: string; price: number; travel: boolean } | null>(null);
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  // Free 72-hour date hold, on by default (see api/booking.ts)
  const [holdDate, setHoldDate] = useState(true);
  const [hold, setHold] = useState<{ status: string; expiresAt?: number } | null>(null);
  const [noDate, setNoDate] = useState(false);
  const sentRef = useRef<HTMLDivElement>(null);
  const busy = useRef(false); // a fast double tap sent the inquiry, and counted the lead, twice
  const mountedAt = useRef(Date.now());
  // The form is much taller than the thank-you: bring the message into view.
  useEffect(() => {
    if (status !== 'sent' || !short) return;
    sentRef.current?.scrollIntoView({ block: 'center' });
    sentRef.current?.focus({ preventScroll: true });
  }, [status, short]);
  // Prerendered HTML can arrive with no option marked selected, and hydration
  // does not fix a <select>'s shown value: the browser then shows "Wedding"
  // while state holds the page's type (or nothing, which the API rejects).
  // Put the shown value back in step with state once, on mount.
  const typeRef = useRef<HTMLSelectElement>(null);
  useEffect(() => {
    const el = typeRef.current;
    if (el && el.value !== fields.eventType) el.value = fields.eventType;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const set = (k: string, v: string) => setFields(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy.current) return;
    busy.current = true;
    setStatus('sending');
    trackFormSubmit(formName);
    const metaEventId = crypto.randomUUID();
    try {
      const res = await fetch('/api/booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...fields,
          ...(noDate ? { eventDate: NO_DATE } : {}),
          honeypot: fields.company,
          elapsedMs: Date.now() - mountedAt.current,
          metaEventId,
          pageUrl: window.location.href,
          proof: proofSummary(),
          ...visit,
          ...(aiRef ? { aiReferral: aiRef.source, aiLanding: aiRef.landing } : {}),
          ...(pollId ? { pollId } : {}),
          hold: holdDate && !noDate,
        }),
      });
      if (!res.ok) throw new Error(`http_${res.status}`);
      const body = await res.json().catch(() => ({}));
      setHold(body && body.hold ? body.hold : null);
      trackLead({ form: formName, event_type: fields.eventType, ...proofParams(), ...(pollId ? { poll_id: pollId } : {}) }, metaEventId);
      if (body?.qualified) trackQualifiedLead({ form: formName, event_type: fields.eventType, budget: fields.budget || 'not_given', ...proofParams() });
      if (pollId) trackEvent('booking_submitted_from_poll', { poll_id: pollId });
      const key = FORM_TYPE_TO_PRICE[fields.eventType];
      const st = (fields.locationState || '').toUpperCase();
      setEstimate(key ? { type: fields.eventType, price: STARTING_PRICES[key], travel: !!st && st !== 'NY' } : null);
      setStatus('sent');
      setFields(EMPTY);
      mountedAt.current = Date.now();
    } catch (err) {
      trackFormError(formName, err instanceof Error ? err.message : 'network_error');
      setStatus('error');
    } finally {
      busy.current = false;
    }
  };

  if (status === 'sent') return (
    <div className="booking-success" ref={sentRef} role="status" tabIndex={-1}>
      <div className="booking-success-icon">✓</div>
      <h3>{hold?.status === 'held' ? 'Your date is on hold' : short ? 'Thank you! Your inquiry is in.' : 'Inquiry sent!'}</h3>
      {hold?.status === 'held' && hold.expiresAt
        ? <p>It's held for you, free, until <strong>{new Date(hold.expiresAt).toLocaleString('en-US', { weekday: 'long', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</strong>. DJ DX will send your quote and contract within 24 hours. Check your inbox for the confirmation.</p>
        : hold?.status === 'taken'
          ? <p>That date is on hold for another client right now. DJ DX will reply within 24 hours, and you'll hear first if it opens up.</p>
          : noDate
            ? <p>DJ DX will reply within 24 hours. You can settle the date together. Check your inbox for a confirmation.</p>
            : <p>You'll get a straight yes or no on your date within 24 hours. Check your inbox for a confirmation.</p>}
      {estimate && (
        <div className="bf-estimate">
          <span className="bf-estimate-label">Your starting price</span>
          <strong>From ${estimate.price.toLocaleString('en-US')}</strong>
          <span>{estimate.type}{estimate.travel ? '. Travel outside NYC is quoted as its own line.' : '.'} Your exact quote comes with the reply.</span>
          <a href="/event-dj-cost-nyc-nj-ct#quote-calculator">Build a detailed estimate</a>
        </div>
      )}
    </div>
  );

  const phoneField = (
    <div className="form-field">
      <label htmlFor="bf-phone">Phone <span className="bf-opt">optional, fastest reply</span></label>
      <input id="bf-phone" type="tel" placeholder="+1 (555) 000-0000" autoComplete="tel" value={fields.phone} onChange={e => set('phone', e.target.value)} />
    </div>
  );
  const dateField = (
    <div className="form-field">
      <label htmlFor="bf-event-date">Event Date</label>
      <input id="bf-event-date" type="date" required={!noDate} disabled={noDate} value={fields.eventDate} onChange={e => set('eventDate', e.target.value)} />
      {short && (
        <label className="bf-nodate">
          <input type="checkbox" checked={noDate} onChange={e => { setNoDate(e.target.checked); if (e.target.checked) set('eventDate', ''); }} />
          <span>I don't have a date yet</span>
        </label>
      )}
    </div>
  );
  const typeField = (
    <div className="form-field">
      <label htmlFor="bf-event-type">Event Type</label>
      <select id="bf-event-type" ref={typeRef} required value={fields.eventType} onChange={e => set('eventType', e.target.value)}>
        <option value="" disabled>Select type…</option>
        <option>Wedding</option>
        <option>Corporate Event / Holiday Party</option>
        <option>Private Party / Birthday</option>
        <option>Sweet 16 / Quinceañera / Mitzvah</option>
        <option>Prom / School Dance</option>
        <option>DJ + Live Violin (Soul Shades)</option>
        <option>Club / Venue Night</option>
        <option>Other</option>
      </select>
    </div>
  );
  const placeField = (
    <AddressAutocomplete
      id="bf-location"
      label="Event Location (optional)"
      placeholder="Venue name, city, state"
      maxLength={200}
      value={fields.location}
      onChange={v => set('location', v)}
      onSelect={d => setFields(f => ({ ...f, locationCity: d.city, locationState: d.state, locationCountry: d.country }))}
    />
  );
  const extraFields = (
    <>
      <div className="form-row">
        <div className="form-field">
          <label htmlFor="bf-guests">Guests <span className="bf-opt">optional</span></label>
          <select id="bf-guests" value={fields.guests} onChange={e => set('guests', e.target.value)}>
            <option value="">Select…</option>
            {GUESTS.map(g => <option key={g}>{g}</option>)}
          </select>
        </div>
        <div className="form-field">
          <label htmlFor="bf-budget">Budget <span className="bf-opt">optional</span></label>
          <select id="bf-budget" value={fields.budget} onChange={e => set('budget', e.target.value)}>
            <option value="">Select…</option>
            {BUDGETS.map(b => <option key={b}>{b}</option>)}
          </select>
        </div>
      </div>
      <div className="form-field">
        <label htmlFor="bf-heard">How did you hear about us? <span className="bf-opt">optional</span></label>
        <select id="bf-heard" value={fields.heard} onChange={e => set('heard', e.target.value)}>
          <option value="">Select…</option>
          {HEARD.map(h => <option key={h}>{h}</option>)}
        </select>
      </div>
    </>
  );
  const timesAndMessage = (
    <>
      <div className="form-row">
        <div className="form-field">
          <label htmlFor="bf-event-start-time">Start Time</label>
          <input id="bf-event-start-time" type="time" value={fields.eventStartTime} onChange={e => set('eventStartTime', e.target.value)} />
        </div>
        <div className="form-field">
          <label htmlFor="bf-event-end-time">End Time</label>
          <input id="bf-event-end-time" type="time" value={fields.eventEndTime} onChange={e => set('eventEndTime', e.target.value)} />
        </div>
      </div>
      <div className="form-field">
        <label htmlFor="bf-message">Tell me about your event</label>
        <textarea id="bf-message" placeholder="Guest count, the vibe you're going for, must-plays, anything to avoid…" value={fields.message} onChange={e => set('message', e.target.value)} />
      </div>
    </>
  );
  // The things people are actually afraid of when hiring a DJ, answered at the
  // moment they decide. Every line is backed by the published rate card
  // (public/pricing.txt) - nothing here promises a contingency or policy DJ DX
  // hasn't committed to. A div, not <section>: the site's mobile rules pad every
  // <section> 60px.
  const trust = (
    <div className={`bf-trust${trustIn ? ' is-in' : ''}`} role="group" aria-label="Booking commitments" ref={trustRef}>
      <div className="bf-seal" aria-hidden="true">
        <img src="/favicon-192x192.png" alt="" width="88" height="88" loading="lazy" decoding="async" />
        <span className="bf-seal-cap">Since 1998</span>
      </div>
      <div className="bf-trust-body">
        <div className="bf-trust-head">
          <span className="bf-trust-title">The DJ DX Standard</span>
          <a href="/booking-policy" className="bf-trust-link" target="_blank" rel="noopener">Booking policy <span aria-hidden="true">&rarr;</span></a>
        </div>
        <ul className="bf-trust-grid">
          {TRUST.map((t, i) => (
            <li key={t.title} style={{ ['--i' as string]: i }}>
              <span className="bf-trust-icon" aria-hidden="true">{t.icon}</span>
              <span className="bf-trust-copy"><strong>{t.title}</strong><span>{t.text}</span></span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );

  return (
    <form className={`booking-form${short ? ' booking-form--short' : ''}`} onSubmit={handleSubmit}>
      {/* Honeypot — hidden from real visitors, bots fill it blindly.
          Deliberately NOT named/labeled "Company"/"Organization" — that
          matches a common saved browser autofill profile field, which was
          silently autofilling this and causing real (often corporate)
          submitters to get dropped as false-positive spam. */}
      <div aria-hidden="true" style={{ position: 'absolute', left: '-9999px', width: '1px', height: '1px', overflow: 'hidden' }}>
        <label htmlFor="bf-hp">Leave this field blank</label>
        <input id="bf-hp" name="bf-hp" type="text" tabIndex={-1} autoComplete="off" value={fields.company} onChange={e => set('company', e.target.value)} />
      </div>

      {Object.entries(visit).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} readOnly />)}

      <div className="form-row">
        <div className="form-field">
          <label htmlFor="bf-name">Full Name</label>
          <input id="bf-name" type="text" placeholder="Jane Smith" required value={fields.name} onChange={e => set('name', e.target.value)} />
        </div>
        <div className="form-field">
          <label htmlFor="bf-email">Email Address</label>
          <input id="bf-email" type="email" placeholder="jane@example.com" required value={fields.email} onChange={e => set('email', e.target.value)} />
        </div>
      </div>
      {short ? (
        <>
          <div className="form-row">
            {typeField}
            {dateField}
          </div>
          {fields.eventDate && (
            <label className="bf-hold">
              <input type="checkbox" checked={holdDate} onChange={e => setHoldDate(e.target.checked)} />
              <span><strong>Hold this date for 72 hours, free.</strong> Nobody else can book it while you decide. No obligation.</span>
            </label>
          )}
          <details className="bf-more" open={!!initial?.message}>
            <summary>Add details <span className="bf-opt">optional</span></summary>
            <div className="bf-more-in">
              <div className="form-row">
                {phoneField}
                {placeField}
              </div>
              {extraFields}
              {timesAndMessage}
            </div>
          </details>
        </>
      ) : (
        <>
          <div className="form-row">
            {phoneField}
            {dateField}
          </div>
          <div className="form-row">
            {typeField}
            {placeField}
          </div>
          {extraFields}
          {fields.eventDate && (
            <label className="bf-hold">
              <input type="checkbox" checked={holdDate} onChange={e => setHoldDate(e.target.checked)} />
              <span><strong>Hold this date for 72 hours, free.</strong> Nobody else can book it while you decide. No obligation.</span>
            </label>
          )}
          <details className="bf-more" open={!!initial?.message}>
            <summary>Add times and details <span className="bf-opt">optional</span></summary>
            {timesAndMessage}
          </details>
          {trust}
        </>
      )}
      {status === 'error' && <p className="form-error" role="alert">Something went wrong. Please try again, or text DJ DX at <a href="sms:+16464703469">646-470-3469</a>.</p>}
      <button type="submit" className="form-submit" disabled={status === 'sending'}>
        <span className="fs-sheen" aria-hidden="true" />
        {status === 'sending' ? <><span className="bf-disc" aria-hidden="true" /><span>Sending…</span></> : <><span>Send Inquiry</span><Arrow /></>}
      </button>
      <ul className="bf-assure" aria-label="What happens next">
        {!noDate && <li><Tick />Free 72-hour hold</li>}
        <li><Tick />Reply within 24 hours</li>
        <li><Tick />No obligation</li>
      </ul>
      {short && trust}
      <div className="bf-alts">
        <span className="bf-alts-label">Or reach DJ DX directly</span>
        <div className={`bf-alts-row${pollId ? ' bf-alts-row--two' : ''}`}>
          <a className="bf-alt" href={textHref()} onClick={() => trackTextClick('booking_form')}>
            {alt(<><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></>)}
            <span className="bf-alt-label">Text</span>
            <span className="bf-alt-detail">{TEXT_NUMBER_DISPLAY}</span>
          </a>
          <a className="bf-alt" href="mailto:bookings@djdxmusic.com">
            {alt(<><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>)}
            <span className="bf-alt-label">Email</span>
            <span className="bf-alt-detail">bookings@djdxmusic.com</span>
          </a>
          {!pollId && (
            <a className="bf-alt" href="/office-party-music-poll">
              {alt(<><path d="M3 3v18h18" /><path d="M7 15v-4M12 15V8M17 15v-6" /></>)}
              <span className="bf-alt-label">Poll your crowd</span>
              <span className="bf-alt-detail">Free, before you book</span>
            </a>
          )}
        </div>
      </div>
    </form>
  );
}
