import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { apps } from '../src/data/apps.ts';
import { appSlugs } from '../scripts/built-app-pages.mjs';

const script = 'scripts/check-focus-start-resource.mjs';
const assets = [
  'styles-focus-start-resource.css',
  'assets/printables/one-small-start-en.pdf',
  'assets/printables/one-small-start-en.txt',
];

test('The built Focus check rejects missing and changed activity assets despite intact HTML links', async (t) => {
  const root = mkdtempSync(join(tmpdir(), 'pifl-focus-built-test-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const stage = (source, destination = source) => {
    const file = join(root, destination);
    mkdirSync(dirname(file), { recursive: true });
    copyFileSync(new URL(`../${source}`, import.meta.url), file);
  };
  for (const file of ['package.json', script, 'scripts/built-app-pages.mjs', 'src/data/apps.ts', 'public/archive-ios-market-updates-20261202.json']) stage(file);
  for (const asset of assets) {
    stage(`public/${asset}`);
    stage(`public/${asset}`, `dist/${asset}`);
  }

  const { ios, android } = apps['pipi-focus'].stores;
  const stores = [ios, android].map((url) => `<a data-store-link="${url}"></a>`).join('');
  const langs = ['ko', 'ja', 'en'];
  for (const lang of langs) {
    for (const slug of appSlugs) {
      const file = join(root, 'dist', lang, 'apps', slug, 'index.html');
      mkdirSync(dirname(file), { recursive: true });
      let html = '<!doctype html>';
      if (slug === 'pipi-focus') {
        html += `<section class="app-hero">${stores}<div data-web-trial="focus"><a href="https://pipi-worlds.com/${lang}/pomodoro/"></a></div></section><section class="app-cta">${stores}</section>`;
        if (lang === 'en') html += `<link rel="stylesheet" href="/${assets[0]}?v=fixture"><section id="focus-start-resource"><a href="/${assets[1]}"></a><a href="/${assets[2]}"></a></section>`;
      }
      writeFileSync(file, html);
    }
  }

  const runCheck = () => spawnSync(process.execPath, [join(root, script)], { encoding: 'utf8' });
  const clean = runCheck();
  assert.match(clean.stdout, new RegExp(`^PASS: ${langs.length * appSlugs.length} localized app landings;`), clean.stderr || clean.stdout);
  assert.equal(clean.status, 0, clean.stderr);
  for (const asset of assets) {
    for (const problem of ['missing', 'changed']) {
      await t.test(`${asset}: ${problem}`, (subtest) => {
        const file = join(root, 'dist', asset);
        subtest.after(() => stage(`public/${asset}`, `dist/${asset}`));
        if (problem === 'missing') {
          rmSync(file);
        } else {
          const bytes = readFileSync(file);
          bytes[0] ^= 1;
          writeFileSync(file, bytes);
        }
        const result = runCheck();
        assert.equal(result.status, 1, result.stderr || result.stdout);
        assert.ok(result.stderr.replaceAll('\\', '/').includes(`dist/${asset}`), result.stderr);
      });
    }
  }
});
