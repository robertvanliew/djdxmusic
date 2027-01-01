
import { Helmet } from 'react-helmet-async'

export default function Privacy() {

  return (
    <div style={{ background: 'var(--black)', minHeight: '100vh', color: 'var(--light)' }}>
      <Helmet>
        <title>Privacy Policy — DJ DX | FRANKPELLA LLC</title>
        <meta name="description" content="Privacy policy for djdxmusic.com. Learn how FRANKPELLA LLC collects, uses, and protects your information on the DJ DX website and music store." />
        <link rel="canonical" href="https://djdxmusic.com/privacy" />
        <meta property="og:title" content="Privacy Policy — DJ DX | FRANKPELLA LLC" />
        <meta property="og:description" content="Privacy policy for djdxmusic.com. Learn how FRANKPELLA LLC collects, uses, and protects your information on the DJ DX website and music store." />
        <meta property="og:url" content="https://djdxmusic.com/privacy" />
        <meta property="og:type" content="website" />
        <meta property="og:image" content="https://djdxmusic.com/og-image.jpg" />
        <meta name="twitter:card" content="summary_large_image" />
      </Helmet>
      <div style={{ maxWidth: '800px', margin: '0 auto', padding: '80px 24px 120px' }}>

        <button onClick={() => window.history.back()} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--gold)', fontSize: '14px', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '6px', marginBottom: '48px', opacity: 0.8, padding: 0 }}>
          ← Back
        </button>

        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 5vw, 3.5rem)', fontWeight: 700, color: 'var(--white)', marginBottom: '8px', lineHeight: 1.1 }}>
          Privacy Policy
        </h1>
        <p style={{ color: 'var(--gold)', fontSize: '14px', marginBottom: '56px', opacity: 0.7 }}>
          Last updated: January 1, 2027 &nbsp;·&nbsp; FRANKPELLA LLC
        </p>

        <LegalSection title="1. Introduction">
          <p>FRANKPELLA LLC ("we," "us," or "our") operates the DJ DX website and music store. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our Site or make a purchase. Please read this policy carefully. If you disagree with its terms, please discontinue use of the Site.</p>
        </LegalSection>

        <LegalSection title="2. Information We Collect">
          <p>We may collect the following types of information:</p>
          <p style={{ marginTop: '16px', fontWeight: 600, color: 'color-mix(in srgb, var(--white) 90%, transparent)' }}>Information You Provide Directly:</p>
          <ul style={{ paddingLeft: '24px', marginTop: '8px', lineHeight: 2 }}>
            <li>Email address (required for purchase and download delivery)</li>
            <li>Name (optional, provided at checkout)</li>
            <li>Payment information (processed directly by Stripe — we never see or store card details)</li>
          </ul>
          <p style={{ marginTop: '16px', fontWeight: 600, color: 'color-mix(in srgb, var(--white) 90%, transparent)' }}>Information Collected Automatically:</p>
          <ul style={{ paddingLeft: '24px', marginTop: '8px', lineHeight: 2 }}>
            <li>IP address and general location data</li>
            <li>Browser type and version</li>
            <li>Pages visited and time spent on the Site</li>
            <li>Referring URLs</li>
          </ul>
        </LegalSection>

        <LegalSection title="3. How We Use Your Information">
          <p>We use the information we collect to:</p>
          <ul style={{ paddingLeft: '24px', marginTop: '8px', lineHeight: 2 }}>
            <li>Process your purchase and deliver your digital download via email</li>
            <li>Send transactional emails related to your purchase</li>
            <li>Respond to customer support inquiries</li>
            <li>Improve the Site's functionality and user experience</li>
            <li>Comply with legal obligations</li>
            <li>Prevent fraud and unauthorized use</li>
          </ul>
          <p style={{ marginTop: '16px' }}>We do not sell, rent, or trade your personal information to third parties for marketing purposes.</p>
        </LegalSection>

        <LegalSection title="4. Third-Party Services">
          <p>We work with the following trusted third-party services that may process your data:</p>
          <ul style={{ paddingLeft: '24px', marginTop: '8px', lineHeight: 2 }}>
            <li><strong style={{ color: 'color-mix(in srgb, var(--white) 90%, transparent)' }}>Stripe</strong> — Payment processing. Stripe processes all payment data in accordance with PCI-DSS standards. See <a href="https://stripe.com/privacy" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--gold)' }}>Stripe's Privacy Policy</a>.</li>
            <li><strong style={{ color: 'color-mix(in srgb, var(--white) 90%, transparent)' }}>Resend</strong> — Transactional email delivery for purchase confirmations and download links.</li>
            <li><strong style={{ color: 'color-mix(in srgb, var(--white) 90%, transparent)' }}>Cloudflare</strong> — Infrastructure, security, and file storage (R2). Your audio files are stored securely in Cloudflare R2 with time-limited access links.</li>
            <li><strong style={{ color: 'color-mix(in srgb, var(--white) 90%, transparent)' }}>Vercel</strong> — Website hosting and serverless infrastructure.</li>
            <li><strong style={{ color: 'color-mix(in srgb, var(--white) 90%, transparent)' }}>Upstash</strong> — Database storage for Office Party Music Poll settings and anonymous vote tallies.</li>
            <li><strong style={{ color: 'color-mix(in srgb, var(--white) 90%, transparent)' }}>Apple</strong> — Song search, album covers and 30-second previews in our song tools. When you search for a song or play a preview, your browser sends the search words and your IP address directly to Apple.</li>
          </ul>
        </LegalSection>

        <LegalSection title="5. Data Retention">
          <p>We retain your email address and purchase records for as long as necessary to fulfill the purposes outlined in this policy, including providing customer support and complying with legal obligations. You may request deletion of your data at any time by contacting us at <a href="mailto:privacy@djdxmusic.com" style={{ color: 'var(--gold)' }}>privacy@djdxmusic.com</a>.</p>
        </LegalSection>

        <LegalSection title="5a. Office Party Music Poll">
          <p><strong style={{ color: 'color-mix(in srgb, var(--white) 90%, transparent)' }}>Planners.</strong> When you create a music poll we collect your name and work email, and optionally your company, event type, event date, headcount, and location. We use these to run your poll, email you your voting and private results links (if you ask us to), and follow up about your event. Event tips are only sent if you tick that separate box. Your results link is protected by a private key; we store only a scrambled (hashed) version of it.</p>
          <p style={{ marginTop: '12px' }}><strong style={{ color: 'color-mix(in srgb, var(--white) 90%, transparent)' }}>Voters.</strong> Voting is anonymous. We collect only the music answers you submit (genres, eras, energy level, and any song titles you type). We do not ask for your name or email. To limit duplicate votes, your browser stores a small "already voted" flag, and our server keeps a one-way hash of your network address and browser type that cannot be turned back into either.</p>
          <p style={{ marginTop: '12px' }}><strong style={{ color: 'color-mix(in srgb, var(--white) 90%, transparent)' }}>Retention.</strong> Polls close automatically 60 days after they are created, or earlier if the planner closes them. Poll settings and vote data are deleted automatically 180 days after the poll closes. A copy of the planner's contact details is kept as a business inquiry.</p>
        </LegalSection>

        <LegalSection title="6. Cookies and Tracking">
          <p>Our Site may use cookies and similar tracking technologies to enhance your browsing experience. Essential cookies are required for core functionality. You can control non-essential cookies through your browser settings. We use the Meta Pixel, which sets cookies, to measure our Facebook and Instagram ads and to show ads to people who have visited the Site. Meta processes this data as described in the <a href="https://www.facebook.com/privacy/policy/" target="_blank" rel="noopener noreferrer">Meta Privacy Policy</a>.</p>
          <p>When you visit, your browser remembers how you found the Site: the website that sent you, any campaign tags in the link, the first page you opened, and the date. We keep this for your first and most recent visits, for up to 12 months, and it is sent to us only if you send a booking inquiry. If your browser sends a Global Privacy Control signal, nothing is stored and only the current page visit is used.</p>
          <p>We use Microsoft Clarity to understand how visitors use the Site, through anonymized usage data such as clicks, scrolling and page heatmaps, and session replays. Text typed into forms is masked and is not recorded. Clarity uses cookies and similar technologies; Microsoft processes this data as described in the <a href="https://privacy.microsoft.com/privacystatement" target="_blank" rel="noopener noreferrer">Microsoft Privacy Statement</a>.</p>
        </LegalSection>

        <LegalSection title="7. Security">
          <p>We implement commercially reasonable technical and organizational measures to protect your personal information. All data is transmitted over HTTPS. Payment data is handled exclusively by Stripe and never touches our servers. Download links are time-limited and cryptographically signed to prevent unauthorized access.</p>
        </LegalSection>

        <LegalSection title="8. Your Rights">
          <p>Depending on your jurisdiction, you may have the right to:</p>
          <ul style={{ paddingLeft: '24px', marginTop: '8px', lineHeight: 2 }}>
            <li>Access the personal data we hold about you</li>
            <li>Request correction of inaccurate data</li>
            <li>Request deletion of your data</li>
            <li>Opt out of marketing communications</li>
            <li>Lodge a complaint with a supervisory authority (for EU/UK residents)</li>
          </ul>
          <p style={{ marginTop: '16px' }}>To exercise any of these rights, contact us at <a href="mailto:privacy@djdxmusic.com" style={{ color: 'var(--gold)' }}>privacy@djdxmusic.com</a>.</p>
        </LegalSection>

        <LegalSection title="9. Children's Privacy">
          <p>Our Site is not directed to children under the age of 13. We do not knowingly collect personal information from children under 13. If you believe a child has provided us with personal information, please contact us immediately.</p>
        </LegalSection>

        <LegalSection title="10. Changes to This Policy">
          <p>We may update this Privacy Policy periodically. Changes will be reflected by the updated date at the top of this page. Your continued use of the Site after any changes constitutes your acceptance of the revised policy.</p>
        </LegalSection>

        <LegalSection title="11. Contact">
          <p>For any privacy-related questions or requests, please contact FRANKPELLA LLC at:</p>
          <p style={{ marginTop: '12px' }}>
            <a href="mailto:privacy@djdxmusic.com" style={{ color: 'var(--gold)' }}>privacy@djdxmusic.com</a>
          </p>
        </LegalSection>

      </div>
    </div>
  )
}

function LegalSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: '40px' }}>
      <h2 style={{
        fontFamily: 'var(--font-display)',
        fontSize: '1.1rem',
        fontWeight: 600,
        color: 'var(--gold)',
        marginBottom: '12px',
        letterSpacing: '0.02em',
        textTransform: 'uppercase',
      }}>
        {title}
      </h2>
      <div style={{ fontSize: '15px', lineHeight: 1.8, color: 'color-mix(in srgb, var(--white) 75%, transparent)' }}>
        {children}
      </div>
      <div style={{ height: '1px', background: 'color-mix(in srgb, var(--white) 6%, transparent)', marginTop: '40px' }} />
    </div>
  )
}
