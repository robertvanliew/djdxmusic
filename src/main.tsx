import { StrictMode, lazy as reactLazy, Suspense, useRef, useState, type ComponentType } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, useLocation, createRoutesFromChildren, matchRoutes } from 'react-router-dom'
import { useEffect } from 'react'
import { HelmetProvider } from 'react-helmet-async'
import './index.css'
import './news.css'
import './poll.css'
import './nav.css'
import './service.css'
import './plan.css'
import App from './App.tsx'
import { CartProvider } from './components/CartContext.tsx'
import { PlayerProvider } from './components/PlayerContext.tsx'
import { ToastProvider } from './components/Toast.tsx'
import BookingHost from './components/BookingHost.tsx'
import PhotoViewerBoot from './components/PhotoViewerBoot.tsx'
import HolidayBoot from './components/HolidayBoot.tsx'
import { trackPageView } from './lib/analytics.ts'
import { initTrackingPixelsDeferred } from './lib/pixels.ts'
import { captureAiReferral } from './lib/aiReferral.ts'
import { captureVisit } from './lib/visitSource.ts'
import { initDateFields } from './lib/dateFields.ts'

// /plan links carry the client's name and date in the query string. An inline
// script in index.html already moved it into window.__planQuery before Google
// Analytics loaded; this is the fallback. The ad pixels stay off that page
// entirely (no tracking of who a client is or what they type).
const isPlan = window.location.pathname.replace(/\/+$/, '') === '/plan'
if (isPlan && window.location.search) {
  ;(window as unknown as { __planQuery?: string }).__planQuery = window.location.search
  window.history.replaceState(window.history.state, '', window.location.pathname)
}
// Not during prerender: Meta's tags were being baked into the saved HTML with
// domain=localhost, loading at page start and throwing console errors.
if (!isPlan && !(window as Window & { __PRERENDER?: boolean }).__PRERENDER) initTrackingPixelsDeferred()
captureAiReferral()
captureVisit()
if (!(window as Window & { __PRERENDER?: boolean }).__PRERENDER) initDateFields()

// Lazy load all non-home routes — they only download when first visited.
// Each lazy page carries its own Suspense boundary (it used to be one boundary
// around <Routes>), so the homepage sits outside any boundary and can hydrate
// the prerendered HTML instead of throwing it away and redrawing it.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function lazy<P extends Record<string, any>>(factory: () => Promise<{ default: ComponentType<P> }>) {
  // Once preloaded, the page renders directly, so hydration never suspends on it.
  let loaded: ComponentType<P> | null = null
  const load = () => factory().then(m => { loaded = m.default; return m })
  const Page = reactLazy(load)
  function LazyPage(props: P) {
    // Chosen once per mount, so a chunk that finishes loading later never
    // swaps the component type (which would remount the page).
    const [C] = useState<ComponentType<P>>(() => loaded || Page)
    return <Suspense fallback={<FirstLoadFallback />}><C {...props} /></Suspense>
  }
  LazyPage.preload = load
  return LazyPage
}
const EPK        = lazy(() => import('./pages/EPK.tsx'))
const Admin      = lazy(() => import('./pages/Admin.tsx'))
const Terms      = lazy(() => import('./pages/Terms.tsx'))
const Privacy    = lazy(() => import('./pages/Privacy.tsx'))
const MediaLicense = lazy(() => import('./pages/MediaLicense.tsx'))
const Planners   = lazy(() => import('./pages/Planners.tsx'))
const HolidayPlaylist = lazy(() => import('./pages/HolidayPlaylist.tsx'))
const SongFinder = lazy(() => import('./pages/SongFinder.tsx'))
const Refunds    = lazy(() => import('./pages/Refunds.tsx'))
const BookingPolicy = lazy(() => import('./pages/BookingPolicy.tsx'))
const OfficePartyPoll = lazy(() => import('./pages/OfficePartyPoll.tsx'))
const PollVote = lazy(() => import('./pages/PollVote.tsx'))
const PollResults = lazy(() => import('./pages/PollResults.tsx'))
const Music      = lazy(() => import('./pages/Music.tsx'))
const Album      = lazy(() => import('./pages/Album.tsx'))
const Pricing    = lazy(() => import('./pages/Pricing.tsx'))
const Corporate  = lazy(() => import('./pages/seo/Corporate.tsx'))
const ViolinDJ   = lazy(() => import('./pages/seo/ViolinDJ.tsx'))
const Hamptons   = lazy(() => import('./pages/seo/Hamptons.tsx'))
const PianoDJ    = lazy(() => import('./pages/seo/PianoDJ.tsx'))
const DestinationDJ = lazy(() => import('./pages/seo/DestinationDJ.tsx'))
const WeddingDJ  = lazy(() => import('./pages/seo/WeddingDJ.tsx'))
const WeddingPackage = lazy(() => import('./pages/seo/WeddingPackage.tsx'))
const WeddingDJManhattan   = lazy(() => import('./pages/seo/WeddingDJManhattan.tsx'))
const WeddingDJLongIsland  = lazy(() => import('./pages/seo/WeddingDJLongIsland.tsx'))
const WeddingDJConnecticut = lazy(() => import('./pages/seo/WeddingDJConnecticut.tsx'))
const WeddingDJJerseyShore = lazy(() => import('./pages/seo/WeddingDJJerseyShore.tsx'))
const CorporatePhiladelphia = lazy(() => import('./pages/seo/CorporatePhiladelphia.tsx'))
const WeddingDJHudsonValley = lazy(() => import('./pages/seo/WeddingDJHudsonValley.tsx'))
const WeddingDJNorthernNJ  = lazy(() => import('./pages/seo/WeddingDJNorthernNJ.tsx'))
const WeddingDJWestchester = lazy(() => import('./pages/seo/WeddingDJWestchester.tsx'))
const AfrobeatsDJ = lazy(() => import('./pages/seo/AfrobeatsDJ.tsx'))
const RBHipHopDJ  = lazy(() => import('./pages/seo/RBHipHopDJ.tsx'))
const DJForHireNYC = lazy(() => import('./pages/seo/DJForHireNYC.tsx'))
const NewYearsEveDJ = lazy(() => import('./pages/seo/NewYearsEveDJ.tsx'))
const HolidayPartyDJ = lazy(() => import('./pages/seo/HolidayPartyDJ.tsx'))
const SummerPartyDJ = lazy(() => import('./pages/seo/SummerPartyDJ.tsx'))
const CorporateJerseyCity = lazy(() => import('./pages/seo/CorporateJerseyCity.tsx'))
const CorporateBrooklyn = lazy(() => import('./pages/seo/CorporateBrooklyn.tsx'))
const BirthdayPartyDJ = lazy(() => import('./pages/seo/BirthdayPartyDJ.tsx'))
const ThrowbackDJ = lazy(() => import('./pages/seo/ThrowbackDJ.tsx'))
const BilingualEmceeDJ = lazy(() => import('./pages/seo/BilingualEmceeDJ.tsx'))
const OpenDates = lazy(() => import('./pages/OpenDates.tsx'))
const LiveRunOfShow = lazy(() => import('./pages/LiveRunOfShow.tsx'))
const ShowPage = lazy(() => import('./pages/ShowPage.tsx'))
const GuestLive = lazy(() => import('./pages/GuestLive.tsx'))
const SongRequestQR = lazy(() => import('./pages/SongRequestQR.tsx'))
const HolidayBudget = lazy(() => import('./pages/HolidayBudget.tsx'))
const HolidayRunOfShow = lazy(() => import('./pages/HolidayRunOfShow.tsx'))
const LastMinuteDJ = lazy(() => import('./pages/seo/LastMinuteDJ.tsx'))
const LawFirmFinanceDJ = lazy(() => import('./pages/seo/LawFirmFinanceDJ.tsx'))
const MuseumLandmarkDJ = lazy(() => import('./pages/seo/MuseumLandmarkDJ.tsx'))
const Services = lazy(() => import('./pages/seo/Services.tsx'))
const RetailEventDJ = lazy(() => import('./pages/seo/RetailEventDJ.tsx'))
const WeddingWeekendDJ = lazy(() => import('./pages/seo/WeddingWeekendDJ.tsx'))
const PlannerProposal = lazy(() => import('./pages/PlannerProposal.tsx'))
const PrivatePartyDJ = lazy(() => import('./pages/seo/PrivatePartyDJ.tsx'))
const HipHopDJ    = lazy(() => import('./pages/seo/HipHopDJ.tsx'))
const Sweet16DJ   = lazy(() => import('./pages/seo/Sweet16DJ.tsx'))
const Sweet16HudsonValley = lazy(() => import('./pages/seo/Sweet16HudsonValley.tsx'))
const RooftopDJ   = lazy(() => import('./pages/seo/RooftopDJ.tsx'))
const RnBDJ       = lazy(() => import('./pages/seo/RnBDJ.tsx'))
const HouseJerseyClubDJ = lazy(() => import('./pages/seo/HouseJerseyClubDJ.tsx'))
const WeddingDJCost = lazy(() => import('./pages/seo/WeddingDJCost.tsx'))
const EventDJCost = lazy(() => import('./pages/seo/EventDJCost.tsx'))
const News              = lazy(() => import('./pages/News.tsx'))
const NewsArticle       = lazy(() => import('./pages/NewsArticle.tsx'))
const FAQ               = lazy(() => import('./pages/FAQ.tsx'))
const ThankYou          = lazy(() => import('./pages/ThankYou.tsx'))
const Contact           = lazy(() => import('./pages/Contact.tsx'))
const MusicPlan         = lazy(() => import('./pages/MusicPlan.tsx'))
const Venues            = lazy(() => import('./pages/Venues.tsx'))
const Venue             = lazy(() => import('./pages/Venue.tsx'))
const PhotoArchive      = lazy(() => import('./pages/PhotoArchive.tsx'))
const PhotoPage         = lazy(() => import('./pages/PhotoPage.tsx'))
const VideoArchive      = lazy(() => import('./pages/VideoArchive.tsx'))
const VideoPage         = lazy(() => import('./pages/VideoPage.tsx'))
const Work              = lazy(() => import('./pages/Work.tsx'))
const CaseStudy         = lazy(() => import('./pages/CaseStudy.tsx'))
const HireCorporateDJGuide = lazy(() => import('./pages/seo/HireCorporateDJGuide.tsx'))
const PromDJ            = lazy(() => import('./pages/seo/PromDJ.tsx'))
const NotFound          = lazy(() => import('./pages/NotFound.tsx'))
const Verified          = lazy(() => import('./pages/Verified.tsx'))
const Confirm           = lazy(() => import('./pages/Confirm.tsx'))

function ScrollManager() {
  const { pathname, hash } = useLocation()
  const last = useRef({ pathname: '', hash: '' })
  useEffect(() => {
    const prev = last.current
    last.current = { pathname, hash }
    // Opening or closing the photo viewer only changes #photo=: same page, no page view, no scroll.
    if (prev.pathname === pathname && (hash.startsWith('#photo=') || prev.hash.startsWith('#photo='))) return
    trackPageView(pathname)
    if (hash.startsWith('#photo=')) {
      // A shared photo link: the photo viewer opens it and scrolls to its tile.
    } else if (hash) {
      // The homepage skips layout for off-screen sections (content-visibility
      // in index.css), so sections passed during the glide take their real
      // height mid-scroll and the target moves. Re-measure when the glide ends
      // and correct, up to 4 times.
      // The moment the visitor scrolls, taps or types, the page is theirs: stop correcting.
      let tries = 0, waits = 0, theirs = false
      const HANDS = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const
      const letGo = () => { theirs = true; HANDS.forEach(e => window.removeEventListener(e, letGo)) }
      HANDS.forEach(e => window.addEventListener(e, letGo, { passive: true }))
      const go = () => {
        if (theirs) return
        let el: HTMLElement | null = null
        try { el = document.querySelector(hash) } catch { return } // hash that is not a valid selector
        // Lazy pages (the photo archive) render a moment later: wait up to 2 s for the target.
        if (!el) { if (waits++ < 20) setTimeout(go, 100); return }
        const nav = document.querySelector('.nav') as HTMLElement | null
        const offset = (nav?.offsetHeight ?? 70) + 16
        const delta = el.getBoundingClientRect().top - offset
        if (Math.abs(delta) <= 4 || tries++ >= 4) return
        window.scrollTo({ top: window.scrollY + delta, behavior: 'smooth' })
        let done = false
        const next = () => { if (done) return; done = true; window.removeEventListener('scrollend', next); setTimeout(go, 50) }
        window.addEventListener('scrollend', next, { once: true })
        setTimeout(next, 900) // browsers without scrollend
      }
      setTimeout(go, 120)
      return letGo
    } else {
      setTimeout(() => window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }), 0)
    }
  }, [pathname, hash])
  return null
}

// First load: every page except the homepage is a lazy chunk, and React's
// Suspense fallback used to be null, so the prerendered page was wiped and the
// screen went blank until the chunk arrived (~0.4 s on a mid-range phone, and
// it pushed LCP late). Instead, the fallback re-shows the prerendered HTML
// that is already on screen. It is only that page's HTML, so it is used only
// on that page; other routes keep the empty fallback.
const rootEl = document.getElementById('root')!
const prerendered = rootEl.innerHTML.trim()
const initialPath = window.location.pathname
function FirstLoadFallback() {
  const { pathname } = useLocation()
  return prerendered && pathname === initialPath ? <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: prerendered }} /> : null
}

/** Leaves the app for another site (used for pages that moved off djdxmusic.com). */
function ExternalRedirect({ to }: { to: string }) {
  useEffect(() => { window.location.replace(to) }, [to])
  return null
}

const routes = (
          <Routes>
            <Route path="/"           element={<App />} />
            <Route path="/epk"        element={<EPK />} />
            <Route path="/admin"      element={<Admin />} />
            <Route path="/terms"      element={<Terms />} />
            <Route path="/privacy"    element={<Privacy />} />
            <Route path="/media-license" element={<MediaLicense />} />
            <Route path="/refunds"    element={<Refunds />} />
            <Route path="/booking-policy" element={<BookingPolicy />} />
            <Route path="/planners" element={<Planners />} />
            <Route path="/plan" element={<MusicPlan />} />
            <Route path="/venues" element={<Venues />} />
            <Route path="/office-holiday-party-playlist" element={<HolidayPlaylist />} />
            <Route path="/wedding-entrance-songs" element={<SongFinder key="entrance" kind="entrance" />} />
            <Route path="/last-dance-songs-wedding" element={<SongFinder key="last" kind="last" />} />
            <Route path="/cake-cutting-songs" element={<SongFinder key="cake" kind="cake" />} />
            <Route path="/wedding-do-not-play-list" element={<SongFinder key="dnp" kind="dnp" />} />
            <Route path="/sweet-16-songs" element={<SongFinder key="sweet16" kind="sweet16" />} />
            <Route path="/verified" element={<Verified />} />
            <Route path="/confirm" element={<Confirm />} />
            <Route path="/venues/:slug" element={<Venue />} />
            <Route path="/photos" element={<PhotoArchive />} />
            <Route path="/photos/:slug" element={<PhotoPage />} />
            <Route path="/videos" element={<VideoArchive />} />
            <Route path="/videos/:slug" element={<VideoPage />} />
            <Route path="/work" element={<Work />} />
            <Route path="/work/:slug" element={<CaseStudy />} />
            <Route path="/how-to-hire-corporate-event-dj-nyc" element={<HireCorporateDJGuide />} />
            <Route path="/prom-dj-nyc-nj" element={<PromDJ />} />
            <Route path="/office-party-music-poll" element={<OfficePartyPoll />} />
            <Route path="/poll/:pollId" element={<PollVote />} />
            <Route path="/poll/:pollId/results" element={<PollResults />} />
            {/* Moved to its own site; vercel.json also redirects /soul-shades with a 308. */}
            <Route path="/soul-shades" element={<ExternalRedirect to="https://soulshadesmusic.com/" />} />
            <Route path="/music"      element={<Music />} />
            <Route path="/music/:slug" element={<Album />} />
            <Route path="/pricing"    element={<Pricing />} />
            <Route path="/corporate-event-dj-nyc-nj-ct" element={<Corporate />} />
            <Route path="/violin-dj-duo-nyc-nj" element={<ViolinDJ />} />
            <Route path="/piano-dj-duo-nyc-nj" element={<PianoDJ />} />
            <Route path="/hamptons-luxury-dj" element={<Hamptons />} />
            <Route path="/destination-wedding-dj" element={<DestinationDJ />} />
            <Route path="/wedding-dj-nyc-nj" element={<WeddingDJ />} />
            <Route path="/wedding-entertainment-package-nyc-nj" element={<WeddingPackage />} />
            <Route path="/wedding-dj-manhattan-nyc" element={<WeddingDJManhattan />} />
            <Route path="/wedding-dj-long-island-ny" element={<WeddingDJLongIsland />} />
            <Route path="/wedding-dj-connecticut" element={<WeddingDJConnecticut />} />
            <Route path="/wedding-dj-jersey-shore" element={<WeddingDJJerseyShore />} />
            <Route path="/corporate-event-dj-philadelphia" element={<CorporatePhiladelphia />} />
            <Route path="/wedding-dj-hudson-valley-ny" element={<WeddingDJHudsonValley />} />
            <Route path="/wedding-dj-northern-nj" element={<WeddingDJNorthernNJ />} />
            <Route path="/wedding-dj-westchester-ny" element={<WeddingDJWestchester />} />
            <Route path="/afrobeats-amapiano-dj-nyc-nj" element={<AfrobeatsDJ />} />
            <Route path="/rb-hip-hop-dj-nyc-nj" element={<RBHipHopDJ />} />
            <Route path="/dj-for-hire-nyc" element={<DJForHireNYC />} />
            <Route path="/new-years-eve-dj-nyc" element={<NewYearsEveDJ />} />
            <Route path="/holiday-party-dj-nyc-nj-ct" element={<HolidayPartyDJ />} />
            <Route path="/summer-party-dj-nyc-nj-ct" element={<SummerPartyDJ />} />
            <Route path="/corporate-event-dj-jersey-city-nj" element={<CorporateJerseyCity />} />
            <Route path="/corporate-event-dj-brooklyn-ny" element={<CorporateBrooklyn />} />
            <Route path="/birthday-party-dj-nyc-nj" element={<BirthdayPartyDJ />} />
            <Route path="/80s-90s-throwback-party-dj-nyc-nj" element={<ThrowbackDJ />} />
            <Route path="/bilingual-dj-emcee-nyc-nj" element={<BilingualEmceeDJ />} />
            <Route path="/open-dates" element={<OpenDates />} />
            <Route path="/live-run-of-show" element={<LiveRunOfShow />} />
            <Route path="/show/:id" element={<ShowPage />} />
            <Route path="/live/:id" element={<GuestLive />} />
            <Route path="/song-request-qr-code" element={<SongRequestQR />} />
            <Route path="/office-holiday-party-budget-calculator" element={<HolidayBudget />} />
            <Route path="/office-holiday-party-run-of-show" element={<HolidayRunOfShow />} />
            <Route path="/last-minute-dj-nyc" element={<LastMinuteDJ />} />
            <Route path="/law-firm-finance-event-dj-nyc" element={<LawFirmFinanceDJ />} />
            <Route path="/museum-landmark-event-dj-nyc" element={<MuseumLandmarkDJ />} />
            <Route path="/dj-services-nyc-nj" element={<Services />} />
            <Route path="/store-opening-retail-event-dj-nyc" element={<RetailEventDJ />} />
            <Route path="/wedding-welcome-party-after-party-dj-nyc-nj" element={<WeddingWeekendDJ />} />
            <Route path="/dj-proposal-for-planners" element={<PlannerProposal />} />
            <Route path="/private-party-dj-nyc-nj" element={<PrivatePartyDJ />} />
            <Route path="/hip-hop-dj-nyc-nj" element={<HipHopDJ />} />
            <Route path="/sweet-16-dj-nyc-nj" element={<Sweet16DJ />} />
            <Route path="/sweet-16-dj-hudson-valley-ny" element={<Sweet16HudsonValley />} />
            <Route path="/rooftop-party-dj-nyc" element={<RooftopDJ />} />
            <Route path="/rb-dj-nyc-nj" element={<RnBDJ />} />
            <Route path="/house-jersey-club-dj-nyc-nj" element={<HouseJerseyClubDJ />} />
            <Route path="/wedding-dj-cost-nyc" element={<WeddingDJCost />} />
            <Route path="/event-dj-cost-nyc-nj-ct" element={<EventDJCost />} />
            <Route path="/news"           element={<News />} />
            <Route path="/news/:slug"     element={<NewsArticle />} />
            <Route path="/faq"            element={<FAQ />} />
            <Route path="/thank-you"      element={<ThankYou />} />
            <Route path="/contact"        element={<Contact />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
)

const tree = (
  <StrictMode>
    <HelmetProvider>
    <BrowserRouter>
      <CartProvider>
        <ToastProvider>
        <PlayerProvider>
        <ScrollManager />
        <BookingHost />
        <PhotoViewerBoot />
        <HolidayBoot />
        {routes}
        </PlayerProvider>
        </ToastProvider>
      </CartProvider>
    </BrowserRouter>
    </HelmetProvider>
  </StrictMode>
)

// Adopt the prerendered DOM instead of throwing it away and redrawing it
// (the redraw moved the homepage headline's paint about 1 s later on a
// throttled phone). Only when the snapshot is of this exact path: Vercel can
// serve another page's HTML as a fallback. If anything differs, React renders
// that part fresh, which is what every page did before.
if (prerendered && rootEl.dataset.prerendered === initialPath) {
  // A lazy page must be loaded before hydrating: if a provider update lands
  // while React waits on the chunk, React drops the HTML and redraws. The
  // prerendered page stays on screen while the chunk downloads.
  const match = matchRoutes(createRoutesFromChildren(routes.props.children), initialPath)
  const page = match?.[match.length - 1]?.route.element as { type?: { preload?: () => Promise<unknown> } } | undefined
  const ready = page?.type?.preload ? page.type.preload().catch(() => undefined) : Promise.resolve()
  ready.then(() => hydrateRoot(rootEl, tree, {
    // Kept on window (not the console) so a recovered mismatch is inspectable
    // without counting as a page error.
    onRecoverableError: (err, info) => {
      const w = window as Window & { __hydrationErrors?: string[] }
      w.__hydrationErrors = [...(w.__hydrationErrors || []), String(err).slice(0, 200) + (info?.componentStack || '').slice(0, 600)]
    },
  }))
} else {
  createRoot(rootEl).render(tree)
}

// Photos and videos are (c) DJ DX (see /media-license): no right-click "Save",
// no dragging them out, no download button on any player. Files stay public
// so search engines and AI crawlers can still index them. Delegated at the
// document so it covers every page and every later-rendered player.
if (typeof document !== 'undefined') {
  const isMedia = (t: EventTarget | null) => t instanceof HTMLImageElement || t instanceof HTMLVideoElement || t instanceof HTMLPictureElement
  document.addEventListener('contextmenu', e => { if (isMedia(e.target)) e.preventDefault() })
  document.addEventListener('dragstart', e => { if (isMedia(e.target)) e.preventDefault() })
  const harden = (v: HTMLVideoElement) => { v.setAttribute('controlslist', 'nodownload'); v.disablePictureInPicture = true }
  const scan = (root: ParentNode) => root.querySelectorAll('video').forEach(harden)
  new MutationObserver(muts => { for (const m of muts) m.addedNodes.forEach(n => { if (n instanceof HTMLVideoElement) harden(n); else if (n instanceof Element) scan(n) }) })
    .observe(document.documentElement, { childList: true, subtree: true })
  scan(document)
}
