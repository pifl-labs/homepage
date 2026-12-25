import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {apps,displayVersion} from '../src/data/apps.ts';
import {catalogCopy} from '../src/data/app-catalog.ts';
import {publicArchiveEvents} from '../src/data/archive-public.mjs';
import {archiveReleaseCards} from '../src/data/archive-release-cards.mjs';

const read = path => readFileSync(new URL('../'+path, import.meta.url), 'utf8');
const app = apps['pipi-tide'];
const proof = JSON.parse(read('public/archive-tide-android-140-20261224.json'));
const play = proof.android.KR;
const apple = JSON.parse(read('public/archive-tide-ios-140-20261225.json')).ios.KR;
const langs = ['ko','ja','en'];
const limits = {ko:[/5건까지/,/가까운 3건/], ja:[/5件まで/,/近い日付から3件/], en:[/up to 5 /,/next 3,/]};
// The high-tide caution was merged after build 19.
const notInThisBuild = /잠길|만조|満潮|high tide|submerge/i;
const saveVisit = {ko:/갈 날[을도][^.]*저장/, ja:/行く日[をも][^。]*保存/, en:/\bsave\b/i};

test('Tidewalk 1.4.0: both Korean stores, separate dates, one card for identical notes', () => {
  assert.deepEqual(app.release.android, {version:'1.4.0', updated:'2026-12-24', checkedAt:'2026-12-24'});
  assert.deepEqual(app.release.ios, {version:'1.4.0', updated:'2026-12-25', checkedAt:'2026-12-25'});
  assert.equal(displayVersion(app), '1.4.0');
  assert.equal(play.packageId, new URL(app.stores.android).searchParams.get('id'));
  assert.deepEqual(play.playConsole, {track:'production', status:'Available on Google Play', publishedKST:'2026-12-24 20:51', versionCodes:['19']});
  assert.equal(apple.storeUrl, app.stores.ios);
  assert.equal(apple.bundleId, play.packageId);
  assert.equal(new Date(Date.parse(apple.releaseTimestamp)+9*3600000).toISOString().slice(0,10), '2026-12-25');
  assert.equal(apple.releaseNotes, play.releaseNotes, 'the two records share a card because the notes are identical');
  const cards = archiveReleaseCards.filter(c => c.app === app.slug && c.version === '1.4.0');
  assert.deepEqual(cards.map(c => [c.id, c.releases.map(r => [r.platform, r.publication.date])]),
    [['pipi-tide-shared-1.4.0', [['ios','2026-12-25'],['android','2026-12-24']]]]);
});

test('Tidewalk 1.4.0 card states the published limits and only what that build contains', () => {
  const mine = e => e.app === app.slug && e.version === '1.4.0';
  const events = publicArchiveEvents.filter(mine), [event] = events;
  assert.equal(events.length, 2);
  assert.deepEqual(JSON.parse(read('public/archive-evidence.json')).events.filter(mine), events);
  assert.deepEqual([events[1].title, events[1].summary], [event.title, event.summary]);
  const notes = {ko:play.releaseNotes, ...play.translatedNotes};
  for (const lang of langs) {
    // Saved visits stop at 5 and Home shows 3, as published in each language.
    for (const limit of ['5','3']) assert.ok(notes[lang].includes(limit) && event.summary[lang].includes(limit), lang+' '+limit);
    assert.doesNotMatch(event.title[lang]+event.summary[lang], notInThisBuild);
  }
});

test('Introductions and home cards offer saved visits on both platforms', () => {
  for (const lang of langs) {
    for (const limit of limits[lang]) assert.match(app.content[lang].ctaSub, limit);
    for (const copy of [app.content[lang].ctaSub, catalogCopy[app.slug][lang]]) {
      const sentence = copy.split(/(?<=[.。])\s*/).find(s => saveVisit[lang].test(s));
      assert.ok(sentence, lang+': saved visits are described');
      assert.doesNotMatch(copy, notInThisBuild);
      assert.doesNotMatch(sentence, /Android|iOS|iPhone/, 'not limited to one platform');
    }
    const page = read('dist/'+lang+'/apps/pipi-tide/index.html');
    assert.match(page.match(/class="app-rel-ver"[^>]*>([^<]*)</)[1], /^v1\.4\.0$/);
    assert.match(page, /"softwareVersion":"1\.4\.0"/);
    assert.doesNotMatch(page, /v1\.3\.1/);
    assert.ok(page.includes(app.content[lang].ctaSub));
    assert.ok(read('dist/'+lang+'/index.html').includes(catalogCopy[app.slug][lang]));
  }
});
