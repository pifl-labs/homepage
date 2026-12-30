import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { archiveReleaseCards } from '../src/data/archive-release-cards.mjs';
import { publicArchiveEvents } from '../src/data/archive-public.mjs';

// Hangul Voyage 1.5.3 (41) is public on Google Play (Play Console: production completed, published 2026-12-28).
// The App Store published it the same day (2026-12-28T06:49:19Z), read later from its version history.
const bytes = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const store = JSON.parse(bytes('public/archive-voyage-android-153-20261228.json'));
const { android, cardClarification: extra } = store;
const { ios, cardClarification: iosExtra } = JSON.parse(bytes('public/archive-voyage-ios-153-20261230.json'));
const event = publicArchiveEvents.find(e => e.id === android.id);
const langs = { ko: 'KR', ja: 'JP', en: 'US' };

test('the receipt is the public Play release in three markets, without a made-up time of day', () => {
  assert.deepEqual(android.playConsole, { track: 'production', status: 'completed', rolloutPercent: 100, publishedDate: android.date, versionCodes: ['41'] });
  for (const [lang, C] of Object.entries(langs)) {
    const m = android.publicListing.markets[C];
    assert.deepEqual([m.version, m.releaseNotesLanguage, new URL(m.url).searchParams.get('id')], ['1.5.3', lang, 'com.pifl.pipi.wordvoyage']);
    // The name on that day; a later rename must not touch this record.
    assert.equal(m.name, { ko: '낱말항해: 한글 단어 퍼즐·초성 퀴즈', ja: 'ハングル航海：韓国語の単語パズル・ゲーム', en: 'Hangul Voyage—Korean Word Game' }[lang]);
  }
  for (const C of ['KR', 'JP']) assert.equal(android.publicListing.markets[C].updated.match(/\d+/g).join('-'), android.listingUpdated);
  assert.equal(android.publicListing.markets.US.updated, 'Dec 28, 2026');
});

test('the card is the store notes plus one sentence from the privacy policy', () => {
  for (const lang of Object.keys(langs)) {
    const [check, elsewhere] = android.releaseNotes[lang].replaceAll("'", '’').split('\n').map(s => s.replace(/^[•・]\s*/, ''));
    assert.equal(event.summary[lang], [check, extra.text[lang], elsewhere].join(lang === 'ja' ? '' : ' '), lang);
    assert.ok(!android.releaseNotes[lang].includes(extra.text[lang]), `${lang}: the added sentence is not quoted as a store note`);
    assert.equal(new URL(extra.basis.urls[lang]).pathname, `/${lang}/apps/pipi-word-voyage/privacy/`);
  }
  // Ads are turned off, not matched to an age, and the check is never described as covering everyone.
  assert.doesNotMatch(JSON.stringify([event.title, event.summary]), /맞춰|맞춘|調整|adjust|tailor|모든 지역|すべての地域|all regions/i);
});

test('the policy page the card relies on says the same limits', () => {
  for (const [lang, words] of Object.entries({ ko: ['사용 통계', '코인으로는', 'iOS 26.2 미만'], ja: ['利用統計', 'コインでは', 'iOS 26.2未満'], en: ['usage statistics', 'with coins', 'earlier than 26.2'] })) {
    const policy = bytes(`src/pages/${lang}/apps/pipi-word-voyage/privacy.astro`);
    for (const w of words) assert.ok(policy.includes(w), `${lang}: ${w}`);
  }
});

test('1.5.3 is one card for identical store notes, and 1.5.2 keeps its shared one', () => {
  for (const [lang, C] of Object.entries(langs)) {
    assert.deepEqual([ios[C].version, ios[C].releaseTimestamp, ios[C].dateKST, ios[C].source], ['1.5.3', '2026-12-28T06:49:19Z', '2026-12-28', 'apple-version-history']);
    assert.equal(ios[C].releaseNotes, android.releaseNotes[lang], `${lang}: the shared card rests on identical notes`);
  }
  const card = archiveReleaseCards.find(c => c.releases.some(r => r.id === android.id));
  assert.equal(card.id, 'pipi-word-voyage-shared-1.5.3');
  assert.deepEqual(iosExtra, extra, 'both receipts name the source of the added sentence');
  assert.deepEqual(card.releases.map(r => [r.platform, r.publication.date, r.publication.basis]), [['ios', '2026-12-28', 'ios-released-kst'], ['android', '2026-12-28', 'play-console-published']]);
  assert.deepEqual(archiveReleaseCards.find(c => c.id === 'pipi-word-voyage-shared-1.5.2').releases.map(r => [r.platform, r.publication.date]), [['ios', '2026-12-25'], ['android', '2026-12-24']]);
});

test('public files carry no personal path, address or review detail', () => {
  for (const p of ['public/archive-voyage-android-153-20261228.json', 'public/archive-voyage-ios-153-20261230.json', 'docs/release/voyage-android153-source-deltas-20261228.json']) {
    assert.doesNotMatch(bytes(p), /\/Users\/|\.cache|@[a-z]+\.|WAITING_FOR_REVIEW|IN_REVIEW/i, p);
  }
});

for (const lang of Object.keys(langs)) test(`${lang}: the built archive shows the 1.5.3 card`, () => {
  const archive = bytes(`dist/${lang}/archive/index.html`);
  assert.ok(archive.includes(event.title[lang]));
  assert.ok(archive.includes(extra.text[lang]));
});
