import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {apps} from '../src/data/apps.ts';
import {catalogCopy} from '../src/data/app-catalog.ts';
import {publicArchiveEvents} from '../src/data/archive-public.mjs';
import {archiveReleaseCards} from '../src/data/archive-release-cards.mjs';

const read = path => readFileSync(new URL('../'+path, import.meta.url), 'utf8');
const app = apps['pipi-tide'];
const day = '2026-12-17';
const receipt = '/archive-tide-131-20261217.json';
const current = row => row.app === app.slug && row.version === '1.3.1';
const platformNames = ['android', 'ios'];

test('Tidewalk 1.3.1: Korea listings and release dates come from independent records', () => {
  for (const os of platformNames) {
    assert.equal(app[os+'Storefront'], 'KR');
    // Android has moved on to 1.4.0 (tests/tide-public-140.test.mjs); the App Store still serves 1.3.1.
    if (os === 'ios') assert.deepEqual(app.release[os], {version:'1.3.1', updated:day, checkedAt:day});
  }
  const proof = JSON.parse(read('public'+receipt));
  assert.equal(proof.app, app.slug);
  assert.equal(proof.observedAt, day);
  const ios = proof.ios.KR, android = proof.android.KR;
  assert.equal(ios.appId, 6820126418);
  assert.equal(ios.storeUrl, app.stores.ios);
  assert.equal(ios.developerWebsite, 'https://pifl-labs.com/ko/apps/pipi-tide/');
  assert.equal(ios.bundleId, 'com.pifl.pipi.tide');
  assert.equal(android.packageId, ios.bundleId);
  assert.equal(new URL(app.stores.android).searchParams.get('id'), android.packageId);
  assert.equal(ios.releaseTimestamp, '2026-12-16T19:16:41Z');
  assert.equal(new Date(Date.parse(ios.releaseTimestamp)+9*3600000).toISOString().slice(0,10), day);
  assert.equal(ios.dateKST, day);
  assert.equal(android.playConsole.track, 'production');
  assert.equal(android.playConsole.status, 'Available on Google Play');
  assert.equal(android.playConsole.publishedKST, day+' 00:49');
  assert.deepEqual(android.playConsole.versionCodes, ['18']);
  assert.equal(android.dateBasis, 'play-console-published');
  assert.equal(android.date, day);
  assert.match(ios.releaseNotes, /자정이 지난 뒤/);
  assert.match(android.releaseNotes, /관측소를 바꾼 뒤/);
});

test('Tidewalk: separate widget fixes, old releases preserved, published evidence matches cards', () => {
  const events = publicArchiveEvents.filter(current);
  assert.deepEqual(events.map(e => e.platform).sort(), platformNames);
  const exported = JSON.parse(read('public/archive-evidence.json'));
  assert.deepEqual(exported.events.filter(current), events);
  const cards = archiveReleaseCards.filter(current);
  assert.equal(cards.length, 2);
  for (const {releases,sortDate,title,summary} of cards) {
    assert.equal(releases.length, 1);
    const [e] = releases;
    const ios = e.platform === 'ios';
    assert.deepEqual(e.contentEvidence, {id:e.id,kind:'store-release-notes',checkedAt:day,url:receipt});
    assert.equal(e.publication.basis, ios ? 'ios-released-kst' : 'play-console-published');
    assert.equal(e.region, 'KR');
    assert.equal(sortDate, day);
    if (!ios) assert.equal(e.build, '18');
    for (const [lang,midnight,station] of [['ko',/자정/,/관측소/],['ja',/日付|午前0時/,/観測所/],['en',/midnight/i,/station/i]]) {
      const copy = title[lang] + ' ' + summary[lang];
      assert.match(copy, ios ? midnight : station);
      assert.doesNotMatch(copy, ios ? station : midnight);
    }
  }
  assert.deepEqual(publicArchiveEvents.filter(e => e.app === app.slug && e.version === '1.3.0')
    .map(e => [e.platform,e.date]), [['ios','2026-12-10'],['android','2026-12-09']]);
});

test('All three introductions: countdown limits, KR storefront, field guidance and original screenshot credit', () => {
  for (const [lang,kr,site] of [['ko',/한국/,/현장/],['ja',/韓国/,/現地/],['en',/Korea/,/local/i]]) {
    const c = app.content[lang];
    assert.match(c.lede, /iOS 16\.2/);
    assert.match(c.lede, /Android/);
    assert.match(c.downloadNote, site);
    assert.match(catalogCopy[app.slug][lang], kr);
    assert.match(c.ctaSub, kr);
    assert.notEqual(c.lede, c.ctaSub);
    assert.ok(c.metaDesc.length <= 155);
    const page = read('dist/'+lang+'/apps/pipi-tide/index.html');
    assert.ok(page.includes('app-cta-sub,.store-badge-sm,.app-media-note'));
    assert.ok(!read('dist/'+lang+'/apps/pipi-focus/index.html').includes('app-cta-sub,.store-badge-sm,.app-media-note'));
    assert.match(page, /v1\.3\.1/);
    assert.match(page, /iOS 1\.2\.0 \(16\)/);
    assert.doesNotMatch(page, /Android 앱의 기능 안내|Android版の機能案内|This describes the Android app/);
  }
});
