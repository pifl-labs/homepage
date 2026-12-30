import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {archiveReleaseCards,buildReleaseCards,orderReleaseCards} from '../src/data/archive-release-cards.mjs';
import {publicArchiveEvents,publicationFor} from '../src/data/archive-public.mjs';
import {matchesRecord} from '../public/archive-filters.mjs';

const cards=(app,version)=>archiveReleaseCards.filter(c=>c.app===app&&c.version===version);
test('paired records have the same confirmed scope, preserve per-platform facts and count once',()=>{
 assert.equal(archiveReleaseCards.length,publicArchiveEvents.length-archiveReleaseCards.filter(c=>c.releases.length===2).length);
 assert.equal(archiveReleaseCards.filter(c=>c.releases.length===2).length,107);
 assert.deepEqual(archiveReleaseCards.flatMap(c=>c.releases.map(e=>e.id)).sort(),publicArchiveEvents.map(e=>e.id).sort());
 const [log]=cards('pipi-log','1.0.15');
 assert.deepEqual(log.releases.map(e=>[e.platform,e.publication.basis,e.publication.date]),[
  ['ios','ios-released-kst','2026-11-17'],['android','play-console-published','2026-11-16'],
 ]);
 assert.equal(log.releases[0].publication.timestamp,'2026-11-16T20:07:52Z');
 for(const platform of ['ios','android'])assert.equal(matchesRecord({app:log.app,platform:'ios android'},new Set([log.app]),{platform}),true);
 const [sudoku]=cards('pipi-sudoku','1.0.2');
 assert.deepEqual(sudoku.releases.map(r=>r.publication.date),['2026-11-01','2026-10-29']);
});

test('equal version alone or equal display summaries do not establish feature parity',()=>{
 for(const [app,v] of [['pipi-tide','1.2.0'],['pipi-dday','2.0.2'],['pipi-dday','2.0.1'],['pipi-hello','1.0.6'],['pipi-log','1.0.9'],['pipi-focus','1.1.0'],['pipi-dday','2.0.0'],['pipi-draw','1.0.12']]){
  const candidates=cards(app,v);assert.equal(candidates.length,2);
  assert.notEqual(candidates[0].summary.ko,candidates[1].summary.ko);
  const releases=candidates.flatMap(c=>c.releases).map(e=>({...e,title:{ko:'same'},summary:{ko:'same'}}));
  assert.equal(buildReleaseCards(releases).length,2);
 }
 assert.deepEqual(cards('pipi-dday','2.0.3')[0].releases.map(e=>e.platform),['ios','android']);
 assert.deepEqual(cards('pipi-hello','1.1.1')[0].releases.map(r=>r.publication.date),['2026-11-17','2026-11-19']);
 assert.equal(cards('pipi-hello','1.1.0')[0].releases.length,2);
 const hello=publicArchiveEvents.filter(e=>e.app==='pipi-hello'&&['1.1.0','1.1.1'].includes(e.version));
 assert.equal(buildReleaseCards(hello,[['pipi-hello-android-observed-20261117','pipi-hello-ios-observed-20261117']]).length,4);
});
test('query date never becomes a displayed release date',()=>{
 const e={platform:'android',kind:'observed',date:'2026-11-18',observedAt:'2026-11-18',source:'public-store',timeBasis:'observation-date',version:'1.0.0'};
 assert.equal(publicationFor(e),null);
 assert.equal(publicationFor({...e,storeUpdated:'2026-11-01'}).date,'2026-11-01');
 assert.equal(cards('pipi-words','1.1.0').flatMap(c=>c.releases).find(r=>r.platform==='android').publication.basis,'play-console-published');
 assert.equal(cards('pipi-draw','1.2.2')[0].releases.find(r=>r.platform==='android').publication.basis,'play-console-published');
 assert.equal(buildReleaseCards([e]).length,0);
});
for(const l of ['ko','ja','en'])test(`${l}: landing list only features verified apps; grouped date display is in the card`,()=>{
 const home=readFileSync(`dist/${l}/index.html`,'utf8');
 const archive=readFileSync(`dist/${l}/archive/index.html`,'utf8');
 assert.doesNotMatch(home,/app-card--soon/);
 assert.match(home,/iOS v2\.0\.4.*Android v2\.0\.4/s);
 const pairs=[...archive.matchAll(/data-event-id="pipi-log-shared-1\.0\.15"[^>]*>(.*?)<\/li>/gs)];
 assert.equal(pairs.length,1);
 assert.match(pairs[0][1],/data-release-platform="ios".*datetime="2026-11-17".*data-release-platform="android".*datetime="2026-11-16"/s);
 assert.ok(archive.indexOf('pipi-dday-shared-2.0.3')<archive.indexOf('pipi-log-shared-1.0.15'));
});

test('cards use the evidence date before app and numeric version, not the textual ID',()=>{
 const event=(app,version,date,id,platform='android')=>({
  id,app,version,platform,title:{},summary:{},publication:{date,basis:'play-updated'},
 });
 const input=[
  event('haru','1.9.0','2026-12-24','aaa'),
  event('another','9.0.0','2026-12-24','zzz'),
  event('haru','1.10.0','2026-12-24','ccc'),
  event('haru','1.0.0','2026-12-25','ddd'),
  event('haru','10.0.0','2026-12-23','eee'),
  event('haru','1.10.0','2026-12-24','fff','ios'),
 ];
 const expected=['ddd','zzz','ccc','fff','aaa','eee'];
 assert.deepEqual(buildReleaseCards(input,[]).map(c=>c.id),expected);
 assert.deepEqual(buildReleaseCards([...input].reverse(),[]).map(c=>c.id),expected);
});

test('Haru separates Apple release from first Play sightings and links version-specific notes',()=>{
 const records=archiveReleaseCards.filter(c=>c.app==='haru'&&c.sortDate==='2026-12-24');
 assert.deepEqual(records.map(c=>c.version),['1.5.0','1.4.7','1.4.6']);
 assert.deepEqual(records[0].releases.map(r=>[r.platform,r.publication.basis,r.publication.timestamp,r.build]),[
  ['ios','ios-released-kst','2026-12-24T11:16:48Z','67'],
  ['android','play-first-observed','2026-12-24T16:58+09:00','67'],
 ]);
 const [android147]=records[1].releases;
 assert.equal(android147.publication.timestamp,'2026-12-24T02:36+09:00');
 assert.equal(android147.storeUpdated,'2026-12-24');
 assert.match(android147.publication.referenceUrl,/\/pull\/211$/);
 assert.equal(android147.contentEvidence.kind,'version-release-document');
 assert.match(android147.contentEvidence.referenceUrl,/\/pull\/209$/);
});

for(const lang of ['ko','ja','en'])test(`${lang}: built timeline shows actual KST times and explicit date basis`,()=>{
 const html=readFileSync(`dist/${lang}/archive/index.html`,'utf8');
 const [shared]=[...html.matchAll(/data-event-id="haru-shared-1\.5\.0"[^>]*>(.*?)<\/li>/gs)];
 assert.ok(shared);
 assert.ok(shared.index<html.indexOf('data-event-id="haru-android-147-20261224"'));
 assert.match(shared[1],/data-date-basis="ios-released-kst".*?datetime="2026-12-24T11:16:48Z">20:16:48.*?data-date-basis="play-first-observed".*?datetime="2026-12-24T16:58\+09:00">16:58/s);
 assert.match(shared[1],/https:\/\/github\.com\/pifl-labs\/haru\/pull\/216/);
});


test('platform ordering uses that store’s own date, even across years',()=>{
 const model=(id,version,platform,date)=>({
  id,app:'haru',version,platform,title:{},summary:{},publication:{date,basis:'play-updated'},
 });
 const cards=buildReleaseCards([
  model('ios-pair','1.0.0','ios','2026-12-31'),
  model('android-pair','1.0.0','android','2027-01-02'),
  model('ios-next','1.1.0','ios','2027-01-01'),
 ],[['android-pair','ios-pair']]);
 assert.equal(cards[0].id,'haru-shared-1.0.0');
 assert.deepEqual(orderReleaseCards(cards,'ios').map(c=>[c.id,c.sortDate]),[
  ['ios-next','2027-01-01'],['haru-shared-1.0.0','2026-12-31'],
 ]);
 assert.deepEqual(orderReleaseCards(cards,'android').map(c=>[c.id,c.sortDate]),[
  ['haru-shared-1.0.0','2027-01-02'],
 ]);
});
