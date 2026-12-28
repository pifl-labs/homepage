import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const component = () => read('src/components/FocusStart.astro');
const locales = {
  ko: ['집중 시간 (분)', '항해 시작', '인앱 결제', '평생 선장 라이선스', '구매 복원', '다시 결제하지'],
  ja: ['集中時間（分）', '出航', 'アプリ内課金', '永久船長ライセンス', '永久キャプテン', '購入を復元', '再購入せず'],
  en: ['Focus Time (min)', 'Set Sail', 'In-App Purchases', 'Lifetime Captain License', 'Captain for Life', 'Restore Purchases', 'Don’t buy it again'],
};

for (const [lang, terms] of Object.entries(locales)) {
  test(lang + ': only the live Focus page gets the five-minute guide, after the stores', () => {
    const page = read('src/pages/' + lang + '/apps/pipi-focus/index.astro');
    assert.ok(page.includes('<AppLanding lang="' + lang + '" slug="pipi-focus">'));
    assert.ok(page.includes("apps['pipi-focus'].status === 'live' && <FocusStart"));
    assert.ok(page.includes('slot="before-showcase" lang="' + lang + '"'));
    assert.equal(page.match(/<FocusStart\b/g)?.length, 1);
    assert.ok(!read('src/components/AppLanding.astro').includes('FocusStart'));
  });
  test(lang + ': show the real setting, optional ad removal and a way back without another purchase', () => {
    const out = 'dist/' + lang + '/apps/pipi-focus/index.html';
    const built = existsSync(new URL('../' + out, import.meta.url));
    const src = built ? read(out).match(/<section [^>]*data-focus-start[^>]*>[\s\S]*?<\/section>/)?.[0] : component();
    assert.ok(src);
    const text = src.replace(/<[^>]+>/g, '').replaceAll('|', '');
    for (const x of terms) assert.ok(text.includes(x), x);
    if (!built) return;
    assert.equal((src.match(/<details\b/g) ?? []).length, 3);
    assert.equal((src.match(/<summary\b/g) ?? []).length, 3);
    const links = [...src.matchAll(/href="([^"]+)"/g)].map(m => m[1]);
    assert.deepEqual(links, ['https://pipi-worlds.com/' + lang + '/pomodoro/?focus=5']);
    assert.ok(read(out).includes('href="https://pipi-worlds.com/' + lang + '/pomodoro/"'));
  });
}

test('no payment button, analytics, form, timer autostart, price or subscription promise', () => {
  const src = component();
  assert.match(src, /\?focus=5/);
  assert.match(src, /:focus-visible/);
  assert.match(src, /min-height: 44px/);
  assert.doesNotMatch(src, /<script|<input|<form|<button|<iframe|<video|fetch\(|localStorage|set:html|on(click|toggle)=|utm_|[₩¥]|\$\d|auto ?start=|guarantee|割引|할인/iu);
});
