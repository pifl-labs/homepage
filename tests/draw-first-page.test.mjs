import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = file => readFileSync(new URL('../src/' + file, import.meta.url), 'utf8');
const component = () => read('components/DrawFirstPage.astro');

for (const lang of ['ko', 'ja', 'en']) {
  test(lang + ': Draw only, after the store links, before screenshots', () => {
    const page = read('pages/' + lang + '/apps/pipi-draw/index.astro');
    assert.match(page, /<AppLanding [^>]*slug="pipi-draw"/);
    assert.ok(page.includes('status === \'live\''));
    assert.ok(page.includes('<DrawFirstPage slot="before-showcase" lang="' + lang + '"'));
    const landing = read('components/AppLanding.astro');
    const position = landing.indexOf('<slot name="before-showcase"');
    assert.ok(landing.indexOf('class="app-stores"') < position && position < landing.indexOf('class="app-shots-scroll"'));
  });
}

test('real controls are named separately for free drawing, AI, packs and missing results', () => {
  const src = component().replaceAll('|', '');
  const terms = [
    ['AI 스케치','색칠 밑그림','사진에 색칠','색칠 시작','구매한 변환권','문의하기','5회','20회','7일'],
    ['AIスケッチ','ぬりえ下絵','写真にぬる','ぬり絵を始める','購入したチケット','お問い合わせ','5回','20回','7日'],
    ['AI Sketch','Coloring Page','Color a photo','Start Coloring','Purchased credits','Contact us','5 and 20','7 days'],
  ];
  for (const word of terms.flat()) assert.ok(src.includes(word), word);
  assert.doesNotMatch(src, /unlimited|cheapest|best value|guarantee|最安|最もお得|무제한|최저가|mais barato/i);
});

test('Portuguese help is paired with the actual English UI, not a claim of in-app localization', () => {
  const src = component();
  assert.match(src, /lang === 'en' && [\s\S]*lang="pt-BR"/);
  for (const text of ['Guia em português', 'em inglês', 'lang="en"', 'não compre']) assert.ok(src.includes(text), text);
});

test('native disclosure: no acquisition event, photo access, tracking or extra store hop', () => {
  const src = component();
  assert.match(src, /<details/);
  assert.match(src, /<summary/);
  assert.match(src, /:focus-visible/);
  assert.match(src, /min-height: 44px/);
  assert.doesNotMatch(src, /<script|<input|<form|<iframe|href=|https?:|fetch\(|localStorage|set:html|on(click|toggle)=/i);
});
