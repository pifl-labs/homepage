import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {apps,displayVersion} from '../src/data/apps.ts';
import {catalogCopy} from '../src/data/app-catalog.ts';
import {publicArchiveEvents} from '../src/data/archive-public.mjs';
import {archiveReleaseCards} from '../src/data/archive-release-cards.mjs';

const read = path => readFileSync(new URL('../'+path, import.meta.url), 'utf8');
const app = apps['pipi-tide'];
const play = JSON.parse(read('public/archive-tide-android-141-20261225.json')).android.KR;
const apple = JSON.parse(read('public/archive-tide-ios-141-20261226.json')).ios.KR;
const langs = ['ko','ja','en'];
// The caution can miss a flood: whoever describes it must also say so and point to official guidance.
const caution = {ko:/조금 못 미치는 날/, ja:/わずかに届かない日/, en:/stops just short of flooding/};
const canMiss = {ko:/표시가 없는 날(?:에|이나 장소에서)도 잠길 수 있으니/, ja:/表示がない日(?:や場所)?でも水没することがあります/, en:/Roads without a caution can flood too|A road can flood without a caution/};
// The app shows no caution for sea roads whose times it does not calculate, so the introduction covers places as well as days.
const canMissPlace = {ko:/날이나 장소에서도/, ja:/日や場所でも/, en:/Roads without a caution can flood too/};
const officialFirst = {ko:/공식 통제와 현장 안내를 먼저/, ja:/公式の規制と現地の案内を優先/, en:/official closures and local guidance first/};
// Neither a promise of safety nor a push notification: the caution is only shown on the sea road screens.
const promise = /안전|안심|보장|반드시|항상|언제나|빠짐없이|모두|막아|예방|방지|푸시|알림|安全|安心|必ず|常に|すべて|防[ぎぐげ止]|プッシュ|通知|guarantee|\bsafe(?:ly|ty)?\b|\bnever\b|\balways\b|prevent|protect|\bpush\b|notif|\balerts?\b/i;
const saveVisit = {ko:/갈 날[을도][^.]*저장/, ja:/行く日[をも][^。]*保存/, en:/\bsave\b/i};

test('Tidewalk 1.4.1: both Korean stores, separate dates, one card for identical notes', () => {
  assert.deepEqual(app.release.android, {version:'1.4.1', updated:'2026-12-25', checkedAt:'2026-12-25'});
  assert.deepEqual(app.release.ios, {version:'1.4.1', updated:'2026-12-26', checkedAt:'2026-12-26'});
  assert.equal(displayVersion(app), '1.4.1');
  assert.equal(play.packageId, new URL(app.stores.android).searchParams.get('id'));
  assert.deepEqual(play.playConsole, {track:'production', status:'Available on Google Play', publishedKST:'2026-12-25 09:26', versionCodes:['20']});
  assert.equal(apple.storeUrl, app.stores.ios);
  assert.equal(apple.bundleId, play.packageId);
  assert.equal(new Date(Date.parse(apple.releaseTimestamp)+9*3600000).toISOString().slice(0,10), '2026-12-26');
  assert.equal(apple.releaseNotes, play.releaseNotes, 'the two records share a card because the notes are identical');
  const cards = archiveReleaseCards.filter(c => c.app === app.slug && c.version === '1.4.1');
  assert.deepEqual(cards.map(c => [c.id, c.releases.map(r => [r.platform, r.publication.date])]),
    [['pipi-tide-shared-1.4.1', [['ios','2026-12-26'],['android','2026-12-25']]]]);
});

test('Tidewalk 1.4.1 card says when the caution shows, that it can miss, and what comes first', () => {
  const mine = e => e.app === app.slug && e.version === '1.4.1';
  const events = publicArchiveEvents.filter(mine);
  assert.equal(events.length, 2);
  assert.deepEqual(JSON.parse(read('public/archive-evidence.json')).events.filter(mine), events);
  for (const event of events) for (const lang of langs) {
    for (const part of [caution, canMiss, officialFirst]) assert.match(event.summary[lang], part[lang]);
    assert.doesNotMatch(event.title[lang]+event.summary[lang], promise);
    assert.doesNotMatch(event.title[lang]+event.summary[lang], /Android|iOS|iPhone/, 'one card describes both platforms');
  }
});

test('Introductions: saved visits and the caution with its limits, on both platforms', () => {
  const limits = {ko:[/5건까지/,/가까운 3건/], ja:[/5件まで/,/近い日付から3件/], en:[/up to 5 /,/next 3,/]};
  for (const lang of langs) {
    const {features, ctaSub, lede, metaDesc} = app.content[lang];
    assert.equal(features.length, 2);
    const [visits, tide] = features;
    for (const limit of limits[lang]) assert.match(visits.desc, limit);
    assert.doesNotMatch(visits.title+visits.desc, /Android|iOS|iPhone/, 'not limited to one platform');
    assert.doesNotMatch(tide.title+tide.desc, /Android|iOS|iPhone/, 'not limited to one platform');
    for (const part of [caution, canMiss, canMissPlace, officialFirst]) assert.match(tide.desc, part[lang]);
    assert.doesNotMatch(tide.title+tide.desc, promise);
    // Nowhere else, so the caution never appears without its limits.
    const home = catalogCopy[app.slug][lang];
    assert.doesNotMatch(ctaSub+lede+metaDesc+home, /만조|잠길|満潮|水没|high.tide|flood/i);
    const saved = home.split(/(?<=[.。])\s*/).find(s => saveVisit[lang].test(s));
    assert.ok(saved, lang+': the home card describes saved visits');
    assert.doesNotMatch(saved, /Android|iOS|iPhone/);
    const page = read('dist/'+lang+'/apps/pipi-tide/index.html');
    assert.match(page.match(/class="app-rel-ver"[^>]*>([^<]*)</)[1], /^v1\.4\.1$/);
    assert.match(page, /"softwareVersion":"1\.4\.1"/);
    assert.doesNotMatch(page, /v1\.4\.0/);
    for (const text of [ctaSub, ...features.flatMap(f => [f.title, f.desc])]) assert.ok(page.includes(text), text);
    assert.ok(read('dist/'+lang+'/index.html').includes(home));
  }
});
