import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { apps } from '../src/data/apps.ts';
import { archiveReleaseCards } from '../src/data/archive-release-cards.mjs';

// Dialogos 1.1.5 (25) is public on the App Store (KR, JP, US, 2026-12-24T21:09:10Z = Dec 25 in Korea) and on Google
// Play (Play Console: available, published 2026-12-24 20:47 KST). Its App Store listing carries new screenshots.
const root = new URL('../', import.meta.url);
const bytes = p => readFileSync(new URL(p, root));
const json = p => JSON.parse(bytes(p).toString('utf8'));
const sha = b => createHash('sha256').update(b).digest('hex');
const receipt = json('docs/release/dialogos-115-listing-media-20261226.json');
const store = json('public/archive-dialogos-115-20261226.json');
const media = json('src/data/app-submission-media.json').dialogos;
const listing = ['/assets/apps/dialogos/submission/20261224-1.webp', '/assets/apps/dialogos/submission/20261224-2.webp', '/assets/apps/dialogos/submission/20261224-3.webp'];

test('the listing receipt is the public 1.1.5 version with the committed 20261211 set', () => {
  assert.equal(receipt.appStoreConnectRead, true);
  assert.match(receipt.pipiThusCommit, /^[0-9a-f]{40}$/);
  const lm = receipt.listingMedia;
  assert.deepEqual([lm.version, lm.build, lm.state, lm.language, lm.displayType], ['1.1.5', '25', 'READY_FOR_DISTRIBUTION', 'en-US', 'APP_IPHONE_67']);
  for (const C of ['KR', 'US', 'JP']) {
    assert.deepEqual(receipt.publicLookup.results[C], { trackId: 6780508628, version: '1.1.5', currentVersionReleaseDate: store.ios[C].releaseTimestamp }, C);
  }
  assert.deepEqual(lm.screenshots.map(s => s.sameFileAs), ['01_home', '02_chat_marcus', '03_symposium', '04_mentor_sheet'].map(n => `store_assets/screenshots/20261211/ios/en/${n}.png`));
  for (const s of lm.screenshots) assert.match(s.sourceFileChecksum, /^[0-9a-f]{32}$/);
  assert.deepEqual(lm.shotSources, lm.screenshots.slice(0, 3).map(s => `https://is1-ssl.mzstatic.com/image/thumb/${s.assetToken}/331x720bb.png`));
});

test('submission images are made from the files the 1.1.5 listing carries; the replaced ones are gone', () => {
  assert.equal(media.version, '1.1.5 (25)');
  assert.equal(media.pending, false);
  assert.equal(media.observedAt, receipt.observedAt);
  assert.equal(media.previewIndex, 0);
  assert.deepEqual(media.shots.map(s => s.src), listing);
  assert.deepEqual(media.shots.map(s => s.source), receipt.listingMedia.shotSources);
  assert.deepEqual(media.shots.map(s => s.label), [
    { ko: '대화할 철학자 선택', ja: '対話する哲学者を選ぶ', en: 'Choose a philosopher' },
    { ko: '원전과 함께 읽기', ja: '原典とともに読む', en: 'Read with original sources' },
    { ko: '향연, 한 철학자의 답을 다른 철학자가 이어받다', ja: '饗宴、一人が答え、もう一人が受けて語る', en: 'Symposium: one answers, the other takes it up' },
  ]);
  assert.deepEqual(Object.keys(receipt.derived), listing);
  const rule = json('docs/release/dialogos-111-listing-media-20261119.json').derived['/assets/apps/dialogos/submission/20261119-3.webp'];
  for (const [i, src] of listing.entries()) {
    const row = receipt.derived[src], b = bytes(`public${src}`);
    assert.equal(sha(b), row.sha256, src);
    assert.deepEqual([b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff], row.size, src);
    assert.deepEqual([row.size, row.method], [rule.size, rule.method], src);
    assert.equal(row.from, receipt.listingMedia.screenshots[i].sameFileAs, src);
  }
  for (const src of Object.keys(receipt.retired)) assert.equal(existsSync(new URL(`public${src}`, root)), false, src);
  for (const src of Object.keys(receipt.keptForArchive)) assert.equal(existsSync(new URL(`public${src}`, root)), true, src);
});

test('the app page and the archive share 1.1.5, each store with its own date', () => {
  const rel = apps.dialogos.release;
  assert.deepEqual([rel.ios.version, rel.ios.updated], ['1.1.5', store.ios.KR.dateKST]);
  assert.deepEqual([rel.android.version, rel.android.updated], ['1.1.5', store.android.date]);
  const card = archiveReleaseCards.find(c => c.id === 'dialogos-shared-1.1.5');
  assert.deepEqual(card.releases.map(r => [r.platform, r.publication.date, r.publication.basis]), [['ios', '2026-12-25', 'ios-released-kst'], ['android', '2026-12-24', 'play-console-published']]);
  assert.doesNotMatch(JSON.stringify([card.title, card.summary]), /Flutter|Gradle|안정성|安定性|stability/i);
});

for (const lang of ['ko', 'ja', 'en']) test(`${lang}: built landing shows 1.1.5 and its listing images, without the older-screens note`, () => {
  const landing = bytes(`dist/${lang}/apps/dialogos/index.html`).toString('utf8');
  assert.ok(landing.includes('iOS 1.1.5 (25)'), `${lang}: listing version`);
  assert.match(landing, /<span class="app-rel-ver"[^>]*>v1\.1\.5<\/span>/);
  assert.doesNotMatch(landing, /v1\.1\.4|iOS 1\.1\.4/);
  for (const src of listing) assert.ok(landing.includes(src), `${lang}: ${src}`);
  assert.match(landing, /<meta property="og:image" content="[^"]*\/assets\/apps\/dialogos\/submission\/20261224-1\.webp"/);
  for (const s of media.shots) assert.ok(landing.includes(s.label[lang]), `${lang}: ${s.label.en}`);
  assert.ok(!landing.includes({ ko: '1.1.1 화면이 그대로 있어', ja: '1.1.1の画面が残っており', en: 'still shows the 1.1.1 screens' }[lang]), `${lang}: no older-screens note`);
  assert.ok(!landing.includes({ ko: '심사 중인 화면은', ja: '審査中の画面は', en: 'Screens under review' }[lang]), `${lang}: no review notice`);
  const archive = bytes(`dist/${lang}/archive/index.html`).toString('utf8');
  assert.match(archive, /data-event-id="dialogos-shared-1.1.5"/);
});
