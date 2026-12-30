import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';

// pipi-legion 슬러그는 2026-11-19부터 「물레 군단 / Spinfantry」(번들 com.pifl.pipi.legion)를 가리킨다.
// 폐기된 해전 게임 '피피 군단전기 / PiPi Legion Chronicle'의 흔적이 남으면 스토어가 링크하는 방침이
// 다른 앱을 설명하게 된다(Apple 5.1.1(i), 게임 저장소 정책 검토 B1).
// 빌드 결과(dist/)를 검사한다. npm run build 뒤에 실행하며, dist/ 가 없으면 건너뛴다.
const SITE = 'https://pifl-labs.com';
const LOCALES = ['ko', 'en', 'ja'];
const POLICY_PAGES = ['privacy', 'support'];
const file = (prefix, page) => new URL(`../dist/${prefix ? `${prefix}/` : ''}apps/pipi-legion/${page ? `${page}/` : ''}index.html`, import.meta.url);
const skip = !existsSync(file('ko', 'privacy')) && 'dist/ 가 없습니다 — npm run build 뒤에 실행하세요';
const read = (prefix, page) => readFileSync(file(prefix, page), 'utf8');
const url = (locale, page) => `${SITE}/${locale}/apps/pipi-legion/${page}/`;
const canonical = html => html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
const alternates = html => Object.fromEntries(
  [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map(m => [m[1], m[2]]),
);
const main = html => html.match(/<main[\s\S]*?<\/main>/)?.[0] ?? '';
const head = html => [html.match(/<title>([^<]*)<\/title>/)?.[1], html.match(/<meta name="description" content="([^"]*)"/)?.[1]].join('\n');
const text = html => html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ');

// 각 페이지: [prefix, page] — page '' 는 랜딩.
const ALL = [
  ...LOCALES.flatMap(l => ['', ...POLICY_PAGES].map(p => [l, p])),
  ...POLICY_PAGES.map(p => ['', p]),
];
const nameFor = prefix => (prefix === 'ko' ? '물레 군단' : 'Spinfantry');

// 게임 저장소 test/l10n/arb_support.dart 의 금칙어·가챠 인접어(부분 문자열, 대소문자 무시) + 일본어 대응어.
const BANNED = [
  '베팅', '배팅', '배당', '배율', '잭팟', '대박', '카지노', '도박', '슬롯', '릴', '칩', '코인', '뽑기', '777', '올인', '더블업',
  'bet', 'wager', 'payout', 'jackpot', 'casino', 'gambling', 'slot', 'reel', 'nudge', 'coin',
  '뽑아', '뽑는', '뽑았', '뽑으', '가챠', 'gacha', 'pull',
  'ガチャ', 'スロット', 'カジノ', 'ジャックポット', 'コイン', 'ギャンブル', '賭', 'リール', 'ベット',
];
// tool/check_store_site.py 의 RETIRED + 해전 게임 어휘.
const RETIRED_ANYWHERE = /군단전기|Legion Chronicle|ピピ軍団戦記|함대 전투|fleet battle/i;
const RETIRED_IN_BODY = /함대|기함|해상|나포|fleet|naval|flagship|broadside|艦隊|海戦|旗艦/i;
// 게임 저장소 store_metadata_test.dart: 스토어 문구는 어린이를 겨냥하지 않는다(방침의 법정 고지 절은 예외).
const CHILD_TARGETING = /어린이|키즈|초등|유아|\bkids?\b|\bchild(ren)?\b|\btoddlers?\b|\bpreschool|子ども|子供|キッズ/i;

for (const [prefix, page] of ALL) {
  const label = `${prefix || '(unprefixed)'} ${page || 'landing'}`;

  test(`${label}: names this game and carries no trace of the retired naval game`, { skip }, () => {
    const html = read(prefix, page);
    assert.ok(html.includes(nameFor(prefix)), `does not name ${nameFor(prefix)}`);
    assert.doesNotMatch(html, RETIRED_ANYWHERE);
    assert.doesNotMatch(text(main(html)), RETIRED_IN_BODY);
  });

  test(`${label}: no banned or gacha-adjacent word in the title, description or body`, { skip }, () => {
    const html = read(prefix, page);
    const visible = `${head(html)}\n${text(main(html))}`.toLowerCase();
    assert.deepEqual(BANNED.filter(w => visible.includes(w.toLowerCase())), []);
  });

  test(`${label}: emails stay obfuscated and the support address is present`, { skip }, () => {
    const html = read(prefix, page);
    assert.doesNotMatch(html, /mailto:/i);
    assert.match(main(html), /data-email-user="support" data-email-domain="pifl-labs\.com"/);
  });

  test(`${label}: CEO-only values are visibly marked, never silent`, { skip }, () => {
    const body = main(read(prefix, page));
    const marks = [...body.matchAll(/<mark class="ceo-fill"[^>]*>([^<]*)<\/mark>/g)].map(m => m[1]);
    const placeholders = [...text(body).matchAll(/\((대표 확인|CEO to confirm)[^)]*\)/g)].map(m => m[0]);
    assert.deepEqual(placeholders, marks, 'every placeholder sits in <mark class="ceo-fill">');
  });
}

for (const [prefix, page] of ALL.filter(([, p]) => p !== 'privacy')) {
  test(`${prefix || '(unprefixed)'} ${page || 'landing'}: copy does not target children`, { skip }, () => {
    assert.doesNotMatch(text(main(read(prefix, page))), CHILD_TARGETING);
  });
}

for (const page of POLICY_PAGES) {
  for (const locale of LOCALES) {
    test(`${locale} ${page}: own canonical, ko/en/ja hreflang and x-default /ko/`, { skip }, () => {
      const html = read(locale, page);
      assert.match(html, new RegExp(`<html lang="${locale}"`));
      assert.equal(canonical(html), url(locale, page));
      assert.deepEqual(alternates(html), { en: url('en', page), ko: url('ko', page), ja: url('ja', page), 'x-default': url('ko', page) });
    });
  }
  test(`unprefixed ${page} renders English with the /en/ canonical`, { skip }, () => {
    const html = read('', page);
    assert.match(html, /<html lang="en"/);
    assert.equal(canonical(html), url('en', page));
  });
}

test('each store-linked policy URL serves its own language body', { skip }, () => {
  assert.match(read('ko', 'privacy'), /<h1[^>]*>[\s\S]*?물레 군단 개인정보처리방침[\s\S]*?<\/h1>/);
  assert.doesNotMatch(main(read('ko', 'privacy')), /Spinfantry Privacy Policy|The short version/);
  assert.match(read('en', 'privacy'), /<h1[^>]*>[\s\S]*?Spinfantry Privacy Policy[\s\S]*?<\/h1>/);
  assert.doesNotMatch(main(read('en', 'privacy')), /개인정보처리방침|한눈에 보기/);
  // 게임은 일본어도 지원한다(1.0.8부터). 방침은 일본어 요약 + 영어 정문.
  const ja = main(read('ja', 'privacy'));
  assert.match(ja, /日本語・韓国語・英語で遊べます/);
  assert.match(ja, /<article[^>]*lang="en"[\s\S]*Spinfantry Privacy Policy/);
});

// 2026-12-07 대표 결정: 출시판(1.0)은 정식판 1회 구매와 선택형 순위표를 켜고 광고는 없다(게임 저장소 build10-spec §3·§5).
test('the release policy states the Full Version purchase plainly and the stores handle payment', { skip }, () => {
  const ko = text(main(read('ko', 'privacy')));
  const en = text(main(read('en', 'privacy')));
  assert.match(ko, /4\. 인앱 구매/);
  assert.doesNotMatch(ko, /제공하는 경우/);
  assert.match(ko, /결제는 Apple\(App Store\) 또는 Google\(Google Play\)이 직접 처리/);
  assert.match(en, /4\. In-app purchase/);
  assert.doesNotMatch(en, /where offered/);
  assert.match(text(main(read('ko', ''))), /정식판\(1회 구매\)은 선택/);
  assert.match(text(main(read('en', ''))), /Full Version is optional/);
  for (const prefix of LOCALES) assert.doesNotMatch(text(main(read(prefix, ''))), /인앱 구매 없음|No in-app purchases|課金なし/);
});

test('leaderboards are disclosed as opt-in, platform-run, and never routed through us', { skip }, () => {
  const ko = text(main(read('ko', 'privacy'))).replace(/\s+/g, ' ');
  const en = text(main(read('en', 'privacy'))).replace(/\s+/g, ' ');
  assert.match(ko, /순위표마다 점수를 게시할지\s+이용자가 따로 고르며/);
  assert.match(ko, /Game Center/);
  assert.match(ko, /Google Play 게임즈 서비스/);
  assert.match(ko, /회사 서버를 거치지 않습니다/);
  assert.match(en, /You choose separately for each one/);
  assert.match(en, /does not pass through our servers/);
  // 순위표가 생겼으니 '인터넷에 연결하지 않음'·'데이터 수집 없음'을 단정하면 안 된다(Play 데이터 보안과 어긋남).
  for (const prefix of LOCALES) {
    for (const page of ['', 'privacy']) {
      const body = `${head(read(prefix, page))}\n${text(main(read(prefix, page)))}`;
      assert.doesNotMatch(body, /인터넷에 연결하지 않아요|does not connect to the internet|インターネットに接続しません|데이터 수집(이)? 없|no data collection|データ収集な/i, `${prefix} ${page || 'landing'}`);
    }
  }
});

test('email support discloses Google Workspace as processor and overseas transfer', { skip }, () => {
  assert.match(text(main(read('ko', 'privacy'))), /Google LLC \(Google Workspace\)[\s\S]*이전 국가: 미국/);
  assert.match(text(main(read('en', 'privacy'))), /Google LLC \(Google Workspace\)[\s\S]*Country: United States/);
  // 법 제28조의8 고지 항목: 이전받는 자의 연락처와 거부 방법(하루의 계절·스도쿠와 같은 항목).
  assert.match(text(main(read('ko', 'privacy'))), /1600 Amphitheatre Parkway[\s\S]*이전 거부 방법과 효과/);
  assert.match(text(main(read('en', 'privacy'))), /1600 Amphitheatre Parkway[\s\S]*How to refuse a transfer/);
});

// 빌드 10: 앱은 시작 때 로그인을 부르지 않지만 Play Games 가 자동 인증할 수 있다(게임 저장소 feat/b10-platform 093f6b1).
test('internet use names Android Play Games auto sign-in, and "no collection" is scoped to the app', { skip }, () => {
  const ko = text(main(read('ko', 'privacy'))).replace(/\s+/g, ' ');
  const en = text(main(read('en', 'privacy'))).replace(/\s+/g, ' ');
  assert.match(ko, /앱이 인터넷을 쓰는 때는 순위표 게시·조회와 Android의 Google Play 게임즈 자동 로그인/);
  assert.match(ko, /게시를 고르지 않아도[^.]*자동으로 로그인될 수 있습니다/);
  assert.match(en, /internet to post and view leaderboards and for Google Play Games' automatic sign-in on Android/);
  assert.doesNotMatch(ko, /인터넷을 쓰는 때는[^.]*뿐입니다/);
  assert.doesNotMatch(en, /uses the internet only/);
  assert.match(ko, /회사는 앱을 통해 이름/);
  assert.match(en, /location through the app/);
});

test('the published policy has its effective date and no CEO placeholder left', { skip }, () => {
  for (const prefix of ['ko', 'en', 'ja', '']) {
    const html = read(prefix, 'privacy');
    assert.doesNotMatch(html, /<mark class="ceo-fill"/, `${prefix || '(unprefixed)'} privacy`);
    assert.doesNotMatch(text(html), /대표 확인|CEO to confirm/);
  }
  assert.match(text(read('ko', 'privacy')), /시행일: 2026년 12월 28일/);
  assert.match(text(read('en', 'privacy')), /Effective: December 28, 2026/);
});

// 앱 1.5.0 의 스토어 연령대 확인. 기준: 모노레포 docs/compliance/US-AGE-SIGNALS-SPEC.md §7-7. 요청만 하고 달라지는 기능이 없다.
test('the policy states the store age check, what stays on the device and that nothing changes', { skip }, () => {
  const phrases = {
    ko: ['앱 버전 1.5.0부터', '성인, 13~17세, 13세 미만, 확인되지 않음', '보호자 승인 대기 여부', '다음 확인 시각', '연령대 값 자체는 저장하지 않습니다', '결과가 어느 쪽이든 앱은 똑같이 작동합니다', '법을 지키는 데만 씁니다'],
    en: ['app version 1.5.0', 'adult, 13 to 17, under 13, or not confirmed', 'whether a guardian approval is pending', 'the time of the next check', 'is not itself saved', 'the app works the same whatever the result', 'used only to comply with the law'],
    ja: ['バージョン1.5.0から', '成人、13〜17歳、13歳未満、未確認', '保護者の承認待ちかどうか', '次に確認する時刻', '年齢層そのものは保存しません', 'ゲームは変わりません'],
  };
  for (const [prefix, langs] of [['ko', ['ko']], ['en', ['en']], ['', ['en']], ['ja', ['ja', 'en']]]) {
    const page = text(read(prefix, 'privacy'));
    for (const lang of langs) for (const phrase of phrases[lang]) assert.ok(page.includes(phrase), `${prefix || '(unprefixed)'}: ${phrase}`);
  }
});

test('the landing promotes the Android release only', { skip }, () => {
  for (const prefix of LOCALES) {
    const html = read(prefix, '');
    assert.doesNotMatch(html, /href="https:\/\/apps\.apple\.com\//);
    assert.match(html, /data-store-link="https:\/\/play\.google\.com\/store\/apps\/details\?id=com\.pifl\.pipi\.legion"/);
    assert.match(html, /"operatingSystem":"Android"/);
    assert.match(html, /"applicationCategory":"GameApplication"/);
  }
});

// 1.0.8 부터 게임에 일본어가 있다. 앱 소개와 지원 페이지는 세 언어를 말하고, 한국어·영어뿐이라는 옛 문장은 남지 않는다.
test('the landing and support pages name all three game languages', { skip }, () => {
  assert.match(text(main(read('ko', ''))), /한국어·영어·일본어를 지원/);
  assert.match(text(main(read('en', ''))), /In English, Korean and Japanese/);
  assert.match(text(main(read('ja', ''))), /日本語・英語・韓国語に対応/);
  assert.match(text(main(read('ja', 'support'))), /日本語・英語・韓国語で遊べます/);
  for (const page of ['', 'support']) {
    const html = read('ja', page);
    assert.doesNotMatch(`${head(html)}\n${text(main(html))}`, /韓国語と英語|韓国語・英語対応|日本語表示はありません/, page || 'landing');
  }
});

// 휴대폰 폭에서 일본어 제목이 「城門を / 守る」로 갈라지지 않게 한 덩어리로 둔다.
test('the Japanese title keeps 城門を守る in one piece', { skip }, () => {
  assert.match(read('ja', '').match(/<h1[\s\S]*?<\/h1>/)[0], /<span class="ja-reading-unit"[^>]*>城門を守る<\/span>/);
});

// iPhone 판은 아직 공개되지 않았다. 앱 소개는 날짜도 예고도 하지 않는다.
test('the landing says nothing about an iPhone version', { skip }, () => {
  for (const prefix of LOCALES) assert.doesNotMatch(`${head(read(prefix, ''))}\n${text(main(read(prefix, '')))}`, /iPhone|iPad|iOS|App Store|아이폰|アイフォン/i, prefix);
});

test('the landing shows the eight store screens in store order, in its own language, and shares the first one', { skip }, () => {
  const order = ['wheat', 'ending', 'pillar', 'battle', 'lead', 'strike', 'snow', 'map'];
  for (const prefix of LOCALES) {
    const html = read(prefix, '');
    const shots = [...html.matchAll(/<img class="app-shot-img" src="([^"]+)" alt="([^"]+)"/g)];
    assert.deepEqual(shots.map(m => m[1]), order.map(f => `/assets/apps/pipi-legion/${prefix}/${f}-160.webp`), prefix);
    // 1.5.0 그림(-150) 24장은 어느 페이지도 쓰지 않지만 아직 폴더에 남아 있다. 지운 뒤에는 이 거르기도 뺀다.
    const kept = readdirSync(new URL(`../public/assets/apps/pipi-legion/${prefix}/`, import.meta.url)).filter(f => !f.endsWith('-150.webp'));
    assert.deepEqual(kept.sort(), order.map(f => `${f}-160.webp`).sort(), `${prefix}: only the pictures the page shows, besides the unused ones of 1.5.0`);
    assert.doesNotMatch(html, /-150\.webp/, `${prefix}: no picture of 1.5.0 on the page`);
    for (const [, src, alt] of shots) {
      assert.ok(existsSync(new URL(`../public${src}`, import.meta.url)), src);
      assert.ok(alt.startsWith(`${nameFor(prefix)} — `) && alt.length > nameFor(prefix).length + 3, `${prefix} ${src}: described`);
    }
    assert.match(html, new RegExp(`<meta property="og:image" content="${SITE}/assets/apps/pipi-legion/${prefix}/wheat-160\\.webp"`));
  }
});

// 1.6.0: 나무 물레의 일반 판마다 앞장설 병사를 고른다. 1.5.0의 큰 버튼, 영웅 선물, 「다시!」 한 번, 1.4.0의 뛰어드는 대장과 함께 공격하는 뒷줄,
// 물레 네 가지, 정식판 3장부터의 눈 덮인 고개는 그대로다. 세 언어가 같은 사실을 말해야 한다.
test('the landing tells the 1.6.0 facts the same way in all three languages', { skip }, () => {
  const facts = {
    ko: [/세 번째 판쯤부터 나무 물레로 일반 판을 시작할 때마다 병사 세 명 중 한 명을 앞장세워요/, /금빛 깃발을 들고 바로 전장으로 뛰어나오고, 물레에 얼굴이 다섯 칸/, /하나는 처음부터 빛나서 첫 전투부터 기술을 쓸 수 있어요/, /할멈의 일지에 그 병사 이야기가 한 쪽/, /무료 병사 일곱 명을 한 번씩 앞장세워 모두 이기면 엔딩 그림도 달라져요/, /무엇을 얻는지 큰 버튼이 말해 줘요/, /내가 고른 영웅을 할멈이 선물하고/, /새 친구 민병을 고르면 영웅이 한 명 더 와요/, /마칠 때까지 다시 나와요/, /‘다시!’ 한 번이면 새 판이에요/, /줄지어 서서 한꺼번에 공격해요/, /우리 줄 한가운데로 뛰어들어 내리쳐요/, /이기면 다음 규칙과 병사를 미리/, /적은 웨이브마다 다르게 오고/, /쌍둥이·북·엉망 물레/, /정식판 3~8장/, /새 적 4종과 새 대장 설인·골렘/, /3~11장은 정식판/],
    en: [/From about your third run, pick one of three soldiers to lead each Campaign run on the Wooden Wheel/, /onto the field at once with a gold flag/, /five cells on the wheel and one glows from the start, so their skill can fire in the first fight/, /adds a page to Granny’s journal/, /each of the seven free soldiers in the lead, and the ending picture changes/, /the big button says what it brings/, /Granny gives you one of your choice/, /choosing the Militia, your new friend after your first loss, brings one more/, /come again until you finish them/, /one tap on Again! starts a new run/, /stand in ranks behind them and attack together/, /leap into your line and slam down/, /see the next rule and soldier/, /Every wave comes in its own way/, /Twin, Drum and Jumble Wheels/, /Chapters 3–8 of the Full Version/, /4 new foes and 2 new bosses/, /3–11 come with the Full Version/],
    ja: [/3回目のランあたりから、木の糸車で通常のランを始めるたびに、3人の兵士から先頭の1人を選びます/, /金色の旗を持ってすぐに戦場へ飛び出し、糸車にはその顔が5マスあります/, /1つは最初から光っているので、最初の戦いからスキルを使えます/, /ばあちゃんの日記にその兵士のページが増えます/, /無料の兵士7人をそれぞれ先頭にして勝つと、エンディングの絵も変わります/, /何が手に入るかを大きなボタンが教えてくれます/, /選んだ英雄をばあちゃんが贈ってくれます/, /新しい仲間の民兵を選ぶと、英雄がもう1人来ます/, /終えるまで何度でも出ます/, /「もう一度！」ですぐに新しいランが始まります/, /弓兵と魔法使いが列を組んでいっせいに攻撃します/, /前列のまん中に飛びこんで打ちおろします/, /次のルールと兵士が見られます/, /敵の攻め方はウェーブごとにちがい/, /ふたご・太鼓・ごちゃまぜの糸車/, /製品版の第3〜8章/, /新しい敵4種と新しいボスの雪男・ゴーレム/, /第3〜11章は製品版/],
  };
  for (const prefix of LOCALES) {
    // 일본어는 갈라지지 않게 묶은 말(ja-reading-unit) 앞뒤에 빈칸이 생기므로 빈칸 없이 견준다.
    const seen = text(main(read(prefix, '')));
    const body = prefix === 'ja' ? seen.replace(/\s+/g, '') : seen;
    for (const fact of facts[prefix]) assert.match(body, fact, prefix);
    assert.doesNotMatch(body, /6~8장|Chapters 6–8|第6〜8章/, `${prefix}: the yeti starts at Chapter 3`);
    assert.equal([...read(prefix, '').matchAll(/<article\b[^>]*class="app-feature\b/g)].length, 6, prefix);
  }
});

// 정식판은 힘을 팔지 않는다. 앞장 이야기는 무료 병사로만 하고, 정식판 병사가 앞장선다는 말은 어디에도 적지 않는다.
test('no page says that soldiers of the Full Version can lead', { skip }, () => {
  const lead = { ko: /앞장/, en: /\blead(s|er|ers|ing)?\b/i, ja: /先頭/ };
  const full = { ko: /정식판/, en: /Full Version/, ja: /製品版/ };
  for (const prefix of LOCALES) {
    const blocks = [...read(prefix, '').matchAll(/<div class="app-shot-desc"[^>]*>[\s\S]*?<\/div>|<article\b[^>]*class="app-feature\b[\s\S]*?<\/article>/g)].map(m => text(m[0]));
    const sentences = blocks.flatMap(b => b.split(/(?<=[.!?。])\s*/));
    assert.ok(sentences.some(s => lead[prefix].test(s)), prefix);
    assert.deepEqual(sentences.filter(s => lead[prefix].test(s) && full[prefix].test(s)), [], prefix);
  }
  for (const prefix of ['ko', 'en']) {
    const answer = read(prefix, 'support').match(/<h3[^>]*>[^<]*(?:누가 앞장설까|Who leads today)[^<]*<\/h3>\s*<p[^>]*>([\s\S]*?)<\/p>/)?.[1];
    assert.ok(answer, prefix);
    assert.doesNotMatch(answer, full[prefix], prefix);
  }
});

// 지원 페이지는 지금 앱의 버튼 이름을 쓴다. 1.0 의 주머니 버튼은 「물레 보기」, 위협 1은 「2장」, 유물은 「보물」이 됐다.
test('the support page describes the current app, not version 1.0', { skip }, () => {
  assert.match(text(main(read('ko', 'support'))), /물레 보기/);
  assert.match(text(read('ko', 'support')), /물레 군단 1\.6 기준/);
  assert.doesNotMatch(text(read('ko', 'support')), /1\.0 기준|주머니|위협|유물|룬 바퀴/);
  for (const prefix of ['en', 'ja', '']) {
    const html = text(read(prefix, 'support'));
    assert.match(html, /For Spinfantry 1\.6/, prefix);
    assert.match(html, /Wheel view/, prefix);
    assert.doesNotMatch(html, /For Spinfantry 1\.0|\bbag\b|Threat|relic|rune wheels/i, prefix);
  }
});

// 정해진 결과는 연습 스핀 4번만이 아니다. 영웅 선물 두 가지, 바로 나오는 앞장(1.6.0), 마지막 북을 지원 페이지가 숨기지 않아야 한다.
test('the support page names every certain result, the leader and the last drum', { skip }, () => {
  const ko = text(main(read('ko', 'support')));
  for (const fact of [/꼭 오는 영웅 선물도 두 가지/, /일반 판에서 처음 지면 민병이 친구로/, /마지막 북/, /성문 체력이 10으로/, /6장부터는 없어요/, /하던 판이 있어요/, /마칠 때까지 다시 나와요/, /빈 돌 세 칸과 자리를 바꿔요/, /앞장선 병사 한 명도 스핀 없이 바로 전장에 나와요/, /누가 앞장설까\?/, /오늘의 판과 도전, 다른 물레에는 나오지 않아요/, /지난번 일반 판과 다른 대장/]) assert.match(ko, fact);
  assert.doesNotMatch(ko, /연습 스핀 4번만/);
  for (const prefix of ['en', 'ja', '']) {
    const html = text(main(read(prefix, 'support')));
    for (const fact of [/Two hero gifts are certain/, /your first loss in a Campaign run/, /Last Drum/, /back at 10 health/, /not from Chapter 6 on/, /A game is waiting/, /come again until you finish them/, /take the place of three blank stones/, /also takes the field without a spin/, /Who leads today\?/, /Today's Game, Challenge and the other wheels do not have this choice/, /never the one you met in your last Campaign run/]) assert.match(html, fact, prefix);
    assert.doesNotMatch(html, /Only the 4 practice spins/, prefix);
  }
});

test('the home page no longer announces the retired game as coming', { skip }, () => {
  for (const prefix of LOCALES) {
    const html = readFileSync(new URL(`../dist/${prefix}/index.html`, import.meta.url), 'utf8');
    assert.doesNotMatch(html, /군단전기|Legion Chronicle|軍団戦記/, prefix);
  }
});

test('the archive has one card each for Android 1.6.0, 1.5.0, 1.4.0 and 1.3.0, dated by the public listing, the newer one first, and none for iOS', async () => {
  const { publicArchiveEvents } = await import('../src/data/archive-public.mjs');
  const { archiveReleaseCards } = await import('../src/data/archive-release-cards.mjs');
  for (const [version, id] of [['1.6.0', '160-20261229'], ['1.5.0', '150-20261228'], ['1.4.0', '140-20261225'], ['1.3.0', '130-20261225']]) {
    const { releases, observedAt } = JSON.parse(readFileSync(new URL(`../public/archive-legion-android-${id}.json`, import.meta.url), 'utf8'));
    const { markets } = releases[`pipi-legion-android-${id}`];
    const cards = publicArchiveEvents.filter(e => e.app === 'pipi-legion' && e.version === version);
    assert.equal(cards.length, 1, version);
    assert.deepEqual([cards[0].platform, cards[0].date, cards[0].region, cards[0].observedAt], ['android', markets.KR.listingUpdated, 'KR · JP · US', observedAt]);
    assert.deepEqual(Object.values(markets).map(m => [m.version, m.httpStatus, m.releaseNotes.length > 0]), [[version, 200, true], [version, 200, true], [version, 200, true]]);
    const copy = JSON.stringify([cards[0].title, cards[0].summary]).toLowerCase();
    assert.deepEqual(BANNED.filter(w => copy.includes(w.toLowerCase())), [], version);
  }
  assert.deepEqual(archiveReleaseCards.filter(c => c.app === 'pipi-legion').slice(0, 4).map(c => c.version), ['1.6.0', '1.5.0', '1.4.0', '1.3.0']);
  assert.equal(publicArchiveEvents.filter(e => e.app === 'pipi-legion' && e.platform === 'ios').length, 0);
});

test('the landing title and description say what the game is and that a browser demo exists', { skip }, () => {
  const words = { ko: [/물레/, /로그라이크 디펜스 게임/, /브라우저/], en: [/wheel/, /roguelike defense game/, /in your browser/], ja: [/糸車/, /ローグライクディフェンス/, /ブラウザ/] };
  for (const prefix of LOCALES) {
    const html = read(prefix, '');
    for (const word of words[prefix]) assert.match(head(html), word, prefix);
    assert.match(html.match(/<title>([^<]*)<\/title>/)[1], words[prefix][1], `${prefix}: title`);
  }
});

// 홈 카드는 분류(apps.ts)와 소개 문장(app-catalog.ts)이 따로 있다. 둘이 다른 장르나 옛 이름을 말하지 않게 한다.
test('the home card uses one genre and the same word for the wheel as the landing', { skip }, () => {
  const words = { ko: [/로그라이크 디펜스/, /물레를 돌려/], en: [/Roguelike defense/, /wheel/], ja: [/ローグライクディフェンス/, /糸車を回して/] };
  for (const prefix of LOCALES) {
    const html = readFileSync(new URL(`../dist/${prefix}/index.html`, import.meta.url), 'utf8');
    const cards = [...html.matchAll(/<article\b[^>]*class="fleet-card"[\s\S]*?<\/article>/g)].map(m => m[0]).filter(c => c.includes(`href="/${prefix}/apps/pipi-legion/"`));
    assert.equal(cards.length, 1, prefix);
    const card = text(cards[0]);
    for (const word of words[prefix]) assert.match(card, word, prefix);
    assert.doesNotMatch(card, /로그라이트|roguelite|ローグライト|룬 물레|ルーンの輪/i, prefix);
    assert.deepEqual(BANNED.filter(w => card.toLowerCase().includes(w.toLowerCase())), [], prefix);
  }
});

test('the Japanese intro, captions and cards keep ばあちゃん, 魔法使い and numbered chapters whole, with their particle', { skip }, () => {
  const lede = read('ja', '').match(/<p class="app-hero-lede"[^>]*>([\s\S]*?)<\/p>/)[1];
  assert.match(lede, /ボクスン<span class="ja-reading-unit"[^>]*>ばあちゃんと<\/span>一緒に/);
  assert.match(lede, /<span class="ja-reading-unit"[^>]*>のみこんだ<\/span>/);
  // 그림 설명과 기능 카드도 같다. 「ば / あちゃん」(320·390px), 「魔法 / 使い」(1440px에서도), 「第 / 1章」, 「くい / 止め」, 「第 / 2ウェーブ」, 「もう / 一度！」(390px)로 갈라졌다.
  // 조사까지 한 덩어리여야 「第1章 / を」처럼 조사가 줄 머리에 오지 않는다.
  const body = [...read('ja', '').matchAll(/<div class="app-shot-(?:label|desc)"[^>]*>[\s\S]*?<\/div>|<article\b[^>]*class="app-feature\b[\s\S]*?<\/article>/g)].map(m => m[0]).join('');
  const units = [...body.matchAll(/<span class="ja-reading-unit"[^>]*>([^<]*)<\/span>/g)].map(m => m[1]);
  for (const [word, unit] of [['ばあちゃん', /^ばあちゃん[がのと]$/], ['魔法使い', /^魔法使い[がと]$/], ['第1章', /^第1章[のを]$/], ['第1ウェーブ', /^第1ウェーブの$/], ['第2ウェーブ', /^第2ウェーブで$/], ['もう一度！', /^「もう一度！」ですぐに$/], ['くい止め', /^くい止め$/]]) {
    const count = body.split(word).length - 1;
    assert.ok(count > 0, word);
    assert.equal(units.filter(u => unit.test(u)).length, count, word);
  }
});

test('the landing version and date come from the public Google Play listing in three markets', { skip }, async () => {
  const { releases, observedAt } = JSON.parse(readFileSync(new URL('../public/archive-legion-android-160-20261229.json', import.meta.url), 'utf8'));
  const android = releases['pipi-legion-android-160-20261229'].markets;
  const { apps } = await import('../src/data/apps.ts');
  assert.deepEqual(Object.keys(android), ['KR', 'JP', 'US']);
  for (const row of Object.values(android)) {
    assert.equal(new URL(row.url).searchParams.get('id'), 'com.pifl.pipi.legion');
    assert.deepEqual(apps['pipi-legion'].release.android, { version: row.version, updated: row.listingUpdated, checkedAt: observedAt });
  }
  for (const prefix of LOCALES) {
    const html = read(prefix, '');
    assert.ok(html.includes(`Android v${android.KR.version}`), prefix);
    assert.ok(html.includes(`"dateModified":"${android.KR.listingUpdated}"`), prefix);
  }
});

test('legion policy URLs are no longer redirected to the Korean page', () => {
  const redirects = readFileSync(new URL('../public/_redirects', import.meta.url), 'utf8');
  assert.doesNotMatch(redirects, /pipi-legion/);
});

test('apps.ts names the game per language', async () => {
  const { apps, appName } = await import('../src/data/apps.ts');
  const legion = apps['pipi-legion'];
  assert.equal(appName(legion, 'ko'), '물레 군단');
  assert.equal(appName(legion, 'en'), 'Spinfantry');
  assert.equal(appName(legion, 'ja'), 'Spinfantry');
  assert.equal(legion.status, 'live');
  assert.deepEqual(legion.stores,{android:'https://play.google.com/store/apps/details?id=com.pifl.pipi.legion'});
  assert.equal(legion.previousName, undefined, 'a different product, not a rename');
});
