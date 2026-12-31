import draw140Store from '../public/archive-draw-140-20261222.json' with {type:'json'};
import dec23Store from '../public/archive-store-check-20261223.json' with {type:'json'};
import hanpok120Store from '../public/archive-hanpok-120-20261223.json' with {type:'json'};
import hanpok130Store from '../public/archive-hanpok-130-20261224.json' with {type:'json'};
import hanpok131Store from '../public/archive-hanpok-131-20261224.json' with {type:'json'};
import hanpok132Store from '../public/archive-hanpok-132-20261225.json' with {type:'json'};
import hanpok133Store from '../public/archive-hanpok-133-20261225.json' with {type:'json'};
import hanpok134Store from '../public/archive-hanpok-134-20261228.json' with {type:'json'};
import hanpok140Store from '../public/archive-hanpok-140-20261231.json' with {type:'json'};
import dream110Store from '../public/archive-dream-android-110-20261224.json' with {type:'json'};
import dream111Store from '../public/archive-dream-android-111-20261228.json' with {type:'json'};
import dec20Store from '../public/archive-store-check-20261220.json' with {type:'json'};
import haruDec29 from '../public/archive-haru-releases-20261229.json' with {type:'json'};
import haruDec31 from '../public/archive-haru-releases-20261231.json' with {type:'json'};
import sky130Store from '../public/archive-sky-ios-130-20261231.json' with {type:'json'};
import dec19Store from '../public/archive-store-check-20261219.json' with {type:'json'};
import tideStore from '../public/archive-tide-131-20261217.json' with {type:'json'};
import tide140IOSStore from '../public/archive-tide-ios-140-20261225.json' with {type:'json'};
import tide141IOSStore from '../public/archive-tide-ios-141-20261226.json' with {type:'json'};
import tide142IOSStore from '../public/archive-tide-ios-142-20261227.json' with {type:'json'};
import dec16Store from '../public/archive-store-check-20261216.json' with {type:'json'};
import dec13Store from '../public/archive-store-check-20261213.json' with {type:'json'};

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {apps,liveApps,displayVersion} from '../src/data/apps.ts';
import {archiveEvents,archiveApps,archiveCheckedAt} from '../src/data/archive.mjs';
import {publicArchiveEvidence} from '../src/data/archive-public.mjs';
import {refreshedEvents} from '../src/data/archive-refresh-20261117.mjs';
import {log1016Store,hello114IOSStore,hello114Store,refreshReceipt,packageFor,expectedRelease,androidDay,draw126,playReceipts,marketUpdates,sky100,haru100,laterStore,newestIOS,dialogos114Android,dialogos115Store,voyage152Store,voyage154Store,voyage156Store,voyage157Store,voyage156IOSStore,focus132Store,bridge124Store,draw200Store} from './helpers/release-sync-20261116.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('every live platform matches its independently rechecked public metadata',()=>{
 assert.equal(refreshReceipt.android.length,16);
 assert.equal(refreshReceipt.ios.KR.apps.length,11);
 for(const app of liveApps)for(const platform of ['ios','android'])if(app.stores[platform])assert.deepEqual(app.release[platform],expectedRelease(app.slug,platform),app.slug+'/'+platform);
 assert.equal(apps['pipi-hello'].release.ios.version,'1.1.4');
 assert.equal(apps['pipi-hello'].release.android.version,'1.1.4');
 assert.equal(displayVersion(apps['pipi-hello']),'1.1.4','both stores verified at the same version');
});
test('27 observation records retain independent public URLs, versions and date semantics',()=>{
 assert.equal(refreshedEvents.length,27);assert.equal(archiveCheckedAt,refreshReceipt.observedAt);
 for(const e of refreshedEvents){
  const row=e.platform==='ios'?refreshReceipt.ios.KR.apps.find(a=>a.bundleId===packageFor(e.app)):refreshReceipt.android.find(a=>a.package===packageFor(e.app));
  assert.ok(row);assert.equal(e.version,row.version);assert.equal(e.date,refreshReceipt.observedAt);assert.equal(e.kind,'observed');
  assert.equal(e.storeUpdated,e.platform==='ios'?row.currentVersionReleaseDate.slice(0,10):androidDay(row));
  assert.ok(['apps.apple.com','play.google.com'].includes(new URL(e.url).hostname));
  const actual=archiveEvents.find(a=>a.id===e.id);assert.equal(actual.timeBasis,'observation-date');
  for(const lang of ['ko','ja','en'])assert.ok(e.summary[lang]&&e.title[lang]);
 }
 assert.deepEqual([...archiveApps].sort(),Object.keys(apps).filter(slug=>!['haru','gathering-scroll','pipi-habit','starbreak','snapdrill'].includes(slug)).sort());
 for(const slug of ['pipi-spend','pipi-bp','pipi-dream'])assert.ok(archiveEvents.some(e=>e.app===slug&&e.platform==='android'));
});
test('archive adds to the prior 41 records without manufacturing releases for the upcoming app',()=>{
 const old=archiveEvents.filter(e=>!e.id.endsWith('-observed-20261117'));
 assert.equal(old.length,41);assert.equal(archiveEvents.length,68);
 assert.ok(archiveEvents.filter(e=>e.app==='pipi-legion').every(e=>e.kind==='asset'&&e.version===null));
 const published=JSON.parse(read('public/archive-evidence.json'));assert.equal(published.checkedAt,[sky130Store.observedAt,draw200Store.observedAt,hello114Store.observedAt,haruDec31.observedAt,haruDec29.observedAt,log1016Store.observedAt,hello114IOSStore.observedAt,bridge124Store.observedAt,voyage157Store.observedAt,voyage156IOSStore.observedAt,voyage156Store.observedAt,voyage154Store.observedAt,focus132Store.observedAt,voyage152Store.observedAt,dialogos115Store.observedAt,tide142IOSStore.observedAt,tide141IOSStore.observedAt,tide140IOSStore.observedAt,hanpok140Store.observedAt,hanpok134Store.observedAt,hanpok133Store.observedAt,hanpok132Store.observedAt,dream111Store.observedAt,dream110Store.observedAt,hanpok131Store.observedAt,hanpok130Store.observedAt,hanpok120Store.observedAt,dec23Store.observedAt,draw140Store.observedAt,dec20Store.observedAt,dec19Store.observedAt,tideStore.observedAt,dec16Store.observedAt,dialogos114Android.checkedAt,dec13Store.observedAt,newestIOS.observedAt,laterStore.observedAt,marketUpdates.observedAt,draw126.checkedAt,sky100.checkedAt,haru100.checkedAt,...Object.values(playReceipts).map(r=>r.checkedAt)].sort().at(-1));assert.deepEqual(published,publicArchiveEvidence);
});
for(const lang of ['ko','ja','en'])test(`${lang}: crew stays complete and public archive starts with actual release records`,()=>{
 const home=read(`dist/${lang}/index.html`),archive=read(`dist/${lang}/archive/index.html`);
 const crew=home.match(/<section class="crew-section"[\s\S]*?<\/section>/)[0];
 assert.equal((crew.match(/class="sticker sticker--clean"/g)||[]).length,12);
 assert.doesNotMatch(crew,/한 번 눌러|Tap one|タップして/,'noninteractive artwork does not promise an action');
 assert.doesNotMatch(archive,/archive-journey-index|archive-exhibits/);
 assert.match(archive,/<time datetime="2026-11-17">2026-11-17<\/time>/);
 assert.ok(!archive.includes('/assets/apps/dialogos/submission/20261116-1.webp'));
});
test('crew contact sheet adapts to text size and keeps captions in flow',()=>{
 const css=read('public/styles-stickerbook.css');
 assert.match(css,/repeat\(auto-fit, minmax\(min\(100%, 8rem\), 1fr\)\)/);
 const label=css.match(/\.sticker \.label \{([^}]+)\}/)[1];assert.match(label,/position: relative/);assert.match(label,/font-size: \.8rem/);assert.doesNotMatch(label,/position:\s*absolute|white-space:\s*nowrap|overflow:\s*hidden/);
});
test('supporting copy preserves Korean words and Japanese strict line boundaries',()=>{
 const css=read('public/styles-stickerbook.css');
 // 2026-11-19: the home media footnote is gone with the old catalog cards; the other surfaces keep their rules.
 assert.match(css,/html\[lang\^="ko"\] :is\(\.app-store-name-note, \.app-previous-name, \.footer, \.scribble\)\s*\{\s*word-break: keep-all;/);
 assert.match(css,/html\[lang\^="ja"\] \.footer-tagline\s*\{\s*line-break: strict;\s*overflow-wrap: normal;/);
 assert.doesNotMatch(css,/app-media-footnote/);
});
test('archive compact filters preserve their names',()=>{
 const css=read('public/styles-archive.css');
 assert.match(css,/@media \(max-width: 550px\) \{ \.archive-app-buttons img \{ display: none; \} \}/);
 assert.doesNotMatch(css,/\.archive-app-buttons[^}]+text-overflow:\s*ellipsis/);
});
