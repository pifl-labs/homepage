import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const base = new URL('../dist/en/apps/dialogos/sources/', import.meta.url);
const works = readdirSync(base, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name);
const locations = ['en', 'ko', 'ja', ''].flatMap(prefix => works.map(work => {
  const path = '/' + (prefix ? prefix + '/' : '') + 'apps/dialogos/sources/' + work + '/';
  const html = readFileSync(new URL('../dist' + path + 'index.html', import.meta.url), 'utf8');
  return { html, path, work, lang: prefix || 'en', alias: !prefix };
}));

test('reader shortcuts land on unique, focusable sections without changing the current path', () => {
  assert.ok(works.length >= 13);
  for (const { html, path } of locations) {
    const nav = html.match(/<nav\b[^>]*data-reading-links[^>]*>([\s\S]*?)<\/nav>/)?.[1] || '';
    assert.ok(nav && html.indexOf(nav) < html.indexOf('<article'), path);
    const links = [...nav.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map(m => m[1]);
    assert.deepEqual(links, [path + '#source-texts', path + '#passage-notes'], path);
    for (const id of ['source-texts', 'passage-notes']) {
      assert.equal(html.split('id="' + id + '"').length, 2, path);
      const heading = [...html.matchAll(/<h2\b[^>]*>/g)].map(m => m[0]).find(tag => tag.includes('id="' + id + '"'));
      assert.match(heading ?? '', /tabindex="-1"/, path);
    }
    assert.match(html.slice(html.indexOf('id="source-texts"')), /<ul class="src-pd"[\s\S]+?<a href="https?:\/\//, path);
  }
});

test('reader commentary is labelled as paraphrase in the rendered language, not a quotation', () => {
  const notice = { ko: 'PiFl Labs의 의역', en: 'not direct quotations', ja: '直接引用ではありません' };
  for (const { html, path, lang } of locations) {
    assert.doesNotMatch(html, /<blockquote\b|"@type"\s*:\s*"Quotation"|"spokenByCharacter"/, path);
    const notes = html.slice(html.indexOf('id="passage-notes"'), html.indexOf('class="src-quotes"'));
    assert.ok(notes.includes(notice[lang]), path);
    const passages = html.split('class="src-quote-text"').length - 1;
    assert.ok(passages > 0, path);
    for (const cls of ['src-quote-cite', 'src-quote-gloss']) {
      assert.equal(html.split('class="' + cls + '"').length - 1, passages, path);
    }
    for (const type of ['Article', 'BreadcrumbList', 'FAQPage']) assert.ok(html.includes('"@type":"' + type + '"'), path);
  }
});

test('each work offers a distinct example question and a plain link to the local app description', () => {
  const seen = new Set();
  for (const { html, path, lang, alias } of locations) {
    const entries = [...html.matchAll(/<aside\b[^>]*data-reading-question[^>]*>([\s\S]*?)<\/aside>/g)];
    assert.equal(entries.length, 1, path);
    const body = entries[0][1];
    assert.match(body, /AI/, path);
    assert.doesNotMatch(body, /<(?:form|script|textarea|iframe|input|button)\b|utm_|onclick/i, path);
    assert.deepEqual([...body.matchAll(/href="([^"]+)"/g)].map(m => m[1]), ['/' + lang + '/apps/dialogos/'], path);
    const question = body.match(/<p\b[^>]*>([^<]+)<\/p>/)?.[1].trim();
    assert.match(question ?? '', /[?？]$/, path);
    if (!alias) {
      assert.ok(!seen.has(question), path);
      seen.add(question);
    }
    assert.ok(html.indexOf(body) < html.indexOf('class="src-section"'), path);
  }
});
