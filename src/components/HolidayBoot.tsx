import { lazy, Suspense, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { hasOwnForm } from '../lib/ownForm';

/* Holiday switch, all off at midnight New York time on January 2, 2027.
   - Bow and ribbon on the Book Now button: every page (not admin or live-event screens).
   - Confetti and greeting card: once per browser session, never on a page that
     exists to take a booking (src/lib/ownForm.ts).
   Both are added only in the visitor's browser, never during the prerender,
   so nothing holiday-related is saved into the static HTML. After the cut-off
   this renders nothing and the holiday code is never downloaded. */
const HolidayConfetti = lazy(() => import('./HolidayConfetti'));
const HolidayGift = lazy(() => import('./HolidayGift'));

const ENDS = Date.parse('2027-01-02T00:00:00-05:00');
const SKIP = /^\/(admin|live|show|poll|live-run-of-show)(\/|$)/;
const SEEN = 'djdx-holiday-2026';

export default function HolidayBoot() {
  const { pathname } = useLocation();
  const quiet = hasOwnForm(pathname);
  const [season, setSeason] = useState(false);
  const [confetti, setConfetti] = useState(false);

  useEffect(() => {
    if ((window as Window & { __PRERENDER?: boolean }).__PRERENDER || Date.now() >= ENDS) return;
    const t = setTimeout(() => setSeason(true), 300);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!season || confetti || quiet || SKIP.test(pathname)) return;
    try { if (sessionStorage.getItem(SEEN)) return; } catch { /* storage blocked: show it anyway */ }
    const t = setTimeout(() => {
      try { sessionStorage.setItem(SEEN, '1'); } catch { /* ignore */ }
      setConfetti(true);
    }, 700);
    return () => clearTimeout(t);
  }, [season, confetti, quiet, pathname]);

  // Still falling when the visitor arrives here from another page: stop for good.
  // eslint-disable-next-line react-hooks/set-state-in-effect -- reset on navigation
  useEffect(() => { if (quiet) setConfetti(false); }, [quiet]);

  if (!season) return null;
  return (
    <Suspense fallback={null}>
      {!SKIP.test(pathname) && <HolidayGift />}
      {confetti && !quiet && <HolidayConfetti />}
    </Suspense>
  );
}
