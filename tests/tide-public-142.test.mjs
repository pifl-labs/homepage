import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {apps,displayVersion} from '../src/data/apps.ts';
import {catalogCopy} from '../src/data/app-catalog.ts';
import {publicArchiveEvents} from '../src/data/archive-public.mjs';
import {archiveReleaseCards} from '../src/data/archive-release-cards.mjs';

const read = path => readFileSync(new URL('../'+path, import.meta.url), 'utf8');
const app = apps['pipi-tide'];
const play = JSON.parse(read('public/archive-tide-android-142-20261226.json')).android.KR;
const langs = ['ko','ja','en'];
const day = '2026-12-26';
// Same rule as the 1.4.1 caution (tests/tide-public-141.test.mjs): no promise of safety, no push notification.
const promise = /안전|안심|보장|반드시|항상|언제나|빠짐없이|모두|막아|예방|방지|푸시|알림|安全|安心|必ず|常に|すべて|防[ぎぐげ止]|プッシュ|通知|guarantee|\bsafe(?:ly|ty)?\b|\bnever\b|\balways\b|prevent|protect|\bpush\b|notif|\balerts?\b/i;

test('Tidewalk 1.4.2 is Android only until the Korean App Store serves it', () => {
  assert.deepEqual(app.release.android, {version:'1.4.2', updated:day, checkedAt:day});
  assert.deepEqual(app.release.ios, {version:'1.4.1', updated:day, checkedAt:day});
  assert.equal(displayVersion(app), '', 'different store versions are not collapsed into one');
  assert.equal(play.packageId, new URL(app.stores.android).searchParams.get('id'));
  assert.deepEqual(play.playConsole, {track:'production', status:'Available on Google Play', publishedKST:day+' 16:44', versionCodes:['21']});
  const cards = archiveReleaseCards.filter(c => c.app === app.slug && c.version === '1.4.2');
  assert.deepEqual(cards.map(c => c.releases.map(r => [r.platform, r.publication.date])), [[['android', day]]]);
  for (const lang of langs) {
    const page = read('dist/'+lang+'/apps/pipi-tide/index.html');
    assert.match(page, /iOS v1\.4\.1 · Android v1\.4\.2/);
    assert.doesNotMatch(page, /"softwareVersion"/);
  }
});

test('Tidewalk 1.4.2 card: when the late-reopening note shows, and official guidance first', () => {
  const mine = e => e.app === app.slug && e.version === '1.4.2';
  const [event, ...rest] = publicArchiveEvents.filter(mine);
  assert.equal(rest.length, 0);
  assert.deepEqual(JSON.parse(read('public/archive-evidence.json')).events.filter(mine), [event]);
  const only = {ko:/겨우 잠기는 만조로 바닷길이 닫혀 있는 동안/, ja:/わずかに水没する満潮で海の道が閉じている間/, en:/closed by a high tide that only just covers it/};
  const canDiffer = {ko:/표시가 없어도 예보와 다를 수 있으니 공식 통제와 현장 안내를 먼저/, ja:/表示がなくても予報と異なることがあります。公式の規制と現地の案内を優先/, en:/Forecasts can be off even without that note, so follow official closures and local guidance first/};
  for (const lang of langs) {
    for (const part of [only, canDiffer]) assert.match(event.summary[lang], part[lang]);
    assert.doesNotMatch(event.title[lang]+event.summary[lang], promise);
  }
});

test('Tidewalk 1.4.2 card: ads are turned off, not tailored, and only where the law requires', () => {
  const {title, summary} = publicArchiveEvents.find(e => e.app === app.slug && e.version === '1.4.2');
  const off = {ko:/18세 미만이거나 확인되지 않으면 광고를 띄우지 않아요/, ja:/18歳未満または確認できない場合は広告を表示しません/, en:/shows no ads if you are under 18 or your age range is unavailable/};
  const where = {ko:/법으로 정한 일부 지역에서는/, ja:/法律で定められた一部の地域では/, en:/In some regions, as the law requires/};
  const elsewhere = {ko:/그 밖의 지역에서는 달라지는 것이 없어요/, ja:/その他の地域では変わりません/, en:/Nothing changes elsewhere/};
  const tailored = /맞[춤춰추춘는게은]|알맞|적합|合わせ|合っ[たて]|合う|ふさわし|調整|最適|パーソナ|personali[sz]|tailor|adjust|relevant|suit|appropriate/i;
  for (const lang of langs) {
    for (const part of [off, where, elsewhere]) assert.match(summary[lang], part[lang]);
    assert.doesNotMatch(title[lang]+summary[lang], tailored);
    // The introduction and home card do not describe the age check, so they cannot drift from the privacy policy.
    const c = app.content[lang];
    assert.doesNotMatch([c.lede, c.ctaSub, c.metaDesc, catalogCopy[app.slug][lang], ...c.features.flatMap(f => [f.title, f.desc])].join(' '), /연령|18세|年齢|18歳|\bage\b|under 18/i);
  }
});
