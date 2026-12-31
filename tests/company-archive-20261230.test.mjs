import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {apps,appList,releaseRows} from '../src/data/apps.ts';
import {publicArchiveEvents,publicArchiveEvidence} from '../src/data/archive-public.mjs';
import {archiveReleaseCards,orderReleaseCards} from '../src/data/archive-release-cards.mjs';
import proof from '../public/archive-company-audit-20261230.json' with {type:'json'};
import audit31 from '../public/archive-company-audit-20261231.json' with {type:'json'};
// This audit is a Dec 30 snapshot. An app may move on only with its own newer public receipt.
const later = Object.fromEntries([['pipi-draw','archive-draw-android-200-20261231.json'],['pipi-word-voyage','archive-voyage-android-157-20270101.json']].map(([slug,file])=>[slug,{android:JSON.parse(readFileSync('public/'+file,'utf8')).android}]));
for(const row of Object.values(later).flatMap(x=>Object.values(x)))assert.ok(row.date>proof.observedAt&&row.playConsole.status==='completed',row.id);
// Read from the public listings alone, so the same version and day in every market stand in for the console's status.
const laterListed = {'gathering-scroll':JSON.parse(readFileSync('public/archive-hanpok-140-20261231.json','utf8')).releases['gathering-scroll-android-140-20261231']};
for(const [slug,row] of Object.entries(laterListed)){assert.deepEqual([row.app,row.platform,Object.keys(row.markets).sort()],[slug,'android',['JP','KR','US']]);assert.ok(Object.values(row.markets).every(m=>m.version===row.version&&m.listingUpdated>proof.observedAt),slug);}
const laterIOS = {haru:JSON.parse(readFileSync('public/archive-haru-releases-20261231.json','utf8')).releases['haru-ios-170-20261231'],'pipi-sky':JSON.parse(readFileSync('public/archive-sky-ios-130-20261231.json','utf8')).releases['pipi-sky-ios-130-20261231']};
const voyageIOS=JSON.parse(readFileSync('public/archive-voyage-ios-156-20270101.json','utf8')).ios;
laterIOS['pipi-word-voyage']={app:'pipi-word-voyage',version:voyageIOS.KR.version,date:voyageIOS.KR.dateKST,markets:voyageIOS};
for(const row of Object.values(laterIOS))assert.ok(row.date>proof.observedAt&&Object.values(row.markets).every(m=>m.version===row.version),row.app);
const slugFor = id => appList.find(a=>a.stores.android && new URL(a.stores.android).searchParams.get('id')===id)?.slug;
test('all 21 verified Google Play listings and all 14 KR Apple listings have matching current website versions and archive records',()=>{
 assert.equal(Object.keys(proof.playRoster).length,21);
 assert.equal(Object.keys(proof.iosRoster.KR).length,14);
 assert.equal(appList.length,22);
 for(const [id,row] of Object.entries(proof.playRoster)){
  const slug=slugFor(id); assert.ok(slug,id);
  assert.equal(apps[slug].release.android.version,audit31.latest[slug]?.android?.version??later[slug]?.android.version??laterListed[slug]?.version??row.version,slug);
  assert.ok(publicArchiveEvents.some(e=>e.app===slug&&e.platform==='android'&&e.version===row.version),slug);
 }
 for(const [id,row] of Object.entries(proof.iosRoster.KR)){
  const slug=slugFor(id);assert.ok(slug,id);const a=apps[slug];
  assert.equal(a.release.ios.version,audit31.latest[slug]?.ios?.version??laterIOS[slug]?.version??row.version,slug);
  assert.equal(a.stores.ios.match(/id(\d+)$/)[1],String(row.trackId));
  assert.ok(publicArchiveEvents.some(e=>e.app===slug&&e.platform==='ios'&&e.version===row.version),slug);
 }
});
test('22 missing platform records preserve evidence, actual dates and unique IDs; no review or TestFlight entries',()=>{
 assert.equal(Object.keys(proof.releases).length,22);
 for(const [id,row] of Object.entries(proof.releases)){
  const e=publicArchiveEvents.find(x=>x.id===id);assert.ok(e,id);
  assert.equal(e.version,row.version);assert.equal(e.publication.date,row.date);
  if(row.timestamp)assert.equal(new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(row.timestamp)),row.date);
  assert.ok(Object.values(e.title).every(x=>x.trim()));
  assert.ok(Object.values(e.summary).every(x=>x.trim()));
  assert.ok(Object.values(row.markets).every(x=>x.version===row.version));
  assert.equal(e.kind,'released');
 }
 assert.equal(new Set(publicArchiveEvents.map(e=>e.id)).size,publicArchiveEvents.length);
 // The audit left 420 records on 314 cards. Photo Outlines 2.0.0 added a record and a card; Haru iOS 1.7.0 added a record to its Android card. Hanpok 1.4.0, Hangul Voyage Android 1.5.6 and 1.5.7 each added a record and a card. Hangul Voyage iOS 1.5.6 added a record to its Android card.
 assert.equal(publicArchiveEvents.length,420+12);
 assert.equal(archiveReleaseCards.length,314+9);
 assert.deepEqual(JSON.parse(readFileSync('public/archive-evidence.json','utf8')),publicArchiveEvidence);
 assert.ok(!publicArchiveEvents.some(e=>e.app==='pipi-draw'&&e.version==='1.5.0'));
 assert.equal(publicArchiveEvents.filter(e=>e.app==='starbreak'&&e.version==='2.0.0').length,2);
});
test('historical releases and mismatched platforms are not combined or sort-dated as observations',()=>{
 const r=id=>publicArchiveEvents.find(e=>e.id===id);
 assert.equal(r('pipi-sudoku-android-104-20261224').publication.timestamp,'2026-12-24T21:47+09:00');
 assert.equal(r('haru-android-170-20261230').publication.timestamp,'2026-12-30T18:37+09:00');
 assert.equal(r('pipi-legion-android-161-20261230').publication.timestamp,'2026-12-30T18:10+09:00');
 assert.equal(r('pipi-habit-android-100-20261228').kind,'released');
 assert.equal(archiveReleaseCards.filter(c=>c.app==='pipi-tide'&&c.version==='1.4.3').length,2);
 for(const key of ['all','ios','android']){
  const ordered=orderReleaseCards(archiveReleaseCards,key);
  assert.ok(ordered.every((c,i)=>!i||ordered[i-1].sortDate>=c.sortDate));
 }
});
for(const lang of ['ko','ja','en'])test(lang+': new archive entries and official product pages exist',()=>{
 const archive=readFileSync('dist/'+lang+'/archive/index.html','utf8');
 assert.equal((archive.match(/data-app-toggle=/g)||[]).length,22);
 for(const slug of ['starbreak','pipi-habit']){
  assert.ok(archive.includes('data-app-toggle="'+slug+'"'));
  assert.ok(archive.includes('href="/'+lang+'/apps/'+slug+'/"'));
  const page=readFileSync('dist/'+lang+'/apps/'+slug+'/index.html','utf8');
  assert.ok(page.includes(apps[slug].stores.android));
 }
});
