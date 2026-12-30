import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// D-Day·밑그림 방침의 광고 정보 설명. 두 앱은 AdMob 을 쓰고 2026-12-30 에 미국 주 양식을 게시했으므로 '판매·제공하지 않는다'고 단정하지 않는다.
// iOS 에서 추적을 거부해도 비개인화 요청을 따로 하지 않으므로 '비개인화 광고만'이라고 쓰지 않고, 기기 설정은 광고 ID 만 막는다고 쓴다.
// 메뉴 이름은 앱의 app_{ko,en,ja}.arb(D-Day adsPrivacyOptionsTile, 밑그림 adPrivacyChoices)와 같다.
const read = path => readFileSync(new URL(`../src/pages/${path}privacy.astro`, import.meta.url), 'utf8').replace(/<[^>]+>/g, '');
const common = {
  ko: ['개인정보를 돈을 받고 팔지 않습니다', "'판매' 또는 '공유'에 해당할 수 있습니다. 거부하는 방법은", '거부하면 광고 ID(IDFA)는 쓰지 않습니다', '기기 설정으로 광고 ID 전달을 막을 수 있습니다', '거부하면 비개인화 광고만 나갑니다'],
  en: ['We do not sell your personal information for money', 'may count as "selling" or "sharing" under the laws of California and some other US states', 'If you deny it, the advertising ID (IDFA) is not used', 'You can stop your advertising ID from being passed on', 'If you opt out, only non-personalized ads are shown'],
  ja: ['個人情報を金銭と引き換えに販売することはありません', '「販売」または「共有」に当たる場合があります。拒否する方法は', '拒否した場合、広告ID(IDFA)は使用されません', '広告IDが渡されないようにできます', '拒否すると、非パーソナライズ広告のみが表示されます'],
};
const menu = {
  'pipi-dday': { ko: "설정 &gt; 광고에 '광고 개인정보 선택'", en: '"Ad privacy choices" appears in the App under Settings &gt; Ads', ja: '「設定」&gt;「広告」に「広告のプライバシー設定」' },
  'pipi-draw': { ko: "설정에 '광고 개인정보 선택'이 나타나며", en: `"Ad privacy choices" appears in the App's Settings`, ja: '「設定」に「広告のプライバシー設定」が表示され' },
};
// D-Day 2.0.4 는 동의 양식을 끝까지 기다리지 않는다(pipi-dday PR 319 로 고침). 고친 버전이 공개되면 방침의 문장과 함께 지운다.
const early = { ko: '2분 안에 답하지 않으면, 답하기 전에도', en: 'do not answer within two minutes', ja: '2分以内に回答しない場合は、回答前に' };
const gone = ['We do not sell, trade', '(with consent)', '사용자 동의 시)', '(同意時)', '対価を得て', '거부 시 비개인화 광고만 노출', 'If denied, only non-personalized ads', '拒否した場合は非パーソナライズ広告のみ'];
const locales = [['en', ''], ['en', 'en/'], ['ko', 'ko/'], ['ja', 'ja/']];

for (const app of Object.keys(menu)) for (const [lang, dir] of locales) {
  test(`${dir}${app}: ad data may count as a sale, and the policy says what each choice stops`, () => {
    const text = read(`${dir}apps/${app}/`);
    for (const phrase of [...common[lang], menu[app][lang], 'Do Not Sell or Share My Personal Information']) assert.ok(text.includes(phrase), phrase);
    for (const phrase of gone) assert.ok(!text.includes(phrase), phrase);
    assert.equal(text.includes(early[lang]), app === 'pipi-dday', 'D-Day 의 2분 제한 문장');
  });
}

test('the website policy no longer says information is never transferred and points to each app for ads', () => {
  const pointer = { ko: '앱에서 광고를 위해 처리하는 정보는 각 앱의 개인정보처리방침에 적었습니다', en: "described in each app's privacy policy", ja: '各アプリのプライバシーポリシーに記載しています' };
  for (const [lang, dir] of locales) {
    const text = read(dir);
    assert.ok(text.includes(pointer[lang]), `${dir}: ${pointer[lang]}`);
    assert.ok(!text.includes('We do not sell, trade'), dir);
    const day = /\d{4}년 \d{1,2}월 \d{1,2}일|[A-Z][a-z]+ \d{1,2}, \d{4}|\d{4}年\d{1,2}月\d{1,2}日/;
    const [, a, b] = text.match(new RegExp(`(${day.source})(?:부터 적용됩니다|から施行します)|effective as of (${day.source})`)) ?? [];
    assert.equal(a ?? b, text.match(day)?.[0], `${dir}: 시행일이 두 곳에서 다르다`);
  }
});
