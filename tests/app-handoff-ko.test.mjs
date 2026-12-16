import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const built = path => readFileSync(new URL('../dist/' + path, import.meta.url));
const page = built('ko/app-handoff/index.html').toString();
const article = page.match(/<article\b[^>]*>([\s\S]*?)<\/article>/)?.[1];
const route = '/ko/app-handoff/';
const absolute = 'https://pifl-labs.com' + route;
const asset = 'assets/printables/app-handoff-sample-ko';

test('Korean homepage leads to the free worksheet and the article is indexed', () => {
  assert.equal(built('ko/index.html').toString().split('href="' + route + '"').length, 2);
  assert.ok(page.includes('rel="canonical" href="' + absolute + '"'));
  assert.ok(built('sitemap-0.xml').toString().includes('<loc>' + absolute + '</loc>'));
  assert.doesNotMatch(page, /noindex|\/(?:ja|en)\/app-handoff\//);
  for (const lang of ['ja', 'en']) assert.ok(page.includes('href="/' + lang + '/"'));
});

test('the public handout is the exact one-page sample; paid files and forms are absent', () => {
  const pdf = built(asset + '.pdf');
  assert.equal(createHash('sha256').update(pdf).digest('hex'),
    'e1d2773e6fb0ae230f143ea44b06a240b339a4e9599d92e8ed2e5a6927d82836');
  assert.equal(built(asset + '.png').readUInt32BE(16), 680);
  assert.ok(article.includes('href="/' + asset + '.pdf" download'));
  assert.equal((article.match(/<li\b/g) ?? []).length, 5);
  assert.doesNotMatch(article, /<form|<input|\.xlsx|\.zip|<script/);
});

test('only the two live books use the seller’s public Kmong links after disclosure', () => {
  const anchors = [...article.matchAll(/href="(https?:[^"]+)"/g)];
  assert.deepEqual(anchors.map(m => m[1]), [
    'https://kmong.com/self-marketing/839466/RuGZYSbYTr',
    'https://kmong.com/self-marketing/851136/QjlBUAvKSQ',
  ]);
  const notice = article.slice(0, anchors[0].index);
  assert.match(notice, /피플랩스가 크몽에서 판매하는[\s\S]*유료 자료[\s\S]*수수료/);
  const outbound = article.match(/<a\b[^>]*href="https?:[^>]*>/g) ?? [];
  assert.equal(outbound.length, 2);
  for (const link of outbound) assert.match(link, /\brel="sponsored"/);
  assert.doesNotMatch(article, /utm_|<iframe|<form|<script/);
  assert.match(article, /Mac과 Xcode/);
  assert.match(article, /편집용 SVG/);
});
