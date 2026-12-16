import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const landing = lang => readFileSync(new URL(`../dist/${lang}/apps/pipi-word-voyage/index.html`, import.meta.url), 'utf8');
const ja = landing('ja');
const sample = ja.match(/<aside\b[^>]*data-voyage-sample[^>]*>([\s\S]*?)<\/aside>/)?.[1] ?? '';

test('the optional Japanese sample follows the live store links and stays on the page', () => {
  assert.ok(sample);
  assert.equal(ja.split('data-voyage-sample').length, 2);
  const prefix = ja.slice(0, ja.indexOf(sample));
  assert.ok(prefix.includes('apps.apple.com/app/id6788949612'));
  assert.ok(prefix.includes('play.google.com/store/apps/details?id=com.pifl.pipi.wordvoyage'));
  assert.match(sample, /無料で3問/);
  assert.match(sample.replace(/<[^>]*>/g, ''), /ここでの解答はアプリに引き継がれません/);
  assert.doesNotMatch(sample, /<form|<input|<script|href=|<iframe|\bopen\b/i);
  for (const lang of ['ko', 'en']) assert.doesNotMatch(landing(lang), /data-voyage-sample/);
});

test('each clue has one possible ordered pair and a separate, initially concealed answer', () => {
  const initial = letter => 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'[Math.floor((letter.codePointAt(0) - 0xac00) / 588)];
  const items = [...sample.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g)];
  assert.equal(items.length, 3);
  const pairs = items.map(([, body]) => {
    const hint = body.match(/class="hint"[^>]*>([ㄱ-ㅎ]{2})</)?.[1];
    const letters = body.match(/class="letters"[^>]*>([^<]+)</)?.[1].split(/\s+/);
    const answer = body.match(/<details\b[^>]*>[\s\S]*?<summary[^>]*>答え<\/summary>\s*<strong[^>]*>([가-힣]{2})<\/strong>\s*<\/details>/)?.[1];
    assert.equal(letters.length, 4);
    assert.equal(new Set(letters).size, 4);
    const choices = letters.flatMap(x => letters.filter(y => y !== x && initial(x) + initial(y) === hint).map(y => x + y));
    assert.deepEqual(choices, [answer]);
    return [body.match(/aria-label="([^"]+)の答え"/)?.[1], answer];
  });
  assert.deepEqual(pairs, [['お菓子', '과자'], ['うさぎ', '토끼'], ['空港', '공항']]);
});
