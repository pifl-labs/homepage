import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {apps} from '../src/data/apps.ts';

const store=JSON.parse(readFileSync(new URL('../public/archive-store-check-20261224.json',import.meta.url),'utf8'));
const focus=apps['pipi-focus'], sky=apps['pipi-sky'];

// The app gives one treasure per 25 minutes of completed focus and carries the rest over. A five-minute session earns none by itself.
for(const [lang,{perSession,rule}] of Object.entries({
 ko:{perSession:/(세션|항해)(을|를)? ?(끝낼|완주할|마칠) 때마다|(세션|항해)마다/,rule:/완주한 집중 시간이 25분 쌓일 때마다 보물/},
 ja:{perSession:/(セッション|航海)(を(終える|完走する)たび|ごとに)/,rule:/完走した集中時間が25分たまるごとに宝物/},
 en:{perSession:/(every|each) (session|voyage)/i,rule:/every 25 minutes of completed focus/i},
})) test(`${lang}: Focus says treasure comes from 25 minutes of completed focus, never from each session or voyage`,()=>{
 const c=focus.content[lang];
 assert.doesNotMatch(JSON.stringify(c),perSession);
 assert.match(c.lede,rule);
 assert.match(c.shots.find(s=>s.file==='treasure').desc,rule);
});

for(const [lang,terms] of Object.entries({
 ko:{card:['상자','여섯 단계','전설의 기함','물 위를 끌어','타이머는 그대로'],notes:['여섯 단계','전설의 기함','타이머는 그대로']},
 ja:{card:['木箱','6段階','伝説の旗艦','水面をなぞって','タイマーは止まりません'],notes:['6段階','伝説の旗艦','タイマーは止まりません']},
 en:{card:['Crates','six stages','Legendary Flagship','Drag on the water','timer keeps running'],notes:['six stages','Legendary Flagship','timer keeps running']},
})) test(`${lang}: the ship card repeats the public iOS 1.3.0 notes, and Google Play names the same final ship`,()=>{
 const card=focus.content[lang].features[2], notes=store.ios['pipi-focus'].markets[{ko:'KR',ja:'JP',en:'US'}[lang]].releaseNotes;
 assert.equal(card.icon,'fa-ship');
 for(const t of terms.card) assert.ok(card.desc.includes(t),t);
 for(const t of terms.notes) assert.ok(notes.includes(t),'iOS notes: '+t);
 assert.ok(store.android['pipi-focus'].markets[{ko:'KR',ja:'JP',en:'US'}[lang]].releaseNotes.includes(terms.notes[1]),'Play notes: '+terms.notes[1]);
 // The app calls its collection rewards medals. It has nothing named achievements.
 assert.doesNotMatch(JSON.stringify(focus.content[lang]),/업적|実績|achievement/i);
 assert.match(card.desc,/훈장|勲章|medals/);
 assert.equal(focus.release.ios.version,focus.release.android.version,'no store label needed');
});

// The plane shipped in 1.2.0. Until iOS has it, the card must name Android; once iOS has it, the label is wrong and must go.
const atLeast=(v,min)=>v.split('.').map(Number).reduce((r,n,i)=>r||Math.sign(n-min[i]),0)>=0;
for(const lang of ['ko','ja','en']) test(`${lang}: the Skylayer plane card names the store that has it`,()=>{
 const cards=sky.content[lang].features;
 assert.deepEqual(cards.map(c=>c.icon),['fa-cloud','fa-route','fa-moon','fa-plane']);
 assert.ok(atLeast(sky.release.android.version,[1,2,0]));
 assert.equal(cards[3].desc.includes('Android 1.2.0'),!atLeast(sky.release.ios.version,[1,2,0]),'drop the Android label when iOS reaches 1.2.0');
});
