/**
 * Post-build prerenderer — snapshots every route to static HTML.
 *
 * Why: the site is a Vite/React SPA. Without this step every URL serves an
 * empty <div id="root"> shell, so AI crawlers (GPTBot, ClaudeBot,
 * PerplexityBot, Bingbot) see zero content and Google receives duplicate
 * homepage metadata on all 30+ routes. This script boots the built app in
 * headless Chrome, waits for each route to render (react-helmet-async head
 * included), and writes the resulting HTML to dist/<route>/index.html.
 * Vercel serves those static files before the SPA rewrite kicks in, and the
 * React bundle still hydrates on top for interactivity.
 *
 * Runs automatically via the npm "postbuild" hook.
 */
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import { extname, join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Local builds use the full puppeteer package (bundled Chrome). Vercel build
// containers can't run that binary reliably, so there we launch
// @sparticuz/chromium (compiled for Amazon Linux) via puppeteer-core.
async function launchBrowser() {
  if (process.env.VERCEL) {
    const { default: chromium } = await import('@sparticuz/chromium');
    const { default: puppeteer } = await import('puppeteer-core');
    return puppeteer.launch({
      args: chromium.args,
      executablePath: await chromium.executablePath(),
      headless: true,
    });
  }
  const { default: puppeteer } = await import('puppeteer');
  return puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
  });
}

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const PORT = 4173 + Math.floor(Math.random() * 500);

// Routes mirror src/main.tsx. /admin is intentionally excluded (robots-blocked,
// login-gated). /thank-you is included so its noindex tag ships statically.
const STATIC_ROUTES = [
  '/photos', // first: its links add every /photos/<slug> page to the queue (see worker)
  '/videos', // same for every /videos/<slug> watch page
  '/',
  '/music',
  '/music/made-from-scratch',
  '/epk',
  '/pricing',
  '/terms',
  '/privacy',
  '/media-license',
  '/refunds',
  '/booking-policy',
  '/planners',
  '/plan',
  '/venues/santacruzan-festival-jersey-city',
  '/404',
  '/verified',
  '/confirm',
  '/venues',
  '/work',
  '/work/nautadutilh-620-loft-garden',
  '/work/saks-fifth-avenue-water-mill',
  '/how-to-hire-corporate-event-dj-nyc',
  '/prom-dj-nyc-nj',
  '/office-holiday-party-playlist',
  '/wedding-entrance-songs',
  '/last-dance-songs-wedding',
  '/cake-cutting-songs',
  '/wedding-do-not-play-list',
  '/sweet-16-songs',
  '/80s-90s-throwback-party-dj-nyc-nj',
  '/bilingual-dj-emcee-nyc-nj',
  '/open-dates',
  '/live-run-of-show',
  '/song-request-qr-code',
  '/office-holiday-party-budget-calculator',
  '/dj-proposal-for-planners',
  '/venues/the-met-engelhard-court',
  '/venues/hutong-nyc',
  '/venues/the-glasshouse-hells-kitchen',
  '/venues/the-argyle-chelsea',
  '/venues/620-loft-garden-rockefeller-center',
  '/venues/coral-house-baldwin-ny',
  '/venues/culture-lab-lic',
  '/office-party-music-poll',
  '/faq',
  '/contact',
  '/thank-you',
  '/news',
  '/corporate-event-dj-nyc-nj-ct',
  '/violin-dj-duo-nyc-nj',
  '/piano-dj-duo-nyc-nj',
  '/hamptons-luxury-dj',
  '/destination-wedding-dj',
  '/wedding-dj-nyc-nj',
  '/wedding-entertainment-package-nyc-nj',
  '/wedding-dj-cost-nyc',
  '/event-dj-cost-nyc-nj-ct',
  '/wedding-dj-manhattan-nyc',
  '/wedding-dj-long-island-ny',
  '/wedding-dj-connecticut',
  '/wedding-dj-jersey-shore',
  '/corporate-event-dj-philadelphia',
  '/wedding-dj-hudson-valley-ny',
  '/wedding-dj-northern-nj',
  '/wedding-dj-westchester-ny',
  '/afrobeats-amapiano-dj-nyc-nj',
  '/rb-hip-hop-dj-nyc-nj',
  '/dj-for-hire-nyc',
  '/new-years-eve-dj-nyc',
  '/holiday-party-dj-nyc-nj-ct',
  '/summer-party-dj-nyc-nj-ct',
  '/corporate-event-dj-jersey-city-nj',
  '/corporate-event-dj-brooklyn-ny',
  '/birthday-party-dj-nyc-nj',
  '/office-holiday-party-run-of-show',
  '/last-minute-dj-nyc',
  '/law-firm-finance-event-dj-nyc',
  '/museum-landmark-event-dj-nyc',
  '/dj-services-nyc-nj',
  '/store-opening-retail-event-dj-nyc',
  '/wedding-welcome-party-after-party-dj-nyc-nj',
  '/private-party-dj-nyc-nj',
  '/hip-hop-dj-nyc-nj',
  '/sweet-16-dj-nyc-nj',
  '/sweet-16-dj-hudson-valley-ny',
  '/rooftop-party-dj-nyc',
  '/rb-dj-nyc-nj',
  '/house-jersey-club-dj-nyc-nj',
];

// News slugs come from the data source so future posts prerender automatically.
function newsRoutes() {
  const src = readFileSync(join(ROOT, 'src', 'news.ts'), 'utf8');
  return [...src.matchAll(/slug:\s*['"]([^'"]+)['"]/g)].map(m => `/news/${m[1]}`);
}

const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.gif': 'image/gif', '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.woff': 'font/woff',
  '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.txt': 'text/plain',
  '.xml': 'application/xml', '.md': 'text/markdown', '.pdf': 'application/pdf',
};

// Minimal static server over dist with SPA fallback. /api/* 404s so client
// fetches fail fast and components fall back to bundled defaults.
function serveDist() {
  const shell = readFileSync(join(DIST, 'index.html'));
  const server = createServer(async (req, res) => {
    const url = new URL(req.url, `http://localhost:${PORT}`);
    if (url.pathname.startsWith('/api/')) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      return res.end('{"error":"no api during prerender"}');
    }
    const filePath = join(DIST, decodeURIComponent(url.pathname));
    if (existsSync(filePath) && extname(filePath)) {
      try {
        const body = await readFile(filePath);
        res.writeHead(200, { 'Content-Type': MIME[extname(filePath)] || 'application/octet-stream' });
        return res.end(body);
      } catch { /* fall through */ }
    }
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(shell);
  });
  return new Promise(ok => server.listen(PORT, () => ok(server)));
}

// Music poll links (/poll/:id, /poll/:id/results) are per-poll and can't be
// prerendered, so they'd otherwise fall back to dist/index.html - which by then
// is the prerendered HOMEPAGE, head tags and all. Slack/Teams/iMessage don't run
// JS, so a shared voting link would unfurl as the homepage card, and the page
// would carry the homepage's index,follow alongside its own noindex.
// Instead, vercel.json rewrites /poll/* to this: the untouched Vite shell (it
// has no title/robots/og tags) plus poll-specific preview tags. Must run before
// dist/index.html is overwritten below.
async function writePollShell() {
  const raw = await readFile(join(DIST, 'index.html'), 'utf8');
  const head = [
    '<title>Vote on the music | Office Party Music Poll by DJ DX</title>',
    '<meta name="description" content="Help pick the music for the office party. It takes under a minute, it\'s anonymous, and there\'s no sign-up." />',
    '<meta name="robots" content="noindex, nofollow" />',
    '<meta property="og:type" content="website" />',
    '<meta property="og:site_name" content="DJ DX" />',
    '<meta property="og:title" content="Vote on the music for the office party" />',
    '<meta property="og:description" content="Pick your top genres and request a song. Under a minute, anonymous, no sign-up." />',
    '<meta property="og:image" content="https://djdxmusic.com/og-image.jpg" />',
    '<meta name="twitter:card" content="summary_large_image" />',
  ].join('\n    ');
  if (!raw.includes('</head>')) throw new Error('prerender: no </head> in dist/index.html');
  await writeFile(join(DIST, 'poll-shell.html'), raw.replace('</head>', `    ${head}\n  </head>`));
  console.log('prerender: wrote dist/poll-shell.html');
  const showHead = ['<title>Run of Show | DJ DX</title>', '<meta name="robots" content="noindex, nofollow" />', '<meta name="referrer" content="no-referrer" />'].join('\n    ');
  await writeFile(join(DIST, 'show-shell.html'), raw.replace('</head>', `    ${showHead}\n  </head>`));
  console.log('prerender: wrote dist/show-shell.html');
  const liveHead = ["<title>What's playing | DJ DX</title>", '<meta name="robots" content="noindex, nofollow" />', '<meta name="referrer" content="no-referrer" />', '<meta property="og:title" content="What song is this? See what the DJ is playing" />', '<meta property="og:image" content="https://djdxmusic.com/og-image.jpg" />'].join('\n    ');
  await writeFile(join(DIST, 'live-shell.html'), raw.replace('</head>', `    ${liveHead}\n  </head>`));
  console.log('prerender: wrote dist/live-shell.html');
}

// Sitemap of the photo pages, each with its image (Google Images reads image:loc).
// Listed in robots.txt next to the main sitemap.
async function writePhotoSitemap(results) {
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const today = new Date().toISOString().slice(0, 10);
  const urls = [...results.entries()].filter(([r]) => r === '/photos' || r.startsWith('/photos/')).sort(([a], [b]) => a.localeCompare(b));
  if (!urls.length) return;
  const body = urls.map(([route, html]) => {
    const img = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1];
    return `  <url>\n    <loc>https://djdxmusic.com${route}</loc>\n    <lastmod>${today}</lastmod>\n` +
      (img && route !== '/photos' ? `    <image:image>\n      <image:loc>${esc(img)}</image:loc>\n    </image:image>\n` : '') + '  </url>';
  }).join('\n');
  await writeFile(join(DIST, 'sitemap-photos.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${body}\n</urlset>\n`);
  console.log(`prerender: wrote dist/sitemap-photos.xml (${urls.length} URLs)`);
}

// Video sitemap: one entry per watch page, read from its VideoObject.
async function writeVideoSitemap(results) {
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const urls = [...results.entries()].filter(([r]) => r.startsWith('/videos/')).sort(([a], [b]) => a.localeCompare(b));
  const entries = [];
  for (const [route, html] of urls) {
    let v;
    for (const m of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
      try { const d = [JSON.parse(m[1])].flat(); v = v ?? d.find(x => x['@type'] === 'VideoObject'); } catch { /* skip */ }
    }
    if (!v) continue;
    const secs = (v.duration || '').match(/PT(?:(\d+)M)?(?:(\d+)S)?/);
    const dur = secs ? (Number(secs[1] || 0) * 60 + Number(secs[2] || 0)) : 0;
    entries.push(`  <url>\n    <loc>https://djdxmusic.com${route}</loc>\n    <video:video>\n` +
      `      <video:thumbnail_loc>${esc([v.thumbnailUrl].flat()[0])}</video:thumbnail_loc>\n` +
      `      <video:title>${esc(v.name)}</video:title>\n` +
      `      <video:description>${esc(v.description)}</video:description>\n` +
      `      <video:content_loc>${esc(v.contentUrl)}</video:content_loc>\n` +
      (dur ? `      <video:duration>${dur}</video:duration>\n` : '') +
      (v.uploadDate ? `      <video:publication_date>${esc(v.uploadDate)}</video:publication_date>\n` : '') +
      `      <video:family_friendly>yes</video:family_friendly>\n` +
      `    </video:video>\n  </url>`);
  }
  if (!entries.length) return;
  await writeFile(join(DIST, 'sitemap-videos.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">\n${entries.join('\n')}\n</urlset>\n`);
  console.log(`prerender: wrote dist/sitemap-videos.xml (${entries.length} videos)`);
}

async function prerender() {
  if (!existsSync(join(DIST, 'index.html'))) {
    console.error('prerender: dist/index.html not found — run vite build first');
    process.exit(1);
  }

  await writePollShell();

  const routes = [...STATIC_ROUTES, ...newsRoutes()];
  const server = await serveDist();
  const browser = await launchBrowser();

  const results = new Map();
  const failures = [];
  const retried = new Set();
  const CONCURRENCY = 4;
  const queue = [...routes];

  async function worker() {
    const page = await browser.newPage();
    // Reduced motion keeps the scroll-reveal hook from hiding content
    // (opacity:0) in the captured HTML.
    await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    // Lets the app skip work that must not end up in the snapshot (e.g. the
    // homepage loads hero slides 3-19 only after load; see App.tsx).
    await page.evaluateOnNewDocument(() => { window.__PRERENDER = true; });
    // Keep prerender hits out of GA4 and skip heavy third-party embeds.
    await page.setRequestInterception(true);
    page.on('request', r => {
      const u = r.url();
      if (u.includes('googletagmanager.com') || u.includes('google-analytics.com') ||
          u.includes('youtube.com') || u.includes('youtube-nocookie.com') || u.includes('tiktok.com') ||
          u.includes('clarity.ms') || u.includes('facebook.net') || u.includes('facebook.com')) {
        return r.abort();
      }
      r.continue();
    });

    while (queue.length) {
      const route = queue.shift();
      try {
        await page.goto(`http://localhost:${PORT}${route}`, { waitUntil: 'networkidle2', timeout: 45000 });
        // Lazy routes resolve after the shell paints — wait for real content.
        await page.waitForFunction(
          () => (document.querySelector('#root')?.textContent?.length ?? 0) > 200,
          { timeout: 20000 },
        );
        // Drop the Clarity tag the inline snippet injected, or each page would load Clarity twice.
        const html = await page.evaluate(() => {
          document.querySelectorAll('script[src*="clarity.ms/tag"], script[src*="googletagmanager.com/gtag/js"], script[src*="facebook.net"], script[src*="tiktok.com"]').forEach(n => n.remove());
          document.querySelectorAll('noscript').forEach(n => { if (n.innerHTML.includes('facebook.com/tr')) n.remove(); });
          // React renders `Hey {name}` as two adjacent text nodes. Serialized HTML
          // merges them into one, and hydration then fails with a text mismatch.
          // React's own server output separates them with <!-- -->; do the same.
          const root = document.getElementById('root');
          if (root) {
            const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
            const pairs = [];
            for (let n = walker.nextNode(); n; n = walker.nextNode()) {
              if (/^(SCRIPT|STYLE|TEXTAREA|TITLE)$/.test(n.parentNode.nodeName)) continue;
              if (n.nextSibling && n.nextSibling.nodeType === Node.TEXT_NODE) pairs.push(n);
            }
            for (const n of pairs) n.parentNode.insertBefore(document.createComment(' '), n.nextSibling);
            // React sets `muted` as a DOM property, never an attribute, so the
            // snapshot loses it and hydration does not put it back. An unmuted
            // video is blocked from autoplaying, so the gallery loops sat on
            // their posters. Write the attribute so the HTML keeps it.
            root.querySelectorAll('video').forEach(v => { if (v.muted) v.setAttribute('muted', ''); });
            // Same for <select>: React sets `value` as a property, so the
            // snapshot had no `selected` option and browsers fell back to the
            // first enabled one ("Wedding"), even on corporate pages and while
            // React held a different value. Mark the chosen option.
            root.querySelectorAll('select').forEach(s => {
              [...s.options].forEach(o => o.toggleAttribute('selected', o.selected));
            });
            // Stamp the path so the app only hydrates a snapshot of the page it is on.
            root.setAttribute('data-prerendered', location.pathname);
            // The moment this snapshot was taken: date-driven parts (open
            // dates, years, "New" badges) hydrate against it. See src/lib/useNow.ts.
            root.setAttribute('data-now', String(Date.now()));
            // Every page except the homepage renders inside its own Suspense
            // boundary (lazy chunk). React's server markers let hydration keep
            // this HTML on screen until the chunk arrives, then adopt it.
            if (location.pathname !== '/') {
              root.insertBefore(document.createComment('$'), root.firstChild);
              // The boundary closes where the page ends: ToastProvider renders
              // its container after the routes, outside the page's boundary.
              const after = [...root.children].find(el => el.classList.contains('toast-container'));
              root.insertBefore(document.createComment('/$'), after || null);
            }
          }
          return '<!doctype html>\n' + document.documentElement.outerHTML;
        });
        results.set(route, html);
        // The photo archive lists every photo page; queue them (and count them as routes).
        if (route === '/photos' || route === '/videos') {
          const re = route === '/photos' ? /href="(\/photos\/[a-z0-9-]+)"/g : /href="(\/videos\/[a-z0-9-]+)"/g;
          for (const m of html.matchAll(re)) {
            if (!routes.includes(m[1])) { routes.push(m[1]); queue.push(m[1]); }
          }
        }
        console.log(`prerendered ${route} (${(html.length / 1024).toFixed(0)} KB)`);
      } catch (err) {
        // A page that times out under load gets one more try at the end of the queue.
        if (!retried.has(route)) { retried.add(route); queue.push(route); console.warn(`retrying ${route}: ${err.message}`); continue; }
        failures.push(route);
        console.error(`FAILED ${route}: ${err.message}`);
      }
    }
    await page.close();
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  await browser.close();
  server.close();

  // Flush after the crawl so overwriting dist/index.html can't poison the
  // SPA fallback that other routes were served from.
  for (const [route, html] of results) {
    const outFile = route === '/' ? join(DIST, 'index.html') : join(DIST, route.slice(1), 'index.html');
    await mkdir(dirname(outFile), { recursive: true });
    await writeFile(outFile, html);
  }

  console.log(`\nprerender: ${results.size}/${routes.length} routes written`);
  await writePhotoSitemap(results);
  await writeVideoSitemap(results);
  // Vercel serves dist/404.html, with a real 404 status, for any URL that has
  // no file (vercel.json has no catch-all rewrite). See src/pages/NotFound.tsx.
  if (existsSync(join(DIST, '404', 'index.html'))) {
    await writeFile(join(DIST, '404.html'), await readFile(join(DIST, '404', 'index.html')));
    console.log('prerender: wrote dist/404.html');
  }

  if (failures.length) {
    console.error(`prerender: failed routes: ${failures.join(', ')}`);
    process.exit(1);
  }
}

prerender().catch(err => { console.error(err); process.exit(1); });
