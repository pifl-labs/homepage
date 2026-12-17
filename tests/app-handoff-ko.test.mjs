import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';

const built = path => readFileSync(new URL('../dist/' + path, import.meta.url));
const page = built('ko/app-handoff/index.html').toString();
const article = page.match(/<article\b[^>]*>([\s\S]*?)<\/article>/)?.[1];
const route = '/ko/app-handoff/';
const absolute = 'https://pifl-labs.com' + route;
const asset = 'assets/printables/app-handoff-sample-ko';
const trialHash = 'ff56db982653a8b566f36c17b67ae05d11a5ded4334729588ef6a4a5da927818';
const trial = 'assets/printables/app-handoff-trial-ko-' + trialHash.slice(0, 10) + '.xlsx';

test('Korean homepage leads to the free worksheet and the article is indexed', () => {
  assert.equal(built('ko/index.html').toString().split('href="' + route + '"').length, 2);
  assert.ok(page.includes('rel="canonical" href="' + absolute + '"'));
  assert.ok(built('sitemap-0.xml').toString().includes('<loc>' + absolute + '</loc>'));
  assert.doesNotMatch(page, /noindex|\/(?:ja|en)\/app-handoff\//);
  for (const lang of ['ja', 'en']) assert.ok(page.includes('href="/' + lang + '/"'));
});

test('the public handout is the exact one-page sample; paid files and forms are absent', () => {
  const pdf = built(asset + '.pdf');
  assert.equal(createHash('sha256').update(pdf).digest('hex'),
    'e1d2773e6fb0ae230f143ea44b06a240b339a4e9599d92e8ed2e5a6927d82836');
  assert.equal(built(asset + '.png').readUInt32BE(16), 680);
  assert.ok(article.includes('href="/' + asset + '.pdf" download'));
  assert.equal((article.match(/<li\b/g) ?? []).length, 5);
  assert.doesNotMatch(article.replace('href="/' + trial + '"', ''), /<form|<input|\.xls|\.zip|<script/i);
});

test('the five-check trial is the only workbook and the buyer bundle stays private', () => {
  assert.ok(article.includes('href="/' + trial + '" download'));
  assert.match(article, /엑셀 견본 받기/);
  assert.match(article, /근거[\s\S]*입력(?:&nbsp;|\u00a0)보완[\s\S]*수정(?:&nbsp;|\u00a0)요청/);
  assert.doesNotMatch(article, /935024|심사 중|판매 예정/);
  const files = readdirSync(new URL('../dist/assets/printables/', import.meta.url), {recursive:true});
  assert.deepEqual(files.filter(name => /\.(?:xls\w*|zip)$/i.test(name)), [trial.split('/').at(-1)]);
  const data = built(trial);
  assert.equal(createHash('sha256').update(data).digest('hex'), trialHash);
  assert.deepEqual(data, readFileSync(new URL('../public/' + trial, import.meta.url)));
  assert.match(page, /name="description" content="[^"]*엑셀[^"]*PDF[^"]*TXT/);
});

test('only the two live books use the seller’s public Kmong links after disclosure', () => {
  const anchors = [...article.matchAll(/href="(https?:[^"]+)"/g)];
  assert.deepEqual(anchors.map(m => m[1]), [
    'https://kmong.com/self-marketing/839466/RuGZYSbYTr',
    'https://kmong.com/self-marketing/851136/QjlBUAvKSQ',
  ]);
  const notice = article.slice(0, anchors[0].index);
  assert.match(notice, /피플랩스가 크몽에서 판매하는[\s\S]*유료 자료[\s\S]*수수료/);
  const outbound = article.match(/<a\b[^>]*href="https?:[^>]*>/g) ?? [];
  assert.equal(outbound.length, 2);
  for (const link of outbound) assert.match(link, /\brel="sponsored"/);
  assert.doesNotMatch(article, /utm_|<iframe|<form|<script/);
  assert.match(article, /Mac과 Xcode/);
  assert.match(article, /편집용 SVG/);
});

const noteFile = 'assets/printables/app-handoff-notes-ko.txt';

test('the reusable phone checklist is free, downloadable and independent of the paid files', () => {
  const downloads = [...article.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*\bdownload\b[^>]*>/g)];
  assert.deepEqual(downloads.map(m => m[1]), ['/' + trial, '/' + asset + '.pdf', '/' + noteFile]);
  assert.ok(downloads.every(link => link.index < article.indexOf('<aside')));
  assert.match(article, /인쇄용 PDF 받기/);
  assert.match(article, /메모장용 TXT 받기/);
  assert.match(article, /무료[\s\S]*가입 없이/);
  const body = built(noteFile);
  assert.deepEqual(body, readFileSync(new URL('../public/' + noteFile, import.meta.url)));
  const text = new TextDecoder('utf-8', {fatal:true}).decode(body);
  assert.equal(text.normalize('NFC'), text);
  assert.doesNotMatch(text, /https?:|@|\.zip|\.xlsx|크몽|구매|<\/?\w|\u0000|\uFFFD/);
  assert.match(text, /시험 환경[\s\S]*개인정보/);
  assert.match(text, /통과[^\n]*수정[^\n]*재검[^\n]*제외[\s\S]*빈칸/);
  assert.equal(text.match(/^결과: *$/gm)?.length, 5);
  assert.equal(text.match(/^근거 또는 제외 이유: *$/gm)?.length, 5);
  const titles = [...text.matchAll(/^\d\. (.+)$/gm)].map(m => m[1]);
  assert.deepEqual(titles, [...article.matchAll(/<li\b[^>]*><strong\b[^>]*>([^<]+)<\/strong>/g)].map(m => m[1]));
  assert.match(text, /재검 날짜:[\s\S]*새 빌드 번호:[\s\S]*재검 결과:/);
});

test('the example distinguishes what was observed from what to request and retest', () => {
  const section = article.slice(article.indexOf('개발사에 수정 요청'), article.indexOf('<aside'));
  assert.match(section, /예약이 두 건 보였습니다/);
  assert.match(section, /결제도 두 번 됐다고 단정할 수는 없습니다/);
  assert.match(section, /필수 칸[\s\S]*인원수가 사라졌습니다/);
  assert.match(section, /글자를 키웠을 때[\s\S]*저장 버튼/);
  assert.equal(section.match(/<details\b/g)?.length, 3);
  assert.equal(section.match(/<summary\b/g)?.length, 3);
  assert.doesNotMatch(section, /<textarea|<select|contenteditable|onclick\b|<iframe|tabindex/);
  assert.match(section, /이름과 연락처를 먼저 가리세요/);
});

test('the select-and-copy request block matches the blank version of the downloaded notes', () => {
  const block = article.match(/<p\b[^>]*class="request-lines"[^>]*>([^<]+)<\/p>/)?.[1];
  assert.ok(block);
  assert.ok(built(noteFile).toString().includes(block));
  for (const label of ['시험 기기', '빌드 번호', '시작 상태', '누른 순서', '실제 결과', '기대 결과', '재검']) {
    assert.ok(block.includes(label), label);
  }
  assert.doesNotMatch(block, /105|시험폰 A|두 건|예약|결제/);
});
