/** Store campaign labels only. No SDK, requests, cookies or user identifiers. */

// Public metadata from the owner's ASC-generated link, not an API credential.
// Six apps verified 2026-10-10; Bridge/Voyage verified 2026-10-16.
// Evidence and reporting limits: docs/apple-campaign-provider-20261019.md.
export const APPLE_PROVIDER_TOKEN = '128720089';
const VERIFIED_APPLE_IDS = new Set([
  '6762258878', '6770267735', '6777299814', '6770272665',
  '6770268950', '6779071131', '6788949612', '6801205183',
]);

// Additional same-owner IDs verified 2026-11-18. Limit these to the three
// static site labels and the exact campaigns already used by each app.
const TIDE_ID = '6820126418';
const DIALOGOS_ID = '6780508628';
const SUDOKU_ID = '6820125053';
const FIXED_APPLE_IDS = new Set([TIDE_ID, DIALOGOS_ID, SUDOKU_ID]);
const DIALOGOS_PATH = /^\/(ko|ja|en)\/apps\/dialogos\/$/;

const SOURCES = new Set([
  'pifl-labs', 'pipi-worlds', 'instagram', 'youtube', 'threads', 'tiktok', 'naver', 'medium', 'brunch',
  // Launch-post channels (2026-10); medium per channel is documented in docs/campaign-attribution.md.
  'x', 'reddit', 'producthunt', 'geeknews', 'disquiet', 'note',
  // In-app share links (2026-12, pipi_tide 1.3.0 sea road share). Shipped binaries
  // send utm_source=app&utm_medium=share, so these labels must stay accepted.
  'app',
]);
const MEDIUMS = new Set(['website', 'social', 'video', 'referral', 'blog', 'share']);
const CAMPAIGN = /^[a-z0-9][a-z0-9_-]{0,29}$/;
const KEYS = ['utm_source', 'utm_medium', 'utm_campaign'];

function validCampaign(value) {
  // JS `$` can match before a final newline; reject surrounding whitespace too.
  return typeof value === 'string' && value === value.trim() && CAMPAIGN.test(value);
}

function isDialogosShare(c) {
  return c?.source === 'share_card' && c.medium === 'social' && c.campaign === 'share_card';
}

function allowedCampaign(c) {
  return isDialogosShare(c) ||
    (SOURCES.has(c?.source) && MEDIUMS.has(c.medium) && validCampaign(c.campaign));
}

function allowAppleCampaign(id, c) {
  if (isDialogosShare(c)) return id === DIALOGOS_ID;
  if (VERIFIED_APPLE_IDS.has(id)) return true;
  if (!FIXED_APPLE_IDS.has(id)) return false;
  if (c.source === 'pifl-labs' && c.medium === 'website') {
    return ['website_ko', 'website_ja', 'website_en'].includes(c.campaign);
  }
  return (id === TIDE_ID && c.source === 'app' && c.medium === 'share' && c.campaign === 'sea_road') ||
    (id === DIALOGOS_ID && c.source === 'geeknews' && c.medium === 'referral' && c.campaign === 'gn_dialogos_ko_2611');
}

/** @typedef {{source: string, medium: string, campaign: string}} Campaign */

/** @returns {Campaign} */
export function websiteCampaign(locale) {
  const lang = ['ko', 'ja', 'en'].includes(locale) ? locale : 'ko';
  return { source: 'pifl-labs', medium: 'website', campaign: `website_${lang}` };
}

/** Invalid/partial/duplicate labels are ignored as a whole, not rewritten. */
export function readCampaign(search) {
  const params = new URLSearchParams(search);
  if (KEYS.some((key) => params.getAll(key).length > 1)) return null;
  const source = params.get('utm_source');
  const campaign = params.get('utm_campaign');
  const medium = params.get('utm_medium') ?? 'referral';
  const candidate = { source, medium, campaign };
  return allowedCampaign(candidate) ? candidate : null;
}

/**
 * Preserve original ID/path and unrelated store options. Unsupported links
 * stay untouched. Apple labels apply only to the verified owner's app IDs.
 * @param {string} href
 * @param {Campaign} campaign
 */
export function storeUrl(href, campaign, appleProviderToken = APPLE_PROVIDER_TOKEN) {
  let url;
  try { url = new URL(href); } catch { return href; }
  if (url.protocol !== 'https:' || url.username || url.password || url.port) return href;
  if (!allowedCampaign(campaign)) return href;
  if (url.hostname === 'apps.apple.com' && /\/id\d+$/.test(url.pathname)) {
    const id = /\/id(\d+)$/.exec(url.pathname)[1];
    if (!allowAppleCampaign(id, campaign) || appleProviderToken !== APPLE_PROVIDER_TOKEN) return href;
    url.searchParams.set('pt', appleProviderToken);
    url.searchParams.set('ct', campaign.campaign);
    url.searchParams.set('mt', '8');
  } else if (url.hostname === 'play.google.com' && url.pathname === '/store/apps/details' && url.searchParams.getAll('id').length === 1 && /^[a-zA-Z]\w*(?:\.\w+)+$/.test(url.searchParams.get('id'))) {
    if (isDialogosShare(campaign) && url.searchParams.get('id') !== 'com.pifl.pipi.thus') return href;
    // Play Console listing reports read top-level UTM dimensions. Also pass
    // these labels in install referrer; never forward arbitrary query data.
    const referrer = new URLSearchParams();
    for (const [key, value] of campaignParams(campaign)) {
      url.searchParams.set(key, value);
      referrer.set(key, value);
    }
    url.searchParams.set('referrer', referrer.toString());
  } else {
    return href;
  }
  return url.href;
}

function campaignParams(campaign) {
  return [['utm_source', campaign.source], ['utm_medium', campaign.medium], ['utm_campaign', campaign.campaign]];
}

/** Carry labels through same-site home/app/locale links only, never legal,
 * support, assets, email, external links or /go/tiktok's separate campaign. */
export function campaignNavigation(href, currentHref, campaign) {
  if (!campaign || !href || href.startsWith('#')) return href;
  let url, current;
  try { current = new URL(currentHref); url = new URL(href, current); } catch { return href; }
  if (url.origin !== current.origin || url.username || url.password) return href;
  if (isDialogosShare(campaign) &&
      (!DIALOGOS_PATH.test(current.pathname) || !DIALOGOS_PATH.test(url.pathname))) return href;
  if (!/^\/(ko|ja|en)\/(?:apps\/[a-z0-9-]+\/)?$/.test(url.pathname)) return href;
  // A deliberately different (even partial) destination campaign wins.
  if (KEYS.some((key) => url.searchParams.has(key))) return href;
  for (const [key, value] of campaignParams(campaign)) url.searchParams.set(key, value);
  return `${url.pathname}${url.search}${url.hash}`;
}

/** Browser adapter exported for regression tests without a browser SDK. */
export function decorateCampaignLinks(document, currentHref) {
  const current = new URL(currentHref);
  const campaign = readCampaign(current.search);
  if (!campaign) return; // Static site campaign works even without JS.
  if (isDialogosShare(campaign) && !DIALOGOS_PATH.test(current.pathname)) return;
  for (const anchor of document.querySelectorAll('a[data-store-link]')) {
    const original = anchor.getAttribute('data-store-link');
    const destination = storeUrl(original, campaign);
    if (isDialogosShare(campaign) && destination === original) continue;
    anchor.setAttribute('href', destination);
  }
  for (const anchor of document.querySelectorAll('a[href]')) {
    // Leave footers and ordinary links intact, even if they point back to the app.
    if (isDialogosShare(campaign) && !anchor.getAttribute('hreflang')) continue;
    const original = anchor.getAttribute('href');
    const decorated = campaignNavigation(original, currentHref, campaign);
    if (decorated !== original) anchor.setAttribute('href', decorated);
  }
}
