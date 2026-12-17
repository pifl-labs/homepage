import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { campaignNavigation, decorateCampaignLinks, readCampaign, storeUrl } from '../public/store-attribution.mjs';

const origin = 'https://pifl-labs.com';
const labels = { utm_source: 'share_card', utm_medium: 'social', utm_campaign: 'share_card' };
const query = new URLSearchParams(labels).toString();
const campaign = { source: 'share_card', medium: 'social', campaign: 'share_card' };
const app = (lang = 'ko') => `/${lang}/apps/dialogos/`;
const tagged = (lang = 'ko') => origin + app(lang) + '?' + query;
const apple = 'https://apps.apple.com/jp/app/id6780508628?uo=4';
const play = 'https://play.google.com/store/apps/details?id=com.pifl.pipi.thus&hl=ja&gl=JP';
const otherPlay = 'https://play.google.com/store/apps/details?id=com.pifl.pipi.focus';
const otherIos = 'https://apps.apple.com/app/id6762258878';

function makeAnchor(href, isStore = false, language) {
  const attrs = new Map([['href', href]]);
  if (isStore) attrs.set('data-store-link', href);
  if (language) attrs.set('hreflang', language);
  return { getAttribute: (k) => attrs.get(k), setAttribute: (k, v) => attrs.set(k, v) };
}

test('shared entry uses the fixed direct store attribution on each localized About link', () => {
  const source = readFileSync(new URL('../src/pages/go/dialogos.astro', import.meta.url), 'utf8');
  assert.ok(source.includes('landing: `/${lang}/apps/dialogos/?${utm}`,'));
  assert.match(source, /href=\{b\.landing\}/);
  assert.match(source, /const CAMPAIGN = 'share_card';/);
});

test('only the exact card label is accepted, with no duplicate or arbitrary aliases', () => {
  assert.deepEqual(readCampaign('?' + query), campaign);
  for (const raw of [query + '&utm_campaign=share_card', query + '&utm_source=share_card',
    query.replace('social','website'), query.replace('campaign=share_card','campaign=other'),
    query.replace('&utm_medium=social','')]) {
    assert.equal(readCampaign('?' + raw), null);
  }
});

test('KO/JA/EN introduction and locale links keep the label for the two unchanged store targets', () => {
  for (const lang of ['ko','ja','en']) {
    const links = [makeAnchor(apple,true), makeAnchor(play,true), makeAnchor(app('en'), false, 'en')];
    const dom = { querySelectorAll: (selector) => selector === 'a[data-store-link]' ? links.slice(0,2) : links };
    for (let pass = 0; pass < 2; pass++) decorateCampaignLinks(dom, tagged(lang) + '&extra=not%20forwarded');
    const [ios, android] = links.slice(0,2).map(a => new URL(a.getAttribute('href')));
    assert.equal(ios.pathname, new URL(apple).pathname);
    assert.equal(ios.searchParams.get('ct'), 'share_card');
    assert.equal(ios.searchParams.get('uo'), '4');
    assert.equal(android.searchParams.get('id'), 'com.pifl.pipi.thus');
    assert.equal(android.searchParams.get('gl'), 'JP');
    assert.equal(android.searchParams.get('hl'), 'ja');
    for (const [k,v] of Object.entries(labels)) {
      assert.deepEqual(android.searchParams.getAll(k), [v]);
      assert.deepEqual(new URLSearchParams(android.searchParams.get('referrer')).getAll(k), [v]);
    }
    assert.equal(new URL(links[2].getAttribute('href'), origin).search, '?' + query);
    assert.ok(!ios.searchParams.has('extra') && !android.searchParams.has('extra'));
  }
});

test('the duplicate Dialogos footer destination is not a language switch', () => {
  const footer = makeAnchor(app('ko'));
  const doc = { querySelectorAll: selector => selector === 'a[href]' ? [footer] : [] };
  decorateCampaignLinks(doc, tagged());
  assert.equal(footer.getAttribute('href'), app('ko'));
});

test('card labels cannot reach the catalog, privacy, or other apps, or replace a deliberate campaign', () => {
  for (const href of ['/ja/','/en/apps/pipi-focus/','/ko/apps/dialogos/privacy/',
    '/ja/apps/dialogos/?utm_source=geeknews','https://example.com/ja/apps/dialogos/']) {
    assert.equal(campaignNavigation(href, tagged(), campaign), href);
  }
  assert.equal(campaignNavigation(app('en'), origin + '/ko/?' + query, campaign), app('en'));
  assert.equal(storeUrl(otherIos,campaign), otherIos);
  assert.equal(storeUrl(otherPlay,campaign), otherPlay);
  const fake = play + '&id=com.pifl.pipi.thus';
  assert.equal(storeUrl(fake,campaign), fake);
  decorateCampaignLinks({ querySelectorAll: () => assert.fail('must not change a different app page') },
    origin + '/en/apps/pipi-focus/?' + query);
});

test('the built share page connects each About link and keeps both direct store targets', () => {
  const source = readFileSync(new URL('../dist/go/dialogos/index.html', import.meta.url), 'utf8');
  const hrefs = [...source.matchAll(/\shref="([^"]+)"/g)].map(([, href]) =>
    new URL(href.replace(/&(?:amp|#38);/g, '&'), origin));
  for (const lang of ['ko','ja','en']) {
    const links = hrefs.filter(u => u.origin === origin && u.pathname === app(lang));
    assert.equal(links.length, 1);
    assert.deepEqual(readCampaign(links[0].search), campaign);
  }
  const ios = hrefs.find(u => u.hostname === 'apps.apple.com');
  const android = hrefs.find(u => u.hostname === 'play.google.com');
  assert.match(ios.pathname, /\/id6780508628$/);
  assert.equal(ios.searchParams.get('ct'), campaign.campaign);
  assert.equal(android.searchParams.get('id'), 'com.pifl.pipi.thus');
  assert.deepEqual(readCampaign(android.search), campaign);
  assert.deepEqual(readCampaign(new URLSearchParams(android.searchParams.get('referrer'))), campaign);
});
