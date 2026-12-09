import { useEffect, useState } from 'react';

// The prerender stamps the moment it captured the page (#root data-now) and
// the page's path (data-prerendered). While React adopts that saved HTML,
// every date-driven render must use the same moment or the text won't match
// and React redraws the page. Sections can be adopted after the first commit
// (see components/Defer.tsx), so any component rendering on the snapshot's
// page starts from the stamp, then moves to the real clock once mounted.
// Pages reached by client navigation read the real clock from the start.
const root = typeof document !== 'undefined' ? document.getElementById('root') : null;
const stamp = Number(root?.dataset.now) || 0;
const snapshotPath = root?.dataset.prerendered;

export function useNow(): Date {
  const [stale] = useState(() => stamp > 0 && window.location.pathname === snapshotPath);
  const [now, setNow] = useState(() => (stale ? new Date(stamp) : new Date()));
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the whole point: swap the snapshot time for the real clock after hydration
    if (stale) setNow(new Date());
  }, [stale]);
  return now;
}
