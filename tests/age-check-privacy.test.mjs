import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// 스토어 연령대 확인을 적은 방침 5개(단어장·디데이·물시계·한글 항해·가계부).
// 기준: 모노레포 docs/compliance/US-AGE-SIGNALS-SPEC.md §7-7. 기기에 남는 것은 {mode, changeLocked, recheckAt} 이고 스토어가 준 값은 남지 않는다.
const source = path => readFileSync(new URL(`../src/pages/${path}/privacy.astro`, import.meta.url), 'utf8');
const read = path => source(path).replace(/<[^>]+>/g, '');
const EFFECTIVE = /2026년 12월 28일|December 28, 2026|2026年12月28日|(?:2026-12-28.*){2}/;
const pages = (app, locales = ['en', 'ko', 'ja']) => [['en', `apps/${app}`], ...locales.map(l => [l, `${l}/apps/${app}`])];

const stored = {
  ko: ['성인, 13~17세, 13세 미만, 확인되지 않음', '보호자 승인 대기 여부', '다음 확인 시각'],
  en: ['adult, 13 to 17, under 13, or not confirmed', 'whether a guardian approval is pending', 'the time of the next check'],
  ja: ['成人、13〜17歳、13歳未満、未確認', '保護者の承認待ちかどうか', '次に確認する時刻'],
};
const limits = {
  ko: ['만 18세 미만이거나 스토어가 연령대를 알려 주지 않은 경우', '이 확인은 법을 지키는 데만 씁니다', '이 제한이 적용되지 않을 수 있습니다', '2026년 12월 28일'],
  en: ['under 18, or the store did not provide the age range', 'used only to comply with the law', 'this limit may not apply', 'December 28, 2026'],
  ja: ['満18歳未満の場合、またはストアが年齢層を知らせなかった場合', '法律を守るためだけに使います', 'この制限が適用されないことがあります', '2026年12月28日'],
};
// version = 연령 확인이 들어간 공개 버전, after = 아직 공개 전이라 '이 공개본 다음 업데이트부터'로 적은 앱.
const apps = [
  { app: 'pipi-words', version: '1.1.5' },
  { app: 'pipi-dday', version: '2.0.4' },
  { app: 'pipi-tide', version: '1.4.2', locales: ['en', 'ko'] },
  { app: 'pipi-word-voyage', after: '1.5.2', analytics: true, only: { ko: '광고를 보고 힌트를 열 수는 없으며', en: 'cannot reveal hints by watching an ad', ja: '広告を見てヒントを解放することはできません' } },
  { app: 'pipi-spend', after: '1.0.0', analytics: true, only: { ko: 'Pro를 구매해야', en: 'only by buying Pro', ja: 'Proを購入した場合にのみ' } },
];
const since = {
  ko: a => (a.version ? `앱 버전 ${a.version}부터` : `앱 버전 ${a.after} 다음 업데이트부터`),
  en: a => (a.version ? `app version ${a.version}` : `the update after app version ${a.after}`),
  ja: a => (a.version ? `バージョン${a.version}から` : `バージョン${a.after}の次のアップデートから`),
};
const analytics = { ko: /추적 허용 요청, [^.]*(?:사용 통계|이용 분석)/, en: /the tracking request and [^.]*(?:usage statistics|app analytics)/, ja: /トラッキング許可のリクエスト、[^。]*(?:利用統計|利用分析)/ };

for (const a of apps) test(`${a.app}: every language states the store age check, what stays on the device and what is turned off`, () => {
  for (const [lang, path] of pages(a.app, a.locales)) {
    const text = read(path);
    for (const phrase of [...stored[lang], ...limits[lang], since[lang](a), ...(a.only ? [a.only[lang]] : [])]) assert.ok(text.includes(phrase), `${path}: ${phrase}`);
    // 변경 조항에도 같은 날짜가 있어 머리말 시행일은 따로 본다.
    assert.match((source(path).match(/<p class="legal-date">.*<\/p>/)?.[0] ?? '').replace(/<[^>]+>/g, ' '), EFFECTIVE, `${path}: 머리말 시행일`);
    // 분석 도구가 없는 앱이 '분석을 끈다'고 쓰거나, 있는 앱이 빠뜨리면 안 된다.
    assert.equal(analytics[lang].test(text), Boolean(a.analytics), `${path}: 분석 문구`);
  }
});

test('pipi-spend: the 7 extra languages carry the same row, limit and version', () => {
  const html = readFileSync(new URL('../src/pages/apps/pipi-spend/privacy.astro', import.meta.url), 'utf8');
  const phrases = {
    de: ['erwachsen, 13 bis 17, unter 13 oder nicht bestätigt', 'unter 18 sind oder der Store'],
    fr: ['adulte, 13 à 17 ans, moins de 13 ans ou non confirmée', 'moins de 18 ans ou si le store'],
    es: ['adulto, de 13 a 17 años, menor de 13 años o sin confirmar', 'menor de 18 años o la tienda'],
    pt: ['adulto, 13 a 17 anos, menor de 13 anos ou não confirmada', 'menos de 18 anos ou se a loja'],
    it: ['adulto, da 13 a 17 anni, meno di 13 anni o non confermata', 'meno di 18 anni o se lo store'],
    zh: ['成人、13 至 17 歲、未滿 13 歲或未確認', '未滿 18 歲，或商店未提供年齡範圍'],
    id: ['dewasa, 13 sampai 17 tahun, di bawah 13 tahun, atau belum terkonfirmasi', 'berusia di bawah 18 tahun'],
  };
  for (const [id, list] of Object.entries(phrases)) {
    const sec = html.match(new RegExp(`<section id="${id}"[\\s\\S]*?</section>`))?.[0] ?? '';
    for (const phrase of [...list, '1.0.0', '26.2', 'Pro']) assert.ok(sec.includes(phrase), `${id}: ${phrase}`);
  }
});

// 한 폭: 확인 결과로 달라지는 화면이 없고, 결과를 백업에서 빼며, 인터넷 권한이 없는 앱이라 문장이 다르다.
const hanpok = {
  ko: ['앱 버전 1.3.4부터', '확인 결과로 달라지는 화면이나 기능은 없음', '백업에서 빠지도록 표시', '스토어에서 받은 지 12개월이 지난 뒤', '기기의 Google Play나 iOS가 답을 찾기 위해 스스로 인터넷에 연결할 수 있습니다', '연령대를 앱에 알려 줄지 묻는 창', '모든 기능을 그대로 이용할 수 있습니다'],
  en: ['from app version 1.3.4', 'no screen or feature changes with the result', 'marked to be left out of backups', 'after 12 months have passed since the store gave it', 'Google Play or iOS on your device may connect to the internet on its own', 'may ask whether to share your age range with the App', 'Every feature stays available without sharing it'],
  ja: ['バージョン1.3.4から', '確認の結果によって画面や機能が変わることはない', 'バックアップから除外するよう設定', 'ストアから受け取って12か月が過ぎた後', '端末のGoogle PlayまたはiOSが、答えを調べるために自らインターネットに接続することがあります', '年齢層を本アプリに共有するかをストアが尋ねる画面', 'すべての機能をそのまま利用できます'],
};
test('gathering-scroll: every language states the store age check, what stays on the device and when it goes', () => {
  for (const [lang, path] of pages('gathering-scroll')) {
    const text = read(path);
    for (const phrase of [...stored[lang], ...hanpok[lang]]) assert.ok(text.includes(phrase), `${path}: ${phrase}`);
    assert.match((source(path).match(/<p class="legal-date">.*<\/p>/)?.[0] ?? '').replace(/<[^>]+>/g, ' '), EFFECTIVE, `${path}: 머리말 시행일`);
    assert.match(text.slice(text.search(/제15조|15\. Changes|第15条/)), EFFECTIVE, `${path}: 변경 조항`);
  }
});
