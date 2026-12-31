// pifl-labs.com — 앱 마케팅 랜딩 데이터 (SSOT)
// 모든 카피는 실제 출시 앱 기능에 근거. 과장·미구현 기능 언급 금지.
// 스크린샷은 public/assets/apps/{slug}/{lang}/*.webp (언어별 캡션 박힘).
import type { Lang } from '../i18n/ui';
import haru100Evidence from '../../public/archive-haru-ios-10-20261208.json' with {type:'json'};
import iOSMarketEvidence from '../../public/archive-ios-market-updates-20261202.json' with {type:'json'};

export interface AppShot {
  file: string;   // webp 파일명 (확장자 제외) — {slug}/{lang}/{file}.webp
  label: string;  // 스크린샷 보조 제목
  desc: string;   // 한 줄 설명
}
export interface AppFeature {
  icon: string;   // Font Awesome 클래스
  title: string;
  desc: string;
}
export interface AppContent {
  tagline: string;   // hero 한 줄 카피
  lede: string;      // hero 부연
  metaDesc?: string; // SEO meta description (없으면 lede 자동 축약). 긴 lede 어색한 절단 방지용.
  shotsTitle: string;
  featuresTitle: string;
  ctaTitle: string;
  ctaSub: string;
  downloadNote?: string; // 다운로드 직전 무료 범위·통신·결제 조건 (필요한 앱만)
  shots: AppShot[];
  features: AppFeature[];
}
export interface StoreLinks { ios?: string; android?: string }
/** 스토어 실측 릴리스 사실 — 출처: iTunes Lookup API + Play 스토어 페이지 (수기 추정 금지). */
export interface StoreRelease { version: string; updated: string; checkedAt?: string } // updated = ISO yyyy-mm-dd
export interface AppRelease {
  ios?: StoreRelease;
  /** Same-day public evidence by storefront; not inferred from page language. */
  iosMarkets?: Record<'KR' | 'US' | 'JP', StoreRelease>;
  android?: StoreRelease;
  /** 최초 공개일(양 스토어 중 빠른 쪽) */
  since?: string;
  /** 기존 공통 스냅샷의 확인일. 재관측한 플랫폼은 StoreRelease.checkedAt을 별도로 남긴다. */
  checkedAt: string;
}
/** https://developers.google.com/search/docs/appearance/structured-data/software-app */
export type GoogleApplicationCategory =
  | 'GameApplication' | 'SocialNetworkingApplication' | 'TravelApplication'
  | 'ShoppingApplication' | 'SportsApplication' | 'LifestyleApplication'
  | 'BusinessApplication' | 'DesignApplication' | 'DeveloperApplication'
  | 'DriverApplication' | 'EducationalApplication' | 'HealthApplication'
  | 'FinanceApplication' | 'SecurityApplication' | 'BrowserApplication'
  | 'CommunicationApplication' | 'DesktopEnhancementApplication'
  | 'EntertainmentApplication' | 'MultimediaApplication' | 'HomeApplication'
  | 'UtilitiesApplication' | 'ReferenceApplication';

export interface AppMeta {
  slug: string;
  name: string;
  /** 스토어 등재명이 언어별로 다른 앱만 지정 (미지정 언어는 name 사용) */
  nameByLang?: Partial<Record<Lang, string>>;
  /** 제품명이 바뀌어도 기존 이름으로 찾을 수 있게 병기한다. */
  previousName?: string;
  /** 이전 이름이 언어마다 달랐던 앱만 지정한다(미지정 언어는 previousName). */
  previousNameByLang?: Partial<Record<Lang, string>>;
  /** 스토어별 공개 표시명 스냅샷. 변경 출처는 docs/release의 날짜별 공개 근거, 이전 관측일은 release.checkedAt. */
  storeNames?: Record<'ios' | 'android', Record<Lang, string>>;
  storeNamesCheckedAt?: string;
  status: 'live' | 'soon';
  category: Record<Lang, string>;
  stores: StoreLinks;
  /** Country-qualified iOS destination; never infer availability from page language. */
  iosStorefront?: 'KR';
  androidStorefront?: 'KR';
  /** Google 지원 applicationCategory. 알려진 분류만 출력하며 미지정은 생략한다. */
  schemaCategory?: GoogleApplicationCategory;
  /** 출시 앱만 — 스토어 실측 버전·업데이트일. 카드/랜딩/구조화 데이터가 공유하는 SSOT. */
  release?: AppRelease;
  /** hero 대표 스크린샷 file 명. 스크린샷이 아직 없는 '출시 예정' 앱은 생략한다. */
  privacyPath?: string | null;
  heroShot?: string;
  /** false when no verified localized store preview is available; never substitute an icon or invented UI. */
  catalogPreview?: boolean;
  content: Record<Lang, AppContent>;
}

/** 언어별 표시명 — 스토어 등재명과 일치시킨다 (예: ko '피피 낱말항해'). */
export const appName = (app: AppMeta, lang: Lang): string => app.nameByLang?.[lang] ?? app.name;

// 앱 상태 라벨 (홈 카드 배지용) — 3개 홈 파일이 공유하는 SSOT
export const statusLabels: Record<Lang, { live: string; soon: string }> = {
  ko: { live: '출시됨', soon: '출시 예정' },
  ja: { live: '公開中', soon: '公開予定' },
  en: { live: 'Live', soon: 'Soon' },
};

// 스토어 배지 라벨 (status·플랫폼별)
export const storeLabels: Record<Lang, { ios: string; android: string; soon: string; onIos: string; onAndroid: string }> = {
  ko: { ios: 'App Store', android: 'Google Play', soon: '출시 예정', onIos: 'App Store에서 받기', onAndroid: 'Google Play에서 받기' },
  ja: { ios: 'App Store', android: 'Google Play', soon: '公開予定', onIos: 'App Storeで入手', onAndroid: 'Google Playで入手' },
  en: { ios: 'App Store', android: 'Google Play', soon: 'Coming soon', onIos: 'Download on the App Store', onAndroid: 'Get it on Google Play' },
};

const observedIOSMarkets = (slug: keyof typeof iOSMarketEvidence.apps): AppRelease['iosMarkets'] => {
  const markets = iOSMarketEvidence.apps[slug].markets;
  const {observedAt: checkedAt} = iOSMarketEvidence;
  return {
    KR: {version: markets.KR.version, updated: markets.KR.dateKST, checkedAt},
    US: {version: markets.US.version, updated: markets.US.dateKST, checkedAt},
    JP: {version: markets.JP.version, updated: markets.JP.dateKST, checkedAt},
  };
};

const focus: AppMeta = {
  slug: 'pipi-focus',
  schemaCategory: 'BusinessApplication',
  name: 'Pomodoro at Sea: Focus Timer',
  nameByLang: { ko: '집중항해: 포모도로 타이머', ja: '集中航海：ポモドーロタイマー' },
  previousName: 'PiPi Focus',
  // 이름/버전 확인이며 다음 승인 아이콘의 공개 배포를 뜻하지 않는다.
  storeNames: {
    ios: { ko: '집중항해: 포모도로 타이머', ja: '集中航海：ポモドーロタイマー', en: 'Pomodoro at Sea: Focus Timer' },
    android: { ko: '집중항해: 포모도로 타이머', ja: '集中航海：ポモドーロタイマー', en: 'Pomodoro at Sea: Focus Timer' },
  },
  status: 'live',
  category: { ko: '생산성 · 집중', ja: '生産性 · 集中', en: 'Productivity · Focus' },
  stores: {
    ios: 'https://apps.apple.com/app/pipi-focus-pirate-pomodoro/id6762258878',
    android: 'https://play.google.com/store/apps/details?id=com.pifl.pipi.focus',
  },
  // 2026-11-02: Apple public KR/JP/US lookup + Google Play KO/JA/EN listing, cross-checked with both consoles.
  release: {
    // 1.3.2 on both stores, days in Korean time: public/archive-focus-132-20261230.json
    ios: { version: '1.3.2', updated: '2026-12-30', checkedAt: '2026-12-30' },
    android: { version: '1.3.2', updated: '2026-12-29', checkedAt: '2026-12-30' },
    // First release date unverified: May 15 was a review receipt, not launch.
    checkedAt: '2026-11-02',
  },
  heroShot: 'sail',
  content: {
    ko: {
      tagline: '집중은 한 번의 항해다',
      lede: '집중하는 동안 PiPi의 배가 바다를 건넙니다. 완주한 집중 시간이 25분 쌓일 때마다 보물을 얻고, 항해를 거듭할수록 배가 자라고 새로운 섬과 선장 꾸미기 아이템이 열려요. 포모도로를 대항해로 바꾼 집중 타이머.',
      metaDesc: '포모도로를 대항해로. 25분 집중하면 배가 바다를 건너고 보물이 쌓입니다. PiPi 선장 꾸미기와 항해 기록까지. iOS · Android 무료.',
      shotsTitle: '한 번의 세션, 한 번의 항해',
      featuresTitle: '왜 집중항해인가',
      ctaTitle: '첫 항해를 시작하세요',
      ctaSub: 'iOS · Android에서 무료로.',
      shots: [
        { file: 'sail',        label: '출항하라',          desc: '25분 타이머로 한 번의 항해를 시작합니다.' },
        { file: 'voyage',      label: '집중하는 동안 항해', desc: '타이머가 도는 동안 배가 실제로 바다를 건넙니다.' },
        { file: 'treasure',    label: '집중이 쌓이면 보물', desc: '완주한 집중 시간이 25분 쌓일 때마다 보물을 하나씩 얻습니다.' },
        { file: 'collection',  label: '보물 도감',          desc: '동전·조개·보석·유물을 등급별로 수집합니다.' },
        { file: 'customize',   label: 'PiPi 선장 꾸미기',   desc: '해적 모자·안대·왕관을 항해로 잠금 해제.' },
        { file: 'progress',    label: '항해 기록',          desc: '주간 집중 추이와 섬 탐험으로 진척을 한눈에.' },
      ],
      features: [
        { icon: 'fa-ban',          title: '집중 중 광고 없음', desc: '집중을 깨는 광고는 항해 중 절대 띄우지 않습니다.' },
        { icon: 'fa-wifi',         title: '집중 기록 보관', desc: 'iOS: 계정 없이 시작해요. 집중 기록은 기기에 저장해요. 광고·구매에는 인터넷이 필요해요.' },
        { icon: 'fa-ship',         title: '항해할수록 자라는 배', desc: '완주하면 실리는 상자로 조각배를 전설의 기함까지 여섯 단계로 키워요. 보물과 훈장이 모이고 새 섬도 열려요. 쉬고 싶을 땐 물 위를 끌어 배를 몰아 보세요. 타이머는 그대로 흘러가요.' },
        { icon: 'fa-volume-high', title: '선실 라디오', desc: 'iOS 1.1.0: 로파이와 빗소리를 겹쳐요. 각각의 음량 조절과 항해 중 소리 변경도 가능해요.' },
      ],
    },
    ja: {
      tagline: '集中は、一度の航海。',
      lede: '集中している間、PiPiの船が海を渡ります。完走した集中時間が25分たまるごとに宝物が手に入り、航海を重ねるほど船が育って、新しい島や船長の衣装が増えていきます。ポモドーロを大航海に変えた集中タイマー。',
      metaDesc: 'ポモドーロを大航海に。25分の集中で船が海を渡り、宝物が貯まります。PiPi船長の着せ替えと航海の記録も。iOS · Android 無料。',
      shotsTitle: '一度のセッション、一度の航海',
      featuresTitle: '集中航海を選ぶ理由',
      ctaTitle: '最初の航海を始めよう',
      ctaSub: 'iOS · Android で無料。',
      shots: [
        { file: 'sail',        label: '出航せよ',            desc: '25分タイマーで一度の航海を始めます。' },
        { file: 'voyage',      label: '集中する間、航海',     desc: 'タイマーが回る間、船が実際に海を渡ります。' },
        { file: 'treasure',    label: '集中がたまると宝物',   desc: '完走した集中時間が25分たまるごとに宝物を一つ獲得。' },
        { file: 'collection',  label: '宝物コレクション',     desc: 'コイン・貝殻・宝石・遺物をレア度別に収集。' },
        { file: 'customize',   label: 'PiPi船長を着せ替え',   desc: '海賊帽・眼帯・王冠を航海でアンロック。' },
        { file: 'progress',    label: '航海の記録',           desc: '週間の集中推移と島の探検で進捗をひと目で。' },
      ],
      features: [
        { icon: 'fa-ban',          title: '集中中は広告なし',   desc: '集中を妨げる広告は航海中に一切表示しません。' },
        { icon: 'fa-wifi',         title: '集中記録の保存',  desc: 'iOS：登録不要。集中記録は端末に保存。広告・購入には通信が必要です。' },
        { icon: 'fa-ship',         title: '航海するほど育つ船', desc: '完走すると積める木箱で、小舟が6段階を経て伝説の旗艦まで育ちます。宝物や勲章が集まり、新しい島も開きます。ひと息つきたいときは、水面をなぞって船を操縦。タイマーは止まりません。' },
        { icon: 'fa-volume-high', title: '船室ラジオ', desc: 'iOS 1.1.0：ローファイと雨音を重ねて再生。音量は別々に調整。航海中も音を選べます。' },
      ],
    },
    en: {
      tagline: 'Focus is a single voyage.',
      lede: "PiPi's ship crosses the sea while you focus. Every 25 minutes of completed focus earns a treasure, and as you finish more voyages your ship grows and new islands and captain outfits open up. A focus timer that turns the Pomodoro into a grand voyage.",
      metaDesc: 'Turn the Pomodoro into a voyage. Focus 25 minutes, sail the sea, earn treasure and dress up Captain PiPi. Free on iOS & Android, no account needed.',
      shotsTitle: 'One session, one voyage',
      featuresTitle: 'Why Pomodoro at Sea',
      ctaTitle: 'Set sail on your first voyage',
      ctaSub: 'Free on iOS & Android.',
      shots: [
        { file: 'sail',        label: 'Set sail',              desc: 'Start a voyage with a single 25-minute timer.' },
        { file: 'voyage',      label: 'Sail while you focus',  desc: 'Your ship actually crosses the sea as the timer runs.' },
        { file: 'treasure',    label: 'Focus earns treasure',  desc: 'Earn a piece of treasure for every 25 minutes of completed focus.' },
        { file: 'collection',  label: 'Treasure collection',   desc: 'Collect coins, shells, gems and artifacts by rarity.' },
        { file: 'customize',   label: 'Dress up Captain PiPi', desc: 'Unlock pirate hats, eye patches and crowns by voyaging.' },
        { file: 'progress',    label: 'Voyage log',            desc: 'See weekly focus trends and island exploration at a glance.' },
      ],
      features: [
        { icon: 'fa-ban',          title: 'No ads while focusing', desc: 'We never interrupt a voyage with a focus-breaking ad.' },
        { icon: 'fa-wifi',         title: 'Local focus records', desc: 'iOS: no account needed. Focus records stay on-device. Ads and purchases need internet.' },
        { icon: 'fa-ship',         title: 'A ship that grows', desc: 'Crates from finished voyages grow your skiff through six stages into the Legendary Flagship. Treasure and medals add up, and new islands open. Need a breather? Drag on the water to steer. The timer keeps running.' },
        { icon: 'fa-volume-high', title: 'Cabin Radio', desc: "On iOS 1.1.0, layer lo-fi with rain, adjust each volume and switch sounds mid-voyage." },
      ],
    },
  },
};

const hello: AppMeta = {
  slug: 'pipi-hello',
  schemaCategory: 'EducationalApplication',
  name: 'KanaSprout: Japanese for Kids',
  nameByLang: { ko: '말놀이 새싹: 어린이 일본어', ja: 'ハングルの芽：子どもの韓国語' },
  previousName: 'PiPi Hello',
  storeNames: {
    ios: { ko: '말놀이 새싹: 어린이 일본어', ja: 'ハングルの芽：子どもの韓国語', en: 'KanaSprout: Japanese for Kids' },
    android: { ko: '말놀이 새싹: 어린이 일본어', ja: 'ハングルの芽：子どもの韓国語', en: 'KanaSprout: Japanese for Kids' },
  },
  status: 'live',
  category: { ko: '교육 · 어린이 일본어', ja: '教育 · こども韓国語', en: 'Education · Kids Japanese' },
  stores: {
    ios: 'https://apps.apple.com/app/id6777299814',
    android: 'https://play.google.com/store/apps/details?id=com.pifl.pipi.hello',
  },
  // 2026-11-02: Apple public KR/JP/US lookup + Google Play KO/JA/EN listing, cross-checked with both consoles.
  // 1.1.4 on both stores: public/archive-hello-ios-114-20261228.json, public/archive-hello-android-114-20261230.json.
  release: {
    ios: { version: '1.1.4', updated: '2026-12-28', checkedAt: '2026-12-28' },
    android: { version: '1.1.4', updated: '2026-12-30', checkedAt: '2026-12-30' },
    since: '2026-06-24',
    checkedAt: '2026-11-02',
  },
  heroShot: 'home',
  content: {
    ko: {
      tagline: '첫 일본어 한마디를,\n놀이처럼',
      lede: '6~8세 우리 아이의 첫 일본어. 히라가나·가타카나부터 기초 단어·인사까지, 글자카드와 듣기 놀이로 하나씩 인출하며 익혀요. 광고 없이, 계정 없이, 100% 기기 안에서.',
      metaDesc: '6~8세 어린이의 첫 일본어. 히라가나·가타카나·기초 단어·인사를 놀이처럼. 광고 0, 데이터 수집 0, 부모게이트로 안전하게.',
      shotsTitle: '글자에서 첫 한마디까지',
      featuresTitle: '부모가 안심하는 이유',
      ctaTitle: '첫 일본어, 오늘 시작해요',
      ctaSub: '무료 설치 · 앱 내 구매가 있습니다.',
      shots: [
        { file: 'home',  label: '오늘의 학습',      desc: '지도를 따라 글자와 단어를 차례로 만나요.' },
        { file: 'cards', label: '글자카드',         desc: '히라가나·가타카나를 그림·소리와 함께.' },
        { file: 'words', label: '기초 단어',        desc: '동물·숫자·색깔 같은 첫 단어 100개.' },
        { file: 'learn', label: '소리로 익히는 드릴', desc: '듣고 고르며 글자를 인출해요.' },
        { file: 'write', label: '획순 따라 쓰기',    desc: '손가락으로 획순을 따라 그으며 익혀요.' },
      ],
      features: [
        { icon: 'fa-ban',           title: '광고 0',         desc: '아이가 보는 화면에 광고 surface가 하나도 없습니다.' },
        { icon: 'fa-shield-halved', title: '데이터 수집 0',  desc: '계정도 서버도 없이, 학습 기록은 100% 기기 안에만.' },
        { icon: 'fa-user-shield',   title: '부모게이트',     desc: '결제·설정은 어른용 곱셈 문제를 통과해야 열려요.' },
        { icon: 'fa-volume-high',   title: '듣고 익히는 발음', desc: '기기 TTS로 글자·단어 소리를 바로 들려줘요(녹음 없음).' },
      ],
    },
    ja: {
      tagline: 'はじめての韓国語を、\nあそぶように。',
      lede: '6〜8歳のはじめての韓国語。ハングルの反切表から基礎単語・あいさつまで、文字カードと聞き取り遊びでひとつずつ覚えます。広告なし、アカウントなし、100%端末の中で。',
      metaDesc: '6〜8歳のはじめての韓国語。ハングル・基礎単語・あいさつをあそぶように。広告ゼロ、データ収集ゼロ、保護者ゲートで安心。',
      shotsTitle: '文字から最初のひとことまで',
      featuresTitle: '保護者が安心できる理由',
      ctaTitle: 'はじめての韓国語を、今日から。',
      ctaSub: '無料でダウンロードできます。アプリ内課金があります。',
      shots: [
        { file: 'home',  label: '今日の学習',        desc: 'マップに沿って文字や単語を順番に。' },
        { file: 'cards', label: '文字カード',        desc: 'ハングルを絵と音といっしょに。' },
        { file: 'words', label: '基礎単語',          desc: '動物・数・色などはじめての単語100。' },
        { file: 'learn', label: '音で覚えるドリル',   desc: '聞いて選んで文字を思い出す。' },
        { file: 'match', label: '音と文字のマッチング', desc: '音を聞いて正しい文字を合わせる遊び。' },
      ],
      features: [
        { icon: 'fa-ban',           title: '広告ゼロ',       desc: '子どもの画面に広告は一切表示されません。' },
        { icon: 'fa-shield-halved', title: 'データ収集ゼロ', desc: 'アカウントもサーバーもなく、記録は100%端末内だけ。' },
        { icon: 'fa-user-shield',   title: '保護者ゲート',   desc: '課金や設定は大人向けの計算問題を解いてから。' },
        { icon: 'fa-volume-high',   title: '聞いて覚える発音', desc: '端末のTTSで文字や単語の音をすぐに再生(録音なし)。' },
      ],
    },
    en: {
      tagline: "Learn and play,\none kana at a time.",
      lede: 'A first Japanese for kids aged 6–8. From hiragana and katakana to basic words and greetings, learned by recall with letter cards and listening games. No ads, no account, fully on device.',
      metaDesc: 'A first Japanese for kids 6–8. Hiragana, katakana, first words and greetings through play. No ads, no data collected, 100% on-device with a parental gate.',
      shotsTitle: 'From letters to a first hello',
      featuresTitle: 'Why KanaSprout',
      ctaTitle: 'Start their first Japanese today',
      ctaSub: 'Free to download. Offers in-app purchases.',
      shots: [
        { file: 'home',  label: "Today's lesson",  desc: 'Follow the map through letters and words, one at a time.' },
        { file: 'cards', label: 'Letter cards',    desc: 'Hiragana and katakana paired with picture and sound.' },
        { file: 'words', label: 'First words',     desc: '100 first words — animals, numbers, colors.' },
        { file: 'learn', label: 'Learn by listening', desc: 'Listen and choose to recall each letter.' },
        { file: 'write', label: 'Trace the strokes',  desc: 'Follow the stroke order with a fingertip.' },
      ],
      features: [
        { icon: 'fa-ban',           title: 'Zero ads',          desc: 'No ads anywhere — not a single ad surface a child can see.' },
        { icon: 'fa-shield-halved', title: 'Zero data collected', desc: 'No account, no server — every record stays on the device.' },
        { icon: 'fa-user-shield',   title: 'Parental gate',     desc: 'Payments and settings open only after an adult math problem.' },
        { icon: 'fa-volume-high',   title: 'Hear every sound',  desc: 'On-device TTS plays each letter and word aloud (no recording).' },
      ],
    },
  },
};

const words: AppMeta = {
  slug: 'pipi-words',
  schemaCategory: 'EducationalApplication',
  name: 'Vocab Routine: JLPT & TOPIK',
  nameByLang: { ko: '단어루틴: JLPT 일본어 단어장', ja: 'ことば習慣：TOPIK韓国語単語帳' },
  previousName: 'PiPi Words',
  storeNamesCheckedAt: '2026-11-16',
  storeNames: {
    ios: { ko: '단어루틴: JLPT 일본어 단어장', ja: 'ことば習慣：TOPIK韓国語単語帳', en: 'Vocab Routine: JLPT & TOPIK' },
    android: { ko: '단어루틴: JLPT 일본어 단어장', ja: 'ことば習慣：韓国語・TOPIK単語帳', en: 'Vocab Routine: JLPT & TOPIK' },
  },
  status: 'live',
  category: { ko: '교육 · 어휘', ja: '教育 · 語彙', en: 'Education · Vocabulary' },
  stores: {
    ios: 'https://apps.apple.com/app/pipi-words-jlpt-topik-vocab/id6770267735',
    android: 'https://play.google.com/store/apps/details?id=com.pifl.pipi.words',
  },
  // 2026-11-02: Apple public KR/JP/US lookup + Google Play KO/JA/EN listing, cross-checked with both consoles.
  // Keep dated release evidence separate for Android and iOS.
  release: {
    ios: { version: '1.1.5', updated: '2026-12-27', checkedAt: '2026-12-30' },
    // 12/30 Lookup: KR, JP and US all serve 1.1.5.
    android: { version: '1.1.5', updated: '2026-12-26', checkedAt: '2026-12-30' },
    since: '2026-05-29',
    checkedAt: '2026-11-02',
  },
  heroShot: 'home',
  content: {
    ko: {
      tagline: '바다를 건너, 말을 잇다',
      lede: 'JLPT N5~N1·TOPIK 1~6급 어휘를 카드와 퀴즈로 복습하세요. iOS와 Android에서 뜻을 보고 손글씨로 쓴 뒤 정답과 직접 비교합니다. 자동 채점은 하지 않습니다.',
      metaDesc: 'JLPT·TOPIK 한일 단어장, 카드·퀴즈·SM-2 복습 일정. iOS·Android 손글씨로 학습한 단어를 쓰고 정답과 직접 비교합니다. 자동 채점 없음. 무료 설치·앱 내 구매.',
      shotsTitle: '항해하듯 쌓이는 어휘 학습',
      featuresTitle: '왜 단어루틴인가',
      ctaTitle: '오늘 단어 학습을 시작하세요',
      ctaSub: '하루 학습 횟수 제한 없이 공부하세요. 무료 설치 · 광고와 선택형 구매가 있습니다.',
      shots: [
        { file: 'home',         label: '오늘의 학습 한눈에', desc: '오늘 외울 단어와 연속 학습일을 홈에서 바로.' },
        { file: 'study',        label: '레벨별 덱 선택',     desc: 'JLPT·TOPIK 레벨을 골라 단어 항해를 시작.' },
        { file: 'flashcard',    label: '카드로 가볍게',       desc: '최빈출 표시와 발음 듣기가 있는 플래시카드.' },
        { file: 'voyage',       label: '항해 지도로 진도',    desc: '레벨은 섬으로, 진도는 항로로 한눈에.' },
        { file: 'achievements', label: '업적으로 쌓이는 습관', desc: '연속 학습일과 업적이 매일의 학습을 보상.' },
      ],
      features: [
        { icon: 'fa-pen',        title: '손글씨 복습', desc: '배운 단어의 뜻을 보고 쓰고 정답과 직접 비교합니다. 자동 채점과 획순 평가는 없습니다.' },
        { icon: 'fa-rotate',    title: 'SM-2 간격 반복',     desc: '학습 응답에 따라 단어별 다음 복습 날짜를 정합니다.' },
        { icon: 'fa-language',  title: '한일 양방향',        desc: '한국인은 일본어, 일본인은 한국어 — 한 앱에서.' },
        { icon: 'fa-wifi',      title: '오프라인 학습',       desc: '학습 기록은 기기에 저장합니다. 광고와 스토어 이용, 구매 복원에는 네트워크가 사용됩니다.' },
      ],
    },
    ja: {
      tagline: '海を越えて、言葉をつなぐ',
      lede: 'JLPT N5〜N1・TOPIK 1〜6級の語彙をカードとクイズで復習。iOSとAndroidで意味を見て手書きし、自分で正解と比べます。自動採点なし。',
      metaDesc: 'JLPT・TOPIK韓日単語帳、カード・クイズとSM-2復習予定。iOS・Androidで学習済みの単語を手書きし、自分で正解と比較。自動採点なし。無料ダウンロード・アプリ内課金あり。',
      shotsTitle: '航海のように積み上がる語彙学習',
      featuresTitle: 'ことば習慣を選ぶ理由',
      ctaTitle: '今日から単語学習を始めよう',
      ctaSub: '一日の学習回数に上限はありません。無料でダウンロード。広告と任意のアプリ内課金があります。',
      shots: [
        { file: 'home',         label: '今日の学習をひと目で', desc: '今日覚える単語と連続学習日をホームですぐに。' },
        { file: 'study',        label: 'レベル別デッキ選択',   desc: 'JLPT·TOPIKのレベルを選んで単語の航海へ。' },
        { file: 'flashcard',    label: 'カードで気軽に',       desc: '頻出表示と発音再生つきのフラッシュカード。' },
        { file: 'voyage',       label: '航海マップで進捗',     desc: 'レベルは島、進捗は航路でひと目で。' },
        { file: 'achievements', label: '実績で続く習慣',       desc: '連続学習日と実績が毎日の学習にごほうびを。' },
      ],
      features: [
        { icon: 'fa-pen',        title: '手書きで復習',   desc: '意味を見て書き、正解と自分で比べます。自動採点や筆順評価はしません。' },
        { icon: 'fa-rotate',    title: 'SM-2 間隔反復',      desc: '学習の回答に応じて、単語ごとの次の復習日を決めます。' },
        { icon: 'fa-language',  title: '韓日双方向',         desc: '日本人は韓国語、韓国人は日本語 — 一つのアプリで。' },
        { icon: 'fa-wifi',      title: 'オフライン学習',      desc: '学習記録は端末に保存。広告・ストア・購入の復元にはネット接続を使います。' },
      ],
    },
    en: {
      tagline: 'Cross the sea, connect words.',
      lede: 'Review JLPT N5–N1 and TOPIK 1–6 vocabulary with cards and quizzes. On iOS and Android, write learned words from their meanings, then compare your answer. No automatic grading.',
      metaDesc: 'JLPT/TOPIK cards, quizzes and SM-2 review. Handwriting with self-comparison, not automatic grading. No daily practice cap; ads and optional purchases.',
      shotsTitle: 'Words, card by card',
      featuresTitle: 'Why Vocab Routine',
      ctaTitle: 'Start studying today',
      ctaSub: 'Free download. Study without a daily cap. Ads and optional word-pack or lifetime purchases.',
      shots: [
        { file: 'home',         label: "Today's study at a glance", desc: "See today's words and your streak right on the home." },
        { file: 'study',        label: 'Pick a level deck',         desc: 'Choose a JLPT or TOPIK level and start the voyage.' },
        { file: 'flashcard',    label: 'Light, card by card',       desc: 'Flashcards with high-frequency tags and audio playback.' },
        { file: 'voyage',       label: 'Progress on the map',       desc: 'Levels as islands, progress as a sailing route.' },
        { file: 'achievements', label: 'A habit that adds up',      desc: 'Streaks and achievements reward your daily study.' },
      ],
      features: [
        { icon: 'fa-pen',        title: 'Handwriting review', desc: 'Write learned words from their meanings, then compare answers yourself. No automatic grading or stroke-order checks.' },
        { icon: 'fa-rotate',    title: 'SM-2 spaced repetition', desc: 'Sets each word’s next review date from your study responses.' },
        { icon: 'fa-language',  title: 'Two-way Korean–Japanese', desc: 'Learn Japanese or Korean — both directions, one app.' },
        { icon: 'fa-wifi',      title: 'Study offline',      desc: 'Study records stay on your device. Ads, stores and purchase restoration use the network.' },
      ],
    },
  },
};

const dday: AppMeta = {
  slug: 'pipi-dday',
  schemaCategory: 'LifestyleApplication',
  name: 'Until That Day: Countdown',
  nameByLang: { ko: '그날까지: 디데이·기념일 위젯', ja: 'その日まで：カウントダウン' },
  previousName: 'PiPi D-Day',
  // 양 스토어 표시명 공개 확인 2026-10-14 (docs/release/public-facts-20261014.json).
  storeNames: {
    ios: { ko: '그날까지: 디데이·기념일 위젯', ja: 'その日まで：カウントダウン', en: 'Until That Day: Countdown' },
    android: { ko: '그날까지: 디데이·기념일 위젯', ja: 'その日まで：カウントダウン', en: 'Until That Day: Countdown' },
  },
  status: 'live',
  category: { ko: '생산성 · 디데이', ja: '生産性 · カウントダウン', en: 'Productivity · Countdown' },
  stores: {
    ios: 'https://apps.apple.com/app/pipi-d-day/id6770268950',
    android: 'https://play.google.com/store/apps/details?id=com.pifl.pipi.dday',
  },
  // 2026-11-02: Apple public KR/JP/US lookup + Google Play KO/JA/EN listing, cross-checked with both consoles.
  release: {
    ios: { version: '2.0.4', updated: '2026-12-27', checkedAt: '2026-12-30' },
    android: { version: '2.0.5', updated: '2026-12-31', checkedAt: '2026-12-31' },
    since: '2026-06-02',
    checkedAt: '2026-11-02',
  },
  heroShot: 'home',
  content: {
    ko: {
      tagline: '모든 순간이\n목적지로 향하는 항해',
      lede: '아이의 백일, 커플의 주년, 월급날, 시험일, 가족 행사까지 — 기다리는 날을 세어 주는 디데이·기념일 카운트다운. 날짜마다 내 사진을 넣고, 음력 날짜도 그대로 세며, 홈 화면 위젯으로 매일 확인합니다.',
      metaDesc: '아이 백일·커플 주년·월급날·시험일을 세는 디데이·기념일 위젯. 날짜마다 사진, 음력 날짜, 원하는 날·시각 알림. 계정 없이 날짜 5개까지 무료, Pro는 한 번 결제.',
      shotsTitle: '남은 날이 항해가 되는 순간',
      featuresTitle: '왜 그날까지인가',
      ctaTitle: '지금 항해를 시작하세요',
      ctaSub: '무료 설치 · 앱 내 구매가 있습니다.',
      shots: [
        { file: 'home',        label: '모든 D-Day를 한눈에',  desc: '수능·기념일·전역까지, 소중한 날을 홈에서 바로 확인.' },
        { file: 'detail',      label: 'PiPi가 6단계로 반응',   desc: '남은 날에 따라 표정이 바뀌는 항해형 카운트다운 상세.' },
        { file: 'widget_skin', label: '홈 화면 위젯 스킨 6종', desc: '기본 항해부터 보물섬·폭풍우까지 위젯을 골라요.' },
        { file: 'form',        label: '어떤 날이든 등록',      desc: '카테고리 8종·색상 8가지, 카운트다운·업 모두 지원.' },
        { file: 'onboarding',  label: 'PiPi와 함께 출항',      desc: 'PiPi가 당신의 모든 항해를 함께 카운트다운합니다.' },
      ],
      features: [
        { icon: 'fa-calendar-check',   title: '아이·커플·월급날까지', desc: '백일과 생일, 커플 주년, 월급날, 시험일, 가족 행사를 알맞게 계산합니다. 음력 날짜도 매년 반복할 수 있어요.' },
        { icon: 'fa-table-cells-large', title: '사진과 홈 화면 위젯', desc: '날짜마다 내 사진을 넣고, 사진 크게·날짜 크게·여러 일정·진행 막대·달력 중 위젯마다 모양을 고릅니다.' },
        { icon: 'fa-bell',             title: '원하는 날 알림',     desc: 'D-100·30·7·1·D-Day와 직접 정한 날 중에서, 원하는 시각에 알려 줍니다.' },
        { icon: 'fa-wifi',             title: '기록은 기기 안에',   desc: '계정 없이 쓰고, 날짜와 사진은 기기에 저장됩니다. 광고와 구매에는 인터넷을 사용할 수 있어요.' },
      ],
    },
    ja: {
      tagline: 'すべての瞬間は、\n目的地へ向かう航海',
      lede: '子どもの記念日、カップルの記念日、給料日、試験日、家族の行事まで — 待ち遠しい日を数えるカウントダウン。日付ごとに写真を入れ、旧暦の日付もそのまま数えて、ホーム画面ウィジェットで毎日確認できます。',
      metaDesc: '子どもやカップルの記念日、給料日、試験日を数えるカウントダウンウィジェット。日付ごとの写真、旧暦、好きな日時の通知。アカウント不要、日付5件まで無料、Proは買い切り。',
      shotsTitle: '残り日数が航海になる瞬間',
      featuresTitle: '「その日まで」を選ぶ理由',
      ctaTitle: '今すぐ航海を始めよう',
      ctaSub: '無料でダウンロードできます。アプリ内課金があります。',
      shots: [
        { file: 'home',        label: 'すべてのDデイをひと目で', desc: '受験・記念日・誕生日まで、大切な日をホームですぐ。' },
        { file: 'detail',      label: 'PiPiが6段階でリアクション', desc: '残り日数で表情が変わる、航海型カウントダウンの詳細。' },
        { file: 'widget_skin', label: 'ホーム画面ウィジェット6種', desc: 'スタンダード航海から宝の島・嵐の海まで選べる。' },
        { file: 'form',        label: 'どんな日も登録',          desc: 'カテゴリー8種・色8色、カウントダウンもアップも。' },
        { file: 'onboarding',  label: 'PiPiと一緒に出航',        desc: 'PiPiがあなたのすべての航海を一緒にカウントダウン。' },
      ],
      features: [
        { icon: 'fa-calendar-check',   title: '子ども・カップル・給料日も', desc: '子どもの記念日と誕生日、カップルの記念日、給料日、試験日、家族の行事を計算。旧暦の日付も毎年くり返せます。' },
        { icon: 'fa-table-cells-large', title: '写真とホーム画面ウィジェット', desc: '日付ごとに写真を入れ、写真・日数・予定一覧・進み具合・カレンダーからウィジェットごとに形を選べます。' },
        { icon: 'fa-bell',             title: '好きな日に通知',     desc: 'D-100·30·7·1·D-Dayと自分で決めた日から、好きな時刻にお知らせ。' },
        { icon: 'fa-wifi',             title: '記録は端末内に',     desc: 'アカウント不要。日付と写真は端末に保存されます。広告と購入にはインターネットを使う場合があります。' },
      ],
    },
    en: {
      tagline: 'Count down to your next big day.',
      lede: "Count down to baby milestones, couple anniversaries, paydays, exams and family events. Add a photo to each date, keep lunar dates, and check them every day on home-screen widgets.",
      metaDesc: 'A countdown and anniversary widget for baby milestones, couples, paydays and exams. Photos for each date, lunar dates and alerts on the days and times you choose. No account; 5 dates free, Pro is a one-time purchase.',
      shotsTitle: 'The moment days become a voyage',
      featuresTitle: 'Why Until That Day',
      ctaTitle: 'Start your voyage now',
      ctaSub: 'Free to download. Offers in-app purchases.',
      shots: [
        { file: 'home',        label: 'Every D-Day at a glance',  desc: 'Exams, anniversaries, birthdays — see your big days on the home.' },
        { file: 'detail',      label: 'PiPi reacts in 6 stages',  desc: 'A voyage-style countdown that changes as your day nears.' },
        { file: 'widget_skin', label: '6 home screen widget skins', desc: 'From Classic Voyage to Treasure Island and Stormy Seas.' },
        { file: 'form',        label: 'Add any milestone',        desc: '8 categories, 8 colors, both countdown and count-up.' },
        { file: 'onboarding',  label: 'Set sail with PiPi',       desc: 'PiPi counts down every one of your voyages with you.' },
      ],
      features: [
        { icon: 'fa-calendar-check',   title: 'Babies, couples, paydays', desc: 'Counts baby milestones and birthdays, couple anniversaries, paydays, exams and family events. Lunar dates can repeat every year.' },
        { icon: 'fa-table-cells-large', title: 'Photos and widgets', desc: 'Add a photo to each date and pick a layout per widget: photo, big number, several dates, progress bar or calendar.' },
        { icon: 'fa-bell',             title: 'Alerts you choose',   desc: 'Pick from D-100, 30, 7, 1 and D-Day or add your own, at the time you choose.' },
        { icon: 'fa-wifi',             title: 'Stays on your device', desc: 'No account needed. Dates and photos stay on your device; ads and purchases may use the internet.' },
      ],
    },
  },
};

const log: AppMeta = {
  slug: 'pipi-log',
  schemaCategory: 'LifestyleApplication',
  name: 'Mood Tile: Daily Journal',
  nameByLang: { ko: '기분 한 칸: 날씨 감정일기', ja: '気分のひとこま：感情日記' },
  previousName: 'PiPi Log',
  // 2026-09-27 KR/JP/US public listings: both stores use the localized name.
  storeNames: {
    ios: { ko: '기분 한 칸: 날씨 감정일기', ja: '気分のひとこま：感情日記', en: 'Mood Tile: Daily Journal' },
    android: { ko: '기분 한 칸: 날씨 감정일기', ja: '気分のひとこま：感情日記', en: 'Mood Tile: Daily Journal' },
  },
  status: 'live',
  category: { ko: '라이프스타일 · 감정 일기', ja: 'ライフスタイル · 気分日記', en: 'Lifestyle · Mood journal' },
  stores: {
    ios: 'https://apps.apple.com/app/pipi-log/id6770272665',
    android: 'https://play.google.com/store/apps/details?id=com.pifl.pipi.log',
  },
  // 2026-11-02: Apple public KR/JP/US lookup + Google Play KO/JA/EN listing, cross-checked with both consoles.
  release: {
    // 2026-12-30 공개 확인: public/archive-company-audit-20261230.json
    ios: { version: '1.0.17', updated: '2026-12-28', checkedAt: '2026-12-30' },
    android: { version: '1.0.17', updated: '2026-12-28', checkedAt: '2026-12-30' },
    since: '2026-06-09',
    checkedAt: '2026-11-02',
  },
  heroShot: 'home',
  content: {
    ko: {
      tagline: '하루의 마음을\n바다 날씨로 남기다',
      lede: '매일의 기분을 9단계 바다 날씨로 기록하면 PiPi가 그 마음에 반응합니다. 선장의 질문으로 하루를 돌아보고, 한 달의 항해를 지도 한 장으로. 계정 없이 시작하며 일지와 사진은 기기에 저장됩니다.',
      metaDesc: '하루의 기분을 아홉 가지 바다 날씨로 남기는 항해일지형 감정 일기. 캘린더 회고와 월간 기분 지도, 잠금·백업까지 모든 기록 기능이 무료. 광고·추적 없음.',
      shotsTitle: '마음을 적는 항해일지',
      featuresTitle: '왜 기분 한 칸인가',
      ctaTitle: '지금 항해를 시작하세요',
      ctaSub: 'iOS · Android에서 무료로 시작.',
      shots: [
        { file: 'home',        label: '오늘의 바다 날씨로 기록',  desc: '기분을 9단계 바다 날씨로 고르고 PiPi와 하루를 적어요.' },
        { file: 'calendar',    label: '한 달을 바다 날씨 달력으로', desc: '날짜마다 그날의 날씨가 찍혀 한 달이 한눈에.' },
        { file: 'analytics',   label: '마음의 흐름을 한눈에',     desc: '주간 무드 변화와 감정 분포를 차트로 돌아봐요.' },
        { file: 'monthly-map', label: '한 달의 항해를 한 장으로', desc: '이 달의 바다 날씨 지도를 이미지로 공유합니다.' },
        { file: 'collection',  label: '지난 일지 다시 꺼내 보기', desc: '날짜·즐겨찾기로 지난 항해 기록을 다시 읽어요.' },
      ],
      features: [
        { icon: 'fa-cloud-sun', title: '9단계 바다 날씨',   desc: '무지개 바다부터 태풍까지, 기분을 날씨로 기록.' },
        { icon: 'fa-feather',   title: 'PiPi가 마음에 반응', desc: '기록한 기분에 PiPi가 항해 메시지로 답합니다.' },
        { icon: 'fa-pen-nib',   title: '선장의 질문',       desc: '매일 다른 질문으로 하루를 가볍게 돌아봐요.' },
        { icon: 'fa-lock',      title: '잠금 + 기기 저장',      desc: '잠금과 백업을 포함한 모든 기록 기능이 무료예요. 일지와 사진은 기기에 저장되고 개발자 서버로 보내지 않아요. 스토어 결제에는 네트워크를 사용합니다.' },
      ],
    },
    ja: {
      tagline: '今日の心を、\n海の天気で残す',
      lede: '毎日の気分を9段階の海の天気で記録すると、PiPiがその心に反応します。船長の質問で一日を振り返り、ひと月の航海を地図に。登録不要。日記と写真は端末に保存。',
      metaDesc: '一日の気分を九つの海の天気で残す航海日誌型の気分日記。カレンダーでの振り返りと月の気分マップ、ロック・バックアップまで記録機能はすべて無料。広告・トラッキングなし。',
      shotsTitle: '心を綴る航海日誌',
      featuresTitle: '気分のひとこまを選ぶ理由',
      ctaTitle: '今すぐ航海を始めよう',
      ctaSub: 'iOS · Android で無料ではじめる。',
      shots: [
        { file: 'home',        label: '今日の海の天気で記録',     desc: '気分を9段階の海の天気で選び、PiPiと一日を綴る。' },
        { file: 'calendar',    label: 'ひと月を海の天気カレンダーで', desc: '日ごとの天気が並び、ひと月がひと目で。' },
        { file: 'analytics',   label: '心の流れをひと目で',       desc: '週間の気分変化と感情分布をチャートで振り返る。' },
        { file: 'monthly-map', label: 'ひと月の航海を一枚に',     desc: '今月の海の天気マップを画像で共有。' },
        { file: 'collection',  label: '過去の日誌をもう一度',     desc: '日付やお気に入りで過去の記録を読み返す。' },
      ],
      features: [
        { icon: 'fa-cloud-sun', title: '9段階の海の天気',   desc: '虹の海から台風まで、気分を天気で記録。' },
        { icon: 'fa-feather',   title: 'PiPiが心に反応',    desc: '記録した気分にPiPiが航海メッセージで応える。' },
        { icon: 'fa-pen-nib',   title: '船長の質問',        desc: '毎日違う質問で一日を軽く振り返る。' },
        { icon: 'fa-lock',      title: 'ロック + 端末内保存',      desc: 'ロックとバックアップを含む記録機能はすべて無料。日記と写真は端末に保存し、開発者のサーバーには送りません。ストア決済にはネットワークを使います。' },
      ],
    },
    en: {
      tagline: 'Log your heart\nas sea weather.',
      lede: 'Pick one of nine sea-weather moods; PiPi responds. Add a note, photo or tag if you want more context, then revisit entries in the calendar. No account needed. Entries and photos stay on your device.',
      metaDesc: 'Choose a sea-weather mood, add optional notes, photos or tags, and revisit entries in the calendar. No ads or tracking; every journaling feature is free.',
      shotsTitle: 'A logbook for your heart',
      featuresTitle: 'Why Mood Tile',
      ctaTitle: 'Start your voyage now',
      ctaSub: 'Free on iOS & Android. No ads; optional one-time Lifetime Supporter purchase, no subscription.',
      shots: [
        { file: 'home',        label: "Log today's sea weather",   desc: 'Pick your mood from 9 sea-weathers and write the day with PiPi.' },
        { file: 'calendar',    label: 'A month as a weather calendar', desc: "Each day's weather lands on the calendar at a glance." },
        { file: 'analytics',   label: 'Your mood trend at a glance', desc: 'Review weekly mood shifts and emotion distribution in charts.' },
        { file: 'monthly-map', label: 'A month in one shareable map', desc: "Share this month's sea-weather map as an image." },
        { file: 'collection',  label: 'Revisit past entries',      desc: 'Reopen past logs by date or favorites.' },
      ],
      features: [
        { icon: 'fa-cloud-sun', title: '9 sea-weathers',    desc: 'From rainbow seas to typhoons — log your mood as weather.' },
        { icon: 'fa-tags',      title: 'Optional context',   desc: 'Keep a mood-only entry, or add a note, photo or tag. Revisit past entries in the calendar.' },
        { icon: 'fa-pen-nib',   title: "The captain's prompt", desc: 'A fresh question each day to reflect, lightly.' },
        { icon: 'fa-lock',      title: 'Locked & on-device',    desc: 'Lock, backup and every other journaling feature are free. Entries and photos stay on your device and are not sent to our servers; store payments use the network.' },
      ],
    },
  },
};

// Dialogos — 철학자와 대화하는 앱 (PiPi 라인과 별개 브랜드). 콘텐츠 SSOT = pipi_thus/docs/{SPEC,release/STORE-METADATA,legal/*}.
// Public Apple KR/JP/US and Google Play KO/JA/EN verified 2026-10-23.
const dialogos: AppMeta = {
  slug: 'dialogos',
  name: 'Dialogos: Stoic Dialogues',
  nameByLang: { ko: 'Dialogos: 철학자와의 대화', ja: 'Dialogos: 賢者との対話' },
  schemaCategory: 'LifestyleApplication',
  status: 'live',
  category: { ko: '라이프스타일 · 철학', ja: 'ライフスタイル · 哲学', en: 'Lifestyle · Philosophy' },
  stores: { ios: 'https://apps.apple.com/app/id6780508628', android: 'https://play.google.com/store/apps/details?id=com.pifl.pipi.thus' },
  release: {
    ios: { version: '1.1.6', updated: '2026-12-27', checkedAt: '2026-12-30' },
    android: { version: '1.1.6', updated: '2026-12-26', checkedAt: '2026-12-30' },
    checkedAt: '2026-11-02',
  },
  heroShot: 'home-20261116',
  content: {
    ko: {
      tagline: '철학자와\n마주 앉다',
      lede: '소크라테스·에피쿠로스·세네카·에픽테토스·마르쿠스 아우렐리우스·니체와 1:1로 대화하세요. 일의 불안, 관계의 고민, 선택의 망설임 — 당신의 물음에 철학자마다 각자의 목소리로, 퍼블릭 도메인 원전에 근거해 답합니다. 광고도 계정도 없이.',
      metaDesc: '철학자와 1:1로 대화하는 앱. 소크라테스·에피쿠로스·세네카·에픽테토스·마르쿠스 아우렐리우스·니체가 원전에 근거해 답하고 출처를 함께 보여줍니다. 광고·계정 없음.',
      shotsTitle: '현자와 마주 앉는 순간',
      featuresTitle: '왜 Dialogos 인가',
      ctaTitle: '오늘의 질문으로 시작하세요',
      ctaSub: '하루 30회 무료 대화. 추가 깊은 대화와 Pro 구독은 선택 구매.',
      shots: [
        { file: 'home-20261116',         label: '철학자와 마주 앉다', desc: '철학자마다 말하는 방식과 이야기하기 좋은 고민을 보고, 오늘의 대화 상대를 고릅니다.' },
        { file: 'chat_marcus-20261116',  label: '원전에 근거한 답, 출처까지', desc: '원전을 인용한 답에는 퍼블릭 도메인 출처가 함께 붙습니다.' },
        { file: 'symposium-20261119',    label: '한 철학자의 답을 다른 철학자가 이어받다', desc: '향연에서는 한 철학자가 답하면 다른 철학자가 그 말을 받아 이어 말하고, 끝에는 당신에게 묻습니다.' },
        { file: 'mentor_sheet-20261116', label: '대화 전에, 그 사람을 먼저 만나다', desc: '철학자를 누르면 다른 철학자와의 관계를 근거가 된 책·절과 함께 볼 수 있습니다.' },
      ],
      features: [
        { icon: 'fa-feather',     title: '철학자마다 다른 목소리', desc: '플라톤 대화편의 소크라테스, 에피쿠로스와 세네카의 편지, 에픽테토스의 엥케이리디온, 마르쿠스의 명상록, 니체의 『차라투스트라는 이렇게 말했다』 — 저마다의 목소리로 답합니다.' },
        { icon: 'fa-quote-right', title: '원전 근거 인용',   desc: '명언 붙여넣기가 아니라, 원전을 인용할 때마다 퍼블릭 도메인 출처를 표기.' },
        { icon: 'fa-ban',         title: '광고·계정 없음',   desc: '대화 기록은 기기에 저장됩니다. AI 답변에는 인터넷과 외부 처리가 필요합니다.' },
        { icon: 'fa-language',    title: 'ja · ko · en 네이티브', desc: '번역이 아닌 시장별 네이티브 톤으로 대화합니다.' },
      ],
    },
    ja: {
      tagline: '賢者と\n向き合う',
      lede: 'ソクラテス、エピクロス、セネカ、エピクテトス、マルクス・アウレリウス、ニーチェと一対一で対話。仕事の不安、人間関係、選択の迷い——あなたの問いに、賢者たちがそれぞれの声で、パブリックドメインの原典に基づいて答えます。広告もアカウントもなし。',
      metaDesc: '哲学者と一対一で対話するアプリ。ソクラテス、エピクロス、セネカ、エピクテトス、マルクス・アウレリウス、ニーチェが原典に基づいて答え、出典を添えて示します。広告・アカウントなし。',
      shotsTitle: '賢者と向き合う瞬間',
      featuresTitle: 'Dialogos を選ぶ理由',
      ctaTitle: '今日の問いから始めよう',
      ctaSub: '1日30回まで無料。深い対話の追加購入とProの購読は任意。',
      shots: [
        { file: 'home-20261116',         label: '賢者と向き合う', desc: '哲学者ごとの語り口と、どんな悩みに向いているかを見て、今日の相手を選ぶ。' },
        { file: 'chat_marcus-20261116',  label: '原典に基づく答え、出典つき', desc: '原典を引用した答えには、パブリックドメインの出典が添えられます。' },
        { file: 'symposium-20261119',    label: '一人が答え、もう一人が受けて語る', desc: '饗宴では、一人の哲学者が答えると、もう一人がその言葉を受けて話を続け、最後にあなたに問いかけます。' },
        { file: 'mentor_sheet-20261116', label: '話す前に、その人に出会う', desc: '哲学者をタップすると、ほかの哲学者との関係を、根拠となる書物と節とあわせて確かめられます。' },
      ],
      features: [
        { icon: 'fa-feather',     title: '賢者ごとの声',     desc: 'プラトン対話篇のソクラテス、エピクロスとセネカの手紙、エピクテトスの提要、マルクスの自省録、ニーチェの『ツァラトゥストラはこう言った』——それぞれの声で答えます。' },
        { icon: 'fa-quote-right', title: '原典に基づく出典', desc: '名言の貼り付けではなく、原典を引用するたびにパブリックドメインの出典を表示。' },
        { icon: 'fa-ban',         title: '広告・アカウントなし', desc: '履歴は端末に保存。AIの返答にはインターネット接続と外部処理が必要です。' },
        { icon: 'fa-language',    title: 'ja · ko · en ネイティブ', desc: '翻訳ではなく市場ごとのネイティブなトーンで対話します。' },
      ],
    },
    en: {
      tagline: 'Sit down with\na philosopher',
      lede: "Talk one-on-one with Socrates, Epicurus, Seneca, Epictetus, Marcus Aurelius, and Nietzsche. Anxiety about work, a difficult relationship, a hard decision — bring your question, and each philosopher answers in their own voice, grounded in public-domain sources. No ads, no account.",
      metaDesc: 'Talk one-on-one with Socrates, Epicurus, Seneca, Epictetus, Marcus Aurelius and Nietzsche. Answers draw on public-domain sources, and each passage quoted is cited. No ads, no account.',
      shotsTitle: 'The moment you sit with a sage',
      featuresTitle: 'Why Dialogos',
      ctaTitle: 'Start with a question',
      ctaSub: 'Free up to 30 messages a day. Optional deep-reply packs and Pro subscriptions.',
      shots: [
        { file: 'home-20261116',         label: 'Sit down with a philosopher', desc: "See how each philosopher talks and which worries suit them, then choose today's mentor." },
        { file: 'chat_marcus-20261116',  label: 'Grounded in sources, cited',   desc: 'A reply that quotes a passage shows its public-domain source.' },
        { file: 'symposium-20261119',    label: 'One answers, the other takes it up', desc: 'In the Symposium, one philosopher answers, the other takes up what he said and then turns to you.' },
        { file: 'mentor_sheet-20261116', label: 'Meet them before you talk',    desc: 'Tap a philosopher to see how they relate to the others, with the book and section behind it.' },
      ],
      features: [
        { icon: 'fa-feather',     title: 'A voice for each philosopher', desc: "Plato's dialogues for Socrates, the letters of Epicurus and Seneca, Epictetus's Enchiridion, Marcus's Meditations, Nietzsche's Thus Spoke Zarathustra — each in their own voice." },
        { icon: 'fa-quote-right', title: 'Grounded in sources', desc: 'Not quote-wallpaper — each passage quoted shows its public-domain source.' },
        { icon: 'fa-ban',         title: 'No ads, no account', desc: 'History stays on your device. AI replies require internet access and external processing.' },
        { icon: 'fa-language',    title: 'Native in ja · ko · en', desc: 'Not translated — a native tone written for each market.' },
      ],
    },
  },
};

// PiPi Draw — 사진을 AI 라인아트로 바꿔 색칠하는 드로잉 앱.
// 콘텐츠 SSOT = pipi_draw/ios/fastlane/metadata + .arb. 2026-07-22 양 스토어 출시.
const draw: AppMeta = {
  slug: 'pipi-draw',
  schemaCategory: 'DesignApplication',
  name: 'Photo Outlines: Coloring Book',
  nameByLang: { ko: '밑그림: 사진으로 만드는 색칠공부', ja: '下絵づくり：写真をぬりえに変換' },
  previousName: 'PiPi Draw',
  storeNames: {
    ios: { ko: '밑그림: 사진으로 만드는 색칠공부', ja: '下絵づくり：写真をぬりえに変換', en: 'Photo Outlines: Coloring Book' },
    android: { ko: '밑그림: AI 색칠도안 생성기', ja: '下絵づくり：AIぬりえジェネレーター', en: 'Photo Outlines: Coloring Book' },
  },
  status: 'live',
  category: { ko: '크리에이티브 · 색칠', ja: 'クリエイティブ · ぬりえ', en: 'Creative · Coloring' },
  stores: {
    ios: 'https://apps.apple.com/app/id6779071131',
    android: 'https://play.google.com/store/apps/details?id=com.pifl.pipi.draw',
  },
  // 2026-11-02: Apple public KR/JP/US lookup + Google Play KO/JA/EN listing, cross-checked with both consoles.
  release: {
    // iOS는 공개 시각의 한국 날짜(public/archive-draw-140-20261222.json), Android는 Google Play 프로덕션 게시일(public/archive-draw-android-200-20261231.json).
    ios: { version: '1.4.0', updated: '2026-12-22', checkedAt: '2026-12-22' },
    android: { version: '2.0.0', updated: '2026-12-31', checkedAt: '2026-12-31' },
    // July 14 was version 1.0 submission, not a verified first release.
    checkedAt: '2026-11-02',
  },
  heroShot: 'ai_result',
  content: {
    ko: {
      tagline: '내 사진이\n색칠 도안이 된다',
      lede: '사진을 AI 색칠 도안으로 바꿔 앱에서 색칠하거나 종이에 인쇄해 보세요. 결과는 사진과 설정에 따라 달라집니다. 주제가 뚜렷하고 배경이 단순한 사진부터 시작하세요.',
      metaDesc: '내 사진을 AI 색칠 도안으로 바꿔 A4로 인쇄하거나 PDF로 저장하세요. 하루 2회 무료 변환, 브러시 10종. 가입 없이 시작하며 AI 변환에는 인터넷이 필요합니다. iOS · Android.',
      shotsTitle: '사진 한 장에서 작품까지',
      featuresTitle: '왜 밑그림인가',
      ctaTitle: '지금 색칠을 시작하세요',
      ctaSub: '사진 한 장으로 시작하세요. AI 변환은 하루 2회 무료, 가입 없이 이용할 수 있어요.',
      downloadNote: 'AI 변환은 하루 2회 무료 · 인터넷 연결 필요. 앱 내 광고와 선택형 변환권 구매가 있으며, 색칠 화면 안에는 광고가 없습니다.',
      shots: [
        { file: 'ai_result', label: '색칠할 도안을 확인',    desc: '예시 도안 화면입니다. 내 사진을 AI로 변환한 뒤 색칠을 시작할 수 있어요.' },
        { file: 'coloring',  label: '내 손으로 색칠',        desc: '변환된 스케치를 캔버스로 가져와 색을 채웁니다.' },
        { file: 'brushes',   label: '10종 브러시',           desc: '연필·마커·크레용·붓·수채화·형광펜까지 골라 그려요.' },
        { file: 'home',      label: '작품 보관함',           desc: '그린 작품이 홈에 차곡차곡 — 이어 그리기도 한 번에.' },
      ],
      features: [
        { icon: 'fa-wand-magic-sparkles', title: '사진에서 나만의 도안으로', desc: '원본 느낌·동화풍·꼬마 캐릭터·만화풍 중에서 고르고 배경을 넣을지도 정해요. 선 굵기는 결과 화면에서 조절해요. ‘새 장면’은 자세와 장소를 바꾸고, ‘그림체 바꾸기’는 사진·글로 만든 AI 밑그림을 30가지 그림체로 다시 그려요(각각 AI 변환 1회).' },
        { icon: 'fa-pencil',              title: '그리기 가이드', desc: '고양이·강아지 같은 동물부터 얼굴·전신·손까지 12편을 무료로 따라 그려요. 연필로 뼈대를 잡고, 펜으로 긋고, 연필 선을 숨긴 뒤 색을 칠해요. AI 변환 횟수도 인터넷도 필요 없어요. 선과 색을 따로 그리는 레이어도 생겼어요. 둘 다 Android 앱 2.0부터 쓸 수 있고, iPhone·iPad용은 지금 준비하고 있어요.' },
        { icon: 'fa-paintbrush',          title: '10종 브러시와 채우기', desc: '연필·마커·크레용·수채화 등으로 직접 칠하거나, 채우기로 닫힌 영역에 색을 넣어요. 내가 그린 그림은 조각 퍼즐로도 즐길 수 있어요.' },
        { icon: 'fa-table-cells-large',   title: 'AI 네컷 만화', desc: '사진 속 주인공(사진이 없으면 이야기 속 아이)이 나오는 네 칸 만화를 만들어요. 만화체 6가지, 이야기 8가지 또는 직접 쓰기, 대사는 AI·직접·없이 중에서 골라요. 만화 한 편에 AI 변환 1회를 써요. iOS와 Android에서 이용할 수 있어요.' },
        { icon: 'fa-image',               title: 'AI 없이 사진에 바로 색칠', desc: '사진 위 그리기는 AI 변환 횟수를 쓰지 않는 무료 기능입니다. 23종 무료 필터는 기기 안에서 처리해요. 필터 사진 저장 후 광고가 표시될 수 있고, AI 변환은 별도로 사진을 서버로 보냅니다.' },
      ],
    },
    ja: {
      tagline: '私の写真が\nぬりえ図案になる',
      lede: '写真をAIでぬりえ図案にして、アプリで色をぬったり、紙に印刷したりできます。仕上がりは写真や設定によって異なります。主役がはっきりし、背景がシンプルな写真で始めましょう。',
      metaDesc: '自分の写真をAIでぬりえ図案に。A4印刷やPDF保存、10種のブラシで色ぬりも。1日2回無料、会員登録不要。AI変換にはネット接続が必要です。iOS・Android。',
      shotsTitle: '写真一枚から作品まで',
      featuresTitle: '下絵づくりを選ぶ理由',
      ctaTitle: '今すぐ塗りはじめよう',
      ctaSub: '写真1枚で塗り絵に。AI変換は1日2回無料。会員登録不要。',
      downloadNote: 'AI変換は1日2回無料・インターネット接続が必要です。広告と任意の変換チケット購入があります。色塗り画面内には広告を表示しません。',
      shots: [
        { file: 'ai_result', label: 'ぬりえ図案を確認',      desc: 'サンプル図案の画面です。自分の写真をAIで変換してから色塗りを始められます。' },
        { file: 'coloring',  label: '自分の手で塗る',         desc: '変換したスケッチをキャンバスに取り込んで色を塗ります。' },
        { file: 'brushes',   label: '10種のブラシ',           desc: '鉛筆·マーカー·クレヨン·筆·水彩·蛍光ペンまで選べます。' },
        { file: 'home',      label: '作品コレクション',       desc: '描いた作品がホームに整列 — 続きを描くのもワンタップ。' },
      ],
      features: [
        { icon: 'fa-wand-magic-sparkles', title: '自分の写真をぬりえに', desc: '写真らしく・絵本風・ちびキャラ・マンガ風から選び、背景を入れるかも決められます。線の太さは結果画面で調整します。「新しい場面」はポーズと場所を変え、「絵柄を変える」は写真やことばでつくったAI下絵を30種の絵柄で描き直します（どちらもAI変換1回）。' },
        { icon: 'fa-pencil',              title: 'お絵かきガイド', desc: 'ネコや子犬などの動物から、顔・全身・手まで12種類を、すべて無料で順番に描けます。鉛筆で骨組みをとり、ペンで描いて、鉛筆の線をかくしてから色をぬります。AI変換の回数を使わず、インターネットがなくても描けます。線と色を分けて描けるレイヤーも加わりました。どちらもAndroidアプリ2.0以降で使えます。iPhoneとiPadは準備中です。' },
        { icon: 'fa-paintbrush',          title: '10種のブラシと塗りつぶし', desc: '鉛筆・マーカー・クレヨン・水彩などで描いたり、塗りつぶしで閉じた領域に色を入れたりできます。描いた絵は、ジグソーパズルにしても遊べます。' },
        { icon: 'fa-table-cells-large',   title: 'AI 4コマまんが', desc: '写真の主人公（写真がなければおはなしの中の子）が登場する4コマまんがを作れます。絵柄6種、おはなし8つか自分で書く、セリフはAI・自分で・なしから選べます。1作でAI変換を1回使います。iOSとAndroidで利用できます。' },
        { icon: 'fa-image',               title: 'AIなしで写真に直接お絵かき', desc: '写真を元の色のまま読み込み、その上に描くこともできます。AI変換の回数を使わない無料機能です。' },
      ],
    },
    en: {
      tagline: 'Make your photo\na coloring page',
      lede: 'Use AI to turn a photo into a coloring page, then color it in the app or print it. Results vary with the photo; start with one clear subject and a simple background.',
      metaDesc: 'Turn photos into coloring pages to print, save as a PDF or color in the app. 2 free AI conversions daily, no sign-up; AI needs internet. iOS & Android.',
      shotsTitle: 'From one photo to artwork',
      featuresTitle: 'Why Photo Outlines',
      ctaTitle: 'Start coloring today',
      ctaSub: 'Start with a favorite photo. Get 2 free AI conversions a day, with no sign-up.',
      downloadNote: '2 free AI conversions a day; internet required. Contains ads and optional conversion-ticket purchases. No ads inside the coloring screen.',
      shots: [
        { file: 'ai_result', label: 'Preview a coloring page',    desc: 'Sample page shown. Convert your own photo with AI, then start coloring.' },
        { file: 'coloring',  label: 'Color it by hand',            desc: 'Bring the sketch to the canvas and fill it with color.' },
        { file: 'brushes',   label: '10 brushes',                  desc: 'Pencil, marker, crayon, brush, watercolor, highlighter and more.' },
        { file: 'home',      label: 'Your gallery',                desc: 'Every piece lined up on the home screen — pick up where you left off.' },
      ],
      features: [
        { icon: 'fa-wand-magic-sparkles', title: 'Your photo, your coloring page', desc: 'Pick True to Photo, Storybook, Chibi or Digital Comic, with or without the background. Set line thickness on the result. “New scene” changes pose and place; “Change style” redraws AI pages (photo or text) in 30 styles (1 AI conversion each).' },
        { icon: 'fa-pencil',              title: 'Drawing guides', desc: 'Draw along with 12 guides, all free: animals, faces, full-body figures and hands. Sketch in pencil, ink it, hide the pencil, then add color. No AI conversions or internet needed. Layers let you draw lines and color separately. Both need Android app version 2.0 or later, and are in the works for iPhone and iPad.' },
        { icon: 'fa-paintbrush',          title: '10 brushes and a fill tool', desc: 'Draw with pencil, marker, crayon, watercolor and more, or tap a closed area to fill it with color. You can also turn your artwork into a jigsaw puzzle.' },
        { icon: 'fa-table-cells-large',   title: 'AI 4-Panel Comics', desc: 'Make a four-panel comic starring the person in your photo, or a child from the story. Choose from 6 comic styles and 8 stories or write your own, with AI lines, your own lines or no text. Each comic uses 1 AI conversion. Available on iOS and Android.' },
        { icon: 'fa-image',               title: 'Draw on photos without AI', desc: 'Import a photo in its original colors and draw over it for free. This uses no AI conversion credits.' },
      ],
    },
  },
};

// 낱말항해 — 콘텐츠 SSOT = games/pipi_word_voyage/docs/release/_app-facts.md.
// 한국어 퍼즐, ko/ja/en UI. 양 스토어의 로케일별 공개 표시명은 2026-12-26 확인(public/archive-voyage-152-20261226.json).
// home.webp는 개명 전 앱 제목, logbook.webp는 '모든 낱말 영구 저장' 주장 포함:
// 새 실물 캡처가 준비되기 전까지 두 장 모두 랜딩 캐러셀에서 비노출(원본 보존).
const wordVoyage: AppMeta = {
  slug: 'pipi-word-voyage',
  name: 'Hangul Voyage—Korean Word Game',
  nameByLang: { ko: '낱말항해: 한글 단어 퍼즐·초성 퀴즈', ja: 'ハングル航海：韓国語の単語パズル・ゲーム' },
  previousName: 'PiPi Word Voyage',
  storeNames: {
    ios: { ko: '낱말항해: 한글 단어 퍼즐·초성 퀴즈', ja: 'ハングル航海：韓国語の単語パズル・ゲーム', en: 'Hangul Voyage—Korean Word Game' },
    android: { ko: '낱말항해: 한글 단어 퍼즐·초성 퀴즈', ja: 'ハングル航海：韓国語の単語パズル・ゲーム', en: 'Hangul Voyage—Korean Word Game' },
  },
  status: 'live',
  category: { ko: '게임 · 낱말 퍼즐', ja: 'ゲーム · 単語パズル', en: 'Games · Word Puzzle' },
  schemaCategory: 'GameApplication',
  stores: {
    ios: 'https://apps.apple.com/app/id6788949612',
    android: 'https://play.google.com/store/apps/details?id=com.pifl.pipi.wordvoyage',
  },
  // 2026-11-02: Apple public KR/JP/US lookup + Google Play KO/JA/EN listing, cross-checked with both consoles.
  release: {
    // iOS 1.5.6: public/archive-voyage-ios-156-20270101.json. Android 1.5.7: public/archive-voyage-android-157-20270101.json
    ios: { version: '1.5.6', updated: '2027-01-01', checkedAt: '2027-01-01' },
    // 2026-11-13: visible Google Play About dialogs agree in KR/JP/US; iOS observation is unchanged.
    android: { version: '1.5.7', updated: '2027-01-01', checkedAt: '2027-01-01' },
    since: '2026-07-13',
    checkedAt: '2026-11-02',
  },
  heroShot: 'game',
  content: {
    ko: {
      tagline: '글자를 이어\n섬을 하나씩 개척하라',
      lede: '원형으로 놓인 글자를 드래그로 이어 낱말을 완성하고, 12개 해역 120개 섬의 바다 지도를 개척하는 한글 워드 퍼즐. 계정 없이 바로 시작하고, 진행도는 기기 안에만 조용히 쌓입니다.',
      metaDesc: '글자를 드래그로 이어 낱말을 완성하는 한글 워드 퍼즐. 12개 해역 120개 섬, 오늘의 퍼즐과 항해일지까지. 계정 없이 iOS · Android.',
      shotsTitle: '낱말로 그리는 바다 지도',
      featuresTitle: '왜 낱말항해인가',
      ctaTitle: '낱말 항해를 시작하세요',
      ctaSub: 'iOS · Android에서 무료로.',
      shots: [
        { file: 'game',    label: '드래그 한 번에 낱말 완성', desc: '원형 글자를 이어 목표 낱말을 채웁니다.' },
        { file: 'voyage',  label: '12개 해역, 120개 섬',    desc: '섬을 하나씩 개척하며 바다 지도를 완성해요.' },
        { file: 'daily',   label: '오늘의 퍼즐',            desc: '하루 한 판으로 연속 항해 기록을 쌓아요.' },
      ],
      features: [
        { icon: 'fa-spell-check',  title: '한글 낱말 퍼즐',      desc: '글자를 이어 목표 낱말을 완성하고, 목표 밖의 보너스 낱말도 찾아보세요.' },
        { icon: 'fa-calendar-day', title: '오늘의 퍼즐 · 스트릭', desc: '하루 한 판, 연속 항해 기록이 매일의 동기를 만듭니다. 퍼즐을 마치면 친구에게 도전장을 보내 같은 퍼즐로 기록을 겨룰 수 있고, 계정이나 서버는 필요 없습니다.' },
        { icon: 'fa-book-open',    title: '보너스 낱말 도감', desc: '새로 발견한 보너스 낱말을 항해일지에서 다시 볼 수 있습니다.' },
        { icon: 'fa-wifi',         title: '계정 없이 바로 시작',  desc: '로그인 없이 시작하고 진행도는 기기에 저장됩니다. 광고와 앱 개선용 사용 통계에 네트워크가 사용될 수 있습니다.' },
      ],
    },
    ja: {
      tagline: '文字をつないで\n島を開拓しよう',
      lede: '円形に並んだ文字をドラッグでつないで単語を完成し、12海域120の島の海図を開拓する韓国語単語パズル。アカウント不要ですぐ始められ、進捗は端末の中だけに静かに積み上がります。',
      metaDesc: '文字をドラッグでつないで単語を完成する韓国語単語パズル。12海域120の島、今日のパズルと航海日誌も。アカウント不要、iOS · Android。',
      shotsTitle: '単語で描く海図',
      featuresTitle: 'ハングル航海を選ぶ理由',
      ctaTitle: '言葉の航海を始めよう',
      ctaSub: 'iOS · Android で無料。',
      shots: [
        { file: 'game',    label: 'ドラッグ一回で単語完成', desc: '円形の文字をつないで目標の単語を埋めます。' },
        { file: 'voyage',  label: '12海域、120の島',      desc: '島を一つずつ開拓して海図を完成させましょう。' },
        { file: 'daily',   label: '今日のパズル',          desc: '一日一回のパズルで連続航海記録を積み上げます。' },
      ],
      features: [
        { icon: 'fa-spell-check',  title: '韓国語の単語パズル',   desc: '文字をつないで目標の単語を完成。目標以外のボーナス単語も探せます。' },
        { icon: 'fa-calendar-day', title: '今日のパズル · 連続記録', desc: '一日一回のパズルで、連続記録を伸ばせます。解き終えたら友だちに挑戦状を送り、同じパズルで記録を競えます。アカウントもサーバーも不要です。' },
        { icon: 'fa-book-open',    title: 'ボーナス単語の図鑑',   desc: '新しく見つけたボーナス単語を航海日誌で見返せます。' },
        { icon: 'fa-wifi',         title: 'アカウント不要ですぐ開始', desc: 'ログインなしで始められ、進捗は端末に保存されます。広告表示とアプリ改善のための利用統計に通信を使用する場合があります。' },
      ],
    },
    en: {
      tagline: 'Link letters,\nchart the sea',
      lede: 'Drag across a ring of letters to form words and chart 120 islands across 12 seas in this Korean word puzzle. No account needed — start instantly, and your progress stays on your device.',
      metaDesc: 'Korean word puzzle: link letters to form words, clear 120 islands across 12 seas, keep a daily streak and a word logbook. No account, iOS & Android.',
      shotsTitle: 'A sea chart drawn with words',
      featuresTitle: 'Why Hangul Voyage',
      ctaTitle: 'Start your word voyage',
      ctaSub: 'Free on iOS & Android.',
      shots: [
        { file: 'game',    label: 'One drag, one word',   desc: 'Link the ring of letters to fill the target words.' },
        { file: 'voyage',  label: '120 islands, 12 seas', desc: 'Clear islands one by one and complete the chart.' },
        { file: 'daily',   label: 'Daily puzzle',         desc: 'One puzzle a day keeps your voyage streak alive.' },
      ],
      features: [
        { icon: 'fa-spell-check',  title: 'Korean word puzzles', desc: 'Link letters to complete target words, and find bonus words beyond the board.' },
        { icon: 'fa-calendar-day', title: 'Daily puzzle & streak',     desc: 'One puzzle a day builds a voyage streak that keeps you coming back. When you finish, challenge a friend to beat your record on the same puzzle. No account or server needed.' },
        { icon: 'fa-book-open',    title: 'Bonus-word logbook',            desc: 'Revisit the bonus words you discover in the voyage logbook.' },
        { icon: 'fa-wifi',         title: 'No account needed',         desc: 'Start without a login; progress stays on your device. Network access may be used for ads and usage analytics that help improve the app.' },
      ],
    },
  },
};


// Korean Bridge — 양스토어 공개 확인 2026-09-21. 콘텐츠 근거 = code/pipi_bridge/README.md +
// 사이트 내 개인정보처리방침(ko/en/zh/vi 병기). 스크린샷 자산이 아직 없어 shots 는 비운다.
const bridge: AppMeta = {
  slug: 'pipi-bridge',
  schemaCategory: 'EducationalApplication',
  name: 'Korean Bridge: Hangul for Kids',
  nameByLang: { ko: 'Korean Bridge - 어린이 한국어·한글·수학', ja: 'Korean Bridge - 子どもハングル・算数' },
  storeNames: {
    ios: { ko: 'Korean Bridge - 어린이 한국어·한글·수학', ja: 'Korean Bridge - 子どもハングル・算数', en: 'Korean Bridge: Hangul for Kids' },
    android: { ko: 'Korean Bridge - 어린이 한국어·한글·수학', ja: 'Korean Bridge - 子どもハングル・算数', en: 'Korean Bridge: Hangul for Kids' },
  },
  status: 'live',
  category: { ko: '교육 · 한국어 · 학교 준비', ja: '教育 · 韓国語と学校の準備', en: 'Education · Korean' },
  stores: {
    ios: 'https://apps.apple.com/app/id6801205183',
    android: 'https://play.google.com/store/apps/details?id=com.pifl.pipi.bridge',
  },
  // 2026-11-02: Apple public KR/JP/US lookup + Google Play KO/JA/EN listing, cross-checked with both consoles.
  // Android 1.2.4: public/archive-bridge-android-124-20261227.json. iOS 1.2.4: public/archive-company-audit-20261230.json.
  release: {
    ios: { version: '1.2.4', updated: '2026-12-29', checkedAt: '2026-12-30' },
    android: { version: '1.2.4', updated: '2026-12-26', checkedAt: '2026-12-27' },
    // 양 스토어 중 실제 최초 공개일은 확인되지 않아 since를 표시하지 않는다.
    checkedAt: '2026-11-02',
  },
  content: {
    ko: {
      tagline: '아이의 첫 한국어\n첫 학교 준비',
      lede: '한국어가 낯선 4~8세 아이와 부모를 위한 배움 앱. 한국어와 기초 수학, 학교생활 표현, 감정·자연 활동을 네 개의 배움 세계에 60개 주제, 300개 학습 목표로 담았습니다. 광고도 계정도 없고, 부모 안내는 다섯 개 언어로 제공합니다.',
      metaDesc: '한국어가 낯선 4~8세 아이의 한국어·학교 준비 앱. 네 개 배움 세계, 60개 주제, 300개 학습 목표, 하루 10분 루틴, 광고·계정 없음. 부모 안내 5개 언어.',
      shotsTitle: '',
      featuresTitle: '왜 Korean Bridge 인가',
      ctaTitle: '첫 배움을 시작해 보세요',
      ctaSub: '무료로 시작하세요.',
      shots: [],
      features: [
        { icon: 'fa-clock',        title: '하루 10분 루틴',      desc: '활동 10개, 다섯 번째 활동 뒤 짧은 쉼, 그리고 간격 복습 — 아이 호흡에 맞춰 진행합니다. 활동을 마치면 ‘오늘의 한국어’에서 그날 만난 표현을 세 개까지 그림과 소리로 다시 봅니다.' },
        { icon: 'fa-language',     title: '부모 안내 5개 언어',   desc: '한국어·영어·일본어·중국어 간체·베트남어로 부모 화면을 제공합니다. 한국어로 묻는 수학·자연·감정 문제의 뜻은 한국어를 뺀 네 언어로 볼 수 있습니다.' },
        { icon: 'fa-volume-high',  title: '한국어 음성',          desc: '300개 학습 목표의 한국어 음성을 앱에 담아, 인터넷 없이도 발음을 들려줍니다. 놀이 게임에서는 짧은 효과음이 나오지만, 한국어 음성과 겹치지 않습니다.' },
        { icon: 'fa-shield-heart', title: '광고·계정·결제 없음',  desc: '아이 화면에 광고가 없고, 진도는 기기 안에만 저장됩니다.' },
      ],
    },
    ja: {
      tagline: '韓国語の第一歩\n学校への準備',
      lede: '韓国語がはじめての4〜8歳の子どもと保護者のための学習アプリ。韓国語と基礎の算数、学校生活の表現、気持ち・自然の活動を、四つの学びの世界、60のテーマと300の学習目標にまとめました。広告もアカウントもなく、保護者向けの案内は五つの言語で提供します。',
      metaDesc: '韓国語がはじめての4〜8歳向け、韓国語と学校準備のアプリ。四つの学びの世界、60のテーマと300の学習目標、1日10分、広告・アカウントなし。保護者案内は5言語。',
      shotsTitle: '',
      featuresTitle: 'Korean Bridge を選ぶ理由',
      ctaTitle: '学びをはじめよう',
      ctaSub: '無料でダウンロード。',
      shots: [],
      features: [
        { icon: 'fa-clock',        title: '1日10分の習慣',        desc: '活動10個、5個目のあとに短い休憩、そして間隔をあけた復習 — 子どもの呼吸に合わせて進みます。活動を終えると「今日の韓国語」で、その日に出てきた表現を3つまで絵と音声で振り返れます。' },
        { icon: 'fa-language',     title: '保護者案内は5言語',     desc: '韓国語・英語・日本語・簡体中国語・ベトナム語で保護者画面を用意しています。韓国語で出る算数・自然・気持ちの問題の意味は、日本語など韓国語以外の4言語で読めます。' },
        { icon: 'fa-volume-high',  title: '韓国語の音声',          desc: '300の学習目標すべての韓国語音声をアプリに収録。ネットがなくても発音を聞けます。「あそぶ」のゲームには短い効果音がありますが、韓国語の音声が流れている間は鳴りません。' },
        { icon: 'fa-shield-heart', title: '広告・アカウント・課金なし', desc: '子どもの画面に広告はなく、進捗は端末内にのみ保存されます。' },
      ],
    },
    en: {
      tagline: 'Korean basics.\nSchool-ready.',
      lede: 'A learning app for children aged 4–8 who are new to Korean, and for their parents. Korean, early math, classroom phrases and feelings-and-nature activities across four learning worlds, 60 topics and 300 learning goals. No ads, no account, and a parent guide in five languages.',
      metaDesc: 'Korean and school-readiness for children aged 4–8 who are new to Korean. Four learning worlds, 60 topics, 300 learning goals, a 10-minute daily routine, no ads or account. Parent guide in 5 languages.',
      shotsTitle: '',
      featuresTitle: 'Why Korean Bridge',
      ctaTitle: 'Start learning together',
      ctaSub: 'Free to download.',
      shots: [],
      features: [
        { icon: 'fa-clock',        title: 'Ten minutes a day',    desc: 'Ten activities, a short break after the fifth, and spaced review — paced to a small child. At the end, Today’s Korean brings back up to three of the day’s phrases with pictures and sound.' },
        { icon: 'fa-language',     title: 'Parent guide in 5 languages', desc: 'Korean, English, Japanese, Simplified Chinese and Vietnamese. Math, nature and feelings questions are asked in Korean, and you can read their meaning in any of the other four languages.' },
        { icon: 'fa-volume-high',  title: 'Korean audio',         desc: 'Korean audio for all 300 learning goals ships inside the app, so pronunciation works offline. The app’s games have short sound effects, but never over the Korean voice.' },
        { icon: 'fa-shield-heart', title: 'No ads, account or purchases', desc: 'Nothing is sold to the child, and progress stays on the device.' },
      ],
    },
  },
};

// 물레 군단 / Spinfantry — Google Play 공개(2026-12-08), App Store 는 심사 중이라 링크·날짜를 적지 않는다. 번들 com.pifl.pipi.legion.
// 2026-11-19 같은 슬러그를 쓰던 해전 게임 '피피 군단전기'(스파이크 번들)는 폐기됐다. 개명이 아니라 다른 게임이라 previousName 을 두지 않는다.
// 근거 = 공개 Google Play 페이지(한·일·미, public/archive-legion-android-160-20261229.json)의 소개 글·출시 노트와 게임 저장소의 스토어 휴대폰 스크린샷. 게임 언어는 한국어·영어·일본어(1.0.8부터).
// 정식판(1회 구매)과 선택형 순위표(Google Play 게임즈)가 있고 광고는 없다. 가격은 페이지에 적지 않는다.
// '데이터 수집 없음'·'오프라인' 대신 '본편은 인터넷 없이'·'원할 때만 공개'로 쓴다.
// 새 적 4종·새 대장 2명(설인·골렘)만 정식판 전용이다. 2장의 밀밭과 허수아비 왕은 무료다.
// 13세 이상 대상(어린이 대상 표현 금지, declarations.md §8). 금칙어(슬롯·코인·뽑기 등)는 tests/legion-spinfantry-pages.test.mjs 가 막는다.
// 브라우저 체험판 링크는 src/data/legion-web-trial.mjs.
const legion: AppMeta = {
  slug: 'pipi-legion',
  name: 'Spinfantry',
  nameByLang: { ko: '물레 군단' },
  status: 'live',
  category: { ko: '게임 · 로그라이크 디펜스', ja: 'ゲーム · ローグライクディフェンス', en: 'Games · Roguelike defense' },
  schemaCategory: 'GameApplication',
  stores: { android: 'https://play.google.com/store/apps/details?id=com.pifl.pipi.legion' },
  release: { android: { version: '1.6.1', updated: '2026-12-30', checkedAt: '2026-12-30' }, since: '2026-12-08', checkedAt: '2026-12-09' },
  heroShot: 'wheat-160',
  catalogPreview: false,
  content: {
    ko: {
      tagline: '물레를 돌려 성문을 지키는\n로그라이크 디펜스 게임',
      lede: '물레를 돌려 같은 병사 셋을 이으면 그 병사들이 달려 나와 성문을 지켜요. 많이 이을수록 병사도 더 많이 나와요. 별을 몽땅 삼킨 꿀꺽왕에게서 복순 할멈과 함께 별을 되찾아 보세요.',
      metaDesc: '물레를 돌려 같은 병사 셋을 이으면 군단이 달려 나와 성문을 지키는 로그라이크 디펜스 게임. 브라우저 체험판은 설치 없이, Android 앱은 광고 없이 무료로 엔딩까지 즐겨요.',
      shotsTitle: '게임 화면 미리 보기',
      featuresTitle: '왜 물레 군단인가',
      ctaTitle: 'Google Play에서 받기',
      ctaSub: 'Android에서 1~2장을 엔딩까지 무료로 즐겨 보세요. 한국어·영어·일본어를 지원해요.',
      downloadNote: '1~2장은 엔딩까지 무료이고 광고가 없어요. 본편은 인터넷 없이도 할 수 있어요. 정식판(1회 구매)은 선택이에요. 물레 3종·병사 3종·보물 6종이 바로 열리고, 3~11장도 차례로 열려요.',
      shots: [
        { file: 'wheat-160', label: '황금 밀밭에서 앞줄로 뛰어든 허수아비 왕', desc: '무료 2장이에요. 검사와 방패병이 밀짚 고슴도치를 막고, 마법사와 궁수는 뒤에 줄지어 서요.' },
        { file: 'ending-160', label: '별을 되찾은 군단의 엔딩 그림', desc: '1장 엔딩이에요. 함께 싸운 부대와 할멈이 열린 성문 앞에 모이고, 그 판에서 있었던 일이 한 줄 남아요.' },
        { file: 'pillar-160', label: '금빛 기둥을 밀지 고르는 화면', desc: '기둥을 밀면 위에 보이던 얼굴이 내려와요. 밀기가 뚜렷이 더 이득이면 큰 버튼이 알려 줘요.' },
        { file: 'battle-160', label: '앞줄 한가운데로 뛰어든 꿀꺽왕', desc: '방패병과 검사가 줄을 지키고, 그 뒤에서 궁수와 마법사가 함께 공격해요.' },
        { file: 'lead-160', label: '누가 앞장설지 고르는 카드 세 장', desc: '세 번째 판쯤부터 나무 물레로 일반 판을 시작할 때마다 나와요. 카드마다 그 병사의 기술과 얼굴 다섯 칸이 그려져 있고, 하나는 처음부터 빛나요.' },
        { file: 'strike-160', label: '앞장선 창병의 첫 기술, 돌격', desc: '금빛 깃발을 든 창병이 두 배 크기로 적 사이를 가로질러요. 앞장선 병사가 그 판에서 처음 쓰는 기술만 이렇게 크게 보여요.' },
        { file: 'snow-160', label: '눈 덮인 고개에서 두 팔을 치켜든 설인', desc: '정식판 3~8장에서 만나는 새 대장이에요. 눈뭉치 꼬마들과 함께 와요. 금빛 깃발 옆이 앞장선 창병이에요.' },
        { file: 'map-160', label: '할멈의 수레가 지나는 11개 장의 지도', desc: '1~2장은 무료, 3~11장은 정식판이에요. 훈장으로 병사와 성문, 기술을 키워요.' },
      ],
      features: [
        { icon: 'fa-rotate', title: '물레로 군단을 불러요', desc: '같은 병사 얼굴이 위아래나 옆으로 3칸 이상 붙으면 그 병사가 달려 나와요. 빛나는 기둥을 밀면 위에 보이던 얼굴이 내려와서, 모자란 한 칸을 채울 수 있어요. 밀기가 뚜렷이 더 이득이면 무엇을 얻는지 큰 버튼이 말해 줘요.' },
        { icon: 'fa-flag', title: '판마다 누가 앞장설지 골라요', desc: '세 번째 판쯤부터 나무 물레로 일반 판을 시작할 때마다 병사 세 명 중 한 명을 앞장세워요. 고른 병사는 금빛 깃발을 들고 바로 전장으로 뛰어나오고, 물레에 얼굴이 다섯 칸 있어요. 하나는 처음부터 빛나서 첫 전투부터 기술을 쓸 수 있어요. 처음 함께 이기면 할멈의 일지에 그 병사 이야기가 한 쪽 생겨요. 무료 병사 일곱 명을 한 번씩 앞장세워 모두 이기면 엔딩 그림도 달라져요.' },
        { icon: 'fa-shield-halved', title: '앞줄이 버티고, 뒷줄이 함께 공격해요', desc: '앞줄 부대는 전선까지 걸어 나가 나란히 서서 적과 맞붙고, 그 뒤에서 궁수와 마법사가 줄지어 서서 한꺼번에 공격해요. 적은 웨이브마다 다르게 오고, 기다리는 모양을 보면 어떻게 올지 알 수 있어요. 대장은 팔이나 집게를 번쩍 들었다가 우리 줄 한가운데로 뛰어들어 내리쳐요. 져도 얼마나 가까웠는지 보여 주고, ‘다시!’ 한 번이면 새 판이에요. 모은 훈장은 그대로 남아요.' },
        { icon: 'fa-map', title: '물레 네 가지, 밀밭에서 별빛 옛터까지', desc: '한 판은 3막 12웨이브예요. 전리품과 보물, 2막 대장을 이기면 고르는 물레 힘에 따라 싸움이 달라져요. 무료 2장에서는 황금 밀밭의 허수아비 왕과 겨뤄요. 정식판의 길은 눈 덮인 고개와 별빛 옛터로 이어지고, 새 적 4종과 새 대장 설인·골렘을 만나요. 나무 물레는 무료이고, 정식판에서는 쌍둥이·북·엉망 물레도 고를 수 있어요.' },
        { icon: 'fa-calendar-day', title: '오늘의 판과 도전', desc: '오늘의 판은 매일 모두 같은 조건과 특별 규칙 하나로 시작해요. 이기면 다음 규칙과 병사를 미리 볼 수 있어요. 도전 1장을 깨면 주간 순위에 참여할 수 있는 2장이 열려요. 둘 다 무료이고, 점수는 원할 때만 Google Play 게임즈에 공개해요.' },
        { icon: 'fa-eye', title: '확률은 보여 주고, 속도는 내 마음대로', desc: '물레 보기에서 칸마다 나올 확률과 지금 붙은 보정을 볼 수 있어요. 첫 판 1웨이브의 연습 스핀 4번은 결과가 정해져 있고, 마칠 때까지 다시 나와요. 영웅 선물 두 가지도 운에 맡기지 않아요. 처음 싸우는 2웨이브에 아직 영웅이 없으면 내가 고른 영웅을 할멈이 선물하고, 처음 진 뒤에 오는 새 친구 민병을 고르면 영웅이 한 명 더 와요. 그 밖의 연습 보정은 한 칸만 놓아 줘요. 광고와 랜덤 판매가 없고 계정 없이 시작해요. 오토, 2배속, 모션 줄이기, 큰 글자를 지원해요.' },
      ],
    },
    ja: {
      tagline: '糸車で城門を守る\nローグライクディフェンス',
      lede: '糸車を回して同じ兵士を3つそろえると、その兵士たちが走り出て城門を守ります。たくさんそろえるほど、兵士もたくさん出てきます。ゴックン王がのみこんだ星を、ボクスンばあちゃんと一緒に取りもどしましょう。',
      metaDesc: '糸車を回して同じ兵士を3つそろえると、軍団が走り出て城門を守るローグライクディフェンス。ブラウザのお試し版はインストール不要、Android版は広告なしでエンディングまで無料。',
      shotsTitle: 'ゲーム画面を見る',
      featuresTitle: 'Spinfantry の特長',
      ctaTitle: 'Google Playで入手',
      ctaSub: 'Androidで、第1〜2章をエンディングまで無料で遊べます。日本語・英語・韓国語に対応しています。',
      downloadNote: '第1〜2章はエンディングまで無料で、広告はありません。本編はインターネットなしでも遊べます。製品版（買い切り）は任意です。糸車3種・兵士3種・宝物6種がすぐに解放され、第3〜11章も順番に開きます。',
      shots: [
        { file: 'wheat-160', label: '黄金の麦畑で前列に飛びこんだカカシの王', desc: '無料の第2章です。剣士と盾兵がわらハリネズミをくい止め、魔法使いと弓兵は後ろに列を組みます。' },
        { file: 'ending-160', label: '星を取り戻した軍団のエンディング', desc: '第1章のエンディングです。一緒に戦った部隊とばあちゃんが開いた城門の前に集まり、ランのできごとがひとこと入ります。' },
        { file: 'pillar-160', label: '金色に光る柱をずらすか選ぶ画面', desc: '柱をずらすと、上に見えている顔が下りてきます。ずらすほうがはっきり得なときは、大きなボタンが教えてくれます。' },
        { file: 'battle-160', label: '前列のまん中に飛びこんだゴックン王', desc: '盾兵と剣士が列を守り、その後ろから弓兵と魔法使いがいっせいに攻撃します。' },
        { file: 'lead-160', label: '先頭の兵士を選ぶ3枚のカード', desc: '3回目のランあたりから、木の糸車で通常のランを始めるたびに選びます。カードにはその兵士のスキルと顔5マスが描かれていて、1つは最初から光っています。' },
        { file: 'strike-160', label: '先頭の槍兵が最初に放つスキル「突撃」', desc: '金色の旗を持つ槍兵が、2倍の大きさで敵の中をかけぬけます。大きく映るのは、先頭の兵士がそのランで最初に使うスキルだけです。' },
        { file: 'snow-160', label: '雪のとうげで両腕をふり上げる雪男', desc: '製品版の第3〜8章で出会う新しいボスです。雪だまっこたちと一緒に現れます。金色の旗のそばにいるのが先頭の槍兵です。' },
        { file: 'map-160', label: 'ばあちゃんの荷車が進む全11章の地図', desc: '第1〜2章は無料、第3〜11章は製品版です。勲章で兵士・城門・スキルをきたえます。' },
      ],
      features: [
        { icon: 'fa-rotate', title: '糸車で軍団を呼ぶ', desc: '同じ兵士の顔が上下か左右に3マス以上つながると、その兵士が出撃します。光る柱をずらすと上に見えている顔が下りてきて、足りない1マスをうめられます。ずらすほうがはっきり得なときは、何が手に入るかを大きなボタンが教えてくれます。' },
        { icon: 'fa-flag', title: 'ランごとに先頭の兵士を選ぶ', desc: '3回目のランあたりから、木の糸車で通常のランを始めるたびに、3人の兵士から先頭の1人を選びます。選んだ兵士は金色の旗を持ってすぐに戦場へ飛び出し、糸車にはその顔が5マスあります。1つは最初から光っているので、最初の戦いからスキルを使えます。はじめていっしょに勝つと、ばあちゃんの日記にその兵士のページが増えます。無料の兵士7人をそれぞれ先頭にして勝つと、エンディングの絵も変わります。' },
        { icon: 'fa-shield-halved', title: '前列が守り、後列がいっせいに攻撃', desc: '前列の部隊は前線まで歩いて出て横一列にならび、目の前の敵と戦います。その後ろで、弓兵と魔法使いが列を組んでいっせいに攻撃します。敵の攻め方はウェーブごとにちがい、待っている形を見れば、どう来るかがわかります。ボスは腕やハサミをふり上げ、前列のまん中に飛びこんで打ちおろします。負けてもどこまで迫ったかがわかり、「もう一度！」ですぐに新しいランが始まります。集めた勲章は残ります。' },
        { icon: 'fa-map', title: '4つの糸車で、麦畑から星あかりの遺跡へ', desc: '1回のランは3幕12ウェーブ。第2幕のボスを倒すと選べる糸車の力と、戦利品や宝物で、戦い方が変わります。無料の第2章では黄金の麦畑へ進み、カカシの王と戦います。製品版の道は雪のとうげと星あかりの遺跡へ続き、新しい敵4種と新しいボスの雪男・ゴーレムが待っています。木の糸車は無料で、製品版ではふたご・太鼓・ごちゃまぜの糸車も選べます。' },
        { icon: 'fa-calendar-day', title: '今日のランとチャレンジ', desc: '今日のランは毎日、だれでも同じ条件と特別ルールひとつで始まります。勝つと、次のルールと兵士が見られます。チャレンジの第1章をクリアすると、週間ランキングに参加できる第2章が開きます。どちらも無料で、スコアは選んだときだけ Google Play Games に公開されます。' },
        { icon: 'fa-eye', title: '確率は見える、速さは選べる', desc: '「糸車を見る」で、マスごとの確率といまの補正を見られます。最初のランの第1ウェーブの練習スピン4回は結果が決まっていて、終えるまで何度でも出ます。英雄の贈り物2つも、運まかせではありません。初めて戦う第2ウェーブでまだ英雄がいなければ、選んだ英雄をばあちゃんが贈ってくれます。初めて負けたあとに来る新しい仲間の民兵を選ぶと、英雄がもう1人来ます。それ以外の練習の補正は1マスだけです。広告もランダム販売もなく、アカウントなしで始められます。オート、2倍速、動きを減らす、大きな文字に対応しています。' },
      ],
    },
    en: {
      tagline: 'Spin up an army in this\nroguelike defense game',
      lede: 'Spin the wheel and match three of the same soldier: they rush out and defend your castle gate. Match more, and more soldiers come. Help Granny Bok win back the stars the Gulp King swallowed.',
      metaDesc: 'Spin the wheel, match three soldiers and they rush out to defend your gate. A roguelike defense game: play the free demo in your browser, or get it on Android.',
      shotsTitle: 'A look at the game',
      featuresTitle: 'Why Spinfantry',
      ctaTitle: 'Get it on Google Play',
      ctaSub: 'On Android, Chapters 1–2 are free through the story ending. In English, Korean and Japanese.',
      downloadNote: 'Chapters 1–2 are free through the story ending, with no ads, and the main game plays offline. The one-time Full Version is optional: it opens 3 wheels, 3 soldiers and 6 treasures right away, and Chapters 3 to 11 open in order.',
      shots: [
        { file: 'wheat-160', label: 'Flap the Scarecrow leaps into the line in the golden wheat field', desc: 'Free Chapter 2. Swordsmen and shieldbearers hold off the straw hedgehogs, with mages and archers in ranks behind them.' },
        { file: 'ending-160', label: 'The ending picture of the legion that saved the stars', desc: 'The Chapter 1 ending. Granny and the squads you fought with gather at the open castle gate, and one line tells what happened in your run.' },
        { file: 'pillar-160', label: 'A golden pillar, ready to shift', desc: 'A shift drops in the face waiting above. When that clearly gains you more, the big button says so.' },
        { file: 'battle-160', label: 'The Gulp King in the middle of the front line', desc: 'Shieldbearers and swordsmen hold the line, while archers and mages attack together from behind.' },
        { file: 'lead-160', label: 'Three cards: who leads today?', desc: 'From about your third run, they come up at the start of each Campaign run on the Wooden Wheel. Each card shows the soldier’s skill and their five faces, one of them glowing from the start.' },
        { file: 'strike-160', label: 'Charge, the leading spearman’s first skill', desc: 'The spearman with the gold flag rushes through the foes at twice the size. Only the first skill the leader uses in a run is shown this large.' },
        { file: 'snow-160', label: 'The yeti raising both arms on the snowy pass', desc: 'A new boss in Chapters 3–8 of the Full Version. Snowball Imps come along. The spearman by the gold flag leads this run.' },
        { file: 'map-160', label: 'The Chapter Map with Granny’s cart on the road', desc: 'Chapters 1–2 are free; 3–11 come with the Full Version. Medals train your soldiers, gate and skills.' },
      ],
      features: [
        { icon: 'fa-rotate', title: 'Call your army with a wheel', desc: 'When three or more matching soldier faces touch, up and down or side by side, that soldier marches out. Shift a glowing pillar to drop in the face waiting above and fill the missing cell. When a shift clearly gains you more, the big button says what it brings.' },
        { icon: 'fa-flag', title: 'Choose who leads each run', desc: 'From about your third run, pick one of three soldiers to lead each Campaign run on the Wooden Wheel. They leap onto the field at once with a gold flag. They have five cells on the wheel and one glows from the start, so their skill can fire in the first fight. Your first win together adds a page to Granny’s journal. Win with each of the seven free soldiers in the lead, and the ending picture changes.' },
        { icon: 'fa-shield-halved', title: 'The front holds, the back row strikes as one', desc: 'Your front squads march out, stand side by side and meet the foes face to face, while archers and mages stand in ranks behind them and attack together. Every wave comes in its own way, and how the foes line up tells you what is coming. Bosses raise their arms or claws, leap into your line and slam down. If you lose, you see how close it was, and one tap on Again! starts a new run. The medals you earned stay yours.' },
        { icon: 'fa-map', title: 'Four wheels, from wheat fields to starlit ruins', desc: 'A run is 12 waves in 3 acts. Rewards, treasures and the Wheel Power you choose after the Act 2 boss change how each run plays. Free Chapter 2 takes you to the golden wheat field and its boss, Flap the Scarecrow. The Wooden Wheel is free. The Full Version adds the Twin, Drum and Jumble Wheels and the road on to the snowy pass and the starlit ruins, with 4 new foes and 2 new bosses: a yeti and a golem.' },
        { icon: 'fa-calendar-day', title: 'Today’s Game and Challenge', desc: 'Today’s Game gives everyone the same setup and one special rule each day. Win it to see the next rule and soldier. In Challenge, clear Chapter 1 to unlock Chapter 2 for weekly standings. Both are free, and scores go to Google Play Games only if you choose to post them.' },
        { icon: 'fa-eye', title: 'Clear odds, your own pace', desc: 'Wheel view shows the odds of every cell and any assist at work. The four practice spins in wave 1 of your first run are scripted, and they come again until you finish them. Two hero gifts are not left to chance: Granny gives you one of your choice if you have none when you first fight wave 2, and choosing the Militia, your new friend after your first loss, brings one more. Other practice assists place just one cell. No ads, no random sales and no account needed to play. Auto, 2× speed, Reduce Motion and large text are built in.' },
      ],
    },
  },
};

const tide: AppMeta = {
  slug: 'pipi-tide',
  schemaCategory: 'UtilitiesApplication',
  "name": "Tidewalk: Korea Tide Timer",
  "nameByLang": {
    "ko": "물시계 - 바닷길·갯벌 물때 타이머",
    "ja": "Tidewalk: Korea Tide Timer"
  },
  // Google Play renamed the listing by 2026-10-31 (1.2.0). Former public names stay searchable.
  previousName: 'Tide Friend',
  previousNameByLang: { ko: '물때친구' },
  "status": "live",
  "category": {
    "ko": "날씨 · 물때",
    "ja": "天気 · 潮汐",
    "en": "Weather · Tides"
  },
  iosStorefront: 'KR',
  androidStorefront: 'KR',
  storeNamesCheckedAt: '2026-11-16',
  storeNames: {
    ios: { ko: '물시계 - 바닷길·갯벌 물때 타이머', ja: '물시계 - 바닷길·갯벌 물때 타이머', en: '물시계 - 바닷길·갯벌 물때 타이머' },
    android: { ko: '물시계 - 바닷길·갯벌 물때 타이머', ja: '물시계 - 바닷길·갯벌 물때 타이머', en: '물시계 - 바닷길·갯벌 물때 타이머' },
  },
  "stores": {
    "ios": "https://apps.apple.com/kr/app/%EB%AC%BC%EC%8B%9C%EA%B3%84-%EB%B0%94%EB%8B%B7%EA%B8%B8-%EA%B0%AF%EB%B2%8C-%EB%AC%BC%EB%95%8C-%ED%83%80%EC%9D%B4%EB%A8%B8/id6820126418",
    "android": "https://play.google.com/store/apps/details?id=com.pifl.pipi.tide&hl=ko&gl=KR"
  },
  // 1.4.3 on both Korean stores: public/archive-company-audit-20261230.json.
  // The high-tide caution can miss a flood. Keep its limits in the same card.
  release: {
    ios: { version: '1.4.3', updated: '2026-12-29', checkedAt: '2026-12-30' },
    android: { version: '1.4.3', updated: '2026-12-28', checkedAt: '2026-12-30' },
    checkedAt: '2026-11-02',
  },
  "content": {
    "ko": {
      "tagline": "날씨 · 물때",
      "lede": "전국 바닷길 13곳이 언제 열리는지 확인하고 물때표를 살펴보세요. '건너가기 시작'이나 '지금 들어가요'를 누르면 돌아올 때까지 남은 시간이 보여요. Android는 알림창에서, iOS 16.2 이상은 실시간 현황을 켜면 잠금 화면에서 볼 수 있어요.",
      "metaDesc": "바닷길은 언제 열리고, 갯벌에서는 언제 나와야 할까요? 물시계로 전국 바닷길 13곳의 시간표와 물때, 돌아올 시각까지 남은 시간을 확인하세요. 한국 App Store와 Google Play에서 제공해요.",
      "downloadNote": "예보로 계산한 시각은 참고용이에요. 현장 통제와 안내를 먼저 따르세요.",
      "shotsTitle": "",
      "featuresTitle": "앱 소개",
      "ctaTitle": "공식 스토어에서 만나세요",
      "ctaSub": "한국 App Store와 Google Play에서 받을 수 있어요.",
      "shots": [],
      "features": [
        { "icon": "fa-calendar-check", "title": "바닷길에 갈 날 저장", "desc": "이번 주 바닷길에 갈 날을 5건까지 저장할 수 있어요. 홈에 뜨는 가까운 3건을 누르면 열림 시각을 다시 볼 수 있어요." },
        { "icon": "fa-triangle-exclamation", "title": "만조 주의 표시", "desc": "예보한 만조가 바닷길이 잠기는 높이에 조금 못 미치는 날에는 앱의 바닷길 화면에 시각과 함께 주의가 보여요. 표시가 없는 날이나 장소에서도 잠길 수 있으니 공식 통제와 현장 안내를 먼저 따르세요." }
      ]
    },
    "ja": {
      "tagline": "天気 · 潮汐",
      "lede": "韓国の海の道13か所の通行時間と潮汐表を確認できます。干潟や海の道でタイマーを始めると、引き返すまでの残り時間がAndroidの通知に表示されます。iOS 16.2以降ではライブアクティビティをオンにするとロック画面で確認できます。",
      "metaDesc": "韓国の海の道13か所の通行時間と潮汐表を確認。干潟や海の道から引き返すまでの残り時間を、Androidの通知やiPhoneのロック画面で確認できます。韓国のApp StoreとGoogle Playで配信中。",
      "downloadNote": "予報に基づく時刻は目安です。現地の規制や案内を優先してください。",
      "shotsTitle": "",
      "featuresTitle": "アプリについて",
      "ctaTitle": "公式ストアで入手",
      "ctaSub": "韓国のApp StoreとGoogle Playで配信中です。",
      "shots": [],
      "features": [
        { "icon": "fa-calendar-check", "title": "海の道へ行く日を保存", "desc": "今週海の道へ行く日を5件まで保存できます。韓国の観測所を表示中のホームに、近い日付から3件が並び、タップすると通行時間をもう一度確認できます。" },
        { "icon": "fa-triangle-exclamation", "title": "満潮の注意表示", "desc": "予報の満潮が、海の道が水没する高さにわずかに届かない日は、アプリの海の道の画面に、時刻とともに注意が表示されます。表示がない日や場所でも水没することがあります。公式の規制と現地の案内を優先してください。" }
      ]
    },
    "en": {
      "tagline": "Weather · Tides",
      "lede": "Check tide tables and opening times for 13 Korean sea roads. Tap “Start crossing” or “I’m going in” to see how long you have before heading back. Look in Android notifications or on your Lock Screen with Live Activities enabled on iOS 16.2 or later.",
      "metaDesc": "Check tide tables and opening times for 13 Korean sea roads. Count down to your return time on a mudflat walk. Available in the Korean app stores.",
      "downloadNote": "Times are estimates based on forecasts. Follow local closures and on-site instructions first.",
      "shotsTitle": "",
      "featuresTitle": "About the app",
      "ctaTitle": "Find it on the official stores",
      "ctaSub": "Get Tidewalk from the App Store or Google Play in Korea.",
      "shots": [],
      "features": [
        { "icon": "fa-calendar-check", "title": "Save your sea road visits", "desc": "Save up to 5 sea road visits for the week ahead. Home lists your next 3, and tapping one shows its opening times again." },
        { "icon": "fa-triangle-exclamation", "title": "High-tide caution", "desc": "When the forecast high tide stops just short of flooding a sea road, the app shows a caution with the time on its sea road screens. Roads without a caution can flood too, so follow official closures and local guidance first." }
      ]
    }
  },
  "privacyPath": "/en/apps/pipi-tide/privacy/",
  "heroShot": "store-preview"
};
const sudoku: AppMeta = {
  slug: 'pipi-sudoku',
  schemaCategory: 'GameApplication',
  "name": "Cell by Cell Sudoku",
  "nameByLang": {
    "ko": "한칸씩 스도쿠",
    "ja": "ひとマスずつナンプレ"
  },
  "status": "live",
  "category": {
    "ko": "퍼즐 · 스도쿠",
    "ja": "パズル · ナンプレ",
    "en": "Puzzles · Sudoku"
  },
  "stores": {
    "ios": "https://apps.apple.com/app/id6820125053",
    "android": "https://play.google.com/store/apps/details?id=com.pifl.pipi.sudoku"
  },
  // 2026-11-02: Apple public KR/JP/US lookup + Google Play KO/JA/EN listing. iOS first appeared 2026-10-28;
  // the earlier Android launch date is unverified, so since stays empty.
  release: {
    ios: { version: '1.0.3', updated: '2026-12-13', checkedAt: '2026-12-30' },
    android: { version: '1.0.5', updated: '2026-12-28', checkedAt: '2026-12-30' },
    checkedAt: '2026-11-02',
  },
  "content": {
    "ko": {
      "tagline": "퍼즐 · 스도쿠",
      "lede": "정답 대신 어디를 왜 봐야 하는지 알려 주는 단계별 힌트. 코스 4개, 검증된 퍼즐 600개와 매일 열리는 오늘의 퍼즐을 계정·광고 없이 풀어요. iOS · Android에서 이용할 수 있어요.",
      "shotsTitle": "",
      "featuresTitle": "앱 소개",
      "ctaTitle": "App Store · Google Play에서 만나세요",
      "ctaSub": "정답 대신 어디를 왜 봐야 하는지 알려 주는 단계별 힌트. 코스 4개, 검증된 퍼즐 600개와 매일 열리는 오늘의 퍼즐을 계정·광고 없이 풀어요. iOS · Android에서 이용할 수 있어요.",
      "shots": [],
      "features": []
    },
    "ja": {
      "tagline": "パズル · ナンプレ",
      "lede": "答えだけでなく、どこをなぜ見るかを示す段階ヒント。4つのコース・検証済みの600問と毎日の「今日のパズル」を、アカウントも広告もなしで。iOS・Androidで利用できます。",
      "shotsTitle": "",
      "featuresTitle": "アプリについて",
      "ctaTitle": "App Store・Google Playで入手",
      "ctaSub": "答えだけでなく、どこをなぜ見るかを示す段階ヒント。4つのコース・検証済みの600問と毎日の「今日のパズル」を、アカウントも広告もなしで。iOS・Androidで利用できます。",
      "shots": [],
      "features": []
    },
    "en": {
      "tagline": "See where to look next",
      "lede": "Step-by-step hints show where to look and why, not the answer. Four courses, 600 verified puzzles and a new daily puzzle, with no account and no ads. Available on iOS and Android.",
      "shotsTitle": "",
      "featuresTitle": "About the app",
      "ctaTitle": "Get it on the App Store and Google Play",
      "ctaSub": "Step-by-step hints show where to look and why, not the answer. Four courses, 600 verified puzzles and a new daily puzzle, with no account and no ads. Available on iOS and Android.",
      "shots": [],
      "features": []
    }
  },
  "heroShot": "store-preview"
};
const kkachi: AppMeta = {
  slug: 'kkachi',
  schemaCategory: 'LifestyleApplication',
  "name": "Kkachi: Your Folk Painting",
  "nameByLang": {
    "ko": "까치: 나만의 민화",
    "ja": "カチ：わたしの民画"
  },
  // Shown as 까치사주 / Kkachi: Korean Saju while it was being prepared; kept so the old name still finds it.
  previousName: 'Kkachi: Korean Saju',
  previousNameByLang: { ko: '까치사주' },
  "status": "live",
  "category": {
    "ko": "라이프스타일 · 사주",
    "ja": "ライフスタイル · 四柱推命",
    "en": "Lifestyle · Korean saju"
  },
  "stores": {
    "android": "https://play.google.com/store/apps/details?id=com.pifl.pipi.kkachi"
  },
  // Android public listing + production track 2026-11-02 (first public date unverified). iOS 1.1.0 was waiting for review.
  release: {
    android: { version: '1.1.1', updated: '2026-12-19', checkedAt: '2026-12-30' },
    checkedAt: '2026-11-02',
  },
  content: {
    "ko": {
      "tagline": "내 사주로 그린\n민화 한 폭",
      "lede": "까치는 내 사주로 한국 민화 한 폭을 그려 드려요. 무엇을 그릴지는 사주가, 어떤 모습일지는 출생 정보가 정해요. '그림 읽기'로 소재마다 뜻을 읽고, 오늘·올해의 흐름과 내 사주, 궁합도 민화와 함께 봐요.",
      "metaDesc": "내 사주로 그린 한국 민화 한 폭과 함께 오늘·올해의 흐름, 내 사주, 궁합을 쉬운 말로 읽어요. 회원가입·광고·서버 전송 없음. Android에서 이용할 수 있어요.",
      "shotsTitle": "",
      "featuresTitle": "내 민화, 이렇게 살펴봐요",
      "ctaTitle": "Google Play에서 만나세요",
      "ctaSub": "회원가입·광고·서버 전송 없이 기기 안에서 계산해요. 앱 안에 유료 상품이 있어요. 오락과 문화 체험을 위한 앱으로, 미래를 예측하거나 보장하지 않아요. 현재 Android에서 이용할 수 있어요.",
      "shots": [],
      "features": [
        {
          "icon": "fa-magnifying-glass",
          "title": "내 민화의 소재와 뜻",
          "desc": "일간은 풍경으로, 사주의 기운은 학이나 소나무 같은 소재로 표현해요. '그림 읽기'에서 소재마다 왜 들어갔는지, 민화에서 무엇을 뜻하는지 읽어 보세요."
        },
        {
          "icon": "fa-share-nodes",
          "title": "그림만 이미지로 공유",
          "desc": "앱에서 그림을 이미지로 공유할 수 있어요. 공유 이미지에는 생년월일, 이름, 출생지를 넣지 않아요."
        }
      ]
    },
    "ja": {
      "tagline": "命式から描く、\nわたしの民画",
      "lede": "カチは、あなたの命式から韓国の民画を一幅描きます。何を描くかは命式が、どんな姿かは生まれの情報が決めます。「絵の読み方」で題材ごとの意味を読み、今日・今年の流れや命式、相性も民画とともに。",
      "metaDesc": "命式から描いた韓国の民画とともに、今日・今年の流れ、命式、相性をやさしい言葉で。会員登録・広告・サーバー送信なし。Androidで利用できます。",
      "shotsTitle": "",
      "featuresTitle": "アプリについて",
      "ctaTitle": "Google Playで入手",
      "ctaSub": "会員登録・広告・サーバー送信なしで、端末の中で計算します。アプリ内課金があります。娯楽と文化体験のためのアプリで、未来を予測・保証するものではありません。現在Androidで利用できます。",
      "shots": [],
      "features": []
    },
    "en": {
      "tagline": "Your Saju,\npainted as folk art",
      "lede": "Kkachi paints a Korean folk painting from your Saju: your chart decides what is in it and your birth details how it looks. “Reading the painting” explains each part, and readings for today, this year, your chart and compatibility come with paintings too.",
      "metaDesc": "A Korean folk painting drawn from your Saju, with today, this year, your chart and compatibility in plain words. No sign-up, no ads, no server. Available on Android.",
      "shotsTitle": "",
      "featuresTitle": "About the app",
      "ctaTitle": "Get it on Google Play",
      "ctaSub": "No sign-up, no ads, nothing sent to a server — it runs on your device. Offers in-app purchases. For entertainment and cultural experience; it does not predict or guarantee the future. Available on Android.",
      "shots": [],
      "features": []
    }
  }
};
// Android only. 1.0.1: public/archive-spend-android-101-20261228.json; the first-public date is not inferred.
const spend: AppMeta = {
  slug: 'pipi-spend',
  "name": "Spending Log: Expense Tracker",
  "nameByLang": {
    "ko": "가계부: 매일 지출 기록",
    "ja": "家計簿：毎日の支出記録"
  },
  "status": "live",
  "category": {
    "ko": "금융 · 지출 기록",
    "ja": "ファイナンス · 支出記録",
    "en": "Finance · Expense tracker"
  },
  "stores": {
    "android": "https://play.google.com/store/apps/details?id=com.pifl.pipi.spend"
  },
  release: { android: { version: '1.0.1', updated: '2026-12-28', checkedAt: '2026-12-28' }, checkedAt: '2026-12-28' },
  "schemaCategory": "FinanceApplication",
  "catalogPreview": false,
  "content": {
    "ko": {
      "tagline": "지출 기록은 내가 직접",
      "lede": "금액을 입력하거나 복사해 둔 결제 문자를 붙여 넣어 기록하세요. 은행·카드 연결이나 회원가입 없이, 지출 기록은 내 기기에 저장해요.",
      "shotsTitle": "",
      "featuresTitle": "내 방식대로 기록하기",
      "ctaTitle": "Android에서 시작하세요",
      "ctaSub": "돈을 보내거나 금융 조언을 하는 앱이 아닌, 내가 직접 쓰는 지출 기록장이에요.",
      "downloadNote": "무료 설치·광고 포함. 광고 제거와 추가 기능은 선택형 일회성 Pro 구매로 이용해요. 구독은 아니에요.",
      "shots": [],
      "features": [
        {
          "icon": "fa-pen",
          "title": "직접 입력하고 저장",
          "desc": "금액과 카테고리를 고르고 저장하세요. 메모와 날짜는 필요할 때 바꾸고, 저장한 기록도 수정하거나 지울 수 있어요."
        },
        {
          "icon": "fa-paste",
          "title": "내가 고른 문자만 붙여넣기",
          "desc": "복사한 결제 문구를 버튼으로 붙여 넣거나 다른 앱에서 공유하세요. 해석은 기기 안에서 끝나며 문자·알림을 자동으로 읽지 않아요."
        },
        {
          "icon": "fa-chart-pie",
          "title": "예산과 기록 돌아보기",
          "desc": "달력과 통계에서 기록을 살펴보세요. 은행 계좌나 카드 연결, 영수증 스캔은 하지 않아요."
        }
      ]
    },
    "en": {
      "tagline": "Keep your own spending log",
      "lede": "Type an expense or paste a payment message you chose to copy. No bank or card linking, no account to create. Your expense records stay on your device.",
      "shotsTitle": "",
      "featuresTitle": "Record it your way",
      "ctaTitle": "Start on Android",
      "ctaSub": "A log you keep yourself—not a money-transfer service or financial adviser.",
      "downloadNote": "Free to install, with ads. Optional one-time Pro purchase removes ads and adds features. Not a subscription.",
      "shots": [],
      "features": [
        {
          "icon": "fa-pen",
          "title": "Enter, save, adjust",
          "desc": "Enter an amount, pick a category and save. Change the memo or date when needed, and edit or delete saved records."
        },
        {
          "icon": "fa-paste",
          "title": "Paste only what you choose",
          "desc": "Paste a copied payment message with a button, or share it from another app. Text is processed on your device; the app never monitors messages or notifications."
        },
        {
          "icon": "fa-chart-pie",
          "title": "Look back at your records",
          "desc": "Review your entries in a calendar and statistics. No bank or card linking, and no receipt scanning."
        }
      ]
    },
    "ja": {
      "tagline": "支出を自分で記録",
      "lede": "金額を入力するか、自分でコピーした決済メッセージを貼り付けて記録。銀行口座・カード連携やアカウント登録は不要。支出の記録は端末内に保存されます。",
      "shotsTitle": "",
      "featuresTitle": "自分のペースで記録",
      "ctaTitle": "Androidではじめる",
      "ctaSub": "送金や金融の助言をするサービスではなく、自分でつける支出の記録帳です。",
      "downloadNote": "無料ダウンロード・広告あり。広告の削除と追加機能は、任意の買い切りProで利用できます。定期購入ではありません。",
      "shots": [],
      "features": [
        {
          "icon": "fa-pen",
          "title": "入力して、保存する",
          "desc": "金額を入れ、カテゴリを選んで保存。メモや日付は必要なときだけ変更でき、保存した記録も編集・削除できます。"
        },
        {
          "icon": "fa-paste",
          "title": "選んだ文面だけ貼り付け",
          "desc": "コピーした決済メッセージをボタンで貼り付けるか、ほかのアプリから共有。読み取りは端末内で行い、メッセージや通知を自動で読みません。"
        },
        {
          "icon": "fa-chart-pie",
          "title": "記録を振り返る",
          "desc": "カレンダーと統計で記録を確認。銀行口座・カードとの連携やレシートの読み取りはしません。"
        }
      ]
    }
  }
};
const bp: AppMeta = {
  slug: 'pipi-bp',
  "name": "BP Diary & Blood Pressure Log",
  "nameByLang": {
    "ko": "혈압 기록: 혈압 수첩·심박",
    "ja": "血圧記録：血圧手帳・脈拍"
  },
  "status": "live",
  "category": {
    "ko": "건강 · 수동 혈압 기록",
    "ja": "健康 · 血圧の手入力",
    "en": "Health · Manual BP diary"
  },
  "schemaCategory": "HealthApplication",
  "stores": {
    "android": "https://play.google.com/store/apps/details?id=com.pifl.pipi.bp"
  },
  // Android only. 1.1.4: public/archive-bp-android-114-20261229.json
  "release": {
    "android": {
      "version": "1.1.4",
      "updated": "2026-12-29",
      "checkedAt": "2026-12-29"
    },
    "checkedAt": "2026-12-29"
  },
  "catalogPreview": false,
  "content": {
    "ko": {
      "tagline": "혈압계 수치를 내 손으로 기록",
      "lede": "별도 혈압계로 잰 혈압과 선택한 심박을 직접 입력하는 기록장이에요. 기록과 메모를 모아 보고, 의료진과 이야기할 때 참고하세요. 앱이 혈압을 측정하지는 않아요.",
      "featuresTitle": "수동 기록과 돌아보기",
      "ctaTitle": "Android에서 기록을 시작해요",
      "ctaSub": "진단·치료·예방 도구가 아니에요. 혈압에 관한 판단은 의료진과 상의하세요.",
      "downloadNote": "핵심 기록은 무료. PDF·CSV 내보내기와 긴 기간의 추이는 선택형 일회성 Pro 구매로 이용해요. 구독은 아니에요.",
      "shotsTitle": "",
      "shots": [],
      "features": [
        {
          "icon": "fa-pen",
          "title": "직접 입력하는 수치",
          "desc": "외부 혈압계의 수치를 입력하고 날짜·태그·메모를 함께 남겨요. 카메라나 센서로 혈압을 재지 않아요."
        },
        {
          "icon": "fa-chart-line",
          "title": "기록을 한곳에서",
          "desc": "7일·30일 추이와 기록을 돌아봐요. 그래프는 진단이나 치료 지시가 아닌 기록 참고용이에요."
        },
        {
          "icon": "fa-user",
          "title": "내 기기에 보관",
          "desc": "계정·광고 없이 기록을 기기에 보관해요. 다른 사람의 기록은 그 사람의 동의를 받고 남겨 주세요."
        }
      ]
    },
    "ja": {
      "tagline": "血圧計の数値を、自分で記録",
      "lede": "別の血圧計で測った血圧と任意の脈拍を手入力する記録帳です。記録やメモをまとめ、医療者に相談するときの参考に。アプリが血圧を測ることはありません。",
      "featuresTitle": "手入力して、ふり返る",
      "ctaTitle": "Androidで記録を始めよう",
      "ctaSub": "診断・治療・予防の道具ではありません。血圧についての判断は医療者に相談してください。",
      "downloadNote": "基本の記録は無料。PDF・CSV出力と長期間の推移は任意の買い切りProで利用できます。定期購入ではありません。",
      "shotsTitle": "",
      "shots": [],
      "features": [
        {
          "icon": "fa-pen",
          "title": "数値を手入力",
          "desc": "外部の血圧計の数値に、日付・タグ・メモを添えて保存。カメラやセンサーでの血圧測定はしません。"
        },
        {
          "icon": "fa-chart-line",
          "title": "記録をまとめて確認",
          "desc": "7日・30日の推移と記録をふり返れます。グラフは診断や治療の指示ではなく、記録の参考です。"
        },
        {
          "icon": "fa-user",
          "title": "記録は端末に",
          "desc": "アカウント・広告なしで端末に保存。他の方の記録は本人の同意を得てください。"
        }
      ]
    },
    "en": {
      "tagline": "Record readings from your own cuff",
      "lede": "Manually enter blood-pressure readings from a separate monitor, with optional pulse and notes. Keep a record to refer to when talking with a healthcare professional. The app does not measure blood pressure.",
      "featuresTitle": "Enter readings and look back",
      "ctaTitle": "Start a record on Android",
      "ctaSub": "Not a tool for diagnosis, treatment or prevention. Discuss blood-pressure decisions with a healthcare professional.",
      "downloadNote": "Core recording is free. PDF/CSV exports and longer-term trends are available with optional one-time Pro. No subscription.",
      "shotsTitle": "",
      "shots": [],
      "features": [
        {
          "icon": "fa-pen",
          "title": "Enter readings yourself",
          "desc": "Add readings from an external blood-pressure monitor, with dates, tags and notes. No camera or sensor measurement."
        },
        {
          "icon": "fa-chart-line",
          "title": "Look back at your records",
          "desc": "Review 7-day and 30-day trends. Charts are record references, not diagnoses or treatment instructions."
        },
        {
          "icon": "fa-user",
          "title": "Keep records on your device",
          "desc": "No account or ads. Keep records on your device, and get permission before recording someone else’s readings."
        }
      ]
    }
  }
};

const sky: AppMeta = {
  slug: 'pipi-sky',
  "name": "Skylayer: Clouds to Space",
  "nameByLang": {
    "ko": "하늘멍 - 구름층에서 우주까지",
    "ja": "Skylayer - 雲の層から宇宙へ"
  },
  "previousName": "Skydaze: Cloud & Star Gazing",
  "previousNameByLang": {
    "ko": "하늘멍 - 구름 위 하늘·별자리·밤하늘",
    "ja": "Skydaze - 雲の上の空と星空・星座"
  },
  "status": "live",
  "category": {
    "ko": "휴식 · 하늘 관찰",
    "ja": "リラックス · 空の観察",
    "en": "Relaxation · Sky gazing"
  },
  "schemaCategory": "LifestyleApplication",
  "stores": {
    "ios": "https://apps.apple.com/app/id6797726159",
    "android": "https://play.google.com/store/apps/details?id=com.pifl.pipi.sky"
  },
  "release": {
    // iOS 1.3.0: public/archive-sky-ios-130-20261231.json. Android 1.3.0: public/archive-company-audit-20261230.json.
    "ios": { version: '1.3.0', updated: '2026-12-31', checkedAt: '2026-12-31' },
    "android": { version: '1.3.0', updated: '2026-12-28', checkedAt: '2026-12-30' },
    "checkedAt": "2026-11-16"
  },
  "catalogPreview": false,
  "content": {
    "ko": {
      "tagline": "구름층에서 우주까지",
      "lede": "NOAA GFS 모델과 주변 공항의 METAR 자료로 그린 가상 하늘을 둘러보세요. 구름층·제트기류·차가운 고도를 살펴보고, 마음에 드는 길목을 기기에 남길 수 있어요. iOS · Android에서 이용할 수 있어요.",
      "featuresTitle": "하늘을 둘러보는 방법",
      "ctaTitle": "공식 스토어에서 만나세요",
      "ctaSub": "실시간 카메라 영상이나 일기예보가 아닌 모델 기반 시각화예요.",
      "shotsTitle": "",
      "shots": [],
      "features": [
        {
          "icon": "fa-cloud",
          "title": "출처가 있는 가상 하늘",
          "desc": "모델 자료의 출처와 발표 시각을 함께 봐요. 날씨 자료를 새로 받으려면 인터넷이 필요해요."
        },
        {
          "icon": "fa-route",
          "title": "오늘의 길목과 하늘 기록",
          "desc": "구름 바닥과 꼭대기, 제트기류와 차가운 층을 골라 높이·장소·시각·출처를 기기에 남겨요."
        },
        {
          "icon": "fa-moon",
          "title": "잠시 머무는 하늘",
          "desc": "해·달·별과 잔잔한 소리를 즐기고 수면 타이머를 설정해요. 예보·의료·상담 도구는 아니에요."
        },
        {
          "icon": "fa-plane",
          "title": "비행기로 구름 위를",
          "desc": "1.2.0: 구름 비행에서 비행기 버튼을 누르면 구름 바로 위로 내려가요. 아래로 끌면 구름 속으로 들어가고, 덜컹거림에 맞춰 휴대폰이 떨려요. 진동은 설정에서 끌 수 있어요."
        }
      ]
    },
    "ja": {
      "tagline": "雲の層から宇宙へ",
      "lede": "NOAA GFSモデルと近くの空港のMETAR資料から描いた仮想の空へ。雲の層、ジェット気流、冷たい高度を眺め、気になる場所を端末に記録できます。iOS・Androidで公開中です。",
      "featuresTitle": "空の楽しみ方",
      "ctaTitle": "公式ストアで入手",
      "ctaSub": "ライブカメラや天気予報ではなく、モデルに基づく可視化です。",
      "shotsTitle": "",
      "shots": [],
      "features": [
        {
          "icon": "fa-cloud",
          "title": "出典と時刻を確認",
          "desc": "モデル資料の出典と発表時刻を表示。新しい気象資料の取得には通信が必要です。"
        },
        {
          "icon": "fa-route",
          "title": "今日の道しるべと空の記録",
          "desc": "雲底・雲頂、ジェット気流や冷たい層を選び、高度・場所・時刻・出典を端末に残せます。"
        },
        {
          "icon": "fa-moon",
          "title": "空でひと息",
          "desc": "太陽・月・星と静かな音を楽しみ、スリープタイマーを設定。予報・医療・相談のための道具ではありません。"
        },
        {
          "icon": "fa-plane",
          "title": "飛行機で雲の上へ",
          "desc": "1.2.0：雲の上の飛行で飛行機ボタンを押すと、雲のすぐ上まで降ります。下へドラッグすると雲の中へ入り、揺れに合わせてスマホが振動します。振動は設定で切れます。"
        }
      ]
    },
    "en": {
      "tagline": "From cloud layers to space",
      "lede": "Explore a virtual sky drawn from NOAA GFS model data and nearby airport METAR reports. Look at cloud layers, jet streams and cold altitudes, then save a waypoint on your device. Available on iOS and Android.",
      "featuresTitle": "Ways to explore the sky",
      "ctaTitle": "Find it on the official stores",
      "ctaSub": "A model-based visualization, not a live camera feed or a weather forecast.",
      "shotsTitle": "",
      "shots": [],
      "features": [
        {
          "icon": "fa-cloud",
          "title": "See the source and issue time",
          "desc": "Check where the model data came from and when it was issued. Getting new weather data requires internet."
        },
        {
          "icon": "fa-route",
          "title": "Waypoints and sky records",
          "desc": "Choose a cloud base or top, jet stream or cold layer to save its altitude, place, time and source on your device."
        },
        {
          "icon": "fa-moon",
          "title": "A quiet place to pause",
          "desc": "Watch the sun, moon and stars with ambient sound and a sleep timer. Not a forecasting, medical or counseling tool."
        },
        {
          "icon": "fa-plane",
          "title": "Fly a small plane",
          "desc": "From 1.2.0, tap the plane button in cloud flight to skim just above the cloud tops. Drag down to dive into a cloud, and your phone vibrates along with the jolts. You can turn the vibration off in Settings."
        }
      ]
    }
  }
};

// 간밤 — Android 공개 목록·설명 확인 2026-11-16. iOS 공개는 확인한 KR/JP/US에서 미확인.
const dream: AppMeta = {
  slug: 'pipi-dream',
  name: 'Yesternight: Dream Journal',
  nameByLang: { ko: '간밤: 말로 남기는 꿈 일기', ja: 'ゆうべ：話して残す夢日記' },
  status: 'live',
  category: { ko: '라이프스타일 · 꿈 일기', ja: 'ライフスタイル · 夢日記', en: 'Lifestyle · Dream journal' },
  schemaCategory: 'LifestyleApplication',
  stores: { android: 'https://play.google.com/store/apps/details?id=com.pifl.pipi.dream' },
  // Android only. 1.1.1: public/archive-dream-android-111-20261228.json
  release: { android: { version: '1.1.1', updated: '2026-12-28', checkedAt: '2026-12-28' }, checkedAt: '2026-12-28' },
  catalogPreview: false,
  content: {
    ko: {
      tagline: '말하면 기기 안에서 글이 돼요',
      lede: '간밤은 아침에 말로 남기는 꿈 일기예요. 깨자마자 버튼 하나를 누르고 생각나는 대로 말한 뒤 녹음을 끝내면, 휴대폰 안에서 글로 받아써요. 글을 확인하고 저장하면 기록장에 쌓여요. 현재 Android에서 이용할 수 있어요.',
      metaDesc: '말로 남기는 꿈 일기. 녹음을 휴대폰 안에서 글로 받아쓰고, 목록·달력·통계와 상징 156개 사전으로 돌아봐요. 계정·광고·분석이 없고, 앱은 꿈을 어디로도 보내지 않아요.',
      shotsTitle: '',
      featuresTitle: '앱 소개',
      ctaTitle: 'Android에서 꿈을 남겨요',
      ctaSub: '현재 Android에서 이용할 수 있어요. 계정도 광고도 없고, 앱은 꿈을 어디로도 보내지 않아요.',
      downloadNote: "Android 13 이상·지원 언어에서 기기 내 받아쓰기가 가능해요. 첫 음성 모델은 시스템이 인터넷으로 내려받을 수 있어요. 미지원 기기도 녹음과 직접 입력은 가능해요. 꿈 풀이는 예언·진단·상담이 아니에요.",
      shots: [],
      features: [
        { icon: 'fa-microphone', title: '눌러서 바로 말하기', desc: "'꿈 남기기'를 누르면 바로 녹음이 시작돼요. 화면을 꺼도 녹음은 이어지고, 한 번에 10분까지 녹음할 수 있어요. 말하기 어려운 아침에는 글로 써도 돼요." },
        { icon: 'fa-file-lines', title: '휴대폰 안에서 받아쓰기', desc: '녹음을 끝내면 휴대폰 안에서 글로 받아써요. 받아쓰기는 Android 13 이상(되는 언어는 휴대폰에 따라 달라요)에서 돼요. 받아쓰기가 안 되는 기기에서도 녹음은 남아요.' },
        { icon: 'fa-book-open', title: '기록장과 상징 풀이', desc: '감정·생생함과 자각몽·되풀이되는 꿈·악몽 표시를 함께 남기고, 목록·달력·통계로 모아 봐요. 꿈에 자주 나오는 상징 156개를 8가지 분류로 담은 사전이 있고, 없는 말은 내 상징으로 만들어 나만의 뜻을 적어 둘 수 있어요. 풀이는 전해 오는 이야기와 해석이에요. 앞일을 알려 주지 않아요.' },
        { icon: 'fa-lock', title: '꿈은 내 기기에', desc: '꿈 글·녹음·받아쓴 글·내 상징은 휴대폰 안에 저장되고, 앱은 꿈을 어디로도 보내지 않아요. 계정·광고·분석·오류 보고가 없어요. 앱 잠금을 켜면 잠금을 풀어야 꿈을 볼 수 있어요.' },
      ],
    },
    ja: {
      tagline: '声で残す夢日記',
      lede: 'ゆうべは、朝に声で残す夢日記です。目が覚めたらボタンをひとつ押して、思い出したことを話してください。録音を終えるとスマホの中で文字起こしをするので、文字を確かめて保存すれば記録に残ります。現在Androidで公開中です。',
      metaDesc: '声で残す夢日記。録音をスマホの中で文字起こしし、一覧・カレンダー・統計と156個のシンボル辞典でふり返れます。アカウント・広告・分析はなく、アプリが夢をどこかへ送ることはありません。',
      shotsTitle: '',
      featuresTitle: 'アプリについて',
      ctaTitle: 'Androidで夢を残そう',
      ctaSub: '現在Androidで公開中です。アカウントも広告もなく、アプリが夢をどこかへ送ることはありません。',
      downloadNote: "端末内の文字起こしはAndroid 13以降の対応言語で利用可能です。初回の音声モデルはシステムが通信で取得する場合があります。非対応端末でも録音と手入力は可能。夢の読み解きは予言・診断・相談ではありません。",
      shots: [],
      features: [
        { icon: 'fa-microphone', title: 'ワンタップですぐ話せる', desc: '「夢を残す」を押すと、すぐに録音が始まります。画面を消しても録音は続き、1回に10分まで録音できます。話しにくい朝は、文字で書いてもかまいません。' },
        { icon: 'fa-file-lines', title: 'スマホの中で文字起こし', desc: '録音を終えると、スマホの中で文字起こしをします。文字起こしはAndroid 13以降（使える言語はスマホによって異なります）で使えます。文字起こしを使えない端末でも録音は残ります。' },
        { icon: 'fa-book-open', title: '記録とシンボルの読み解き', desc: '気持ち・鮮明さ、明晰夢・繰り返し見る夢・悪夢の印をいっしょに残し、一覧・カレンダー・統計でふり返れます。夢によく出てくるシンボル156個を8つの分類にまとめた辞典があり、辞典にない言葉は自分のシンボルにして意味を書いておけます。読み解きは言い伝えと解釈です。これから起こることを知らせるものではありません。' },
        { icon: 'fa-lock', title: '夢はあなたの端末に', desc: '夢の記録・録音・文字起こし・自分のシンボルはスマホの中に保存され、アプリが夢をどこかへ送ることはありません。アカウント・広告・分析・エラー報告はありません。アプリのロックをオンにすると、解除しないと夢の記録を見られません。' },
      ],
    },
    en: {
      tagline: 'On-device speech to text',
      lede: 'Yesternight is a dream journal you keep by voice. Tap one button when you wake up and say whatever you remember. When you finish, the recording is turned into text on your phone for you to check and save in your journal. Available on Android.',
      metaDesc: 'A dream journal you keep by voice. Recordings are transcribed on your phone; look back with a list, a calendar, stats and a dictionary of 156 dream symbols. No account, ads or analytics.',
      shotsTitle: '',
      featuresTitle: 'About the app',
      ctaTitle: 'Keep a dream journal on Android',
      ctaSub: 'Available on Android. No account, no ads, and the app never sends your dreams anywhere.',
      downloadNote: "On-device transcription needs Android 13+ and a supported language. The system may download a speech model initially. Recording and manual entry still work where transcription is unavailable. Dream readings are not predictions, diagnosis or counseling.",
      shots: [],
      features: [
        { icon: 'fa-microphone', title: 'Record in one tap', desc: 'Tap "Record" and recording starts right away. It keeps going if you turn off the screen, for up to 10 minutes at a time. Don\'t feel like talking? Write it down instead.' },
        { icon: 'fa-file-lines', title: 'Transcribed on your phone', desc: 'When you finish, the recording is transcribed on your phone. Transcription works on Android 13 or later (languages depend on your phone). Where it isn\'t available, the recording is still kept.' },
        { icon: 'fa-book-open', title: 'A journal and dream symbols', desc: 'Add your feelings, how vivid it was, and whether it was lucid, recurring or a nightmare, then look back with a list, a calendar and stats. There\'s a dictionary of 156 common dream symbols in 8 categories, and you can make your own symbol for anything it doesn\'t have. Readings are folklore and interpretation; they don\'t tell the future.' },
        { icon: 'fa-lock', title: 'Your dreams stay yours', desc: 'Dream entries, recordings, transcripts and symbols you make are stored on your phone, and the app never sends your dreams anywhere. No accounts, ads, analytics or crash reports. Turn on the app lock to require unlocking before your dreams are shown.' },
      ],
    },
  },
};

const gathering: AppMeta = {
  slug: 'gathering-scroll',
  schemaCategory: 'LifestyleApplication',
  name: 'Hanpok: Picture Diary Postcard',
  nameByLang: { ko: '한 폭: 그림일기 엽서', ja: '一幅 — 絵日記はがき' },
  // Renamed with 1.1.0. Only the slug keeps the first name; the privacy pages use the new name and list the old ones.
  previousName: 'Gathering Scroll',
  previousNameByLang: { ko: '모임 한 폭', ja: '集いの一幅' },
  status: 'live',
  category: { ko: '라이프스타일 · 그림일기', ja: 'ライフスタイル · 絵日記', en: 'Lifestyle · Picture diary' },
  stores: { android: 'https://play.google.com/store/apps/details?id=com.pifl.pipi.gathering' },
  // Android only. 1.4.0: public/archive-hanpok-140-20261231.json; first production date: public/archive-gathering-android-100-20261120.json.
  release: { android: { version: '1.4.0', updated: '2026-12-31', checkedAt: '2026-12-31' }, since: '2026-11-19', checkedAt: '2026-12-31' },
  heroShot: 'postcard-134',
  catalogPreview: false,
  content: {
    ko: {
      tagline: '하루에 기분\u00a0하나, 물건\u00a0하나.\n일주일이면 그림엽서\u00a0한\u00a0장.',
      lede: '오늘 기분을 고르고, 오늘을 닮은 물건을 하나 올려요. 한 주가 끝나면 앱에 그림엽서 한 장이 도착해요. 그림을 못 그려도, 길게 쓰지 않아도 돼요. 아홉 가지 그림체 중 세 가지에서는 그날의 물건을 손가락으로 직접 만들 수도 있어요. 여럿이 모인 날에는 그림 한 폭을 함께 만들어 한 부씩 나눠 가져요.',
      metaDesc: '하루에 기분 하나와 물건 하나를 고르면 일주일이 그림엽서 한 장이 되는 그림일기. 여럿이 모인 날에는 그림 한 폭을 함께 만들어요. 광고·계정·인앱 결제 없이 무료. Android.',
      shotsTitle: '일주일이 엽서가 되기까지',
      featuresTitle: '이렇게 써요',
      ctaTitle: '오늘 한 칸부터 채워 보세요',
      ctaSub: 'Google Play에서 무료로 받을 수 있어요. 한국어·영어·일본어를 지원해요.',
      downloadNote: '무료예요. 광고도, 인앱 결제도, 계정도 없어요. 인터넷 없이 쓰고, 쓴 내용은 저희에게 전송되지 않아요. Android 앱이에요.',
      shots: [
        { file: 'postcard-134',  label: '한 주가 엽서 한 장으로', desc: '한 주가 끝나면 그동안 고른 그림이 엽서로 도착해요. 가장 남기고 싶은 날은 크게 놓을 수 있어요.' },
        { file: 'pick-130',      label: '기분과 물건 고르기',     desc: '기분은 다섯 가지, 물건은 그림체마다 서른 가지가 넘어요. 한 줄은 쓰고 싶을 때만 써요.' },
        { file: 'handmade-140',  label: '내키는 날엔 직접',       desc: '세 가지 그림체에서는 직접 만들 수 있어요. 접은 종이를 오려 펼치고, 꽃잎 하나로 문양을 만들고, 그릇에 그려 가마에 구워요.' },
        { file: 'worlds-134',    label: '아홉 가지 그림체',       desc: '퀼트, 자수, 청백 타일, 책가도까지. 주마다 골라요.' },
        { file: 'forms-130',     label: '그림체마다 다른 짜임',   desc: '타일은 벽으로, 책가도는 책장으로, 먹선 동물은 산길 행렬로. 고른 그림체에 따라 엽서가 통째로 달라져요.' },
        { file: 'letter-134',    label: '뒷면은 편지',            desc: '그 주에 쓴 한 줄들이 편지가 돼요. 다음 주의 나에게 보내도 되고, 이름과 한마디를 써서 다른 사람에게 보내도 돼요.' },
        { file: 'gathering-130', label: '모임 한 폭',             desc: '송별회나 생일에 모인 사람들을 한 그림에 담아요.' },
      ],
      features: [
        { icon: 'fa-calendar-day',       title: '하루에 한 칸',           desc: '기분과 물건을 고르면 그날 칸이 채워져요. 빠뜨린 날은 나중에 채워도 되고, 비워 둬도 엽서는 도착해요. 알림은 매일 받거나, 엽서가 도착할 때만 받을 수 있어요.' },
        { icon: 'fa-envelope-open-text', title: '보내거나 간직하거나',     desc: '엽서를 그림으로 보내거나 사진첩에 저장해요. 100×148mm 엽서 크기라 집에서 인쇄할 수도 있어요. 마음에 드는 엽서는 1년 뒤에 다시 받을 수 있어요.' },
        { icon: 'fa-users',              title: '모인 날에는 그림 한 폭',  desc: '송별회, 퇴임, 결혼, 생일에 써요. 그림체에 따라 8~12명까지 담을 수 있어요. 사람마다 그림 하나를 고르고 이름과 한 줄을 남기면, 번호가 매겨진 자기 몫을 한 부씩 받아요. 그날을 내 엽서의 한 칸으로 남길 수도 있어요.' },
        { icon: 'fa-lock',               title: '기록은 내 휴대폰에',      desc: '일기와 모임 그림은 휴대폰에 저장되고, 내가 보내거나 저장할 때만 앱 밖으로 나가요. 기기 백업을 켜 두었다면 백업에 담길 수 있어요. 휴대폰을 바꿀 때는 기록을 파일 하나로 저장해 새 휴대폰으로 옮겨요. 기본으로 들어 있는 그림은 미리 준비해 둔 것이고, 기기에서 AI로 새로 그리지 않아요.' },
      ],
    },
    ja: {
      tagline: '一日に気分ひとつ、物ひとつ。\n一週間で絵はがき一枚。',
      lede: '今日の気分を選んで、今日に似合う物をひとつ置きます。週が終わると、アプリに絵はがきが一枚届きます。絵が描けなくても、長い文章を書かなくても大丈夫。九つの画風のうち三つでは、その日の物を指で作って載せることもできます。みんなで集まった日は、一枚の絵にまとめて、ひとりに一枚ずつ渡せます。',
      metaDesc: '一日に気分と物をひとつずつ選ぶと、一週間が一枚の絵はがきになる絵日記。みんなで集まった日も、一枚の絵に。広告・アカウント・アプリ内課金なしで無料。Android用。',
      shotsTitle: '絵はがきになるまで',
      featuresTitle: '使い方',
      ctaTitle: '今日のひと枠から',
      ctaSub: 'Google Playから無料で入手できます。日本語・英語・韓国語に対応しています。',
      downloadNote: '無料です。広告も、アプリ内課金も、アカウントもありません。オフラインで使えて、書いた内容が当社に送信されることはありません。Android用のアプリです。',
      shots: [
        { file: 'postcard-134',  label: '一週間が一枚の絵はがきに', desc: '週が終わると、選んだ物が一枚にそろって届きます。いちばん残したい日は、大きく載せられます。' },
        { file: 'pick-130',      label: '気分と物を選ぶ',           desc: '気分は五つ、物は画風ごとに三十種類以上。ひと言は書きたいときだけ。' },
        { file: 'handmade-140',  label: '作りたい日は自分の手で',   desc: '三つの画風では、自分で作れます。折った紙を切ってひらいたり、花びらひとつで紋を作ったり、器に描いて窯で焼いたり。' },
        { file: 'worlds-134',    label: '九つの画風',               desc: 'キルト、刺繍、青い絵タイル、韓国の書棚の絵（冊架図）など。週ごとに選べます。' },
        { file: 'forms-130',     label: '画風ごとに違う組み立て',   desc: 'タイルは壁に、冊架図は本棚に、墨絵の動物は山道の行列に。選んだ画風で、はがき全体の姿が変わります。' },
        { file: 'letter-134',    label: '裏面は手紙',               desc: 'その週に書いたひと言が手紙になります。来週の自分に宛てても、名前とひとことを書いて誰かに送っても。' },
        { file: 'gathering-130', label: '集いの一幅',               desc: '送別会や誕生日に集まった人たちを、一枚の絵に収めます。' },
      ],
      features: [
        { icon: 'fa-calendar-day',       title: '一日にひと枠',               desc: '気分と物を選ぶと、その日の枠が埋まります。書けなかった日はあとで埋めても、空けたままでも大丈夫。それでも絵はがきは届きます。お知らせは毎日でも、絵はがきが届いたときだけでも。' },
        { icon: 'fa-envelope-open-text', title: '送っても、取っておいても',   desc: '絵はがきは画像として送ったり、写真に保存したりできます。100×148mmのはがきサイズなので、家で印刷することも。気に入った一枚は、一年後にもう一度受け取れます。' },
        { icon: 'fa-users',              title: '集まった日は、一枚の絵に', desc: '送別会、退職、結婚、誕生日に。画風により8〜12人まで。それぞれが絵を選んで名前とひと言を入れると、番号入りの絵がひとりに一枚ずつ渡ります。その日を自分の絵はがきのひと枠に残すこともできます。' },
        { icon: 'fa-lock',               title: '記録は自分の端末に',         desc: '日記も集まりの絵も端末に保存され、自分で送ったり保存したりしたときだけアプリの外に出ます。端末のバックアップを使っている場合は、そこに含まれることがあります。機種変更のときは、記録をファイル一つに保存して新しい端末に移せます。はじめから入っている絵はあらかじめ用意したもので、端末上でAIが絵を描くことはありません。' },
      ],
    },
    en: {
      tagline: 'One mood, one thing a day.\nEvery week, a\u00a0postcard.',
      lede: 'Pick how today felt, then one thing that stands for it. When the week ends, a picture postcard arrives in the app. No drawing or long entries required. In three of the nine styles, you can also make the day’s piece yourself. On a day you spend together, make one picture for the group and give each person a copy.',
      metaDesc: 'A picture diary for Android: pick one mood and one thing a day, and your week becomes a picture postcard. Make one picture for a gathering, too. Free, no ads, no account.',
      shotsTitle: 'How a week becomes a postcard',
      featuresTitle: 'How it works',
      ctaTitle: 'Start with today',
      ctaSub: 'Free on Google Play, in English, Korean and Japanese.',
      downloadNote: 'Free, with no ads, no in-app purchases and no account. It works offline, and what you write is never sent to us. For Android.',
      shots: [
        { file: 'postcard-134',  label: 'Your week on one card',     desc: 'When the week ends, the things you picked arrive as a postcard. Show the day you most want to keep large.' },
        { file: 'pick-130',      label: 'Pick a mood and a thing',   desc: 'Five moods, and more than thirty things in every style. Add a line only when you feel like it.' },
        { file: 'handmade-140',  label: 'Make one yourself',         desc: 'Three of the styles let you make the piece: snip folded paper and open it, draw one petal for a whole crest, or paint a pot and fire it.' },
        { file: 'worlds-134',    label: 'Nine styles',               desc: 'Quilt, embroidery, blue tiles, a painted Korean bookshelf and more. Choose one each week.' },
        { file: 'forms-130',     label: 'Each built its own way',    desc: 'A tiled wall, a bookcase, a procession of animals through the hills. The style you choose changes the whole card.' },
        { file: 'letter-134',    label: 'A letter on the back',      desc: 'The lines you wrote become a letter. Address it to next week’s you, or write a name and a line and send it to someone.' },
        { file: 'gathering-130', label: 'One picture for a group',   desc: 'For a farewell or a birthday, with a place in the picture for each person.' },
      ],
      features: [
        { icon: 'fa-calendar-day',       title: 'One square a day',          desc: 'Pick a mood and a thing, and the day is filled in. Missed one? Add it later or leave it empty; the postcard still comes. Get a reminder every day, or only when a postcard arrives.' },
        { icon: 'fa-envelope-open-text', title: 'Send it or keep it',        desc: 'Send a postcard as a picture or save it to your photos. It is postcard size (100 × 148 mm), so you can print it at home. Like one? Have it come back to you a year later.' },
        { icon: 'fa-users',              title: 'One picture for a gathering', desc: 'For a farewell, a retirement, a wedding or a birthday. The limit is 8 to 12 people, depending on the style. Each person picks a symbol, adds a name and a line, and gets a numbered copy. You can keep that day as a square in your own week, too.' },
        { icon: 'fa-lock',               title: 'Kept on your phone',        desc: 'Your diary and group pictures are saved on your phone and leave the app only when you send or save them. Your own device backup may include them. Changing phones? Save your records to one file and bring it to the new one. The built-in art was prepared in advance; nothing is drawn by AI on your phone.' },
      ],
    },
  },
};

const haru: AppMeta = {
  slug: 'haru',
  schemaCategory: 'GameApplication',
  name: 'Haru Seasons: Cozy Life Sim',
  nameByLang: { ko: '하루의 계절: 육성 시뮬레이션', ja: 'ハルの季節：ほのぼの育成ゲーム' },
  storeNames: {
    ios: { ko: '하루의 계절: 육성 시뮬레이션', ja: 'ハルの季節：ほのぼの育成ゲーム', en: 'Haru Seasons: Cozy Life Sim' },
    android: { ko: '하루의 계절: 육성 시뮬레이션', ja: 'ハルの季節：ほのぼの育成ゲーム', en: 'Haru Seasons: Cozy Life Sim' },
  },
  status: 'live',
  category: { ko: '게임 · 육성', ja: 'ゲーム · 育成', en: 'Games · Life simulation' },
  stores: { ios: haru100Evidence.markets.KR.storeUrl, android: 'https://play.google.com/store/apps/details?id=com.pifl.pipi.haru' },
  iosStorefront: 'KR',
  release: {
    // iOS 1.7.0: docs/release/haru-store-20261231.json. Android 1.7.0: public/archive-company-audit-20261230.json.
    ios: { version: '1.7.0', updated: '2026-12-31', checkedAt: '2026-12-31' },
    android: { version: '1.7.0', updated: '2026-12-30', checkedAt: '2026-12-30' },
    since: haru100Evidence.markets.KR.dateKST, checkedAt: haru100Evidence.checkedAt,
  },
  catalogPreview: false,
  content: {
    ko: {"tagline": "바닷가 마을의 계절을 함께 보내요", "lede": "수업·일하기·쉬기 중 세 칸을 골라 하루를 키워요. App Store와 Google Play에서 첫 이야기를 엔딩까지 무료로 즐길 수 있어요.", "shotsTitle": "하루의 계절", "featuresTitle": "하루의 계절", "ctaTitle": "하루의 계절 받기", "ctaSub": "수업·일하기·쉬기 중 세 칸을 골라 하루를 키워요. App Store와 Google Play에서 첫 이야기를 엔딩까지 무료로 즐길 수 있어요.", "shots": [], "features": []},
    ja: {"tagline": "海辺の町で、ハルと季節を重ねる", "lede": "授業、仕事、休息から予定を3つ選ぶ育成ゲーム。日本語・英語・韓国語・中国語（繁体字）に対応。最初の物語をエンディングまで無料で遊べます。", "shotsTitle": "하루의 계절", "featuresTitle": "하루의 계절", "ctaTitle": "ハルの季節を入手", "ctaSub": "授業、仕事、休息から予定を3つ選ぶ育成ゲーム。日本語・英語・韓国語・中国語（繁体字）に対応。最初の物語をエンディングまで無料で遊べます。", "shots": [], "features": []},
    en: {"tagline": "Grow up a season at a time", "lede": "Choose three activities each season and see what Haru grows up to become. In English, Japanese, Korean and Traditional Chinese. The first story is free through its ending.", "shotsTitle": "하루의 계절", "featuresTitle": "하루의 계절", "ctaTitle": "Get Haru Seasons", "ctaSub": "Choose three activities each season and see what Haru grows up to become. In English, Japanese, Korean and Traditional Chinese. The first story is free through its ending.", "shots": [], "features": []},
  },
};

const habit: AppMeta = {
  slug: 'pipi-habit',
  "name": "Habit Tracker: Goals & Routine",
  "nameByLang": {
    "ko": "습관 트래커: 매일 루틴 체크",
    "ja": "習慣トラッカー：毎日の目標・記録"
  },
  "status": "live",
  "category": {
    "ko": "생산성 · 습관",
    "ja": "生産性・習慣",
    "en": "Productivity · Habits"
  },
  "schemaCategory": "LifestyleApplication",
  "stores": {
    "android": "https://play.google.com/store/apps/details?id=com.pifl.pipi.habit"
  },
  "release": {
    "android": {
      "version": "1.0.0",
      "updated": "2026-12-28",
      "checkedAt": "2026-12-30"
    },
    "since": "2026-12-28",
    "checkedAt": "2026-12-30"
  },
  "catalogPreview": false,
  "content": {
    "ko": {
      "tagline": "오늘도 습관 하나씩",
      "lede": "매일의 습관을 한 번에 체크하고 연속 기록을 이어 가요. 달력의 히트맵과 통계로 진행 상황을 돌아볼 수 있어요.",
      "shotsTitle": "습관 트래커: 매일 루틴 체크",
      "featuresTitle": "오늘도 습관 하나씩",
      "ctaTitle": "공식 스토어에서 받기",
      "ctaSub": "매일의 습관을 한 번에 체크하고 연속 기록을 이어 가요. 달력의 히트맵과 통계로 진행 상황을 돌아볼 수 있어요.",
      "shots": [],
      "features": []
    },
    "ja": {
      "tagline": "今日も一つずつ習慣を",
      "lede": "毎日の習慣をワンタップでチェック。連続記録を伸ばし、カレンダーのヒートマップと統計で進捗を振り返れます。",
      "shotsTitle": "習慣トラッカー：毎日の目標・記録",
      "featuresTitle": "今日も一つずつ習慣を",
      "ctaTitle": "公式ストアで入手",
      "ctaSub": "毎日の習慣をワンタップでチェック。連続記録を伸ばし、カレンダーのヒートマップと統計で進捗を振り返れます。",
      "shots": [],
      "features": []
    },
    "en": {
      "tagline": "One habit at a time",
      "lede": "Check off your daily habits, keep your streaks going and review your progress with calendar heatmaps and statistics.",
      "shotsTitle": "Habit Tracker: Goals & Routine",
      "featuresTitle": "One habit at a time",
      "ctaTitle": "Get the app",
      "ctaSub": "Check off your daily habits, keep your streaks going and review your progress with calendar heatmaps and statistics.",
      "shots": [],
      "features": []
    }
  }
};

const starbreak: AppMeta = {
  slug: 'starbreak',
  storeNames: {ios:{ko:'별빛 방파제',ja:'Starlight Breakwater',en:'Starlight Breakwater'}, android:{ko:'별빛 방파제: 타워 디펜스',ja:'Starlight Breakwater',en:'Starlight Breakwater'}},
  "name": "Starlight Breakwater",
  "nameByLang": {
    "ko": "별빛 방파제",
    "ja": "Starlight Breakwater"
  },
  "status": "live",
  "category": {
    "ko": "게임 · 디펜스",
    "ja": "ゲーム・防衛",
    "en": "Games · Defense"
  },
  "schemaCategory": "GameApplication",
  "stores": {
    "android": "https://play.google.com/store/apps/details?id=com.pifl.pipi.gullshoal",
    "ios": "https://apps.apple.com/app/id6850908113"
  },
  "release": {
    "android": {
      "version": "2.0.1",
      "updated": "2026-12-31",
      "checkedAt": "2026-12-31"
    },
    "ios": {
      "version": "2.0.0",
      "updated": "2026-12-31",
      "checkedAt": "2026-12-31"
    },
    "since": "2026-12-26",
    "checkedAt": "2026-12-30"
  },
  "catalogPreview": false,
  "content": {
    "ko": {
      "tagline": "등대의 빛으로 밤바다를 지켜요",
      "lede": "손가락으로 등대 빛줄기를 겨누고 포탑을 배치해 바다를 지켜요. 여덟 해역과 무한 모드를 광고·결제 없이 오프라인에서 즐길 수 있어요.",
      "shotsTitle": "별빛 방파제: 타워 디펜스",
      "featuresTitle": "등대의 빛으로 밤바다를 지켜요",
      "ctaTitle": "공식 스토어에서 받기",
      "ctaSub": "손가락으로 등대 빛줄기를 겨누고 포탑을 배치해 바다를 지켜요. 여덟 해역과 무한 모드를 광고·결제 없이 오프라인에서 즐길 수 있어요.",
      "shots": [],
      "features": []
    },
    "ja": {
      "tagline": "灯台の光で夜の海を守る",
      "lede": "灯台の光を指で動かし、砲塔を配置して海を守ります。8つの海域とエンドレスモードを、広告や購入なしでオフラインで楽しめます。ゲームの対応言語は英語・韓国語です。",
      "shotsTitle": "Starlight Breakwater",
      "featuresTitle": "灯台の光で夜の海を守る",
      "ctaTitle": "公式ストアで入手",
      "ctaSub": "灯台の光を指で動かし、砲塔を配置して海を守ります。8つの海域とエンドレスモードを、広告や購入なしでオフラインで楽しめます。ゲームの対応言語は英語・韓国語です。",
      "shots": [],
      "features": []
    },
    "en": {
      "tagline": "Keep the lighthouse shining",
      "lede": "Aim the lighthouse beam with your finger and build towers to defend eight seas. Play campaign and endless mode offline, with no ads or in-app purchases.",
      "shotsTitle": "Starlight Breakwater",
      "featuresTitle": "Keep the lighthouse shining",
      "ctaTitle": "Get the app",
      "ctaSub": "Aim the lighthouse beam with your finger and build towers to defend eight seas. Play campaign and endless mode offline, with no ads or in-app purchases.",
      "shots": [],
      "features": []
    }
  }
};

const snapdrill: AppMeta = {
  slug: 'snapdrill',
  "name": "Snapdrill: Photo Quiz Notebook",
  "nameByLang": {
    "ko": "스냅드릴: 찍어서 푸는 오답노트",
    "ja": "スナップドリル：写真で問題集"
  },
  "status": "live",
  "category": {
    "ko": "교육 · 학습",
    "ja": "教育・学習",
    "en": "Education · Study"
  },
  "schemaCategory": "EducationalApplication",
  "stores": {
    "android": "https://play.google.com/store/apps/details?id=com.pifl.pipi.drill"
  },
  "release": {
    "android": {
      "version": "1.0.0",
      "updated": "2026-12-31",
      "checkedAt": "2026-12-31"
    },
    "since": "2026-12-31",
    "checkedAt": "2026-12-31"
  },
  "catalogPreview": false,
  "content": {
    "ko": {
      "tagline": "사진으로 모으는 나만의 오답노트",
      "lede": "사진으로 오답을 모으고 시험일까지 계획해요. 문제별 저장, 1·3·7·14·30일 간격 복습, 시험일과 복습 알림, 내 문제로 만드는 시간제한 모의고사를 제공해요.",
      "shotsTitle": "스냅드릴: 찍어서 푸는 오답노트",
      "featuresTitle": "사진으로 모으는 나만의 오답노트",
      "ctaTitle": "공식 스토어에서 받기",
      "ctaSub": "사진으로 오답을 모으고 시험일까지 계획해요. 문제별 저장, 1·3·7·14·30일 간격 복습, 시험일과 복습 알림, 내 문제로 만드는 시간제한 모의고사를 제공해요.",
      "shots": [],
      "features": []
    },
    "ja": {
      "tagline": "写真でつくる自分だけの復習ノート",
      "lede": "写真から問題を切り出して、試験日まで計画的に復習。1・3・7・14・30日の間隔復習や復習のお知らせ、自分の問題で制限時間つき模試ができます。",
      "shotsTitle": "スナップドリル：写真で問題集",
      "featuresTitle": "写真でつくる自分だけの復習ノート",
      "ctaTitle": "公式ストアで入手",
      "ctaSub": "写真から問題を切り出して、試験日まで計画的に復習。1・3・7・14・30日の間隔復習や復習のお知らせ、自分の問題で制限時間つき模試ができます。",
      "shots": [],
      "features": []
    },
    "en": {
      "tagline": "Your own photo question notebook",
      "lede": "Turn photos into a question notebook, plan review through your exam date, and practice at 1-, 3-, 7-, 14- and 30-day intervals, with optional reminders and timed mock exams.",
      "shotsTitle": "Snapdrill: Photo Quiz Notebook",
      "featuresTitle": "Your own photo question notebook",
      "ctaTitle": "Get the app",
      "ctaSub": "Turn photos into a question notebook, plan review through your exam date, and practice at 1-, 3-, 7-, 14- and 30-day intervals, with optional reminders and timed mock exams.",
      "shots": [],
      "features": []
    }
  }
};

export const apps: Record<string, AppMeta> = { 'pipi-focus': focus, 'pipi-draw': draw, 'pipi-word-voyage': wordVoyage, 'pipi-hello': hello, 'pipi-words': words, 'pipi-dday': dday, 'pipi-log': log, 'dialogos': dialogos, 'pipi-bridge': bridge, 'pipi-legion': legion, 'pipi-tide': tide, 'pipi-sudoku': sudoku, 'kkachi': kkachi, 'pipi-sky': sky, 'pipi-spend': spend, 'pipi-dream': dream, 'pipi-bp': bp, 'haru': haru, 'gathering-scroll': gathering, 'pipi-habit': habit, starbreak, snapdrill };
// 출시 앱을 먼저, 출시 예정 앱을 뒤에 둔다. Bridge는 공개 앱이다.
export const appList: AppMeta[] = [bridge, focus, draw, wordVoyage, hello, words, dday, log, dialogos, tide, sudoku, kkachi, spend, bp, sky, dream, haru, legion, gathering, habit, starbreak, snapdrill];
/** 출시 완료 앱 수 — 카피·구조화 데이터가 수동 숫자를 들고 있지 않게 파생시킨다. */
export const liveAppCount: number = appList.filter((a) => a.status === 'live').length;
/** 출시 완료 앱만 — 함대 정비 기록·구조화 데이터가 공유한다. */
export const liveApps: AppMeta[] = appList.filter((a) => a.status === 'live');

/** Home only promotes store-listed apps with at least one verified public version. */
export const homeReleaseApps = liveApps.filter(app =>
  Boolean((app.stores.ios && app.release?.ios?.version) || (app.stores.android && app.release?.android?.version)),
);

/** Renders a market label only from a recorded storefront, not the page locale. */
export function releaseRows(app: AppMeta, platform: 'ios' | 'android'): (StoreRelease & { market?: string })[] {
  const r = app.release;
  if (!r) return [];
  if (platform === 'ios' && r.iosMarkets) {
    const groups = new Map<string, StoreRelease & { market: string }>();
    for (const [market, value] of Object.entries(r.iosMarkets)) {
      const key = `${value.version}:${value.updated}`;
      const previous = groups.get(key);
      if (previous) previous.market += `/${market}`;
      else groups.set(key, { ...value, market });
    }
    return [...groups.values()];
  }
  const data = r[platform];
  return data ? [data] : [];
}

/** 앱의 최신 스토어 업데이트일(양 스토어 중 늦은 쪽). 릴리스 정보 없으면 빈 문자열. */
export function latestUpdate(app: AppMeta): string {
  const d = [...releaseRows(app, 'ios'), ...releaseRows(app, 'android')].map(r=>r.updated);
  return d.length ? d.sort().slice(-1)[0] : '';
}

/** 양 플랫폼의 공개 버전이 모두 확인되고 같을 때만 공통 버전으로 표시한다. */
export function displayVersion(app: AppMeta): string {
  const r = app.release;
  if (!r?.ios || !r.android) return '';
  const ios = releaseRows(app, 'ios');
  return ios.every(row => row.version === r.android?.version) ? r.android.version : '';
}

/** 화면용 버전 — 서로 다르면 플랫폼 이름과 함께 둘 다 표시한다. */
export function releaseVersionLabel(app: AppMeta): string {
  const r = app.release;
  if (!r) return '';
  const common = displayVersion(app);
  if (common) return `v${common}`;
  return [...releaseRows(app, 'ios').map(r => `iOS${r.market ? ` ${r.market}` : ''} v${r.version}`),
    ...releaseRows(app, 'android').map(r => `Android v${r.version}`)].join(' · ');
}

/** 개명 전환기에는 버튼의 접근성 이름도 실제 목적지 표시명을 따른다. */
export function storeAppName(app: AppMeta, platform: 'ios' | 'android', lang: Lang): string {
  return app.storeNames?.[platform][lang] ?? appName(app, lang);
}

export const previousNameLabels: Record<Lang, string> = { ko: '기존', ja: '旧名', en: 'Previously' };

/** 화면·구조화 데이터가 함께 쓰는 언어별 이전 이름. */
export const previousNameOf = (app: AppMeta, lang: Lang): string | undefined => app.previousNameByLang?.[lang] ?? app.previousName;

/** 공통 스냅샷과 플랫폼 재관측일을 함께 보존한다. 한 플랫폼 확인으로 다른 플랫폼을 오늘 확인했다고 하지 않는다. */
export function releaseObservationDates(app: AppMeta): string[] {
  return [...new Set([app.release?.checkedAt, ...releaseRows(app, 'ios').map(r=>r.checkedAt), app.release?.android?.checkedAt].filter(Boolean) as string[])].sort();
}

/** 함대 최신 업데이트일 / 첫 출항일 — 수동 숫자·날짜 하드코딩을 없애기 위한 파생값. */
export const fleetLastUpdated: string = liveApps.map(latestUpdate).filter(Boolean).sort().slice(-1)[0] ?? '';
export const fleetSince: string = liveApps.map((a) => a.release?.since).filter(Boolean).sort()[0] ?? '';

/** 날짜 표기 — ko/ja 는 2026.08.20, en 은 Aug 20, 2026. 상대시간("3일 전")은 정적 빌드에서 낡으므로 쓰지 않는다. */
const EN_MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
export function formatDate(iso: string, lang: Lang): string {
  if (!iso) return '';
  const [y, m, d] = iso.split('-');
  if (lang === 'en') return `${EN_MONTHS[Number(m) - 1]} ${Number(d)}, ${y}`;
  return `${y}.${m}.${d}`;
}

/** 카드·랜딩이 함께 쓰는 릴리스 라벨: "v1.0.11 · 2026.08.20 업데이트" */
export const updatedLabels: Record<Lang, { updated: string; since: string; fleetUpdated: string }> = {
  ko: { updated: '업데이트', since: '첫 출항', fleetUpdated: '마지막 정비' },
  ja: { updated: '更新', since: '初就航', fleetUpdated: '最終整備' },
  en: { updated: 'updated', since: 'first launch', fleetUpdated: 'last maintained' },
};
