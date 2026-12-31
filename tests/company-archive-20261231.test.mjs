import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {apps,appList} from '../src/data/apps.ts';
import {publicArchiveEvents,publicArchiveEvidence} from '../src/data/archive-public.mjs';
import {archiveReleaseCards,orderReleaseCards} from '../src/data/archive-release-cards.mjs';
import proof from '../public/archive-company-audit-20261231.json' with {type:'json'};
// This audit is a Dec 31 snapshot. An app may move on only with its own newer public receipt.
const later={'pipi-word-voyage':JSON.parse(readFileSync('public/archive-voyage-android-157-20270101.json','utf8')).android};
for(const row of Object.values(later))assert.ok(row.date>proof.observedAt&&row.playConsole.status==='completed',row.id);
const laterIOS={'pipi-word-voyage':JSON.parse(readFileSync('public/archive-voyage-ios-156-20270101.json','utf8')).ios};
for(const row of Object.values(laterIOS))assert.ok(Object.values(row).every(m=>m.dateKST>proof.observedAt&&m.version===row.KR.version));
const byId=id=>publicArchiveEvents.find(e=>e.id===id);
const getApp=pkg=>appList.find(a=>a.stores.android&&new URL(a.stores.android).searchParams.get('id')===pkg);
test('Dec 31 complete KR public roster and Apple three-country latest versions match catalog and release evidence',()=>{
 assert.equal(Object.keys(proof.playRoster).length,22);
 assert.deepEqual(Object.fromEntries(Object.entries(proof.iosRoster).map(([m,rows])=>[m,Object.keys(rows).length])),{KR:14,JP:13,US:13});
 assert.equal(appList.length,22);
 for(const [pkg,r] of Object.entries(proof.playRoster)){
  const app=getApp(pkg);assert.ok(app,pkg);assert.equal(app.release.android.version,later[app.slug]?.version??r.version,pkg);
  assert.ok(publicArchiveEvents.some(e=>e.app===app.slug&&e.platform==='android'&&e.version===r.version),pkg);
 }
 for(const [market,rows] of Object.entries(proof.iosRoster))for(const [pkg,row] of Object.entries(rows)){
  const app=getApp(pkg);assert.ok(app,pkg);assert.equal(app.release.ios.version,laterIOS[app.slug]?.[market].version??row.version,market+' '+pkg);assert.equal(app.stores.ios.match(/id(\d+)$/)[1],String(row.trackId));
  assert.ok(publicArchiveEvents.some(e=>e.app===app.slug&&e.platform==='ios'&&e.version===row.version));
 }
 assert.ok(!apps.snapdrill.stores.ios);
 assert.deepEqual(proof.releases['snapdrill-android-100-20261231'].console.targetedMarkets,['KR','JP','US','TW','HK','SG']);
});
test('historical and current release receipts keep publication times, region and original build evidence',()=>{
 const expected={
 'starbreak-android-200-20261230':['2026-12-30T19:36+09:00','11'],
 'starbreak-ios-200-20261231':['2026-12-30T19:42:29Z',undefined],
 'starbreak-android-201-20261231':['2026-12-31T12:07+09:00','12'],
 'pipi-sky-ios-130-20261231':['2026-12-31T11:37:57Z',undefined],
 'pipi-dday-android-205-20261231':['2026-12-31T14:01+09:00','54'],
 'snapdrill-android-100-20261231':['2026-12-31T10:30+09:00','9'],
 'gathering-scroll-android-140-20261231':['2026-12-31T09:58+09:00','17'],
 };
 for(const [id,[timestamp,build]] of Object.entries(expected)){
  const row=proof.releases[id],e=byId(id);assert.ok(e,id);
  assert.equal(e.publication.timestamp,timestamp,id);assert.equal(e.build,build,id);
  assert.equal(e.publication.date,new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(timestamp)),id);
  assert.equal(e.version,row.version,id);assert.equal(e.kind,'released');assert.ok(Object.values(e.summary).every(x=>x.trim()));
  assert.equal(publicArchiveEvents.filter(x=>x.id===id).length,1);
 }
 assert.equal(byId('snapdrill-android-100-20261231').storeUpdated,'2026-12-26');
 assert.equal(byId('snapdrill-android-100-20261231').publication.date,'2026-12-31');
 assert.equal(proof.releases['starbreak-android-200-20261230'].console.status,'superseded');
 assert.ok(!publicArchiveEvents.some(e=>e.app==='starbreak'&&e.platform==='ios'&&e.version==='2.0.1'));
 assert.equal(archiveReleaseCards.filter(c=>c.app==='starbreak'&&c.version==='2.0.0').length,2);
 const sky=archiveReleaseCards.find(c=>c.id==='pipi-sky-shared-1.3.0');
 assert.deepEqual(sky.releases.map(x=>[x.platform,x.publication.date]),[['ios','2026-12-31'],['android','2026-12-28']]);
 // 430 records on 322 cards, plus Hangul Voyage Android 1.5.7 (a new card) and iOS 1.5.6 (on its Android card).
 assert.equal(publicArchiveEvents.length,430+2);assert.equal(archiveReleaseCards.length,322+1);
 assert.deepEqual(JSON.parse(readFileSync('public/archive-evidence.json','utf8')),publicArchiveEvidence);
 assert.equal(orderReleaseCards(archiveReleaseCards,'android').find(c=>c.app==='pipi-sky').sortDate,'2026-12-28');
});
for(const lang of ['ko','ja','en'])test(lang+': new app and current releases are present on built archive and home, with existing privacy page',()=>{
 const home=readFileSync('dist/'+lang+'/index.html','utf8'),archive=readFileSync('dist/'+lang+'/archive/index.html','utf8');
 assert.ok(home.includes('/'+lang+'/apps/snapdrill/'));assert.ok(archive.includes('data-app-toggle="snapdrill"'));
 for(const id of ['snapdrill-android-100-20261231','pipi-sky-shared-1.3.0','starbreak-ios-200-20261231','starbreak-android-200-20261230','starbreak-android-201-20261231','pipi-dday-android-205-20261231','gathering-scroll-android-140-20261231'])assert.ok(archive.includes('data-event-id="'+id+'"'),id);
 const snap=readFileSync('dist/'+lang+'/apps/snapdrill/index.html','utf8');
 assert.ok(snap.includes('com.pifl.pipi.drill'));assert.ok(!snap.includes('href="https://apps.apple.com/'));
 assert.ok(readFileSync('dist/'+lang+'/apps/snapdrill/privacy/index.html','utf8').includes('Snapdrill'));
});
