import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { onRequest } from '../functions/_middleware.ts';
import { apps, appList } from '../src/data/apps.ts';

// 간밤(Yesternight, com.pifl.pipi.dream) 앱 페이지 셋과 개인정보처리방침 다섯 쪽.
// 이 여덟 주소는 앱 안(pipi_dream AppInfo.privacyPolicyUrls)과 App Store·Play 콘솔에 글자 그대로 들어간다 —
// 리다이렉트 없이 200 이어야 한다(같은 회사 앱이 302+301 넘김 때문에 Play 사전 검사에서 처리방침 404 를 맞았다).
const SITE = 'https://pifl-labs.com';
const LANDINGS = { ko: '/ko/apps/pipi-dream/', en: '/en/apps/pipi-dream/', ja: '/ja/apps/pipi-dream/' };
const POLICIES = {
  ko: '/ko/apps/pipi-dream/privacy/',
  en: '/en/apps/pipi-dream/privacy/',
  ja: '/ja/apps/pipi-dream/privacy/',
  'zh-Hans': '/en/apps/pipi-dream/privacy/zh-hans/',
  'zh-Hant': '/en/apps/pipi-dream/privacy/zh-hant/',
};
const PATHS = [...Object.values(LANDINGS), ...Object.values(POLICIES)];
const NAMES = { ko: '간밤: 말로 남기는 꿈 일기', en: 'Yesternight: Dream Journal', ja: 'ゆうべ：話して残す夢日記' };

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const dist = (path) => new URL(`../dist${path}index.html`, import.meta.url);
const skip = !existsSync(dist(POLICIES.ko)) && 'dist/ 가 없습니다 — npm run build 뒤에 실행하세요';
const built = (path) => readFileSync(dist(path), 'utf8');
const source = (lang) => read(`../src/components/pipi-dream/policy/${lang}.html`);
const text = (html) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const canonical = (html) => html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
const alternates = (html) => Object.fromEntries([...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => [m[1], m[2]]));

// pipi_dream site/privacy/<lang>.html(1.1.0 다음 업데이트의 연령대 확인, 시행일 2026-12-28)을 바이트 그대로 복사했다. 원본이 바뀌면 다시 복사하고 이 값을 고친다.
const SOURCE_SHA256 = {
  ko: '46539be24c850c4ab7d675b9e676b52a231cc875d8ba300bdee888201a351bc9',
  en: 'f39c27003e1b70203afcaebb7ccdd51e0218ef930e36d6e95f5e4c2798a06e2c',
  ja: '83c01b4fa33170d628c5a502f3e1d2e352c9dbbccb9f816b0444991eae0cf97e',
  'zh-Hans': 'a032d4b5eb5b18719fcfbf6c128e4338427300b898c6a37c825ebc217a662217',
  'zh-Hant': '29ffcf67923152e5d4149e4f2a28ad2ce7f89716aec13f7da6b00cc1177a4784',
};

test('policy copies are the app repository pages byte for byte', () => {
  for (const [lang, sha] of Object.entries(SOURCE_SHA256)) {
    assert.equal(createHash('sha256').update(source(lang)).digest('hex'), sha, lang);
  }
});

// 스토어 연령대 확인(모노레포 docs/compliance/US-AGE-SIGNALS-SPEC.md §7-7). 어느 절에서 말하는지까지 본다:
// 1 확인하는 일 · 2 이 폰에 남는 것 · 14 아동 · 15 나의 권리(앱에서 볼 수 없는 예외) · 16 바뀐 날.
const AGE_CHECK = {
  ko: { 1: ['앱 버전 1.1.0 다음 업데이트부터', '법이 요구하는 일부 지역에서는', '그 밖의 지역에서는 연령대를 요청하지 않아요', '스토어가 알려 준 값은 저장하지 않고, 그 값과 확인 결과를', '모든 기능을 똑같이 쓸 수 있어요', '법을 지키는 데만 써요'], 2: ['앱이 정한 연령 구분(성인, 13~17세, 13세 미만, 확인되지 않음', '보호자 승인을 기다리거나 거절된 상태인지', '다시 확인할 수 있는 때', '기기 백업에 담길 수 있어요'], 14: ['그 결과를 받지 않아요'], 15: ['앱 안에서 보거나 고치거나 내보내거나 따로 지울 수 없고'], 16: ['2026년 12월 28일'] },
  en: { 1: ['the update after app version 1.1.0', 'in some regions where the law requires it', "In other regions, the app doesn't request it", "doesn't send that value or the result of the check to anyone", 'Every feature works the same whatever the result', 'only to comply with the law'], 2: ['age category assigned by the app (adult, 13 to 17, under 13, or not confirmed', "guardian's approval is pending or was declined", 'when the app may check again', 'may be included in device backups'], 14: ["we don't receive the result"], 15: ["you can't view, edit, export or delete it in the app"], 16: ['December 28, 2026'] },
  ja: { 1: ['バージョン1.1.0の次のアップデートから', '法律で求められる一部の地域では', 'それ以外の地域では年齢層を要求しません', 'ストアから受け取った値は保存せず、その値も確認の結果も', 'すべての機能を同じように使えます', '法律を守るためだけに使います'], 2: ['アプリが判定した年齢区分（成人、13〜17歳、13歳未満、未確認', '保護者の承認待ち、または承認されなかった状態かどうか', '再び確認できる日時', '端末のバックアップに含まれることがあります'], 14: ['その結果を受け取りません'], 15: ['見る・直す・エクスポートする・個別に削除することはできず'], 16: ['2026年12月28日'] },
  'zh-Hans': { 1: ['应用版本1.1.0的下一次更新起', '法律要求的部分地区', '在其他地区，应用不会请求年龄段', '也不会把该值或确认结果发送给任何人', '所有功能都可以照常使用', '只用于遵守法律'], 2: ['应用判定的年龄类别（成人、13至17岁、未满13岁或未确认）', '等待监护人批准或已被监护人拒绝', '可以再次确认的时间', '包含在设备备份中'], 14: ['不会收到结果'], 15: ['无法在应用中查看、修改、导出或单独删除'], 16: ['2026年12月28日'] },
  'zh-Hant': { 1: ['App 版本1.1.0的下一次更新起', '法律要求的部分地區', '在其他地區，App 不會要求年齡層', '也不會把該值或確認結果傳送給任何人', '所有功能都可以照常使用', '只用於遵守法律'], 2: ['App 判定的年齡類別（成人、13至17歲、未滿13歲或未確認）', '等待監護人核准或已遭監護人拒絕', '可以再次確認的時間', '包含在裝置備份中'], 14: ['不會收到結果'], 15: ['無法在 App 中查看、修改、匯出或單獨刪除'], 16: ['2026年12月28日'] },
};
test('every policy language states the store age range check in the sections it affects', () => {
  for (const [lang, sections] of Object.entries(AGE_CHECK)) {
    const parts = source(lang).split(/<h2[^>]*>/);
    assert.equal(parts.length, 18, `${lang}: 17개 절`);
    for (const [n, phrases] of Object.entries(sections)) for (const phrase of phrases) assert.ok(text(parts[n]).includes(phrase), `${lang} ${n}절: ${phrase}`);
  }
});

test('Cloudflare middleware serves all eight addresses directly for any browser language or cookie', async () => {
  for (const path of PATHS) {
    for (const headers of [{}, { 'accept-language': 'ko' }, { 'accept-language': 'en-US,en;q=0.9' }, { 'accept-language': 'ja' }, { 'accept-language': 'zh-CN' }, { cookie: 'pref-lang=ja' }]) {
      let nextCalls = 0;
      const passthrough = new Response('page');
      const res = await onRequest({ request: new Request(`${SITE}${path}`, { headers }), next: async () => { nextCalls++; return passthrough; } });
      assert.equal(nextCalls, 1, `${path} ${JSON.stringify(headers)}`);
      assert.equal(res, passthrough, path);
    }
  }
});

test('no _redirects rule matches the eight addresses (with or without the trailing slash)', () => {
  const rules = read('../public/_redirects').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#')).map((l) => l.split(/\s+/)[0]);
  assert.ok(rules.length > 0);
  for (const from of rules) {
    const re = new RegExp(`^${from.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/:[A-Za-z]+/g, '[^/]+')}$`);
    for (const path of PATHS) for (const p of [path, path.slice(0, -1)]) assert.doesNotMatch(p, re, `${from} catches ${p}`);
  }
});

for (const [lang, path] of Object.entries(POLICIES)) {
  test(`${lang} policy: source wording, links and contact carried over unchanged`, { skip }, () => {
    const html = built(path);
    const main = source(lang).match(/<main>\n([\s\S]*?)\n\s*<\/main>/)[1];
    const heading = main.match(/<h1>([^<]+)<\/h1>/)[1];
    const article = html.match(/<article class="legal-card"[^>]*>([\s\S]*?)<\/article>/)[1];
    const hero = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1];
    assert.equal(text(hero), heading);
    const shown = text(article).replaceAll('privacy (at) pifl-labs.com', 'privacy@pifl-labs.com');
    assert.equal(shown, text(main.replace(/<h1>[^<]+<\/h1>/, '')));
    // 쪽 사이 언어 고르기 — 다섯 직접 주소와 hreflang 그대로
    const nav = [...article.matchAll(/<a href="([^"]+)" lang="([^"]+)" hreflang="([^"]+)"/g)].map((m) => [m[1], m[3]]);
    assert.deepEqual(nav, Object.entries(POLICIES).map(([l, p]) => [`${SITE}${p}`, l]));
    assert.match(article, new RegExp(`hreflang="${lang}" aria-current="page"`));
    assert.doesNotMatch(html, /mailto:/i);
    assert.equal((article.match(/data-email-user="privacy" data-email-domain="pifl-labs\.com"/g) ?? []).length, 2);
  });
}

for (const lang of ['ko', 'en', 'ja']) {
  test(`${lang} policy: own canonical, ko/en/ja hreflang, indexable`, { skip }, () => {
    const html = built(POLICIES[lang]);
    assert.match(html, new RegExp(`<html lang="${lang}"`));
    assert.equal(canonical(html), `${SITE}${POLICIES[lang]}`);
    assert.deepEqual(alternates(html), { ko: `${SITE}${POLICIES.ko}`, en: `${SITE}${POLICIES.en}`, ja: `${SITE}${POLICIES.ja}`, 'x-default': `${SITE}${POLICIES.ko}` });
    assert.doesNotMatch(html, /name="robots"/);
  });
}

for (const lang of ['zh-Hans', 'zh-Hant']) {
  test(`${lang} policy: noindex page under /en/ with its own canonical and document language`, { skip }, () => {
    const html = built(POLICIES[lang]);
    assert.match(html, /<html lang="en"/);
    assert.match(html, /<meta name="robots" content="noindex,follow">/);
    assert.equal(canonical(html), `${SITE}${POLICIES[lang]}`);
    assert.deepEqual(alternates(html), { [lang]: `${SITE}${POLICIES[lang]}` });
    assert.match(html, new RegExp(`<main id="main" class="legal-page dream-policy" lang="${lang}"`));
  });
}

test('sitemap lists the indexed pages and leaves out the two Chinese policies', { skip }, () => {
  const xml = read('../dist/sitemap-0.xml');
  for (const path of [...Object.values(LANDINGS), POLICIES.ko, POLICIES.en, POLICIES.ja]) assert.ok(xml.includes(`<loc>${SITE}${path}</loc>`), path);
  assert.doesNotMatch(xml, /pipi-dream\/privacy\/zh-han/);
});

for (const [lang, path] of Object.entries(LANDINGS)) {
  test(`${lang} landing: Android public app with its store name, policy link and support contact`, { skip }, () => {
    const html = built(path);
    assert.ok(html.includes(NAMES[lang]));
    assert.doesNotMatch(html, /class="app-soon-pill"/);
    assert.match(html, /data-store-link="https:\/\/play.google.com\/store\/apps\/details\?id=com.pifl.pipi.dream"/);
    assert.ok(html.includes(`href="/${lang}/apps/pipi-dream/privacy/"`));
    assert.match(html, /data-email-user="support" data-email-domain="pifl-labs\.com"/);
    assert.doesNotMatch(html, /mailto:/i);
    const app = JSON.parse(html.match(/<script type="application\/ld\+json">(\{"@context":"https:\/\/schema\.org","@type":"SoftwareApplication"[\s\S]*?)<\/script>/)[1]);
    assert.equal(app.name, NAMES[lang]);
    assert.equal(app.offers.price, '0');
    assert.deepEqual(app.installUrl, ['https://play.google.com/store/apps/details?id=com.pifl.pipi.dream']);
  });
}

test('registered for its landing only; not yet in the homepage catalog', () => {
  const dream = apps['pipi-dream'];
  assert.equal(dream.status, 'live');
  assert.deepEqual(dream.stores, {android:'https://play.google.com/store/apps/details?id=com.pifl.pipi.dream'});
  assert.equal(appList.some((a) => a.slug === 'pipi-dream'), true);
});
