// Published starting prices: the single source for the quote calculator, the
// instant estimate shown after an inquiry, and the AI agent. Keep in sync with
// public/pricing.txt and the corporate packages in src/data/packages.ts.
export const STARTING_PRICES = {
  wedding: 2800,
  corporate: 2800,
  private: 2800,
  sweet16: 1500,
  duo: 3500,
} as const;
export type PriceKey = keyof typeof STARTING_PRICES;
export const HAMPTONS_FLOOR = 3000;
// Live violin has no hourly rate. Any booking with violin is the Soul Shades
// duo and STARTS at STARTING_PRICES.duo, DJ and violin together (DJ DX, Dec 18
// 2026). Always word it as "starting at": it is never the full price.
// Flat-rate add-ons, approved by DJ DX on 2026-12-17. Keep in sync with
// public/pricing.txt (Add-Ons) and llms.txt.
export const UPLIGHTING_ADDON = 650;   // 12 wireless uplights in the client's colors
export const PHOTO_BOOTH_ADDON = 1100;  // attended photo booth, 3 hours, prints, props, backdrop

// Booking form event types -> price keys. Club nights and "Other" have no
// published rate, so no instant estimate is shown for them.
export const FORM_TYPE_TO_PRICE: Record<string, PriceKey | undefined> = {
  'Wedding': 'wedding',
  'Corporate Event / Holiday Party': 'corporate',
  'Private Party / Birthday': 'private',
  'Sweet 16 / Quinceañera / Mitzvah': 'sweet16',
  'Prom / School Dance': 'sweet16',
  'DJ + Live Violin (Soul Shades)': 'duo',
};
