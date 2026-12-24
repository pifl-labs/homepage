import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {publicArchiveEvidence,publicArchiveEvents} from '../src/data/archive-public.mjs';
import {archiveReleaseCards} from '../src/data/archive-release-cards.mjs';
import proof from '../public/archive-late-releases-20261224.json' with {type:'json'};

test('December 24 audit adds nine distinct public platform versions without guesswork', () => {
 const expected=[
  ['pipi-bridge','ios','1.2.3','2026-12-24'],
  ['pipi-sky','ios','1.1.4','2026-12-22'],
  ['pipi-sky','ios','1.2.0','2026-12-24'],
  ['haru','ios','1.4.6','2026-12-24'],
  ['haru','android','1.4.7','2026-12-24'],
  ['haru','android','1.5.0','2026-12-24'],
  ['pipi-draw','android','1.4.1','2026-12-23'],
  ['pipi-legion','android','1.2.2','2026-12-24'],
  ['pipi-legion','android','1.2.3','2026-12-24'],
 ];
 assert.equal(Object.keys(proof.releases).length,expected.length);
 for (const [app,platform,version,date] of expected) {
  const rows=publicArchiveEvents.filter(r=>r.app===app&&r.platform===platform&&r.version===version);
  assert.equal(rows.length,1,`${app} ${platform} ${version}`);
  const [row]=rows;
  const source=proof.releases[row.id];
  assert.equal(row.publication.date,date);
  assert.equal(row.publication.basis,source.basis);
  assert.equal(row.publication.timestamp,source.timestamp);
  assert.equal(row.region,Object.keys(source.markets).join(' · '));
  assert.ok(Object.values(source.markets).every(m=>m.version===version));
  assert.equal(row.contentEvidence.url,'/archive-late-releases-20261224.json');
  assert.deepEqual(Object.keys(row.title).sort(),['en','ja','ko']);
  assert.ok(Object.values(row.summary).every(s=>s.trim()));
  assert.equal(row.build,undefined);
 }
 assert.deepEqual(JSON.parse(readFileSync('public/archive-evidence.json','utf8')),publicArchiveEvidence);
});

test('Skylayer’s matching plane release is paired without erasing either storefront date',()=>{
 const card=archiveReleaseCards.find(c=>c.id==='pipi-sky-shared-1.2.0');
 assert.deepEqual(card.releases.map(r=>[r.platform,r.publication.date]),[
  ['ios','2026-12-24'],['android','2026-12-23'],
 ]);
 assert.ok(!publicArchiveEvents.some(r=>(r.app==='haru'&&r.platform==='ios'&&r.version==='1.5.0')||
   (r.app==='pipi-hello'&&r.platform==='ios'&&r.version==='1.1.2')||
   (r.app==='pipi-legion'&&r.platform==='ios'&&['1.2.0','1.2.3'].includes(r.version))));
});
