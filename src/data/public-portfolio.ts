import haru100Evidence from '../../public/archive-haru-ios-10-20261208.json' with {type:'json'};

/** Verified company-public product inventory, not the curated website appList.
 * KR Android evidence proves these products are public; it is not iOS/region
 * parity, a native-app quality audit, or a permanent upper bound on the company.
 * Update only from a newly verified public inventory, never internal tests. */
export const publicPortfolioEvidence = Object.freeze({
  observedAt: "2026-11-15T21:36:03.916Z",
  sourceURL: "https://play.google.com/store/apps/dev?id=8852533891626306957&hl=ko&gl=KR",
  market: 'KR',
  platform: 'Android',
  packages: Object.freeze([
    "com.pifl.pipi.bp",
    "com.pifl.pipi.bridge",
    "com.pifl.pipi.dday",
    "com.pifl.pipi.draw",
    "com.pifl.pipi.dream",
    "com.pifl.pipi.focus",
    "com.pifl.pipi.hello",
    "com.pifl.pipi.kkachi",
    "com.pifl.pipi.log",
    "com.pifl.pipi.sky",
    "com.pifl.pipi.spend",
    "com.pifl.pipi.sudoku",
    "com.pifl.pipi.thus",
    "com.pifl.pipi.tide",
    "com.pifl.pipi.words",
    "com.pifl.pipi.wordvoyage"
]),
});
// Do not turn this iOS-only evidence into an additional Android listing.
export const exactIosPublicProducts = Object.freeze([haru100Evidence.markets.KR.bundleId]);
// The archived Android inventory above is a dated snapshot. This later
// separately verified public listings extend it without changing its date
// (Haru: public/archive-haru-android-10-20261213.json, docs/release/haru-store-20261222.json;
// Hanpok, formerly Gathering Scroll: public/archive-gathering-android-100-20261120.json, archive-store-check-20261223.json).
export const laterAndroidPublicProducts = Object.freeze(['com.pifl.pipi.legion', 'com.pifl.pipi.haru', 'com.pifl.pipi.gathering', 'com.pifl.pipi.habit', 'com.pifl.pipi.gullshoal', 'com.pifl.pipi.drill']);
export const verifiedPublicAppCount = new Set([...publicPortfolioEvidence.packages, ...laterAndroidPublicProducts, ...exactIosPublicProducts]).size;
