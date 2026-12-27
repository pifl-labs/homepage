import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { apps } from '../src/data/apps.ts';
import { archiveReleaseCards } from '../src/data/archive-release-cards.mjs';
import { publicArchiveEvents } from '../src/data/archive-public.mjs';
import { matchesRecord } from '../public/archive-filters.mjs';

// Korean Bridge 1.2.3 (32) is public on the App Store (KR, JP, US, 2026-12-24T02:49:59Z) and on Google Play
// (Play Console: production, published 2026-12-25 08:41 KST).
const root = new URL('../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8');
const store = JSON.parse(read('public/archive-bridge-123-20261226.json'));
const topics = JSON.parse(read('src/data/bridge-library-cards.json'));
const bridge = apps['pipi-bridge'];
const markets = { ko: 'KR', ja: 'JP', en: 'US' };
const card = archiveReleaseCards.find((c) => c.id === 'pipi-bridge-shared-1.2.3');

test('the receipt holds one public version, one name and one set of notes per language on both stores', () => {
  for (const [lang, C] of Object.entries(markets)) {
    const ios = store.ios[C], play = store.android.publicListing.markets[C];
    assert.deepEqual([ios.version, ios.releaseTimestamp, ios.appId, ios.bundleId], ['1.2.3', '2026-12-24T02:49:59Z', 6801205183, 'com.pifl.pipi.bridge'], C);
    assert.equal(new URL(play.url).searchParams.get('id'), ios.bundleId, C);
    assert.deepEqual([play.version, play.name, play.releaseNotesLanguage], ['1.2.3', ios.name, lang], C);
    assert.equal(bridge.storeNames.ios[lang], ios.name, lang);
    assert.equal(bridge.storeNames.android[lang], play.name, lang);
    assert.equal(ios.releaseNotes, store.android.releaseNotes[lang], lang);
  }
  assert.doesNotMatch(read('public/archive-bridge-123-20261226.json'), /\/Users\/|\.cache|@[a-z]+\.|\/console\/|WAITING_FOR_REVIEW|IN_REVIEW/i);
});

test('the app page and the archive share 1.2.3, each store with its own day', () => {
  assert.deepEqual([bridge.release.ios.version, bridge.release.ios.updated], ['1.2.3', '2026-12-24']);
  assert.deepEqual([bridge.release.android.version, bridge.release.android.updated], ['1.2.3', store.android.date]);
  assert.deepEqual(card.releases.map((r) => [r.platform, r.publication.date, r.publication.basis]), [['ios', '2026-12-24', 'ios-released-kst'], ['android', '2026-12-25', 'play-console-published']]);
  assert.equal(publicArchiveEvents.filter((e) => e.app === 'pipi-bridge' && e.version === '1.2.3').length, 2, 'one record per platform');
  const row = { app: card.app, year: '2026', platform: card.releases.map((r) => r.platform).join(' '), kind: card.kind };
  for (const platform of ['ios', 'android']) assert.ok(matchesRecord(row, new Set(['pipi-bridge']), { year: 'all', platform, kind: 'all' }), platform);
});

test('the card and the app page say only what the store notes say', () => {
  for (const [lang, terms] of Object.entries({ ko: ['세 개까지', '수학·자연·감정', '도움말 언어', '20자 중 14자의 획순'], ja: ['3つまで', '算数・自然・気持ちの問題', '14文字の書き順'], en: ['up to three', 'Math, nature and feelings questions', 'help language', '14 of the 20 Hangul letters to trace'] })) {
    for (const term of terms) {
      assert.ok(card.summary[lang].includes(term), `${lang} card: ${term}`);
      assert.ok(store.android.releaseNotes[lang].includes(term), `${lang} notes: ${term}`);
    }
  }
  for (const [lang, [name, languages]] of Object.entries({ ko: ['‘오늘의 한국어’', '한국어를 뺀 네 언어'], ja: ['「今日の韓国語」', '韓国語以外の4言語'], en: ['Today’s Korean', 'the other four languages'] })) {
    const { features } = bridge.content[lang];
    assert.deepEqual(features.map((f) => f.icon), ['fa-clock', 'fa-language', 'fa-volume-high', 'fa-shield-heart'], lang);
    assert.ok(features[0].desc.includes(name) && card.title[lang].includes(name), lang);
    assert.ok(features[1].desc.includes(languages), lang);
  }
});

test('topic cards carry the tips and missions of the app 1.2.3 (a4019f5), read from its curriculum', () => {
  // SHA-256 of [topic id, [[Korean, English tip, English mission], …]] printed from the app's own Curriculum.packs at a4019f5.
  const text = JSON.stringify(topics.map((t) => [t.id, t.lessons.map((l) => [l.korean, l.tip, l.mission])]));
  assert.equal(createHash('sha256').update(text).digest('hex'), '6d29ff3f2b8557c5360221a650311db727b6f67f68f885d5ca0607f405017b19');
  const happy = topics.find((t) => t.id === 'explore_feelings_calm').lessons.find((l) => l.korean === '기뻐요');
  assert.equal(happy.mission, 'Turn off the screen, make happy faces in a mirror with a grown-up and say “기뻐요”.');
});

for (const lang of ['ko', 'ja', 'en']) test(`${lang}: built app page, home and archive show 1.2.3`, () => {
  const landing = read(`dist/${lang}/apps/pipi-bridge/index.html`);
  assert.match(landing, /<span class="app-rel-ver"[^>]*>v1\.2\.3<\/span>/);
  assert.ok(landing.includes('datetime="2026-12-25"'));
  for (const f of bridge.content[lang].features) assert.ok(landing.includes(f.desc.replace(/'/g, '&#39;')) || landing.includes(f.desc), f.title);
  const archive = read(`dist/${lang}/archive/index.html`);
  assert.match(archive, /data-event-id="pipi-bridge-shared-1\.2\.3"[^>]*data-platform="ios android"/);
  assert.ok(!archive.includes('data-event-id="pipi-bridge-ios-123-20261224"'), 'the iOS record sits in the shared card');
});
