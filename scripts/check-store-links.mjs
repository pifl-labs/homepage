#!/usr/bin/env node
/** Verify built HTML, including no-JS defaults, on every localized home/app page. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { APPLE_PROVIDER_TOKEN, storeUrl, websiteCampaign } from '../public/store-attribution.mjs';
import { appList } from '../src/data/apps.ts';
import { assertCompanyAndroidCatalogAnchor } from './company-android-catalog.mjs';
import { assertCompanyIosCatalogAnchor } from './company-ios-catalog.mjs';
import { appSlugs, builtAppLandingFiles } from './built-app-pages.mjs';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const decode = (value) => value.replaceAll('&amp;', '&').replaceAll('&#38;', '&').replaceAll('&quot;', '"');
const verifiedAppleIds = new Set(['6762258878', '6770267735', '6777299814', '6770272665',
  '6770268950', '6779071131', '6788949612', '6801205183']);
for (const id of ['6820126418', '6780508628', '6820125053']) verifiedAppleIds.add(id);
const hash12 = bytes => createHash('sha256').update(bytes).digest('hex').slice(0, 12);
const entryBytes = readFileSync(new URL('../public/store-links.js', import.meta.url));
const attributionBytes = readFileSync(new URL('../public/store-attribution.mjs', import.meta.url));
const currentScriptURL = '/store-links.js?v=' + hash12(entryBytes);
assert.ok(entryBytes.toString().includes('./store-attribution.mjs?v=' + hash12(attributionBytes)),
  'The current entry imports the exact current attribution bytes');
const seenAppleIds = new Set();
let pages = 0, links = 0;
for (const lang of ['ko', 'ja', 'en']) {
  const files = [join(dist, lang, 'index.html'), ...builtAppLandingFiles(dist, lang, appSlugs)];
  for (const file of files) {
    const html = readFileSync(file, 'utf8');
    assert.ok(html.includes(`type="module" src="${currentScriptURL}"`), `${file}: store helper uses the current entry bytes`);
    let pageLinks = 0, pageCatalogLinks = 0, pageIosCatalogLinks = 0;
    for (const match of html.matchAll(/<a\b[^>]*>/g)) {
      const attrs = Object.fromEntries([...match[0].matchAll(/([\w-]+)="([^"]*)"/g)].map((m) => [m[1], decode(m[2])]));
      if (Object.hasOwn(attrs, 'data-company-android-catalog')) {
        assertCompanyAndroidCatalogAnchor(attrs, lang, file.endsWith(join(lang, 'index.html')));
        pageCatalogLinks++;
        continue;
      }
      if (Object.hasOwn(attrs, 'data-company-ios-catalog')) {
        assertCompanyIosCatalogAnchor(attrs, lang, file.endsWith(join(lang, 'index.html')));
        pageIosCatalogLinks++;
        continue;
      }
      if (!attrs.href || !/^https:\/\/(apps\.apple\.com|play\.google\.com)\//.test(attrs.href)) continue;
      assert.ok(attrs['data-store-link'], `Missing original store destination: ${file}`);
      assert.equal(attrs.href, storeUrl(attrs['data-store-link'], websiteCampaign(lang)), file);
      const destination = new URL(attrs.href);
      if (destination.hostname === 'apps.apple.com') {
        const id = /\/id(\d+)$/.exec(destination.pathname)?.[1];
        if (verifiedAppleIds.has(id)) {
          assert.equal(destination.searchParams.get('pt'), '128720089', file);
          assert.equal(destination.searchParams.get('ct'), `website_${lang}`, file);
          assert.equal(destination.searchParams.get('mt'), '8', file);
          seenAppleIds.add(id);
        } else assert.equal(attrs.href, attrs['data-store-link'], file);
      }
      assert.equal(attrs.target, '_blank', file);
      assert.ok(attrs.rel.includes('noopener'), file);
      pageLinks++;
    }
    assert.equal(pageCatalogLinks, file.endsWith(join(lang, 'index.html')) ? 1 : 0, 'Only one companycatalog on each home; never an app-install count');
    assert.equal(pageIosCatalogLinks, file.endsWith(join(lang, 'index.html')) ? 1 : 0, 'Only one App Store company catalog on each home; never an app-install count');
    // Home has one exact link per verified platform. Detail has two placements per platform; coming-soon has none.
    if (file.endsWith(join(lang, 'index.html'))) assert.equal(pageLinks, appList.filter(a=>a.status==='live').reduce((n,a)=>n+Number(Boolean(a.stores.ios))+Number(Boolean(a.stores.android)),0), file);
    else {
      const jsonLd = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)]
        .map((m) => JSON.parse(m[1]));
      const software = jsonLd.find((data) => data['@type'] === 'SoftwareApplication');
      const platformCount = software?.operatingSystem?.split(', ').length ?? 0;
      const isHaru = file.endsWith(join('apps', 'haru', 'index.html'));
      // Haru's own intro page places each store once, in its hero.
      assert.equal(pageLinks, isHaru ? platformCount : platformCount * 2, `${file}: ${pageLinks}`);
    }
    pages++;
    links += pageLinks;
  }
}
assert.ok(links > 0);
assert.deepEqual([...seenAppleIds].sort(), [...verifiedAppleIds].sort(), 'All explicitly verified apps appear in actual built links');
assert.deepEqual(readFileSync(join(dist, 'store-links.js')), entryBytes);
assert.deepEqual(readFileSync(join(dist, 'store-attribution.mjs')), attributionBytes);
const headers = readFileSync(join(dist, '_headers'), 'utf8');
assert.match(headers, /script-src 'self'/);
assert.doesNotMatch(headers, /script-src[^;\n]*'unsafe-inline'/);
console.log(`PASS: ${pages} localized home/app pages, ${links} store links; Apple attribution ${APPLE_PROVIDER_TOKEN ? 'configured' : 'disabled pending verification'}.`);
