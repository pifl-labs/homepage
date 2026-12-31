import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { apps } from '../src/data/apps.ts';
import { archiveReleaseCards } from '../src/data/archive-release-cards.mjs';
import { publicArchiveEvents } from '../src/data/archive-public.mjs';
import { matchesRecord } from '../public/archive-filters.mjs';

// Korean Bridge 1.2.4 (33) is public on Google Play (Play Console: production, published 2026-12-26 17:12 KST).
// The App Store has served 1.2.4 since 2026-12-29 (see public/archive-company-audit-20261230.json), so both platforms share one card.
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

test('1.2.4 is public on both stores with independent dates', () => {
  assert.deepEqual(bridge.release.android, { version: '1.2.4', updated: '2026-12-26', checkedAt: observedAt });
  assert.equal(bridge.release.ios.version, '1.2.4');
  assert.deepEqual(publicArchiveEvents.filter(mine).map((e) => [e.id, e.platform]), [['pipi-bridge-ios-124-20261229','ios'],['pipi-bridge-android-124-20261226', 'android']]);
  assert.deepEqual(card.releases.map((r) => [r.platform, r.publication.date, r.publication.basis]), [['ios','2026-12-29','ios-released-kst'],['android', '2026-12-26', 'play-console-published']]);
  const row = { app: card.app, year: '2026', platform: 'ios android', kind: card.kind };
  const shown = (platform) => matchesRecord(row, new Set(['pipi-bridge']), { year: 'all', platform, kind: 'all' });
  assert.deepEqual([shown('android'), shown('ios')], [true, true]);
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

// Both stores have the sound effects of 1.2.4, so the introduction may name them: once, in the audio card, with their limit.
// The store age check is a legal duty in some regions, not a feature, so the introduction stays silent about it.
const soundSentences = {
  ko: '놀이 게임에서는 짧은 효과음이 나오지만, 한국어 음성과 겹치지 않습니다.',
  ja: '「あそぶ」のゲームには短い効果音がありますが、韓国語の音声が流れている間は鳴りません。',
  en: 'The app’s games have short sound effects, but never over the Korean voice.',
};
const count = (text, part) => text.split(part).length - 1;

test('the introduction names the sound effects once, next to the Korean audio, and not the age check', () => {
  for (const lang of Object.keys(markets)) {
    const intro = JSON.stringify(bridge.content[lang]);
    const audio = bridge.content[lang].features.filter((f) => f.icon === 'fa-volume-high');
    assert.equal(audio.length, 1, lang);
    assert.ok(audio[0].desc.endsWith(soundSentences[lang]), lang);
    assert.equal((intro.match(/효과음|効果音|sound effect/gi) ?? []).length, 1, lang);
    assert.doesNotMatch(intro, /연령대|年齢層|age range|Play games/i, lang);
  }
});

for (const lang of Object.keys(markets)) test(`${lang}: built app page, home and archive reflect both 1.2.4 releases`, () => {
  const landing = read(`dist/${lang}/apps/pipi-bridge/index.html`), home = read(`dist/${lang}/index.html`), archive = read(`dist/${lang}/archive/index.html`);
  assert.match(landing, /v1\.2\.4<\/span>/);
  assert.ok(landing.includes('datetime="2026-12-29"'));
  assert.match(landing, /"softwareVersion":"1\.2\.4"/);
  assert.match(home, /iOS v1\.2\.4/);
  assert.match(archive, /data-event-id="pipi-bridge-shared-1\.2\.4"[^>]*data-platform="ios android"/);
  assert.match(archive, /data-event-id="pipi-bridge-shared-1\.2\.3"[^>]*data-platform="ios android"/);
  assert.ok(archive.includes(card.title[lang]));
  assert.equal(count(landing.replace(/<script[\s\S]*?<\/script>/g, ''), soundSentences[lang]), 1);
});
