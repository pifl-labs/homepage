import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { legionWebTrialFor } from '../src/data/legion-web-trial.mjs';

const landing = readFileSync(new URL('../src/components/AppLanding.astro', import.meta.url), 'utf8');

for (const lang of ['ko', 'ja', 'en']) {
  test(`${lang} Spinfantry demo links directly to the matching browser demo`, () => {
    const trial = legionWebTrialFor({ slug: 'pipi-legion', status: 'live', lang });
    assert.equal(trial.href, `https://mohajing.com/spinfantry/${lang}/`);
    assert.equal(trial.label, { ko: '브라우저에서 무료로 해보기', ja: 'ブラウザで無料お試し', en: 'Play the free browser demo' }[lang]);
    assert.equal(new URL(trial.href).search, '');
  });
}

test('the note states no install, what the demo holds, the browser it needs and that progress stays behind, and no longer calls it older than the app', () => {
  const texts = {
    ko: ['설치 없는 체험판', '1~2장, 오늘의 판, 도전', '진행은 앱으로 옮겨지지 않아요', '최신 브라우저가 필요해요'],
    ja: ['インストール不要のお試し版', '第1〜2章、今日のラン、チャレンジ', '進行はアプリに引き継がれません', '新しいブラウザが必要です'],
    en: ['Nothing to install', 'Chapters 1–2, Today’s Game and the Challenge', 'Progress does not move to the app', 'You need a recent browser'],
  };
  for (const [lang, facts] of Object.entries(texts)) {
    const { note } = legionWebTrialFor({ slug: 'pipi-legion', status: 'live', lang });
    for (const fact of facts) assert.ok(note.includes(fact), `${lang}: ${fact}`);
    assert.doesNotMatch(note, /이전 버전|前の版|earlier version/);
  }
});

test('no Spinfantry demo is added to another app, an unreleased app or an unsupported locale', () => {
  for (const slug of ['pipi-focus', 'pipi-words', 'pipi-word-voyage', 'haru', undefined]) {
    assert.equal(legionWebTrialFor({ slug, status: 'live', lang: 'ko' }), null);
  }
  for (const status of ['soon', undefined]) {
    assert.equal(legionWebTrialFor({ slug: 'pipi-legion', status, lang: 'ko' }), null);
  }
  for (const lang of ['fr', 'constructor', '__proto__', undefined]) {
    assert.equal(legionWebTrialFor({ slug: 'pipi-legion', status: 'live', lang }), null);
  }
});

test('the demo button sits right after the store button, before the cost note', () => {
  const trial = landing.indexOf('{legionWebTrial && <div');
  assert.ok(trial > landing.indexOf('<div class="app-stores"'));
  assert.ok(trial > landing.indexOf('<StoreNameNotice'));
  assert.ok(trial < landing.indexOf('{c.downloadNote &&'));
  assert.match(landing, /legionWebTrialFor\(\{ slug: app\.slug, status: app\.status, lang \}\)/);
  assert.match(landing, /href=\{legionWebTrial\.href\} hreflang=\{lang\}>\{legionWebTrial\.label\}<\/a>\s*<p>\{legionWebTrial\.note\}<\/p>/);
  assert.equal((landing.match(/data-web-trial="legion"/g) ?? []).length, 1);
});

test('only Spinfantry loads its content-versioned stylesheet, with a reachable, visibly focused button', () => {
  const source = readFileSync(new URL('../public/styles-legion-landing.css', import.meta.url));
  const hash = createHash('sha256').update(source).digest('hex').slice(0, 12);
  assert.ok(landing.includes(`...(legionWebTrial ? ['/styles-legion-landing.css?v=${hash}'] : [])`));
  const style = source.toString();
  assert.match(style, /\[data-web-trial="legion"\] \{[^}]*box-sizing: border-box;[^}]*max-width: 100%;/);
  assert.match(style, /\[data-web-trial="legion"\] a \{[^}]*max-width: 100%;[^}]*min-height: 44px;/);
  assert.match(style, /\[data-web-trial="legion"\] a:focus-visible \{\s*outline: 2px solid/);
  assert.doesNotMatch(style, /overflow:\s*hidden|outline:\s*(?:none|0)|white-space:\s*nowrap|font-size/);
});
