import test from 'node:test';
import assert from 'node:assert/strict';

import {
  APPLE_PROVIDER_TOKEN, decorateCampaignLinks, storeUrl, websiteCampaign,
} from '../public/store-attribution.mjs';
import { appList } from '../src/data/apps.ts';

// Exact public IDs cross-checked against the existing company ASC records.
// Tide's original storefront stays KR; Dialogos and Sudoku retain their existing routes.
const additions = [
  ['pipi-tide', '6820126418', true],
  ['dialogos', '6780508628', false],
  ['pipi-sudoku', '6820125053', false],
];

for (const [slug, id, koreaOnly] of additions) {
  test(`${slug} adds only the existing provider's campaign on the exact App Store route`, () => {
    const app = appList.find((entry) => entry.slug === slug);
    assert.ok(app?.stores.ios, slug);
    const base = new URL(app.stores.ios);
    assert.equal(base.hostname, 'apps.apple.com');
    assert.ok(base.pathname.endsWith(`/id${id}`));
    if (koreaOnly) assert.ok(base.pathname.startsWith('/kr/'));
    base.searchParams.set('ppid', 'test-page');
    base.hash = 'test';
    for (const locale of ['ko', 'ja', 'en']) {
      const result = new URL(storeUrl(base.href, websiteCampaign(locale)));
      assert.equal(result.origin, base.origin);
      assert.equal(result.pathname, base.pathname);
      assert.equal(result.searchParams.get('ppid'), 'test-page');
      assert.equal(result.hash, '#test');
      assert.equal(result.searchParams.get('pt'), APPLE_PROVIDER_TOKEN);
      assert.equal(result.searchParams.get('ct'), `website_${locale}`);
      assert.equal(result.searchParams.get('mt'), '8');
    }
    assert.equal(storeUrl(base.href, websiteCampaign('ko'), '987654'), base.href);
  });
}

test('Tide retains the exact sea road campaign, KR storefront and no extra query data', () => {
  const original = appList.find(({ slug }) => slug === 'pipi-tide').stores.ios;
  const attrs = { 'data-store-link': original, href: original };
  const doc = { querySelectorAll: () => [{
    getAttribute: (key) => attrs[key] ?? null,
    setAttribute: (key, value) => { attrs[key] = value; },
  }] };
  decorateCampaignLinks(doc, 'https://pifl-labs.com/en/apps/pipi-tide/?utm_source=app&utm_medium=share&utm_campaign=sea_road&extra=not-for-the-store');
  const result = new URL(attrs.href);
  assert.equal(result.pathname, new URL(original).pathname);
  assert.equal(result.searchParams.get('ct'), 'sea_road');
  assert.equal(result.searchParams.get('pt'), APPLE_PROVIDER_TOKEN);
  assert.equal(result.searchParams.has('extra'), false);
  assert.equal(attrs['data-store-link'], original);
});

test('new Apple destinations only receive the fixed campaigns intended for that app', () => {
  const road = { source: 'app', medium: 'share', campaign: 'sea_road' };
  const card = { source: 'share_card', medium: 'social', campaign: 'share_card' };
  const intro = { source: 'geeknews', medium: 'referral', campaign: 'gn_dialogos_ko_2611' };
  for (const [slug] of additions) {
    const href = appList.find(entry => entry.slug === slug).stores.ios;
    for (const disallowed of [
      {source: 'youtube', medium: 'video', campaign: 'some_unverified_label'},
      { ...road, source: 'naver' }, { ...intro, medium: 'video' },
      { ...card, campaign: 'other' }, { ...websiteCampaign('ja'), campaign: 'website_other' },
      ...(slug !== 'pipi-tide' ? [road] : []),
      ...(slug !== 'dialogos' ? [card, intro] : []),
    ]) assert.equal(storeUrl(href, disallowed), href);
  }
});

test('unverified IDs stay untagged and existing Play labels still match the referrer', () => {
  const campaign = websiteCampaign('ko');
  const unverified = 'https://apps.apple.com/kr/app/example/id6820126419?ppid=test-page';
  assert.equal(storeUrl(unverified, campaign), unverified);
  const original = appList.find(({ slug }) => slug === 'pipi-tide').stores.android;
  const result = new URL(storeUrl(original, campaign));
  const nested = new URLSearchParams(result.searchParams.get('referrer'));
  assert.equal(result.searchParams.get('id'), new URL(original).searchParams.get('id'));
  assert.deepEqual([...nested], ['source', 'medium', 'campaign'].map((key) => [`utm_${key}`, campaign[key]]));
});
