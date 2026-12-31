import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {apps,liveApps,displayVersion,releaseVersionLabel,releaseRows,latestUpdate} from '../src/data/apps.ts';
import supplemental from '../public/archive-additional-releases-20261202.json' with {type:'json'};
import marketUpdates from '../public/archive-ios-market-updates-20261202.json' with {type:'json'};
import {archiveReleaseCards} from '../src/data/archive-release-cards.mjs';
import {previousPublicArchiveEvents, publicArchiveApps, publicArchiveEvents, publicArchiveEvidence, releaseDate} from '../src/data/archive-public.mjs';
import storeReceipt from '../docs/release/homepage-store-recheck-20261118.json' with {type:'json'};
import latest from '../docs/release/homepage-current-store-20261119.json' with {type:'json'};
import history from '../public/archive-history-sources-20261119.json' with {type:'json'};

const read = path => readFileSync(path,'utf8');
const current=JSON.parse(read('public/archive-store-check-20261209.json'));
const vague = /미확인|미정|파악.{0,12}(안|않|못)|확인 중|未確認|未定|不明|unverified|undetermined|unknown|\bTBD\b/i;
const all = archiveReleaseCards.flatMap(card=>card.releases);
const versions=(app, platform, version)=>all.filter(r=>r.app===app&&r.platform===platform&&r.version===version);

test('every previous and newly verified public store version has a record for that platform',()=>{
 for (const receipt of [...storeReceipt.android,...latest.android]){
  const app=liveApps.find(a=>a.stores.android&&new URL(a.stores.android).searchParams.get('id')===receipt.package);
  assert.ok(app,receipt.package);
  assert.ok(versions(app.slug,'android',receipt.version).length,`${app.slug} Android ${receipt.version}`);
 }
 for (const receipt of [...storeReceipt.ios.apps,...latest.ios]){
  const app=liveApps.find(a=>a.stores.ios?.match(/\/id(\d+)/)?.[1]===String(receipt.trackId));
  assert.ok(app,receipt.bundleId);
  assert.equal(versions(app.slug,'ios',receipt.version).length,1,`${app.slug} iOS ${receipt.version}`);
 }
});

test('historical Play publishes keep actual date, build and change separately',()=>{
 const k=all.filter(r=>r.app==='kkachi').sort((a,b)=>a.publication.date.localeCompare(b.publication.date));
 assert.deepEqual(k.map(r=>[r.platform,r.version,r.build,r.publication.date]),[
  ['android','1.0.0',undefined,'2026-10-28'],
  ['android','1.1.0','18','2026-10-30'],
  ['android','1.1.0','22','2026-10-31'],
  ['android','1.1.1',undefined,'2026-12-19'],
 ]);
 assert.match(k[1].summary.ko,/12개 언어.*토정/);
 assert.match(k[2].summary.ko,/Google Play.*위젯/);
 assert.equal(k[2].releaseNotesReference.commit,'68ef75c61089c9c170235b5e0a140baa831e6637');
 for (const [app,date,storeUpdated] of [['pipi-spend','2026-11-03','2026-10-28'],['pipi-bp','2026-11-05','2026-10-27']]) {
  const [r]=versions(app,'android','1.0.0');
  assert.equal(r.publication.date,date);
  assert.equal(r.storeUpdated,storeUpdated);
  assert.equal(r.publication.basis,'play-console-published');
 }
 for(const [app,ver] of [['pipi-bridge','1.2.0'],['pipi-bridge','1.1.3'],['pipi-hello','1.0.8']]) assert.equal(versions(app,'android',ver).length,0);
 assert.equal(versions('pipi-sky','android','1.0.0').length,4);
 assert.equal(versions('pipi-sky','ios','1.0.0').length,1);
 assert.equal(versions('pipi-sudoku','android','1.0.2').length,1);
 assert.deepEqual(versions('pipi-sudoku','android','1.0.2')[0].alternateBuilds.map(x=>x.build),['13','14']);
});

test('audit evidence preserves exact dates and version-specific changes without private console data',()=>{
 assert.equal(history.records.length,240);
 assert.equal(history.records.filter(r=>r.platform==='ios').length,127);
 assert.equal(history.records.filter(r=>r.platform==='android').length,113);
 assert.deepEqual([...publicArchiveApps].sort(),liveApps.map(a=>a.slug).sort());
 assert.equal(new Set(all.map(e=>e.id)).size,all.length);
 const keys=all.map(e=>[e.app,e.platform,e.version,e.build??''].join(':'));
 assert.equal(new Set(keys).size,keys.length);
 for(const e of all){
  assert.ok(['ios','android'].includes(e.platform));
  assert.match(e.version,/^\d+\.\d+(?:\.\d+)?$/);
  assert.match(e.publication.date,/^\d{4}-\d{2}-\d{2}$/);
  assert.ok(['public-store','play-console'].includes(e.source));
  assert.equal(e.milestones,undefined);
  for(const l of ['ko','ja','en']){
   assert.ok(e.title[l] && e.summary[l]);
   assert.doesNotMatch(e.title[l]+e.summary[l],vague);
  }
  if(e.id==='pipi-draw-ios-126-20261126') {
   const proof=JSON.parse(read('public/archive-draw-ios-126-20261126.json'));
   assert.equal(e.contentEvidence.id,proof.id);
   assert.equal(e.contentEvidence.url,'/archive-draw-ios-126-20261126.json');
   assert.equal(e.platform,'ios');
   assert.equal(e.publication.date,'2026-11-26');
   assert.equal(versions('pipi-draw','android','1.2.6').length,0);
   const draw=liveApps.find(a=>a.slug==='pipi-draw');
   assert.equal(draw.release.ios.version,'1.4.0');
   assert.equal(draw.release.android.version,'2.0.0');
   for(const [country,lang] of [['KR','ko'],['JP','ja'],['US','en']]) {
    assert.equal(e.summary[lang],proof.markets[country].releaseNotes);
    assert.equal(proof.markets[country].version,e.version);
    assert.equal(proof.markets[country].releaseTimestamp,e.timestamp);
    assert.equal(proof.markets[country].appId,6779071131);
   }
   continue;
  }
  if(e.id==='pipi-draw-android-128-20261201') {
   const proof=JSON.parse(read('public/archive-draw-android-128-20261201.json'));
   assert.deepEqual(e.summary,proof.releaseNotes);
   assert.equal(e.contentEvidence.url,'/archive-draw-android-128-20261201.json');
   assert.equal(e.build,'63');
   assert.equal(e.publication.basis,'play-console-published');
   assert.equal(e.publication.date,'2026-12-01');
   assert.equal(versions('pipi-draw','android','1.2.8').length,1);
   assert.equal(versions('pipi-draw','ios','1.2.8').length,1);
   assert.equal(versions('pipi-draw','ios','1.2.6').length,1);
   assert.equal(versions('pipi-draw','android','1.2.5').length,1);
   // Later releases replaced 1.2.8 as the current Android version; this record keeps its own date.
   assert.equal(liveApps.find(a=>a.slug==='pipi-draw').release.android.version,'2.0.0');
   continue;
  }
  if(e.id==='pipi-draw-android-130-20261211') {
   const proof=JSON.parse(read('public/archive-draw-android-130-20261211.json'));
   assert.equal(e.contentEvidence.id,proof.id);
   assert.equal(e.contentEvidence.url,'/archive-draw-android-130-20261211.json');
   assert.equal(e.build,'65');
   assert.equal(e.publication.basis,'play-console-published');
   assert.equal(e.publication.date,'2026-12-11');
   assert.equal(new URL(e.url).searchParams.get('id'),'com.pifl.pipi.draw');
   for(const [country,lang] of [['KR','ko'],['JP','ja'],['US','en']]) {
    const m=proof.publicListing.markets[country];
    assert.equal(m.version,e.version);
    assert.equal(new URL(m.url).searchParams.get('id'),'com.pifl.pipi.draw');
    assert.equal(m.releaseNotesLanguage,lang);
   }
   // The card summarizes the exact Play notes kept in the evidence file.
   for(const [lang,terms] of Object.entries({ko:['네 칸 만화','6가지','8가지','AI 변환 1회','그림 카드'],ja:['4コマまんが','6種','8つ','AI変換を1回','絵のカード'],en:['four-panel comic','6 comic styles','8 stories','1 AI conversion','picture cards']})) {
    for(const t of terms) assert.ok(e.summary[lang].includes(t),lang+' summary '+t);
    // Cost per comic and the picture cards are quoted from the store notes themselves.
    for(const t of terms.slice(-2)) assert.ok(proof.releaseNotes[lang].includes(t),lang+' notes '+t);
   }
   // Both stores document that the 1.3.0 comic update is public.
   assert.equal(versions('pipi-draw','ios','1.3.0').length,1);
   assert.equal(versions('pipi-draw','android','1.3.0').length,1);
   // Later releases replaced 1.3.0 on both stores; this record keeps its own version and dates.
   const draw=liveApps.find(a=>a.slug==='pipi-draw');
   assert.equal(draw.release.android.version,'2.0.0');
   assert.equal(draw.release.ios.version,'1.4.0');
   assert.deepEqual(archiveReleaseCards.find(c=>c.releases.some(r=>r.id===e.id)).releases.map(r=>[r.platform,r.publication.date]),[['ios','2026-12-12'],['android','2026-12-11']]);
   continue;
  }
  if(e.id==='pipi-words-android-113-20261201') {
   const p=JSON.parse(read('public/archive-words-android-113-20261201.json'));
   assert.equal(e.contentEvidence.url,'/archive-words-android-113-20261201.json');
   assert.equal(e.publication.basis,'play-console-published');
   assert.equal(e.publication.date,p.date);
   assert.equal(e.build,'40');
   assert.match(p.releaseNotes.en,/7-day review forecast/);
   assert.equal(new URL(e.url).searchParams.get('id'),'com.pifl.pipi.words');
   assert.equal(versions('pipi-words','android','1.1.3').length,1);
   assert.equal(versions('pipi-words','ios','1.1.3').length,1);
   assert.equal(versions('pipi-words','ios','1.1.2').length,1);
   const a=liveApps.find(a=>a.slug==='pipi-words');
   assert.equal(releaseVersionLabel(a),'v1.1.5');
   assert.equal(displayVersion(a),'1.1.5');
   assert.equal(a.release.android.updated,'2026-12-26');
   continue;
  }
  if(e.id==='pipi-sky-ios-100-20261207') {
   // First public iOS version: the lookup has no release notes, so the summary follows the store description.
   const proof=JSON.parse(read('public/archive-sky-ios-100-20261207.json'));
   assert.equal(e.contentEvidence.id,proof.id);
   assert.equal(e.contentEvidence.kind,'store-check');
   assert.equal(e.contentEvidence.url,'/archive-sky-ios-100-20261207.json');
   assert.equal(e.observedAt,proof.checkedAt);
   assert.equal(e.publication.basis,'ios-released-kst');
   assert.equal(e.publication.date,'2026-12-07');
   assert.equal(e.region,'KR · JP · US');
   assert.equal(e.build,undefined,'consumer listing does not expose build');
   const names={KR:'하늘멍 - 구름층에서 우주까지',JP:'Skylayer - 雲の層から宇宙へ',US:'Skylayer: Clouds to Space'};
   for(const [country,m] of Object.entries(proof.markets)) {
    assert.equal(m.appId,6797726159);
    assert.equal(m.bundleId,'com.pifl.pipi.sky');
    assert.equal(m.sellerName,'PiFl Labs Co., Ltd.');
    assert.equal(m.trackName,names[country]);
    assert.equal(m.version,e.version);
    assert.equal(m.releaseTimestamp,e.publication.timestamp);
    assert.equal(m.releaseTimestamp,m.currentVersionReleaseDate);
    assert.equal(m.releaseDate,'2026-12-06T08:00:00Z','Apple releaseDate kept as returned');
    assert.match(m.descriptionSha256,/^[a-f0-9]{64}$/);
    // "iPhone and iPad" title: universal app with iPad devices and iPad screenshots in the same response.
    assert.ok(m.features.includes('iosUniversal'));
    assert.ok(m.iPadSupportedDeviceCount>0 && m.iPadScreenshotCount>0);
    // The summary paraphrases these saved description paragraphs (no release notes for a first version).
    const excerpt=m.descriptionExcerpt.join('\n');
    for(const claim of ['NOAA GFS','METAR','ISS'])assert.ok(excerpt.includes(claim),country+' '+claim);
   }
   assert.equal(proof.releaseNotes,null);
   assert.match(proof.summaryBasis,/descriptionExcerpt/);
   assert.deepEqual(Object.keys(proof.markets),Object.keys(names));
   const sky=liveApps.find(a=>a.slug==='pipi-sky');
   const dec24=JSON.parse(read('public/archive-store-check-20261224.json'));
   assert.equal(sky.release.ios.version,'1.3.0');
   assert.equal(sky.release.android.version,'1.3.0');
   assert.equal(sky.stores.ios,`https://apps.apple.com/app/id${proof.markets.KR.appId}`);
   assert.equal(displayVersion(sky),'1.3.0','both stores verified at the same version');
   assert.equal(releaseVersionLabel(sky),'v1.3.0');
   continue;
  }
  if(e.id==='haru-ios-10-20261208') {
   const proof=JSON.parse(read('public/archive-haru-ios-10-20261208.json'));
   assert.deepEqual(Object.keys(proof.markets),['KR']);
   const {KR}=proof.markets;
   assert.equal(KR.bundleId,'com.pifl.pipi.haru');
   assert.equal(KR.appId,6832961707);
   assert.equal(KR.artistId,1893574694);
   assert.equal(KR.HTTP,200);
   assert.match(KR.sourceBodySHA256,/^[a-f0-9]{64}$/);
   assert.equal(proof.releaseNotes,null);
   assert.equal(e.build,undefined);
   assert.equal(e.region,'KR');
   assert.equal(e.publication.timestamp,KR.releaseTimestamp);
   assert.equal(e.publication.date,'2026-12-08');
   assert.equal(e.url,KR.storeUrl);
   assert.equal(e.version,'1.0');
   assert.equal(versions('haru','ios','1.0').length,1);
   assert.equal(versions('haru','android','1.0.5').length,0);
   assert.equal(e.contentEvidence.url,'/archive-haru-ios-10-20261208.json');
   continue;
  }
  if(e.contentEvidence?.url==='/archive-ios-market-updates-20261202.json') {
   const app=marketUpdates.apps[e.app];
   assert.equal(e.id,app.id);
   assert.equal(e.publication.timestamp,app.markets.KR.releasedAt);
   assert.equal(e.publication.date,app.markets.KR.dateKST);
   assert.equal(e.version,app.markets.US.version);
   assert.notEqual(e.version,app.markets.JP.version);
   assert.equal(e.region,'KR · US');
   assert.deepEqual(e.summary,app.summary);
   assert.equal(e.build,undefined,'consumer listing does not expose build');
   continue;
  }
  if(e.contentEvidence?.url==='/archive-additional-releases-20261202.json') {
   const record=supplemental.records.find(r=>r.id===e.id);
   assert.ok(record,e.id);
   assert.equal(record.version,e.version);
   assert.equal(record.platform,e.platform);
   assert.equal(record.storeUrl,e.url);
   assert.equal(record.date,e.publication.date);
   assert.equal(record.dateBasis,e.publication.basis);
   assert.match(record.notesSha256,/^[a-f0-9]{64}$/);
   if(e.platform==='ios') assert.equal(e.publication.timestamp,record.timestamp);
   else {
    assert.equal(e.build,record.build);
    assert.equal(e.storeUpdated??null,record.listingUpdated);
    assert.equal(record.providerStatus,'published');
   }
   continue;
  }
  if(e.id==='haru-android-10-20261213') {
   const {markets,checkedAt}=JSON.parse(read('public/archive-haru-android-10-20261213.json'));
   assert.equal(e.version,'1.0');
   assert.equal(e.build,undefined);
   assert.equal(e.contentEvidence.kind,'store-check');
   assert.equal(e.url,markets.KR.storeUrl);
   assert.equal(e.observedAt,checkedAt);
   assert.equal(e.storeUpdated,'2026-12-07');
   assert.deepEqual(e.publication,{date:'2026-12-13',basis:'play-first-observed',region:'KR'});
   for(const m of Object.values(markets)) {
    assert.equal(m.httpStatus,200);
    assert.equal(m.version,e.version);
    assert.match(m.sourceBodySHA256,/^[a-f0-9]{64}$/);
   }
   assert.equal(versions('haru','android','1.0.5').length,0);
   assert.equal(versions('haru','ios','1.0.5').length,1);
   continue;
  }
  if(e.id==='pipi-legion-android-105-20261213') {
   const {markets,observedAt}=JSON.parse(read('public/archive-spinfantry-android-105-20261213.json'));
   assert.equal(e.observedAt,observedAt);
   assert.equal(e.region,'KR · JP · US');
   assert.equal(e.platform,'android');
   assert.equal(e.version,'1.0.5');
   assert.equal(e.build,undefined,'public listing does not expose a build code');
   assert.deepEqual(e.publication,{date:'2026-12-13',basis:'play-updated',region:'KR'});
   assert.equal(markets.KR.listingUpdated,e.publication.date);
   for(const m of Object.values(markets)) assert.equal(m.version,e.version);
   assert.equal(e.url,markets.KR.storeUrl);
   assert.equal(versions('pipi-legion','android','1.0.4').length,1);
   assert.equal(versions('pipi-legion','ios','1.0.5').length,0);
   continue;
  }
  if(e.contentEvidence?.url==='/archive-store-check-20261213.json') {
   const proof=JSON.parse(read('public/archive-store-check-20261213.json'));
   const {markets}=proof[e.platform][e.app];
   assert.equal(e.observedAt,proof.observedAt);
   assert.equal(e.region,Object.keys(markets).join(' · '));
   assert.equal(e.url,markets.KR.storeUrl);
   for(const m of Object.values(markets)) {
    assert.equal(m.version,e.version);
    assert.ok(m.releaseNotes);
   }
   assert.equal(e.build,undefined,'public listings do not prove build codes');
   if (e.platform==='ios') {
    assert.deepEqual(e.publication,{date:markets.KR.dateKST,basis:'ios-released-kst',timestamp:markets.KR.releaseTimestamp});
    for(const m of Object.values(markets)) assert.equal(m.releaseTimestamp,e.publication.timestamp);
   } else {
    assert.equal(e.publication.basis,'play-updated');
    assert.equal(e.publication.date,markets.KR.listingUpdated);
    assert.equal(new URL(e.url).searchParams.get('id'),markets.KR.packageId);
   }
   continue;
  }
  if(e.contentEvidence?.url==='/archive-bridge-123-20261226.json') {
   // Play Console production release plus the public listings. The iOS record of the same version keeps its own 2026-12-24 receipt.
   const proof=JSON.parse(read('public/archive-bridge-123-20261226.json')),{android}=proof;
   assert.equal(e.observedAt,proof.observedAt);
   assert.deepEqual([e.id,e.app,e.platform,e.source,e.version,e.build,e.url,e.region],[android.id,'pipi-bridge','android','play-console','1.2.3','32',android.url,'KR · JP · US']);
   assert.deepEqual(android.playConsole,{track:'production',status:'Available on Google Play',rolloutPercent:100,publishedKST:'2026-12-25 08:41',versionCodes:['32']});
   assert.deepEqual(e.publication,{date:android.playConsole.publishedKST.slice(0,10),basis:'play-console-published'});
   // The listing's update day is earlier than the release day and is only shown as such.
   assert.equal(e.storeUpdated,'2026-12-23');
   continue;
  }
  if(e.contentEvidence?.url==='/archive-bridge-android-124-20261227.json') {
   const proof=JSON.parse(read('public/archive-bridge-android-124-20261227.json')),{android}=proof;
   assert.equal(e.observedAt,proof.observedAt);
   assert.deepEqual([e.id,e.app,e.platform,e.source,e.version,e.build,e.url,e.region],[android.id,'pipi-bridge','android','play-console','1.2.4','33',android.url,'KR · JP · US']);
   assert.deepEqual(e.publication,{date:android.playConsole.publishedKST.slice(0,10),basis:'play-console-published'});
   assert.equal(e.storeUpdated,android.listingUpdated);
   continue;
  }
  if(e.contentEvidence?.url==='/archive-log-1016-20261228.json') {
   // Apple Lookup (KR/JP/US) and the Play Console production release, with the same notes in each language on both stores.
   const proof=JSON.parse(read('public/archive-log-1016-20261228.json')),{ios,android}=proof;
   assert.equal(e.observedAt,proof.observedAt);assert.equal(e.version,'1.0.16');
   for(const [C,lang] of [['KR','ko'],['JP','ja'],['US','en']]) {
    assert.deepEqual([ios[C].version,ios[C].releaseTimestamp,ios[C].dateKST,ios[C].bundleId,ios[C].appId],['1.0.16','2026-12-25T20:15:16Z','2026-12-26','com.pifl.pipi.log',6770272665]);
    assert.match(ios[C].observedAt,/^2026-12-28T\d\d:\d\d:\d\dZ$/);
    assert.equal(ios[C].releaseNotes,android.releaseNotes[lang]);
    const m=android.publicListing.markets[C];
    assert.deepEqual([m.version,m.name,m.releaseNotesLanguage],[android.version,ios[C].name,lang]);
   }
   if(e.platform==='ios') {
    assert.deepEqual([e.id,e.app,e.source,e.build,e.url,e.region],[ios.KR.id,'pipi-log','public-store',undefined,ios.KR.storeUrl,'KR · JP · US']);
    assert.equal(new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul'}).format(new Date(ios.KR.releaseTimestamp)),ios.KR.dateKST);
    assert.deepEqual(e.publication,{date:ios.KR.dateKST,basis:'ios-released-kst',timestamp:ios.KR.releaseTimestamp});
   } else {
    assert.deepEqual([e.id,e.app,e.source,e.build,e.url,e.region],[android.id,'pipi-log','play-console','31',android.url,'KR · JP · US']);
    assert.deepEqual(android.playConsole,{track:'production',status:'Available on Google Play',rolloutPercent:100,publishedKST:'2026-12-25 09:04',versionCodes:['31']});
    assert.deepEqual(e.publication,{date:android.playConsole.publishedKST.slice(0,10),basis:'play-console-published'});
   }
   continue;
  }
  if(['/archive-focus-132-20261230.json','/archive-focus-131-20261230.json','/archive-voyage-154-20261230.json','/archive-voyage-ios-153-20261230.json'].includes(e.contentEvidence?.url)) {
   // Apple Lookup or the App Store version history (KR/JP/US), and the Play Console production release.
   const proof=JSON.parse(read('public'+e.contentEvidence.url)),{ios,android}=proof;
   const [appId,bundleId]={'pipi-focus':[6762258878,'com.pifl.pipi.focus'],'pipi-word-voyage':[6788949612,'com.pifl.pipi.wordvoyage']}[e.app];
   assert.deepEqual([e.app,e.observedAt,e.contentEvidence.checkedAt],[proof.app,'2026-12-30',proof.observedAt]);
   for(const C of ['KR','JP','US']) {
    assert.deepEqual([ios[C].version,ios[C].releaseTimestamp,ios[C].bundleId,ios[C].appId],[e.version,ios.KR.releaseTimestamp,bundleId,appId]);
    assert.equal(new URL(ios[C].storeUrl).pathname.split('/')[1],C.toLowerCase());assert.ok(ios[C].releaseNotes);
   }
   if(e.platform==='ios') {
    assert.deepEqual([e.id,e.source,e.build,e.url,e.region],[ios.KR.id,'public-store',undefined,ios.KR.storeUrl,'KR · JP · US']);
    assert.equal(new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul'}).format(new Date(ios.KR.releaseTimestamp)),ios.KR.dateKST);
    assert.deepEqual(e.publication,{date:ios.KR.dateKST,basis:'ios-released-kst',timestamp:ios.KR.releaseTimestamp});
   } else {
    const listing=android.publicListing;
    assert.deepEqual([e.id,e.source,e.version,e.url],[android.id,'play-console',android.version,android.url]);
    assert.deepEqual(android.playConsole.versionCodes,[e.build]);assert.equal(new URL(e.url).searchParams.get('id'),bundleId);
    // A version already replaced on Google Play was not read from a public listing, so its record claims no region or listing day.
    assert.deepEqual([e.region,e.storeUpdated],listing?['KR · JP · US',android.listingUpdated]:[undefined,undefined]);
    if(listing) for(const [C,lang] of [['KR','ko'],['JP','ja'],['US','en']]) assert.deepEqual([listing.markets[C].version,listing.markets[C].name,listing.markets[C].releaseNotesLanguage],[e.version,ios[C].name,lang]);
    assert.deepEqual(e.publication,{date:android.playConsole.publishedKST.slice(0,10),basis:'play-console-published'});
   }
   continue;
  }
  if(e.contentEvidence?.url==='/archive-voyage-152-20261226.json') {
   // Apple Lookup (KR/JP/US) and the Play Console production release, with the same notes in each language on both stores.
   const proof=JSON.parse(read('public/archive-voyage-152-20261226.json')),{ios,android}=proof;
   assert.equal(e.observedAt,proof.observedAt);assert.equal(e.version,'1.5.2');
   for(const [C,lang] of [['KR','ko'],['JP','ja'],['US','en']]) {
    assert.deepEqual([ios[C].version,ios[C].releaseTimestamp,ios[C].bundleId,ios[C].appId],['1.5.2',ios.KR.releaseTimestamp,'com.pifl.pipi.wordvoyage',6788949612]);
    assert.equal(ios[C].releaseNotes,android.releaseNotes[lang]);
    const m=android.publicListing.markets[C];
    assert.deepEqual([m.version,m.name,m.releaseNotesLanguage,m.updated.match(/\d+/g).length],[android.version,ios[C].name,lang,C==='US'?2:3]);
   }
   if(e.platform==='ios') {
    assert.deepEqual([e.id,e.app,e.source,e.build,e.url,e.region],[ios.KR.id,'pipi-word-voyage','public-store',undefined,ios.KR.storeUrl,'KR · JP · US']);
    assert.equal(new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul'}).format(new Date(ios.KR.releaseTimestamp)),ios.KR.dateKST);
    assert.deepEqual(e.publication,{date:ios.KR.dateKST,basis:'ios-released-kst',timestamp:ios.KR.releaseTimestamp});
   } else {
    assert.deepEqual([e.id,e.app,e.source,e.build,e.url,e.region],[android.id,'pipi-word-voyage','play-console','40',android.url,'KR · JP · US']);
    // Only the day was read from Play Console, so no time of day may appear.
    assert.deepEqual(android.playConsole,{track:'production',status:'completed',rolloutPercent:100,publishedDate:android.date,versionCodes:['40']});
    assert.deepEqual(e.publication,{date:android.date,basis:'play-console-published'});
   }
   continue;
  }
  if(['/archive-hello-ios-112-20261226.json','/archive-hello-ios-113-20261227.json','/archive-hello-ios-114-20261228.json'].includes(e.contentEvidence?.url)) {
   // Apple Lookup in KR, JP and US; the notes match the Google Play notes (checked in the KanaSprout tests).
   const proof=JSON.parse(read('public'+e.contentEvidence.url)),{KR}=proof.ios;
   assert.deepEqual([e.id,e.app,e.platform,e.source,e.build,e.url,e.region,e.observedAt],[KR.id,'pipi-hello','ios','public-store',undefined,KR.storeUrl,'KR · JP · US',proof.observedAt]);
   for(const m of Object.values(proof.ios)) assert.deepEqual([m.version,m.releaseTimestamp,m.bundleId],[e.version,KR.releaseTimestamp,'com.pifl.pipi.hello']);
   assert.equal(new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul'}).format(new Date(KR.releaseTimestamp)),KR.dateKST);
   assert.deepEqual(e.publication,{date:KR.dateKST,basis:'ios-released-kst',timestamp:KR.releaseTimestamp});
   continue;
  }
  if(e.contentEvidence?.url==='/archive-dialogos-115-20261226.json') {
   // Apple Lookup (KR/JP/US) and the Play Console production release, with the same notes in each language on both stores.
   const proof=JSON.parse(read('public/archive-dialogos-115-20261226.json')),{ios,android}=proof;
   assert.equal(e.observedAt,proof.observedAt);assert.equal(e.version,'1.1.5');
   for(const [C,lang] of [['KR','ko'],['JP','ja'],['US','en']]) {
    assert.deepEqual([ios[C].version,ios[C].releaseTimestamp,ios[C].bundleId],['1.1.5',ios.KR.releaseTimestamp,'com.pifl.pipi.thus']);
    assert.equal(ios[C].releaseNotes.trim(),android.releaseNotes[lang]);
    assert.equal(android.publicListing.markets[C].version,android.version);
   }
   if(e.platform==='ios') {
    assert.deepEqual([e.id,e.app,e.source,e.build,e.url,e.region],[ios.KR.id,'dialogos','public-store',undefined,ios.KR.storeUrl,'KR · JP · US']);
    assert.equal(new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul'}).format(new Date(ios.KR.releaseTimestamp)),ios.KR.dateKST);
    assert.deepEqual(e.publication,{date:ios.KR.dateKST,basis:'ios-released-kst',timestamp:ios.KR.releaseTimestamp});
   } else {
    assert.deepEqual([e.id,e.app,e.source,e.build,e.url,e.region],[android.id,'dialogos','play-console','25',android.url,'KR · JP · US']);
    assert.equal(android.playConsole.publishedKST.slice(0,10),android.date);
    assert.deepEqual(e.publication,{date:android.date,basis:'play-console-published'});
   }
   continue;
  }
  if(e.contentEvidence?.url==='/archive-dialogos-android-114-20261215.json') {
   // Play Console production receipt (published 2026-12-11 08:01 KST); the Dec 13 listing date stays as storeUpdated.
   const proof=JSON.parse(read('public/archive-dialogos-android-114-20261215.json'));
   const listing=JSON.parse(read('public/archive-store-check-20261213.json')).android.dialogos.markets;
   assert.equal(e.id,'dialogos-android-114-20261213');
   assert.deepEqual([e.app,e.platform,e.source,e.version,e.build],['dialogos','android','play-console',proof.version,proof.build]);
   assert.deepEqual(e.publication,{date:proof.date,basis:'play-console-published'});
   assert.equal(proof.playConsole.publishedKST.slice(0,10),proof.date);
   assert.equal(e.observedAt,proof.checkedAt);
   assert.equal(e.storeUpdated,listing.KR.listingUpdated);
   for(const m of Object.values(proof.publicListing.markets)) assert.equal(m.version,proof.version);
   assert.equal(new URL(e.url).searchParams.get('id'),new URL(proof.url).searchParams.get('id'));
   assert.equal(e.contentEvidence.id,proof.id);
   assert.deepEqual(e.region.split(' · '),Object.keys(proof.publicListing.markets));
   assert.equal(e.url,listing.KR.storeUrl);
   for(const lang of ['ko','ja','en']) assert.ok(proof.releaseNotes[lang],lang);
   continue;
  }
  if(e.contentEvidence?.url==='/archive-store-check-20261216.json') {
   const proof=JSON.parse(read('public/archive-store-check-20261216.json'));
   const {app,platform,markets}=proof.releases[e.id];
   assert.equal(e.app,app);
   assert.equal(e.platform,platform);
   assert.equal(e.version,markets.KR.version);
   assert.equal(e.observedAt,proof.observedAt);
   assert.equal(e.region,Object.keys(markets).join(' · '));
   for(const m of Object.values(markets)) {
    assert.equal(m.version,e.version);
    assert.ok(m.releaseNotes);
   }
   assert.deepEqual(e.publication,platform==='ios'
     ? {date:markets.KR.dateKST,basis:'ios-released-kst',timestamp:markets.KR.releaseTimestamp}
     : {date:markets.KR.listingUpdated,basis:'play-updated',region:'KR'});
   assert.equal(e.build,undefined);
   continue;
  }
  if(e.contentEvidence?.url==='/archive-ios-store-check-20261212.json') {
   const proof=JSON.parse(read('public/archive-ios-store-check-20261212.json'));
   const expected={
    'pipi-draw':[6779071131,'1.3.0','2026-12-12',['KR','JP','US']],
    dialogos:[6780508628,'1.1.4','2026-12-11',['KR','JP','US']],
    haru:[6832961707,'1.0.4','2026-12-12',['KR']],
   }[e.app];
   const [id,version,date,regions]=expected;
   const {markets}=proof.ios[e.app];
   assert.deepEqual(Object.keys(markets),regions);
   assert.equal(e.region,regions.join(' · '));
   assert.deepEqual(e.publication,{date,basis:'ios-released-kst',timestamp:markets.KR.releaseTimestamp});
   assert.equal(e.version,version);
   assert.equal(e.observedAt,proof.observedAt);
   assert.equal(e.build,undefined);
   for(const [region,m] of Object.entries(markets)) {
    assert.equal(m.appId,id);
    assert.equal(m.version,version);
    assert.equal(new URL(m.lookupUrl).searchParams.get('country'),region.toLowerCase());
    assert.match(m.storeUrl,new RegExp('/id'+id+'$'));
    assert.ok(m.releaseNotes);
   }
   continue;
  }
  if(e.contentEvidence?.url==='/archive-store-check-20261209.json') {
   const proof=current[e.platform][e.app];
   assert.equal(e.observedAt,current.observedAt);
   assert.equal(e.version,proof.markets.KR.version);
   assert.deepEqual(e.region.split(' · '),Object.keys(proof.markets));
   for(const m of Object.values(proof.markets)) assert.equal(m.version,e.version);
   if(e.platform==='ios') {
    assert.equal(e.publication.timestamp,proof.markets.KR.releaseTimestamp);
    assert.equal(e.publication.date,proof.markets.KR.dateKST);
    assert.equal(e.build,undefined);
   } else {
    assert.equal(e.publication.date,proof.production.date);
    assert.equal(e.build,proof.production.build);
    assert.equal(e.storeUpdated,proof.markets.KR.listingUpdated);
   }
   continue;
  }
  if(['/archive-store-check-20261219.json','/archive-store-check-20261220.json','/archive-store-check-20261223.json','/archive-hanpok-120-20261223.json','/archive-hanpok-130-20261224.json','/archive-hanpok-131-20261224.json','/archive-hanpok-132-20261225.json','/archive-hanpok-133-20261225.json','/archive-hanpok-134-20261228.json','/archive-hanpok-140-20261231.json','/archive-spend-android-101-20261228.json','/archive-bp-android-114-20261229.json','/archive-legion-android-130-20261225.json','/archive-hello-android-112-20261224.json','/archive-hello-android-113-20261226.json','/archive-dream-android-101-20261223.json','/archive-dream-android-110-20261224.json','/archive-dream-android-111-20261228.json','/archive-legion-android-140-20261225.json','/archive-legion-android-150-20261228.json','/archive-legion-android-160-20261229.json'].includes(e.contentEvidence?.url)) {
   const proof=JSON.parse(read('public'+e.contentEvidence.url));
   const r=proof.releases[e.id], kr=r.markets.KR;
   assert.equal(e.source,'public-store');
   assert.equal(e.build,undefined);
   assert.equal(e.observedAt,proof.observedAt);
   assert.equal(e.version,r.version);
   assert.equal(e.url,kr.url);
   for(const m of Object.values(r.markets)) assert.equal(m.version,e.version);
   assert.deepEqual(e.publication,e.platform==='ios'
    ? {date:kr.dateKST,basis:'ios-released-kst',timestamp:kr.releaseTimestamp}
    : {date:kr.listingUpdated,basis:'play-updated',region:'KR'});
   continue;
  }
  if(e.contentEvidence?.url==='/archive-store-check-20261224.json') {
   const proof=JSON.parse(read('public'+e.contentEvidence.url)), {markets}=proof.android[e.app], kr=markets.KR;
   assert.deepEqual([e.platform,e.source,e.version,e.url,e.observedAt,e.build],['android','public-store',kr.version,kr.storeUrl,proof.observedAt,undefined]);
   assert.deepEqual(e.publication,{date:kr.listingUpdated,basis:'play-updated',region:'KR'});
   assert.deepEqual(e.region.split(' · '),Object.keys(markets));
   for(const m of Object.values(markets)) {assert.equal(m.version,e.version);assert.ok(m.releaseNotes);}
   continue;
  }
  if(e.contentEvidence?.url==='/archive-bp-android-releases-20261224.json') {
   const proof=JSON.parse(read('public'+e.contentEvidence.url)), r=proof.releases[e.id];
   assert.deepEqual([e.app,e.platform,e.source,e.version,e.build,e.url],['pipi-bp','android','play-console',r.version,r.build,r.url]);
   assert.deepEqual(e.publication,{date:r.playConsole.publishedKST.slice(0,10),basis:'play-console-published'});
   assert.equal(r.date,e.date);
   assert.equal(e.observedAt,proof.observedAt);
   assert.equal(e.storeUpdated,r.listingUpdated);
   assert.deepEqual(r.publicListing.versions,{KR:e.version,JP:e.version,US:e.version});
   assert.ok(r.publicListing.observedKST>r.playConsole.publishedKST,'seen in public after it was published');
   for(const lang of ['ko','ja','en']) assert.ok(r.releaseNotes[lang].includes(e.version),lang);
   continue;
  }
  if(e.contentEvidence?.url==='/archive-draw-140-20261222.json') {
   const proof=JSON.parse(read('public/archive-draw-140-20261222.json'));
   assert.equal(e.app,proof.app);
   assert.equal(e.version,'1.4.0');
   assert.equal(e.observedAt,proof.observedAt);
   assert.equal(e.region,'KR · JP · US');
   if(e.platform==='ios') {
    assert.equal(e.source,'public-store');
    assert.equal(e.url,proof.ios.KR.storeUrl);
    assert.equal(e.build,undefined);
    assert.deepEqual(e.publication,{date:proof.ios.KR.dateKST,basis:'ios-released-kst',timestamp:proof.ios.KR.releaseTimestamp});
   } else {
    const a=proof.android;
    assert.equal(e.id,a.id);
    assert.equal(e.source,'play-console');
    assert.equal(e.url,a.url);
    assert.equal(e.build,a.build);
    assert.equal(e.storeUpdated,a.listingUpdated);
    assert.deepEqual(e.publication,{date:a.playConsole.publishedKST.slice(0,10),basis:'play-console-published'});
   }
   continue;
  }
  if(e.contentEvidence?.url==='/archive-voyage-android-153-20261228.json') {
   // Play Console production release plus the public listing; its wording is checked in voyage-153-public.test.mjs.
   const proof=JSON.parse(read('public/archive-voyage-android-153-20261228.json')), r=proof.android;
   assert.deepEqual([e.id,e.app,e.platform,e.version,e.build,e.source],[r.id,'pipi-word-voyage','android','1.5.3','41','play-console']);
   assert.deepEqual([e.observedAt,e.region,e.storeUpdated],[proof.observedAt,'KR · JP · US',r.listingUpdated]);
   assert.deepEqual(e.publication,{date:r.playConsole.publishedDate,basis:'play-console-published'});
   continue;
  }
  if(e.contentEvidence?.url==='/archive-hello-android-114-20261230.json') {
   const proof=JSON.parse(read('public/archive-hello-android-114-20261230.json')), r=proof.android;
   assert.deepEqual([e.id,e.app,e.platform,e.version,e.build,e.source],[r.id,'pipi-hello','android','1.1.4','39','play-console']);
   assert.deepEqual([e.observedAt,e.region,e.storeUpdated],[proof.observedAt,'KR · JP · US',r.listingUpdated]);
   for(const m of Object.values(r.publicListing.markets)) assert.equal(m.version,e.version);
   assert.deepEqual(e.publication,{date:r.playConsole.publishedKST.slice(0,10),basis:'play-console-published'});
   continue;
  }
  if(e.contentEvidence?.url==='/archive-voyage-android-156-20261231.json') {
   const proof=JSON.parse(read('public/archive-voyage-android-156-20261231.json')), r=proof.android;
   assert.deepEqual([e.id,e.app,e.platform,e.version,e.build,e.source],[r.id,'pipi-word-voyage','android','1.5.6','45','play-console']);
   assert.deepEqual([e.observedAt,e.region,e.storeUpdated],[proof.observedAt,'KR · JP · US',r.listingUpdated]);
   assert.deepEqual(e.publication,{date:r.playConsole.publishedKST.slice(0,10),basis:'play-console-published'});
   continue;
  }
  if(e.contentEvidence?.url==='/archive-draw-android-200-20261231.json') {
   const proof=JSON.parse(read('public/archive-draw-android-200-20261231.json')), r=proof.android;
   assert.deepEqual([e.id,e.app,e.platform,e.version,e.build,e.source],[r.id,'pipi-draw','android','2.0.0','79','play-console']);
   assert.deepEqual([e.observedAt,e.region,e.storeUpdated],[proof.observedAt,'KR · JP · US',r.listingUpdated]);
   // The release day is Play Console's, even though the listing shows the day before.
   assert.deepEqual(e.publication,{date:r.playConsole.publishedKST.slice(0,10),basis:'play-console-published'});
   continue;
  }
  if(e.contentEvidence?.url==='/archive-draw-android-142-20261226.json') {
   const proof=JSON.parse(read('public/archive-draw-android-142-20261226.json')), r=proof.android;
   assert.deepEqual([e.id,e.app,e.platform,e.version,e.build,e.source],[r.id,'pipi-draw','android','1.4.2','74','play-console']);
   assert.equal(e.observedAt,proof.observedAt);
   assert.equal(e.region,'KR · JP · US');
   assert.equal(e.storeUpdated,r.listingUpdated);
   assert.deepEqual(e.publication,{date:r.playConsole.publishedKST.slice(0,10),basis:'play-console-published'});
   continue;
  }
  if(e.contentEvidence?.url==='/archive-gathering-android-100-20261120.json') {
   const proof=JSON.parse(read('public'+e.contentEvidence.url)), kr=proof.publicListing.markets.KR;
   assert.deepEqual([e.app,e.platform,e.version,e.build],['gathering-scroll','android','1.0.0','5']);
   assert.deepEqual([proof.version,proof.build,kr.version],[e.version,e.build,e.version]);
   assert.equal(e.source,'play-console');
   assert.equal(e.observedAt,proof.checkedAt);
   assert.equal(e.region,'KR');
   assert.deepEqual(e.publication,{date:'2026-11-19',basis:'play-console-published'});
   assert.equal(e.publication.date,proof.date);
   assert.equal(e.storeUpdated,kr.listingUpdated);
   for(const lang of ['ko','ja','en']) assert.ok(proof.releaseNotes[lang]);
   continue;
  }
  if(['/archive-tide-ios-140-20261225.json','/archive-tide-ios-141-20261226.json','/archive-tide-ios-142-20261227.json'].includes(e.contentEvidence?.url)) {
   const proof=JSON.parse(read('public'+e.contentEvidence.url)),r=proof.ios.KR;
   assert.deepEqual([e.app,e.platform,e.version,e.url,e.build],['pipi-tide','ios',r.version,r.storeUrl,undefined]);
   assert.equal(e.source,'public-store');assert.equal(e.region,'KR');assert.equal(e.observedAt,proof.observedAt);
   assert.deepEqual(e.publication,{date:r.dateKST,basis:'ios-released-kst',timestamp:r.releaseTimestamp});
   continue;
  }
  if(['/archive-tide-android-140-20261224.json','/archive-tide-android-141-20261225.json','/archive-tide-android-142-20261226.json'].includes(e.contentEvidence?.url)) {
   const proof=JSON.parse(read('public'+e.contentEvidence.url)),r=proof.android.KR;
   assert.deepEqual([e.app,e.platform,e.version,e.build,e.url],['pipi-tide','android',r.version,r.build,r.url]);
   assert.equal(e.source,'play-console');assert.equal(e.region,'KR');
   assert.equal(e.observedAt,proof.observedAt);assert.equal(e.storeUpdated,r.listingUpdated);
   assert.deepEqual(e.publication,{date:r.playConsole.publishedKST.slice(0,10),basis:'play-console-published'});
   continue;
  }
  if(e.contentEvidence?.url==='/archive-tide-131-20261217.json') {
   const proof=JSON.parse(read('public/archive-tide-131-20261217.json'));
   assert.equal(e.app,'pipi-tide');
   assert.equal(e.version,'1.3.1');
   assert.equal(e.observedAt,proof.observedAt);
   assert.equal(e.region,'KR');
   const r=proof[e.platform].KR;
   assert.equal(e.version,r.version);
   assert.ok(r.releaseNotes);
   assert.match(r.releaseNotes,/내 위치로/);
   if(e.platform==='ios') {
    assert.equal(e.source,'public-store');
    assert.equal(e.url,r.storeUrl);
    assert.equal(e.build,undefined);
    assert.deepEqual(e.publication,{date:r.dateKST,basis:'ios-released-kst',timestamp:r.releaseTimestamp});
   } else {
    assert.equal(e.source,'play-console');
    assert.equal(e.url,r.url);
    assert.equal(e.build,r.build);
    assert.equal(e.storeUpdated,r.listingUpdated);
    assert.deepEqual(e.publication,{date:r.playConsole.publishedKST.slice(0,10),basis:'play-console-published'});
   }
   continue;
  }
  if(e.contentEvidence?.url==='/archive-store-releases-20261223.json') {
   const proof=JSON.parse(read('public'+e.contentEvidence.url));
   const r=proof.releases[e.id];
   assert.ok(r,e.id);
   for(const key of ['app','platform','version','url','region','title','summary']) assert.deepEqual(e[key],r[key]);
   assert.equal(e.observedAt,proof.observedAt);
   assert.deepEqual(e.publication,{date:r.dateKST,basis:r.basis});
   assert.equal(r.basis,r.platform==='ios'?'ios-store-date':'play-first-observed');
   for(const lang of ['ko','ja','en']) assert.ok(e.title[lang]&&e.summary[lang]);
   continue;
  }
  if(e.contentEvidence?.url==='/archive-haru-releases-20261223.json') {
   const proof=JSON.parse(read('public'+e.contentEvidence.url));
   const r=proof.releases[e.id];
   assert.ok(r,e.id);
   for(const key of ['app','platform','version','build','url']) assert.equal(e[key],r[key]);
   assert.equal(e.observedAt,proof.observedAt);
   assert.equal(e.publication.date,r.dateKST);
   assert.equal(e.publication.basis,r.releaseTimestamp?'ios-released-kst':r.platform==='ios'?'ios-store-date':'play-first-observed');
   assert.equal(e.publication.timestamp,r.releaseTimestamp);
   assert.equal(e.region,r.platform==='ios'?'KR':undefined);
   assert.match(r.sourceRevision,/^[0-9a-f]{7,8}$/);
   for(const lang of ['ko','ja','en']) assert.ok(e.title[lang]&&e.summary[lang]);
   continue;
  }
  if(['/archive-late-releases-20261224.json','/archive-haru-releases-20261229.json','/archive-haru-releases-20261231.json','/archive-sky-ios-130-20261231.json','/archive-company-audit-20261230.json'].includes(e.contentEvidence?.url)) {
   const proof=JSON.parse(read('public'+e.contentEvidence.url));
   const r=proof.releases[e.id];
   assert.ok(r,e.id);
   for(const key of ['app','platform','version']) assert.equal(e[key],r[key],e.id+'/'+key);
   assert.equal(e.observedAt,r.observedAt??proof.observedAt);
   assert.equal(e.publication.date,r.date);
   assert.equal(e.publication.basis,r.basis);
   assert.equal(e.publication.timestamp,r.timestamp);
   assert.equal(e.url,(r.markets.KR??r.markets.US).url);
   continue;
  }
  if(!e.historyEvidenceId) {assert.equal(e.id,'pipi-tide-ios-observed-20261117');continue;}
  const evidence=history.records.find(r=>r.id===e.historyEvidenceId);assert.ok(evidence,e.id);
  for(const key of ['app','platform','version','observedAt']) assert.equal(e[key],evidence[key],e.id+'/'+key);
  assert.equal(e.publication.date,evidence.date);
  if(e.platform==='ios') {
   assert.equal(evidence.source,'app-store-version-history');
   const date=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(evidence.timestamp));
   assert.equal(date,e.publication.date);
   assert.ok(Object.keys(evidence.notesSha256).length||evidence.releaseNotesReference);
  } else {
   assert.equal(evidence.source,'play-production-history');
   assert.equal(evidence.status,'published');
   assert.ok(evidence.builds.some(b=>b.date===e.publication.date));
   assert.match(evidence.notesSha256,/^[a-f0-9]{64}$/);
  }
 }
 for(const prior of previousPublicArchiveEvents)assert.ok(all.some(e=>e.id===prior.id),prior.id);
 assert.ok(publicArchiveEvents.map(releaseDate).every((v,i,a)=>!i||v<=a[i-1]));
 assert.deepEqual(JSON.parse(read('public/archive-evidence.json')),publicArchiveEvidence);
 assert.doesNotMatch(read('public/archive-evidence.json')+read('public/archive-history-sources-20261119.json'),/approvalNotifiedAt|submittedAt|\/console\/|\/Users\/|Message-ID:/);
});

for(const lang of ['ko','ja','en']) test(`${lang}: public HTML shows checked cards and groups, not placeholder or approval rows`,()=>{
 const html=read(`dist/${lang}/archive/index.html`).match(/<main id="main"[\s\S]*?<\/main>/)[0];
 assert.doesNotMatch(html,vague);
 assert.doesNotMatch(html,/value="(approved|submitted|asset)"|data-journey-app|data-media-app|\/submission\//);
 assert.equal((html.match(/data-event-id=/g)||[]).length,archiveReleaseCards.length);
 assert.equal((html.match(/data-app-toggle=/g)||[]).length,publicArchiveApps.length);
 assert.match(html,/data-event-id="pipi-draw-shared-1\.2\.2"/);
 if(lang==='ja') {
  assert.match(html,/class="archive-words-period"[^>]*>7日間</);
  assert.match(html,/class="archive-words-name-part"[^>]*>TOPIK韓国語単語帳</);
 } else {
  assert.doesNotMatch(html,/class="archive-words-period"/);
 }
});

test('Words region-specific history is preserved; the new common release is independently supported',()=>{
 const historic=marketUpdates.apps['pipi-words'];
 assert.notEqual(historic.markets.KR.version,historic.markets.JP.version);
 const app=liveApps.find(x=>x.slug==='pipi-words');
 assert.equal(app.release.iosMarkets,undefined);
 assert.equal(displayVersion(app),'1.1.5');
 assert.equal(latestUpdate(app),'2026-12-27');
 for(const lang of ['ko','ja','en']){
  const landing=read(`dist/${lang}/apps/pipi-words/index.html`);
  assert.ok(landing.includes('v1.1.5'));
  assert.doesNotMatch(landing,/iOS KR\/US v1\.1\.3/);
 }
 assert.deepEqual(archiveReleaseCards.find(x=>x.id==='pipi-draw-shared-1.2.8').releases.map(x=>[x.platform,x.publication.date]),[['ios','2026-12-02'],['android','2026-12-01']]);
 assert.equal(archiveReleaseCards.filter(x=>x.app==='pipi-words'&&x.version==='1.1.3').length,2);
});

test('December 13 audit keeps Play listing dates and iOS releases distinct',()=>{
 const byCard=id=>archiveReleaseCards.find(c=>c.id===id).releases.map(r=>[r.platform,r.publication.date,r.publication.basis]);
 assert.deepEqual(byCard('pipi-sudoku-shared-1.0.3'),[['ios','2026-12-13','ios-released-kst'],['android','2026-12-11','play-updated']]);
 assert.deepEqual(byCard('pipi-words-shared-1.1.4'),[['ios','2026-12-13','ios-released-kst'],['android','2026-12-13','play-updated']]);
 // Dialogos Android 1.1.4 moved to its Play Console receipt on 2026-12-15 (same day as the listing).
 assert.deepEqual(byCard('dialogos-shared-1.1.4'),[['ios','2026-12-11','ios-released-kst'],['android','2026-12-11','play-console-published']]);
 assert.deepEqual(byCard('pipi-sky-shared-1.1.0'),[['ios','2026-12-13','ios-released-kst'],['android','2026-12-11','play-updated']]);
 assert.deepEqual(byCard('pipi-legion-android-104-20261213'),[['android','2026-12-12','play-updated']]);
 assert.match(versions('pipi-tide','ios','1.3.0')[0].summary.en,/VoiceOver/);
 assert.doesNotMatch(versions('pipi-tide','android','1.3.0')[0].summary.en,/VoiceOver/);

 assert.deepEqual(byCard('haru-ios-105-20261213'),[['ios','2026-12-13','ios-released-kst']]);
 assert.equal(versions('haru','ios','1.0.5')[0].region,'KR');
 assert.equal(versions('haru','ios','1.0.5')[0].publication.timestamp,'2026-12-12T23:13:24Z');
});

test('the supplemental audit has a rendered record for every verified release',()=>{
 for(const r of supplemental.records) assert.equal(all.filter(e=>e.id===r.id).length,1,r.id);
});

test('December 16 storefront updates pair only matching notes and preserve regional and platform evidence',()=>{
 const byCard=id=>archiveReleaseCards.find(c=>c.id===id).releases.map(r=>[r.platform,r.publication.date,r.publication.basis]);
 assert.deepEqual(byCard('haru-shared-1.0.8'),[['ios','2026-12-16','ios-released-kst'],['android','2026-12-15','play-updated']]);
 assert.deepEqual(byCard('haru-ios-106-20261216'),[['ios','2026-12-14','ios-released-kst']]);
 assert.deepEqual(byCard('pipi-sky-android-111-20261216'),[['android','2026-12-14','play-updated']]);
 assert.equal(versions('pipi-sky','ios','1.1.1')[0].publication.date,'2026-12-16');
 assert.equal(versions('haru','ios','1.0.8')[0].region,'KR');
 assert.equal(versions('haru','android','1.0.8')[0].region,'KR · JP · US');
 assert.equal(versions('pipi-sky','ios','1.1.0')[0].region,'KR · JP · US');
});

test('December 19 evidence keeps iOS release dates distinct from Play listing dates',()=>{
 const proof=JSON.parse(read('public/archive-store-check-20261219.json'));
 for(const id of Object.keys(proof.releases)) assert.equal(all.filter(e=>e.id===id).length,1,id);
 for(const [app,v,d] of [['haru','1.2.1','2026-12-18'],['pipi-draw','1.3.1','2026-12-18'],['pipi-word-voyage','1.5.0','2026-12-16']]) {
  const card=archiveReleaseCards.find(c=>c.id===app+'-shared-'+v);
  assert.deepEqual(card.releases.map(e=>[e.platform,e.publication.date]),[['ios','2026-12-19'],['android',d]]);
  assert.ok(card.releases.every(e=>e.region==='KR · JP · US'));
 }
 assert.equal(versions('pipi-sky','ios','1.1.3')[0].publication.date,'2026-12-18');
 assert.equal(versions('kkachi','android','1.1.1')[0].publication.date,'2026-12-19');
 assert.equal(versions('pipi-legion','android','1.0.17')[0].publication.date,'2026-12-19');
});

test('December 20 releases keep verified regional and platform evidence',()=>{
 const proof=JSON.parse(read('public/archive-store-check-20261220.json'));
 const expected=[
  ['haru','ios','1.2.2','2026-12-20','2026-12-19T20:10:32Z'],
  ['haru','android','1.2.5','2026-12-20'],
  ['pipi-word-voyage','ios','1.5.1','2026-12-20','2026-12-20T02:18:42Z'],
  ['pipi-word-voyage','android','1.5.1','2026-12-20'],
  ['pipi-sky','android','1.1.5','2026-12-19'],
  ['pipi-legion','android','1.0.20','2026-12-19'],
 ];
 assert.equal(Object.keys(proof.releases).length,expected.length);
 for(const [app,platform,version,date,timestamp] of expected){
  const records=versions(app,platform,version);
  assert.equal(records.length,1);
  const [record]=records;
  assert.equal(record.kind,'released');
  assert.equal(record.region,'KR · JP · US');
  assert.equal(record.observedAt,'2026-12-20');
  assert.equal(record.publication.date,date);
  assert.equal(record.contentEvidence.url,'/archive-store-check-20261220.json');
  assert.deepEqual(Object.keys(proof.releases[record.id].markets),['KR','JP','US']);
  assert.equal(record.build,undefined);
  assert.deepEqual(record.publication,timestamp ? {date,basis:'ios-released-kst',timestamp} : {date,basis:'play-updated',region:'KR'});
  for(const lang of ['ko','ja','en']){
   assert.ok(record.title[lang]?.trim(),record.id);
   assert.ok(record.summary[lang]?.trim(),record.id);
  }
 }
 const paired=archiveReleaseCards.find(c=>c.id==='pipi-word-voyage-shared-1.5.1');
 assert.deepEqual(paired.releases.map(r=>r.platform),['ios','android']);
 assert.equal(versions('haru','ios','1.2.4').length,1);
});

test('Photo Outlines 1.4.0: one card for identical store notes, separate platform dates, earlier records kept',()=>{
 const proof=JSON.parse(read('public/archive-draw-140-20261222.json'));
 const {ios,android}=proof;
 assert.equal(new URL(android.url).searchParams.get('id'),'com.pifl.pipi.draw');
 assert.deepEqual([android.build,...android.playConsole.versionCodes],['72','72']);
 assert.equal(android.playConsole.track,'production');
 for(const [country,lang] of [['KR','ko'],['JP','ja'],['US','en']]) {
  const store=ios[country], listing=android.publicListing.markets[country];
  assert.equal(store.appId,6779071131);
  assert.equal(store.bundleId,'com.pifl.pipi.draw');
  assert.equal(new URL(store.lookupUrl).searchParams.get('country'),country.toLowerCase());
  assert.equal(store.version,'1.4.0');
  assert.equal(listing.version,'1.4.0');
  assert.equal(new URL(listing.url).searchParams.get('id'),'com.pifl.pipi.draw');
  assert.equal(listing.releaseNotesLanguage,lang);
  // The shared card rests on this: both stores show the same change list.
  assert.equal(store.releaseNotes,android.releaseNotes[lang]);
 }
 const card=archiveReleaseCards.find(c=>c.id==='pipi-draw-shared-1.4.0');
 assert.deepEqual(card.releases.map(r=>[r.platform,r.publication.date]),[['ios','2026-12-22'],['android','2026-12-21']]);
 for(const [lang,terms] of Object.entries({
  ko:['사진이나 글로 만든 AI 밑그림','30가지','AI 변환 1회','칠한 색은','횟수를 쓰기 전에'],
  ja:['写真やことばでつくったAI下絵','30種','AI変換を1回','ぬった色は','回数を使う前に'],
  en:['from a photo or words','30 styles','1 AI conversion','carry over','before using a conversion'],
 })) {
  for(const term of terms) {
   assert.ok((card.title[lang]+' '+card.summary[lang]).includes(term),lang+' card '+term);
   assert.ok(android.releaseNotes[lang].includes(term),lang+' notes '+term);
  }
  // Restyling starts from AI pages only; ready-made pages and other drawings are not included.
  assert.doesNotMatch(card.title[lang]+card.summary[lang],/모든 그림|도안|すべての絵|ぬりえ図案|any (?:drawing|picture)|every/i);
 }
 // Android moved on to 1.4.2 on Dec 26 and 2.0.0 on Dec 31; the App Store still serves this version.
 const draw=liveApps.find(a=>a.slug==='pipi-draw'), store=card.releases.find(r=>r.platform==='ios');
 assert.deepEqual(draw.release.ios,{version:'1.4.0',updated:store.publication.date,checkedAt:proof.observedAt});
 assert.deepEqual(archiveReleaseCards.find(c=>c.id==='pipi-draw-shared-1.3.1').releases.map(r=>[r.platform,r.publication.date]),[['ios','2026-12-19'],['android','2026-12-18']]);
});
test('Photo Outlines Android 1.4.2: an Android-only card while the App Store serves 1.4.0',()=>{
 const {observedAt,android}=JSON.parse(read('public/archive-draw-android-142-20261226.json'));
 assert.deepEqual([android.version,android.build,...android.playConsole.versionCodes],['1.4.2','74','74']);
 assert.deepEqual([android.playConsole.track,android.playConsole.status],['production','completed']);
 assert.equal(new URL(android.url).searchParams.get('id'),'com.pifl.pipi.draw');
 for(const m of Object.values(android.publicListing.markets)) { assert.equal(m.version,'1.4.2'); assert.equal(new URL(m.url).searchParams.get('id'),'com.pifl.pipi.draw'); }
 assert.ok(new Date(android.publicListing.observedAt)>new Date(android.playConsole.publishedKST.replace(' ','T')+':00+09:00'),'seen in public after it was published');
 const card=archiveReleaseCards.find(c=>c.releases.some(x=>x.id===android.id));
 assert.deepEqual(card.releases.map(x=>[x.platform,x.publication.date]),[['android','2026-12-26']]);
 assert.equal(versions('pipi-draw','ios','1.4.2').length,0);
 // The earlier Android 1.4.1 record keeps its own date and source.
 assert.deepEqual(versions('pipi-draw','android','1.4.1').map(e=>[e.publication.date,e.contentEvidence.url]),[['2026-12-23','/archive-late-releases-20261224.json']]);
 for(const [country,lang] of [['KR','ko'],['JP','ja'],['US','en']]) assert.equal(android.publicListing.markets[country].releaseNotesLanguage,lang);
 const {title,summary}=publicArchiveEvents.find(e=>e.id===android.id);
 // The listing's own update day matches the receipt in every market.
 for(const c of ['KR','JP']) assert.equal(android.publicListing.markets[c].updated.match(/\d+/g).join('-'),android.listingUpdated);
 assert.equal(android.publicListing.markets.US.updated,'Dec 26, 2026');
 assert.deepEqual(title,{ko:'변환권 구매 결과를 구매 창에서 바로 알려 줘요',ja:'変換チケットの購入結果を購入画面でお知らせ',en:'Purchase results inside the purchase sheet'});
 // Restore Purchases is an iOS-only change, and the age check applies only when the store asks for it.
 // Ads are turned off, not matched to an age: wording like 'adjust ads' must not come back.
 for(const lang of ['ko','ja','en']) for(const s of [summary[lang],android.releaseNotes[lang]]) assert.doesNotMatch(s,/맞춰|맞춘|調整|adjust|tailor/);
 assert.match(android.releaseNotesRevision.previousReleaseNotes.ko,/맞춰요/,'the first public wording stays on record');
 for(const lang of ['ko','ja','en']) assert.doesNotMatch(summary[lang],/복원|復元|[Rr]estore|iOS|모든 지역|すべての地域|all regions|every/);
 for(const [lang,terms] of Object.entries({
  ko:['지급 완료','승인 대기','오류 안내','구매 창 안에 바로','승인되는 대로 자동으로','법에 따라 스토어가 연령 확인 대상이라고 알려 주면(일부 지역)','18세 미만이거나','외부 광고를 띄우지 않고','13세 미만은 AI 기능과 변환권 구매를 쓸 수 없어요'],
  ja:['受け取り完了','承認待ち','エラーのお知らせ','購入画面の中に','承認されしだい自動で','法律にもとづき、ストアが年齢確認の対象と知らせた場合（一部の地域）','18歳未満または','他社の広告を表示せず','13歳未満はAI機能と変換チケットの購入を利用できません'],
  en:['onfirmations, pending approvals and errors','inside the purchase sheet','waiting for approval','arrives automatically once it’s approved','f your app store says the law requires an age check','no third-party ads','no AI features or conversion pack purchases under 13'],
 })) for(const term of terms) {
  assert.ok(summary[lang].includes(term),lang+' card '+term);
  assert.ok(android.releaseNotes[lang].replace(/'/g,'’').includes(term),lang+' notes '+term);
 }
 // Android moved on to 2.0.0 on Dec 31; this record keeps its own day of reading.
 assert.equal(publicArchiveEvents.find(e=>e.id===android.id).observedAt,observedAt);
});
test('Photo Outlines Android 2.0.0: an Android-only card dated by Play Console, not by the day the listing shows',()=>{
 const {observedAt,android}=JSON.parse(read('public/archive-draw-android-200-20261231.json'));
 assert.deepEqual([android.version,android.build,...android.playConsole.versionCodes],['2.0.0','79','79']);
 assert.deepEqual([android.playConsole.track,android.playConsole.status],['production','completed']);
 // Submitted Dec 30, published Dec 31 at 00:00 KST: the two days are different facts and both stay on record.
 assert.deepEqual([android.date,android.playConsole.publishedKST,android.listingUpdated],['2026-12-31','2026-12-31 00:00','2026-12-30']);
 assert.deepEqual(Object.values(android.publicListing.markets).map(m=>m.updated),['2026. 12. 30.','2026/12/30','Dec 30, 2026']);
 assert.ok(new Date(android.publicListing.observedAt)>new Date(android.playConsole.publishedKST.replace(' ','T')+':00+09:00'),'seen in public after it was published');
 for(const [country,lang] of [['KR','ko'],['JP','ja'],['US','en']]) {
  const m=android.publicListing.markets[country];
  assert.deepEqual([m.version,m.releaseNotesLanguage,new URL(m.url).searchParams.get('id')],['2.0.0',lang,'com.pifl.pipi.draw']);
 }
 const event=publicArchiveEvents.find(e=>e.id===android.id), {title,summary}=event;
 assert.equal(event.storeUpdated,'2026-12-30');
 assert.deepEqual(archiveReleaseCards.find(c=>c.releases.some(x=>x.id===android.id)).releases.map(x=>[x.platform,x.publication.date]),[['android','2026-12-31']]);
 assert.equal(versions('pipi-draw','ios','2.0.0').length,0);
 assert.deepEqual(liveApps.find(a=>a.slug==='pipi-draw').release.android,{version:'2.0.0',updated:android.date,checkedAt:observedAt});
 assert.deepEqual(title,{ko:'무료 그리기 가이드 12편과 레이어가 생겼어요',ja:'無料の「お絵かきガイド」12種類とレイヤーが登場',en:'12 free drawing guides, plus layers'});
 // Every fact on the card is in the store notes; the wording may differ.
 for(const [lang,terms] of Object.entries({
  ko:[['고양이·강아지 같은 동물부터 얼굴·전신·손까지 12편'],['무료'],['연필로 뼈대를 잡고, 펜으로 긋고, 연필 선을 숨긴 뒤 색을 칠'],['AI 변환 횟수는 쓰지 않아요'],['레이어'],['선과 색을 따로'],['접이식 폰을 펼친 화면']],
  ja:[['ネコや子犬などの動物から、顔・全身・手まで12種類'],['無料'],['鉛筆で骨組みをとり、ペンで描いて、鉛筆の線をかくし'],['AI変換の回数は使いません'],['レイヤー'],['線と色を分けて描け'],['折りたたみスマートフォンを開いた画面']],
  en:[['animals like a cat and a puppy'],['full-body figures and hands'],['ketch in pencil, ink it, hide the pencil, then add color'],['no AI conversions used'],['ayers'],['on unfolded foldable phones']],
 })) for(const [term] of terms) {
  assert.ok(summary[lang].includes(term),lang+' card '+term);
  assert.ok(android.releaseNotes[lang].replaceAll(' · ','·').includes(term),lang+' notes '+term);
 }
 // No promise of better drawing, no plan to sell guides, no phone model names, and nothing about iPhone yet.
 for(const lang of ['ko','ja','en']) assert.doesNotMatch(title[lang]+summary[lang],/실력|늘어|上達|うまく|improve|better at|유료|有料|paid|Fold\b|Flip\b|Duo|iOS|iPhone|iPad|모든 기기|すべての端末|every device|all devices/i);
});
test('Skylayer 1.3.0: one card for both stores, and every fact on it is in the notes of both',()=>{
 const {releases}=JSON.parse(read('public/archive-sky-ios-130-20261231.json')), ios=releases['pipi-sky-ios-130-20261231'];
 const android=JSON.parse(read('public/archive-company-audit-20261230.json')).releases['pipi-sky-android-130-20261228'];
 const card=archiveReleaseCards.find(c=>c.id==='pipi-sky-shared-1.3.0');
 assert.deepEqual(card.releases.map(r=>[r.platform,r.publication.date,r.publication.basis]),[['ios','2026-12-31','ios-released-kst'],['android','2026-12-28','play-console-published']]);
 assert.deepEqual([ios.title,ios.summary],[android.title,android.summary]);
 assert.deepEqual(Object.keys(ios.markets).sort(),['JP','KR','US']);
 for(const m of Object.values(ios.markets)) assert.deepEqual([m.appId,m.bundleId,m.version,m.releaseTimestamp],[6797726159,'com.pifl.pipi.sky','1.3.0',ios.timestamp]);
 // Apple's lookup carries no build number, so the App Store record claims none.
 assert.equal(card.releases[0].build,undefined);
 // Google Play lists the changes with bullets. Korean and Japanese are the same text; the English Play notes are shorter.
 const plain=t=>t.trim().replace(/^• /gm,'');
 for(const c of ['KR','JP']) assert.equal(ios.markets[c].releaseNotes.trim(),plain(android.markets[c].releaseNotes));
 for(const m of [ios.markets.US,android.markets.US]) for(const fact of ['up to three skies','The distance between is skipped, not flown','"My sky"','scarf','your phone vibrates only when the plane is in cloud']) assert.ok(m.releaseNotes.includes(fact),fact);
});
test('Haru 1.7.0: one card for both stores, and the App Store record repeats the notes Google Play served',()=>{
 const ios=JSON.parse(read('public/archive-haru-releases-20261231.json')).releases['haru-ios-170-20261231'];
 const android=JSON.parse(read('public/archive-company-audit-20261230.json')).releases['haru-android-170-20261230'];
 const card=archiveReleaseCards.find(c=>c.id==='haru-shared-1.7.0');
 assert.deepEqual(card.releases.map(r=>[r.platform,r.publication.date,r.publication.basis]),[['ios','2026-12-31','ios-released-kst'],['android','2026-12-30','play-console-published']]);
 assert.deepEqual([ios.title,ios.summary],[android.title,android.summary]);
 for(const c of ['KR','JP','US']) {
  assert.deepEqual([ios.markets[c].version,ios.markets[c].releaseTimestamp],['1.7.0',ios.timestamp]);
  assert.equal(ios.markets[c].releaseNotes,android.markets[c].releaseNotes.trim());
 }
});
test('Haru 1.6.0 and 1.5.1: one card each, with the date and source of each store',()=>{
 const byCard=id=>archiveReleaseCards.find(c=>c.id===id).releases.map(r=>[r.platform,r.publication.date,r.publication.basis]);
 const proof=JSON.parse(read('public/archive-haru-releases-20261229.json'));
 for(const [v,ios,android] of [['1.6.0','2026-12-29','2026-12-28'],['1.5.1','2026-12-27','2026-12-26']]) {
  assert.deepEqual(byCard(`haru-shared-${v}`),[['ios',ios,'ios-released-kst'],['android',android,'play-first-observed']]);
  for(const e of versions('haru','ios',v).concat(versions('haru','android',v))) {
   const r=proof.releases[e.id];
   assert.ok(Object.values(r.markets).every(m=>m.version===v&&m.releaseNotes.trim()));assert.equal(e.region,'KR · JP · US');
   if(e.platform==='ios')assert.ok(Object.values(r.markets).every(m=>m.releaseTimestamp===e.publication.timestamp));
  }
 }
 // Play records are held back only where the store checks ages.
 assert.match(versions('haru','ios','1.5.1')[0].summary.ko,/일부 지역.*플레이 기록을 보내지 않아요/);
});
test('KanaSprout 1.1.4: one card for identical store notes, each store with its own date and source',()=>{
 const mine=publicArchiveEvents.filter(e=>e.app==='pipi-hello'&&e.version==='1.1.4');
 assert.deepEqual(mine.map(e=>[e.platform,e.publication.date,e.region]).sort(),[['android','2026-12-30','KR · JP · US'],['ios','2026-12-28','KR · JP · US']]);
 const {android}=JSON.parse(read('public/archive-hello-android-114-20261230.json')), apple=JSON.parse(read('public/archive-hello-ios-114-20261228.json')).ios;
 for(const [c,lang] of [['KR','ko'],['JP','ja'],['US','en']]) assert.equal(apple[c].releaseNotes,android.releaseNotes[lang],c+': the shared card rests on identical notes');
 assert.deepEqual(archiveReleaseCards.find(c=>c.id==='pipi-hello-shared-1.1.4').releases.map(r=>r.platform),['ios','android']);
 // The listing date is the day it was submitted; Play Console has the publication day after the review.
 assert.deepEqual([android.listingUpdated,android.date],['2026-12-28','2026-12-30']);
 for(const c of ['KR','JP']) assert.equal(android.publicListing.markets[c].updated.match(/\d+/g).join('-'),android.listingUpdated);
 assert.equal(android.publicListing.markets.US.updated,'Dec 28, 2026');
 // "Restored" only on the store's confirmation; the retry line is only for a missing answer.
 for(const {summary} of mine) {assert.match(summary.ko,/확인했을 때만.*답을 받지 못했을 때/);assert.match(summary.ja,/確認できたときだけ.*回答を得られなかったとき/);assert.match(summary.en,/only when the app store confirms it.*when it can't check/);}
});
test('KanaSprout 1.1.3: one card for identical store notes, each store with its own date and source',()=>{
 const mine=publicArchiveEvents.filter(e=>e.app==='pipi-hello'&&e.version==='1.1.3');
 assert.deepEqual(mine.map(e=>[e.platform,e.publication.date,e.region]).sort(),[['android','2026-12-26','KR · JP · US'],['ios','2026-12-27','KR · JP · US']]);
 const play=JSON.parse(read('public/archive-hello-android-113-20261226.json')).releases['pipi-hello-android-113-20261226'].markets, apple=JSON.parse(read('public/archive-hello-ios-113-20261227.json')).ios;
 for(const c of ['KR','JP','US']) assert.equal(apple[c].releaseNotes,play[c].releaseNotes,c+': the shared card rests on identical notes');
 assert.deepEqual(archiveReleaseCards.find(c=>c.id==='pipi-hello-shared-1.1.3').releases.map(r=>r.platform),['ios','android']);
 // The check runs only where the law requires it, and it changes nothing in the app.
 for(const {summary} of mine) {assert.match(summary.ko,/해당하는 지역에서만.*그대로/);assert.match(summary.ja,/対象の地域だけ.*変わらず/);assert.match(summary.en,/only in those regions.*stay the same/);}
});
test('KanaSprout 1.1.2: one card for identical store notes, each store with its own date and source',()=>{
 const mine=publicArchiveEvents.filter(e=>e.app==='pipi-hello'&&e.version==='1.1.2');
 assert.deepEqual(mine.map(e=>[e.platform,e.publication.date,e.region]).sort(),[['android','2026-12-24','KR · JP · US'],['ios','2026-12-24','KR · JP · US']]);
 const play=JSON.parse(read('public/archive-hello-android-112-20261224.json')).releases['pipi-hello-android-112-20261224'].markets, apple=JSON.parse(read('public/archive-hello-ios-112-20261226.json')).ios;
 for(const c of ['KR','JP','US']) assert.equal(apple[c].releaseNotes,play[c].releaseNotes,c+': the shared card rests on identical notes');
 const ios=mine.find(e=>e.platform==='ios');
 assert.deepEqual(ios.publication,{date:'2026-12-24',basis:'ios-released-kst',timestamp:apple.KR.releaseTimestamp});
 assert.deepEqual(archiveReleaseCards.find(c=>c.id==='pipi-hello-shared-1.1.2').releases.map(r=>r.platform),['ios','android']);
 // Picture books exist in the Korean and Japanese editions only.
 assert.match(ios.summary.ko,/그림책/);assert.match(ios.summary.ja,/絵本/);assert.doesNotMatch(ios.summary.en,/book/i);
});

test('Hanpok has its nine public releases, Android only, under the name each one was published with',()=>{
 const mine=publicArchiveEvents.filter(e=>e.app==='gathering-scroll');
 assert.deepEqual(mine.map(e=>[e.platform,e.version,e.publication.date]),[['android','1.4.0','2026-12-31'],['android','1.3.4','2026-12-28'],['android','1.3.2','2026-12-25'],['android','1.3.3','2026-12-25'],['android','1.3.0','2026-12-24'],['android','1.3.1','2026-12-24'],['android','1.2.0','2026-12-23'],['android','1.1.0','2026-12-22'],['android','1.0.0','2026-11-19']]);
 // Only new weeks change, in 1.2.0 the quilt and in 1.3.0 every style; both records say earlier postcards stay as they were.
 for(const [lang,kept] of Object.entries({ko:/이미 만든 엽서는 그대로/,ja:/これまでの絵はがきはそのまま/,en:/postcards you already have stay as they are/})) for(const e of mine.filter(e=>['1.2.0','1.3.0'].includes(e.version))) assert.match(e.summary[lang],kept,lang+' '+e.version);
 assert.ok(liveApps.some(a=>a.slug==='gathering-scroll'&&!a.stores.ios));
 // Each receipt since 1.1.0 is three listings, each read in its own country and language, all of the same day.
 for(const e of mine.filter(e=>e.version!=='1.0.0')) {
  const {markets}=JSON.parse(read('public'+e.contentEvidence.url)).releases[e.id];
  assert.deepEqual(Object.keys(markets).sort(),['JP','KR','US'],e.id);
  for(const [region,hl,script] of [['KR','ko',/[가-힣]/],['JP','ja',/[ぁ-んァ-ヶ]/],['US','en',/[a-z]{3}/i]]) {
   const m=markets[region], url=new URL(m.url);
   assert.equal(url.origin+url.pathname,'https://play.google.com/store/apps/details',e.id);
   assert.equal(m.name,{KR:'한 폭: 그림일기 엽서',JP:'一幅 — 絵日記はがき',US:'Hanpok: Picture Diary Postcard'}[region],`${e.id} ${region}`);
   assert.deepEqual([url.searchParams.get('id'),url.searchParams.get('gl'),url.searchParams.get('hl')],['com.pifl.pipi.gathering',region,hl],e.id);
   assert.deepEqual([m.version,m.listingUpdated],[e.version,e.publication.date],`${e.id} ${region}`);
   assert.match(m.releaseNotes,script,`${e.id} ${region}`);
  }
 }
 // The first receipt has a shape of its own: the console's notes and one public listing.
 const first=JSON.parse(read('public'+mine.at(-1).contentEvidence.url)), listing=new URL(first.publicListing.markets.KR.url);
 assert.deepEqual([first.id,first.version,first.date],[mine.at(-1).id,'1.0.0','2026-11-19']);
 for(const url of [listing,new URL(first.url)]) assert.deepEqual([url.origin+url.pathname,url.searchParams.get('id')],['https://play.google.com/store/apps/details','com.pifl.pipi.gathering']);
 assert.deepEqual([listing.searchParams.get('gl'),listing.searchParams.get('hl')],['KR','ko']);
 assert.equal(first.publicListing.markets.KR.name,'모임 한 폭');
 // No two versions share their notes, in any language; and 1.3.4's are the ones about the age range.
 const notes=[...Object.values(first.releaseNotes),...mine.filter(e=>e.version!=='1.0.0').flatMap(e=>Object.values(JSON.parse(read('public'+e.contentEvidence.url)).releases[e.id].markets).map(m=>m.releaseNotes))];
 assert.equal(new Set(notes).size,mine.length*3);
 const notesOf=e=>e.version==='1.0.0'?first.releaseNotes:Object.fromEntries(Object.entries({ko:'KR',ja:'JP',en:'US'}).map(([lang,region])=>[lang,JSON.parse(read('public'+e.contentEvidence.url)).releases[e.id].markets[region].releaseNotes]));
 for(const [lang,age] of Object.entries({ko:/연령대/,ja:/年齢層/,en:/age range/})) for(const e of mine) assert.equal(age.test(notesOf(e)[lang]),e.version==='1.3.4',lang+' '+e.version);
 const names={ko:['한 폭: 그림일기 엽서','모임 한 폭'],ja:['一幅 — 絵日記はがき','集いの一幅'],en:['Hanpok: Picture Diary Postcard','Gathering Scroll']};
 for(const [lang,[name,former]] of Object.entries(names)) {
  assert.ok(mine.at(-1).summary[lang].includes(former),lang+' first release keeps its old name');
  const html=read(`dist/${lang}/archive/index.html`);
  for(const e of mine) assert.ok(html.includes(`data-event-id="${e.id}"`),e.id);
  // The picker shows the short name; the Japanese listing name uses an em dash, not a colon.
  const button=html.match(/<button\b[^>]*data-app-toggle="gathering-scroll"[^>]*>[\s\S]*?<\/button>/)[0];
  assert.ok(button.includes(`aria-label="${name}"`),lang);
  assert.match(button,new RegExp(`<span[^>]*>${name.split(/[:]| — /)[0]}</span>`),lang);
 }
});
test('Hanpok 1.4.0: three of the nine styles, what moves to a new phone, and the new picture in its own language',()=>{
 const e=publicArchiveEvents.find(e=>e.id==='gathering-scroll-android-140-20261231'), {markets}=JSON.parse(read('public'+e.contentEvidence.url)).releases[e.id];
 const told={
  ko:{region:'KR',crafts:[/종이오리기/,/가몬/,/청백 타일/],three:/^세 가지 그림체/,intro:/아홉 가지 그림체 중 세 가지/,shot:/^세 가지 그림체/,moves:/저장한 엽서와 완성한 모임/,all:/모든 그림체|아홉 가지 (모두|그림체에서)/},
  ja:{region:'JP',crafts:[/剪紙/,/家紋/,/青い絵タイル/],three:/^三つの画風/,intro:/九つの画風のうち三つ/,shot:/^三つの画風/,moves:/保存した絵はがきと完成した集いの一幅/,all:/すべての画風|九つの画風(すべて|で)/},
  en:{region:'US',crafts:[/paper-cut/i,/kamon/i,/blue tiles/i],three:/^Three of the styles/,intro:/three of the nine styles/,shot:/^Three of the styles/,moves:/saved postcards and finished (gathering )?scrolls/,all:/(all|every|each)( of the)? (nine )?styles?/i},
 };
 const pictures=new Set();
 for(const [lang,t] of Object.entries(told)) {
  // The card says what the published notes say: the three crafts, and that only pieces in use go along.
  for(const text of [markets[t.region].releaseNotes,e.summary[lang]]) {for(const craft of t.crafts) assert.match(text,craft,lang);assert.match(text,t.moves,lang);}
  assert.match(e.summary[lang],t.three,lang);assert.doesNotMatch(e.title[lang]+e.summary[lang],t.all,lang);
  const landing=apps['gathering-scroll'].content[lang], shot=landing.shots[2];
  assert.equal(shot.file,'handmade-140',lang);assert.match(shot.desc,t.shot,lang);assert.match(landing.lede,t.intro,lang);
  const shown=[...read(`dist/${lang}/apps/gathering-scroll/index.html`).matchAll(/<img class="app-shot-img" src="([^"]*)"/g)].map(m=>m[1]);
  assert.deepEqual(shown,landing.shots.map(s=>`/assets/apps/gathering-scroll/${lang}/${s.file}.webp`),lang);
  pictures.add(createHash('sha256').update(readFileSync(new URL(`../public${shown[2]}`,import.meta.url))).digest('hex'));
 }
 assert.equal(pictures.size,3,'each language has a picture of its own');
 assert.doesNotMatch(apps['gathering-scroll'].content.en.features.map(f=>f.desc).join(' '),/Save everything/);
});
// 2026-12-24: a Focus iOS release was filed under pipi-bp, so BP Diary showed a voyage game it never had.
test('every archive record links to the store page of the app it is filed under',()=>{
 const idOf=url=>new URL(url).searchParams.get('id') ?? url.match(/\/id(\d+)/)?.[1];
 let checked=0;
 for(const e of publicArchiveEvents) {
  const own=apps[e.app]?.stores?.[e.platform];
  assert.ok(own,`${e.id}: ${e.app} is not on ${e.platform}`);
  assert.equal(idOf(e.url),idOf(own),e.id);
  checked++;
 }
 assert.equal(checked,publicArchiveEvents.length);
});
test('BP Diary has its six public Android releases, and Focus keeps its own iOS 1.3.0',()=>{
 const mine=publicArchiveEvents.filter(e=>e.app==='pipi-bp');
 assert.deepEqual(mine.map(e=>[e.platform,e.version,e.publication.date]),[['android','1.1.4','2026-12-29'],['android','1.1.3','2026-12-24'],['android','1.1.2','2026-12-23'],['android','1.1.1','2026-12-21'],['android','1.1.0','2026-11-24'],['android','1.0.0','2026-11-05']]);
 assert.deepEqual(apps['pipi-bp'].release.android,{version:'1.1.4',updated:'2026-12-29',checkedAt:'2026-12-29'});
 // Readings from other apps are not offered in the EU/EEA, the UK or Switzerland; every language says so.
 for(const [lang,limit] of Object.entries({ko:/EU·EEA와 영국, 스위스에서는 제공하지 않아요/,ja:/EU・EEA、英国、スイスでは利用できません/,en:/except in the EU\/EEA, the UK and Switzerland/})) assert.match(mine[2].summary[lang],limit,lang);
 // 1.1.4: the age check is limited to the regions whose law asks for it, and readings are never held back.
 for(const [lang,[limited,same]] of Object.entries({ko:[/법이 요구하는 일부 지역/,/혈압 기록과 다른 기능은 결과와 관계없이/],ja:[/法律で求められる一部の地域/,/血圧の記録やそのほかの機能は、確認の結果にかかわらず/],en:[/some regions where the law requires it/,/Logging readings and every other feature work the same/]})) for(const re of [limited,same]) assert.match(mine[0].summary[lang],re,lang);
 assert.ok(publicArchiveEvents.some(e=>e.app==='pipi-focus'&&e.platform==='ios'&&e.version==='1.3.0'));
});
