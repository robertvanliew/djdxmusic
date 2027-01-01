import type { ToolIconName } from '../data/tools';

// One drawn mark per free tool: the object that tool is built around, in the
// colors of the run of show's evening sky.
const INK = '#f6f2e8', PALE = '#f5e5a8', DARK = '#0a0805';
const BG: Record<ToolIconName, string> = { show: '#a04a26', qr: '#3e328e', poll: '#702e74', price: '#225c8a', budget: '#a0344a', timeline: '#8a5a1c', date: '#226070', playlist: '#702e74', entrance: '#a04a26', last: '#3e328e', dnp: '#2a2520' };

const ART: Record<ToolIconName, React.ReactNode> = {
  show: <><path d="M7 26h26" stroke={INK} strokeWidth="2" strokeLinecap="round" /><path d="M10 22v-3M14 22V14M18 22v-6M22 22V11M26 22v-8M30 22v-4" stroke={PALE} strokeWidth="2.4" strokeLinecap="round" /><path d="M20 8v22" stroke={INK} strokeWidth="1.6" /></>,
  qr: <><rect x="10" y="7" width="20" height="26" rx="2" fill={INK} /><path d="M14 12h5v5h-5zM21 12h5v5h-5zM14 19h5v5h-5z" fill={DARK} /><path d="M21 19h2v2h-2zM24 22h2v2h-2zM14 27h12v1.600H14z" fill={DARK} /></>,
  poll: <><rect x="8" y="10" width="24" height="5" rx="1.5" fill={PALE} /><rect x="8" y="17.5" width="16" height="5" rx="1.5" fill={INK} opacity=".85" /><rect x="8" y="25" width="10" height="5" rx="1.5" fill={INK} opacity=".55" /></>,
  price: <><path d="M9 20.5 20.5 9H31v10.500L19.5 31z" fill={INK} /><circle cx="26.5" cy="13.5" r="2" fill={DARK} /><path d="m16 21 5 5M19 18l3.5 3.5" stroke={DARK} strokeWidth="1.8" strokeLinecap="round" /></>,
  budget: <><path d="M11 7h18v26l-3-2-3 2-3-2-3 2-3-2-3 2z" fill={INK} /><path d="M14.5 13h7M14.5 17h5M14.5 21h6" stroke={DARK} strokeWidth="1.7" /><path d="M24 13h2M24 17h2M24 21h2M14.5 26H26" stroke={DARK} strokeWidth="1.7" /></>,
  timeline: <><path d="M12 9v22" stroke={INK} strokeWidth="1.8" /><circle cx="12" cy="11" r="2.8" fill={PALE} /><circle cx="12" cy="20" r="2.8" fill={INK} /><circle cx="12" cy="29" r="2.8" fill={INK} /><path d="M18 11h13M18 20h9M18 29h11" stroke={INK} strokeWidth="2.2" strokeLinecap="round" /></>,
  date: <><rect x="8" y="10" width="24" height="22" rx="2.5" fill={INK} /><path d="M8 16h24" stroke={DARK} strokeWidth="1.8" /><path d="M14 7v5M26 7v5" stroke={INK} strokeWidth="2.4" strokeLinecap="round" /><circle cx="25" cy="25" r="3.6" fill="#b0452a" /></>,
  playlist: <><circle cx="20" cy="20" r="12.5" fill={DARK} /><circle cx="20" cy="20" r="9" fill="none" stroke={INK} strokeOpacity=".3" /><circle cx="20" cy="20" r="4.6" fill={PALE} /><circle cx="20" cy="20" r="1.2" fill={DARK} /></>,
  entrance: <><rect x="8" y="12" width="5" height="20" fill={INK} /><rect x="14" y="7" width="6" height="25" fill={PALE} /><rect x="21" y="12" width="5" height="20" fill="#3e328e" /><rect x="27" y="12" width="5" height="20" fill={INK} opacity=".8" /></>,
  last: <><path d="M25 8.500a12 12 0 1 0 7 17A10 10 0 0 1 25 8.500z" fill={PALE} /><circle cx="29" cy="13" r="1.3" fill={INK} /><circle cx="33" cy="19" r="1" fill={INK} /></>,
  dnp: <><circle cx="20" cy="20" r="12" fill="#14110c" stroke={INK} strokeOpacity=".4" /><circle cx="20" cy="20" r="4.2" fill={INK} /><path d="m9 31 22-22" stroke="#ef7a55" strokeWidth="3.2" strokeLinecap="round" /></>,
};

export default function ToolIcon({ name, size = 40 }: { name: ToolIconName; size?: number }) {
  return <svg className="ti" viewBox="0 0 40 40" width={size} height={size} aria-hidden="true"><rect width="40" height="40" rx="9" fill={BG[name]} />{ART[name]}</svg>;
}
