/** Verify the Focus activity and existing actions in the generated app landings. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { apps } from '../src/data/apps.ts';
import { appSlugs, builtAppLandingFiles } from './built-app-pages.mjs';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const { ios, android } = apps['pipi-focus'].stores;
let checked = 0;

for (const lang of ['ko', 'ja', 'en']) {
  const focus = join(dist, lang, 'apps', 'pipi-focus', 'index.html');
  for (const file of builtAppLandingFiles(dist, lang, appSlugs)) {
    const html = readFileSync(file, 'utf8');
    const sections = [...html.matchAll(/<section\b[^>]*\sid="focus-start-resource"[^>]*>(.*?)<\/section>/gs)];
    const styles = [...html.matchAll(/<link\b[^>]*\shref="(\/styles-focus-start-resource\.css)(?:[?#][^"]*)?"[^>]*>/g)];
    const expected = file === focus && lang === 'en' ? 1 : 0;
    assert.equal(sections.length, expected, `${file}: activity section count`);
    assert.equal(styles.length, expected, `${file}: activity stylesheet count`);

    if (expected) {
      assert.match(styles[0][0], /\srel="stylesheet"/, `${file}: activity CSS is loaded`);
      const links = [...sections[0][1].matchAll(/<a\b[^>]*\shref="([^"]+)"/g)].map((match) => match[1]);
      assert.deepEqual(links.sort(), [
        '/assets/printables/one-small-start-en.pdf',
        '/assets/printables/one-small-start-en.txt',
      ], `${file}: PDF and text links`);
      for (const href of [styles[0][1], ...links]) {
        const built = readFileSync(join(dist, href.slice(1)));
        const original = readFileSync(new URL(`../public${href}`, import.meta.url));
        assert.ok(built.equals(original), `dist${href}: bytes differ from public source`);
      }
    }

    if (file === focus) {
      const hero = html.match(/<section\b[^>]*\sclass="app-hero"[^>]*>(.*?)<\/section>/s)?.[1];
      const finalCta = html.match(/<section\b[^>]*\sclass="app-cta"[^>]*>(.*?)<\/section>/s)?.[1];
      for (const [placement, section] of [['hero', hero], ['final CTA', finalCta]]) {
        assert.ok(section, `${file}: missing ${placement}`);
        const stores = [...section.matchAll(/<a\b[^>]*\sdata-store-link="([^"]+)"/g)].map((match) => match[1]);
        assert.deepEqual(stores.sort(), [ios, android].sort(), `${file}: store links in ${placement}`);
      }
      const timers = [...hero.matchAll(/<div\b[^>]*\sdata-web-trial="focus"[^>]*>(.*?)<\/div>/gs)];
      assert.equal(timers.length, 1, `${file}: web timer count`);
      assert.ok(timers[0][1].includes(`href="https://pipi-worlds.com/${lang}/pomodoro/"`), `${file}: web timer destination`);
    }
    checked++;
  }
}
console.log(`PASS: ${checked} localized app landings; English Focus activity, store links, web timer and CSS/PDF/TXT bytes verified.`);
