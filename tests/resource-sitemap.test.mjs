import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { onRequest } from '../functions/_middleware.ts';

const read = (p) => readFileSync(new URL('../' + p, import.meta.url));
const xml = read('public/sitemap-resources.xml').toString('utf8');
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
const expected = [
  'https://pifl-labs.com/assets/printables/one-line-journal-en.pdf',
  'https://pifl-labs.com/assets/press/pifl-labs-ios-portfolio-2026-10-11.pdf',
  'https://pifl-labs.com/assets/printables/one-small-start-en.pdf',
  'https://pifl-labs.com/assets/printables/one-word-recall-card-en.pdf',
  'https://pifl-labs.com/assets/printables/one-small-start-ko.pdf',
  'https://pifl-labs.com/assets/printables/one-word-recall-card-ja.pdf',
  'https://pifl-labs.com/assets/printables/one-word-recall-card-ko.pdf',
  'https://pifl-labs.com/assets/printables/one-square-at-a-time-en-a4.pdf',
  'https://pifl-labs.com/assets/printables/one-square-at-a-time-ja-a4.pdf',
  'https://pifl-labs.com/assets/printables/payday-spending-log-en-a4.pdf',
];
const publicationDates = ['2026-12-17', '2026-10-11', '2026-10-11', '2026-10-12', '2026-10-12T21:30:29Z', '2026-10-13T04:58:57Z', '2026-10-13T12:30:42Z'];
const validateResourceXML = input => {
  assert.deepEqual([...input.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]), expected);
  assert.deepEqual([...input.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map(m => m[1]), publicationDates);
  assert.doesNotMatch(input, /<!DOCTYPE|<!ENTITY|<priority>|<changefreq>/);
};

// These independent worksheets are already public; indexing must not edit them.
for (const [name, sha] of [
  ['one-square-at-a-time-en-a4.pdf', '11a9d62e8091020494777c538024b9271b76b0751d3b5f43099d3767d2f30d0e'],
  ['one-square-at-a-time-ja-a4.pdf', '4a81a9d2be8ca717ed3241a2d70519d281c570a84865fe48ba7968c833a9e796'],
  ['payday-spending-log-en-a4.pdf', '5bbeb66c2775d079d3e4ffab611fa27af958af31f941dba39108352526056594'],
]) {
  test(`${name} adds discovery without regeneration or an invented update date`, () => {
    const pdf = read('public/assets/printables/' + name);
    assert.equal(pdf.subarray(0, 5).toString(), '%PDF-');
    assert.equal(createHash('sha256').update(pdf).digest('hex'), sha);
    const block = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)]
      .map(m => m[1]).find(b => b.includes(`/assets/printables/${name}</loc>`));
    assert.ok(block, 'published worksheet URL missing from sitemap');
    assert.doesNotMatch(block, /<lastmod>/, 'a build, app-release or guessed publication date is not a PDF modification date');
  });
}

test('rejects a missing worksheet and a fabricated new lastmod', () => {
  const block = '  <url>\n    <loc>https://pifl-labs.com/assets/printables/payday-spending-log-en-a4.pdf</loc>\n  </url>\n';
  assert.ok(xml.includes(block));
  assert.throws(() => validateResourceXML(xml.replace(block, '')));
  assert.throws(() => validateResourceXML(xml.replace('payday-spending-log-en-a4.pdf</loc>', 'payday-spending-log-en-a4.pdf</loc>\n    <lastmod>2026-11-10</lastmod>')));
});

test('the seven legacy and three new-app public PDFs appear once each', () => {
  validateResourceXML(xml);
  assert.deepEqual(urls, expected);
  assert.equal(new Set(urls).size, urls.length);
  for (const url of urls) {
    const u = new URL(url);
    assert.equal(u.origin, 'https://pifl-labs.com');
    assert.equal(u.search + u.hash, '');
    assert.ok(u.pathname.startsWith('/assets/') && u.pathname.endsWith('.pdf'));
  }
});

test('standard UTF-8 root urlset, accurate fixed publication date; no SEO promises', () => {
  assert.ok(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
  assert.ok(xml.includes('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'));
  assert.equal((xml.match(/<url>/g) || []).length, 10);
  assert.deepEqual([...xml.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map(m => m[1]), publicationDates);
  assert.doesNotMatch(xml, /<!DOCTYPE|<!ENTITY|<priority>|<changefreq>|pipi-worlds|\.txt<\/loc>/);
});

test('robots keeps the original sitemap and crawling rules, adding one root sitemap', () => {
  const robots = read('public/robots.txt').toString('utf8');
  assert.equal((robots.match(/^Sitemap: https:\/\/pifl-labs\.com\/sitemap-resources\.xml$/gm) || []).length, 1);
  assert.ok(robots.includes('Sitemap: https://pifl-labs.com/sitemap-index.xml'));
  assert.ok(robots.includes('User-agent: *\nAllow: /'));
  assert.ok(robots.includes('Crawl-delay: 1'));
  assert.doesNotMatch(robots, /^Disallow:/m);
});

test('the XML endpoint has XML MIME and short-cache policy, without noindex', () => {
  const headers = read('public/_headers').toString('utf8');
  assert.ok(headers.includes('/sitemap-resources.xml\n  Content-Type: application/xml; charset=utf-8\n  Cache-Control: public, max-age=3600'));
  assert.doesNotMatch(headers, /X-Robots-Tag:.*noindex/i);
  assert.ok(headers.includes('X-Content-Type-Options: nosniff'));
});

test('the corrected journal A4 from document QA is the canonical resource', () => {
  assert.match(xml, /one-line-journal-en\.pdf<\/loc>\s+<lastmod>2026-12-17<\/lastmod>/);
  const pdf = read('public/assets/printables/one-line-journal-en.pdf');
  assert.equal(createHash('sha256').update(pdf).digest('hex'), 'ecfc1be9b8f7856155acf9ba9e4fdc35652b81012b7fe0731edfcfc9582cdd85');
});

test('the portfolio PDF is byte-identical to the accepted public overview', () => {
  const pdf = read('public/assets/press/pifl-labs-ios-portfolio-2026-10-11.pdf');
  assert.equal(createHash('sha256').update(pdf).digest('hex'), '8e6e1e53590f2216f5f2d5ee7f02d45ac8575bfff95b1bff69a55ba3fc9b2cb5');
});

for (const [path, sha, bytes] of [
  ['public/assets/printables/one-small-start-en.pdf', '074a394c292a52162dc5c62f132fe5e7bb1e22d40e36b0380a555aa7f846b5cb', 3159],
  ['public/assets/printables/one-word-recall-card-en.pdf', '3797398d187a4d01f203e4562f80c28018fb198ee36aa31f1acf7462177d7b81', 3154],
]) {
  test(`${path} retains exact already-public bytes`, () => {
    const pdf = read(path);
    assert.equal(pdf.length, bytes);
    assert.equal(createHash('sha256').update(pdf).digest('hex'), sha);
  });
}

for (const language of ['ko-KR', 'en-US', 'ja-JP']) {
  test(`XML static route preserves exact response without locale redirect (${language})`, async () => {
    const response = await onRequest({
      request: new Request('https://pifl-labs.com/sitemap-resources.xml', {
        headers: { 'accept-language': language, cookie: 'pref-lang=ja' },
      }),
      next: async () => new Response(xml, { status: 200, headers: { 'content-type': 'application/xml; charset=utf-8' } }),
    });
    assert.equal(response.status, 200);
    assert.equal(await response.text(), xml);
    assert.equal(response.headers.get('location'), null);
    assert.equal(response.headers.get('set-cookie'), null);
  });
}

// G379 was published by normal PR97 at this UTC instant; do not invent a fresh date.
test('Korean focus paper keeps exact actual reviewed public bytes', () => {
  const pdf = read('public/assets/printables/one-small-start-ko.pdf');
  assert.equal(pdf.length, 71865);
  assert.equal(createHash('sha256').update(pdf).digest('hex'), '06882ed91bd27bf7b23783cc8bdd5f20b42427f0b488e7348bc8f5ec79df8db8');
});
test('new Korean resource lastmod is the actual G379 publication, not build time', () => {
  assert.ok(xml.includes('<loc>https://pifl-labs.com/assets/printables/one-small-start-ko.pdf</loc>\n    <lastmod>2026-10-12T21:30:29Z</lastmod>'));
  assert.ok(Date.parse('2026-10-12T21:30:29Z') < Date.now());
  assert.equal((xml.match(/one-small-start-ko\.pdf/g) || []).length, 1);
});

test('Japanese card remains the exact already-reviewed public PDF; discovery does not regenerate it', () => {
  const pdf = read('public/assets/printables/one-word-recall-card-ja.pdf');
  assert.equal(pdf.length, 47264);
  assert.equal(createHash('sha256').update(pdf).digest('hex'), 'fdd5d46a8738de1cd88c725d057929b229ce3dcff4575483e860c15baac3e4d6');
});

test('Japanese lastmod preserves original PR103 publication, not this sitemap update time', () => {
  assert.ok(xml.includes('<loc>https://pifl-labs.com/assets/printables/one-word-recall-card-ja.pdf</loc>\n    <lastmod>2026-10-13T04:58:57Z</lastmod>'));
  assert.ok(Date.parse('2026-10-13T04:58:57Z') < Date.now());
});

for (const [name, mutate] of [
  ['missing Japanese resource', x => x.replace(/  <url>\n    <loc>https:\/\/pifl-labs.com\/assets\/printables\/one-word-recall-card-ja.pdf<\/loc>[\s\S]*?<\/url>\n/, '')],
  ['duplicate PDF', x => x.replace('</urlset>', '<url><loc>' + expected[5] + '</loc><lastmod>2026-10-13T04:58:57Z</lastmod></url></urlset>')],
  ['wrong origin', x => x.replace('one-word-recall-card-ja.pdf', 'one-word-recall-card-ja.pdf').replace(expected[5], expected[5].replace('pifl-labs.com', 'example.org'))],
  ['tracking query', x => x.replace(expected[5], expected[5] + '?utm_source=unreviewed')],
  ['unverified TXT alternative', x => x.replace(expected[5], expected[5].replace('.pdf', '.txt'))],
  ['invented publication date', x => x.replace('2026-10-13T04:58:57Z', '2026-10-14T00:00:00Z')],
  ['entity declaration', x => x.replace('<urlset ', '<!ENTITY private SYSTEM "file:///private">\n<urlset ')],
]) {
  test(`invalid resource metadata is rejected: ${name}`, () => {
    const invalid = mutate(xml);
    assert.notEqual(invalid, xml);
    assert.throws(() => validateResourceXML(invalid));
  });
}

// Original PR105 content timestamp; this sitemap update is not a new paper release.
test('Korean card stays byte-identical and source lastmod is not build time',()=>{
 const b=read('public/assets/printables/one-word-recall-card-ko.pdf');
 assert.equal(b.length,68837);assert.equal(createHash('sha256').update(b).digest('hex'),'370709ae7edc8be66eeb7eb3c0811b42d77251b381db9c5afa9fcff376bccc85');
 assert.ok(xml.includes('<loc>https://pifl-labs.com/assets/printables/one-word-recall-card-ko.pdf</loc>\n    <lastmod>2026-10-13T12:30:42Z</lastmod>'));
 assert.equal((xml.match(/one-word-recall-card-ko\.pdf/g)||[]).length,1);
});
for(const [name,mutate] of [
 ['missing Korean PDF',v=>v.replace(/  <url>\n    <loc>https:\/\/pifl-labs.com\/assets\/printables\/one-word-recall-card-ko.pdf<\/loc>[\s\S]*?<\/url>\n/,'')],
 ['changed Korean date',v=>v.replace('2026-10-13T12:30:42Z','2026-10-14T00:00:00Z')],
 ['Korean tracking URL',v=>v.replace(expected[6],expected[6]+'?utm_source=unverified')],
 ['duplicate Korean PDF',v=>v.replace('</urlset>','<url><loc>'+expected[6]+'</loc><lastmod>2026-10-13T12:30:42Z</lastmod></url></urlset>')]
])test('Korean metadata mutation rejected: '+name,()=>{const bad=mutate(xml);assert.notEqual(bad,xml);assert.throws(()=>validateResourceXML(bad));});
