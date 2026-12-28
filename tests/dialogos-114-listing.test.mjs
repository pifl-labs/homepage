import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { publicArchiveEvents } from '../src/data/archive-public.mjs';

// Dialogos 1.1.4 (24) is public on the App Store (KR, JP, US, 2026-12-11T14:36:16Z) and on Google Play
// (Play Console: available, published 2026-12-11 08:01 KST). App Store Connect was read on 2026-12-15: the
// 1.1.4 en-US iPhone 6.9" listing carried the four 1.1.1 (21) images unchanged. The current record (1.1.5 (25)) is
// checked in dialogos-115-public.test.mjs; this file keeps the 1.1.4 receipt and its archive dates.
const root = new URL('../', import.meta.url);
const json = p => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const receipt = json('docs/release/dialogos-114-listing-media-20261215.json');
const earlier = json('docs/release/dialogos-111-listing-media-20261119.json');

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

test('the archive keeps 1.1.4 on both platforms with its own dates', () => {
  const events = publicArchiveEvents.filter(e => e.app === 'dialogos' && e.version === '1.1.4');
  assert.deepEqual(events.map(e => [e.platform, e.date]).sort(), [['android', '2026-12-11'], ['ios', '2026-12-11']]);
});
