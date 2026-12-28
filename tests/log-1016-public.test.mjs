import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { apps } from '../src/data/apps.ts';
import { archiveReleaseCards } from '../src/data/archive-release-cards.mjs';
import { matchesRecord } from '../public/archive-filters.mjs';

// Mood Tile (pipi-log) 1.0.16 (31) is public on Google Play (Play Console: published 2026-12-25 09:04 KST) and on the
// App Store (KR, JP, US, 2026-12-25T20:15:16Z = Dec 26 in Korea).
const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const store = JSON.parse(read('public/archive-log-1016-20261228.json'));
const card = archiveReleaseCards.find(c => c.id === 'pipi-log-shared-1.0.16');

test('the app page and the archive share 1.0.16, each store with its own date', () => {
  const rel = apps['pipi-log'].release;
  assert.deepEqual([rel.ios.version, rel.ios.updated], ['1.0.16', store.ios.KR.dateKST]);
  assert.deepEqual([rel.android.version, rel.android.updated], ['1.0.16', store.android.date]);
  assert.deepEqual(card.releases.map(r => [r.platform, r.publication.date, r.publication.basis]), [['ios', '2026-12-26', 'ios-released-kst'], ['android', '2026-12-25', 'play-console-published']]);
  const row = { app: card.app, year: '2026', platform: card.releases.map(r => r.platform).join(' '), kind: card.kind };
  for (const platform of ['ios', 'android']) assert.ok(matchesRecord(row, new Set(['pipi-log']), { year: 'all', platform, kind: 'all' }), platform);
  // The 1.0.15 record keeps its own days.
  const before = archiveReleaseCards.find(c => c.id === 'pipi-log-shared-1.0.15');
  assert.deepEqual(before.releases.map(r => r.publication.date), ['2026-11-17', '2026-11-16']);
});

test('the card says only what the store notes say; the age check of the next update is not in it', () => {
  for (const [lang, terms] of Object.entries({
    ko: ['저장하는 동안 이어 쓴 글', '기록을 가져올 때 쓰던 새 글', '잠근 오늘 일기는 앱을 나갔다 오면', '인증해야 보여요', '지원', '화면 위에'],
    ja: ['保存中に書き足した文章や、記録の読み込み時に書いていた新しい日記', 'ロックした今日の日記は、アプリに戻ったとき「今日」の画面でも認証するまで表示されません', 'サポート', '画面上部'],
    en: ['a new entry in progress while importing, could be lost', 'After you leave the app, a locked entry is hidden on Today too', 'Support'],
  })) for (const term of terms) {
    assert.ok(store.android.releaseNotes[lang].includes(term), `${lang} notes: ${term}`);
    if (term !== '화면 위에') assert.ok(card.summary[lang].includes(term), `${lang} card: ${term}`);
    // The next update adds a store age check; 1.0.16 does not have it.
  }
  assert.doesNotMatch(JSON.stringify([card.title, card.summary, store]), /연령|나이|年齢|\bage\b|Flutter|SQLite/i);
});

test('public files carry no personal path, address or review detail', () => {
  for (const p of ['public/archive-log-1016-20261228.json', 'docs/release/log-1016-source-deltas-20261228.json', 'docs/release/homepage-log-1016-sync-20261228.md']) {
    assert.doesNotMatch(read(p), /\/Users\/|\.cache|@[a-z]+\.|WAITING_FOR_REVIEW|IN_REVIEW/i, p);
  }
});

for (const lang of ['ko', 'ja', 'en']) test(`${lang}: built pages show 1.0.16 and its archive card`, () => {
  const landing = read(`dist/${lang}/apps/pipi-log/index.html`);
  assert.match(landing, /<span class="app-rel-ver"[^>]*>v1\.0\.16<\/span>/);
  assert.doesNotMatch(landing, /v1\.0\.15/);
  const archive = read(`dist/${lang}/archive/index.html`);
  // The title and the summary are read inside this card, not anywhere on the page.
  const [, attributes, body] = archive.match(/<li\b([^>]*data-event-id="pipi-log-shared-1\.0\.16"[^>]*)>([\s\S]*?)<\/li>/);
  assert.match(attributes, /data-platform="ios android"/);
  const text = body.replace(/<[^>]+>/g, '').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
  for (const part of [card.title[lang], card.summary[lang], 'v1.0.16']) assert.ok(text.includes(part), `${lang}: ${part}`);
});
