import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';

const url = 'https://pifl-labs.com/assets/printables/one-line-journal-en.pdf';
const pdf = readFileSync(new URL('../public/assets/printables/one-line-journal-en.pdf', import.meta.url));
const txt = readFileSync(new URL('../public/assets/printables/one-line-journal-en.txt', import.meta.url), 'utf8');
const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');

test('journal resource keeps the document-QA accepted bytes', () => {
  assert.equal(pdf.length, 2885);
  assert.equal(pdf.subarray(0,5).toString(), '%PDF-');
  assert.equal(createHash('sha256').update(pdf).digest('hex'), 'ecfc1be9b8f7856155acf9ba9e4fdc35652b81012b7fe0731edfcfc9582cdd85');
});
test('plaintext companion gives the actual resource URL and optional app boundary', () => {
  for(const s of [url, 'No app or sign-up required.', 'Mood Tile for iOS (optional).', 'No ads.', 'Optional one-time Lifetime Supporter purchase;', 'no subscription.', 'not a health assessment.', 'AI-assisted preparation']) assert.ok(txt.includes(s),s);
});
test('README supplies discovery and a non-clinical transparent resource description', () => {
  for(const s of [url,'one-line-journal-en.txt','Seven undated spaces','AI assistance','not a health assessment','optional Mood Tile iOS link','no subscription']) assert.ok(readme.includes(s),s);
});
test('resource does not claim a new app, Android support, outcomes or cloud backup', () => {
  for(const s of ['App includes ads', 'one-time upgrade', 'clinically','guaranteed','cloud backup','Android','testimonial','no tracking','100% private']) assert.ok(!txt.includes(s),s);
});

const letterURL = '/assets/printables/one-line-journal-en-letter.pdf';
const noteURL = '/assets/printables/one-line-journal-en.txt';

test('the US Letter edition has both verified links and the same disclosure', () => {
  const letter = readFileSync(new URL('../public' + letterURL, import.meta.url));
  assert.equal(letter.length, 2995);
  assert.equal(createHash('sha256').update(letter).digest('hex'),
    '5beab17230c5be8d489111eaf0a0126ebc7f20bd95ffc1281fbd27866086a3fc');
  for (const doc of [pdf, letter]) {
    const raw = doc.toString('latin1');
    assert.equal((raw.match(/\/Subtype \/Link\b/g) || []).length, 2);
    assert.equal((raw.match(/\/S \/URI\b/g) || []).length, 2);
    assert.doesNotMatch(raw, /\/(?:OpenAction|JavaScript|JS|SubmitForm|Launch|EmbeddedFile|AcroForm)\b/);
  }
});

test('the mobile copy supplies seven blank entries, not just row numbers', () => {
  assert.deepEqual([...txt.matchAll(/^(\d+)\. Date:\n   My word:\n   One moment:$/gm)]
    .map(m => Number(m[1])), [1, 2, 3, 4, 5, 6, 7]);
  assert.match(txt, /https:\/\/apps\.apple\.com\/us\/app\/id6770272665\n/);
  assert.ok(txt.includes('https://pifl-labs.com' + letterURL));
});

test('the English listing offers all three files and a separate optional supporter choice', () => {
  const page = readFileSync(new URL('../src/pages/en/apps/pipi-log/index.astro', import.meta.url), 'utf8');
  assert.ok(page.includes('<JournalPaperWeek slot="before-showcase" />'));
  const component = readFileSync(new URL('../src/components/JournalPaperWeek.astro', import.meta.url), 'utf8');
  const links = [...component.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>/g)];
  assert.deepEqual(links.map(m => new URL(m[1], url).pathname), [new URL(url).pathname, letterURL, noteURL]);
  for (const [tag, href] of links) {
    assert.ok(href.startsWith('/assets/printables/'));
    const path = new URL(href, url).pathname;
    assert.ok(tag.includes('hreflang="en"'));
    if (path.endsWith('.pdf')) assert.ok(tag.includes('download="' + path.split('/').pop() + '"'));
    else assert.doesNotMatch(tag, /\bdownload\b/);
  }
  for (const label of ['id="paper-journal"', 'Sample entry', 'No app or account needed.',
      'Settings', 'Lifetime Supporter', 'Classic PiPi mood icons', 'one-time purchase', 'no ads or subscription']) {
    assert.ok(component.replace(/<\/?span>/g, '').includes(label), label);
  }
  assert.doesNotMatch(component, /<(?:form|input|textarea|script|iframe|button)\b|data-store-link|https?:\/\/|[?&]utm_/i);
});

const journalPaths = [new URL(url).pathname, letterURL, noteURL];
function versionedPath(path) {
  const body = readFileSync(new URL('../public' + path, import.meta.url));
  return path + '?v=' + createHash('sha256').update(body).digest('hex').slice(0, 12);
}

test('every journal download points to the matching revision, not a cached earlier edition', () => {
  const component = readFileSync(new URL('../src/components/JournalPaperWeek.astro', import.meta.url), 'utf8');
  const paths = journalPaths.map(versionedPath);
  assert.deepEqual([...component.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map(m => m[1]), paths);
  for (const path of paths.slice(0, 2)) {
    assert.ok(txt.includes(new URL(path, url).href + '\n'), path);
  }
});

test('only the three journal paths detach immutable asset caching before setting revalidation', () => {
  const headers = readFileSync(new URL('../public/_headers', import.meta.url), 'utf8');
  const globalAsset = '/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n';
  assert.ok(headers.includes(globalAsset));
  for (const path of journalPaths) {
    const rule = path + '\n  ! Cache-Control\n  Cache-Control: public, max-age=0, must-revalidate\n';
    assert.ok(headers.indexOf(rule) > headers.indexOf(globalAsset), path);
    assert.equal(headers.split(path + '\n').length, 2);
  }
  assert.ok(!headers.includes('/assets/printables/*\n'));
});
