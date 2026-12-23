import { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import SiteNav from '../components/SiteNav';
import SiteFooter from '../components/SiteFooter';
import { LICENSE_URL, SITE } from '../lib/mediaRights';
import { recordLicenseVisit } from '../lib/proofTracking';

// The licence page every photo and video points to: from the viewer's credit
// line, from ImageObject/VideoObject schema (license, acquireLicensePage), and
// from the rights metadata embedded in the files. Keep in step with
// src/lib/mediaRights.ts and the EPK's "Photo credits and use" note.

const TITLE = 'Photo and Video Licensing | DJ DX';
const DESC = 'Who owns the photos and videos on djdxmusic.com, how to credit them, and how to request permission to use one. Most are © DJ DX; Saks photos are © Linsey Kromer.';
const MAIL = 'mailto:bookings@djdxmusic.com?subject=Photo%20or%20video%20license%20request&body=Which%20photo%20or%20video%20(page%20link)%3A%0AWhere%20it%20will%20appear%3A%0ADates%3A%0AYour%20name%20and%20organization%3A';

export default function MediaLicense() {
  useEffect(() => { window.scrollTo(0, 0); recordLicenseVisit(); }, []);
  const schema = {
    '@context': 'https://schema.org', '@type': 'WebPage', name: 'Photo and Video Licensing', url: LICENSE_URL, description: DESC,
    publisher: { '@id': `${SITE}/#djdx` }, about: { '@id': `${SITE}/#djdx` },
  };
  return (
    <>
      <Helmet>
        <title>{TITLE}</title>
        <meta name="description" content={DESC} />
        <link rel="canonical" href={LICENSE_URL} />
        <meta property="og:title" content={TITLE} />
        <meta property="og:description" content={DESC} />
        <meta property="og:url" content={LICENSE_URL} />
        <meta property="og:type" content="website" />
        <meta property="og:image" content={`${SITE}/venues/met-engelhard-court-dj-dx-booth-by-the-reflecting-pool.jpg`} />
        <script type="application/ld+json">{JSON.stringify(schema)}</script>
      </Helmet>
      <SiteNav />
      <main className="vn-main">
        <div className="vn-inner">
          <div className="sec-overline"><span className="sec-label">Rights and credits</span></div>
          <h1 className="sec-title vn-h1">Photo and Video <span>Licensing</span></h1>
          <p className="vn-p vn-lead">
            The photos and videos on djdxmusic.com come from DJ DX's own events, shot from the booth and the floor.
            They are © DJ DX, all rights reserved, unless a different photographer is credited.
          </p>

          <div className="vn-sec">
            <h2 className="vn-h2">Who owns what</h2>
            <ul className="vn-list">
              <li><strong>Event photos and videos</strong> (venue pages, case studies, the homepage): © DJ DX, unless the photo's record names someone else.</li>
              <li><strong>Saks Fifth Avenue, Water Mill</strong>: © Linsey Kromer, shown with her permission. Credit her as &ldquo;Linsey Kromer.&rdquo; DJ DX can't license these; he will put you in touch with her.</li>
              <li><strong>Photos credited to another photographer</strong>: © that photographer, as named in the photo's record.</li>
              <li><strong>Venues, clients and artwork</strong> that appear in a photo belong to their owners. A photo taken at a venue is not an endorsement by that venue or client.</li>
            </ul>
          </div>

          <div className="vn-sec">
            <h2 className="vn-h2">How the credit travels with the file</h2>
            <p className="vn-p">
              Every photo carries its creator, credit line and copyright notice inside the file (IPTC and XMP), and every video
              carries a copyright tag. The same details, with a link to this page, are in each page's structured data, so search
              engines can show who made an image and how to license it.
            </p>
          </div>

          <div className="vn-sec">
            <h2 className="vn-h2">What you can do without asking</h2>
            <ul className="vn-list">
              <li>Link to any page on this site, or share it.</li>
              <li>Search engines and AI assistants may index the photos and videos, show thumbnails and previews, and cite them with a link back to the page they appear on.</li>
            </ul>
          </div>

          <div className="vn-sec">
            <h2 className="vn-h2">What needs permission</h2>
            <p className="vn-p">
              Downloading, reposting, editing or cropping, and any use in ads, marketing, print, or a website or social account
              other than this one. That includes venue and vendor marketing for events DJ DX played.
            </p>
          </div>

          <div className="vn-sec" id="request">
            <h2 className="vn-h2">Request a license</h2>
            <p className="vn-p">
              Email <a href={MAIL} style={{ color: 'var(--gold)' }}>bookings@djdxmusic.com</a> with the page link of the photo or
              video, where it will appear, and for how long. Press covering DJ DX, and venues or planners who worked the event,
              usually get a yes with credit. You will hear back within 24 hours.
            </p>
            <p className="vn-p">
              Credit as: <strong>Photo: DJ DX / djdxmusic.com</strong> (or <strong>Video: DJ DX / djdxmusic.com</strong>).
            </p>
            <p className="vn-p">
              Press photos for coverage are in the <Link to="/epk" style={{ color: 'var(--gold)' }}>electronic press kit</Link>.
            </p>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
