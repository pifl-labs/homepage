import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { apps } from '../src/data/apps.ts';
import { archiveReleaseCards } from '../src/data/archive-release-cards.mjs';
import { publicArchiveEvents } from '../src/data/archive-public.mjs';
import { matchesRecord } from '../public/archive-filters.mjs';

// Korean Bridge 1.2.4 (33) is public on Google Play (Play Console: production, published 2026-12-26 17:12 KST).
// The App Store still serves 1.2.3, so nothing on the site may give iOS this version.
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const receipt = read('public/archive-bridge-android-124-20261227.json');
const { observedAt, android } = JSON.parse(receipt);
const bridge = apps['pipi-bridge'];
const markets = { ko: 'KR', ja: 'JP', en: 'US' };
const mine = (e) => e.app === 'pipi-bridge' && e.version === '1.2.4';
const card = archiveReleaseCards.find(mine);

test('the receipt: one Play version, name and release day in KR, JP and US', () => {
  assert.deepEqual(android.playConsole, { track: 'production', status: 'Full rollout started', rolloutPercent: 100, publishedKST: '2026-12-26 17:12', versionCodes: ['33'] });
  assert.ok(new Date(android.publicListing.observedAt) > new Date(android.playConsole.publishedKST.replace(' ', 'T') + ':00+09:00'), 'seen in public after it was published');
  for (const [lang, C] of Object.entries(markets)) {
    const play = android.publicListing.markets[C];
    assert.equal(new URL(play.url).searchParams.get('id'), 'com.pifl.pipi.bridge', C);
    assert.deepEqual([play.version, play.name, play.releaseNotesLanguage], ['1.2.4', bridge.storeNames.android[lang], lang], C);
  }
  assert.deepEqual([android.publicListing.markets.KR.updated, android.publicListing.markets.JP.updated, android.publicListing.markets.US.updated], ['2026. 12. 26.', '2026/12/26', 'Dec 26, 2026']);
  assert.doesNotMatch(receipt, /\/Users\/|\.cache|@[a-z]+\.|\/console\/|WAITING_FOR_REVIEW|IN_REVIEW/i);
});

test('1.2.4 is a Google Play card only; the app page keeps iOS at 1.2.3', () => {
  assert.deepEqual(bridge.release.android, { version: '1.2.4', updated: '2026-12-26', checkedAt: observedAt });
  assert.equal(bridge.release.ios.version, '1.2.3');
  assert.deepEqual(publicArchiveEvents.filter(mine).map((e) => [e.id, e.platform]), [['pipi-bridge-android-124-20261226', 'android']]);
  assert.deepEqual(card.releases.map((r) => [r.platform, r.publication.date, r.publication.basis]), [['android', '2026-12-26', 'play-console-published']]);
  const row = { app: card.app, year: '2026', platform: 'android', kind: card.kind };
  const shown = (platform) => matchesRecord(row, new Set(['pipi-bridge']), { year: 'all', platform, kind: 'all' });
  assert.deepEqual([shown('android'), shown('ios')], [true, false]);
});

test('the card says only what the store notes say, with their limits', () => {
  for (const [lang, terms] of Object.entries({
    ko: ['짧은 효과음', '일부 연습', '마침 화면', '한국어 음성이 나오는 동안이나', '틀렸을 때는 울리지 않아요', '소리를 꺼도', '법에서 정한 일부 지역에서는 스토어가 제공하는 연령대를 확인해요'],
    ja: ['一部の練習', '終わったときの画面', '韓国語の音声が流れている間', '間違えたとき', 'オフにしても', '法令で確認が求められる一部の地域で', 'アプリストアが提供する年齢層を確認'],
    en: ['hort sound effects', 'some practice', 'the finish screens', 'over the Korean voice or after a wrong answer', 'with sound off', 'n some regions, by law, the app checks the app store’s age range'],
  })) for (const term of terms) {
    assert.ok(card.summary[lang].includes(term), `${lang} card: ${term}`);
    assert.ok(android.releaseNotes[lang].includes(term), `${lang} notes: ${term}`);
  }
  // On a Google Play record, "Play games" would read as Google Play Games.
  assert.ok(card.summary.en.includes('in the app’s games'));
  assert.doesNotMatch(card.title.en + card.summary.en, /Play games/i);
  // The notes name the three games the card counts.
  for (const [lang, games] of Object.entries({ ko: ['메아리 북', '소리 우체국', '한글 소리 레일'], ja: ['まねっこドラム', 'ことばの郵便局', 'ハングル音レール'], en: ['Echo Drums', 'Sound Post Office', 'Hangul Sound Rail'] })) for (const g of games) assert.ok(android.releaseNotes[lang].includes(g), g);
});

test('the introduction does not describe Android-only changes while iOS is on 1.2.3', () => {
  for (const lang of Object.keys(markets)) assert.doesNotMatch(JSON.stringify(bridge.content[lang]), /효과음|연령대|効果音|年齢層|sound effect|age range/i, lang);
});

for (const lang of Object.keys(markets)) test(`${lang}: built app page, home and archive give 1.2.4 to Android only`, () => {
  const landing = read(`dist/${lang}/apps/pipi-bridge/index.html`), home = read(`dist/${lang}/index.html`), archive = read(`dist/${lang}/archive/index.html`);
  assert.match(landing, /iOS v1\.2\.3<\/span> · <span[^>]*>Android v1\.2\.4<\/span>/);
  assert.ok(landing.includes('datetime="2026-12-26"'));
  assert.doesNotMatch(landing, /"softwareVersion"/);
  for (const html of [landing, home, archive]) assert.doesNotMatch(html, /iOS v?1\.2\.4/);
  assert.match(archive, /data-event-id="pipi-bridge-android-124-20261226"[^>]*data-platform="android"/);
  assert.match(archive, /data-event-id="pipi-bridge-shared-1\.2\.3"[^>]*data-platform="ios android"/);
  assert.ok(archive.includes(card.title[lang]));
});
