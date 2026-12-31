import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { apps, displayVersion, releaseVersionLabel } from '../src/data/apps.ts';
import { archiveReleaseCards } from '../src/data/archive-release-cards.mjs';
import { publicArchiveEvents } from '../src/data/archive-public.mjs';
import { matchesRecord } from '../public/archive-filters.mjs';

// Hangul Voyage 1.5.7 (48) is public on Google Play (Play Console: published 2027-01-01 00:16 KST). The App Store serves 1.5.6: voyage-156-public.test.mjs.
const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const { observedAt, android } = JSON.parse(read('public/archive-voyage-android-157-20270101.json'));
const event = publicArchiveEvents.find(e => e.id === android.id);
const langs = { ko: 'KR', ja: 'JP', en: 'US' };
const curly = s => s.replaceAll("'", '’');

test('the receipt is the public Play release in three markets, seen after it was published', () => {
  assert.deepEqual(android.playConsole, { track: 'production', status: 'completed', publishedKST: '2027-01-01 00:16', versionCodes: ['48'] });
  assert.ok(new Date(android.publicListing.observedAt) > new Date('2027-01-01T00:16:00+09:00'));
  for (const [lang, C] of Object.entries(langs)) {
    const m = android.publicListing.markets[C], url = new URL(m.url);
    assert.deepEqual([m.version, m.releaseNotesLanguage, url.searchParams.get('id'), url.searchParams.get('gl')], ['1.5.7', lang, 'com.pifl.pipi.wordvoyage', C]);
  }
  assert.deepEqual(Object.values(android.publicListing.markets).map(m => m.updated), ['2027. 1. 1.', '2027/01/01', 'Jan 1, 2027']);
});

test('the app page shows each store on its own version until both match', () => {
  const { release } = apps['pipi-word-voyage'];
  assert.deepEqual(release.android, { version: '1.5.7', updated: android.date, checkedAt: observedAt });
  assert.deepEqual(release.ios, { version: '1.5.6', updated: '2027-01-01', checkedAt: '2027-01-01' });
  assert.equal(displayVersion(apps['pipi-word-voyage']), '');
  assert.equal(releaseVersionLabel(apps['pipi-word-voyage']), 'iOS v1.5.6 · Android v1.5.7');
});

test('the introduction serves both stores, so it does not mention a purchase only Android has', () => {
  assert.doesNotMatch(JSON.stringify(apps['pipi-word-voyage'].content), /광고 제거|広告を外す|remove ads|ad removal/i);
});

test('the card is Android only and sits in 2027', () => {
  const card = archiveReleaseCards.find(c => c.releases.some(r => r.id === android.id));
  assert.deepEqual(card.releases.map(r => [r.platform, r.publication.date, r.publication.basis]), [['android', '2027-01-01', 'play-console-published']]);
  const row = { app: card.app, year: card.sortDate.slice(0, 4), platform: 'android', kind: card.kind };
  assert.ok(matchesRecord(row, new Set([card.app]), { year: '2027', platform: 'android', kind: 'all' }));
  assert.ok(!matchesRecord(row, new Set([card.app]), { year: '2026', platform: 'all', kind: 'all' }));
  assert.ok(!matchesRecord(row, new Set([card.app]), { year: 'all', platform: 'ios', kind: 'all' }));
  assert.ok(!publicArchiveEvents.some(e => e.app === 'pipi-word-voyage' && e.platform === 'ios' && e.version === '1.5.7'));
});

test('every fact on the card is in the store notes', () => {
  for (const [lang, terms] of Object.entries({
    ko: ['설정에 ‘광고 제거’가 생겼어요', '한 번 사면 판 사이 광고, 목록 아래 배너, 결과 화면 광고가 사라져요', '힌트를 무료로 여는 광고는 보고 싶을 때만 볼 수 있게 남겨 뒀어요', '앱을 다시 깔아도 같은 스토어 계정이면 다시 적용', '구매 복원'],
    ja: ['設定に「広告を外す」を追加しました', '一度購入すると、パズルの合間の広告、一覧の下のバナー、結果画面の広告がなくなります', 'ヒントを無料で開く広告は、見たいときだけ見られるように残しました', 'アプリを入れ直しても、同じストアのアカウントなら再び適用されます', '反映されないときは、設定の「購入を復元」を押してください'],
    en: ['Remove ads', 'Buy it once, and the ads between puzzles, under lists and on result screens are gone', 'Ads you choose to watch for a free hint stay', 't applies again with the same store account', 'Restore purchase'],
  })) for (const term of terms) {
    assert.ok(event.summary[lang].includes(term), `${lang} card: ${term}`);
    assert.ok(curly(android.releaseNotes[lang]).replaceAll('’광고 제거’', '‘광고 제거’').replaceAll('’구매 복원’', '‘구매 복원’').includes(term), `${lang} notes: ${term}`);
  }
  // The titles sum the notes up, so each name and each ad place they mention must be in the notes too.
  for (const [lang, terms] of Object.entries({ ko: ['판 사이 광고', '배너', '광고 제거'], ja: ['パズルの合間の広告', 'バナー', '広告を外す'], en: ['ads between puzzles', 'under lists'] })) for (const term of terms) {
    assert.ok(event.title[lang].includes(term), `${lang} title: ${term}`);
    assert.ok(android.releaseNotes[lang].includes(term), `${lang} notes: ${term}`);
  }
  // No promise that every ad goes away, no price (it differs by country), no Apple device named.
  assert.doesNotMatch(JSON.stringify([event.title, event.summary]), /모든 광고|すべての広告|all ads|ad-free|₩|¥|\$|iPhone|iPad|iOS/i);
});

test('public files carry no personal path, address or review detail', () => {
  for (const p of ['public/archive-voyage-android-157-20270101.json', 'docs/release/voyage-android157-source-deltas-20270101.json', 'docs/release/homepage-voyage-157-android-20270101.md']) {
    assert.doesNotMatch(read(p), /\/Users\/|\.cache|@[a-z]+\.|WAITING_FOR_REVIEW|IN_REVIEW/i, p);
  }
});

for (const lang of Object.keys(langs)) test(`${lang}: built pages show both versions, the new card and a 2027 group`, () => {
  assert.equal(read(`dist/${lang}/apps/pipi-word-voyage/index.html`).match(/class="app-rel-ver"[^>]*>([^<]+)</)[1].trim(), 'iOS v1.5.6 · Android v1.5.7');
  const card = archiveReleaseCards.find(c => c.releases.some(r => r.id === android.id)), html = read(`dist/${lang}/archive/index.html`);
  const [, attributes, body] = html.match(new RegExp(`<li\\b([^>]*data-event-id="${card.id.replaceAll('.', '\\.')}"[^>]*)>([\\s\\S]*?)</li>`));
  assert.match(attributes, /data-platform="android"/);
  assert.match(attributes, /data-year="2027"/);
  const text = body.replace(/<[^>]+>/g, '').replace(/&#39;/g, "'").replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  for (const part of [event.title[lang], event.summary[lang], 'v1.5.7']) assert.ok(text.includes(part), `${lang}: ${part}`);
  assert.match(html, /<option[^>]*>2027<\/option>/);
  assert.ok(html.indexOf('data-year-group="2027"') > 0 && html.indexOf('data-year-group="2027"') < html.indexOf('data-year-group="2026"'));
});
