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
const langs = ['ko','ja','en'];
const day = '2026-12-25';
// The caution can miss a flood: whoever describes it must also say so and point to official guidance.
const caution = {ko:/조금 못 미치는 날/, ja:/わずかに届かない日/, en:/stops just short of flooding/};
const canMiss = {ko:/표시가 없는 날(?:에|이나 장소에서)도 잠길 수 있으니/, ja:/表示がない日(?:や場所)?でも水没することがあります/, en:/Roads without a caution can flood too|A road can flood without a caution/};
// The app shows no caution for sea roads whose times it does not calculate, so the introduction covers places as well as days.
const canMissPlace = {ko:/날이나 장소에서도/, ja:/日や場所でも/, en:/Roads without a caution can flood too/};
const officialFirst = {ko:/공식 통제와 현장 안내를 먼저/, ja:/公式の規制と現地の案内を優先/, en:/official closures and local guidance first/};
// Neither a promise of safety nor a push notification: the caution is only shown on the sea road screens.
const promise = /안전|안심|보장|반드시|막아|예방|방지|푸시|알림|安全|安心|必ず|防[ぎぐげ止]|プッシュ|通知|guarantee|\bsafe(?:ly|ty)?\b|\bnever\b|\balways\b|prevent|protect|\bpush\b|notif|\balerts?\b/i;
const saveVisit = {ko:/갈 날[을도][^.]*저장/, ja:/行く日[をも][^。]*保存/, en:/\bsave\b/i};

test('Tidewalk 1.4.1 is Android only until the Korean App Store serves it', () => {
  assert.deepEqual(app.release.android, {version:'1.4.1', updated:day, checkedAt:day});
  assert.deepEqual(app.release.ios, {version:'1.4.0', updated:day, checkedAt:day});
  assert.equal(displayVersion(app), '', 'different store versions are not collapsed into one');
  assert.equal(play.packageId, new URL(app.stores.android).searchParams.get('id'));
  assert.deepEqual(play.playConsole, {track:'production', status:'Available on Google Play', publishedKST:day+' 09:26', versionCodes:['20']});
  const cards = archiveReleaseCards.filter(c => c.app === app.slug && c.version === '1.4.1');
  assert.deepEqual(cards.map(c => [c.sortDate, c.releases.map(r => r.platform)]), [[day, ['android']]]);
});

test('Tidewalk 1.4.1 card says when the caution shows, that it can miss, and what comes first', () => {
  const mine = e => e.app === app.slug && e.version === '1.4.1';
  const [event] = publicArchiveEvents.filter(mine);
  assert.deepEqual(JSON.parse(read('public/archive-evidence.json')).events.filter(mine), [event]);
  for (const lang of langs) {
    for (const part of [caution, canMiss, officialFirst]) assert.match(event.summary[lang], part[lang]);
    assert.doesNotMatch(event.title[lang]+event.summary[lang], promise);
  }
});

test('Introductions: saved visits for both platforms, the caution for Android with its limits', () => {
  const limits = {ko:[/5건까지/,/가까운 3건/], ja:[/5件まで/,/近い日付から3件/], en:[/up to 5 /,/next 3,/]};
  for (const lang of langs) {
    const {features, ctaSub, lede, metaDesc} = app.content[lang];
    assert.equal(features.length, 2);
    const [visits, tide] = features;
    for (const limit of limits[lang]) assert.match(visits.desc, limit);
    assert.doesNotMatch(visits.title+visits.desc, /Android|iOS|iPhone/, 'not limited to one platform');
    assert.match(tide.title, /Android/);
    assert.match(tide.desc, /Android/);
    assert.doesNotMatch(tide.title+tide.desc, /iOS|iPhone/);
    for (const part of [caution, canMiss, canMissPlace, officialFirst]) assert.match(tide.desc, part[lang]);
    assert.doesNotMatch(tide.title+tide.desc, promise);
    // Nowhere else, so the caution never appears without its limits.
    const home = catalogCopy[app.slug][lang];
    assert.doesNotMatch(ctaSub+lede+metaDesc+home, /만조|잠길|満潮|水没|high.tide|flood/i);
    const saved = home.split(/(?<=[.。])\s*/).find(s => saveVisit[lang].test(s));
    assert.ok(saved, lang+': the home card describes saved visits');
    assert.doesNotMatch(saved, /Android|iOS|iPhone/);
    const page = read('dist/'+lang+'/apps/pipi-tide/index.html');
    assert.match(page, /iOS v1\.4\.0 · Android v1\.4\.1/);
    assert.doesNotMatch(page, /"softwareVersion"/);
    for (const text of [ctaSub, ...features.flatMap(f => [f.title, f.desc])]) assert.ok(page.includes(text), text);
    assert.ok(read('dist/'+lang+'/index.html').includes(home));
  }
});
