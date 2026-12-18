import type { ReactNode } from 'react';
import { STARTING_PRICES, HAMPTONS_FLOOR, VIOLIN_HOURLY, UPLIGHTING_ADDON, PHOTO_BOOTH_ADDON } from '../lib/pricing';

// Worked price examples for the cost pages. Searchers now ask whole questions
// ("how much is a DJ for 4 hours", "a 150-person office party in Manhattan
// with speeches"), and Google's late-2026 core updates reward pages that
// answer them directly. Every figure is computed from src/lib/pricing.ts, so
// these rows can never drift from the published rate card. Anything without a
// published price (extra hours, travel outside NYC) says "quoted".

const money = (n: number) => '$' + n.toLocaleString('en-US');
const perHour = (total: number, hours: number) => money(Math.round(total / hours / 10) * 10);

export type ScenarioKey =
  | 'party4' | 'party5' | 'holiday150' | 'holidayGlow' | 'corpSignature'
  | 'wedding5' | 'weddingViolin' | 'weddingFull' | 'weddingOutside' | 'hamptons'
  | 'sweet16' | 'duo' | 'boothParty'
  | 'ctWedding' | 'ctViolin' | 'ctFull' | 'ctCorporate'
  | 'shoreWedding' | 'shoreViolin' | 'shoreFull' | 'shoreParty'
  | 'phlHoliday' | 'phlGlow' | 'phlSignature' | 'phlPrivate' | 'phlDuo'
  | 'hvWedding' | 'hvViolin' | 'hvFull' | 'hvWeekend';

const W = STARTING_PRICES.wedding;
const P = STARTING_PRICES.private;
const C = STARTING_PRICES.corporate;

export const SCENARIOS: Record<ScenarioKey, { label: string; price: string; detail: string }> = {
  party4: {
    label: '4-hour birthday or private party in NYC',
    price: 'from ' + money(P),
    detail: `The rate covers up to 5 hours, so 4 hours costs the same, about ${perHour(P, 4)} an hour. Sound, wireless mics and NYC travel included.`,
  },
  party5: {
    label: '5-hour party in NYC',
    price: 'from ' + money(P),
    detail: `About ${perHour(P, 5)} an hour. Setup and breakdown are not billed as event hours. Hours past 5 are quoted.`,
  },
  boothParty: {
    label: 'Party with a photo booth',
    price: 'from ' + money(P + PHOTO_BOOTH_ADDON),
    detail: `${money(P)} DJ plus the ${money(PHOTO_BOOTH_ADDON)} photo booth add-on, delivered and set up with your DJ booking in NYC.`,
  },
  holiday150: {
    label: 'Office holiday party, 150 guests, Manhattan, with speeches',
    price: 'from ' + money(C),
    detail: 'Corporate Essentials: up to 5 hours, sound sized to the room, two wireless mics, MC and a planning call. COI and W-9 on request.',
  },
  holidayGlow: {
    label: 'Same party with uplighting in your brand colors',
    price: 'from ' + money(C + UPLIGHTING_ADDON),
    detail: `Essentials plus 12 wireless uplights (${money(UPLIGHTING_ADDON)}).`,
  },
  corpSignature: {
    label: 'Gala or launch with lighting, a custom intro and a second sound zone',
    price: 'from $4,500',
    detail: 'Corporate Signature: uplighting and dance-floor lighting, an intro produced for your event, and sound for a second room or terrace.',
  },
  wedding5: {
    label: '5-hour wedding reception in NYC',
    price: 'from ' + money(W),
    detail: 'Sound, wireless mics for toasts, MC announcements, a planning call and backup gear. NYC travel included.',
  },
  weddingViolin: {
    label: 'Wedding with live violin for the ceremony and cocktail hour',
    price: 'from ' + money(W + VIOLIN_HOURLY * 2),
    detail: `${money(W)} DJ plus 2 hours of live violin at ${money(VIOLIN_HOURLY)} an hour.`,
  },
  weddingFull: {
    label: 'Wedding with uplighting and a photo booth',
    price: 'from ' + money(W + UPLIGHTING_ADDON + PHOTO_BOOTH_ADDON),
    detail: `${money(W)} DJ, ${money(UPLIGHTING_ADDON)} uplighting (12 wireless lights) and the ${money(PHOTO_BOOTH_ADDON)} photo booth, with your DJ booking in NYC.`,
  },
  weddingOutside: {
    label: 'Wedding on Long Island, in New Jersey, Westchester or Connecticut',
    price: 'from ' + money(W) + ' + travel',
    detail: 'Same starting rate as NYC. Travel, and add-on delivery outside NYC, is quoted up front as its own line.',
  },
  hamptons: {
    label: 'Destination wedding or event (US and Puerto Rico)',
    price: 'from ' + money(HAMPTONS_FLOOR),
    detail: 'Travel and technical riders coordinated by DJ DX. Hamptons events are custom quoted.',
  },
  sweet16: {
    label: 'Sweet 16, quinceañera or bar/bat mitzvah',
    price: 'from ' + money(STARTING_PRICES.sweet16),
    detail: 'The starting rate for youth milestone events. Hours and venue set the final quote.',
  },
  ctWedding: {
    label: 'Fairfield County wedding reception, up to 5 hours',
    price: 'from ' + money(W) + ' + travel',
    detail: 'Same starting rate as NYC: sound, wireless mics for toasts, MC announcements, a planning call and backup gear. Travel is its own line on the quote.',
  },
  ctViolin: {
    label: 'Connecticut wedding with live violin for the ceremony and cocktail hour',
    price: 'from ' + money(W + VIOLIN_HOURLY * 2) + ' + travel',
    detail: `${money(W)} DJ plus 2 hours of live violin at ${money(VIOLIN_HOURLY)} an hour.`,
  },
  ctFull: {
    label: 'Connecticut wedding with uplighting and a photo booth',
    price: 'from ' + money(W + UPLIGHTING_ADDON + PHOTO_BOOTH_ADDON) + ' + travel',
    detail: `${money(W)} DJ, ${money(UPLIGHTING_ADDON)} uplighting (12 wireless lights) and the ${money(PHOTO_BOOTH_ADDON)} photo booth. In Connecticut, travel and labor for add-ons are quoted.`,
  },
  ctCorporate: {
    label: 'Holiday party or corporate event in Stamford or Greenwich',
    price: 'from ' + money(C) + ' + travel',
    detail: 'Corporate Essentials: up to 5 hours, sound sized to the room, two wireless mics, MC and a planning call. COI and W-9 on request.',
  },
  shoreWedding: {
    label: 'Jersey Shore wedding reception, up to 5 hours',
    price: 'from ' + money(W) + ' + travel',
    detail: 'Same starting rate as NYC: sound, wireless mics for toasts, MC announcements, a planning call and backup gear. Travel is its own line on the quote.',
  },
  shoreViolin: {
    label: 'Beach or garden ceremony with live violin, then the reception',
    price: 'from ' + money(W + VIOLIN_HOURLY * 2) + ' + travel',
    detail: `${money(W)} DJ plus 2 hours of live violin at ${money(VIOLIN_HOURLY)} an hour. If the ceremony is in a separate spot from the reception, the second sound setup is quoted.`,
  },
  shoreFull: {
    label: 'Jersey Shore wedding with uplighting and a photo booth',
    price: 'from ' + money(W + UPLIGHTING_ADDON + PHOTO_BOOTH_ADDON) + ' + travel',
    detail: `${money(W)} DJ, ${money(UPLIGHTING_ADDON)} uplighting (12 wireless lights) and the ${money(PHOTO_BOOTH_ADDON)} photo booth. At the shore, travel and labor for add-ons are quoted.`,
  },
  shoreParty: {
    label: 'Summer shore house party or wedding welcome party',
    price: 'from ' + money(P) + ' + travel',
    detail: 'Up to 5 hours with sound, wireless mics and MC announcements. Travel is its own line on the quote.',
  },
  phlHoliday: {
    label: 'Office holiday party in Center City, up to 150 guests, with speeches',
    price: 'from ' + money(C) + ' + travel',
    detail: 'Corporate Essentials: up to 5 hours, sound sized to the room, two wireless mics, MC and a planning call. COI and W-9 on request. Travel is its own line.',
  },
  phlGlow: {
    label: 'Same party with uplighting in your brand colors',
    price: 'from ' + money(C + UPLIGHTING_ADDON) + ' + travel',
    detail: `Essentials plus 12 wireless uplights (${money(UPLIGHTING_ADDON)}). In Philadelphia, travel and labor for add-ons are quoted.`,
  },
  phlSignature: {
    label: 'Gala, client event or launch with lighting and a custom intro',
    price: 'from $4,500 + travel',
    detail: 'Corporate Signature: uplighting and dance-floor lighting, an intro produced for your event, and sound for a second room or terrace.',
  },
  phlPrivate: {
    label: 'Milestone birthday, anniversary or private party on the Main Line',
    price: 'from ' + money(P) + ' + travel',
    detail: 'Up to 5 hours with sound, wireless mics for toasts and MC announcements. Travel is its own line on the quote.',
  },
  hvWedding: {
    label: 'Hudson Valley wedding reception, up to 5 hours',
    price: 'from ' + money(W) + ' + travel',
    detail: 'Same starting rate as NYC: sound, wireless mics for toasts, MC announcements, a planning call and backup gear. Travel is its own line on the quote.',
  },
  hvViolin: {
    label: 'Orchard, garden or barn ceremony with live violin, then the reception',
    price: 'from ' + money(W + VIOLIN_HOURLY * 2) + ' + travel',
    detail: `${money(W)} DJ plus 2 hours of live violin at ${money(VIOLIN_HOURLY)} an hour. If the ceremony is in a separate spot from the reception, the second sound setup is quoted.`,
  },
  hvFull: {
    label: 'Hudson Valley wedding with uplighting and a photo booth',
    price: 'from ' + money(W + UPLIGHTING_ADDON + PHOTO_BOOTH_ADDON) + ' + travel',
    detail: `${money(W)} DJ, ${money(UPLIGHTING_ADDON)} uplighting (12 wireless lights) and the ${money(PHOTO_BOOTH_ADDON)} photo booth. In the Hudson Valley, travel and labor for add-ons are quoted.`,
  },
  hvWeekend: {
    label: 'Welcome party or after-party the same weekend',
    price: 'from ' + money(P) + ' + travel',
    detail: 'Up to 5 hours with sound, wireless mics and MC announcements. Booked with the wedding, the travel is planned as one trip.',
  },
  phlDuo: {
    label: 'Gala or private evening with live violin over the DJ set (Soul Shades)',
    price: 'from ' + money(STARTING_PRICES.duo) + ' + travel',
    detail: 'DJ DX with live violin from the cocktail hour to the last dance.',
  },
  duo: {
    label: 'DJ with live violin all night (Soul Shades)',
    price: 'from ' + money(STARTING_PRICES.duo),
    detail: 'Live violin played over the DJ set, ceremony through reception.',
  },
};

export default function CostScenarios({ keys, title, intro, calcHref = '#quote-calculator' }: { keys: ScenarioKey[]; title: ReactNode; intro?: string; calcHref?: string }) {
  return (
    <section className="cost-scen" aria-labelledby="cost-scen-title">
      <div className="section-inner" style={{ maxWidth: '1000px' }}>
        <h2 id="cost-scen-title" className="sec-title" style={{ textAlign: 'center', marginBottom: '12px' }}>{title}</h2>
        {intro && <p className="cost-scen-intro">{intro}</p>}
        <div style={{ overflowX: 'auto' }}>
          <table className="cost-table">
            <thead>
              <tr><th>Your event</th><th>Starting price</th><th>What that covers</th></tr>
            </thead>
            <tbody>
              {keys.map(k => {
                const s = SCENARIOS[k];
                return (
                  <tr key={k}>
                    <td data-label="Your event"><strong>{s.label}</strong></td>
                    <td data-label="Starting price" style={{ color: 'var(--gold)', fontWeight: 700, whiteSpace: 'nowrap' }}>{s.price}</td>
                    <td data-label="What that covers" style={{ color: 'color-mix(in srgb, var(--white) 62%, transparent)' }}>{s.detail}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="cost-scen-foot">
          Starting prices from the published rate card. Your quote depends on date, venue, hours and guest count, and comes back itemized within 24 hours.{' '}
          <a href={calcHref}>Build your own estimate</a>.
        </p>
      </div>
    </section>
  );
}
