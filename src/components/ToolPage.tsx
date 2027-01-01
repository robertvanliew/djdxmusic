import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import ToolIcon from './ToolIcon';
import { ALL_TOOLS } from '../data/tools';

// Shared frame for the free tool pages: the section layout under the tool, and
// the strip of other tools. The tool itself is each page's own.

export function ToolSection({ id, title, children, className = '' }: { id?: string; title: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`tl-sec ${className}`} id={id}>
      <h2>{title}</h2>
      <div className="tl-body">{children}</div>
    </section>
  );
}

/** Advice written as "Do this. Here is why." The first sentence leads. */
export function Advice({ items }: { items: string[] }) {
  return (
    <ul className="tl-advice">
      {items.map(t => { const n = t.indexOf('. ') + 1; return <li key={t.slice(0, 24)}><strong>{t.slice(0, n)}</strong> {t.slice(n + 1)}</li>; })}
    </ul>
  );
}

export function Questions({ items }: { items: { q: string; a: string }[] }) {
  return <div className="tl-faq">{items.map(f => <div key={f.q}><h3>{f.q}</h3><p>{f.a}</p></div>)}</div>;
}

export function MoreTools({ here }: { here: string }) {
  return (
    <nav className="tl-more" aria-label="More free tools">
      <h2>More free tools</h2>
      <ul>{ALL_TOOLS.filter(t => t.to !== here).map(t => (
        <li key={t.to}><Link to={t.to} onClick={() => { if (!t.to.includes('#')) window.scrollTo(0, 0); }}><ToolIcon name={t.icon} /><span><b>{t.label}</b>{t.line}</span></Link></li>
      ))}</ul>
    </nav>
  );
}
