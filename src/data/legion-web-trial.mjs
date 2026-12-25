// 물레 군단 / Spinfantry 무료 브라우저 체험판(1~2장·오늘의 판·도전). 설치 없이 열리고 진행은 그 브라우저에만 남는다.
// 체험판은 앱보다 이전 버전이다(2026-12-25: 체험판 1.2.0, 앱 1.3.0). 같은 버전으로 올리면 note 의 그 문장을 뺀다.
const copy = {
  ko: {
    label: '브라우저에서 무료로 해보기',
    note: '설치 없는 체험판이에요. 1~2장, 오늘의 판, 도전을 할 수 있어요. 앱보다 이전 버전이라 내용이 조금 다르고, 진행은 앱으로 옮겨지지 않아요. 최신 브라우저가 필요해요.',
  },
  ja: {
    label: 'ブラウザで無料お試し',
    note: 'インストール不要のお試し版です。第1〜2章、今日のラン、チャレンジを遊べます。アプリより前の版なので内容が少しちがいます。進行はアプリに引き継がれません。新しいブラウザが必要です。',
  },
  en: {
    label: 'Play the free browser demo',
    note: 'Nothing to install. The demo has Chapters 1–2, Today’s Game and the Challenge. It is an earlier version than the app, so parts of it differ, and progress does not move to the app. You need a recent browser.',
  },
};

export function legionWebTrialFor({ slug, status, lang }) {
  if (slug !== 'pipi-legion' || status !== 'live' || !Object.hasOwn(copy, lang)) return null;
  return { ...copy[lang], href: `https://mohajing.com/spinfantry/${lang}/` };
}
