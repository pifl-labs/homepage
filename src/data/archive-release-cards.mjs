import {publicArchiveEvents} from './archive-public.mjs';

import auditedHistory from './archive-history-20261119.json' with {type:'json'};

// The audit pairs exact versions only when official notes or build-specific
// review establish the same scope. Separate Android builds can share a label.
const sharedReleasePairs = [
 // Tidewalk 1.4.0: the same Korean notes on both stores, from one build of the app.
 ['pipi-tide-android-140-20261224','pipi-tide-ios-140-20261225'],
 // Matching small-plane mode in Google Play and App Store notes; keep both dates.
 ['pipi-sky-android-120-20261224','pipi-sky-ios-120-20261224'],
 ['pipi-draw-android-140-20261222','pipi-draw-ios-140-20261222'],
 ['pipi-word-voyage-android-151-20261220','pipi-word-voyage-ios-151-20261220'],
 ['haru-android-121-20261219','haru-ios-121-20261219'],
 ['pipi-draw-android-131-20261219','pipi-draw-ios-131-20261219'],
 ['pipi-word-voyage-android-150-20261219','pipi-word-voyage-ios-150-20261219'],
 // The Korean storefront notes document matching changes for these pairs.
 ['haru-android-108-20261216','haru-ios-108-20261216'],
 ['pipi-sky-android-110-20261213','pipi-sky-ios-110-20261216'],
 // Same store-noted changes; retain a separate date and source for each platform.
 ['pipi-sudoku-android-103-20261213','pipi-sudoku-ios-103-20261213'],
 ['pipi-words-android-114-20261213','pipi-words-ios-114-20261213'],
 ['dialogos-android-114-20261213','dialogos-ios-114-20261212'],
 // Tidewalk’s VoiceOver change is iOS-specific, so its two cards stay separate.
 // Both stores document the AI four-panel comic and AI Sketch picture cards.
 ['pipi-draw-android-130-20261211','pipi-draw-ios-130-20261212'],
 ['dialogos-android-1.1.3-dec09','dialogos-ios-1.1.3-dec09'],
 // Skylayer's iOS approximate-location change is platform-specific. Focus also
 // has different store-noted changes, so both keep separate platform cards.

 ...auditedHistory.matchedPairs,
 // Store notes confirm the same Dialogue scope; timestamps remain platform-specific.
 ['dialogos-android-1.1.1-dec02','dialogos-ios-1.1.1-dec02'],
 ['dialogos-android-1.1.2-dec02','dialogos-ios-1.1.2-dec02'],
 // Exact matching Korean store notes on both platforms.
 ['pipi-hello-android-1.1.1-dec02','pipi-hello-ios-observed-20261117'],
 // Same security-maintenance release per iOS KR/US and Play notes, not
 // just a version match. The card still keeps both dates and source regions.
 ['pipi-draw-android-128-20261201','pipi-draw-ios-128-20261202'],
];

export function buildReleaseCards(events, pairs = sharedReleasePairs) {
 const byId = new Map(events.filter(e=>e.publication).map(e=>[e.id,e]));
 const consumed = new Set();
 const cards = [];
 function add(id,copy,platforms) {
  const releases = [...platforms].sort((a,b)=>a.platform==='ios'?-1:b.platform==='ios'?1:0);
  const sortDate = releases.map(e=>e.publication.date).sort().at(-1);
  cards.push({id,app:copy.app,version:copy.version,title:copy.title,summary:copy.summary,sortDate,
   kind:releases.some(e=>e.publication.basis!=='play-production')?'released':'observed',releases});
  for(const e of releases) consumed.add(e.id);
 }
 for(const [androidId,iosId] of pairs) {
  const android=byId.get(androidId), ios=byId.get(iosId);
  if(!android || !ios || consumed.has(androidId) || consumed.has(iosId) ||
     android.platform!=='android' || ios.platform!=='ios' ||
     android.app!==ios.app || android.version!==ios.version) continue;
  add(`${ios.app}-shared-${ios.version}`,android,[ios,android]);
 }
 for(const e of byId.values()) if(!consumed.has(e.id)) add(e.id,e,[e]);
 return cards.sort((a,b)=>b.sortDate.localeCompare(a.sortDate)||a.id.localeCompare(b.id));
}

export const archiveReleaseCards = buildReleaseCards(publicArchiveEvents);
