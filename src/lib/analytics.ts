// Window.gtag/fbq/ttq types come from src/lib/pixels.ts (same global augmentation)

export function trackPageView(path: string) {
  window.gtag?.('event', 'page_view', {
    page_path: path,
    page_location: window.location.href,
    page_title: document.title,
  });
  window.fbq?.('track', 'PageView');
  window.ttq?.page();
}

// GA4 reads event parameters with these names as where the VISIT came from: a
// button's `source: 'Check Your Date'` showed up as a traffic source in reports.
// They are sent as from_source, from_medium and so on instead.
const TRAFFIC_NAMES = ['source', 'medium', 'campaign', 'campaign_id', 'term', 'content'];

export function trackEvent(name: string, params: Record<string, unknown> = {}) {
  window.gtag?.('event', name, {
    page_path: window.location.pathname,
    ...Object.fromEntries(Object.entries(params).map(([k, v]) => [TRAFFIC_NAMES.includes(k) ? `from_${k}` : k, v])),
  });
  // Mirror every event into Microsoft Clarity so recordings can be filtered by
  // what the visitor did (form_start, generate_lead, text_click, ...).
  (window as unknown as { clarity?: (...a: unknown[]) => void }).clarity?.('event', name);
}

// GA4 enhanced measurement's automatic form_submit listener only fires on a
// native browser form submission. Every form on this site calls
// e.preventDefault() and submits via fetch() instead, so that automatic
// event never fires — these forms need to report explicitly or GA4 has zero
// visibility into submit attempts or failures.
export function trackFormSubmit(formName: string) {
  trackEvent('form_submit', { form_name: formName });
}

export function trackFormError(formName: string, reason: string) {
  trackEvent('form_error', { form_name: formName, reason });
}

// Fires the "this visitor converted" signal to every connected platform at
// once — GA4, Meta, and TikTok all build "people who actually booked" audiences
// from this, which is what powers lookalike/retargeting campaigns later.
//
// eventId: pass the same id used in the server-side Meta CAPI / TikTok Events
// API calls (api/_lib/metaCapi.ts, api/_lib/tiktokEvents.ts) so each platform
// deduplicates the browser + server report of the same lead instead of
// double-counting it. Returns the id used, so callers can generate it up front
// (before the API request) and pass it back in here after a successful submit.
// The booking API marks an inquiry qualified (upcoming open date, event type,
// location); counting these separately shows which pages and campaigns bring
// real bookings rather than just form fills. qualify_lead is Google's recommended
// lead-stage name and is a key event in GA4.
export function trackQualifiedLead(params: Record<string, unknown> = {}) {
  trackEvent('qualify_lead', params);
}

export function trackLead(params: Record<string, unknown> = {}, eventId?: string): string {
  const id = eventId || crypto.randomUUID();
  trackEvent('generate_lead', { ...params, event_id: id });
  window.fbq?.('track', 'Lead', params, { eventID: id });
  window.ttq?.track('SubmitForm', params, { event_id: id });
  return id;
}
