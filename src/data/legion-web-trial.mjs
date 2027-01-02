// 물레 군단 / Spinfantry 무료 브라우저 체험판(1~2장·오늘의 판·도전). 설치 없이 열리고 진행은 그 브라우저에만 남는다.
// 체험판과 앱은 같은 버전이다(2027-01-02: 둘 다 1.6.1, https://mohajing.com/spinfantry/version.json). 앱만 먼저 올라가 내용이 달라지면 note 에 그렇게 적는다.
const copy = {
  ko: {
    label: '브라우저에서 무료로 해보기',
    note: '설치 없는 체험판이에요. 1~2장, 오늘의 판, 도전을 할 수 있어요. 진행은 앱으로 옮겨지지 않아요. 최신 브라우저가 필요해요.',
  },
  ja: {
    label: 'ブラウザで無料お試し',
    note: 'インストール不要のお試し版です。第1〜2章、今日のラン、チャレンジを遊べます。進行はアプリに引き継がれません。新しいブラウザが必要です。',
  },
  en: {
    label: 'Play the free browser demo',
    note: 'Nothing to install. The demo has Chapters 1–2, Today’s Game and the Challenge. Progress does not move to the app. You need a recent browser.',
  },
};

export function legionWebTrialFor({ slug, status, lang }) {
  if (slug !== 'pipi-legion' || status !== 'live' || !Object.hasOwn(copy, lang)) return null;
  return { ...copy[lang], href: `https://mohajing.com/spinfantry/${lang}/` };
}
