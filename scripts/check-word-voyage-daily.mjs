#!/usr/bin/env node
/** 빌드 결과에서 '오늘의 퍼즐' 웹판의 비공개 상태·CSP·전송량을 확인한다(npm run test:built). */
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const read = (path) => readFileSync(join(dist, path.split('?')[0]));
const gzip = (path) => gzipSync(read(path)).length;
const LANGS = ['ko', 'ja', 'en'];
const PAGE = 'apps/pipi-word-voyage/daily/';
/**
 * 첫 전송(HTML + CSS + JS + 그날 판) 300KB 가운데 우리 파일 몫. 나머지는 공용 레이아웃이 부르는
 * 외부 CSS 다 — 2026-12-30 실측 192.5KB(Google Fonts 173.1, Font Awesome 19.4).
 */
const BUDGET = 300_000 - 195_000;

const puzzles = readdirSync(join(dist, 'data/word-voyage/daily')).filter((name) => /^\d{3}\.json$/.test(name));
assert.equal(puzzles.length, 400);
const largestPuzzle = Math.max(...puzzles.map((name) => gzip(`data/word-voyage/daily/${name}`)));

const sizes = LANGS.map((lang) => {
  const page = `${lang}/${PAGE}index.html`;
  const html = read(page).toString();
  assert.match(html, /<meta name="robots" content="noindex,follow">/, page);
  const scripts = [...html.matchAll(/<script\b([^>]*)>/g)].map((match) => match[1]);
  for (const attributes of scripts) {
    // script-src 'self' — 실행되는 인라인 스크립트가 있으면 운영에서만 조용히 막힌다.
    assert.match(attributes, /src="\/|type="application\/(ld\+)?json"/, `${page}: 인라인 스크립트 ${attributes}`);
  }
  const files = [...html.matchAll(/<script\b[^>]*src="(\/[^"]+)"|<link rel="stylesheet" href="(\/[^"]+)"/g)].map((match) => match[1] ?? match[2]);
  assert.ok(files.some((file) => file.startsWith('/_astro/WordVoyageDaily')), `${page}: 게임 스크립트가 없다`);
  const total = gzip(page) + gzip('store-attribution.mjs') + files.reduce((sum, file) => sum + gzip(file), 0) + largestPuzzle;
  assert.ok(total <= BUDGET, `${page}: gzip ${total}바이트`);
  return total;
});

const sitemaps = readdirSync(dist).filter((name) => /^sitemap.*\.xml$/.test(name));
assert.ok(sitemaps.length > 0);
for (const name of sitemaps) assert.ok(!read(name).includes('pipi-word-voyage/daily'), `${name} 에 비공개 페이지가 있다`);

const linking = readdirSync(dist, { recursive: true })
  .filter((name) => name.endsWith('.html') && !name.endsWith(join(PAGE, 'index.html')))
  .filter((name) => read(name).includes('pipi-word-voyage/daily'));
assert.deepEqual(linking, [], '공개 전에는 다른 페이지에서 링크하지 않는다');

console.log(`PASS: Word Voyage daily — 3 locales noindex, no inbound links or sitemap entry, 400 puzzles; own gzip ${sizes.join('/')} bytes (largest puzzle ${largestPuzzle}).`);
