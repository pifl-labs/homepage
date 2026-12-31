import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
export const syncReceipt=JSON.parse(readFileSync(new URL('../../docs/release/public-release-sync-20261116.json',import.meta.url),'utf8'));
export const syncDeltas=JSON.parse(readFileSync(new URL('../../docs/release/public-release-sync-source-deltas-20261116.json',import.meta.url),'utf8'));
/** Approved source edits made after the 2026-11-16 sync (Dialogos 1.1.0 copy: philosophers, no numbers). */
export const laterDeltas=JSON.parse(readFileSync(new URL('../../docs/release/dialogos-110-copy-source-deltas-20261116.json',import.meta.url),'utf8'));
/** Approved source edits made after the copy layer (Dialogos 1.1.0 screenshots: submitted 2026-11-16 listing set). */
export const screenshotDeltas=JSON.parse(readFileSync(new URL('../../docs/release/dialogos-110-screenshots-source-deltas-20261116.json',import.meta.url),'utf8'));
/** Later layers, newest first. Each layer starts from the bytes the next (older) layer ends with. */
export const refreshReceipt=JSON.parse(readFileSync(new URL('../../docs/release/homepage-refresh-public-20261117.json',import.meta.url),'utf8'));
const refreshDeltas=JSON.parse(readFileSync(new URL('../../docs/release/homepage-refresh-source-deltas-20261117.json',import.meta.url),'utf8'));
export const storeRecheck=JSON.parse(readFileSync(new URL('../../docs/release/homepage-store-recheck-20261118.json',import.meta.url),'utf8'));
const storeRecheckDeltas=JSON.parse(readFileSync(new URL('../../docs/release/homepage-store-recheck-source-deltas-20261118.json',import.meta.url),'utf8'));
export const historyLatest=JSON.parse(readFileSync(new URL('../../docs/release/homepage-current-store-20261119.json',import.meta.url),'utf8'));
const historyDeltas=JSON.parse(readFileSync(new URL('../../docs/release/homepage-current-store-source-deltas-20261119.json',import.meta.url),'utf8'));
/** 2026-11-19 cleanup of CSS for the retired home catalog: AppLanding only re-keys the shared stylesheet URL. */
const cssCleanupDeltas=JSON.parse(readFileSync(new URL('../../docs/release/homepage-css-cleanup-source-deltas-20261119.json',import.meta.url),'utf8'));
/** Dialogos 1.1.1 (21) submitted listing: the symposium screen moves to the 2026-11-19 set (new round flow). */
const dialogos111Deltas=JSON.parse(readFileSync(new URL('../../docs/release/dialogos-111-screenshots-source-deltas-20261119.json',import.meta.url),'utf8'));
export const draw126=JSON.parse(readFileSync(new URL('../../public/archive-draw-ios-126-20261126.json',import.meta.url),'utf8'));
const draw126Deltas=JSON.parse(readFileSync(new URL('../../docs/release/draw-ios126-source-deltas-20261126.json',import.meta.url),'utf8'));
const dec1AndroidDeltas=JSON.parse(readFileSync(new URL('../../docs/release/draw-words-android-source-deltas-20261201.json',import.meta.url),'utf8'));
export const marketUpdates=JSON.parse(readFileSync(new URL('../../public/archive-ios-market-updates-20261202.json',import.meta.url),'utf8'));
const marketDeltas=JSON.parse(readFileSync(new URL('../../docs/release/draw-words-ios-market-source-deltas-20261202.json',import.meta.url),'utf8'));
/** 2026-11-19 (rebased 2026-12-07): the pipi-legion entry now describes 물레 군단 / Spinfantry instead of the cancelled naval game (legion block only). */
const legionSpinfantryDeltas=JSON.parse(readFileSync(new URL('../../docs/release/legion-spinfantry-source-deltas-20261119.json',import.meta.url),'utf8'));
/** 2026-12-07: Skylayer iOS 1.0.0 is public in KR/JP/US (Apple Lookup receipt); sky block only — App Store link, iOS release, two-store copy. */
export const sky100=JSON.parse(readFileSync(new URL('../../public/archive-sky-ios-100-20261207.json',import.meta.url),'utf8'));
const sky100Deltas=JSON.parse(readFileSync(new URL('../../docs/release/sky-ios100-source-deltas-20261207.json',import.meta.url),'utf8'));
// Separate one-market proof; history is checked by reversing exact bytes only.
export const haru100=JSON.parse(readFileSync(new URL('../../public/archive-haru-ios-10-20261208.json',import.meta.url),'utf8'));
const haru100Deltas=JSON.parse(readFileSync(new URL('../../docs/release/haru-ios10-source-deltas-20261208.json',import.meta.url),'utf8'));
export const laterStore = JSON.parse(readFileSync(new URL('../../public/archive-store-check-20261209.json',import.meta.url),'utf8'));
const laterStoreDeltas=JSON.parse(readFileSync(new URL('../../docs/release/store-check-source-deltas-20261209.json',import.meta.url),'utf8'));
/** 2026-12-11: Photo Outlines Android 1.3.0 (65) is in Play production; iOS 1.3.0 is still in review (draw block only). */
export const draw130=JSON.parse(readFileSync(new URL('../../public/archive-draw-android-130-20261211.json',import.meta.url),'utf8'));
const draw130Deltas=JSON.parse(readFileSync(new URL('../../docs/release/draw-android130-source-deltas-20261211.json',import.meta.url),'utf8'));
export const newestIOS = JSON.parse(readFileSync(new URL('../../public/archive-ios-store-check-20261212.json',import.meta.url),'utf8'));
const newestIOSDeltas=JSON.parse(readFileSync(new URL('../../docs/release/ios-store-check-source-deltas-20261212.json',import.meta.url),'utf8'));
/** 2026-12-15: Dialogos Android 1.1.4 (24) is in Play production (published 2026-12-11 08:01 KST); dialogos block only.
 *  Kept apart from playReceipts (whose Draw/Words receipts drive other checks); homepage-refresh adds its checkedAt
 *  to the archive evidence date itself, since the archive card dialogos-android-114-20261213 rests on it. */
export const dialogos114Android=JSON.parse(readFileSync(new URL('../../public/archive-dialogos-android-114-20261215.json',import.meta.url),'utf8'));
const dialogos114Deltas=JSON.parse(readFileSync(new URL('../../docs/release/dialogos-android114-source-deltas-20261215.json',import.meta.url),'utf8'));
/** 2026-12-17: Haru iOS 1.1.1 (KR) and the public Google Play listing, read the same morning; haru block only.
 *  Its names are the public listing names. The archive does not rest on this receipt. */
export const tideStore=JSON.parse(readFileSync(new URL('../../public/archive-tide-131-20261217.json',import.meta.url),'utf8'));
const tideDeltas=JSON.parse(readFileSync(new URL('../../docs/release/tide-131-source-deltas-20261217.json',import.meta.url),'utf8'));
/** 2026-12-22: Haru on both public stores in three markets; the listing name is per language since 1.2.0. */
export const haruStore=JSON.parse(readFileSync(new URL('../../docs/release/haru-store-20261231.json',import.meta.url),'utf8'));
const haruStoreDeltas1222=JSON.parse(readFileSync(new URL('../../docs/release/haru-store-source-deltas-20261222.json',import.meta.url),'utf8'));
const haruStoreDeltas1223=JSON.parse(readFileSync(new URL('../../docs/release/haru-store-source-deltas-20261223.json',import.meta.url),'utf8'));
const haruStoreDeltas1224=JSON.parse(readFileSync(new URL('../../docs/release/haru-store-source-deltas-20261224.json',import.meta.url),'utf8'));
const haruStoreDeltas1227=JSON.parse(readFileSync(new URL('../../docs/release/haru-store-source-deltas-20261227.json',import.meta.url),'utf8'));
/** 2026-12-31: Haru iOS 1.7.0 (Apple Lookup, KR/JP/US); the iOS line of the haru block only. */
const haruStoreDeltas1231=JSON.parse(readFileSync(new URL('../../docs/release/haru-store-source-deltas-20261231.json',import.meta.url),'utf8'));
const haruStoreDeltas1229=JSON.parse(readFileSync(new URL('../../docs/release/haru-store-source-deltas-20261229.json',import.meta.url),'utf8'));
const haruStoreDeltas=JSON.parse(readFileSync(new URL('../../docs/release/haru-store-source-deltas-20261217.json',import.meta.url),'utf8'));
/** 2026-12-21: Korean Bridge 1.2.2 (31) listing images, one set per page language; AppLanding picks the image and the note by language. */
const bridge122MediaDeltas=JSON.parse(readFileSync(new URL('../../docs/release/bridge-122-media-source-deltas-20261221.json',import.meta.url),'utf8'));
/** 2026-12-22: Korean Bridge copy states the public app's own counts (60 topics, 300 learning goals and their audio); bridge block only. */
const bridge122CountsDeltas=JSON.parse(readFileSync(new URL('../../docs/release/bridge-122-counts-source-deltas-20261222.json',import.meta.url),'utf8'));
/** 2026-12-23: Hanpok (Gathering Scroll until 1.1.0) joins the catalog: Android only, public listing in three markets; adds its block and two list entries. */
export const dec23Store=JSON.parse(readFileSync(new URL('../../public/archive-store-check-20261223.json',import.meta.url),'utf8'));
const gathering110Deltas=JSON.parse(readFileSync(new URL('../../docs/release/gathering-hanpok110-source-deltas-20261223.json',import.meta.url),'utf8'));
/** 2026-12-23: Hanpok 1.2.0, public listing in three markets; gathering block only. */
export const hanpok120Store=JSON.parse(readFileSync(new URL('../../public/archive-hanpok-120-20261223.json',import.meta.url),'utf8'));
/** 2026-12-24: Hanpok 1.3.0, public listing in three markets; gathering block only. */
export const hanpok130Store=JSON.parse(readFileSync(new URL('../../public/archive-hanpok-130-20261224.json',import.meta.url),'utf8'));
const gathering130Deltas=JSON.parse(readFileSync(new URL('../../docs/release/gathering-hanpok130-source-deltas-20261224.json',import.meta.url),'utf8'));
/** 2026-12-29: BP Diary Android 1.1.4, public listing in three markets; BP block only. */
export const bp114Store=JSON.parse(readFileSync(new URL('../../public/archive-bp-android-114-20261229.json',import.meta.url),'utf8'));
const bp114Deltas=JSON.parse(readFileSync(new URL('../../docs/release/bp-android114-source-deltas-20261229.json',import.meta.url),'utf8'));
const bpPlay=bp114Store.releases['pipi-bp-android-114-20261229'].markets;
/** 2026-12-28: Spending Log Android 1.0.1, public listing in three markets; spend block only. */
export const spend101Store=JSON.parse(readFileSync(new URL('../../public/archive-spend-android-101-20261228.json',import.meta.url),'utf8'));
const spend101Deltas=JSON.parse(readFileSync(new URL('../../docs/release/spend-android101-source-deltas-20261228.json',import.meta.url),'utf8'));
const spendPlay=spend101Store.releases['pipi-spend-android-101-20261228'].markets;
/** 2026-12-31: Hanpok 1.4.0, public listing in three markets; gathering block only. */
export const hanpok140Store=JSON.parse(readFileSync(new URL('../../public/archive-hanpok-140-20261231.json',import.meta.url),'utf8'));
const gathering140Deltas=JSON.parse(readFileSync(new URL('../../docs/release/gathering-hanpok140-source-deltas-20261231.json',import.meta.url),'utf8'));
/** 2026-12-28: Hanpok 1.3.4, public listing in three markets; gathering block only. */
export const hanpok134Store=JSON.parse(readFileSync(new URL('../../public/archive-hanpok-134-20261228.json',import.meta.url),'utf8'));
const gathering134Deltas=JSON.parse(readFileSync(new URL('../../docs/release/gathering-hanpok134-source-deltas-20261228.json',import.meta.url),'utf8'));
/** 2026-12-25: Hanpok 1.3.3, public listing in three markets; gathering block only. */
export const hanpok133Store=JSON.parse(readFileSync(new URL('../../public/archive-hanpok-133-20261225.json',import.meta.url),'utf8'));
const gathering133Deltas=JSON.parse(readFileSync(new URL('../../docs/release/gathering-hanpok133-source-deltas-20261225.json',import.meta.url),'utf8'));
/** 2026-12-25: Hanpok 1.3.2, public listing in three markets; gathering block only. */
export const hanpok132Store=JSON.parse(readFileSync(new URL('../../public/archive-hanpok-132-20261225.json',import.meta.url),'utf8'));
const gathering132Deltas=JSON.parse(readFileSync(new URL('../../docs/release/gathering-hanpok132-source-deltas-20261225.json',import.meta.url),'utf8'));
/** 2026-12-24: Hanpok 1.3.1, public listing in three markets; gathering block only. */
export const hanpok131Store=JSON.parse(readFileSync(new URL('../../public/archive-hanpok-131-20261224.json',import.meta.url),'utf8'));
const gathering131Deltas=JSON.parse(readFileSync(new URL('../../docs/release/gathering-hanpok131-source-deltas-20261224.json',import.meta.url),'utf8'));
const gathering120Deltas=JSON.parse(readFileSync(new URL('../../docs/release/gathering-hanpok120-source-deltas-20261223.json',import.meta.url),'utf8'));
/** 2026-12-24: Yesternight 1.1.0, public listing in three markets; dream block only. */
export const dream110Store=JSON.parse(readFileSync(new URL('../../public/archive-dream-android-110-20261224.json',import.meta.url),'utf8'));
const dream110Deltas=JSON.parse(readFileSync(new URL('../../docs/release/dream-110-source-deltas-20261224.json',import.meta.url),'utf8'));
/** 2026-12-28: Yesternight 1.1.1, public listing in three markets; dream block only. */
export const dream111Store=JSON.parse(readFileSync(new URL('../../public/archive-dream-android-111-20261228.json',import.meta.url),'utf8'));
const dream111Deltas=JSON.parse(readFileSync(new URL('../../docs/release/dream-111-source-deltas-20261228.json',import.meta.url),'utf8'));
const dreamPlay=dream111Store.releases['pipi-dream-android-111-20261228'].markets;
/** 2026-12-29: Spinfantry 1.6.0, public listing in three markets; legion block, and the landing keeps ばあちゃん whole in this app's cards and captions. */
export const legionStore=JSON.parse(readFileSync(new URL('../../public/archive-legion-android-160-20261229.json',import.meta.url),'utf8'));
const legion160Deltas=JSON.parse(readFileSync(new URL('../../docs/release/legion-160-source-deltas-20261229.json',import.meta.url),'utf8'));
/** 2026-12-25: Spinfantry 1.3.0; legion block, and the landing's browser demo link and stylesheet. */
const legion130Deltas=JSON.parse(readFileSync(new URL('../../docs/release/legion-130-source-deltas-20261225.json',import.meta.url),'utf8'));
/** 2026-12-22: Photo Outlines 1.4.0 (72) is public on both stores in KR/JP/US with identical notes; draw block only. */
export const draw140=JSON.parse(readFileSync(new URL('../../public/archive-draw-140-20261222.json',import.meta.url),'utf8'));
const draw140Deltas=JSON.parse(readFileSync(new URL('../../docs/release/draw-140-source-deltas-20261222.json',import.meta.url),'utf8'));
/** 2026-12-24: Focus 1.3.0 on both stores, Skylayer iOS 1.1.5 and Android 1.2.0, public listings in three markets; those two release blocks only. */
export const dec24Store=JSON.parse(readFileSync(new URL('../../public/archive-store-check-20261224.json',import.meta.url),'utf8'));
/** 2026-12-24: Focus ship growth and the corrected treasure rule; the Skylayer plane card. */
const focusSkyCopyDeltas=JSON.parse(readFileSync(new URL('../../docs/release/focus-sky-copy-source-deltas-20261224.json',import.meta.url),'utf8'));
const dec24Deltas=JSON.parse(readFileSync(new URL('../../docs/release/focus-sky-source-deltas-20261224.json',import.meta.url),'utf8'));
/** 2026-12-24: BP Diary 1.1.1-1.1.3, Play production release history plus the public listing; bp block only. */
export const bpDec24Store=JSON.parse(readFileSync(new URL('../../public/archive-bp-android-releases-20261224.json',import.meta.url),'utf8'));
const bp113Deltas=JSON.parse(readFileSync(new URL('../../docs/release/bp-113-source-deltas-20261224.json',import.meta.url),'utf8'));
/** 2026-12-24: KanaSprout Android 1.1.2, public listing in three markets; hello block only. */
export const hello112Store=JSON.parse(readFileSync(new URL('../../public/archive-hello-android-112-20261224.json',import.meta.url),'utf8'));
const hello112Deltas=JSON.parse(readFileSync(new URL('../../docs/release/hello-android112-source-deltas-20261224.json',import.meta.url),'utf8'));
/** 2026-12-26: KanaSprout iOS 1.1.2 (Apple Lookup, KR/JP/US); hello block only. */
const hello112IOSDeltas=JSON.parse(readFileSync(new URL('../../docs/release/hello-ios112-source-deltas-20261226.json',import.meta.url),'utf8'));
/** 2026-12-26: KanaSprout Android 1.1.3, public listing in three markets; hello block only. */
const hello113Deltas=JSON.parse(readFileSync(new URL('../../docs/release/hello-android113-source-deltas-20261226.json',import.meta.url),'utf8'));
/** 2026-12-28: KanaSprout iOS 1.1.4 (Apple Lookup, KR/JP/US); hello block only. */
export const hello114IOSStore=JSON.parse(readFileSync(new URL('../../public/archive-hello-ios-114-20261228.json',import.meta.url),'utf8'));
const hello114IOSDeltas=JSON.parse(readFileSync(new URL('../../docs/release/hello-ios114-source-deltas-20261228.json',import.meta.url),'utf8'));
const hello113IOSDeltas=JSON.parse(readFileSync(new URL('../../docs/release/hello-ios113-source-deltas-20261227.json',import.meta.url),'utf8'));
/** 2026-12-30: KanaSprout Android 1.1.4 (39), Play production release plus the public listing; hello block only. */
export const hello114Store=JSON.parse(readFileSync(new URL('../../public/archive-hello-android-114-20261230.json',import.meta.url),'utf8'));
const hello114Deltas=JSON.parse(readFileSync(new URL('../../docs/release/hello-android114-source-deltas-20261230.json',import.meta.url),'utf8'));
/** 2026-12-24: Tidewalk Android 1.4.0 (19), Play production release plus the public KR listing; tide block only. */
export const tide140Store=JSON.parse(readFileSync(new URL('../../public/archive-tide-android-140-20261224.json',import.meta.url),'utf8'));
const tide140Deltas=JSON.parse(readFileSync(new URL('../../docs/release/tide-android140-source-deltas-20261224.json',import.meta.url),'utf8'));
/** 2026-12-25: Tidewalk iOS 1.4.0 (Apple Lookup, KR); tide block only. Saved visits are no longer Android only. */
export const tide140IOSStore=JSON.parse(readFileSync(new URL('../../public/archive-tide-ios-140-20261225.json',import.meta.url),'utf8'));
const tide140IOSDeltas=JSON.parse(readFileSync(new URL('../../docs/release/tide-ios140-source-deltas-20261225.json',import.meta.url),'utf8'));
/** 2026-12-25: Tidewalk Android 1.4.1 (20), Play production release plus the public KR listing; tide block only. */
export const tide141Store=JSON.parse(readFileSync(new URL('../../public/archive-tide-android-141-20261225.json',import.meta.url),'utf8'));
const tide141Deltas=JSON.parse(readFileSync(new URL('../../docs/release/tide-android141-source-deltas-20261225.json',import.meta.url),'utf8'));
/** 2026-12-26: Tidewalk iOS 1.4.1 (Apple Lookup, KR); tide block only. The high-tide caution is no longer Android only. */
export const tide141IOSStore=JSON.parse(readFileSync(new URL('../../public/archive-tide-ios-141-20261226.json',import.meta.url),'utf8'));
const tide141IOSDeltas=JSON.parse(readFileSync(new URL('../../docs/release/tide-ios141-source-deltas-20261226.json',import.meta.url),'utf8'));
/** 2026-12-26: Tidewalk Android 1.4.2 (21), Play production release plus the public KR listing; tide block only. */
export const tide142Store=JSON.parse(readFileSync(new URL('../../public/archive-tide-android-142-20261226.json',import.meta.url),'utf8'));
const tide142Deltas=JSON.parse(readFileSync(new URL('../../docs/release/tide-android142-source-deltas-20261226.json',import.meta.url),'utf8'));
/** 2026-12-27: Tidewalk iOS 1.4.2 (Apple Lookup, KR); tide block only. */
export const tide142IOSStore=JSON.parse(readFileSync(new URL('../../public/archive-tide-ios-142-20261227.json',import.meta.url),'utf8'));
const tide142IOSDeltas=JSON.parse(readFileSync(new URL('../../docs/release/tide-ios142-source-deltas-20261227.json',import.meta.url),'utf8'));
/** 2026-12-26: Dialogos 1.1.5 (25) on both stores (Apple Lookup in KR/JP/US, Play production release); dialogos block and its older-screens note only. */
export const dialogos115Store=JSON.parse(readFileSync(new URL('../../public/archive-dialogos-115-20261226.json',import.meta.url),'utf8'));
const dialogos115Deltas=JSON.parse(readFileSync(new URL('../../docs/release/dialogos-115-source-deltas-20261226.json',import.meta.url),'utf8'));
/** 2026-12-26: Dialogos landing copy — sources are shown when a reply quotes a passage, not on every reply; dialogos block only. */
const dialogosSourceClaimDeltas=JSON.parse(readFileSync(new URL('../../docs/release/dialogos-source-claim-deltas-20261226.json',import.meta.url),'utf8'));
/** 2026-12-26: Hangul Voyage 1.5.2 (40) on both stores (Apple Lookup in KR/JP/US, Play production release and public listings), with the current store names; voyage block only. */
export const voyage152Store=JSON.parse(readFileSync(new URL('../../public/archive-voyage-152-20261226.json',import.meta.url),'utf8'));
const voyage152Deltas=JSON.parse(readFileSync(new URL('../../docs/release/voyage-152-source-deltas-20261226.json',import.meta.url),'utf8'));
/** 2026-12-26: Korean Bridge 1.2.3 (32) on both stores (Apple Lookup in KR/JP/US, Play production release and public listings); bridge block only. */
export const bridge123Store=JSON.parse(readFileSync(new URL('../../public/archive-bridge-123-20261226.json',import.meta.url),'utf8'));
const bridge123Deltas=JSON.parse(readFileSync(new URL('../../docs/release/bridge-123-source-deltas-20261226.json',import.meta.url),'utf8'));
/** 2026-12-26: Photo Outlines Android 1.4.2 (74), Play production release plus the public listing in three markets; draw release rows only. */
export const draw142Store=JSON.parse(readFileSync(new URL('../../public/archive-draw-android-142-20261226.json',import.meta.url),'utf8'));
const draw142Deltas=JSON.parse(readFileSync(new URL('../../docs/release/draw-android142-source-deltas-20261226.json',import.meta.url),'utf8'));
/** 2026-12-31: Photo Outlines Android 2.0.0 (79), Play production release plus the public listing in three markets; draw release rows and the drawing guide card.
 *  Play Console published it on Dec 31 at 00:00 KST while the listings show Dec 30, so `date` is the Play Console day. iOS stays at 1.4.0. */
export const draw200Store=JSON.parse(readFileSync(new URL('../../public/archive-draw-android-200-20261231.json',import.meta.url),'utf8'));
const draw200Deltas=JSON.parse(readFileSync(new URL('../../docs/release/draw-android200-source-deltas-20261231.json',import.meta.url),'utf8'));
/** 2026-12-27: Korean Bridge Android 1.2.4 (33), Play production release plus the public listing in three markets; bridge release rows only. iOS stays at 1.2.3. */
export const bridge124Store=JSON.parse(readFileSync(new URL('../../public/archive-bridge-android-124-20261227.json',import.meta.url),'utf8'));
const bridge124Deltas=JSON.parse(readFileSync(new URL('../../docs/release/bridge-android124-source-deltas-20261227.json',import.meta.url),'utf8'));
/** 2026-12-28: Mood Tile 1.0.16 (31) on both stores (Apple Lookup in KR/JP/US, Play production release and public listings); log release rows only. */
export const log1016Store=JSON.parse(readFileSync(new URL('../../public/archive-log-1016-20261228.json',import.meta.url),'utf8'));
const log1016Deltas=JSON.parse(readFileSync(new URL('../../docs/release/log-1016-source-deltas-20261228.json',import.meta.url),'utf8'));
/** 2026-12-28: Hangul Voyage Android 1.5.3 (41), Play production release plus the public listing in three markets; voyage release rows only. */
const voyage153Deltas=JSON.parse(readFileSync(new URL('../../docs/release/voyage-android153-source-deltas-20261228.json',import.meta.url),'utf8'));
/** 2026-12-30: Focus 1.3.2 (64) and Hangul Voyage 1.5.4 (42) on both stores (Apple Lookup in KR/JP/US, Play production release and public listings); those two release blocks only. */
export const focus132Store=JSON.parse(readFileSync(new URL('../../public/archive-focus-132-20261230.json',import.meta.url),'utf8'));
export const voyage154Store=JSON.parse(readFileSync(new URL('../../public/archive-voyage-154-20261230.json',import.meta.url),'utf8'));
const focusVoyageDeltas=JSON.parse(readFileSync(new URL('../../docs/release/focus-voyage-source-deltas-20261230.json',import.meta.url),'utf8'));
/** Play production receipts newer than the 2026-12-09 store check; they win over it for their app. */
/** 2026-12-31: Hangul Voyage Android 1.5.6 (45), Play production release plus the public listing in three markets; voyage release rows only. iOS stays at 1.5.4. */
export const voyage156Store=JSON.parse(readFileSync(new URL('../../public/archive-voyage-android-156-20261231.json',import.meta.url),'utf8'));
const voyage156Deltas=JSON.parse(readFileSync(new URL('../../docs/release/voyage-android156-source-deltas-20261231.json',import.meta.url),'utf8'));
/** 2027-01-01: Hangul Voyage Android 1.5.7 (48), Play production release plus the public listing in three markets; voyage release rows only. iOS stays at 1.5.4. */
export const voyage157Store=JSON.parse(readFileSync(new URL('../../public/archive-voyage-android-157-20270101.json',import.meta.url),'utf8'));
const voyage157Deltas=JSON.parse(readFileSync(new URL('../../docs/release/voyage-android157-source-deltas-20270101.json',import.meta.url),'utf8'));
/** 2027-01-01: Hangul Voyage iOS 1.5.6 (Apple Lookup, KR/JP/US); voyage release rows only. Android stays at 1.5.7. */
export const voyage156IOSStore=JSON.parse(readFileSync(new URL('../../public/archive-voyage-ios-156-20270101.json',import.meta.url),'utf8'));
const voyage156IOSDeltas=JSON.parse(readFileSync(new URL('../../docs/release/voyage-ios156-source-deltas-20270101.json',import.meta.url),'utf8'));
const newestPlay={'pipi-hello':hello114Store.android,'pipi-bp':{...bpPlay.KR,date:bpPlay.KR.listingUpdated,checkedAt:bp114Store.observedAt},'pipi-draw':draw200Store.android,'pipi-tide':tide142Store.android.KR,dialogos:dialogos115Store.android,'pipi-focus':focus132Store.android,'pipi-word-voyage':voyage157Store.android,'pipi-bridge':bridge124Store.android,'pipi-log':log1016Store.android,'pipi-spend':{...spendPlay.KR,date:spendPlay.KR.listingUpdated,checkedAt:spend101Store.observedAt}};
/** 2026-12-28: Photo Outlines landing lead and search description mention printing and PDF; draw copy only. */
const drawPrintCopyDeltas=JSON.parse(readFileSync(new URL('../../docs/release/draw-print-copy-source-deltas-20261228.json',import.meta.url),'utf8'));
const companyAudit=JSON.parse(readFileSync(new URL('../../public/archive-company-audit-20261230.json',import.meta.url),'utf8'));
const companyDeltas=JSON.parse(readFileSync(new URL('../../docs/release/company-audit-source-deltas-20261230.json',import.meta.url),'utf8'));
const companyAudit31=JSON.parse(readFileSync(new URL("../../public/archive-company-audit-20261231.json",import.meta.url),"utf8"));
const companyDeltas31=JSON.parse(readFileSync(new URL("../../docs/release/company-audit-source-deltas-20261231.json",import.meta.url),"utf8"));
const sky130Deltas=JSON.parse(readFileSync(new URL("../../docs/release/sky-ios130-source-deltas-20261231.json",import.meta.url),"utf8"));
/** 2026-12-31: Korean Bridge introduction names the short sound effects of 1.2.4, once iOS 1.2.4 was public; the audio card in ko, ja and en only. */
const bridgeSoundIntroDeltas=JSON.parse(readFileSync(new URL('../../docs/release/bridge-sound-intro-source-deltas-20261231.json',import.meta.url),'utf8'));
export const laterLayers=[voyage156IOSDeltas,voyage157Deltas,bridgeSoundIntroDeltas,companyDeltas31,sky130Deltas,voyage156Deltas,gathering140Deltas,haruStoreDeltas1231,draw200Deltas,companyDeltas,focusVoyageDeltas,legion160Deltas,hello114Deltas,bp114Deltas,haruStoreDeltas1229,drawPrintCopyDeltas,hello114IOSDeltas,dream111Deltas,spend101Deltas,gathering134Deltas,voyage153Deltas,log1016Deltas,tide142IOSDeltas,bridge124Deltas,hello113IOSDeltas,haruStoreDeltas1227,hello113Deltas,tide142Deltas,draw142Deltas,hello112IOSDeltas,bridge123Deltas,tide141IOSDeltas,voyage152Deltas,dialogosSourceClaimDeltas,dialogos115Deltas,gathering133Deltas,tide141Deltas,tide140IOSDeltas,legion130Deltas,gathering132Deltas,tide140Deltas,hello112Deltas,focusSkyCopyDeltas,dec24Deltas,bp113Deltas,gathering131Deltas,gathering130Deltas,dream110Deltas,haruStoreDeltas1224,haruStoreDeltas1223,gathering120Deltas,draw140Deltas,gathering110Deltas,bridge122CountsDeltas,haruStoreDeltas1222,bridge122MediaDeltas,tideDeltas,haruStoreDeltas,dialogos114Deltas,newestIOSDeltas,draw130Deltas,laterStoreDeltas,haru100Deltas,sky100Deltas,legionSpinfantryDeltas,marketDeltas,dec1AndroidDeltas,draw126Deltas,dialogos111Deltas,cssCleanupDeltas,historyDeltas,storeRecheckDeltas,refreshDeltas,screenshotDeltas,laterDeltas];
/** Sources removed after their last recorded layer. Their last bytes are kept so the history chain still checks;
 *  a retired file must stay absent (re-adding it means recording a new layer instead). */
export const retiredSources=JSON.parse(readFileSync(new URL('../../docs/release/home-catalog-retired-sources-20261119.json',import.meta.url),'utf8'));
export function sourceText(file){
 const path=new URL('../../'+file,import.meta.url);const retired=retiredSources[file];
 if(!retired)return readFileSync(path,'utf8');
 assert.equal(existsSync(path),false,`retired source re-added without a new layer: ${file}`);
 assert.equal(createHash('sha256').update(retired.content).digest('hex'),retired.sha256,`retired source record intact: ${file}`);
 return retired.content;
}
const sha=s=>createHash('sha256').update(s).digest('hex');
const reverseRow=(row,file,text)=>{
 for(const d of row.deltas){assert.equal(text.split(d.new).length-1,1,`exact delta once: ${file}`);text=text.replace(d.new,d.old);}
 assert.equal(sha(text),row.beforeSHA256,`historical source restored: ${file}`);return text;
};
/** Current bytes back to the synced bytes: only the exact approved later edits reverse, newest first.
 *  `through` stops after that many layers (0 = none), so each layer can be checked on its own bytes. */
export function beforeLaterEdits(file,text,{through=laterLayers.length}={}){
 for(const layer of laterLayers.slice(0,through)){
  const row=layer[file];if(!row)continue;
  assert.equal(sha(text),row.afterSHA256,`unrecorded source edit: ${file}`);text=reverseRow(row,file,text);
 }
 return text;
}
/** Only exact approved bytes reverse to history. Missing/unknown edits are failures, not exemptions. */
export function beforeReleaseSync(file,text){
 for(const layer of laterLayers){const later=layer[file];if(later&&sha(text)===later.afterSHA256)text=reverseRow(later,file,text);}
 const row=syncDeltas[file];assert.ok(row,file);assert.equal(sha(text),row.afterSHA256,`unrecorded source edit: ${file}`);
 for(const d of row.deltas){assert.equal(text.split(d.new).length-1,1,`exact delta once: ${file}`);text=text.replace(d.new,d.old);}
 assert.equal(sha(text),row.beforeSHA256,`historical source restored: ${file}`);return text;
}
const suffixes={'pipi-word-voyage':'wordvoyage',dialogos:'thus',kkachi:'kkachi','gathering-scroll':'gathering',starbreak:'gullshoal',snapdrill:'drill'};
/** Hanpok's newest public receipt: its three-market 1.4.0 listing (2026-12-31). */
const gatheringPlay=hanpok140Store.releases['gathering-scroll-android-140-20261231'].markets;
export const packageFor=slug=>'com.pifl.pipi.'+(suffixes[slug]??slug.replace('pipi-',''));
/** Same-receipt iOS markets for apps first published after the 2026-11-16 sync (names differ per storefront). */
const laterIOSMarkets={'pipi-sky':sky100,haru:haru100};
const marketIOS=(slug,C='KR')=>{const m=laterIOSMarkets[slug]?.markets[C];return m&&{...m,trackId:m.appId,currentVersionReleaseDate:m.releaseTimestamp};};
const currentIOSPrior=slug=>{if(slug==='pipi-log'||slug==='pipi-hello'||slug==='pipi-bridge'||slug==='pipi-word-voyage'||slug==='pipi-focus'||slug==='dialogos'||slug==='pipi-tide'||slug==='haru'||slug==='pipi-draw'){const h={'pipi-log':log1016Store,'pipi-hello':hello114IOSStore,'pipi-bridge':bridge123Store,'pipi-word-voyage':voyage156IOSStore,'pipi-focus':focus132Store,dialogos:dialogos115Store,'pipi-tide':tide142IOSStore,haru:haruStore,'pipi-draw':draw140}[slug].ios.KR;return {...h,trackId:h.appId,trackName:h.name,currentVersionReleaseDate:h.releaseTimestamp};}const m=(dec24Store.ios[slug]??newestIOS.ios[slug]??laterStore.ios[slug])?.markets.KR;if(m)return {...m,trackId:m.appId,currentVersionReleaseDate:m.releaseTimestamp};if(slug==='pipi-draw')return {...draw126.markets.KR,trackId:draw126.markets.KR.appId,currentVersionReleaseDate:draw126.markets.KR.releaseTimestamp};if(laterIOSMarkets[slug])return marketIOS(slug);const prior=refreshReceipt.ios.KR.apps.find(a=>a.bundleId===packageFor(slug));const latest=historyLatest.ios.find(a=>a.app===slug);return latest?{...prior,...latest}:prior;};
const dec1Receipt = file => JSON.parse(readFileSync(new URL('../../public/'+file,import.meta.url),'utf8'));
export const dec1Android = {'pipi-draw':dec1Receipt('archive-draw-android-128-20261201.json'),'pipi-words':dec1Receipt('archive-words-android-113-20261201.json')};
/** Newest Play production receipt per app; Draw moved from the Dec 1 receipt to 1.3.0 on Dec 11. */
export const playReceipts = {...dec1Android,'pipi-draw':draw130};
const currentAndroidBefore=slug=>{const m=(dec24Store.android[slug]??laterStore.android[slug])?.markets.KR;if(m)return {...refreshReceipt.android.find(a=>a.package===packageFor(slug)),...m,package:m.packageId,updated:m.listingUpdated};const prior=refreshReceipt.android.find(a=>a.package===packageFor(slug));const latest=historyLatest.android.find(a=>a.app===slug);return playReceipts[slug]?{...prior,...latest,...playReceipts[slug],updated:playReceipts[slug].date}:latest?{...prior,...latest}:slug==='pipi-dday'?{...prior,...storeRecheck.android.find(a=>a.package===packageFor(slug))}:prior;};
// A newer Play receipt keeps only the identity fields (package, name) of the older record; its notes and dates are its own.
const currentAndroidPrior=slug=>{if(slug==='gathering-scroll'){const h=gatheringPlay.KR;return {...h,package:new URL(h.url).searchParams.get('id'),updated:h.listingUpdated};}if(slug==='pipi-dream'){const h=dreamPlay.KR;return {...h,package:new URL(h.url).searchParams.get('id'),updated:h.listingUpdated};}if(slug==='haru'){const h=haruStore.android.KR;return {...h,package:h.packageId,updated:h.listingUpdated};}if(slug==='pipi-legion'){const h=legionStore.releases['pipi-legion-android-160-20261229'].markets.KR;return {...h,package:new URL(h.url).searchParams.get('id'),updated:h.listingUpdated};}const base=currentAndroidBefore(slug);const n=newestPlay[slug];if(!n)return base;const {releaseNotes,listingUpdated,observedAt,screenshotSHA256,...identity}=base;return {...identity,version:n.version,updated:n.date,releaseNotes:n.releaseNotes,observedAt:n.checkedAt};};
const auditRelease=(slug,platform)=>[...Object.values(companyAudit.releases),...Object.values(companyAudit31.releases)].filter(r=>r.app===slug&&r.platform===platform).sort((a,b)=>b.date.localeCompare(a.date)||b.version.localeCompare(a.version,undefined,{numeric:true}))[0];
export const currentIOS=slug=>{if(companyAudit31.latest[slug]?.ios)return companyAudit31.iosRoster.KR[packageFor(slug)];const current=companyAudit.iosRoster.KR[packageFor(slug)];const r=companyAudit.latest[slug]?.ios;if(r&&current)return current;return currentIOSPrior(slug);};
export const currentAndroid=slug=>{const r=auditRelease(slug,'android');if(r){const m=r.markets.KR;return {...m,updated:r.date,package:new URL(m.url).searchParams.get('id')};}const prior=currentAndroidPrior(slug);const a=companyAudit.latest[slug]?.android;return a?{...prior,version:a.version,updated:a.updated}:prior;};
export const androidDay=a=>a.updated.match(/\d+/g).map((s,i)=>i?s.padStart(2,'0'):s).join('-');

export const checkedAtFor=(slug,platform)=>companyAudit31.latest[slug]?.[platform]?.checkedAt??companyAudit.latest[slug]?.[platform]?.checkedAt??(slug==='pipi-log'?log1016Store.observedAt:slug==='pipi-hello'&&platform==='ios'?hello114IOSStore.observedAt:slug==='pipi-bridge'?(platform==='android'?bridge124Store:bridge123Store).observedAt:slug==='pipi-word-voyage'?(platform==='android'?voyage157Store:voyage156IOSStore).observedAt:slug==='pipi-focus'?focus132Store.observedAt:slug==='dialogos'?dialogos115Store.observedAt:slug==='pipi-draw'?(platform==='android'?draw200Store:draw140).observedAt:slug==='gathering-scroll'?hanpok140Store.observedAt:slug==='pipi-dream'?dream111Store.observedAt:slug==='pipi-tide'?(platform==='android'?tide142Store:tide142IOSStore).observedAt:slug==='haru'?haruStore.observedAt:slug==='pipi-legion'?legionStore.observedAt:dec24Store[platform][slug]?dec24Store.observedAt:platform==='ios'&&newestIOS.ios[slug]?newestIOS.observedAt:platform==='android'&&newestPlay[slug]?newestPlay[slug].checkedAt:laterStore[platform][slug]?laterStore.observedAt:platform==='android'&&playReceipts[slug]?playReceipts[slug].checkedAt:slug==='pipi-draw'&&platform==='ios'?draw126.checkedAt:platform==='ios'&&laterIOSMarkets[slug]?laterIOSMarkets[slug].checkedAt:historyLatest[platform].some(a=>a.app===slug)?historyLatest.observedAt:slug==='pipi-dday'&&platform==='android'?storeRecheck.observedAt:refreshReceipt.observedAt);
export const currentIOSName=(slug,lang)=>{const C={ko:'KR',ja:'JP',en:'US'}[lang];if(slug==='starbreak')return companyAudit.iosRoster[C][packageFor(slug)]?.trackName;if(slug==='haru')return haruStore.ios[C].name;if(slug==='pipi-word-voyage')return voyage156IOSStore.ios[C].name;if(laterIOSMarkets[slug])return (marketIOS(slug,C)??marketIOS(slug)).trackName;return syncReceipt.ios[C].apps.find(a=>a.bundleId===packageFor(slug))?.trackName??currentIOS(slug)?.trackName};
export const currentAndroidName=(slug,lang)=>['pipi-habit','starbreak','snapdrill'].includes(slug)?auditRelease(slug,'android').markets[{ko:'KR',ja:'JP',en:'US'}[lang]].name:slug==='pipi-word-voyage'?voyage157Store.android.publicListing.markets[{ko:'KR',ja:'JP',en:'US'}[lang]].name:slug==='gathering-scroll'?gatheringPlay[{ko:'KR',ja:'JP',en:'US'}[lang]].name:slug==='haru'?haruStore.android[{ko:'KR',ja:'JP',en:'US'}[lang]].name:slug==='pipi-legion'?{ko:'물레 군단',en:'Spinfantry',ja:'Spinfantry'}[lang]:lang==='ko'||slug==='pipi-tide'?currentAndroid(slug)?.name:syncReceipt.nativeAndroidNames[{ja:'JP',en:'US'}[lang]].apps.find(a=>new URL(a.url).searchParams.get('id')===packageFor(slug))?.name;

const kstDay = timestamp => new Intl.DateTimeFormat('sv-SE',{
timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit',
}).format(new Date(timestamp));
export const expectedRelease=(slug,platform)=>{const verified=companyAudit31.latest[slug]?.[platform]??companyAudit.latest[slug]?.[platform];if(verified)return verified;const r=platform==='ios'?currentIOS(slug):currentAndroid(slug);return {version:r.version,updated:platform==='ios'?(slug==='pipi-log'||slug==='pipi-hello'||slug==='pipi-word-voyage'||slug==='pipi-focus'||slug==='pipi-tide'||laterStore.ios[slug]||slug==='pipi-draw'||laterIOSMarkets[slug]||historyLatest.ios.some(a=>a.app===slug)?kstDay(r.currentVersionReleaseDate):r.currentVersionReleaseDate.slice(0,10)):androidDay(r),checkedAt:checkedAtFor(slug,platform)};};
