import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { archiveReleaseCards, orderReleaseCards } from '../src/data/archive-release-cards.mjs';
import { publicArchiveEvents } from '../src/data/archive-public.mjs';
import { matchesRecord } from '../public/archive-filters.mjs';

// Hangul Voyage 1.5.6 became public on Google Play on 2026-12-31 (Play Console: 45, published 16:18 KST) and on the App Store on 2027-01-01 (Apple Lookup: 07:41 KST).
// The app page has moved on: voyage-157-public.test.mjs.
const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const { observedAt, android } = JSON.parse(read('public/archive-voyage-android-156-20261231.json'));
const appStore = JSON.parse(read('public/archive-voyage-ios-156-20270101.json'));
const event = publicArchiveEvents.find(e => e.id === android.id), iosEvent = publicArchiveEvents.find(e => e.id === appStore.ios.KR.id);
const card = archiveReleaseCards.find(c => c.id === 'pipi-word-voyage-shared-1.5.6');
const langs = { ko: 'KR', ja: 'JP', en: 'US' };
const curly = s => s.replaceAll("'", '’');

test('the receipt is the public Play release in three markets, seen after it was published', () => {
  assert.deepEqual(android.playConsole, { track: 'production', status: 'completed', publishedKST: '2026-12-31 16:18', versionCodes: ['45'] });
  assert.ok(new Date(android.publicListing.observedAt) > new Date('2026-12-31T16:18:00+09:00'));
  for (const [lang, C] of Object.entries(langs)) {
    const m = android.publicListing.markets[C], url = new URL(m.url);
    assert.deepEqual([m.version, m.releaseNotesLanguage, url.searchParams.get('id'), url.searchParams.get('gl')], ['1.5.6', lang, 'com.pifl.pipi.wordvoyage', C]);
  }
  assert.deepEqual(Object.values(android.publicListing.markets).map(m => m.updated), ['2026. 12. 31.', '2026/12/31', 'Dec 31, 2026']);
});

test('the App Store receipt is the public release in three markets, read after it was released, with the notes Google Play has', () => {
  for (const [lang, C] of Object.entries(langs)) {
    const m = appStore.ios[C];
    assert.deepEqual([m.appId, m.bundleId, m.version, m.releaseTimestamp, m.dateKST], [6788949612, 'com.pifl.pipi.wordvoyage', '1.5.6', '2026-12-31T22:41:50Z', '2027-01-01']);
    assert.ok(new Date(m.observedAt) > new Date(m.releaseTimestamp));
    assert.equal(new URL(m.storeUrl).pathname.split('/')[1], C.toLowerCase());
    assert.equal(m.name, android.publicListing.markets[C].name);
    assert.equal(m.releaseNotes, android.releaseNotes[lang], lang);
  }
});

test('one card for both stores, and each record keeps its own day', () => {
  assert.deepEqual(card.releases.map(r => [r.platform, r.publication.date, r.publication.basis]), [['ios', '2027-01-01', 'ios-released-kst'], ['android', '2026-12-31', 'play-console-published']]);
  assert.deepEqual([iosEvent.title, iosEvent.summary], [event.title, event.summary]);
  assert.equal(iosEvent.build, undefined, 'Apple Lookup carries no build number');
});

test('the card spans two years, so each platform filter puts it in the year of that store', () => {
  const yearFor = platform => orderReleaseCards(archiveReleaseCards, platform).find(c => c.id === card.id).sortDate.slice(0, 4);
  assert.deepEqual(['all', 'ios', 'android'].map(yearFor), ['2027', '2027', '2026']);
  const shown = (year, platform) => matchesRecord({ app: card.app, year: yearFor(platform), platform: 'ios android', kind: card.kind }, new Set([card.app]), { year, platform, kind: 'all' });
  assert.deepEqual([shown('2026', 'android'), shown('2027', 'ios'), shown('2027', 'all')], [true, true, true]);
  // A card sits in the year of its latest release, so 2026 without a platform does not list it.
  assert.deepEqual([shown('2027', 'android'), shown('2026', 'ios'), shown('2026', 'all')], [false, false, false]);
});

test('every fact on the card is in the store notes', () => {
  for (const [lang, pairs] of Object.entries({
    ko: [['새 섬을 5개 깰 때마다 항해 상자가 열려 코인을 받'], ['오늘의 퍼즐로 점수를 모아'], ['이번 주 항해'], ['메달을 받'], ['1월 4일'], ['28일'], ['퍼즐을 푼 날이 쌓이면 휘장과 휠 색을 얻어요'], ['갑자기 어려워지던 섬'], ['새 퍼즐로 바꿨'], ['깬 섬 기록은 그대로예요'], ['고대비'], ['항해와 오늘의 퍼즐에서 힌트를 쓰면 그 낱말의 뜻도 보여 드려요']],
    ja: [['新しい島を5つクリアするたびに航海の宝箱が開'], ['コインをもらえ'], ['今日のパズルで点数をため'], ['今週の航海'], ['メダルを獲得'], ['1月4日'], ['28日間のシーズン'], ['パズルを解いた日がたまると、記章とホイールの色をもらえます'], ['急に難しくなっていた島'], ['クリアした記録はそのままです'], ['ハイコントラスト'], ['航海と今日のパズルでヒントを使うと、その言葉の意味も表示します']],
    en: [['A voyage chest with coins opens every 5 new islands'], ['points'], ['his week’s voyage'], ['medals'], ['From January 4, days you play in a 28-day season earn a badge and a wheel color'], ['Islands that got hard too suddenly have new puzzles'], ['our progress is kept'], ['High contrast'], ['also show the word’s meaning']],
  })) for (const [term] of pairs) {
    assert.ok((event.title[lang] + event.summary[lang]).includes(term), `${lang} card: ${term}`);
    assert.ok(curly(android.releaseNotes[lang]).includes(term), `${lang} notes: ${term}`);
  }
  // Buying ad removal came in 1.5.7, not here. No device or store named, since both stores share the card.
  assert.doesNotMatch(JSON.stringify([event.title, event.summary]), /광고|広告|\bads?\b|구매|購入|purchase|iPhone|iPad|iOS|Android|Google/i);
});

test('public files carry no personal path, address or review detail', () => {
  for (const p of ['public/archive-voyage-ios-156-20270101.json', 'docs/release/voyage-ios156-source-deltas-20270101.json', 'docs/release/homepage-voyage-156-ios-20270101.md', 'public/archive-voyage-android-156-20261231.json', 'docs/release/voyage-android156-source-deltas-20261231.json', 'docs/release/homepage-voyage-156-android-20261231.md']) {
    assert.doesNotMatch(read(p), /\/Users\/|\.cache|@[a-z]+\.|WAITING_FOR_REVIEW|IN_REVIEW/i, p);
  }
});

for (const lang of Object.keys(langs)) test(`${lang}: the built archive shows one card with both days`, () => {
  const [, attributes, body] = read(`dist/${lang}/archive/index.html`).match(new RegExp(`<li\\b([^>]*data-event-id="${card.id.replaceAll('.', '\\.')}"[^>]*)>([\\s\\S]*?)</li>`));
  assert.match(attributes, /data-platform="ios android"/);
  for (const [k, year] of [['all', '2027'], ['ios', '2027'], ['android', '2026']]) assert.ok(attributes.includes(`data-${k}-year="${year}"`), k);
  for (const day of ['2027-01-01', '2026-12-31']) assert.ok(body.includes(`<time datetime="${day}"`), day);
  const text = body.replace(/<[^>]+>/g, '').replace(/&#39;/g, "'").replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  for (const part of [event.title[lang], event.summary[lang], 'v1.5.6']) assert.ok(text.includes(part), `${lang}: ${part}`);
});
