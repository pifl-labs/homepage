import assert from 'node:assert/strict';
import test from 'node:test';
import { APPLE_PROVIDER_TOKEN, decorateCampaignLinks, storeUrl, websiteCampaign } from '../public/store-attribution.mjs';

const apple = 'https://apps.apple.com/kr/app/id6780508628?uo=4';
const play = 'https://play.google.com/store/apps/details?id=com.pifl.pipi.thus';
const entry = 'https://pifl-labs.com/ko/apps/dialogos/?utm_source=geeknews&utm_medium=referral&utm_campaign=gn_dialogos_ko_2611';
const supportedCampaign = 'gn_dialogos_ko_2611';

function visit(url, hrefs) {
  const entries = hrefs.map(original => {
    const attrs = new Map([['href', original], ['data-store-link', original]]);
    return { getAttribute: k => attrs.get(k), setAttribute: (k, v) => attrs.set(k, v) };
  });
  decorateCampaignLinks({ querySelectorAll: () => entries }, url);
  return entries.map(x => new URL(x.getAttribute('href')));
}

test('Dialogos landing carries the recorded GeekNews campaign to both stores without moving destinations', () => {
  const [ios, android, unknown] = visit(entry + '&unexpected=must-not-propagate', [
    apple, play, 'https://apps.apple.com/kr/app/id1000000000',
  ]);
  assert.equal(ios.pathname, new URL(apple).pathname);
  assert.equal(ios.searchParams.get('ct'), supportedCampaign);
  assert.ok(ios.searchParams.get('pt') === APPLE_PROVIDER_TOKEN, 'original App Store owner kept');
  assert.equal(ios.searchParams.get('mt'), '8');
  assert.equal(ios.searchParams.get('uo'), '4');
  assert.equal(android.searchParams.get('id'), new URL(play).searchParams.get('id'));
  for (const [k, value] of Object.entries({utm_source:'geeknews',utm_medium:'referral',utm_campaign:supportedCampaign})) {
    assert.equal(android.searchParams.get(k), value);
    assert.equal(new URLSearchParams(android.searchParams.get('referrer')).get(k), value);
  }
  assert.equal(unknown.search, '');
  assert.ok(!ios.searchParams.has('unexpected') && !android.searchParams.has('unexpected'));
});

test('Dialogos static App Store path remains usable without JS and keeps requested storefront and store options', () => {
  const url = new URL(storeUrl(apple + '#details', websiteCampaign('ko')));
  assert.equal(url.pathname, new URL(apple).pathname);
  assert.equal(url.searchParams.get('ct'), 'website_ko');
  assert.equal(url.searchParams.get('uo'), '4');
  assert.equal(url.hash, '#details');
});

test('duplicate inbound marketing labels leave exact existing store links untouched', () => {
  const out = visit(entry + '&utm_campaign=other', [apple,play]);
  assert.deepEqual(out.map(x => x.href), [apple,play]);
});
