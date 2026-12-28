import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
const media=JSON.parse(readFileSync(new URL('../src/data/app-submission-media.json',import.meta.url)));
// Dialogos 1.1.5 (25) is public (2026-12-26 receipt): App Store Connect was read, so every image names its App Store asset URL.
const dialogos115=JSON.parse(readFileSync(new URL('../docs/release/dialogos-115-listing-media-20261226.json',import.meta.url))).listingMedia;
// Korean Bridge 1.2.2 (31): App Store Connect was not read, so its images name the committed pipi-bridge screenshots they were
// made from (pinned to the release commit), one per page language. Only sources listed in that receipt may do so.
const bridge122=JSON.parse(readFileSync(new URL('../docs/release/bridge-122-listing-media-20261221.json',import.meta.url))).listingMedia;
// Hangul Voyage 1.5.2 (40) is public (2026-12-26 receipt): new listing images, each with its App Store asset URL.
const voyage152=JSON.parse(readFileSync(new URL('../docs/release/voyage-152-listing-media-20261226.json',import.meta.url))).listingMedia;
const each=v=>typeof v==='string'?[v]:Object.values(v);
test('submission images have exact official sources, localized labels and no invented build capture claim',()=>{
 assert.equal(Object.keys(media).length,12);
 assert.equal(media['pipi-sky'],undefined);
 assert.equal(media['pipi-legion'],undefined);
 for(const [slug,item] of Object.entries(media)){
  assert.match(item.source,/^https:\/\/appstoreconnect.apple.com\/apps\/\d+\/distribution\/ios\/version\//);
  assert.equal(item.buildVisualVerified,false);
  for(const shot of item.shots){
   if(slug==='pipi-bridge'){
    assert.deepEqual(Object.keys(shot.src),['ko','ja','en']);assert.deepEqual(Object.keys(shot.source),['ko','ja','en']);
   }else assert.match(shot.source,/^https:\/\/is\d-ssl.mzstatic.com\//);
   for(const src of each(shot.src))assert.ok(existsSync(new URL('../public'+src,import.meta.url)),`${slug}: missing image`);
   for(const lang of ['ko','ja','en'])assert.ok(shot.label[lang]);
  }
 }
 // Every record matches the 2026-11-02 App Store Connect listing snapshot: version (build), review state, image sources.
 // Dialogos follows its newest receipt: 1.1.5 (25), public, read from App Store Connect on 2026-12-26.
 const current=JSON.parse(readFileSync(new URL('../docs/release/homepage-app-audit-20261102.json',import.meta.url))).apps;
 // Korean Bridge follows its own: 1.2.2 (31), public on both stores. So does Hangul Voyage: 1.5.2 (40).
 const later={dialogos:dialogos115,'pipi-bridge':bridge122,'pipi-word-voyage':voyage152};
 const token=u=>u.match(/\/thumb\/([^/]+)\//)[1];
 for(const [slug,item] of Object.entries(media)){
  const seen=later[slug]??current.find(a=>a.slug===slug).listingMedia;
  assert.equal(item.version,`${seen.version} (${seen.build})`,slug);
  assert.equal(item.pending,seen.pending??seen.state!=='READY_FOR_DISTRIBUTION',slug);
  if(seen.shotSources)assert.deepEqual(item.shots.map(s=>s.source),seen.shotSources,slug);
  else assert.deepEqual(item.shots.map(s=>token(s.source)),seen.firstThree.map(token),slug);
 }
 assert.equal(media['pipi-sudoku'].pending,false,'Sudoku iOS 1.0.2 is public');
 for(const slug of ['pipi-tide','kkachi'])assert.equal(media[slug].pending,true,`${slug} iOS is still in review`);
 assert.equal(media.dialogos.pending,false,'Dialogos iOS 1.1.5 (25) is public');
 assert.equal(media['pipi-word-voyage'].pending,false,'Hangul Voyage iOS 1.5.2 (40) is public');
});
