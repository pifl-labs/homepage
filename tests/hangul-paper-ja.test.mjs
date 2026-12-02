import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const get = p => readFileSync(new URL('../' + p, import.meta.url));
const base = 'public/assets/printables/first-hangul-shape-match-ja';
const pdf = get(base + '-a4.pdf');
const txt = get(base + '.txt').toString('utf8');
const license = get(base + '-OFL.txt');
const readme = get('README.md').toString('utf8');
const readmeBlock = readme.match(/^\*\*日本語でハングルの形あそび:\*\* .+(?:\n.+)*/m)?.[0];

test('Japanese Hangul paper retains the exact visually reviewed A4 artifact', () => {
  assert.equal(pdf.length, 67211);
  assert.equal(pdf.subarray(0, 5).toString(), '%PDF-');
  assert.equal(createHash('sha256').update(pdf).digest('hex'), 'af5c3348ba1bf7ae91c12c987550da866d8a6ffa78c12148d468bc14ddfb3065');
});
test('Japanese companion has four original visual match rows and exact positions', () => {
  const rows = txt.split(/\r?\n/).filter(row => /^[가-힣]/.test(row));
  const positions = rows.map(row => {
    const [shape, ...choices] = row.split(/[ \t]+/);
    return choices.indexOf(shape) + 1;
  });
  const answerKey = txt.match(/答えは上から ([1-4](?:・[1-4]){3}) 番目/)?.[1];
  assert.equal(positions.join('・'), answerKey);
  assert.deepEqual(rows, [
    '가           나  라  가  다',
    '나           다  나  라  가',
    '다           다  가  나  라',
    '라           나  다  가  라',
  ]);
  for (const boundary of ['発音・書き順・書く練習・採点は扱いません', '印刷の字と手書きの形は異なります', '別の原本']) assert.ok(txt.includes(boundary));
});
test('free paper is not confused with the optional Japanese-market Korean app', () => {
  for (const s of ['ハングルの芽：子どもの韓国語', '最初の3島が無料', '年額の自動更新サブスクリプション', 'アプリ・登録・購入は必要ありません', 'https://play.google.com/store/apps/details?id=com.pifl.pipi.hello&hl=ja&gl=JP', '2026-11-13', 'Android1.1.0/更新2026-10-25']) assert.ok(txt.includes(s), s);
  for (const s of ['完全無料アプリ', '発音が身につく', '教師推奨', '広告なしだから通信しません']) assert.ok(!txt.includes(s), s);
});
test('rights and unverified educator, printing and outcome boundaries remain visible', () => {
  for (const s of ['PiFl Labsのオリジナル', 'AIによる文章・配置補助', '教育専門家の確認・実際の印刷確認は未実施', '学習効果は保証しません', '家庭・教室で無料印刷', '販売・他サイトへの転載はできません']) assert.ok(txt.includes(s), s);
  assert.equal(createHash('sha256').update(license).digest('hex'), 'f71a4961f03b5870574a0bd374b1947aff1cba0106cb987670fbb99bce6327b6');
});
test('README links the exact free PDF, plain text and font license inside the Japanese block', () => {
  assert.ok(readmeBlock);
  for (const [label, ext] of [
    ['同じハングルを見つけよう（A4 PDF）', '-a4.pdf'],
    ['テキスト版', '.txt'],
    ['SIL OFL 1.1原文', '-OFL.txt'],
  ]) {
    const link = `[${label}](https://pifl-labs.com/assets/printables/first-hangul-shape-match-ja${ext})`;
    assert.ok(readmeBlock.includes(link), link);
  }
});
test('the four-line README block distinguishes the free activity from the optional app', () => {
  assert.ok(readmeBlock);
  assert.equal(readmeBlock.split('\n').length, 4);
  assert.ok(readmeBlock.includes('任意の[ハングルの芽：子どもの韓国語 Androidアプリ](https://play.google.com/store/apps/details?id=com.pifl.pipi.hello&hl=ja&gl=JP)'));
  for (const s of [
    '四つの形を見比べて指さす',
    'アプリ・登録・購入は不要',
    '発音・書き順・書く練習・採点は扱いません',
    '最初の3島が無料、残りは年額の自動更新サブスクリプション',
    '教育専門家・実際の印刷での確認は未実施',
    '学習効果の保証はありません',
  ]) assert.ok(readmeBlock.includes(s), s);
});
