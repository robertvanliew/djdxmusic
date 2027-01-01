import { useEffect, useState } from 'react';
import { textHref, trackTextClick } from '../lib/textLink';
import { openBooking } from './BookingHost';

interface Props {
  label?: string;
  formName: string;
  title?: string;
  /** Does something else instead of opening the booking dialog (the tools' "See my list") */
  onPress?: () => void;
  /** Steps out of the way while this element is on screen (a page's own booking form) */
  hideOver?: string;
}

// Persistent bottom bar (mobile only, see .sticky-cta-bar's @media rule).
// "Check My Date" opens the site-wide booking dialog (BookingHost /
// BookingDialog) as a bottom sheet, so phone visitors book from anywhere on
// the page instead of scrolling to the in-page form.
export default function StickyMobileCTA({ label = 'Check My Date', formName, onPress, hideOver }: Props) {
  const [away, setAway] = useState(false);
  useEffect(() => {
    const el = hideOver ? document.querySelector(hideOver) : null;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => setAway(e.isIntersecting), { rootMargin: '-80px 0px -76px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [hideOver]);

  // Reserve space at the bottom of the page so the fixed bar never covers
  // footer content; scoped to a body class since SiteFooter is shared.
  useEffect(() => {
    document.body.classList.add('has-sticky-cta');
    return () => { document.body.classList.remove('has-sticky-cta'); };
  }, []);

  return (
    <div className={`sticky-cta-bar${away ? ' is-away' : ''}`} inert={away}>
      <div className="sticky-cta-bar__row">
        <button type="button" className="sticky-cta-bar__btn" onClick={onPress ?? (() => openBooking({ source: `sticky_${formName}` }))}>
          {label}
        </button>
        <a className="sticky-cta-bar__text" href={textHref()} onClick={() => trackTextClick(`sticky_${formName}`)} aria-label="Text DJ DX">
          Text
        </a>
      </div>
    </div>
  );
}
