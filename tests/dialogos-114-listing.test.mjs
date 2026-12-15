import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { apps } from '../src/data/apps.ts';
import { publicArchiveEvents } from '../src/data/archive-public.mjs';

// Dialogos 1.1.4 (24) is public on the App Store (KR, JP, US, 2026-12-11T14:36:16Z) and on Google Play
// (Play Console: available, published 2026-12-11 08:01 KST). App Store Connect was read on 2026-12-15: the
// 1.1.4 en-US iPhone 6.9" listing carries the four 1.1.1 (21) images unchanged, so the submission WebPs stay and
// only the version, the review state and the asset URLs move to the 1.1.4 record.
const root = new URL('../', import.meta.url);
const json = p => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const receipt = json('docs/release/dialogos-114-listing-media-20261215.json');
const earlier = json('docs/release/dialogos-111-listing-media-20261119.json');
const media = json('src/data/app-submission-media.json').dialogos;

test('the receipt ties the public 1.1.4 listing to the 1.1.1 image files', () => {
  assert.equal(receipt.appStoreConnectRead, true);
  for (const market of ['KR', 'US', 'JP']) {
    assert.deepEqual(receipt.publicLookup.results[market], { trackId: 6780508628, version: '1.1.4', currentVersionReleaseDate: '2026-12-11T14:36:16Z' });
  }
  const lm = receipt.listingMedia;
  assert.deepEqual([lm.version, lm.build, lm.state, lm.language, lm.displayType], ['1.1.4', '24', 'READY_FOR_DISTRIBUTION', 'en-US', 'APP_IPHONE_67']);
  const md5 = Object.fromEntries(earlier.screenshots.en.map(r => [r.localSource, r.md5]));
  assert.equal(lm.screenshots.length, 4);
  for (const s of lm.screenshots) assert.equal(s.sourceFileChecksum, md5[s.sameFileAs], s.fileName);
  assert.deepEqual(lm.shotSources, lm.screenshots.slice(0, 3).map(s => `https://is1-ssl.mzstatic.com/image/thumb/${s.assetToken}/331x720bb.png`));
  assert.deepEqual(receipt.googlePlay.playConsoleProduction, { version: '1.1.4', versionCodes: ['24'], status: 'Available on Google Play', publishedKST: '2026-12-11 08:01' });
});

test('submission media is the public 1.1.4 listing with its App Store asset URLs', () => {
  assert.equal(media.version, '1.1.4 (24)');
  assert.equal(media.pending, false);
  assert.equal(media.observedAt, receipt.observedAt);
  assert.deepEqual(media.shots.map(s => s.source), receipt.listingMedia.shotSources);
  assert.deepEqual(media.shots.map(s => s.src), ['/assets/apps/dialogos/submission/20261116-1.webp', '/assets/apps/dialogos/submission/20261116-2.webp', '/assets/apps/dialogos/submission/20261119-3.webp']);
  // Each WebP was made from the very file the 1.1.4 listing carries (1.1.1 receipt: derived or kept from it).
  for (const [i, shot] of media.shots.entries()) {
    const made = earlier.derived[shot.src] ?? earlier.kept[shot.src];
    assert.ok(made, shot.src);
    assert.equal(made.from, receipt.listingMedia.screenshots[i].sameFileAs, shot.src);
  }
});

test('the app page lists 1.1.4 on both platforms, matching the archive', () => {
  const rel = apps.dialogos.release;
  assert.deepEqual([rel.ios.version, rel.ios.updated], ['1.1.4', '2026-12-11']);
  assert.deepEqual([rel.android.version, rel.android.updated], ['1.1.4', '2026-12-11']);
  const events = publicArchiveEvents.filter(e => e.app === 'dialogos' && e.version === '1.1.4');
  assert.deepEqual(events.map(e => [e.platform, e.date]).sort(), [['android', '2026-12-11'], ['ios', '2026-12-11']]);
});

for (const lang of ['ko', 'ja', 'en']) test(`${lang}: built landing shows the shared 1.1.4 version and no review notice`, () => {
  const landing = readFileSync(new URL(`dist/${lang}/apps/dialogos/index.html`, root), 'utf8');
  assert.ok(landing.includes('iOS 1.1.4 (24)'), `${lang}: listing version`);
  assert.ok(!landing.includes('iOS 1.1.1 (21)'), `${lang}: no 1.1.1 record`);
  assert.ok(!landing.includes({ ko: '심사 중인 화면은', ja: '審査中の画面は', en: 'Screens under review' }[lang]), `${lang}: no review notice`);
  // Both platforms on 1.1.4: one shared version label, no platform split.
  assert.match(landing, /<span class="app-rel-ver"[^>]*>v1\.1\.4<\/span>/);
  assert.ok(!landing.includes('Android v1.1.3'), `${lang}: no stale Android version`);
  // The listing still holds the 1.1.1 screens: say so, so they are not read as the 1.1.4 message box.
  assert.ok(landing.includes({ ko: '1.1.4에서 바뀐 입력창(▶ 계속 듣기)은 보이지 않습니다', ja: '1.1.4で変わった入力欄（▶ 続きを聞く）は表示されていません', en: 'the 1.1.4 message box (▶ Keep listening) is not shown' }[lang]), `${lang}: older-screens note`);
});
