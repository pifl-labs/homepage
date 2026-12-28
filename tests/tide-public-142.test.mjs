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
const apple = JSON.parse(read('public/archive-tide-ios-142-20261227.json')).ios.KR;
const langs = ['ko','ja','en'];
// Same rule as the 1.4.1 caution (tests/tide-public-141.test.mjs): no promise of safety, no push notification.
const promise = /안전|안심|보장|반드시|항상|언제나|빠짐없이|모두|막아|예방|방지|푸시|알림|安全|安心|必ず|常に|すべて|防[ぎぐげ止]|プッシュ|通知|guarantee|\bsafe(?:ly|ty)?\b|\bnever\b|\balways\b|prevent|protect|\bpush\b|notif|\balerts?\b/i;
const mine = e => e.app === app.slug && e.version === '1.4.2';
const on = platform => publicArchiveEvents.find(e => mine(e) && e.platform === platform);

test('Tidewalk 1.4.2 is on both Korean stores, each with its own date', () => {
  assert.deepEqual(app.release.android, {version:'1.4.2', updated:'2026-12-26', checkedAt:'2026-12-26'});
  assert.deepEqual(app.release.ios, {version:'1.4.2', updated:'2026-12-27', checkedAt:'2026-12-27'});
  assert.equal(displayVersion(app), '1.4.2');
  assert.equal(play.packageId, new URL(app.stores.android).searchParams.get('id'));
  assert.deepEqual(play.playConsole, {track:'production', status:'Available on Google Play', publishedKST:'2026-12-26 16:44', versionCodes:['21']});
  assert.equal(apple.storeUrl, app.stores.ios);
  assert.equal(apple.bundleId, play.packageId);
  assert.equal(new Date(Date.parse(apple.releaseTimestamp)+9*3600000).toISOString().slice(0,10), '2026-12-27');
  for (const lang of langs) {
    const page = read('dist/'+lang+'/apps/pipi-tide/index.html');
    assert.match(page.match(/class="app-rel-ver"[^>]*>([^<]*)</)[1], /^v1\.4\.2$/);
    assert.match(page, /"softwareVersion":"1\.4\.2"/);
    assert.doesNotMatch(page, /v1\.4\.1/);
  }
});

test('Tidewalk 1.4.2 keeps one card per platform: the tracking request is iOS only', () => {
  assert.match(apple.releaseNotes, /추적 허용도 묻지 않아요/);
  assert.doesNotMatch(play.releaseNotes, /추적/);
  assert.deepEqual(archiveReleaseCards.filter(mine).map(c => [c.id, c.releases.map(r => [r.platform, r.publication.date])]), [
    ['pipi-tide-ios-142-20261227', [['ios','2026-12-27']]],
    ['pipi-tide-android-142-20261226', [['android','2026-12-26']]],
  ]);
  const noRequest = {ko:/추적 허용도 묻지 않아요/, ja:/トラッキングの許可も求めません/, en:/does not ask for permission to track you/};
  for (const lang of langs) {
    assert.match(on('ios').summary[lang], noRequest[lang]);
    assert.match(on('ios').summary[lang], /Apple/);
    assert.doesNotMatch(on('android').summary[lang], /추적|トラッキング|track|Apple/i);
  }
});

test('Tidewalk 1.4.2 cards: when the late-reopening note shows, and official guidance first', () => {
  const events = publicArchiveEvents.filter(mine);
  assert.equal(events.length, 2);
  assert.deepEqual(JSON.parse(read('public/archive-evidence.json')).events.filter(mine), events);
  const only = {ko:/겨우 잠기는 만조로 바닷길이 닫혀 있는 동안/, ja:/わずかに水没する満潮で海の道が閉じている間/, en:/closed by a high tide that only just covers it/};
  const canDiffer = {ko:/표시가 없어도 예보와 다를 수 있으니 공식 통제와 현장 안내를 먼저/, ja:/表示がなくても予報と異なることがあります。公式の規制と現地の案内を優先/, en:/Forecasts can be off even without that note, so follow official closures and local guidance first/};
  for (const event of events) for (const lang of langs) {
    for (const part of [only, canDiffer]) assert.match(event.summary[lang], part[lang]);
    assert.doesNotMatch(event.title[lang]+event.summary[lang], promise);
  }
});

test('Tidewalk 1.4.2 cards: the ad limit may not apply on devices without age checks', () => {
  const policy = {ko:read('src/pages/ko/apps/pipi-tide/privacy.astro'), en:read('src/pages/en/apps/pipi-tide/privacy.astro')};
  assert.match(policy.ko, /이 확인을 지원하지 않거나.*이 제한이 적용되지 않을 수 있습니다/);
  assert.match(policy.en, /does not support this check.*this limit may not apply/);
  const before = {ko:/(?:광고를 띄우지 않아요|추적 허용도 묻지 않아요)\. $/, ja:/(?:広告を表示しません|トラッキングの許可も求めません)。$/, en:/(?:age range is unavailable|permission to track you)\. $/};
  const after = {ko:/^ 그 밖의 지역에서는 달라지는 것이 없어요\.$/, ja:/^その他の地域では変わりません。$/, en:/^ Nothing changes elsewhere\.$/};
  for (const [platform, store] of [['android','archive-tide-android-142-20261226.json'], ['ios','archive-tide-ios-142-20261227.json']]) {
    const proof = JSON.parse(read('public/'+store)), {text, basis} = proof.cardClarification;
    assert.equal(basis.kind, 'privacy-policy');
    for (const lang of langs) {
      // Right after the ad sentence, so 'this limit' has something to refer to.
      const [head, tail, ...more] = on(platform).summary[lang].split(text[lang]);
      assert.equal(more.length, 0);
      assert.match(head, before[lang]);
      assert.match(tail ?? '', after[lang]);
    }
    // Our own explanation, never presented as a store quote.
    const {releaseNotes, translatedNotes} = proof[platform].KR;
    for (const notes of [releaseNotes, ...Object.values(translatedNotes)]) assert.doesNotMatch(notes, /지원하지 않는|対応していない|do not support/);
  }
});

test('Tidewalk 1.4.2 cards: ads are turned off, not tailored, and only where the law requires', () => {
  const off = {
    android: {ko:/18세 미만이거나 확인되지 않으면 광고를 띄우지 않아요/, ja:/18歳未満または確認できない場合は広告を表示しません/, en:/shows no ads if you are under 18 or your age range is unavailable/},
    ios: {ko:/18세 미만이거나 확인되지 않으면 광고를 띄우지 않고/, ja:/18歳未満または確認できない場合は広告を表示せず/, en:/If you are under 18 or your age range is unavailable, it shows no ads/},
  };
  const where = {ko:/법으로 정한 일부 지역에서는/, ja:/法律で定められた一部の地域では/, en:/In some regions, as the law requires/};
  const elsewhere = {ko:/그 밖의 지역에서는 달라지는 것이 없어요/, ja:/その他の地域では変わりません/, en:/Nothing changes elsewhere/};
  const tailored = /맞[춤춰추춘는게은]|알맞|적합|合わせ|合っ[たて]|合う|ふさわし|調整|最適|パーソナ|personali[sz]|tailor|adjust|relevant|suit|appropriate/i;
  for (const lang of langs) {
    for (const platform of ['ios','android']) {
      const {title, summary} = on(platform);
      for (const part of [off[platform], where, elsewhere]) assert.match(summary[lang], part[lang]);
      assert.doesNotMatch(title[lang]+summary[lang], tailored);
    }
    // The introduction and home card do not describe the age check, so they cannot drift from the privacy policy.
    const c = app.content[lang];
    assert.doesNotMatch([c.lede, c.ctaSub, c.metaDesc, catalogCopy[app.slug][lang], ...c.features.flatMap(f => [f.title, f.desc])].join(' '), /연령|18세|年齢|18歳|\bage\b|under 18/i);
  }
});
