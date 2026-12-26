import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Dialogos terms, 2026-12-26: who can talk with the mentors, what the app does when a store reports an age under 13
// (from app versions released on or after that day: 1.1.5 does not have the limits), and when a source is shown.
const page = dir => readFileSync(new URL(`../src/pages/${dir}apps/dialogos/terms.astro`, import.meta.url), 'utf8');
const text = html => html.slice(html.indexOf('<BaseLayout')).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const expected = {
  ko: {
    effective: '시행일: 2026년 12월 26일',
    facts: [
      '멘토와의 대화(향연 포함)는 만 13세(대한민국은 만 14세, 그 밖에 거주국의 최소 디지털 동의 연령이 더 높으면 그 연령) 이상이어야 이용할 수 있습니다. 그보다 어리면 오늘의 한 문장과 원전 읽기처럼, 쓴 글을 AI로 보내지 않는 기능만 이용할 수 있습니다.',
      '미성년자는 보호자(법정대리인)가 이 약관과 앱의 AI 대화 동의 내용을 함께 읽고 동의한 뒤에 멘토와 대화할 수 있습니다.',
      '2026년 12월 26일 이후 배포되는 앱 버전부터, 법이 요구하는 일부 지역에서는 앱이 Google Play 또는 App Store가 알려 주는 연령대를 확인합니다. 만 13세 미만으로 확인되면 앱은 쓴 글을 AI로 보내지 않고, 답변 신고를 받지 않으며, 구매 화면을 보여 주지 않습니다.',
      '이 제한이 적용되어도 이미 이용 중인 구독은 자동으로 해지되지 않으며, 제4조에 따라 Apple ID / Google Play 계정 설정에서 관리·해지할 수 있습니다. 남아 있는 깊은 대화 묶음은 사라지지 않지만, 멘토와 대화할 수 없는 동안에는 쓸 수 없습니다.',
      '멘토 답변은 퍼블릭 도메인 사상을 바탕으로 AI가 쓴 것으로, 개인적·비상업적 사색을 위해 제공됩니다. 원전 구절을 인용할 때는 출처를 함께 표시합니다.',
      '2026년 12월 26일 개정',
      '제3조(이용 자격)에 멘토와 대화할 수 있는 나이, 보호자 동의, 스토어가 알려 주는 연령대에 따른 제한을 적었습니다.',
      '제7조(지식재산)에서 출처는 원전 구절을 인용할 때 표시한다고 바로잡았습니다.',
    ],
    superseded: ['앱을 사용하려면 만 13세', '출처 표기와 함께 제공'],
  },
  ja: {
    effective: '施行日: 2026年12月26日',
    facts: [
      '賢者との対話(饗宴を含む)は、13歳(韓国では14歳。そのほか居住国の最低デジタル同意年齢がより高い場合はその年齢)以上の方が利用できます。それより年齢が低い方は、今日の一文や原典を読むことなど、書いた内容を AI に送らない機能だけを利用できます。',
      '未成年の方は、保護者(法定代理人)が本規約とアプリ内の AI 対話への同意の内容を一緒に読み、同意したうえで、賢者と対話できます。',
      '2026年12月26日以降に配布されるアプリのバージョンから、法律で求められる一部の地域では、アプリが Google Play または App Store の提供する年齢層を確認します。13歳未満と確認された場合、アプリは書いた内容を AI に送らず、回答の報告を受け付けず、購入画面を表示しません。',
      'この制限が適用されても、利用中のサブスクリプションは自動では解約されません。第4条のとおり Apple ID / Google Play のアカウント設定で管理・解約できます。残っている深い対話のパックはなくなりませんが、賢者と対話できないあいだは使えません。',
      '賢者の返答は パブリックドメイン の思想をもとに AI が書いたもので、個人的・非商用の思索のために提供されます。原典の一節を引用するときは、出典をあわせて表示します。',
      '2026年12月26日改定',
      '第3条(対象年齢)に、賢者と対話できる年齢、保護者の同意、ストアが提供する年齢層に応じた制限を記載しました。',
      '第7条(知的財産)で、出典は原典の一節を引用するときに表示することを正しく記しました。',
    ],
    superseded: ['本アプリの利用には、13歳', '出典の表示とともに'],
  },
  en: {
    effective: 'Effective date: December 26, 2026',
    facts: [
      'To talk with the mentors, including in the Symposium, you must be at least 13 years old (14 in the Republic of Korea, or the minimum digital-consent age in your country if it is higher). If you are younger, you may use only the parts of the app that send nothing you write to AI, such as today\'s line and the sources.',
      'If you are a minor, your parent or guardian must read these Terms and the app\'s AI conversation consent with you and agree before you talk with the mentors.',
      'From app versions released on or after December 26, 2026, in some regions where the law requires it, the app checks the age range that Google Play or the App Store provides. If you are confirmed to be under 13, the app does not send what you write to AI, does not accept reports of replies, and does not show the purchase screen.',
      'These limits do not cancel a subscription you already have. You can manage or cancel it in your Apple ID / Google Play account settings, as described in section 4. A pack of deep conversations you still have is not lost, but it cannot be used while you cannot talk with the mentors.',
      'Mentor replies are written by AI from public-domain source ideas and are provided for your personal, non-commercial reflection. When a reply quotes a passage, its source is shown.',
      'Revised December 26, 2026',
      'Section 3 now states the age for talking with the mentors, the agreement of a parent or guardian, and the limits that follow the age range a store provides.',
      'Section 7 was corrected: a source is shown when a reply quotes a passage.',
    ],
    superseded: ['to use the app.', 'with attributions'],
  },
};
for (const [dir, lang] of [['ko/', 'ko'], ['ja/', 'ja'], ['en/', 'en'], ['', 'en']]) test(`Dialogos terms (${dir || 'root'}): age, guardian and source rules`, () => {
  const t = text(page(dir)), want = expected[lang];
  assert.ok(t.includes(want.effective), want.effective);
  for (const fact of want.facts) assert.ok(t.includes(fact), fact);
  for (const gone of want.superseded) assert.ok(!t.includes(gone), gone);
});

test('Dialogos terms and privacy policy give the same start date and the same limits under 13', () => {
  for (const [dir, start, limits] of [
    ['ko/', '2026년 12월 26일 이후 배포되는 앱 버전', ['쓴 글을 AI로 보내지 않', '답변 신고를 받지 않', '구매 화면을 보여 주지 않']],
    ['ja/', '2026年12月26日以降に配布されるアプリのバージョン', ['書いた内容を AI に送', '回答の報告を受け付け', '購入画面を表示し']],
    ['en/', 'app versions released on or after December 26, 2026', ['not send what', 'not accept reports of replies', 'not show the purchase screen']],
  ]) {
    const privacy = text(readFileSync(new URL(`../src/pages/${dir}apps/dialogos/privacy.astro`, import.meta.url), 'utf8'));
    for (const part of [start, ...limits]) for (const [name, t] of [['terms', text(page(dir))], ['privacy', privacy]]) assert.ok(t.includes(part), `${dir}${name}: ${part}`);
  }
});
