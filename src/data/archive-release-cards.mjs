import {publicArchiveEvents} from './archive-public.mjs';

import auditedHistory from './archive-history-20261119.json' with {type:'json'};

// The audit pairs exact versions only when official notes or build-specific
// review establish the same scope. Separate Android builds can share a label.
const sharedReleasePairs = [
 // Skylayer 1.3.0: KR/JP/US notes agree; retain separate release dates.
 // 12/30 audit: matching store notes or production notes, per-platform dates kept.
 ["pipi-words-android-115-20261226", "pipi-words-ios-115-20261227"],
 ["pipi-log-android-1017-20261228", "pipi-log-ios-1017-20261228"],
 ["dialogos-android-116-20261226", "dialogos-ios-116-20261227"],
 ["pipi-bridge-android-124-20261226", "pipi-bridge-ios-124-20261229"],
 ["starbreak-android-120-20261228", "starbreak-ios-120-20261229"],

 // Mood Tile 1.0.16: the same notes in all three languages on both stores, from one build of the app.
 ['pipi-log-android-1016-20261225','pipi-log-ios-1016-20261226'],
 // Korean Bridge 1.2.3: the same notes in all three languages on both stores, from one build of the app.
 ['pipi-bridge-android-123-20261225','pipi-bridge-ios-123-20261224'],
 // Pomodoro at Sea 1.3.2: the same notes in all three languages on both stores, from one build of the app.
 ['pipi-focus-android-132-20261229','pipi-focus-ios-132-20261230'],
 // Pomodoro at Sea 1.3.1: the same changes on both stores; the notes differ only in the names of each system's accessibility features.
 ['pipi-focus-android-131-20261226','pipi-focus-ios-131-20261227'],
 // Hangul Voyage 1.5.6, 1.5.4, 1.5.3 and 1.5.2: the same notes in all three languages on both stores, from one build of the app each.
 ['pipi-word-voyage-android-156-20261231','pipi-word-voyage-ios-156-20270101'],
 ['pipi-word-voyage-android-154-20261230','pipi-word-voyage-ios-154-20261230'],
 ['pipi-word-voyage-android-153-20261228','pipi-word-voyage-ios-153-20261228'],
 ['pipi-word-voyage-android-152-20261226','pipi-word-voyage-ios-152-20261226'],
 // Dialogos 1.1.5: the same notes in all three languages on both stores, from one build of the app.
 ['dialogos-android-115-20261226','dialogos-ios-115-20261226'],
 // KanaSprout 1.1.4, 1.1.3 and 1.1.2: the same notes on both stores in all three languages.
 ['pipi-hello-android-114-20261230','pipi-hello-ios-114-20261228'],
 ['pipi-hello-android-113-20261226','pipi-hello-ios-113-20261227'],
 ['pipi-hello-android-112-20261224','pipi-hello-ios-112-20261226'],
 // Haru 1.7.0 and 1.6.0: the same notes in all three languages on both stores, from one build of the app each.
 ['haru-android-170-20261230','haru-ios-170-20261231'],
 ['haru-android-160-20261228','haru-ios-160-20261229'],
 // Haru 1.5.1: the same change on both stores; the notes differ only in the store's name.
 ['haru-android-151-20261226','haru-ios-151-20261227'],
 // The shared dinner-table scope is confirmed in Apple notes and Haru's versioned release.
 ['haru-android-150-20261224','haru-ios-150-20261224'],

 // Tidewalk 1.4.1 and 1.4.0: the same Korean notes on both stores, from one build of the app each.
 ['pipi-tide-android-141-20261225','pipi-tide-ios-141-20261226'],
 ['pipi-tide-android-140-20261224','pipi-tide-ios-140-20261225'],
 // Skylayer 1.3.0: the same changes on both stores. The Korean and Japanese notes match; the English Google Play notes are a shorter version.
 ['pipi-sky-android-130-20261228','pipi-sky-ios-130-20261231'],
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
 // Skylayer's iOS approximate-location change is platform-specific. Earlier Focus
 // versions also have different store-noted changes, so both keep separate platform cards.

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

// Use numeric segments (1.10.0 > 1.9.0), not the text of the event ID.
function descendingSegments(a, b) {
 const left = a.split('.').map(Number), right = b.split('.').map(Number);
 for (let i=0; i<Math.max(left.length,right.length); i++) {
  const order=(right[i] ?? 0)-(left[i] ?? 0);
  if (order) return order;
 }
 return 0;
}

function datedReleaseTime(card) {
 // A paired card only uses a timestamp from the day used to sort that card.
 return Math.max(0,...card.releases.filter(r=>r.publication.date===card.sortDate)
  .map(r=>Date.parse(r.publication.timestamp)).filter(Number.isFinite));
}

function compareReleaseCards(a,b) {
 return b.sortDate.localeCompare(a.sortDate) || a.app.localeCompare(b.app) ||
  descendingSegments(a.version,b.version) ||
  datedReleaseTime(b)-datedReleaseTime(a) ||
  a.releases.map(r=>r.platform).join(' ').localeCompare(b.releases.map(r=>r.platform).join(' ')) ||
  descendingSegments(a.releases[0]?.build ?? '0',b.releases[0]?.build ?? '0') ||
  a.id.localeCompare(b.id);
}

export function orderReleaseCards(cards, platform='all') {
 return cards.flatMap(card=>{
  const releases = platform==='all' ? card.releases : card.releases.filter(r=>r.platform===platform);
  if (!releases.length) return [];
  const sortDate = releases.map(r=>r.publication.date).sort().at(-1);
  return [{...card, releases, sortDate}];
 }).sort(compareReleaseCards);
}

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
 return orderReleaseCards(cards);
}

export const archiveReleaseCards = buildReleaseCards(publicArchiveEvents);
