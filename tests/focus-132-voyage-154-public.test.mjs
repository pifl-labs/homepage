import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { apps, displayVersion } from '../src/data/apps.ts';
import { archiveReleaseCards } from '../src/data/archive-release-cards.mjs';
import { matchesRecord } from '../public/archive-filters.mjs';

// Pomodoro at Sea 1.3.2 (64) and Hangul Voyage 1.5.4 (42) are public on both stores, read on 2026-12-30 (KST).
// Focus 1.3.1 (63) and the App Store release of Voyage 1.5.3 were replaced before the site recorded them.
const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const json = p => JSON.parse(read(p));
const langs = { ko: 'KR', ja: 'JP', en: 'US' };
const focus132 = json('public/archive-focus-132-20261230.json'), focus131 = json('public/archive-focus-131-20261230.json');
const voyage154 = json('public/archive-voyage-154-20261230.json');
const card = id => archiveReleaseCards.find(c => c.id === id);
const days = c => c.releases.map(r => [r.platform, r.publication.date, r.publication.basis]);
const bullets = s => s.replace(/^- /gm, '• ');
const curly = s => s.replaceAll("'", '’');

test('the app pages carry the public version and day of each store', () => {
  for (const [slug, store, version, android] of [['pipi-focus', focus132, '1.3.2', '2026-12-29'], ['pipi-word-voyage', voyage154, '1.5.4', '2026-12-30']]) {
    const { release } = apps[slug];
    assert.deepEqual([release.ios.version, release.ios.updated], [version, store.ios.KR.dateKST], slug);
    assert.equal(store.android.playConsole.publishedKST.slice(0, 10), android, slug);
    if (slug === 'pipi-word-voyage') continue; // Android moved on to 1.5.6 on Dec 31: voyage-156-public.test.mjs
    assert.deepEqual([release.android.version, release.android.updated], [version, android], slug);
    assert.equal(displayVersion(apps[slug]), version, slug);
  }
});

test('each version is one card, found by either platform filter, with its own store days', () => {
  for (const [id, ios, android] of [
    ['pipi-focus-shared-1.3.2', '2026-12-30', '2026-12-29'],
    ['pipi-focus-shared-1.3.1', '2026-12-27', '2026-12-26'],
    ['pipi-word-voyage-shared-1.5.4', '2026-12-30', '2026-12-30'],
  ]) {
    const c = card(id);
    assert.deepEqual(days(c), [['ios', ios, 'ios-released-kst'], ['android', android, 'play-console-published']], id);
    const row = { app: c.app, year: '2026', platform: c.releases.map(r => r.platform).join(' '), kind: c.kind };
    for (const platform of ['ios', 'android']) assert.ok(matchesRecord(row, new Set([c.app]), { year: 'all', platform, kind: 'all' }), `${id} ${platform}`);
  }
  // The 1.3.0 records keep their days.
  assert.deepEqual(archiveReleaseCards.filter(c => c.app === 'pipi-focus' && c.version === '1.3.0').flatMap(c => c.releases.map(r => r.publication.date)), ['2026-12-23', '2026-12-23']);
});

test('a shared card rests on the same notes on both stores', () => {
  for (const [lang, C] of Object.entries(langs)) {
    assert.equal(bullets(focus132.ios[C].releaseNotes), focus132.android.releaseNotes[lang], `Focus 1.3.2 ${lang}`);
    assert.equal(voyage154.ios[C].releaseNotes, voyage154.android.releaseNotes[lang], `Voyage 1.5.4 ${lang}`);
    // 1.3.1 names each system's own accessibility features; everything else is the same.
    const same = s => bullets(s).replaceAll('VoiceOver와', 'TalkBack과').replaceAll('VoiceOver', 'TalkBack').replace('スイッチコントロール', 'スイッチアクセス').replace('Switch Control', 'Switch Access').replace(/\nYour voyage history and purchases are kept\.$/, '');
    assert.equal(same(focus131.ios[C].releaseNotes), focus131.android.releaseNotes[lang], `Focus 1.3.1 ${lang}`);
  }
});

test('the key phrases of each card are in the store notes', () => {
  for (const [c, notes, terms] of [
    [card('pipi-focus-shared-1.3.2'), focus132.android.releaseNotes, {
      ko: ['광고 동의를 묻는 지역에서는 답을 고르기 전까지 광고를 불러오지 않아요', '미리 받아 둔 광고를 버리고 바뀐 선택으로 새로 받아요', '저절로 뜨지 않아요'],
      ja: ['広告の同意をお聞きする地域では、お答えいただくまで広告を読み込みません', '読み込み済みの広告を破棄し、新しい選択で読み込み直します', '自動で開くことはありません'],
      en: ['Where the app asks for ad consent, no ads are loaded until you answer', 'loads new ones with your new choice', 'consent form won’t pop up during a voyage or a break'],
    }],
    [card('pipi-focus-shared-1.3.1'), focus131.android.releaseNotes, {
      ko: ['앱을 나가도 완주 소리와 알림이 빠지지 않아요', '스토어가 알려 주는 연령대를 기기 안에서 확인하고, 18세 미만이거나 나이를 확인할 수 없으면 광고를 꺼요'],
      ja: ['アプリを離れても、完走の音と通知が抜けなくなりました', 'ストアが知らせる年齢層を端末の中で確認し、18歳未満または年齢を確認できない場合は広告を表示しません'],
      en: ['no longer skips the finish sound and notification', 'turns ads off if you’re under 18 or your age'],
    }],
    [card('pipi-word-voyage-shared-1.5.4'), voyage154.android.releaseNotes, {
      ko: ['그 선택을 언제든 바꿀 수 있어요', '미리 받아 둔 광고를 버리고, 새 선택에 맞춰 다시 받아요', '연령 확인으로 광고가 꺼져 있으면 이 메뉴는 보이지 않아요'],
      ja: ['広告での情報の使い方を選べる地域', '読み込み済みの広告を破棄し、新しい選択に合わせて読み込み直します', '年齢層の確認により広告がオフのときは、この項目は表示されません'],
      en: ['change that choice anytime in Settings > Data & Privacy', 'any ads already loaded are discarded and new ones are loaded with your new choice', 'If ads are off because of the age range check, this option isn’t shown'],
    }],
  ]) for (const [lang, list] of Object.entries(terms)) for (const term of list) {
    assert.ok(curly(notes[lang]).includes(term), `${c.id} ${lang} notes: ${term}`);
    assert.ok(c.summary[lang].includes(term), `${c.id} ${lang} card: ${term}`);
  }
  // Consent is asked, and can be changed, only in some regions; nothing is described as reaching everyone.
  assert.match(card('pipi-word-voyage-shared-1.5.4').title.ko, /일부 지역/);
  for (const id of ['pipi-focus-shared-1.3.2', 'pipi-focus-shared-1.3.1', 'pipi-word-voyage-shared-1.5.4']) assert.doesNotMatch(JSON.stringify([card(id).title, card(id).summary]), /모든 지역|すべての地域|all regions|맞춤 광고|tailor/i, id);
});

test('the sentence about unsupported devices on the 1.3.1 card comes from the privacy policy, not from the notes', () => {
  const { text, basis } = focus131.cardClarification;
  // The Android notes of a replaced version come from the release files, and the card says so.
  assert.deepEqual(card('pipi-focus-shared-1.3.1').releases.map(r => r.contentEvidence.kind), ['store-release-notes', 'version-release-document']);
  for (const [lang, words] of Object.entries({ ko: 'iOS 26.2 미만', ja: 'iOS 26.2未満', en: 'earlier than 26.2' })) {
    assert.ok(card('pipi-focus-shared-1.3.1').summary[lang].endsWith(text[lang]), lang);
    assert.ok(!focus131.android.releaseNotes[lang].includes(text[lang]), lang);
    assert.equal(new URL(basis.urls[lang]).pathname, `/${lang}/apps/pipi-focus/privacy/`);
    assert.ok(read(`src/pages/${lang}/apps/pipi-focus/privacy.astro`).includes(words), `${lang}: ${words}`);
  }
});

test('public files carry no personal path, address or review detail', () => {
  for (const p of ['public/archive-focus-132-20261230.json', 'public/archive-focus-131-20261230.json', 'public/archive-voyage-154-20261230.json', 'public/archive-voyage-ios-153-20261230.json', 'docs/release/focus-voyage-source-deltas-20261230.json', 'docs/release/homepage-focus-132-voyage-154-20261230.md']) {
    assert.doesNotMatch(read(p), /\/Users\/|\.cache|@[a-z]+\.|WAITING_FOR_REVIEW|IN_REVIEW/i, p);
  }
});

for (const lang of Object.keys(langs)) test(`${lang}: built pages show the new versions and their archive cards`, () => {
  for (const [slug, version] of [['pipi-focus', '1.3.2']]) {
    assert.equal(read(`dist/${lang}/apps/${slug}/index.html`).match(/<span class="app-rel-ver"[^>]*>([^<]*)<\/span>/)[1], `v${version}`, slug);
  }
  const archive = read(`dist/${lang}/archive/index.html`);
  for (const id of ['pipi-focus-shared-1.3.2', 'pipi-focus-shared-1.3.1', 'pipi-word-voyage-shared-1.5.4', 'pipi-word-voyage-shared-1.5.3']) {
    const [, attributes, body] = archive.match(new RegExp(`<li\\b([^>]*data-event-id="${id.replaceAll('.', '\\.')}"[^>]*)>([\\s\\S]*?)</li>`));
    assert.match(attributes, /data-platform="ios android"/, id);
    const text = body.replace(/<[^>]+>/g, '').replace(/&#39;/g, "'").replace(/&gt;/g, '>').replace(/&amp;/g, '&');
    for (const part of [card(id).title[lang], card(id).summary[lang], `v${card(id).version}`]) assert.ok(text.includes(part), `${lang} ${id}: ${part}`);
  }
});
