import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {publicArchiveEvents} from '../src/data/archive-public.mjs';

const receipt=JSON.parse(readFileSync('public/archive-spend-android-101-20261228.json','utf8'));
const [[id,release]]=Object.entries(receipt.releases);
const notes={
 KR:'24a2f81e1c44a416f222c19f225ee8dbee726594218b5c9721c77a60af6c6e9c',
 JP:'b96935b18fc6a5c1367cc6e2c603ad10cc9797cc9d50f5f29a24bb2b43506791',
 US:'dacd28c312b86157f92d4857c710dad96ff2a926e660e1501d7571c5c0376c78',
};

test('Spending Log 1.0.1 is its own Android record, next to 1.0.0',()=>{
 const mine=publicArchiveEvents.filter(e=>e.app==='pipi-spend');
 assert.deepEqual(mine.map(e=>[e.platform,e.version,e.publication.date]),[['android','1.0.1','2026-12-28'],['android','1.0.0','2026-11-03']]);
 const [event]=mine;
 assert.equal(event.id,id);
 assert.equal(event.contentEvidence.url,'/archive-spend-android-101-20261228.json');
 // The age check is limited to the regions whose law asks for it, in every language.
 for(const [lang,limited] of Object.entries({ko:/법이 요구하는 일부 지역/,ja:/法律で求められる一部の地域/,en:/some regions where the law requires it/})) assert.match(event.summary[lang],limited,lang);
 // A passed day starts next month, so the card must not promise that every change keeps the month.
 for(const [lang,narrow] of Object.entries({ko:/아직 남은 그달 기록/,ja:/その月にまだ残っている記録/,en:/still due that month/})) assert.match(event.summary[lang],narrow,lang);
});

test('the receipt quotes three public listings of one version',()=>{
 for(const [region,hl,name] of [['KR','ko','가계부: 매일 지출 기록'],['JP','ja','家計簿：毎日の支出記録'],['US','en','Spending Log: Expense Tracker']]) {
  const m=release.markets[region],url=new URL(m.url);
  assert.deepEqual([url.searchParams.get('id'),url.searchParams.get('gl'),url.searchParams.get('hl')],['com.pifl.pipi.spend',region,hl]);
  assert.deepEqual([m.name,m.version,m.listingUpdated],[name,'1.0.1','2026-12-28']);
  // The quoted notes, as read from the public page.
  assert.equal(createHash('sha256').update(m.releaseNotes).digest('hex'),notes[region],region);
 }
});

for(const lang of ['ko','ja','en']) test(`${lang}: the app page and the archive show 1.0.1, Android only`,()=>{
 const page=readFileSync(`dist/${lang}/apps/pipi-spend/index.html`,'utf8').match(/<main[\s\S]*?<\/main>/)[0],archive=readFileSync(`dist/${lang}/archive/index.html`,'utf8');
 assert.match(page,/Android v1\.0\.1</);
 assert.match(page,/<time datetime="2026-12-28"/);
 assert.doesNotMatch(page,/apps\.apple\.com/);
 assert.ok(archive.includes(publicArchiveEvents.find(e=>e.id===id).title[lang]));
});
