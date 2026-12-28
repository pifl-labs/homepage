import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

// Korean Bridge 1.2.2 (31) is public on both stores. The app page shows the App Store screenshots of its own
// language (ko, ja, en-US), made from the files committed in pipi-bridge at the release commit. App Store Connect
// was not read, so the receipt pins the committed files instead of asset URLs.
const root = new URL('../', import.meta.url);
const json = (p) => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const sha = (b) => createHash('sha256').update(b).digest('hex');
const receipt = json('docs/release/bridge-122-listing-media-20261221.json');
const media = json('src/data/app-submission-media.json')['pipi-bridge'];
const LANGS = { ko: 'ko', ja: 'ja', en: 'en-US' };
const SCREENS = ['01_onboarding', '02_home', '03_learn', '06_library'];

test('the record is the public 1.2.2 (31) set, pinned to the release commit', () => {
  assert.equal(receipt.appStoreConnectRead, false);
  assert.deepEqual([media.version, media.pending, media.observedAt], ['1.2.2 (31)', false, receipt.observedAt]);
  assert.deepEqual(media.shots.map((s) => s.source), receipt.listingMedia.shotSources);
  const pinned = `https://github.com/pifl-labs/pipi-bridge/blob/${receipt.appRepository.screenshotCommit}/`;
  assert.match(receipt.appRepository.screenshotCommit, /^[0-9a-f]{40}$/);
  assert.equal(media.shots.length, SCREENS.length);
  for (const [i, shot] of media.shots.entries()) for (const [lang, store] of Object.entries(LANGS)) {
    const path = `ios/fastlane/screenshots/${store}/iphone_${SCREENS[i]}.png`;
    assert.equal(shot.source[lang], pinned + path);
    assert.equal(receipt.derived[shot.src[lang]].from, path);
  }
  const stores = json(receipt.publicStoreCheck);
  for (const market of ['KR', 'JP', 'US']) assert.equal(stores.ios['pipi-bridge'].markets[market].version, '1.2.2', market);
  assert.equal(stores.android['pipi-bridge'].markets.KR.version, '1.2.2');
});

test('every WebP matches its receipt; the retired 1.0.2 files are gone and the archive keeps its own', () => {
  const used = media.shots.flatMap((s) => Object.values(s.src));
  assert.deepEqual([...used].sort(), Object.keys(receipt.derived).sort());
  assert.equal(new Set(Object.values(receipt.derived).map((d) => d.sha256)).size, 12);
  for (const [src, d] of Object.entries(receipt.derived)) {
    const b = readFileSync(new URL('public' + src, root));
    assert.deepEqual([b.length, sha(b)], [d.bytes, d.sha256], src);
    assert.equal(b.toString('latin1', 12, 16), 'VP8 ', src);
    assert.deepEqual([b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff], d.size, src);
  }
  for (const src of Object.keys(receipt.retired.files)) assert.ok(!existsSync(new URL('public' + src, root)), src);
  assert.ok(existsSync(new URL('public/assets/apps/pipi-bridge/submission/20261023-1.webp', root)));
});

for (const lang of Object.keys(LANGS)) test(`${lang}: the built page shows only its own language's screens and says so`, () => {
  const html = readFileSync(new URL(`dist/${lang}/apps/pipi-bridge/index.html`, root), 'utf8');
  const imgs = [...html.matchAll(/<img class="app-shot-img" src="([^"]+)" alt="([^"]+)"/g)];
  assert.deepEqual(imgs.map((m) => m[1]), media.shots.map((s) => s.src[lang]));
  for (const [i, m] of imgs.entries()) assert.ok(m[2].endsWith(media.shots[i].label[lang].replace(/&/g, '&#38;')) || m[2].endsWith(media.shots[i].label[lang]) || m[2].endsWith(media.shots[i].label[lang].replace(/&/g, '&amp;')), m[2]);
  assert.ok(html.includes(`<meta property="og:image" content="https://pifl-labs.com${media.shots[1].src[lang]}"`), 'og:image');
  assert.ok(html.includes({ ko: '한국어 등록정보에 제출한 공식 화면입니다.', ja: '日本語の登録情報に提出した公式画像です。', en: 'Official images submitted with the English listing.' }[lang]));
  assert.doesNotMatch(html, /submission\/20261023-|영어 등록정보에 첨부된|英語の登録情報に添付|attached to the English listing/);
});

test('apps with one shared listing set keep the English-listing note', () => {
  for (const [lang, note] of [['ko', '영어 등록정보에 첨부된 공식 화면입니다.'], ['ja', '英語の登録情報に添付された公式画像です。'], ['en', 'Official images attached to the English listing.']]) {
    for (const slug of ['pipi-focus', 'dialogos']) assert.ok(readFileSync(new URL(`dist/${lang}/apps/${slug}/index.html`, root), 'utf8').includes(note), `${lang}/${slug}`);
  }
});
