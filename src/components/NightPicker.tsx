import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { BOOKED_DATES } from '../data/availability';
import { isoDate, useHolds } from '../lib/nights';
import { trackEvent } from '../lib/analytics';
import { openBooking } from './BookingHost';

/* Friday and Saturday nights. The night in focus (pointed at, or the
   month's first free Saturday) is spelled out beside the button; pressing a night
   opens the booking dialog with that date filled in. Unbooked nights are never called "open": DJ DX confirms every date
   (rule in src/data/availability.ts). */

const LAST = 2028 * 12 + 11; // December 2028; change with the headline
const MONTHS = Array.from({ length: 12 }, (_, m) => new Date(2027, m, 1).toLocaleDateString('en-US', { month: 'short' }));

type Night = { iso: string; day: number; name: string } | null;

/** The month's weekends as [Friday, Saturday], always five. */
function weekendsOf(index: number): [Night, Night][] {
  const y = Math.floor(index / 12), m = index % 12;
  const firstSat = 1 + ((6 - new Date(y, m, 1).getDay() + 7) % 7);
  const at = (day: number): Night => {
    const d = new Date(y, m, day);
    if (d.getMonth() !== m) return null;
    return { iso: isoDate(d), day, name: d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }) };
  };
  return [0, 1, 2, 3, 4].map(i => [at(firstSat + i * 7 - 1), at(firstSat + i * 7)]);
}

export default function NightPicker({ children }: { children: ReactNode }) {
  const held = useHolds();
  const [today, setToday] = useState('');
  const [picked, setPicked] = useState(2027 * 12);
  const [pointed, setPointed] = useState('');
  // Today is read after mount: the saved HTML can be days old (see BookingPrompt.tsx).
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- today is read after hydration so it matches the snapshot
    if (!(window as Window & { __PRERENDER?: boolean }).__PRERENDER) setToday(isoDate(new Date()));
  }, []);
  const first = useMemo(() => {
    if (!today) return 2027 * 12;
    let i = Number(today.slice(0, 4)) * 12 + Number(today.slice(5, 7)) - 1;
    while (i < LAST && !weekendsOf(i).flat().some(n => n && n.iso > today)) i++;
    return i;
  }, [today]);

  const shown = Math.min(LAST, Math.max(first, picked));
  const year = Math.floor(shown / 12);
  const years: number[] = [];
  for (let y = Math.floor(first / 12); y <= Math.floor(LAST / 12); y++) years.push(y);
  const choose = (i: number) => {
    const to = Math.min(LAST, Math.max(first, i));
    setPicked(to);
    trackEvent('booking_nights_month', { month: `${Math.floor(to / 12)}-${String((to % 12) + 1).padStart(2, '0')}` });
  };

  const weekends = weekendsOf(shown);
  const free = (n: Night) => !!today && !!n && n.iso > today && !BOOKED_DATES.includes(n.iso) && !held[n.iso];
  const nights = [...weekends.map(w => w[1]), ...weekends.map(w => w[0])].filter((n): n is NonNullable<Night> => free(n));
  const focus = nights.find(n => n.iso === pointed) ?? nights[0];
  const [weekday, date, focusYear] = focus ? focus.name.split(', ') : ['', '', ''];

  const night = (n: Night, key: string) => {
    if (!today || !n || n.iso <= today) return <span key={key} className="np-night is-off" aria-hidden="true"><b>{today && n ? n.day : '\u00a0'}</b></span>;
    if (!free(n)) return <span key={key} className="np-night is-taken"><b>{n.day}</b><small>{BOOKED_DATES.includes(n.iso) ? 'Booked' : 'Held'}</small></span>;
    return (
      <button key={key} type="button" className={`np-night${n === focus ? ' is-focus' : ''}`} aria-label={`Request ${n.name}`}
        onPointerEnter={() => setPointed(n.iso)} onFocus={() => setPointed(n.iso)} onClick={() => openBooking({ date: n.iso, source: 'booking_nights' })}>
        <b>{n.day}</b>
      </button>
    );
  };

  return (
    <div className="bd-stage">
      <div className="bd-head">{children}</div>
      <div className="np">
        <div className="np-bar">
          <div className="np-years" role="group" aria-label="Year">
            {years.map(y => <button key={y} type="button" aria-pressed={y === year} onClick={() => choose(y * 12 + (shown % 12))}>{y}</button>)}
          </div>
          <div className="np-months" role="group" aria-label="Month">
            {MONTHS.map((m, i) => <button key={m} type="button" aria-pressed={i === shown % 12} disabled={year * 12 + i < first} onClick={() => choose(year * 12 + i)}>{m}</button>)}
          </div>
        </div>
        <div className="np-nights">
          {['Fri', 'Sat'].map((day, d) => (
            <div key={day} className="np-row"><span className="np-day" aria-hidden="true">{day}</span>{weekends.map((w, i) => night(w[d], `${shown}-${i}`))}</div>
          ))}
        </div>
        <p className="np-note">
          <button type="button" onClick={() => openBooking({ source: 'booking_nights_other' })}>Choose a weekday</button>
          <Link to="/event-dj-cost-nyc-nj-ct">See prices</Link>
        </p>
      </div>
      <div className="bd-date">
        <p key={focus?.iso ?? 'none'}><span>{weekday || '\u00a0'}</span><strong>{date || '\u00a0'}</strong><span>{focusYear || '\u00a0'}</span></p>
        <button type="button" className="bd-btn" onClick={() => openBooking({ date: focus?.iso, source: 'booking_nights_button' })}>Request this night</button>
      </div>
    </div>
  );
}
