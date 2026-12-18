import { lazy, Suspense, useEffect, useState } from 'react';

/* Loads the site-wide photo viewer (PhotoViewer.tsx) once the page is idle,
   after hydration, so it adds nothing to first paint. */
const GlobalPhotoViewer = lazy(() => import('./PhotoViewer'));

export default function PhotoViewerBoot() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    if (w.requestIdleCallback) w.requestIdleCallback(() => setOn(true), { timeout: 2500 });
    else setTimeout(() => setOn(true), 1200);
  }, []);
  return on ? <Suspense fallback={null}><GlobalPhotoViewer /></Suspense> : null;
}
