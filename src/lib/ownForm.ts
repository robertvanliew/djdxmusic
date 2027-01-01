// Pages built to turn a visitor into an inquiry on the spot. They carry their own
// short form (#booking, where the booking links go without JavaScript), and the
// holiday confetti and greeting stay off. With JavaScript, every booking button
// opens the booking pop-up, as on the rest of the site (BookingHost.tsx).
const PAGES = ['/venues/the-met-engelhard-court'];
export const hasOwnForm = (path: string) => PAGES.includes(path.replace(/\/+$/, ''));
