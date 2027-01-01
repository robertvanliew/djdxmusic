import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import SiteNav from '../components/SiteNav';
import SiteFooter from '../components/SiteFooter';
import StickyMobileCTA from '../components/StickyMobileCTA';
import AuthorBio from '../components/AuthorBio';
import BookingForm from '../components/BookingForm';
import ShowCreateForm from '../components/ShowCreateForm';
import CardScene, { GuestCard } from '../components/CardScene';
import { MoreTools, Questions, ToolSection } from '../components/ToolPage';
import '../liveshow.css';
import '../tools.css';
import '../qrcard.css';

// /song-request-qr-code: the public, indexable explainer for the guest QR page
// (/live/:id, noindex). Creating one makes a live run of show; the QR card is
// printed from its edit or booth link. The phone preview is a labelled sample.

const URL = 'https://djdxmusic.com/song-request-qr-code';
const TITLE = 'Song Request QR Code for Weddings & Events (Free) | DJ DX';
const DESC = 'A free QR card for your event: guests scan to see what song is playing, save it to Spotify or Apple Music, request songs and get the set list after.';

const FAQ = [
  { q: 'Is the song request QR code free?', a: 'Yes. It is part of the free live run of show from DJ DX. Create one below, open your link, and print the table card. You do not need to book DJ DX to use it.' },
  { q: 'Do guests need to download an app?', a: 'No. The QR code opens a web page in the phone camera. Guests see the song that is playing, tap to open it in Spotify or Apple Music, and can send a request if you have requests turned on.' },
  { q: 'How does the page know what song is playing?', a: 'It reads the DJ\'s Serato DJ Pro Live Playlist, which records each track as it plays. DJ DX sets this up for every event he plays. If your DJ uses Serato, they paste their public Live Playlist link on the booth screen. Song requests and the set list email work either way.' },
  { q: 'Can I turn song requests off?', a: 'Yes. Requests are off until you or the DJ switch them on. Many office parties and galas leave them off and use the page only for "what song is this?" and the set list.' },
  { q: 'Will guests see our company or couple\'s name?', a: 'Only if you choose to. Guests see "Live set" and the date unless you type a different name for the guest page. The page is private: it is not listed on Google and only people with the QR code can open it.' },
  { q: 'What do guests get after the event?', a: 'When the DJ sends the Set Receipt after the last song, the same QR link turns into the full set list, every song in order. Guests who left their email get it once, with links to save each song. Their addresses are not kept or added to any list.' },
];

export default function SongRequestQR() {
  // A phone that scans the sample card lands on #guest, the sample guest page
  useEffect(() => { if (window.location.hash !== '#guest') window.scrollTo(0, 0); else document.getElementById('guest')?.scrollIntoView(); }, []);
  const [name, setName] = useState('');
  const schema = [
    { '@context': 'https://schema.org', '@type': 'Service', serviceType: 'Free online planning tool', name: 'Song Request QR Code', url: URL, offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' }, provider: { '@id': 'https://djdxmusic.com/#djdx' }, description: 'A free printable QR card for events. Guests see the song the DJ is playing, save it to Spotify or Apple Music, send song requests and get the full set list after the event.' },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://djdxmusic.com/' },
      { '@type': 'ListItem', position: 2, name: 'Live Run of Show', item: 'https://djdxmusic.com/live-run-of-show' },
      { '@type': 'ListItem', position: 3, name: 'Song Request QR Code', item: URL },
    ] },
  ];
  return (
    <>
      <Helmet>
        <title>{TITLE}</title>
        <meta name="description" content={DESC} />
        <link rel="canonical" href={URL} />
        <meta property="og:title" content="Song Request QR Code for Weddings & Events | DJ DX" />
        <meta property="og:description" content={DESC} />
        <meta property="og:url" content={URL} />
        <meta property="og:type" content="website" />
        <meta property="og:image" content="https://djdxmusic.com/epk-hero.jpg" />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">{JSON.stringify(schema)}</script>
      </Helmet>
      <SiteNav />
      <main className="tl">
        <div className="tl-hero tl-sky-bar qr-hero">
          <div className="tl-in qr-in">
            <div className="qr-copy">
              <nav className="tl-crumbs" aria-label="Breadcrumb"><Link to="/live-run-of-show">Live Run of Show</Link> / Song Request QR Code</nav>
              <h1>Song request QR code <span>for weddings and events</span></h1>
              <p className="tl-lead">
                Put one card on the bar or the DJ booth. Guests scan it to see what song is playing, save it to Spotify or Apple Music
                in one tap, send a request, and get the full set list after the last song. No app, no sign-up.
              </p>
              <label className="qr-name">Name on your card
                <input value={name} maxLength={80} autoComplete="off" placeholder="Maya and Jordan's wedding" onChange={e => setName(e.target.value)} />
              </label>
              <a href="#create" className="tl-btn">Make my QR card, free</a>
              <p className="qr-note">Leave the name empty to keep the event private. Guests then see "Live set".</p>
            </div>
            <CardScene name={name.trim()} />
          </div>
        </div>

        <div className="tl-in">
          <ol className="qr-night" aria-label="How it works">
            <li><time>Before the event</time><h3>Create it below</h3><p>Event name, date and your email. You get a private link to your live run of show.</p></li>
            <li><time>At setup</time><h3>Print the table card</h3><p>Your link has a QR code and a one-tap print button. Put it on the booth, the bar or each table.</p></li>
            <li><time>While the music plays</time><h3>Guests scan</h3><p>They see the song playing now and the last few, and can request songs if you switch requests on.</p></li>
            <li><time>After the last song</time><h3>It becomes the set list</h3><p>The same QR link shows every song from the night, and guests who asked get it by email.</p></li>
          </ol>

          <section className="qr-why">
            <div>
              <h2>"What was that song around 10:40?"</h2>
              <p>
                At every party someone walks up to the booth to ask what song is playing. Usually it is the one record the room went
                loudest for. With the card, they find it themselves, save it, and the DJ keeps mixing. Afterward, the set list has it
                in the order it played.
              </p>
              <p>
                For the host, requests arrive on the DJ's booth screen instead of over their shoulder, and you decide whether requests
                are on at all. Office parties often leave them off. Weddings often turn them on after dinner.
              </p>
            </div>
            <div className="qr-list">
              <h3>Set list <span>Sample</span></h3>
              <ol>
                <li><time>2:32</time><span><b>September</b>Earth, Wind &amp; Fire</span></li>
                <li><time>2:36</time><span><b>Crazy in Love</b>Beyoncé</span></li>
                <li className="is-it"><time>2:40</time><span><b>Gypsy Woman</b>Crystal Waters</span></li>
                <li><time>2:45</time><span><b>Uptown Funk</b>Mark Ronson, Bruno Mars</span></li>
              </ol>
              <p>Times count from the first song. Music started at 8 PM, so 2:40 is 10:40.</p>
            </div>
          </section>

          <section className="qr-make" id="create">
            <div>
              <h2>Create your song request QR code</h2>
              <p>Free. Works with DJ DX or any DJ. Your QR card and the requests switch are on the page this opens.</p>
              <ShowCreateForm idp="sq" cta="Create my QR card" source="song-request-qr" guestTitle={name} />
            </div>
            <GuestCard name={name.trim()} />
          </section>

          <ToolSection id="faq" title="Questions"><Questions items={FAQ} /></ToolSection>
          <MoreTools here="/song-request-qr-code" />
        </div>
      </main>

      <section id="booking" className="booking" style={{ padding: '80px 24px' }}>
        <div className="section-inner">
          <div className="booking-layout">
            <div className="booking-left">
              <h2 className="sec-title">Want a DJ who <span>sets it all up?</span></h2>
              <p style={{ color: 'color-mix(in srgb, var(--white) 55%, transparent)', lineHeight: 1.8, marginTop: '16px' }}>
                Every DJ DX event includes the guest QR card, the live run of show and a Set Receipt of every song played. Send your date and you hear back within 24 hours.
              </p>
            </div>
            <div className="booking-right">
              <BookingForm formName="song_request_qr" />
            </div>
          </div>
        </div>
      </section>
      <AuthorBio />
      <StickyMobileCTA formName="song_request_qr_sticky" label="Check My Date" />
      <SiteFooter />
    </>
  );
}
