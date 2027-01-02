#!/usr/bin/env node
/**
 * 낱말항해 '오늘의 퍼즐' 판 데이터를 판마다 한 파일로 쪼갠다.
 *
 *   node scripts/build-word-voyage-daily.mjs <게임 저장소 경로>
 *
 * 읽는 것: assets/levels/daily_v1.json, assets/meanings/{ko,en,ja}_v1.json (읽기만 한다)
 * 쓰는 것: public/data/word-voyage/daily/{000..399}.json, source.json(원본 파일의 해시)
 *
 * 앱의 판 데이터가 바뀌면 다시 돌려 함께 커밋한다. source.json 의 daily 해시로 게임 저장소의
 * 파일과 같은 판인지 알 수 있다: git hash-object assets/levels/daily_v1.json
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { POOL_SIZE } from '../src/lib/word-voyage-daily/dates.ts';

export const LANGS = ['ko', 'en', 'ja'];
const LEVELS = 'assets/levels/daily_v1.json';
const OUT = fileURLToPath(new URL('../public/data/word-voyage/daily/', import.meta.url));

/** git 이 쓰는 blob 해시 — 게임 저장소에서 git 명령만으로 대조할 수 있다. */
export function gitBlobHash(bytes) {
  return createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex');
}

export const puzzleFileName = (index) => `${String(index).padStart(3, '0')}.json`;

function assertPlayable(stage) {
  const where = `stage ${stage.id}`;
  assert.ok(stage.letters.length >= 2 && stage.words.length >= 1, `${where}: 빈 판`);
  const board = new Map();
  for (const { text, cells } of stage.words) {
    assert.equal(cells.length, text.length, `${where} ${text}: 칸 수가 글자 수와 다르다`);
    cells.forEach(([row, col], i) => {
      assert.ok(row >= 0 && row < stage.rows && col >= 0 && col < stage.cols, `${where} ${text}: 보드 밖 칸`);
      const key = `${row},${col}`;
      assert.ok(!board.has(key) || board.get(key) === text[i], `${where} ${text}: 교차 글자가 다르다`);
      board.set(key, text[i]);
    });
  }
  for (const word of [...stage.words.map(({ text }) => text), ...stage.extraValidWords]) {
    const left = [...stage.letters];
    for (const letter of word) {
      const at = left.indexOf(letter);
      assert.ok(at >= 0, `${where} ${word}: 휠 글자로 만들 수 없다`);
      left.splice(at, 1);
    }
  }
}

export function puzzleOf(stage, index, meanings) {
  const words = [...stage.words.map(({ text }) => text), ...stage.extraValidWords];
  const pick = (lang) => Object.fromEntries(words.map((word) => {
    const meaning = meanings[lang][word];
    assert.ok(meaning, `stage ${stage.id} ${word}: ${lang} 뜻이 없다`);
    return [word, meaning];
  }));
  return { index, ...stage, meanings: Object.fromEntries(LANGS.map((lang) => [lang, pick(lang)])) };
}

export function readSource(root) {
  const levels = readFileSync(join(root, LEVELS));
  const files = Object.fromEntries(LANGS.map((lang) => [lang, readFileSync(join(root, `assets/meanings/${lang}_v1.json`))]));
  return {
    daily: JSON.parse(levels),
    meanings: Object.fromEntries(LANGS.map((lang) => [lang, JSON.parse(files[lang]).meanings])),
    hashes: {
      [LEVELS]: gitBlobHash(levels),
      ...Object.fromEntries(LANGS.map((lang) => [`assets/meanings/${lang}_v1.json`, gitBlobHash(files[lang])])),
    },
  };
}

function main(root) {
  const { daily, meanings, hashes } = readSource(root);
  assert.equal(daily.stages.length, POOL_SIZE, 'dates.ts 의 POOL_SIZE 와 판 수가 다르다 — 날짜와 판이 어긋난다');
  mkdirSync(OUT, { recursive: true });
  daily.stages.forEach((stage, index) => {
    assertPlayable(stage);
    writeFileSync(join(OUT, puzzleFileName(index)), `${JSON.stringify(puzzleOf(stage, index, meanings))}\n`);
  });
  const { stages, ...header } = daily;
  writeFileSync(join(OUT, 'source.json'), `${JSON.stringify({ stages: stages.length, header, gitBlobs: hashes }, null, 2)}\n`);
  console.log(`${stages.length}판을 ${OUT} 에 썼다.`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = process.argv[2];
  if (!root) {
    console.error('사용법: node scripts/build-word-voyage-daily.mjs <게임 저장소 경로>');
    process.exit(1);
  }
  main(resolve(root));
}
