import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const built = path => readFileSync(new URL('../dist/' + path, import.meta.url));
const page = path => built(path + '/index.html').toString().split('</head>')[0];

function meta(head, key) {
  const attr = key.startsWith('og:') ? 'property' : 'name';
  const entries = [...head.matchAll(new RegExp('<meta ' + attr + '="' + key + '" content="([^"]+)"', 'g'))];
  assert.equal(entries.length, 1, key);
  return entries[0][1];
}

for (const [route, stem, label] of [
  ['app-handoff', 'app-handoff', '앱 외주 검수표'],
  ['ios-test-example', 'ios-test', 'XCTest'],
  ['app-screenshot-copy', 'screenshot-copy', '스크린샷 첫 문장'],
]) {
  test(route + ' shares its own versioned, accessible Korean cover', () => {
    const head = page('ko/' + route);
    const url = meta(head, 'og:image');
    const alt = meta(head, 'og:image:alt');
    assert.equal(meta(head, 'og:url'), 'https://pifl-labs.com/ko/' + route + '/');
    assert.equal(meta(head, 'twitter:card'), 'summary_large_image');
    assert.equal(meta(head, 'twitter:image'), url);
    assert.equal(meta(head, 'twitter:image:alt'), alt);
    assert.ok(alt.includes(label) && alt.includes('무료'));
    const path = new URL(url).pathname.slice(1);
    assert.match(path, /^assets\/share\/[a-z-]+-ko-[a-f0-9]{10}\.png$/);
    const image = built(path);
    const hash = createHash('sha256').update(image).digest('hex').slice(0, 10);
    assert.equal(url, 'https://pifl-labs.com/assets/share/' + stem + '-ko-' + hash + '.png');
    assert.equal(image.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    assert.equal(image.readUInt32BE(16), 1200);
    assert.equal(image.readUInt32BE(20), 630);
    assert.equal(meta(head, 'og:image:width'), '1200');
    assert.equal(meta(head, 'og:image:height'), '630');
  });
}

test('home pages and app screenshots keep their distinct card formats', () => {
  for (const lang of ['ko', 'ja', 'en']) {
    const home = page(lang);
    assert.equal(meta(home, 'og:image'), 'https://pifl-labs.com/pifl-ship-og.jpg');
    assert.equal(meta(home, 'twitter:card'), 'summary_large_image');
    const app = page(lang + '/apps/pipi-draw');
    assert.ok(meta(app, 'og:image').includes('/assets/apps/pipi-draw/'));
    assert.equal(meta(app, 'twitter:card'), 'summary');
    assert.doesNotMatch(app, /property="og:image:(?:width|height)"/);
  }
});
