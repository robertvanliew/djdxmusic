import { useEffect, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform, useMotionValueEvent, type MotionValue } from 'motion/react';
import SiteNav from '../components/SiteNav';
import SiteFooter from '../components/SiteFooter';
import CreateForm from '../components/ShowCreateForm';
import DjGuide from '../components/DjGuide';
import NightDemo from '../components/NightDemo';
import '../show.css';
import '../liveshow.css';

// /live-run-of-show: a playable sample night (NightDemo), the Set Receipt scroll
// scene, and the free "create a live run of show" form.
// The receipt shown here is a labelled sample, not a real event.

const URL = 'https://djdxmusic.com/live-run-of-show';

const FAQ = [
  { q: 'What is a live run of show?', a: 'A run of show is the timeline of an event: doors, welcome, dinner, toasts, awards, dancing, last song. A live one is a link instead of a PDF. The planner edits it from a phone, and the DJ sees every change at the booth within seconds, with the time it was made.' },
  { q: 'Is the live run of show free?', a: 'Yes. Anyone planning an event can create one here, even without booking DJ DX. Clients who book DJ DX get one automatically when they send their music plan.' },
  { q: 'Can I use it if DJ DX is not my DJ?', a: 'Yes. Pick "Another DJ or band" when you create it, and send them the booth link. They see every change you make within seconds. If they use Serato DJ Pro, they type in their Serato username to show what is playing and send you a Set Receipt. On other software, they add a set list file after the event.' },
  { q: 'How does a DJ connect Serato to the run of show?', a: 'Open the History panel in Serato DJ Pro and click Start Live Playlist. Play a song, then open the playlist on serato.com, click Edit Details and set it to Public. On the booth screen, type your Serato username and click Connect. Songs can take a few minutes to appear.' },
  { q: 'Can I give the DJ a must-play and do-not-play list?', a: 'Yes. Your private edit page has a box for both lists. Type songs one at a time or paste a whole list. The DJ sees them at the booth, and the Set Receipt is checked against them. Only your edit link can change the lists.' },
  { q: 'What is a Set Receipt?', a: 'After the last song, DJ DX sends the client a list of every song played, in order, with time stamps from his DJ software, checked against their must-play and do-not-play lists. It shows which must-plays were hit and confirms that no do-not-play song was played.' },
  { q: 'How does DJ DX know what he played?', a: 'His DJ software, Serato DJ Pro, records each track as it plays and publishes it to a live playlist. The Set Receipt is built from that record, so it reflects what actually played, not what was planned.' },
  { q: 'Does the Set Receipt work at every venue?', a: 'It needs an internet connection at the DJ booth, usually a phone hotspot. If a venue has no signal, the set is still recorded and the receipt is sent after the event.' },
];

export default function LiveRunOfShow() {
  useEffect(() => {
    window.scrollTo(0, 0);
    // The booth screen links straight to #djs; wait for the scroll scenes to take their height
    const id = window.location.hash.slice(1);
    if (!id) return;
    const wait = window.setTimeout(() => document.getElementById(id)?.scrollIntoView(), 350);
    return () => window.clearTimeout(wait);
  }, []);
  const reduceMotion = !!useReducedMotion();
  // Starts as the still version, which is what the prerendered snapshot holds
  // (it is captured with reduced motion), so hydration matches; the effect
  // then switches desktop visitors to the scroll scenes.
  const [small, setSmall] = useState(true);
  useEffect(() => { const m = window.matchMedia('(max-width: 900px)'); const f = () => setSmall(m.matches); f(); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, []);
  // Scroll-linked 3D only where the scenes pin (desktop) and motion is allowed
  const reduce = reduceMotion || small;
  const schema = [
    { '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Live Run of Show', url: URL, applicationCategory: 'BusinessApplication', operatingSystem: 'Any, in a web browser', isAccessibleForFree: true, dateModified: '2027-01-01', featureList: ['Event timeline the planner edits from a phone', 'Booth screen that shows the DJ each change within seconds', 'Must-play and do-not-play lists', 'Guest song requests by QR code', 'Set Receipt of the songs played, checked against both lists'], offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' }, provider: { '@id': 'https://djdxmusic.com/#djdx' }, description: 'A free, shareable event timeline the planner edits from a phone and the DJ sees live at the booth, with timestamped changes.' },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: 'https://djdxmusic.com/' }, { '@type': 'ListItem', position: 2, name: 'Live Run of Show', item: URL }] },
  ];
  return (
    <>
      <Helmet>
        <title>Live Run of Show for Event Planners + DJ Set Receipt | DJ DX</title>
        <meta name="description" content="A free live run of show: edit the event timeline from your phone and the DJ sees each change at the booth. Plus a Set Receipt of every song played." />
        <link rel="canonical" href={URL} />
        <meta property="og:description" content="A free live run of show: edit the event timeline from your phone and the DJ sees each change at the booth. Plus a Set Receipt of every song played." />
        <meta property="og:title" content="Live Run of Show + Set Receipt | DJ DX" />
        <meta property="og:url" content={URL} />
        <meta property="og:type" content="website" />
        <meta property="og:image" content="https://djdxmusic.com/corporate-holiday-party-dj-manhattan-nyc.jpg" />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">{JSON.stringify(schema)}</script>
      </Helmet>
      <SiteNav />
      <main className="ls-main">
        <NightDemo>
          <h1>Change the night from your phone. <span>Get proof of every song.</span></h1>
          <p className="nd-lead">A free live run of show that reaches the DJ booth in seconds, and a Set Receipt that checks every song against your must-play and do-not-play lists.</p>
          <div className="ls-ctas">
            <a href="#create" className="btn-gold">Create a free run of show</a>
            <a href="#receipt" className="btn-ghost">See the Set Receipt</a>
          </div>
          <p className="nd-jump">Are you the DJ? <a href="#djs">Here is how to hook it up</a>.</p>
        </NightDemo>

        {/* A new key when the scroll scene takes over: no style from the still version may linger */}
        <ReceiptScene key={reduce ? 'still' : 'scroll'} reduce={reduce} />

        <section className="ls-sec" id="create">
          <div className="ls-inner ls-narrow">
            <p className="ls-over">Free tool</p>
            <h2 className="ls-h2">Create a live run of show</h2>
            <p className="ls-p">No account. You get a private edit link by email, plus a read-only booth link to send your DJ or any vendor.</p>
            <CreateForm quick />
          </div>
        </section>

        <DjGuide />

        <section className="ls-sec">
          <div className="ls-inner ls-narrow">
            <h2 className="ls-h2">Questions</h2>
            <p className="ls-p">Updated <time dateTime="2027-01-01">January 1, 2027</time></p>
            {FAQ.map(f => <div key={f.q} className="pl-faq"><h3>{f.q}</h3><p className="ls-p">{f.a}</p></div>)}
            <p className="ls-p">Every run of show also comes with a <Link to="/song-request-qr-code">song request QR card</Link> for your guests. Planning an office party? Start from a <Link to="/office-holiday-party-run-of-show">sample holiday party timeline</Link>.</p>
            <p className="ls-p">Booking DJ DX? Both tools are included. <Link to="/corporate-event-dj-nyc-nj-ct">Corporate events</Link> · <Link to="/wedding-dj-nyc-nj">Weddings</Link> · <Link to="/open-dates">Open dates</Link></p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

// ── Scene 2: the receipt prints and tips up toward you ───────────────────────
const SAMPLE = [
  ['00:00', 'Bill Withers - Lovely Day', ''],
  ['00:04', 'Earth, Wind & Fire - September', 'MUST-PLAY'],
  ['00:08', 'Whitney Houston - I Wanna Dance with Somebody', 'MUST-PLAY'],
  ['00:12', 'Mark Ronson feat. Bruno Mars - Uptown Funk', ''],
  ['00:16', 'Beyoncé - Crazy in Love', 'MUST-PLAY'],
  ['00:20', 'Crystal Waters - Gypsy Woman', ''],
];
function Counter({ to, progress, at }: { to: number; progress: MotionValue<number>; at: [number, number] }) {
  const v = useTransform(progress, at, [0, to]);
  const el = useRef<HTMLSpanElement>(null);
  // Straight to the DOM: no React render on every scroll frame
  useMotionValueEvent(v, 'change', x => { if (el.current) el.current.textContent = String(Math.round(x)); });
  return <span ref={el}>0</span>;
}
function ReceiptScene({ reduce }: { reduce: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const rotX = useTransform(scrollYProgress, [0, 0.4], [58, 0]);
  const y = useTransform(scrollYProgress, [0, 0.4], [120, 0]);
  // Paper 'prints' as a cover slides away: transform only, no repaint
  const cover = useTransform(scrollYProgress, [0.1, 0.7], [1, 0]);
  return (
    <section ref={ref} className="ls-scene" id="receipt" aria-label="How the Set Receipt works">
      <div className="ls-sticky ls-sticky-rev">
        <div className="ls-copy">
          <p className="ls-over">Set Receipt</p>
          <h2 className="ls-h2">Every DJ promises to follow the list. <span>DJ DX sends proof.</span></h2>
          <p className="ls-p">
            His DJ software records every track as it plays. After the last song, you get a receipt: every song in order with
            time stamps, each must-play marked as played, and a count of do-not-play songs played. The number you want to see
            there is zero.
          </p>
          <p className="ls-fine">Sample receipt shown. Needs an internet connection at the booth; with no signal, it arrives after the event.</p>
        </div>
        <div className="ls-stage">
          <motion.div className="ls-receipt" style={reduce ? undefined : { rotateX: rotX, y }}
            initial={false}>
            <p className="ls-r-head">SET RECEIPT <span>Sample</span></p>
            <div className="ls-r-stats">
              <div><b>{reduce ? 64 : <Counter to={64} progress={scrollYProgress} at={[0.3, 0.75]} />}</b><span>songs</span></div>
              <div><b>{reduce ? 12 : <Counter to={12} progress={scrollYProgress} at={[0.3, 0.75]} />}/12</b><span>must-plays</span></div>
              <div><b>0</b><span>do-not-plays</span></div>
            </div>
            <div className="ls-r-list">
              <ol>{SAMPLE.map(([t, s, tag]) => <li key={t}><time>{t}</time><span>{s}</span>{tag && <em>{tag}</em>}</li>)}</ol>
              {!reduce && <motion.div className="ls-r-cover" style={{ scaleY: cover }} aria-hidden="true" />}
            </div>
            <div className="ls-r-tear" aria-hidden="true" />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
