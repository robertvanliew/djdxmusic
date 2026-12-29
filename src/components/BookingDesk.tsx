import { Link } from 'react-router-dom';
import { Banknote, FileCheck, MapPin, Music } from 'lucide-react';
import { STARTING_PRICES } from '../lib/pricing';
import NightPicker from './NightPicker';
import { PlayedForStrip } from './ProofBlock';
import '../booking-desk.css';

/* Homepage, right under the hero: what a visitor needs before asking for a
   date. The calendar itself is NightPicker.tsx. */

const usd = (n: number) => `$${n.toLocaleString('en-US')}`;

const FACTS = [
  { Icon: Banknote, text: <>From <strong>{usd(STARTING_PRICES.corporate)}</strong>, sound and MC included</> },
  { Icon: Music, text: <><Link to="/violin-dj-duo-nyc-nj">Add live violin</Link>, starting at {usd(STARTING_PRICES.duo)}</> },
  { Icon: MapPin, text: 'New\u00a0York, New\u00a0Jersey, Connecticut' },
  { Icon: FileCheck, text: 'Insurance and W-9 on request' },
];

export default function BookingDesk() {
  return (
    <section className="bd" aria-labelledby="bd-title">
      <NightPicker>
        <h2 id="bd-title">Now booking 2027&nbsp;and&nbsp;2028</h2>
        <p className="bd-lead">Pick a night and DJ&nbsp;DX sends your quote within 24 hours. Your request holds the date free for 72&nbsp;hours.</p>
      </NightPicker>
      <div className="bd-inner">
        <ul className="bd-facts">
          {FACTS.map(({ Icon, text }, i) => <li key={i}><Icon size={20} strokeWidth={1.75} aria-hidden="true" /><span>{text}</span></li>)}
        </ul>

        <PlayedForStrip />
      </div>
    </section>
  );
}
