import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { apps, releaseVersionLabel } from '../src/data/apps.ts';
import { expectedRelease } from './helpers/release-sync-20261116.mjs';
import { archiveReleaseCards } from '../src/data/archive-release-cards.mjs';
import { matchesRecord } from '../public/archive-filters.mjs';
import { japaneseAppNameParts } from '../src/components/app-name-parts.mjs';

// Hangul Voyage 1.5.2 (40) is public on the App Store (KR, JP, US, 2026-12-24T21:57:56Z = Dec 25 in Korea) and on Google
// Play (Play Console: production completed, published 2026-12-24). Its App Store listing carries new screenshots.
const root = new URL('../', import.meta.url);
const bytes = p => readFileSync(new URL(p, root));
const json = p => JSON.parse(bytes(p).toString('utf8'));
const sha = b => createHash('sha256').update(b).digest('hex');
const receipt = json('docs/release/voyage-152-listing-media-20261226.json');
const store = json('public/archive-voyage-152-20261226.json');
const media = json('src/data/app-submission-media.json')['pipi-word-voyage'];
const voyage = apps['pipi-word-voyage'];
const listing = [1, 2, 3].map(n => `/assets/apps/pipi-word-voyage/submission/20261224-${n}.webp`);
const markets = { ko: 'KR', ja: 'JP', en: 'US' };

test('the listing receipt is the public 1.5.2 version with the committed screenshot set', () => {
  assert.equal(receipt.appStoreConnectRead, true);
  assert.match(receipt.pipiWordVoyageCommit, /^[0-9a-f]{40}$/);
  const lm = receipt.listingMedia;
  assert.deepEqual([lm.version, lm.build, lm.state, lm.pending, lm.language, lm.displayType], ['1.5.2', '40', 'READY_FOR_SALE', false, 'en-US', 'APP_IPHONE_65']);
  for (const C of ['KR', 'US', 'JP']) {
    assert.deepEqual(receipt.publicLookup.results[C], { trackId: 6788949612, version: '1.5.2', currentVersionReleaseDate: store.ios[C].releaseTimestamp }, C);
  }
  assert.deepEqual(lm.screenshots.map(s => s.sameFileAs), ['0_chain', '1_duel', '2_wordsearch', '3_chosung', '4_proverb', '5_voyage', '6_daily', '7_game', '8_nebula', '9_home'].map(n => `ios/fastlane/screenshots/en-US/iphone_${n}.png`));
  for (const s of lm.screenshots) assert.match(s.sourceFileChecksum, /^[0-9a-f]{32}$/);
  assert.deepEqual(lm.shotSources, lm.screenshots.slice(0, 3).map(s => `https://is1-ssl.mzstatic.com/image/thumb/${s.assetToken}/331x720bb.png`));
});

test('submission images are made from the files the 1.5.2 listing carries; the replaced ones are gone', () => {
  assert.equal(media.version, '1.5.2 (40)');
  assert.equal(media.pending, false);
  assert.equal(media.observedAt, receipt.observedAt);
  assert.equal(media.previewIndex, 0);
  assert.deepEqual(media.shots.map(s => s.src), listing);
  assert.deepEqual(media.shots.map(s => s.source), receipt.listingMedia.shotSources);
  assert.deepEqual(media.shots.map(s => s.label), [
    { ko: '‘도화지’를 이으면 ‘지도’까지 완성', ja: '「도화지」をなぞると「지도」も完成', en: 'Trace 도화지 and complete 지도 too' },
    { ko: '친구와 같은 퍼즐로 기록 대결', ja: '友だちと同じパズルで記録対決', en: 'Challenge a friend on the same puzzle' },
    { ko: '숨은 낱말 찾기', ja: 'ことば探し', en: 'Word search' },
  ]);
  assert.deepEqual(Object.keys(receipt.derived), listing);
  for (const [i, src] of listing.entries()) {
    const row = receipt.derived[src], b = bytes(`public${src}`);
    assert.equal(sha(b), row.sha256, src);
    assert.deepEqual([b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff], row.size, src);
    // 1284x2778 source: the shape stays within half a pixel at this width.
    assert.ok(Math.abs(row.size[0] * 2778 / 1284 - row.size[1]) < 0.5, src);
    assert.equal(row.method, `cwebp -q 85 -m 6 -resize ${row.size.join(' ')}`, src);
    assert.equal(row.from, receipt.listingMedia.screenshots[i].sameFileAs, src);
  }
  for (const src of Object.keys(receipt.retired)) assert.equal(existsSync(new URL(`public${src}`, root)), false, src);
  for (const src of Object.keys(receipt.keptForArchive)) assert.equal(existsSync(new URL(`public${src}`, root)), true, src);
});

test('the 1.5.2 card keeps each store’s own date after a newer version is out', () => {
  for (const platform of ['ios', 'android']) assert.deepEqual(voyage.release[platform], expectedRelease('pipi-word-voyage', platform));
  const card = archiveReleaseCards.find(c => c.id === 'pipi-word-voyage-shared-1.5.2');
  assert.deepEqual(card.releases.map(r => [r.platform, r.publication.date, r.publication.basis]), [['ios', '2026-12-25', 'ios-released-kst'], ['android', '2026-12-24', 'play-console-published']]);
  // One card, found by either platform filter.
  const row = { app: card.app, year: '2026', platform: card.releases.map(r => r.platform).join(' '), kind: card.kind };
  for (const platform of ['ios', 'android']) assert.ok(matchesRecord(row, new Set(['pipi-word-voyage']), { year: 'all', platform, kind: 'all' }), platform);
});

test('the archive card says only what the store notes say, and keeps the hints as ad hints', () => {
  const card = archiveReleaseCards.find(c => c.id === 'pipi-word-voyage-shared-1.5.2');
  const text = JSON.stringify([card.title, card.summary]);
  assert.doesNotMatch(text, /Flutter|Gradle|안정성|安定性|stability|무료 힌트|無料ヒント|free hint/i);
  for (const [lang, terms] of Object.entries({
    ko: ['코인', '항해일지', '연속 기록', '결과 화면', '자정', '광고 힌트'],
    ja: ['コイン', 'ことば日誌', '連続記録', '結果画面', '深夜0時', '広告ヒント'],
    en: ['coins', 'Word Log', 'streak', 'results screen', 'midnight', 'ad hints'],
  })) for (const term of terms) {
    assert.ok(card.summary[lang].includes(term), `${lang} card: ${term}`);
    assert.ok(store.android.releaseNotes[lang].includes(term), `${lang} notes: ${term}`);
  }
  // Earlier records keep their own days.
  for (const [version, android] of [['1.5.0', '2026-12-16'], ['1.5.1', '2026-12-20']]) {
    const before = archiveReleaseCards.find(c => c.id === `pipi-word-voyage-shared-${version}`);
    assert.equal(before.releases.find(r => r.platform === 'android').publication.date, android, version);
  }
});

test('the friend challenge sits in the daily puzzle entry; no entry is added and no benefit is claimed', () => {
  for (const [lang, words] of Object.entries({ ko: /도전장.*같은 퍼즐.*계정이나 서버는 필요 없습니다/, ja: /挑戦状.*同じパズル.*アカウントもサーバーも不要/, en: /challenge a friend.*same puzzle.*No account or server/ })) {
    const { features } = voyage.content[lang];
    assert.deepEqual(features.map(f => f.icon), ['fa-spell-check', 'fa-calendar-day', 'fa-book-open', 'fa-wifi'], lang);
    assert.match(features[1].desc, words, lang);
  }
  assert.doesNotMatch(JSON.stringify([voyage.content, media.shots]), /두뇌|기억력|치매|예방|脳トレ|記憶力|認知症|予防|brain|memory|dementia/i);
});

test('the longer Japanese name wraps between words, not inside 単語パズル', () => {
  const parts = japaneseAppNameParts(store.ios.JP.name);
  assert.equal(parts.map(p => p.text).join(''), store.ios.JP.name);
  assert.deepEqual(parts.filter(p => p.keepWhole).map(p => p.text), ['韓国語', '単語パズル']);
});

test('public files carry no personal path, address or review detail', () => {
  for (const p of ['public/archive-voyage-152-20261226.json', 'docs/release/voyage-152-listing-media-20261226.json', 'docs/release/voyage-152-source-deltas-20261226.json']) {
    assert.doesNotMatch(bytes(p).toString('utf8'), /\/Users\/|\.cache|@[a-z]+\.|WAITING_FOR_REVIEW|IN_REVIEW/i, p);
  }
});

for (const lang of ['ko', 'ja', 'en']) test(`${lang}: built pages show the current name, version line and the 1.5.2 listing images`, () => {
  const name = store.ios[markets[lang]].name;
  const landing = bytes(`dist/${lang}/apps/pipi-word-voyage/index.html`).toString('utf8');
  assert.ok(landing.includes(`<title>${name} —`), `${lang}: title`);
  assert.ok(landing.includes('PiPi Word Voyage'), `${lang}: former name stays searchable`);
  assert.ok(landing.includes('iOS 1.5.2 (40)'), `${lang}: listing version`);
  assert.equal(landing.match(/<span class="app-rel-ver"[^>]*>([^<]*)<\/span>/)[1], releaseVersionLabel(voyage));
  assert.doesNotMatch(landing, /v1\.4\.2|iOS 1\.3\.1/);
  for (const src of listing) assert.ok(landing.includes(`src="${src}"`), `${lang}: ${src}`);
  assert.match(landing, /<meta property="og:image" content="[^"]*\/assets\/apps\/pipi-word-voyage\/submission\/20261224-1\.webp"/);
  for (const s of media.shots) assert.ok(landing.includes(s.label[lang]), `${lang}: ${s.label.en}`);
  assert.ok(!landing.includes({ ko: '심사 중인 화면은', ja: '審査中の画面は', en: 'Screens under review' }[lang]), `${lang}: no review notice`);
  const archive = bytes(`dist/${lang}/archive/index.html`).toString('utf8');
  assert.match(archive, /data-event-id="pipi-word-voyage-shared-1\.5\.2"[^>]*data-platform="ios android"/);
  // The picker keeps the short name in every language; the English store name joins its two parts with an unspaced dash.
  const button = archive.match(/<button\b[^>]*data-app-toggle="pipi-word-voyage"[^>]*>[\s\S]*?<\/button>/)[0];
  assert.ok(button.includes(`aria-label="${name}"`), lang);
  assert.match(button, new RegExp(`<span[^>]*>${{ ko: '낱말항해', ja: 'ハングル航海', en: 'Hangul Voyage' }[lang]}</span>`), lang);
});
