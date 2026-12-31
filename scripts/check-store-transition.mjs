#!/usr/bin/env node
import { appIconSrc } from "../src/data/app-icons.mjs";
/** Assert built store-transition copy and cross-platform release/identity contracts. No network. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
// Expected release facts come from the latest public receipt, not from hand-typed versions.
const receipt = JSON.parse(readFileSync(new URL('../docs/release/homepage-app-audit-20261102.json', import.meta.url), 'utf8')).apps;
const seen = (slug) => receipt.find((a) => a.slug === slug);
const laterLogIOS = JSON.parse(readFileSync(new URL('../docs/release/log-ios-public-20261106.json', import.meta.url), 'utf8'));
const laterBridgeIOS = JSON.parse(readFileSync(new URL('../docs/release/bridge-ios-public-20261111.json', import.meta.url), 'utf8'));
const laterVoyageAndroid = JSON.parse(readFileSync(new URL('../docs/release/voyage-android-public-20261113.json', import.meta.url), 'utf8'));
const laterIOS = { 'pipi-log': laterLogIOS, 'pipi-bridge': laterBridgeIOS };
const laterAndroid = { 'pipi-word-voyage': laterVoyageAndroid };
const currentPublic = JSON.parse(readFileSync(new URL('../docs/release/homepage-refresh-public-20261117.json',import.meta.url),'utf8'));
const recheckPublic = JSON.parse(readFileSync(new URL('../docs/release/homepage-store-recheck-20261118.json',import.meta.url),'utf8'));
const packageFor=slug=>'com.pifl.pipi.'+({'pipi-word-voyage':'wordvoyage',dialogos:'thus',kkachi:'kkachi','gathering-scroll':'gathering',starbreak:'gullshoal',snapdrill:'drill'}[slug]??slug.replace('pipi-',''));
const latest = JSON.parse(readFileSync(new URL('../docs/release/homepage-current-store-20261119.json',import.meta.url),'utf8'));
const draw126 = JSON.parse(readFileSync(new URL('../public/archive-draw-ios-126-20261126.json',import.meta.url),'utf8'));
// 2026-12-07: Skylayer iOS 1.0.0 public in KR/JP/US (Apple Lookup receipt).
const sky100 = JSON.parse(readFileSync(new URL('../public/archive-sky-ios-100-20261207.json',import.meta.url),'utf8'));
const haru100 = JSON.parse(readFileSync(new URL('../public/archive-haru-ios-10-20261208.json',import.meta.url),'utf8'));
// 2026-12-17: Haru iOS 1.1.1 and its public Google Play listing (same-morning receipt).
const tideStore = JSON.parse(readFileSync(new URL('../public/archive-tide-131-20261217.json',import.meta.url),'utf8'));
// 2026-12-27: Tidewalk iOS 1.4.2 (Apple Lookup, KR).
const tide142ios = JSON.parse(readFileSync(new URL('../public/archive-tide-ios-142-20261227.json',import.meta.url),'utf8'));
const haruStore = JSON.parse(readFileSync(new URL('../docs/release/haru-store-20261231.json',import.meta.url),'utf8'));
const recent=JSON.parse(readFileSync(new URL('../public/archive-store-check-20261209.json',import.meta.url),'utf8'));
const newestIOS=JSON.parse(readFileSync(new URL('../public/archive-ios-store-check-20261212.json',import.meta.url),'utf8'));
// 2026-12-22: Photo Outlines 1.4.0 (72) on both stores (Apple lookup + Play production receipt).
const draw140=JSON.parse(readFileSync(new URL('../public/archive-draw-140-20261222.json',import.meta.url),'utf8'));
// 2026-12-24: Focus and Skylayer on both stores, public listings read in KR/JP/US.
const dec24Store=JSON.parse(readFileSync(new URL('../public/archive-store-check-20261224.json',import.meta.url),'utf8'));
// 2026-12-26: Dialogos 1.1.5 (25) on both stores (Apple Lookup in KR/JP/US, Play production release).
const dialogos115=JSON.parse(readFileSync(new URL('../public/archive-dialogos-115-20261226.json',import.meta.url),'utf8'));
// 2026-12-26: Hangul Voyage listing images, unchanged since 1.5.2 (40).
const voyageListing=JSON.parse(readFileSync(new URL('../docs/release/voyage-152-listing-media-20261226.json',import.meta.url),'utf8'));
// 2026-12-26: Korean Bridge 1.2.3 (32); its Apple Lookup in KR/JP/US is the current iOS version.
const bridge123=JSON.parse(readFileSync(new URL('../public/archive-bridge-123-20261226.json',import.meta.url),'utf8'));
// 2026-12-28: KanaSprout iOS 1.1.4 (Apple Lookup, KR/JP/US).
const hello114ios=JSON.parse(readFileSync(new URL('../public/archive-hello-ios-114-20261228.json',import.meta.url),'utf8'));
// 2026-12-28: Mood Tile 1.0.16 (31) on both stores (Apple Lookup in KR/JP/US, Play production release).
const log1016=JSON.parse(readFileSync(new URL('../public/archive-log-1016-20261228.json',import.meta.url),'utf8'));
// 2026-12-30: Focus 1.3.2 (64) and Hangul Voyage 1.5.4 (42) on both stores (Apple Lookup and public Play listings in KR/JP/US, Play production releases).
const focus132=JSON.parse(readFileSync(new URL('../public/archive-focus-132-20261230.json',import.meta.url),'utf8'));
// 2027-01-01: Hangul Voyage iOS 1.5.6 (Apple Lookup, KR/JP/US).
const voyage156ios=JSON.parse(readFileSync(new URL('../public/archive-voyage-ios-156-20270101.json',import.meta.url),'utf8'));
const companyAudit=JSON.parse(readFileSync(new URL('../public/archive-company-audit-20261230.json',import.meta.url),'utf8'));
const audit31=JSON.parse(readFileSync(new URL('../public/archive-company-audit-20261231.json',import.meta.url),'utf8'));
const recentIOS=slug=>audit31.latest[slug]?.ios?{...audit31.iosRoster.KR[packageFor(slug)],releaseTimestamp:audit31.iosRoster.KR[packageFor(slug)].currentVersionReleaseDate}:companyAudit.latest[slug]?.ios?{...companyAudit.iosRoster.KR[packageFor(slug)],releaseTimestamp:companyAudit.iosRoster.KR[packageFor(slug)].currentVersionReleaseDate}:slug==='pipi-focus'?focus132.ios.KR:slug==='pipi-log'?log1016.ios.KR:slug==='pipi-hello'?hello114ios.ios.KR:slug==='pipi-bridge'?bridge123.ios.KR:slug==='pipi-word-voyage'?voyage156ios.ios.KR:slug==='dialogos'?dialogos115.ios.KR:slug==='pipi-draw'?draw140.ios.KR:slug==='pipi-tide'?tide142ios.ios.KR:slug==='haru'?haruStore.ios.KR:(dec24Store.ios[slug]??newestIOS.ios[slug]??recent.ios[slug])?.markets.KR;
const iosRecord = slug => recentIOS(slug)?{...recentIOS(slug),currentVersionReleaseDate:recentIOS(slug).releaseTimestamp}:slug==='pipi-draw'
  ? {...draw126.markets.KR,currentVersionReleaseDate:draw126.markets.KR.releaseTimestamp}
  : slug==='pipi-sky'
  ? {...sky100.markets.KR,currentVersionReleaseDate:sky100.markets.KR.releaseTimestamp}
  : latest.ios.find(a=>a.app===slug) ?? currentPublic.ios.KR.apps.find(a=>a.bundleId===packageFor(slug));
const exactPlayReceipt = file => JSON.parse(readFileSync(new URL('../public/'+file,import.meta.url),'utf8'));
const dec1Android = {'pipi-draw':exactPlayReceipt('archive-draw-android-128-20261201.json'),'pipi-words':exactPlayReceipt('archive-words-android-113-20261201.json')};
// 2026-12-11: Photo Outlines Android 1.3.0 (65) supersedes its Dec 1 receipt.
const playReceipts = {...dec1Android,'pipi-draw':exactPlayReceipt('archive-draw-android-130-20261211.json')};
for (const [slug,row] of Object.entries(playReceipts)) assert.equal(new URL(row.url).searchParams.get('id'),packageFor(slug));
// 2026-12-31: Hanpok (gathering-scroll) 1.4.0, public listing read in KR/JP/US.
const hanpokStore = exactPlayReceipt('archive-hanpok-140-20261231.json');
const hanpok140 = hanpokStore.releases['gathering-scroll-android-140-20261231'].markets.KR;
// 2026-12-28: Spending Log (pipi-spend) 1.0.1, public listing read in KR/JP/US.
const spendStore = exactPlayReceipt('archive-spend-android-101-20261228.json');
const spend101 = spendStore.releases['pipi-spend-android-101-20261228'].markets.KR;
// 2026-12-28: Yesternight 1.1.1, public listing read in KR/JP/US.
const dreamStore = exactPlayReceipt('archive-dream-android-111-20261228.json');
const dream111 = dreamStore.releases['pipi-dream-android-111-20261228'].markets.KR;
// 2026-12-29: Spinfantry (pipi-legion) 1.6.0, public listing read in KR/JP/US.
const legionStore = exactPlayReceipt('archive-legion-android-160-20261229.json');
const legion160 = legionStore.releases['pipi-legion-android-160-20261229'].markets.KR;
// 2026-12-29: BP Diary (pipi-bp) 1.1.4, public listing read in KR/JP/US.
const bpStore = exactPlayReceipt('archive-bp-android-114-20261229.json');
const bp114 = bpStore.releases['pipi-bp-android-114-20261229'].markets.KR;
// 2026-12-30: KanaSprout Android 1.1.4 (39), Play production release plus the public listing in KR/JP/US.
const hello114 = exactPlayReceipt('archive-hello-android-114-20261230.json');
// 2026-12-26: Tidewalk Android 1.4.2 (21), Play production release plus the public KR listing.
const tide142 = exactPlayReceipt('archive-tide-android-142-20261226.json');
// 2026-12-31: Photo Outlines Android 2.0.0 (79), Play production release plus the public listing in KR/JP/US. iOS stays at 1.4.0.
const draw200 = exactPlayReceipt('archive-draw-android-200-20261231.json');
// 2026-12-27: Korean Bridge Android 1.2.4 (33), Play production release plus the public listing in KR/JP/US. iOS stays at 1.2.3.
const bridge124 = exactPlayReceipt('archive-bridge-android-124-20261227.json');
// 2027-01-01: Hangul Voyage Android 1.5.7 (48), Play production release plus the public listing in KR/JP/US.
const voyage157 = exactPlayReceipt('archive-voyage-android-157-20270101.json');
const newestPlay = {'pipi-legion':{...legion160,date:legion160.listingUpdated,checkedAt:legionStore.observedAt},'pipi-hello':hello114.android,'pipi-bp':{...bp114,date:bp114.listingUpdated,checkedAt:bpStore.observedAt},'pipi-dream':{...dream111,date:dream111.listingUpdated,checkedAt:dreamStore.observedAt},'pipi-draw':draw200.android,'gathering-scroll':{...hanpok140,date:hanpok140.listingUpdated,checkedAt:hanpokStore.observedAt},'pipi-tide':tide142.android.KR,dialogos:dialogos115.android,'pipi-focus':focus132.android,'pipi-word-voyage':voyage157.android,'pipi-bridge':bridge124.android,'pipi-log':log1016.android,'pipi-spend':{...spend101,date:spend101.listingUpdated,checkedAt:spendStore.observedAt}};
for (const [slug,row] of Object.entries(newestPlay)) assert.equal(new URL(row.url).searchParams.get('id'),packageFor(slug));
const androidRecord = slug => audit31.latest[slug]?.android?audit31.latest[slug].android:companyAudit.latest[slug]?.android?{...companyAudit.latest[slug].android,updated:companyAudit.latest[slug].android.updated}:slug==='haru' ? {...haruStore.android.KR,updated:haruStore.android.KR.listingUpdated} : newestPlay[slug] ? {...newestPlay[slug],updated:newestPlay[slug].date} : (dec24Store.android[slug]??recent.android[slug])?{...(dec24Store.android[slug]??recent.android[slug]).markets.KR,updated:(dec24Store.android[slug]??recent.android[slug]).markets.KR.listingUpdated}:(playReceipts[slug] ? {...playReceipts[slug],updated:playReceipts[slug].date} : null) ?? latest.android.find(a=>a.app===slug) ?? recheckPublic.android.find(a=>a.package===packageFor(slug)) ?? currentPublic.android.find(a=>a.package===packageFor(slug));
const marketUpdates = exactPlayReceipt('archive-ios-market-updates-20261202.json');
const marketFor = slug => !companyAudit.latest[slug]?.ios && !recentIOS(slug) ? marketUpdates.apps[slug]?.markets : undefined;
const iosVersion = (slug) => iosRecord(slug)?.version;
const androidVersion = (slug) => androidRecord(slug)?.version;
const shared = (slug) => (iosVersion(slug) === androidVersion(slug) ? iosVersion(slug) : undefined);
const iosDay = (slug) => {
  const t = iosRecord(slug).currentVersionReleaseDate;
  return recentIOS(slug) || slug==='pipi-draw' || slug==='pipi-sky' || latest.ios.some(a => a.app === slug)
    ? new Intl.DateTimeFormat('sv-SE', {timeZone:'Asia/Seoul', year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(t))
    : t.slice(0, 10);
};
const playDay = (slug) => androidRecord(slug).updated.match(/\d+/g).map((s,i)=>i?s.padStart(2,'0'):s).join('-');
const latestDay = (slug) => [iosDay(slug), playDay(slug),...(marketFor(slug)?Object.values(marketFor(slug)).map(r=>r.dateKST):[])].sort().at(-1);
const { liveApps, formatDate } = await import('../src/data/apps.ts');
// Expected observation days come from the receipt, so a wrong checkedAt in apps.ts cannot set its own expectation.
const observationDates = [receipt.map(a=>a.observedAt).sort()[0], latest.observedAt, recent.observedAt, dec24Store.observedAt, newestIOS.observedAt, tideStore.observedAt, hello114ios.observedAt, tide142ios.observedAt, draw140.observedAt, draw126.checkedAt, marketUpdates.observedAt, sky100.checkedAt, haru100.checkedAt, haruStore.observedAt, ...Object.values(playReceipts).map(r=>r.checkedAt), ...Object.values(newestPlay).map(r=>r.checkedAt)].sort();
const observationRange = [observationDates[0], observationDates.at(-1)].filter((d, i, all) => i === 0 || d !== all[0]);
const versionToken = (prefix, version) => new RegExp(`(?:^|[^\\w.])${prefix}v${version.replace(/\./g, '\\.')}(?![\\w.])`);
function expectVersionLabel(html, slug, where) {
  const market = marketFor(slug);
  if (market) {
    assert.ok(html.includes(`iOS KR/US v${market.KR.version}`) && html.includes(`iOS JP v${market.JP.version}`), `${where}: iOS release separated by market`);
    assert.match(html, versionToken('Android ', androidVersion(slug)), `${where}: Android version stays separate`);
    return;
  }
  const common = shared(slug);
  if (common) {
    assert.match(html, versionToken('', common), `${where}: one shared verified version`);
    assert.ok(!html.includes('iOS v') && !html.includes('Android v'), `${where}: no per-platform label for a shared version`);
  } else {
    assert.match(html, versionToken('iOS ', iosVersion(slug)), `${where}: iOS version stays separate`);
    assert.match(html, versionToken('Android ', androidVersion(slug)), `${where}: Android version stays separate`);
  }
}
const names = {
  ko: ['집중항해: 포모도로 타이머', '기존 PiPi Focus'],
  ja: ['集中航海：ポモドーロタイマー', '旧名 PiPi Focus'],
  en: ['Pomodoro at Sea: Focus Timer', 'Previously PiPi Focus'],
};
const unchanged = {
  'pipi-draw': ['밑그림: 사진으로 만드는 색칠공부', '下絵づくり：写真をぬりえに変換', 'Photo Outlines: Coloring Book'],
  'pipi-words': ['단어루틴: JLPT 일본어 단어장', 'ことば習慣：TOPIK韓国語単語帳', 'Vocab Routine: JLPT & TOPIK'],
  'pipi-dday': ['그날까지: 디데이·기념일 위젯', 'その日まで：カウントダウン', 'Until That Day: Countdown'],
  'pipi-hello': ['말놀이 새싹: 어린이 일본어', 'ハングルの芽：子どもの韓国語', 'KanaSprout: Japanese for Kids'],
};
const voyageNames = ['KR', 'JP', 'US'].map((country) => {
  const {name} = voyage156ios.ios[country];
  assert.equal(voyage157.android.publicListing.markets[country].name, name, `${country}: both stores list Voyage under one name`);
  return name;
});
assert.deepEqual(voyageNames, ['낱말항해: 한글 단어 퍼즐·초성 퀴즈', 'ハングル航海：韓国語の単語パズル・ゲーム', 'Hangul Voyage—Korean Word Game']);
const logNames = ['기분 한 칸: 날씨 감정일기', '気分のひとこま：感情日記', 'Mood Tile: Daily Journal'];
function read(lang, page = '') { return readFileSync(join(dist, lang, page, 'index.html'), 'utf8'); }
function schemas(html) {
  return [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)].map(m => JSON.parse(m[1]));
}
function appSchema(html) { return schemas(html).find(s => s['@type'] === 'SoftwareApplication'); }
function notices(html) { return [...html.matchAll(/<p\b[^>]*class="app-store-name-note[^>]*>(.*?)<\/p>/gs)].map(m => m[1]); }
let checked = 0;
for (const [index, [lang, [name, alias]]] of Object.entries(names).entries()) {
  const home = read(lang);
  const detail = read(lang, 'apps/pipi-focus');
  const fleetNoteHTML = home.match(/class="fleet-note"[^>]*>(.*?)<\/p>/s)?.[1];
  const fleetNote = fleetNoteHTML?.replace(/<[^>]*>/g, '');
  assert.equal((fleetNoteHTML?.match(/<time datetime="20\d{2}-\d{2}-\d{2}" style="white-space: nowrap">/g) ?? []).length, observationRange.length, `${lang}: each full observation date remains a short semantic unit`);
  // Mixed observation days render as a range; a single re-check of every app renders one date.
  for (const date of observationRange) assert.ok(fleetNote.includes(formatDate(date, lang)), `${lang}: observation ${date} shown`);
  if (observationRange.length === 2) assert.ok(fleetNote.includes(' – '), `${lang}: mixed observation dates must not look all freshly verified`);
  const detailSchema = appSchema(detail);
  const homeItems = schemas(home).find(s => s['@type'] === 'ItemList').itemListElement.map(e => e.item);
  const bridge = read(lang, 'apps/pipi-bridge');
  const bridgeSchema = appSchema(bridge);
  const bridgeItem = homeItems.find(a => a.url.endsWith('/pipi-bridge/'));
  assert.ok(bridgeItem && bridgeSchema, `${lang}: Bridge is in public catalog`);
  assert.ok(home.includes(`href="/${lang}/apps/pipi-bridge/"`), `${lang}: Bridge is linked from homepage`);
  assert.ok(bridge.includes('https://apps.apple.com/app/id6801205183'), `${lang}: Bridge Apple destination`);
  assert.ok(bridge.includes('com.pifl.pipi.bridge'), `${lang}: Bridge Play destination`);
  assert.equal(bridgeSchema.softwareVersion, shared('pipi-bridge'), `${lang}: shared version only when both stores verify it`);
  assert.equal(bridgeItem.softwareVersion, shared('pipi-bridge'), `${lang}: homepage schema follows the same rule`);
  const bridgeFleetRow = home.match(/<article\b[^>]*class="fleet-card"[^>]*>(?:(?!<\/article>).)*Korean Bridge(?:(?!<\/article>).)*<\/article>/s)?.[0];
  assert.ok(bridgeFleetRow, `${lang}: Bridge maintenance row`);
  assert.ok(bridgeFleetRow.includes(`v${iosVersion('pipi-bridge')}`), `${lang}: verified version is visible`);
  assert.match(bridgeFleetRow, new RegExp(`data-fleet-platform="ios".*datetime="${iosDay('pipi-bridge')}".*data-fleet-platform="android".*datetime="${playDay('pipi-bridge')}"`, 's'), `${lang}: each store keeps its own date`);
  const focusItem = homeItems.find(a => a.url.endsWith('/pipi-focus/'));
  for (const item of [detailSchema, focusItem]) {
    assert.equal(item.name, name);
    assert.equal(item.alternateName, 'PiPi Focus');
    assert.equal(item.softwareVersion, shared('pipi-focus'), `${lang}: shared version only when both stores verify it`);
    assert.equal(item.dateModified, latestDay('pipi-focus'));
    assert.equal(item.datePublished, undefined);
  }
  assert.ok(detail.includes(`<title>${name} —`), `${lang}: title`);
  assert.ok(detail.includes(alias) && home.includes(alias), `${lang}: discoverable old name`);
  // 2026-11-02: Draw's Korean and Japanese Google Play names differ from its App Store names; every other app matches.
  assert.equal(notices(home).length, lang === 'ja' ? 2 : lang === 'ko' ? 2 : 0, `${lang}: store-name notice only where the stores differ`);
  assert.equal(notices(detail).length, 0, `${lang}: no stale hero/final CTA transition notice`);
  assert.doesNotMatch(detail, /PiPi Focus: (?:해적 포모도로|海賊ポモドーロ|Pirate Pomodoro)/);
  const release = detail.match(/class="app-rel-line"[^>]*>(.*?)<\/p>/s)?.[1];
  expectVersionLabel(release, 'pipi-focus', `${lang}/pipi-focus`);
  assert.doesNotMatch(release, /v1\.2\.0|v1\.0\.16/);
  const links = [...detail.matchAll(/<a\b[^>]*data-store-link="([^"]+)"[^>]*>/gs)];
  assert.equal(links.length, 4);
  for (const [i, match] of links.entries()) {
    assert.equal(match[1], i % 2 === 0 ? 'https://apps.apple.com/app/pipi-focus-pirate-pomodoro/id6762258878' : 'https://play.google.com/store/apps/details?id=com.pifl.pipi.focus');
    assert.ok(match[0].includes(name), `${lang}: accessible destination name`);
  }
  assert.ok(detail.includes(`href="https://pifl-labs.com/${lang}/apps/pipi-focus/"`), `${lang}: canonical retained`);
  assert.ok(detail.includes(`src="${appIconSrc("pipi-focus")}"`), `${lang}: approved versioned icon path used`);
  for (const [slug, expectedNames] of Object.entries(unchanged)) {
    const html = read(lang, `apps/${slug}`);
    assert.equal(appSchema(html).name, expectedNames[index], `${lang}/${slug}: no premature rename`);
    assert.equal(notices(html).length, (slug === 'pipi-draw' && lang !== 'en') || (slug === 'pipi-words' && lang === 'ja') ? 2 : 0, `${lang}/${slug}: exact platform name notices`);
    assert.equal(appSchema(html).softwareVersion, shared(slug), `${lang}/${slug}: shared version only when both stores verify it`);
    expectVersionLabel(html.match(/class="app-rel-line"[^>]*>(.*?)<\/p>/s)?.[1] ?? '', slug, `${lang}/${slug}`);
  }
  const log = read(lang, 'apps/pipi-log');
  const logSchema = appSchema(log);
  const logItem = homeItems.find(a => a.url.endsWith('/pipi-log/'));
  for (const item of [logSchema, logItem]) {
    assert.equal(item.name, logNames[index], `${lang}: Log public store name`);
    assert.equal(item.alternateName, 'PiPi Log', `${lang}: searchable former name`);
    assert.equal(item.softwareVersion, shared('pipi-log'), `${lang}: shared version only when both stores verify it`);
    assert.equal(item.dateModified, latestDay('pipi-log'), `${lang}: public store update date`);
  }
  assert.ok(log.includes(`class="app-id-name"`), `${lang}: Log landing identity`);
  assert.ok(log.includes(logNames[index]), `${lang}: Log landing visible name`);
  expectVersionLabel(log.match(/class="app-rel-line"[^>]*>(.*?)<\/p>/s)?.[1] ?? '', 'pipi-log', `${lang}/pipi-log`);
  if (lang === 'ja') {
    assert.match(log, /<span class="ja-reading-unit"[^>]*>登録不要。<\/span><span class="ja-reading-unit"[^>]*>日記と写真<\/span>/, 'ja: Log lede keeps short reading units intact');
  }
  assert.equal(notices(log).length, 0, `${lang}: same name on both stores`);
  for (const staleClaim of ['통신은 광고 표시에만', '通信は広告表示にのみ', 'network is only used to show ads', 'everything stays on your device']) {
    assert.ok(!log.includes(staleClaim), `${lang}: no misleading Log network/storage claim: ${staleClaim}`);
  }
  // 2026-11-02 listings: no ads or tracking; lock, backup and every journaling feature are free; store payments use the network.
  assert.ok(log.includes(['잠금과 백업을 포함한 모든 기록 기능이 무료', 'ロックとバックアップを含む記録機能はすべて無料', 'Lock, backup and every other journaling feature are free'][index]), `${lang}: Log free lock disclosed`);
  assert.ok(log.includes(['스토어 결제에는 네트워크를 사용합니다', 'ストア決済にはネットワークを使います', 'store payments use the network'][index]), `${lang}: Log store-payment network use disclosed`);
  for (const paid of ['프리미엄에서는 생체인증', 'プレミアム購入後は生体認証', 'Premium adds biometric lock', '프리미엄 생체인증', 'プレミアムの生体認証', 'Free download with ads']) {
    assert.ok(!log.includes(paid), `${lang}: no stale paid-lock or ads claim: ${paid}`);
  }
  const voyage = read(lang, 'apps/pipi-word-voyage');
  const voyageSchema = appSchema(voyage);
  const voyageItem = homeItems.find(a => a.url.endsWith('/pipi-word-voyage/'));
  for (const item of [voyageSchema, voyageItem]) {
    assert.equal(item.name, voyageNames[index], `${lang}: public Voyage listing name`);
    assert.equal(item.alternateName, 'PiPi Word Voyage', `${lang}: old name remains searchable`);
    assert.equal(item.softwareVersion, shared('pipi-word-voyage'), `${lang}: shared version only when both stores verify it`);
    assert.equal(item.dateModified, latestDay('pipi-word-voyage'), `${lang}: latest public store update date`);
  }
  expectVersionLabel(voyage.match(/class="app-rel-line"[^>]*>(.*?)<\/p>/s)?.[1] ?? '', 'pipi-word-voyage', `${lang}/pipi-word-voyage`);
  assert.equal(notices(voyage).length, 0, `${lang}: stores have the same localized listing name`);
  assert.ok(!voyage.includes(`/assets/apps/pipi-word-voyage/${lang}/home.webp`), `${lang}: stale old-name home shot hidden`);
  assert.ok(!voyage.includes(`/assets/apps/pipi-word-voyage/${lang}/logbook.webp`), `${lang}: misleading all-words shot hidden`);
  assert.equal(Object.keys(voyageListing.derived).length, 3);
  for (const shot of Object.keys(voyageListing.derived)) assert.ok(voyage.includes(`src="${shot}"`), `${lang}: current listing screenshot ${shot}`);
  assert.ok(!voyage.includes('/assets/apps/pipi-word-voyage/submission/20261023-'), `${lang}: replaced listing screenshots gone`);
  assert.ok(voyage.includes(`${voyageListing.listingMedia.version} (${voyageListing.listingMedia.build})`), `${lang}: attached listing build identified`);
  for (const oldClaim of [
    '표준국어대사전을 바탕으로 검증한 낱말만', '발견한 모든 낱말', '통신은 광고 표시에만',
    '標準国語大辞典で検証した単語だけ', '発見したすべての単語', '通信は広告表示にのみ使用',
    'Every word is validated', 'Every word you discover', 'network is only used to show ads',
  ]) assert.ok(!voyage.includes(oldClaim), `${lang}: no unverified claim: ${oldClaim}`);
  assert.ok(voyage.includes('com.pifl.pipi.wordvoyage'), `${lang}: Google Play destination retained`);
  assert.ok(voyage.includes('id6788949612'), `${lang}: App Store destination retained`);
  // Split versions (Words: iOS 1.0.14, Android 1.1.0) never collapse into one; equal verified versions are shared.
  const words = read(lang, 'apps/pipi-words');
  expectVersionLabel(words.match(/class="app-rel-line"[^>]*>(.*?)<\/p>/s)?.[1] ?? '', 'pipi-words', `${lang}/pipi-words`);
  assert.equal(appSchema(words).softwareVersion,shared('pipi-words'));
  assert.equal(appSchema(words).dateModified,latestDay('pipi-words'));
  assert.equal(homeItems.find(a => a.url.endsWith('/pipi-hello/')).softwareVersion, shared('pipi-hello'));
  assert.equal(appSchema(read(lang, 'apps/pipi-draw')).softwareVersion, shared('pipi-draw'));
  // Apps public on one platform only (or with differing versions) never get a shared version or both-store label.
  const fleetRows = [...home.matchAll(/<article\b[^>]*class="fleet-card"[^>]*>(.*?)<\/article>/gs)].map((m) => m[1]);
  // Skylayer 1.3.0 is now public on both stores; each release keeps its own date.
  {
    const page = read(lang, 'apps/pipi-sky');
    const item = homeItems.find((a) => a.url.endsWith('/pipi-sky/'));
    const country = { ko: 'KR', ja: 'JP', en: 'US' }[lang];
    assert.deepEqual([iosVersion('pipi-sky'), androidVersion('pipi-sky'), shared('pipi-sky')], ['1.3.0', '1.3.0', '1.3.0'], 'Skylayer receipts per store');
    for (const schema of [appSchema(page), item]) {
      assert.equal(schema.name, sky100.markets[country].trackName, `${lang}/pipi-sky: store name`);
      assert.equal(schema.operatingSystem, 'iOS, Android', `${lang}/pipi-sky: both platforms`);
      assert.equal(schema.softwareVersion, shared('pipi-sky'), `${lang}/pipi-sky: a shared version only when both stores agree`);
      assert.equal(schema.dateModified, latestDay('pipi-sky'), `${lang}/pipi-sky: latest public store date`);
    }
    expectVersionLabel(page.match(/class="app-rel-line"[^>]*>(.*?)<\/p>/s)?.[1] ?? '', 'pipi-sky', `${lang}/pipi-sky`);
    assert.ok(page.includes('href="https://apps.apple.com/app/id6797726159"'), `${lang}/pipi-sky: App Store destination`);
    assert.ok(page.includes('com.pifl.pipi.sky'), `${lang}/pipi-sky: Google Play destination retained`);
    const row = fleetRows.find((r) => r.includes(`href="/${lang}/apps/pipi-sky/"`));
    assert.ok(row && row.includes('data-fleet-platform="ios"') && row.includes('data-fleet-platform="android"'), `${lang}/pipi-sky: both stores on the home card`);
  }
  for (const slug of ['kkachi', 'pipi-bp', 'pipi-dream', 'pipi-spend', 'gathering-scroll', 'pipi-legion', 'snapdrill']) {
    const page = read(lang, `apps/${slug}`);
    assert.ok(!Object.hasOwn(appSchema(page), 'softwareVersion'), `${lang}/${slug}: no shared softwareVersion`);
    assert.ok(!Object.hasOwn(homeItems.find((a) => a.url.endsWith(`/${slug}/`)), 'softwareVersion'), `${lang}/${slug}: home schema has no shared version`);
    const row = fleetRows.find((r) => r.includes(`href="/${lang}/apps/${slug}/"`));
    assert.ok(row && row.includes('data-fleet-platform="android"') && !row.includes('data-fleet-platform="ios"'), `${lang}/${slug}: Android store only`);
    if (slug !== 'pipi-words') {
      const line = page.match(/class="app-rel-line"[^>]*>(.*?)<\/p>/s)?.[1] ?? '';
      assert.match(line, versionToken('Android ', androidVersion(slug)), `${lang}/${slug}: Android-only label`);
      assert.ok(!line.includes('iOS v') && !page.includes('href="https://apps.apple.com/'), `${lang}/${slug}: no iOS version or App Store link`);
      assert.equal(appSchema(page).operatingSystem, 'Android', `${lang}/${slug}: Android only`);
    }
  }
  checked++;
}
console.log(`PASS: ${checked} locales — Focus, Word Voyage, and Log public names/versions; aliases, store destinations; Skylayer on both stores; 4 additional app identities and receipt-derived version labels checked.`);
