import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { apps, displayVersion, releaseVersionLabel } from '../src/data/apps.ts';
import { archiveReleaseCards } from '../src/data/archive-release-cards.mjs';
import { publicArchiveEvents } from '../src/data/archive-public.mjs';
import { matchesRecord } from '../public/archive-filters.mjs';

// Hangul Voyage 1.5.6 (45) is public on Google Play (Play Console: published 2026-12-31 16:18 KST). The App Store still serves 1.5.4.
const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const { observedAt, android } = JSON.parse(read('public/archive-voyage-android-156-20261231.json'));
const event = publicArchiveEvents.find(e => e.id === android.id);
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

test('the app page shows each store on its own version until both match', () => {
  const { release } = apps['pipi-word-voyage'];
  assert.deepEqual(release.android, { version: '1.5.6', updated: android.date, checkedAt: observedAt });
  assert.equal(release.ios.version, '1.5.4');
  assert.equal(displayVersion(apps['pipi-word-voyage']), '');
  assert.equal(releaseVersionLabel(apps['pipi-word-voyage']), 'iOS v1.5.4 · Android v1.5.6');
});

test('the card is Android only', () => {
  const card = archiveReleaseCards.find(c => c.releases.some(r => r.id === android.id));
  assert.deepEqual(card.releases.map(r => [r.platform, r.publication.date, r.publication.basis]), [['android', '2026-12-31', 'play-console-published']]);
  const row = { app: card.app, year: '2026', platform: 'android', kind: card.kind };
  assert.ok(matchesRecord(row, new Set([card.app]), { year: 'all', platform: 'android', kind: 'all' }));
  assert.ok(!matchesRecord(row, new Set([card.app]), { year: 'all', platform: 'ios', kind: 'all' }));
  assert.ok(!publicArchiveEvents.some(e => e.app === 'pipi-word-voyage' && e.platform === 'ios' && e.version === '1.5.6'));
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
  // 1.5.7 is not public: nothing about buying ad removal. Play only: no Apple device named.
  assert.doesNotMatch(JSON.stringify([event.title, event.summary]), /광고|広告|\bads?\b|구매|購入|purchase|iPhone|iPad|iOS/i);
});

test('public files carry no personal path, address or review detail', () => {
  for (const p of ['public/archive-voyage-android-156-20261231.json', 'docs/release/voyage-android156-source-deltas-20261231.json', 'docs/release/homepage-voyage-156-android-20261231.md']) {
    assert.doesNotMatch(read(p), /\/Users\/|\.cache|@[a-z]+\.|WAITING_FOR_REVIEW|IN_REVIEW/i, p);
  }
});

for (const lang of Object.keys(langs)) test(`${lang}: built pages show both versions and the new card`, () => {
  assert.equal(read(`dist/${lang}/apps/pipi-word-voyage/index.html`).match(/class="app-rel-ver"[^>]*>([^<]+)</)[1].trim(), 'iOS v1.5.4 · Android v1.5.6');
  const card = archiveReleaseCards.find(c => c.releases.some(r => r.id === android.id));
  const [, attributes, body] = read(`dist/${lang}/archive/index.html`).match(new RegExp(`<li\\b([^>]*data-event-id="${card.id.replaceAll('.', '\\.')}"[^>]*)>([\\s\\S]*?)</li>`));
  assert.match(attributes, /data-platform="android"/);
  const text = body.replace(/<[^>]+>/g, '').replace(/&#39;/g, "'").replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  for (const part of [event.title[lang], event.summary[lang], 'v1.5.6']) assert.ok(text.includes(part), `${lang}: ${part}`);
});
