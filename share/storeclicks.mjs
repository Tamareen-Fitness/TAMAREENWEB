// Store buttons on What's on go through /_go/<store>?from=<spot>, so each tap is counted
// (one log line, no personal data) and the store link carries a campaign tag:
// Google Play gets utm_* in its referrer (Play Console > Acquisition shows installs per campaign),
// the App Store gets ct=<spot> (and pt=<provider token> once set; App Store Connect > Sources).
export const APP_STORE_URL = 'https://apps.apple.com/lb/app/tamareen-fitness/id6760870297';
export const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=app.tamareen.tamareen';
/** App Store Connect "provider token" (Analytics > Campaigns > Generate link). Empty = ct only. */
export const APPLE_PROVIDER_TOKEN = '129838146';

/** Where on the page the tap came from. Anything else is logged as "other". */
export const STORE_SPOTS = new Set(['explore-header', 'explore-yourmove', 'explore-empty']);

/** The link a page puts on a store button. */
export const storeClickHref = (store, from) => `/_go/${store === 'android' ? 'android' : 'ios'}?from=${encodeURIComponent(from)}`;

/** Where /_go/<store> sends people, tagged with the spot. null = unknown store. */
export function storeDestination(store, from) {
  const spot = STORE_SPOTS.has(from) ? from : 'other';
  if (store === 'android') {
    const ref = `utm_source=tamareen.app&utm_medium=explore&utm_campaign=${spot}`;
    return { spot, url: `${PLAY_STORE_URL}&referrer=${encodeURIComponent(ref)}` };
  }
  if (store === 'ios') {
    const q = new URLSearchParams({ ...(APPLE_PROVIDER_TOKEN ? { pt: APPLE_PROVIDER_TOKEN } : {}), ct: spot, mt: '8' });
    return { spot, url: `${APP_STORE_URL}?${q}` };
  }
  return null;
}

const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|curl|wget|python|headless/i;
export const looksLikeBot = (ua) => !ua || BOT.test(ua);
