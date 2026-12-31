import {hello114Store,currentIOS,currentAndroid,expectedRelease,refreshReceipt,historyLatest,dec24Store,draw126,playReceipts,marketUpdates,sky100,haru100,haruStore,draw140,draw142Store,draw200Store,hanpok120Store,hanpok130Store,hanpok131Store,hanpok132Store,hanpok133Store,hanpok134Store,hanpok140Store,tide142Store,voyage154Store,voyage156Store,voyage157Store,voyage156IOSStore,focus132Store,tide142IOSStore,laterStore,newestIOS} from './helpers/release-sync-20261116.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { liveApps, latestUpdate } from '../src/data/apps.ts';

const receipt = JSON.parse(readFileSync(new URL('../docs/release/public-facts-20261016-focus.json', import.meta.url), 'utf8'));
const source = readFileSync(new URL('../src/data/apps.ts', import.meta.url), 'utf8');
const start = source.indexOf('const focus: AppMeta = ');
const end = source.indexOf('\nconst hello: AppMeta', start);
assert.ok(start >= 0 && end > start);
const focus = runInNewContext(source.slice(start, end).replace('const focus: AppMeta = ', 'const focus = ') + '\nfocus');
const current = JSON.parse(readFileSync(new URL('../docs/release/homepage-app-audit-20261102.json', import.meta.url), 'utf8')).apps.find(a => a.slug === 'pipi-focus');
const expected = currentIOS('pipi-focus');
const [iosDay, androidDate] = ['ios', 'android'].map(p => expectedRelease('pipi-focus', p).updated);
const latestDay = [iosDay, androidDate].sort().at(-1);

test('the public receipt identifies the same current Focus iOS release in KR, JP and US', () => {
  assert.deepEqual(Object.keys(receipt.lookup).sort(), ['jp', 'kr', 'us']);
  for (const [country, r] of Object.entries(receipt.lookup)) {
    assert.equal(new URL(r.source).hostname, 'itunes.apple.com');
    assert.equal(new URL(r.source).searchParams.get('country'), country);
    assert.equal(new URL(r.source).searchParams.get('id'), '6762258878');
    assert.equal(r.trackId, 6762258878);
    assert.equal(r.bundleId, 'com.pifl.pipi.focus');
    assert.equal(r.sellerName, 'PiFl Labs Co., Ltd.');
    assert.equal(r.version, '1.1.0');
    assert.equal(r.currentVersionReleaseDate, '2026-10-15T19:05:28Z');
  }
});

test('Focus displays the actually available iOS version, not the previous release', () => {
  assert.equal(focus.release.ios.version, expected.version);
});

test('the update day is the App Store release time in Korean time, as on the other app pages and in the archive', () => {
  // 1.3.2: 2026-12-29T19:15:33Z is December 30 in Korea. The receipt keeps the original UTC time.
  assert.equal(focus132Store.ios.KR.releaseTimestamp, '2026-12-29T19:15:33Z');
  assert.equal(focus132Store.ios.KR.dateKST, '2026-12-30');
  assert.equal(focus.release.ios.updated, iosDay);
  assert.notEqual(receipt.updatedUTC, receipt.observedKSTDay);
});

test('both platforms carry the latest public recheck while retaining the shared history', () => {
  for (const c of ['KR','JP','US']) assert.deepEqual([focus132Store.ios[c].version, focus132Store.android.publicListing.markets[c].version], [expected.version, expected.version]);
  // Every app in this receipt has one version per store across the three markets.
  for (const p of ['ios','android']) for (const [slug,a] of Object.entries(dec24Store[p])) assert.deepEqual([Object.keys(a.markets).length, new Set(Object.values(a.markets).map(m=>m.version)).size], [3, 1], `${slug} ${p}`);
  assert.equal(focus.release.ios.checkedAt, focus132Store.observedAt);
  assert.equal(focus.release.android.checkedAt, focus132Store.observedAt);
  assert.equal(focus.release.checkedAt, '2026-11-02');
});

test('Android parity comes from the public Play listing and production track, without changing the first launch or destinations', () => {
  assert.equal(focus.release.android.version, currentAndroid('pipi-focus').version);
  assert.deepEqual(current.playProduction.map(r => r.name), [current.android.en.version]);
  assert.equal(focus.release.since, undefined, 'review/submission date must not masquerade as first release');
  assert.equal(focus.stores.ios, 'https://apps.apple.com/app/pipi-focus-pirate-pomodoro/id6762258878');
  assert.equal(focus.stores.android, 'https://play.google.com/store/apps/details?id=com.pifl.pipi.focus');
});

for (const lang of ['ko', 'ja', 'en']) {
  const detail = new URL(`../dist/${lang}/apps/pipi-focus/index.html`, import.meta.url);
  const home = new URL(`../dist/${lang}/index.html`, import.meta.url);
  test(`${lang}: built landing, catalog and fleet use the verified shared version and date`, { skip: !existsSync(detail) || !existsSync(home) }, () => {
    const html = readFileSync(detail, 'utf8');
    const catalog = readFileSync(home, 'utf8');
    const release = html.match(/class="app-rel-line"[^>]*>(.*?)<\/p>/s)?.[1];
    assert.ok(release?.includes(`v${expected.version}`));
    assert.ok(release.includes(`datetime="${latestDay}"`));
    assert.doesNotMatch(release, /iOS v|Android v|v1\.2\.0|v1\.0\.16/);
    const schemas = value => [...value.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)].map(m => JSON.parse(m[1]));
    const app = schemas(html).find(s => s['@type'] === 'SoftwareApplication');
    const item = schemas(catalog).find(s => s['@type'] === 'ItemList').itemListElement.map(e => e.item).find(i => i.url.endsWith('/pipi-focus/'));
    for (const data of [app, item]) {
      assert.equal(data.dateModified, latestDay);
      assert.equal(data.softwareVersion, expected.version, 'both stores verified at the same version');
    }
    // 2026-11-19: release dates live on each home card (curated order), not in a separate newest-first list.
    const rows = [...catalog.matchAll(/<article\b[^>]*class="fleet-card"[^>]*>(.*?)<\/article>/gs)].map(m => m[1]);
    const focusRow = rows.find(row => row.includes(`href="/${lang}/apps/pipi-focus/"`));
    const observedDates = rows.flatMap(row=>[...row.matchAll(/datetime="([^"]+)"/g)].map(m=>m[1]));
    const kst = new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'});
    const iosDates = [...historyLatest.ios.map(row=>row.currentVersionReleaseDate),draw126.markets.KR.releaseTimestamp,sky100.markets.KR.releaseTimestamp,haru100.markets.KR.releaseTimestamp].map(ts=>kst.format(new Date(ts)));
    const currentMarketDates=Object.values(marketUpdates.apps).flatMap(app=>Object.values(app.markets).map(r=>r.dateKST));
    const latest = [hello114Store.android.date,...Object.values({...laterStore.ios,...newestIOS.ios,...dec24Store.ios}).map(r=>r.markets.KR.dateKST),...currentMarketDates,...iosDates,...Object.values(playReceipts).map(r=>r.date),haruStore.ios.KR.dateKST,haruStore.android.KR.listingUpdated,draw140.ios.KR.dateKST,draw140.android.date,draw142Store.android.date,draw200Store.android.date,voyage154Store.android.date,voyage156Store.android.date,voyage157Store.android.date,voyage154Store.ios.KR.dateKST,voyage156IOSStore.ios.KR.dateKST,focus132Store.ios.KR.dateKST,tide142IOSStore.ios.KR.dateKST,tide142Store.android.KR.date,...Object.values({...hanpok120Store.releases,...hanpok130Store.releases,...hanpok131Store.releases,...hanpok132Store.releases,...hanpok133Store.releases,...hanpok134Store.releases,...hanpok140Store.releases}).map(r=>r.markets.KR.listingUpdated)].sort().at(-1);
    assert.equal([...observedDates].sort().at(-1), latest, 'latest independently observed app update is shown on its card');
    // Another app may share the newest day, so Hanpok's own card is read too.
    const hanpokNow=hanpok140Store.releases['gathering-scroll-android-140-20261231'].markets.KR, hanpokRow=rows.find(row=>row.includes(`href="/${lang}/apps/gathering-scroll/"`));
    assert.equal(hanpokRow.match(/<span class="fleet-chip"[^>]*>([^<]*)<\/span>/)[1],`Android v${hanpokNow.version}`);
    assert.deepEqual(hanpokRow.match(/<time datetime="([^"]*)"[^>]*>([^<]*)<\/time>/).slice(1),[hanpokNow.listingUpdated,hanpokNow.listingUpdated]);
    assert.match(focusRow, /iOS v1\.3\.2.*datetime="2026-12-30".*Android v1\.3\.2.*datetime="2026-12-29"/s);
    const observation = catalog.match(/class="fleet-note"[^>]*>(.*?)<\/p>/s)?.[1];
    assert.ok(observation?.includes('datetime="2026-11-02"'));
  });
}

for (const lang of ['ko', 'ja', 'en']) {
  const detail = new URL(`../dist/${lang}/apps/pipi-focus/index.html`, import.meta.url);
  test(`${lang}: Focus omits an unverified launch date without changing other apps`, { skip: !existsSync(detail) }, () => {
    const html = readFileSync(detail, 'utf8');
    const release = html.match(/class="app-rel-line"[^>]*>(.*?)<\/p>/s)?.[1];
    assert.doesNotMatch(release, /app-rel-since-group|2026-05-15/, 'unverified first launch is omitted');
    const otherRoot = new URL(`../dist/${lang}/apps/`, import.meta.url);
    for (const entry of readdirSync(otherRoot, { withFileTypes: true })) {
      if (!entry.isDirectory() || ['pipi-focus','pipi-legion'].includes(entry.name)) continue;
      const file = new URL(`${entry.name}/index.html`, otherRoot);
      if (!existsSync(file)) continue;
      assert.doesNotMatch(readFileSync(file, 'utf8'), /app-rel-since-group/, `${entry.name} retains its existing release markup`);
    }
  });
}
