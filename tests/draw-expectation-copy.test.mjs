import {currentIOS,currentAndroid,androidDay,syncReceipt,beforeReleaseSync,expectedRelease} from './helpers/release-sync-20261116.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { apps } from '../src/data/apps.ts';

const source = readFileSync(new URL('../src/data/apps.ts', import.meta.url), 'utf8');
const draw = apps['pipi-draw'];

test('English Draw lead explains the actual task and qualifies AI results', () => {
  assert.equal(draw.content.en.lede, 'Use AI to turn a photo into a coloring page, then color it in the app or print it. Results vary with the photo; start with one clear subject and a simple background.');
  assert.doesNotMatch(draw.content.en.lede, /clean line art|perfect|guarantee|fixed|no drawing skill/i);
});

test('Draw follows the current KR/JP/US public release, with Android from its own listing, without changing limits', () => {
  const a = JSON.parse(readFileSync(new URL('../docs/release/homepage-app-audit-20261102.json', import.meta.url), 'utf8')).apps.find(x => x.slug === 'pipi-draw');
  assert.equal(draw.release.ios.version, currentIOS('pipi-draw').version);
  assert.equal(draw.release.ios.updated, expectedRelease('pipi-draw','ios').updated);
  assert.equal(draw.release.since, undefined, 'review/submission date must not masquerade as first release');
  assert.equal(draw.release.checkedAt, '2026-11-02');
  assert.deepEqual(a.playProduction.map(r => r.name), [a.android.en.version]);
  assert.equal(draw.release.android.version, currentAndroid('pipi-draw').version);
  assert.equal(draw.release.android.updated, androidDay(currentAndroid('pipi-draw')));
  assert.equal(draw.content.en.downloadNote, '2 free AI conversions a day; internet required. Contains ads and optional conversion-ticket purchases. No ads inside the coloring screen.');
  assert.equal(draw.content.en.shots.length, 4);
  assert.equal(draw.content.en.features.length, 5);
});

test('Korean Draw lead qualifies results and gives a concrete photo-selection starting point', () => {
  assert.equal(draw.content.ko.lede, '사진을 AI 색칠 도안으로 바꿔 앱에서 색칠하거나 종이에 인쇄해 보세요. 결과는 사진과 설정에 따라 달라집니다. 주제가 뚜렷하고 배경이 단순한 사진부터 시작하세요.');
  assert.doesNotMatch(draw.content.ko.lede, /깔끔한 라인아트|완벽|보장|회색.*해결|그림 실력은 필요/);
});

test('Japanese Draw lead preserves the task without guaranteeing a clean conversion', () => {
  assert.equal(draw.content.ja.lede, '写真をAIでぬりえ図案にして、アプリで色をぬったり、紙に印刷したりできます。仕上がりは写真や設定によって異なります。主役がはっきりし、背景がシンプルな写真で始めましょう。');
  assert.doesNotMatch(draw.content.ja.lede, /きれいなラインアート|完璧|保証|解決|才能は不要/);
});

test('localized copy changes do not weaken limits, costs, network disclosures or screenshot provenance', () => {
  assert.equal(draw.content.ko.downloadNote, 'AI 변환은 하루 2회 무료 · 인터넷 연결 필요. 앱 내 광고와 선택형 변환권 구매가 있으며, 색칠 화면 안에는 광고가 없습니다.');
  assert.equal(draw.content.ja.downloadNote, 'AI変換は1日2回無料・インターネット接続が必要です。広告と任意の変換チケット購入があります。色塗り画面内には広告を表示しません。');
  assert.equal(draw.content.ko.shots[0].desc, '예시 도안 화면입니다. 내 사진을 AI로 변환한 뒤 색칠을 시작할 수 있어요.');
  assert.equal(draw.content.ja.shots[0].desc, 'サンプル図案の画面です。自分の写真をAIで変換してから色塗りを始められます。');
  for (const lang of ['ko', 'ja', 'en']) {
    assert.equal(draw.content[lang].shots.length, 4);
    assert.equal(draw.content[lang].features.length, 5);
    assert.ok(draw.content[lang].metaDesc);
  }
});

test('drawing guides are described as free and Android only, without promises the app does not make', () => {
  const cards = Object.fromEntries(['ko', 'ja', 'en'].map(lang => [lang, draw.content[lang].features[1]]));
  assert.deepEqual(Object.values(cards).map(card => card.title), ['그리기 가이드', 'お絵かきガイド', 'Drawing guides']);
  // “Android 2.0” alone would read as the operating system version.
  assert.ok(cards.ko.desc.includes('둘 다 Android 앱 2.0부터 쓸 수 있고, iPhone·iPad용은 지금 준비하고 있어요.'));
  assert.ok(cards.ja.desc.endsWith('どちらもAndroidアプリ2.0以降で使えます。iPhoneとiPadは準備中です。'));
  assert.ok(cards.en.desc.endsWith('Both need Android app version 2.0 or later, and are in the works for iPhone and iPad.'));
  assert.ok(cards.ko.desc.includes('12편을 무료로') && cards.ja.desc.includes('12種類を、すべて無料で') && cards.en.desc.includes('12 guides, all free'));
  for (const { title, desc } of Object.values(cards)) assert.doesNotMatch(title + desc, /실력|늘어|上達|うまく|improve|better at|유료|有料|paid|for now|지금은 무료|今は無料|Fold\b|Flip\b|Duo|모든 기기|すべての端末|every device|all devices/i);
  // The search description, lead and disclosures cover both stores, so they do not mention the Android-only guides.
  for (const lang of ['ko', 'ja', 'en']) for (const text of [draw.content[lang].lede, draw.content[lang].metaDesc, draw.content[lang].downloadNote]) assert.doesNotMatch(text, /가이드|ガイド|guide/i);
});

test('visible lead and structured description share the same source without adding tracking', () => {
  const component = readFileSync(new URL('../src/components/AppLanding.astro', import.meta.url), 'utf8');
  assert.match(component, /description: c\.lede,/);
  assert.match(component, /class="app-hero-lede"/);
  assert.match(component, /: c\.lede\}/);
  assert.equal(draw.stores.ios, 'https://apps.apple.com/app/id6779071131');
  assert.equal(draw.stores.android, 'https://play.google.com/store/apps/details?id=com.pifl.pipi.draw');
});


test('Draw-only short Japanese reading units keep all source text and never nowrap the entire paragraph', async () => {
  const { japaneseReadingParts } = await import('../src/components/app-name-parts.mjs');
  for (const [kind, text, expected] of [
    ['drawLede', draw.content.ja.lede, ['ぬりえ図案', '仕上がり', '主役', '始めましょう。']],
    ['drawDownloadNote', draw.content.ja.downloadNote, ['インターネット']],
  ]) {
    const parts = japaneseReadingParts(text, kind);
    assert.equal(parts.map(part => part.text).join(''), text);
    assert.deepEqual(parts.filter(part => part.keepWhole).map(part => part.text), expected);
    assert.ok(parts.filter(part => part.keepWhole).every(part => [...part.text].length <= 7));
    assert.ok(parts.some(part => !part.keepWhole));
  }
  const component = readFileSync(new URL('../src/components/AppLanding.astro', import.meta.url), 'utf8');
  assert.match(component, /app.slug === 'pipi-draw' \? 'drawLede' : 'lede'/);
  assert.match(component, /lang === 'ja' && app.slug === 'pipi-draw' \? japaneseReadingParts\(c.downloadNote, 'drawDownloadNote'\)/);
  assert.deepEqual(japaneseReadingParts('他のアプリの未知の文。', 'drawLede'), [{ text: '他のアプリの未知の文。', keepWhole: false }]);
});


test('Korean Draw store labels retain whole words at enlarged narrow widths, without changing labels or URLs', () => {
  const component = readFileSync(new URL('../src/components/AppLanding.astro', import.meta.url), 'utf8');
  assert.equal((component.match(/\(app.slug === 'pipi-bridge' \|\| app.slug === 'pipi-draw' \|\| app.slug === 'pipi-words' \|\| app.slug === 'pipi-hello'\) && lang === 'ko' \? 'word-break: keep-all; overflow-wrap: normal' : undefined/g) || []).length, 4);
});
