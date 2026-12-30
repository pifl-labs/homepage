import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// 집중항해 방침의 광고 정보 설명. 앱은 AdMob 을 쓰고 미국 주 양식이 '판매·공유 거부'를 받으므로 '판매·제공하지 않는다'고 단정하지 않는다.
// 메뉴 이름은 앱의 app_{ko,en,ja}.arb 에 있는 adsConsentOptions 와 같다.
const read = path => readFileSync(new URL(`../src/pages/${path}/privacy.astro`, import.meta.url), 'utf8').replace(/<[^>]+>/g, '');
const phrases = {
  ko: ['개인정보를 돈을 받고 팔지 않습니다', "'판매' 또는 '공유'에 해당할 수 있습니다. 거부하는 방법은 제6조에", '유럽경제지역(EEA)·영국·스위스', "설정 &gt; 광고에 '광고 개인정보 옵션'", '따로 묻지 않고 맞춤 광고가 나갈 수 있습니다. 위에 적은 기기 설정으로 광고 ID 전달을 막을 수 있습니다'],
  en: ['We do not sell your personal information for money', 'may count as "selling" or "sharing" under the laws of California and some other US states. Section 6', 'EEA, UK and Switzerland', '"Ad privacy options" appears in the App under Settings &gt; Ads', 'Ads may be personalized without asking you first', 'You can stop your advertising ID from being passed on with the device settings'],
  ja: ['個人情報を金銭と引き換えに販売することはありません', '「販売」または「共有」に当たる場合があります。拒否する方法は第6条', '欧州経済領域(EEA)・英国・スイス', '「設定」&gt;「広告」に「広告のプライバシー設定」', '事前に確認せずにパーソナライズ広告が表示されることがあります', '上記の端末設定で、広告IDが渡されないようにできます'],
};
// 기기 설정은 광고 ID 전달만 막으므로 '그 밖의 지역의 Android'에서 거부할 수 있다고 쓰지 않는다.
const gone = ['위에 적은 기기 설정으로 거부할 수', 'You can opt out with the device settings', '上記の端末設定で拒否できます', 'We do not sell, trade', '(with consent)', '사용자 동의 시', '(同意時)', '対価を得て'];

for (const [lang, path] of [['en', 'apps/pipi-focus'], ['en', 'en/apps/pipi-focus'], ['ko', 'ko/apps/pipi-focus'], ['ja', 'ja/apps/pipi-focus']]) {
  test(`${path}: ad data may count as a sale, and the policy says how to refuse and change the choice`, () => {
    const text = read(path);
    for (const phrase of [...phrases[lang], 'Do Not Sell or Share My Personal Information']) assert.ok(text.includes(phrase), phrase);
    for (const phrase of gone) assert.ok(!text.includes(phrase), phrase);
    // 머리말의 시행일과 변경 조항의 적용일을 따로 고치다 어긋나지 않게 한다.
    const day = /\d{4}년 \d{1,2}월 \d{1,2}일|[A-Z][a-z]+ \d{1,2}, \d{4}|\d{4}年\d{1,2}月\d{1,2}日/;
    const applied = new RegExp(`(${day.source})(?:부터 적용됩니다|から施行します|から適用されます)|effective as of (${day.source})`);
    const [, before, after] = text.match(applied) ?? [];
    assert.equal(before ?? after, text.match(day)?.[0], '시행일이 두 곳에서 다르다');
  });
}
