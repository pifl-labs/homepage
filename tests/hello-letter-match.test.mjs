import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as matching from '../public/hello-letter-match.mjs';
import { initialMatch, chooseMatch, nextMatch } from '../public/hello-letter-match.mjs';
const component = readFileSync(new URL('../src/components/HelloLetterMatch.astro', import.meta.url), 'utf8');
const landing = readFileSync(new URL('../src/components/AppLanding.astro', import.meta.url), 'utf8');
const script = readFileSync(new URL('../public/hello-letter-match.mjs', import.meta.url), 'utf8');
test('English Hello stays in the existing landing position before app screenshots', () => {
  assert.match(landing, /app\.slug === 'pipi-hello' && lang === 'en' && <HelloLetterMatch \/>/);
  assert.ok(landing.indexOf('<HelloLetterMatch />') < landing.indexOf('<!-- SCREENSHOT SHOWCASE'));
});
test('website sample and no audio are explicit; pricing not all-free', () => {
  for (const text of ['This website sample has no audio.', 'optional annual subscription', 'role="status"', 'aria-live="polite"', '<noscript>', ':focus-visible', 'min-height: 44px']) assert.ok(component.includes(text), text);
});
test('sample leads to real store options without new destination or tracking', () => {
  assert.match(component, /href="#hello-download">View app download options/);
  assert.match(landing, /id=\{app\.slug === 'pipi-hello' && lang === 'en' \? 'hello-download' : undefined\}/);
});
test('optional English parent guide is credited and not presented as a hands-on review', () => {
  const url = 'https://iapp4me.com/tasks/introduce-japanese-kana-with-cards-and-tracing';
  assert.equal(component.split(`href="${url}"`).length - 1, 1);
  assert.match(component, /hreflang="en" target="_blank" rel="noopener noreferrer">Read iApp4Me’s parent guide \(based on information from the developer\)<\/a>/);
  assert.doesNotMatch(component, /independent review|recommended by iApp4Me|tested by iApp4Me|proven learning/i);
  // The existing external link style carries a 44px target and visible focus;
  // no endorsement, payment, or results are implied by linking to a guide.
  assert.match(component, /\.hello-match-download \{[^}]*min-height: 44px/);
  assert.match(component, /\.hello-match-download:focus-visible \{ outline: 2px solid/);
});
test('enlarged letters reflow instead of shrinking or clipping', () => {
  assert.match(component, /repeat\(auto-fit, minmax\(min\(100%, 4rem\), 1fr\)\)/);
  assert.doesNotMatch(component, /text-overflow:\s*ellipsis|overflow:\s*hidden|!important/);
});
test('external same-origin module respects existing self-only CSP', () => {
  assert.match(component, /<script is:inline type="module" src="\/hello-letter-match\.mjs\?v=2"><\/script>/);
  assert.doesNotMatch(script, /fetch\s*\(|XMLHttpRequest|localStorage|sessionStorage|sendBeacon|Audio\s*\(|document\.cookie|innerHTML|window\.open/);
});
test('wrong answer cannot advance and gives gentle accurate feedback', () => {
  const a = initialMatch(), b = chooseMatch(a, 'い');
  assert.equal(b.matched, false); assert.equal(b.feedback, 'That is い. Look for あ.');
  assert.strictEqual(nextMatch(b), b); assert.equal(a.feedback, 'Choose the same shape.');
});
test('correct letter then explicit next makes second question; not autoplay', () => {
  const a = chooseMatch(initialMatch(), 'あ'); assert.equal(a.index, 0); assert.equal(a.matched, true);
  const b = nextMatch(a); assert.equal(b.index, 1); assert.equal(b.matched, false);
  assert.equal(chooseMatch(b, 'あ').matched, false); assert.equal(chooseMatch(b, 'い').matched, true);
});
test('after completion no third question or score inflation; reset returns first', () => {
  const a = chooseMatch(nextMatch(chooseMatch(initialMatch(), 'あ')), 'い');
  assert.strictEqual(nextMatch(a), a); assert.strictEqual(chooseMatch(a, 'あ'), a);
  assert.deepEqual(initialMatch(), { index: 0, matched: false, feedback: 'Choose the same shape.' });
});
test('unknown choice never changes the state', () => {
  const a = initialMatch(); assert.strictEqual(chooseMatch(a, 'unknown'), a);
});

test('Korean and Japanese samples use the existing page slot, English is not inserted twice', () => {
  for (const lang of ['ko', 'ja', 'en']) {
    const page = readFileSync(new URL(`../src/pages/${lang}/apps/pipi-hello/index.astro`, import.meta.url), 'utf8');
    assert.equal((page.match(/<HelloLetterMatch\b/g) ?? []).length, lang === 'en' ? 0 : 1);
    if (lang !== 'en') assert.ok(page.includes(`slot="before-showcase" lang="${lang}"`));
  }
  assert.ok(component.includes('href="#main"'));
  assert.ok(component.includes('data-match-lang={lang}'));
  assert.ok(component.includes('data-parent-choice'));
  assert.ok(script.includes("back.setAttribute('href', '#hello-download')"));
  assert.ok(script.includes("!document.getElementById('hello-download')"));
  assert.ok(script.includes('stores.tabIndex = -1'));
  assert.ok(script.includes('stores.focus({ preventScroll: true })'));
  assert.doesNotMatch(script, /\.click\s*\(|window\.location|history\.pushState/);
  const play = component.split('class="hello-match-play"')[1].split('data-parent-choice')[0];
  assert.doesNotMatch(play, /<a\s|<form|<img|<iframe|subscription|연간|年額/);
});

test('parents can distinguish the permanent free scope from the optional plan in the right script', () => {
  for (const item of ['히라가나 첫 세 섬', '구독 없이', '연간 구독', 'ハングルの|最初の|3つの島', '無料', '年額プラン', 'first three hiragana islands', 'without a subscription', 'optional annual subscription']) {
    assert.ok(component.includes(item), item);
  }
  assert.doesNotMatch(component, /14일|14日|14 days|free trial|[₩¥$]\d|guaranteed|Google Play에서 결제/);
});

for (const [lang, first, second, sample] of [
  ['ko', 'あ', 'い', /[가-힣]/u], ['ja', '가', '나', /[ぁ-ん]/u], ['en', 'あ', 'い', /[a-z]/i],
]) {
  test(`${lang}: two real choices, a hint, explicit next, completion, and restart`, () => {
    const lesson = matching.lessonFor(lang);
    assert.deepEqual(lesson.letters, [first, second]);
    const start = lesson.initialMatch();
    assert.match(start.feedback, sample);
    assert.strictEqual(lesson.chooseMatch(start, 'other'), start);
    assert.strictEqual(lesson.nextMatch(start), start);
    const hint = lesson.chooseMatch(start, second);
    assert.match(hint.feedback, sample);
    assert.ok(hint.feedback.includes(first));
    assert.equal(hint.matched, false);
    assert.strictEqual(lesson.nextMatch(hint), hint);
    const a = lesson.chooseMatch(hint, first);
    assert.equal(a.matched, true);
    assert.match(a.feedback, sample);
    assert.strictEqual(lesson.chooseMatch(a, first), a);
    const b = lesson.nextMatch(a);
    assert.deepEqual([b.index, b.matched], [1, false]);
    assert.ok(lesson.chooseMatch(b, first).feedback.includes(second));
    const done = lesson.chooseMatch(b, second);
    assert.match(done.feedback, sample);
    assert.equal(done.matched, true);
    assert.strictEqual(lesson.nextMatch(done), done);
    assert.strictEqual(lesson.chooseMatch(done, first), done);
    assert.deepEqual(lesson.initialMatch(), start);
    assert.notEqual(lesson.step(0), lesson.step(1));
  });
}
