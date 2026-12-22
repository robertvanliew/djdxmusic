import { useEffect } from 'react';
import './holiday-confetti.css';

/* Gift-wraps the Book Now button in the menu bar with a velvet ribbon and bow.
   The look is pure CSS (holiday-confetti.css, .holiday-gift rules); this only
   switches it on. Shown by HolidayBoot until the holiday cut-off date. */
export default function HolidayGift() {
  useEffect(() => {
    document.documentElement.classList.add('holiday-gift');
    return () => document.documentElement.classList.remove('holiday-gift');
  }, []);
  return null;
}
