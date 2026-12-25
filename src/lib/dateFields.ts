import { BOOKED_DATES } from '../data/availability';
import type { Mark, Options } from './nightCalendar';

/* Our calendar behind every date field on the site: type a date in words, slide
   along the years, see that evening's sunset, with booked and held nights
   marked. The fields themselves stay normal date inputs, so the forms work as
   before, and a browser that can't show it keeps its own picker. */
export const CALENDAR_THEME = { bg: '#0f0d09', ink: '#f2f2f2', soft: 'rgba(242,242,242,0.74)', line: 'rgba(242,242,242,0.18)', mark: '#E2C97E', fill: '#C9A84C', on: '#0a0805', r: '10px', font: 'var(--font-body)' };

export const nightStatus = (iso: string, held: Record<string, number>): Mark =>
  BOOKED_DATES.includes(iso) ? { kind: 'booked', text: 'Booked' } : held[iso] ? { kind: 'held', text: 'On hold' } : null;

let ready: Promise<{ enhance: (el: HTMLInputElement, o: Options) => unknown; held: Record<string, number> }> | undefined;
function scan() {
  const fields = document.querySelectorAll<HTMLInputElement>('input[type="date"]');
  if (!fields.length) return;
  ready ??= Promise.all([
    import('./nightCalendar'),
    fetch('/api/booking?holds=1').then(r => (r.ok ? r.json() : { holds: [] })).catch(() => ({ holds: [] })) as Promise<{ holds?: { date: string; expiresAt: number }[] }>,
  ]).then(([c, d]) => ({ enhance: c.enhance, held: Object.fromEntries((d.holds ?? []).map(h => [h.date, h.expiresAt])) }));
  ready.then(({ enhance, held }) => fields.forEach(f => enhance(f, { theme: CALENDAR_THEME, status: iso => nightStatus(iso, held) }))).catch(() => {});
}

/** Looks for date fields when the page is idle, and again after clicks and moves between pages. */
export function initDateFields() {
  const soon = () => setTimeout(scan, 80);
  window.addEventListener('load', soon);
  for (const e of ['click', 'focusin', 'pointerover']) document.addEventListener(e, () => { if (document.querySelector('input[type="date"]:not([data-nc])')) soon(); }, { capture: true, passive: true });
}
