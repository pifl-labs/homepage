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
    ['AI 스케치','사진으로 밑그림','밑그림 만들기','AI 횟수 없이','사진 위에 그리기','변환 기록','색칠 시작','구매한 변환권','문의하기','5회','20회','7일'],
    ['AIスケッチ','写真から下絵','下絵をつくる','AIの回数を使わない','写真に描く','変換の記録','ぬり絵を始める','購入したチケット','お問い合わせ','5回','20回','7日'],
    ['AI Sketch','Page from Photo','Make Coloring Page','No AI tries used','Draw on a Photo','Conversion history','Start Coloring','Purchased credits','Contact us','5 and 20','7 days'],
  ];
  for (const word of terms.flat()) assert.ok(src.includes(word), word);
  // Names the app no longer shows since 1.4.0.
  assert.doesNotMatch(src, /색칠 밑그림|AI 없이 바로|‘사진에 색칠’|‘변환하기’|ぬりえ下絵(?!（色ぬり前）)|AIなしですぐ|写真にぬる|「変換する」|[“>](?:Coloring Page|Convert|Without AI|Color a photo)[”<]/);
  assert.doesNotMatch(src, /unlimited|cheapest|best value|guarantee|最安|最もお得|무제한|최저가|mais barato/i);
});

test('printing help names the real menu, both choices, what is free and what is not', () => {
  const src = component().replaceAll('|', '');
  for (const word of [
    '만든 도안을 종이에 인쇄할 수 있나요?', '⋮ 메뉴에서 ‘인쇄’', '빈 도안 (색칠 전)', '색칠한 그림', '같은 그림 네 개(2×2)', 'PDF로 저장', '60장 중 12장 무료, 나머지는 유료 도안팩', '‘색칠한 그림’으로만',
    '‘빈 도안 (색칠 전)’과 ‘색칠한 그림’ 중에서', 'A4나 US 레터', '인쇄 기능은 무료이고 AI 변환 횟수를 쓰지 않아요',
    'つくった図案を紙に印刷できますか？', '「⋮」メニューから「印刷」', 'ぬりえ下絵（色ぬり前）', '色をぬった絵', '同じ絵を4つ（2×2）', '60枚中12枚は無料、ほかは有料の図案パック',
    'PDFで保存', '「色をぬった絵」だけ', 'A4かUSレター', '印刷機能は無料で、AI変換の回数も使いません',
    'Can I print my coloring page?', 'Tap ⋮ at the top right and choose “Print”', 'Blank coloring page', 'Colored picture', 'four copies (2×2)', '12 are free, 48 come in paid packs',
    'save it as a PDF', 'only offer “Colored picture”', 'A4 or US Letter', 'Printing is free and uses no AI conversions',
  ]) assert.ok(src.includes(word), word);
  // The app prints one page at a time; it does not bind several pages into a coloring book.
  assert.doesNotMatch(src, /색칠책|ぬりえブック|coloring book/i);
});

test('drawing guide help names the buttons a phone shows and says it is Android only for now', () => {
  const src = component().replaceAll('|', '');
  for (const word of [
    '사진 없이 따라 그려 보려면?', 'Android 앱 2.0부터 쓸 수 있고, iPhone·iPad는 준비 중이에요', '‘그리기 가이드’', '‘그리기 시작’', '‘비침 선’', '‘다음’', '‘순서’', '‘이어서 그리기’', '12편 모두 무료이고 AI 변환 횟수를 쓰지 않아요', '인터넷 없이도',
    '写真なしで、ガイドにそって描くには？', 'Androidアプリ2.0以降で使えます。iPhoneとiPadは準備中です', '「かき方ガイド」', '「かきはじめる」', '「うすい線」', '「次へ」', '「順番」', '「つづきをかく」', '12種類すべて無料で、AI変換の回数も使いません', 'インターネットがなくても',
    'Can I draw along without a photo?', 'in the Android app, version 2.0 or later. It’s in the works for iPhone and iPad', '“How to draw” on Home', '“Start drawing”', '“Next”', '“Order”', '“Continue drawing”', 'All 12 guides are free and use no AI conversions', 'without internet',
  ]) assert.ok(src.includes(word), word);
  assert.doesNotMatch(src, /실력|上達|うまく|improve|유료 가이드|有料ガイド|paid guide|모든 기기|every device|Fold\b|Flip\b/i);
});

test('five feature cards never leave one alone on a row, and other apps keep the shared grid', () => {
  const src = component();
  assert.match(src, /@media \(min-width: 64em\) \{\s*\.first-page ~ :global\(\.app-section \.app-features\) \{ grid-template-columns: repeat\(6, minmax\(0, 1fr\)\); \}/);
  assert.match(src, /\.app-feature\) \{ grid-column: span 2; \}\s*\.first-page ~ :global\(\.app-section \.app-feature:nth-child\(-n \+ 2\)\) \{ grid-column: span 3; \}/);
  // Every rule for the shared cards starts from this section, which only the Draw page has.
  for (const rule of src.match(/^.*:global\(.*$/gm)) assert.match(rule, /^\s*\.first-page(?::lang\(ja\))? ~ :global\(/);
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
