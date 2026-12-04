/**
 * Adapter for River Ways' existing POST /api/contact contract.
 * No new storage or notification provider is introduced here.
 */
export async function submitRiverWaysEnquiry(payload, fetchImpl = fetch) {
  const params = new URLSearchParams(window.location.search);
  const hasCampaignTags = ['utm_source', 'utm_medium', 'utm_campaign'].some((key) => params.has(key));
  const services = Array.isArray(payload.services) ? payload.services : [];
  const details = [
    payload.message,
    payload.timeline ? 'Preferred start: ' + payload.timeline : '',
    payload.budget ? 'Working budget: ' + payload.budget : '',
  ].filter(Boolean).join('\n\n');

  const body = {
    name: payload.name,
    email: payload.email,
    company: payload.company || '',
    goal: services.length ? services.join(', ') : 'General enquiry',
    details,
    website: payload.website || '',
    source: hasCampaignTags ? 'campaign' : (document.referrer ? 'referral' : 'website'),
    landingPage: params.get('landing_page') || window.location.pathname,
    referrer: document.referrer || '',
    utmSource: params.get('utm_source') || '',
    utmMedium: params.get('utm_medium') || '',
    utmCampaign: params.get('utm_campaign') || '',
    utmContent: params.get('utm_content') || '',
    utmTerm: params.get('utm_term') || '',
    journey: params.get('journey') || '',
    engagement: params.get('engagement') || '',
  };

  const response = await fetchImpl('/api/contact', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.ok) {
    return { ok: false, message: result.message || result.error || 'We could not send your brief right now. Please try again.' };
  }
  return { ok: true, saved: result.saved, notification: result.notification, message: result.message, reference: result.reference };
}
