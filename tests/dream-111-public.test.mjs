import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {publicArchiveEvents} from '../src/data/archive-public.mjs';

const receipt=JSON.parse(readFileSync('public/archive-dream-android-111-20261228.json','utf8'));
const [[id,release]]=Object.entries(receipt.releases);
const notes={
 KR:'8b7fbaf3eea9fd9cb5974f9088cf16c99aa0fcdb14b06189080f3c0d478d12d6',
 JP:'1e253314057e8b9a6cc3e27f26eb0f8b71ec7c499ddd465bc5a3e473b56b0178',
 US:'b918690f7bb64a7d040f3276a2076b05fb97e219f2b8fc4e18b78e5f9404d6ba',
};

test('Yesternight 1.1.1 is its own Android record, above 1.1.0 and 1.0.1',()=>{
 const mine=publicArchiveEvents.filter(e=>e.app==='pipi-dream');
 assert.deepEqual(mine.slice(0,3).map(e=>[e.platform,e.version,e.publication.date]),[['android','1.1.1','2026-12-28'],['android','1.1.0','2026-12-24'],['android','1.0.1','2026-12-23']]);
 const [event]=mine;
 assert.equal(event.id,id);
 assert.equal(event.contentEvidence.url,'/archive-dream-android-111-20261228.json');
 // The check is limited to the regions whose law asks for it, and what stays on the phone is said, in every language.
 for(const [lang,limited] of Object.entries({ko:/법이 요구하는 일부 지역/,ja:/法律で求められる一部の地域/,en:/some regions where the law requires it/})) assert.match(event.summary[lang],limited,lang);
 for(const [lang,kept] of Object.entries({ko:/확인 결과는 휴대폰에 남겨요/,ja:/確認の結果はスマホに残します/,en:/keeps the result on your phone/})) assert.match(event.summary[lang],kept,lang);
});

test('the receipt quotes three public listings of one version',()=>{
 for(const [region,hl,name] of [['KR','ko','간밤: 말로 남기는 꿈 일기'],['JP','ja','ゆうべ：話して残す夢日記'],['US','en','Yesternight: Dream Journal']]) {
  const m=release.markets[region],url=new URL(m.url);
  assert.deepEqual([url.searchParams.get('id'),url.searchParams.get('gl'),url.searchParams.get('hl')],['com.pifl.pipi.dream',region,hl]);
  assert.deepEqual([m.version,m.listingUpdated,m.name],['1.1.1','2026-12-28',name]);
  assert.equal(createHash('sha256').update(m.releaseNotes).digest('hex'),notes[region]);
 }
});
