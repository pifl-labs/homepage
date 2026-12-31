import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// 한글 항해 1.5.7 부터 파는 '광고 제거'(한 번 구매). 무엇이 남는지와 통계에 무엇이 적히는지를 네 쪽이 똑같이 말한다.
// 상품·단추 이름은 앱의 app_{ko,en,ja}.arb 에 있는 adRemovalTitle · adRemovalRestore 와 같다.
const read = path => readFileSync(new URL(`../src/pages/${path}/privacy.astro`, import.meta.url), 'utf8').replace(/<[^>]+>/g, '');
const phrases = {
  ko: ['설정 &gt; 광고 제거에서 한 번 구매하면', '직접 선택하는 보상형 광고만 남습니다', "'구매 복원'", '카드 등 결제 정보를 받지 않습니다', '영수증을 회사 서버로 보내지 않습니다', '광고 제거의 구매·복원 결과', '상품 ID·가격·통화·수량', '앱 버전 1.5.7부터', '기기 백업의 사본은 백업 설정을 따름'],
  en: ['buying "Remove ads" once in Settings', 'only the rewarded ads you choose to watch for a hint remain', '"Restore purchase"', 'we never receive card or other payment details', 'receipts are not sent to our servers', 'the result of buying or restoring "Remove ads"', 'product ID, price, currency, quantity', 'From app version 1.5.7', 'Copies in device backups follow your backup settings'],
  ja: ['設定の「広告を外す」を一度購入すると', '自分で選ぶリワード広告だけが残ります', '「購入を復元」', 'カードなどの決済情報を受け取りません', 'レシートを当社のサーバーに送信しません', '「広告を外す」の購入・復元の結果', '商品ID・価格・通貨・数量', 'バージョン1.5.7から', '端末のバックアップ内のコピーはバックアップの設定に従います'],
};
// 힌트 광고가 남으므로 '광고가 전혀 없다'고 쓰지 않는다.
const gone = ['모든 광고가 사라', 'removes all ads', 'すべての広告がなくな'];

for (const [lang, path] of [['en', 'apps/pipi-word-voyage'], ['en', 'en/apps/pipi-word-voyage'], ['ko', 'ko/apps/pipi-word-voyage'], ['ja', 'ja/apps/pipi-word-voyage']]) {
  test(`${path}: the ad-removal purchase says what stays, what is kept and what is recorded`, () => {
    const text = read(path);
    for (const phrase of phrases[lang]) assert.ok(text.includes(phrase), phrase);
    for (const phrase of gone) assert.ok(!text.includes(phrase), phrase);
  });
}
