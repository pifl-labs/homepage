import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// 한글 항해 방침의 광고 정보 설명. 앱은 AdMob 을 쓰고 미국 주 양식이 '판매·공유 거부'를 받으므로 '판매·제공하지 않는다'고 단정하지 않는다.
// 메뉴 이름은 앱의 app_{ko,en,ja}.arb 에 있는 adPrivacyOptions 와 같고, 1.5.4 부터 있다.
const read = path => readFileSync(new URL(`../src/pages/${path}/privacy.astro`, import.meta.url), 'utf8').replace(/<[^>]+>/g, '');
const phrases = {
  ko: ['이용자의 데이터를 돈을 받고 팔지 않습니다', "'판매' 또는 '공유'에 해당할 수 있습니다. 거부하는 방법은 제5조에", '앱 버전 1.5.4부터', "설정 &gt; 데이터 · 개인정보에 '광고 개인정보 다시 고르기'", '따로 묻지 않고 맞춤 광고가 나갈 수 있습니다. 위에 적은 기기 설정으로 광고 ID 전달을 막을 수 있습니다', '광고 게재: Google AdMob을 통한 광고 표시와 성과 측정'],
  en: ['We do not sell your data for money', 'may count as "selling" or "sharing" under the laws of California and some other US states. Section 4', 'From app version 1.5.4', '"Change ad privacy choices" appears in the App under Settings &gt; Data &amp; Privacy', 'Ads may be personalized without asking you first', 'You can stop your advertising ID from being passed on with the device settings', 'we do not ask for your name, email address, contacts, location, or photos'],
  ja: ['お客様のデータを金銭と引き換えに販売することはありません', '「販売」または「共有」に当たる場合があります。拒否する方法は第4条', 'バージョン1.5.4から', '「設定」&gt;「データとプライバシー」に「広告のプライバシー設定を変更」', '事前に確認せずにパーソナライズ広告が表示されることがあります', '上記の端末設定で、広告IDが渡されないようにできます', '株式会社ピープルラブズ'],
};
// 광고 식별자도 개인정보로 볼 수 있으므로 '식별할 수 있는 개인정보를 수집하지 않는다'고 쓰지 않는다.
// 기기 설정은 광고 ID 전달만 막으므로 '그 밖의 지역의 Android'에서 거부할 수 있다고 쓰지 않는다.
const gone = ['위에 적은 기기 설정으로 거부할 수', 'You can opt out with the device settings', '上記の端末設定で拒否できます', 'never collect your name', '株式会社ピプルラボ', 'sell or share your data', '판매·제공하지', '販売・提供しません', 'identifies you.', 'identifies a user', '식별할 수 있는 개인정보를 수집하지 않습니다', '個人を特定できる情報は収集しません'];

for (const [lang, path] of [['en', 'apps/pipi-word-voyage'], ['en', 'en/apps/pipi-word-voyage'], ['ko', 'ko/apps/pipi-word-voyage'], ['ja', 'ja/apps/pipi-word-voyage']]) {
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
