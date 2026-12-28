import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL('../dist/' + path, import.meta.url), 'utf8');
const source = path => readFileSync(new URL('../public/' + path, import.meta.url), 'utf8');
const handoff = read('ko/app-handoff/index.html');
const sitemap = read('sitemap-0.xml');
const lessons = [
  ['ios-test-example', '839466', 'booking-xctest-ko.txt', 'XCTest'],
  ['app-screenshot-copy', '851136', 'screenshot-copy-ko.txt', '스크린샷'],
];

for (const [slug, book, file, subject] of lessons) {
  const path = 'ko/' + slug + '/';
  const url = 'https://pifl-labs.com/' + path;
  const asset = 'assets/printables/' + file;
  const page = () => read(path + 'index.html');
  const article = () => page().match(/<article\b[^>]*>([\s\S]*?)<\/article>/)?.[1];

  test(slug + ': discoverable from the relevant handoff section, Korean only', () => {
    const related = handoff.split('class="book"').find(part => part.includes('marketing/' + book + '/'));
    assert.ok(related.includes('href="/' + path + '"'));
    assert.equal(handoff.split('href="/' + path + '"').length, 2);
    assert.ok(page().includes('rel="canonical" href="' + url + '"'));
    assert.ok(sitemap.includes('<loc>' + url + '</loc>'));
    assert.ok(article().includes(subject));
    assert.doesNotMatch(page(), /noindex/);
    for (const locale of ['en', 'ja']) {
      assert.ok(page().includes('href="/' + locale + '/"'));
      assert.ok(!page().includes('/' + locale + '/' + slug + '/'));
    }
  });

  test(slug + ': a full free exercise precedes a disclosed, matching book', () => {
    const inner = article();
    const external = [...inner.matchAll(/<a [^>]*href="(https?:[^"]+)"[^>]*>/g)];
    assert.equal(external.length, 1);
    const [link, href] = external[0];
    assert.ok(href.startsWith('https://kmong.com/self-marketing/' + book + '/'));
    assert.ok(handoff.includes('href="' + href + '"'));
    assert.match(link, /rel="sponsored"/);
    assert.equal((inner.match(/kmong\.com\//g) ?? []).length, 1);
    const prior = inner.slice(0, external[0].index);
    assert.ok(prior.includes('href="/' + asset + '" download'));
    assert.match(prior, /피플랩스가 크몽에서 판매하는[\s\S]*유료[\s\S]*판매 수수료/);
    assert.match(inner, /href="\/ko\/app-handoff\/"/);
    assert.doesNotMatch(inner, /<form|<input|<script|<iframe|utm_|\.zip|\.xlsx|심사 통과|매출 보장/);
    assert.ok(!read(asset).includes('http'));
    assert.equal(read(asset), source(asset));
  });
}

test('the iOS exercise includes the negative control needed to reject a single-record workaround', () => {
  const body = read('assets/printables/booking-xctest-ko.txt');
  assert.match(body, /^import XCTest/);
  assert.match(body, /guard !ids\.contains\(id\) else \{ return \}/);
  assert.match(body, /testSameRequest/);
  assert.match(body, /testDifferentRequests/);
  assert.match(body, /testEmptyList/);
  assert.doesNotMatch(body, /URLSession|FileManager|Process\(|UserDefaults|import UIKit/);
  assert.match(read('ko/ios-test-example/index.html'), /동시[\s\S]*서버/);
});

test('the screenshot lesson distinguishes an observed time from an untested promise', () => {
  const page = read('ko/app-screenshot-copy/index.html');
  assert.match(page, /가상[\s\S]*14:30/);
  assert.equal((page.match(/<summary\b/g) ?? []).length, 3);
  assert.match(page, /자동 알림/);
  const exercise = read('assets/printables/screenshot-copy-ko.txt');
  assert.ok(['장면', '근거', '첫 문장', '다음 장'].every(label => exercise.includes(label)));
});
