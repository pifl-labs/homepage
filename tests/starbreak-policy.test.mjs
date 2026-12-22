import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

// 별빛 방파제 개인정보처리방침(/apps/starbreak/privacy/) 빌드 결과(dist/)를 검사한다. 스토어와 앱 안 화면이 이 주소를 쓴다.
// npm run build 뒤에 실행해야 하며, 빌드 전이라 dist/ 가 없으면 이유를 남기고 건너뛴다.
const SITE = 'https://pifl-labs.com';
const LOCALES = ['ko', 'en', 'ja'];
const file = prefix => new URL(`../dist/${prefix ? `${prefix}/` : ''}apps/starbreak/privacy/index.html`, import.meta.url);
const skip = !existsSync(file('ko')) && 'dist/ 가 없습니다 — npm run build 뒤에 실행하세요';
const read = prefix => readFileSync(file(prefix), 'utf8');
const url = locale => `${SITE}/${locale}/apps/starbreak/privacy/`;
const canonical = html => html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
const main = html => html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? '';

test('each language has its own canonical and alternates; the unprefixed page is the English one', { skip }, () => {
  for (const prefix of [...LOCALES, '']) {
    const html = read(prefix), lang = prefix || 'en';
    assert.match(html, new RegExp(`<html lang="${lang}"`));
    assert.equal(canonical(html), url(lang));
    const alternates = Object.fromEntries(
      [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map(m => [m[1], m[2]]),
    );
    assert.deepEqual(alternates, { en: url('en'), ko: url('ko'), ja: url('ja'), 'x-default': url('ko') });
  }
});

test('the policy names the company, the date, what is kept from e-mail and a contact', { skip }, () => {
  const ko = main(read('ko'));
  for (const t of ['주식회사 피플랩스', '인터넷에 연결하지 않습니다', 'Google Workspace', '최대 3년', '개인정보 보호책임자', '1833-6972']) {
    assert.ok(ko.includes(t), t);
  }
  assert.ok(read('ko').includes('시행일: 2026년 12월 23일'));
  for (const prefix of ['en', 'ja', '']) {
    const html = read(prefix);
    for (const t of ['PiFl Labs Co., Ltd.', 'It does not connect to the internet.', 'Google Workspace', 'up to three years', 'privacy officer is']) {
      assert.ok(main(html).includes(t), `${prefix || 'root'}: ${t}`);
    }
    assert.ok(html.includes('Effective: December 23, 2026'));
  }
  assert.ok(main(read('ja')).includes('要点'));
});

test('the address is obfuscated, and no placeholder or store link is left', { skip }, () => {
  for (const prefix of [...LOCALES, '']) {
    const html = read(prefix);
    for (const user of ['privacy', 'support']) {
      assert.match(main(html), new RegExp(`data-email-user="${user}" data-email-domain="pifl-labs\\.com"`));
    }
    assert.doesNotMatch(html, /mailto:/i);
    assert.doesNotMatch(main(html), /\{\w+\}|&lt;|undefined|초안|\(draft\)|apps\.apple\.com|play\.google\.com/);
  }
});
