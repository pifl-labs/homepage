import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';

// 하루의 계절 소개·지원(/apps/haru/)·개인정보처리방침(/apps/haru/privacy/) 빌드 결과(dist/)를 검사한다.
// npm run build 뒤에 실행해야 하며, 빌드 전이라 dist/ 가 없으면 이유를 남기고 건너뛴다.
// 소개 머리에만 두 스토어(KR iOS · Google Play)를 한 번씩 연결한다. 개인정보처리방침은 출시 홍보와 분리한다.
const SITE = 'https://pifl-labs.com';
const PAGES = { support: '', privacy: 'privacy/' };
const LOCALES = ['ko', 'en', 'ja'];
const proof = JSON.parse(readFileSync(new URL('../public/archive-haru-ios-10-20261208.json', import.meta.url), 'utf8'));
const exactStore = proof.markets.KR.storeUrl;
const store = JSON.parse(readFileSync(new URL('../docs/release/haru-store-20261229.json', import.meta.url), 'utf8'));
const playStore = `https://play.google.com/store/apps/details?id=${store.android.KR.packageId}`;
const file = (prefix, page) => new URL(`../dist/${prefix ? `${prefix}/` : ''}apps/haru/${PAGES[page]}index.html`, import.meta.url);
const skip = !existsSync(file('ko', 'privacy')) && 'dist/ 가 없습니다 — npm run build 뒤에 실행하세요';
const read = (prefix, page) => readFileSync(file(prefix, page), 'utf8');
const url = (locale, page) => `${SITE}/${locale}/apps/haru/${PAGES[page]}`;
const canonical = html => html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
const alternates = html => Object.fromEntries(
  [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map(m => [m[1], m[2]]),
);
// 본문(<main>)만, Astro 의 스코프 속성(data-astro-cid-*)을 걷어 낸 글로 본다. 머리·푸터(회사 JSON-LD 의 스토어 개발자 주소 등)는 빼고.
const main = html => (html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? '').replace(/ data-astro-cid-[\w-]+/g, '');
const hrefs = html => [...main(html).matchAll(/<a\b[^>]*href="([^"]+)"/g)].map(m => m[1]);

for (const page of Object.keys(PAGES)) {
  for (const locale of LOCALES) {
    test(`${locale} ${page}: own canonical, ko/en/ja hreflang and x-default /ko/`, { skip }, () => {
      const html = read(locale, page);
      assert.match(html, new RegExp(`<html lang="${locale}"`));
      assert.equal(canonical(html), url(locale, page));
      assert.deepEqual(alternates(html), {
        en: url('en', page),
        ko: url('ko', page),
        ja: url('ja', page),
        'x-default': url('ko', page),
      });
      assert.match(html, /<main id="main"/, 'skip link target');
    });
  }

  test(`unprefixed ${page} renders English with the /en/ canonical`, { skip }, () => {
    const html = read('', page);
    assert.match(html, /<html lang="en"/);
    assert.equal(canonical(html), url('en', page));
    assert.equal(alternates(html)['x-default'], url('ko', page));
  });

  test(`${page}: emails stay obfuscated; only the intro hero links each public store once`, { skip }, () => {
    for (const prefix of [...LOCALES, '']) {
      const html = read(prefix, page);
      assert.doesNotMatch(html, /mailto:/i);
      assert.match(html, /data-email-user="privacy" data-email-domain="pifl-labs\.com"/);
      assert.match(html, /data-email-user="support" data-email-domain="pifl-labs\.com"/);
      if (page === 'privacy') assert.doesNotMatch(main(html), /apps\.apple\.com|play\.google\.com|data-store-link/);
      const links = [...html.matchAll(/data-store-link="([^"]+)"/g)].map(match => match[1]);
      assert.deepEqual(links, page==='support' ? [exactStore, playStore] : []);
    }
  });
}

test('support and privacy link to each other in the same locale', { skip }, () => {
  for (const locale of LOCALES) {
    assert.ok(hrefs(read(locale, 'support')).includes(`/${locale}/apps/haru/privacy/`), `${locale} support → privacy`);
    assert.ok(hrefs(read(locale, 'privacy')).includes(`/${locale}/apps/haru/`), `${locale} privacy → support`);
    assert.ok(hrefs(read(locale, 'privacy')).includes(`/${locale}/privacy/`), `${locale} privacy → company policy`);
  }
});

// 소개 쪽: 그림·영상은 파일이 있어야 하고(주소에 내용 해시), 영상은 누르기 전에 받지 않으며, 지원 안내로 바로 갈 수 있다.
test('intro shows real game media and keeps support one tap away', { skip }, () => {
  for (const prefix of [...LOCALES, '']) {
    const html = read(prefix, 'support');
    const media = [...new Set(html.match(/\/assets\/apps\/haru\/(?:hero|shot|poster|preview|og)-[\w-]+\.(?:webp|mp4|jpg)/g))];
    assert.equal(media.length, 11, `${prefix || 'root'}: hero 2, shots 6, poster, video, og`);
    for (const path of media) {
      const bytes = readFileSync(new URL(`../dist${path}`, import.meta.url));
      assert.equal(path.match(/-([0-9a-f]{12})\.\w+$/)[1], createHash('sha256').update(bytes).digest('hex').slice(0, 12), path);
    }
    assert.match(html, /<video[^>]*\bcontrols\b[^>]*preload="none"/);
    assert.doesNotMatch(html, /<video[^>]*\bautoplay\b/);
    assert.match(html, /href="#support"/);
    assert.match(html, /id="support"/);
    // 공용 script.js 는 offsetTop 으로 스크롤한다 — 감싼 컨테이너가 위치 기준이면 #support 가 중간에서 멈춘다(2026-12-17 리뷰).
    const css = [...html.matchAll(/<style>(.*?)<\/style>/gs)].map(m => m[1]).join('') + [...html.matchAll(/href="(\/_astro\/[^"]+\.css)"/g)].map(m => readFileSync(new URL(`../dist${m[1]}`, import.meta.url), 'utf8')).join('');
    assert.match(css, /\.haru-main\[data-astro-cid-[\w-]+\] \.container\[data-astro-cid-[\w-]+\]\{position:static\}/);
    const app = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map(m => JSON.parse(m[1])).find(d => d['@type'] === 'SoftwareApplication');
    assert.equal(app.operatingSystem, 'iOS, Android');
    assert.deepEqual(app.installUrl, [exactStore, playStore]);
  }
});

// 1.2.0 부터 게임 화면이 한국어·영어·일본어로, 1.4.6(Android 1.4.0)부터 번체 중국어로도 나온다. 각 판은 그 언어판 화면 글자(haru season/assets/l10n/{en,ja}.json 의 값)를
// 먼저 쓰고, en·ja 판은 한국어로 노는 사람을 위해 한국어판 글자를 괄호에 함께 적는다.
// 팩 안내는 haru main 의 pack_prompt.gd(제목 '이야기 그림을 더 받을까요?', 나중에 → 다음 이야기 그림은 기본 배경·아홉 살부터 장신구 안 보임)
// 와 pack_when.gd(첫 판은 6세 겨울 집, 늦은 팩은 10세 겨울 집에서 묻는다)를 따른다.
const KO_LABELS = ['새 꿈 묶음', '구매 복원', '받기', '나중에', '이야기 그림을 더 받을까요?'];
const SUPPORT_LABELS = {
  ko: ['₩5,500', '기록 → 설정 → \'언어 · Language\'', '중국 본토와 베트남', '아홉 살부터는 장신구', '여섯 살 겨울', '열 살 겨울', '중국어(번체)', ...KO_LABELS],
  en: ['New Dreams Bundle', 'Restore Purchases', 'Download more story art?', 'Get Art', 'Later', 'Records → Settings → Purchases', '언어', '· Language', 'mainland China and Vietnam', 'from age nine', 'in the winter Haru is six', 'Traditional Chinese', ...KO_LABELS],
  ja: ['新しい夢セット', '購入を復元', '物語のイラストを追加でダウンロードしますか？', 'ダウンロード', 'あとで', '記録 → 設定 → 購入', '언어', '· Language', '中国本土とベトナム', '9歳からはアクセサリー', '6歳の冬', '10歳の冬', '中国語（繁体字）', ...KO_LABELS],
};
test('support pages state the sales model and the exact in-app labels', { skip }, () => {
  for (const prefix of [...LOCALES, '']) {
    const html = main(read(prefix, 'support'));
    for (const text of SUPPORT_LABELS[prefix || 'en']) {
      assert.ok(html.includes(text), `${prefix || 'root'} support: ${text}`);
    }
  }
});

// 1.2.0 이름: 하루 페이지는 언어마다 1.2.0 스토어 이름을 쓰고, en·ja 판은 한국어 원제를 lang="ko" 로 함께 적는다.
// 홈 카드·푸터 이름은 apps.ts(관측한 스토어 이름만, public-release-sync 시험)라 1.2.0 스토어 확인 기록 뒤에 바뀐다 — 여기서는 보지 않는다.
// 한국어 전용·한국 App Store·예전 팩 안내 제목은 어느 판에서도 말하지 않는다(판매국은 중국 본토·베트남을 뺀 전부).
// 원화 값은 한국어 판에만 둔다(다른 나라는 스토어가 그 나라 통화로 보여 준다).
const NAMES = { ko: ['하루의 계절', '하루의 계절: 육성 시뮬레이션'], en: ['Haru Seasons', 'Haru Seasons: Cozy Life Sim'], ja: ['ハルの季節', 'ハルの季節：ほのぼの育成ゲーム'] };
const STALE = ['Korean only', 'Korean-language', 'Korean App Store', '韓国語のみ', '育成シミュレーション（韓国語版）', '韓国のApp Store', '韓国語の育成', '한국어로만', '한국 App Store', 'App Store(한국)', '더 고운 그림을 받을게요'];
const staleFor = locale => locale === 'ko' ? STALE : [...STALE, '₩5,500'];
test('Haru pages use the 1.2.0 names and drop Korean-only, Korean-storefront, old-prompt and won-price claims', { skip }, () => {
  for (const prefix of [...LOCALES, '']) {
    const locale = prefix || 'en';
    const [shortName, storeName] = NAMES[locale];
    for (const page of Object.keys(PAGES)) {
      const html = read(prefix, page);
      for (const claim of staleFor(locale)) assert.ok(!html.includes(claim), `${prefix || 'root'} ${page}: ${claim}`);
      assert.ok(html.match(/<title>([^<]+)<\/title>/)[1].startsWith(shortName), `${prefix || 'root'} ${page}: title`);
      if (locale !== 'ko') assert.ok(main(html).includes('<span lang="ko">하루의 계절</span>'), `${prefix || 'root'} ${page}: Korean original title`);
    }
    const app = [...read(prefix, 'support').matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map(m => JSON.parse(m[1])).find(d => d['@type'] === 'SoftwareApplication');
    assert.equal(app.name, storeName);
    assert.deepEqual(app.inLanguage, ['ko', 'en', 'ja', 'zh-Hant']);
  }
});

test('privacy pages carry the verified facts in every locale', { skip }, () => {
  const retention = { ko: '<strong>2년</strong>', en: '<strong>2 years</strong>', ja: '<strong>2年</strong>' };
  // 시행일 2026-12-30: 앱 1.7.0 에 맞춰 고친 날(처음 시행 2026-11-25 와 12-18·12-26·12-27·12-28 개정도 제15조에 남긴다).
  const effective = { ko: '시행일: 2026년 12월 30일', en: 'Effective Date: December 30, 2026', ja: '施行日: 2026年12月30日' };
  const revised = { ko: '2026년 12월 18일 개정', en: 'Revised December 18, 2026', ja: '2026年12月18日改定' };
  const firstEffective = { ko: '2026년 11월 25일', en: 'November 25, 2026', ja: '2026年11月25日' };
  // 끄는 곳·복원 버튼은 그 언어판 화면 글자로 먼저 적는다(한국어판 글자는 아래 공통 검사가 본다).
  const localLabels = { ko: [], en: ['Records → Settings → Privacy', 'Send Play Data', 'Restore Purchases'], ja: ['記録 → 設定 → プライバシー', 'プレイ記録の送信', '購入を復元'] };
  for (const locale of LOCALES) {
    const html = read(locale, 'privacy');
    const body = main(html);
    assert.ok(html.includes(effective[locale]), `${locale}: effective date`);
    assert.ok(body.includes(retention[locale]), `${locale}: 2-year retention`);
    assert.ok(body.includes('https://packs.pifl-labs.com'), `${locale}: pack host`);
    assert.ok(body.includes(firstEffective[locale]), `${locale}: first effective date kept`);
    assert.ok(body.includes(revised[locale]), `${locale}: earlier revision kept`);
    // 앱이 보내는 이벤트 = haru season/scripts/app/analytics_queue.gd NAMES(10종). pay_done 은 2026-12-06 부터 보내지 않는다.
    for (const event of ['open', 'season', 'ending', 'run2', 'pack', 'intro', 'first_flow', 'letter', 'pay_view', 'pay_cancel']) {
      assert.ok(body.includes(`(${event})`) || body.includes(`（${event}）`), `${locale}: event ${event}`);
    }
    assert.ok(!body.includes('(pay_done)') && !body.includes('（pay_done）'), `${locale}: no event the app does not send`);
    for (const label of ['플레이 기록 보내기', '구매 복원', ...localLabels[locale]]) assert.ok(body.includes(label), `${locale}: ${label}`);
    assert.ok(body.includes('Cloudflare, Inc.'), `${locale}: Cloudflare processor`);
    assert.ok(/Google LLC[ （(]+Google Workspace/.test(body), `${locale}: Google Workspace processor`);
    assert.ok(body.includes('IPv6'), `${locale}: IP handling for rate limits`);
  }
});

test('privacy pages explain the store age range check in every locale', { skip }, () => {
  // 앱 1.5.1(haru release/1.5.1): 기기에 남는 것은 구분·보호자 승인 상태·다음 확인 시각뿐, 보호 대상이면 플레이 기록을 모으지도 보내지도 않는다.
  const facts = {
    ko: ['앱 1.5.1 버전부터', '성인, 13~17세, 13세 미만, 확인되지 않음', '스토어가 준 값은 저장하지 않고', "'플레이 기록 보내기' 설정과 관계없이", '게임의 모든 기능을 그대로 이용할 수 있습니다', '지역이 바뀌어도 그대로, 위의 경우보다 먼저 따릅니다', '그런 지역인지 스토어에서 확인할 수 없는 경우에는', '회사는 앱을 통해 이용자의 나이나 연령대를 받지 않습니다', '스토어 연령대 확인, 스토어 평점 창(제2조)뿐입니다', "'옆에 탈게'", '<strong>2026년 12월 26일 개정</strong>'],
    en: ['from app version 1.5.1', 'adult, 13 to 17, under 13, or not confirmed', "The App does not keep the store's original answer", 'whatever the Send Play Data setting is', 'Every feature of the game stays available', 'even if you move to another region', 'or when the store cannot tell the App whether the user is in one of these regions', "we never receive a user's age or age range through the App", 'the store age range check and the store rating prompt (Section 2)', "“I'll ride beside you”", '<strong>Revised December 26, 2026</strong>'],
    ja: ['アプリのバージョン1.5.1から', '成人、13〜17歳、13歳未満、未確認', 'ストアから受け取った値は保存せず', '「プレイ記録の送信」の設定にかかわらず', 'ゲームのすべての機能をそのまま利用できます', '別の地域に移っても従います', 'その他の地域や、該当する地域かどうかをストアから確認できない場合は', '利用者の年齢や年齢層を受け取ることはありません', '年齢層の確認・ストアの評価画面（第2条）だけです', '「となりに乗るよ」', '<strong>2026年12月26日改定</strong>'],
  };
  for (const locale of LOCALES) {
    const body = main(read(locale, 'privacy')).replaceAll('&#39;', "'");
    for (const fact of facts[locale]) assert.ok(body.includes(fact), `${locale}: ${fact}`);
  }
});

test('privacy pages say what stays on the device, when records stop and when copies go, in every locale', { skip }, () => {
  // haru release/1.5.1 과 다시 대조(2026-12-27): 평점 창(review.gd)·안내 기록·팩 답의 묶음(pack_asks.gd tag)·4xx 는 바로 버림(analytics_queue.gd verdict)·
  // 다시 켤 때 꺼 둔 동안의 한 건(analytics.gd observe — 앱이 고쳐지면 이 줄도 함께 고친다)·통계용 사본(tools/analytics/snapshot.py).
  const facts = {
    ko: ['스토어 평점 창', '평점 창을 요청한 적이 있는지', '마지막 묶음만 물었을 때는 어느 묶음이었는지 포함', '저장한 파일은 회사로 전송되지 않음', '두 때가 겹치면 한 번만', '다시 보내지 않고 바로 버립니다', '끄는 순간 이미 보내고 있던 기록은 전송될 수 있고', '통계가 끝나면 삭제하며, 늦어도 같은 2년 안에', '신속하고 공정한 절차에 따라', '<strong>2026년 12월 27일 개정</strong>'],
    en: ['Store rating prompt', 'whether the App has requested the rating prompt', 'only the last pack was offered, the answer includes which one', 'the saved files are never sent to us', 'only once if both apply at the same time', 'discarded right away and not sent again', 'Records already being sent at the moment you turn it off may still be delivered', 'deleted once the statistics are done, and in any case within the same 2 years', 'through prompt and fair procedures', '<strong>Revised December 27, 2026</strong>'],
    ja: ['ストアの評価画面', '評価画面を依頼したことがあるかどうか', '最後のパックだけをたずねた場合は、どちらだったかを含みます', '保存したファイルは当社に送信されません', '2つの時期が重なった場合は1回だけ', '送り直さずすぐに破棄します', 'オフにした時点ですでに送信中だった記録は届くことがあります', '統計が終わりしだい、遅くとも同じ2年以内に削除します', '迅速かつ公正な手続により', '<strong>2026年12月27日改定</strong>'],
  };
  for (const locale of LOCALES) {
    const body = main(read(locale, 'privacy')).replaceAll('&#39;', "'");
    for (const fact of facts[locale]) assert.ok(body.includes(fact), `${locale}: ${fact}`);
  }
});

test('privacy pages describe app version 1.6.0 in every locale', { skip }, () => {
  // haru main(1.6.0): 첫 이야기 단계 다섯(analytics_flow.gd STEPS)·그린 그림은 기기에만(save_store.gd papers)·껐다 켠 동안은 보내지 않음(analytics_age.gd restart)·
  // 기한 지난 성인 결과와 승인 대기 결과(age_judge.gd). 1.5.1 에 남는 사람이 있어 버전을 함께 적는다.
  const facts = {
    ko: ['앱 1.6.0 버전부터는 같은 식탁에서 봄에 할 일을 골랐을 때', '고른 일정과 그린 그림은 보내지 않음', '손가락으로 그린 그림도 보내지 않음', '앱 1.5.1 버전까지는 꺼 둔 동안의 진행 가운데', '꺼 둔 동안의 진행은 보내지 않고', "앱 1.6.0 버전부터 더 따르지 않고 '확인되지 않음'으로", '1년 30일까지', '위의 결과를 얼마나 오래 따를지를 정하는 데만', '<strong>2026년 12월 28일 개정</strong>'],
    en: ['From app version 1.6.0, also once each when you choose what to do in spring', 'the schedule you chose and what you drew are not sent', 'What you draw is never sent to us either', 'in app versions up to 1.5.1 some of what happened while it was off', 'nothing that happened while it was off is sent', 'from app version 1.6.0, it no longer follows a result of 18 or older', '1 year and 30 days', 'how long to keep following the result described above', '<strong>Revised December 28, 2026</strong>'],
    ja: ['アプリのバージョン1.6.0からは、同じ食卓で春にすることを選んだとき', '選んだ予定と描いた絵は送りません', '指で描いた絵も送信しません', 'アプリのバージョン1.5.1までは、オフの間の進行のうち', 'オフの間の進行は送らず', '18歳以上という結果には、アプリのバージョン1.6.0からは従わず', '1年と30日まで', '上記の結果にいつまで従うかを決めるためだけに', '<strong>2026年12月28日改定</strong>'],
  };
  for (const locale of LOCALES) {
    const body = main(read(locale, 'privacy')).replaceAll('&#39;', "'");
    for (const fact of facts[locale]) assert.ok(body.includes(fact), `${locale}: ${fact}`);
  }
});

test('privacy pages describe app version 1.7.0 in every locale', { skip }, () => {
  // haru 1.7.0: 첫 이야기 단계 walk_first·walk_second·walk_home·walk_skip(app/walk_time.gd). 장소와 누른 시간은 보내지 않고, 본 장소는 설정 파일에만 남는다.
  const facts = {
    ko: ['앱 1.7.0 버전부터는 6세 가을에', '첫 번째와 두 번째가 어떤 장소였는지와 화면을 얼마나 오래 누르고 있었는지는 보내지 않음', '산책에서 본 장소(앱 1.7.0 버전부터)', '<strong>2026년 12월 30일 개정</strong>', '<strong>2026년 12월 28일 개정</strong>'],
    en: ['From app version 1.7.0, also once when you open your eyes', 'which places the first and second stops were and how long you touched the screen are not sent', "which places you have seen on Haru's walk (from app version 1.7.0)", '<strong>Revised December 30, 2026</strong>', '<strong>Revised December 28, 2026</strong>'],
    ja: ['アプリのバージョン1.7.0からは、6歳の秋に', '1番目と2番目がどの場所だったかと、画面に触れていた時間は送りません', 'おさんぽで見た場所（アプリのバージョン1.7.0から）', '<strong>2026年12月30日改定</strong>', '<strong>2026年12月28日改定</strong>'],
  };
  for (const locale of LOCALES) {
    const body = main(read(locale, 'privacy')).replaceAll('&#39;', "'");
    for (const fact of facts[locale]) assert.ok(body.includes(fact), `${locale}: ${fact}`);
  }
});

test('Haru registers only the independently observed platforms and storefront', async () => {
  const { apps, appList } = await import('../src/data/apps.ts');
  assert.equal(apps.haru.status, 'live');
  assert.equal(apps.haru.iosStorefront, 'KR');
  assert.equal(store.ios.KR.appId, 6832961707);
  for (const market of ['KR', 'JP', 'US']) assert.equal(store.android[market].httpStatus, 200, market);
  assert.deepEqual(apps.haru.stores, { ios: exactStore, android: playStore });
  assert.deepEqual(apps.haru.release.ios, { version: store.ios.KR.version, updated: store.ios.KR.dateKST, checkedAt: store.observedAt });
  assert.deepEqual(apps.haru.release.android, { version: store.android.KR.version, updated: store.android.KR.listingUpdated, checkedAt: store.observedAt });
  assert.equal(appList.filter(app=>app.slug==='haru').length, 1);
});

test('homepages expose the Haru support route and the exact market; archive keeps the original release day', { skip }, () => {
  for (const locale of LOCALES) {
    const home = readFileSync(new URL(`../dist/${locale}/index.html`, import.meta.url), 'utf8');
    const card = [...home.matchAll(/<article class="fleet-card"[^>]*>[\s\S]*?<\/article>/g)].map(match=>match[0]).find(html=>html.includes(`href="/${locale}/apps/haru/"`));
    assert.ok(card, `${locale} Haru card`);
    assert.ok(card.includes(`href="/${locale}/apps/haru/"`));
    for (const claim of staleFor(locale)) assert.ok(!card.includes(claim), `${locale} card: ${claim}`);
    assert.ok(card.includes(`data-store-link="${exactStore}"`));
    assert.ok(card.includes(`data-store-link="${playStore}"`));
    assert.doesNotMatch(card, /app-card-preview/);
    for (const day of [store.ios.KR.dateKST, store.android.KR.listingUpdated]) assert.ok(card.includes(`<time datetime="${day}"`), `${locale}: ${day}`);
    const archive = readFileSync(new URL(`../dist/${locale}/archive/index.html`, import.meta.url), 'utf8');
    assert.ok(archive.includes('data-event-id="haru-ios-10-20261208"'));
    assert.ok(archive.includes('href="/archive-haru-ios-10-20261208.json"'));
  }
});

test('localized Haru pages are in the sitemap; unprefixed copies are not', { skip }, () => {
  const sitemap = readFileSync(new URL('../dist/sitemap-0.xml', import.meta.url), 'utf8');
  for (const locale of LOCALES) {
    for (const page of Object.keys(PAGES)) assert.ok(sitemap.includes(`<loc>${url(locale, page)}</loc>`), url(locale, page));
  }
  assert.ok(!sitemap.includes(`<loc>${SITE}/apps/haru/`), 'unprefixed copies stay out');
});
