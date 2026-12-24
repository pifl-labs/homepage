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
const langs = ['ko','ja','en'];
const limits = {ko:[/5건까지/,/가까운 3건/], ja:[/5件まで/,/近い日付から3件/], en:[/up to 5 /,/next 3,/]};
// The high-tide caution was merged after build 19.
const notInThisBuild = /잠길|만조|満潮|high tide|submerge/i;
const saveVisit = {ko:/갈 날[을도][^.]*저장/, ja:/行く日[をも][^。]*保存/, en:/\bsave\b/i};

test('Tidewalk 1.4.0 is Android only until the Korean App Store serves it', () => {
  assert.deepEqual(app.release.android, {version:'1.4.0', updated:'2026-12-24', checkedAt:'2026-12-24'});
  assert.equal(app.release.ios.version, '1.3.1');
  assert.equal(displayVersion(app), '', 'different store versions are not collapsed into one');
  assert.equal(play.packageId, new URL(app.stores.android).searchParams.get('id'));
  assert.deepEqual(play.playConsole, {track:'production', status:'Available on Google Play', publishedKST:'2026-12-24 20:51', versionCodes:['19']});
  const cards = archiveReleaseCards.filter(c => c.app === app.slug && c.version === '1.4.0');
  assert.deepEqual(cards.map(c => [c.sortDate, c.releases.map(r => r.platform)]), [['2026-12-24', ['android']]]);
});

test('Tidewalk 1.4.0 card states the published limits and only what that build contains', () => {
  const mine = e => e.app === app.slug && e.version === '1.4.0';
  const [event] = publicArchiveEvents.filter(mine);
  assert.deepEqual(JSON.parse(read('public/archive-evidence.json')).events.filter(mine), [event]);
  const notes = {ko:play.releaseNotes, ...play.translatedNotes};
  for (const lang of langs) {
    // Saved visits stop at 5 and Home shows 3, as published in each language.
    for (const limit of ['5','3']) assert.ok(notes[lang].includes(limit) && event.summary[lang].includes(limit), lang+' '+limit);
    assert.doesNotMatch(event.title[lang]+event.summary[lang], notInThisBuild);
  }
});

test('Introductions and home cards offer saved visits on Android only', () => {
  for (const lang of langs) {
    for (const limit of limits[lang]) assert.match(app.content[lang].ctaSub, limit);
    for (const copy of [app.content[lang].ctaSub, catalogCopy[app.slug][lang]]) {
      const sentence = copy.split(/(?<=[.。])\s*/).find(s => saveVisit[lang].test(s));
      assert.ok(sentence, lang+': saved visits are described');
      assert.doesNotMatch(copy, notInThisBuild);
      assert.match(sentence, /Android/);
      assert.doesNotMatch(sentence, /iOS|iPhone/);
    }
    const page = read('dist/'+lang+'/apps/pipi-tide/index.html');
    assert.match(page, /iOS v1\.3\.1 · Android v1\.4\.0/);
    assert.ok(page.includes(app.content[lang].ctaSub));
    assert.ok(read('dist/'+lang+'/index.html').includes(catalogCopy[app.slug][lang]));
  }
});
