import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// 스토어 연령대 확인을 적은 방침 7개(단어장·디데이·물시계·한글 항해·가계부, 끝의 기분 한 칸·하늘멍).
// 기준: 모노레포 docs/compliance/US-AGE-SIGNALS-SPEC.md §7-7. 기기에 남는 것은 {mode, changeLocked, recheckAt} 이고 스토어가 준 값은 남지 않는다.
const source = path => readFileSync(new URL(`../src/pages/${path}/privacy.astro`, import.meta.url), 'utf8');
const read = path => source(path).replace(/<[^>]+>/g, '');
const EFFECTIVE = /2026년 12월 28일|December 28, 2026|2026年12月28日|(?:2026-12-28.*){2}/;
const pages = (app, locales = ['en', 'ko', 'ja']) => [['en', `apps/${app}`], ...locales.map(l => [l, `${l}/apps/${app}`])];

const stored = {
  ko: ['성인, 13~17세, 13세 미만, 확인되지 않음', '보호자 승인 대기 여부', '다음 확인 시각'],
  en: ['adult, 13 to 17, under 13, or not confirmed', 'whether a guardian approval is pending', 'the time of the next check'],
  ja: ['成人、13〜17歳、13歳未満、未確認', '保護者の承認待ちかどうか', '次に確認する時刻'],
};
const limits = {
  ko: ['만 18세 미만이거나 스토어가 연령대를 알려 주지 않은 경우', '이 확인은 법을 지키는 데만 씁니다', '이 제한이 적용되지 않을 수 있습니다', '2026년 12월 28일'],
  en: ['under 18, or the store did not provide the age range', 'used only to comply with the law', 'this limit may not apply', 'December 28, 2026'],
  ja: ['満18歳未満の場合、またはストアが年齢層を知らせなかった場合', '法律を守るためだけに使います', 'この制限が適用されないことがあります', '2026年12月28日'],
};
// superseded = 연령 확인을 더한 판(12월 28일)이 '이전 방침'에서도 밀려나 그 날짜가 페이지에 남지 않는 앱. 시행일은 effective 로 따로 본다.
const ADDED = /^(?:2026년 12월 28일|December 28, 2026|2026年12月28日)$/;
// version = 연령 확인이 들어간 공개 버전, after = 아직 공개 전이라 '이 공개본 다음 업데이트부터'로 적은 앱.
const apps = [
  { app: 'pipi-words', version: '1.1.5' },
  { app: 'pipi-dday', version: '2.0.4', effective: /2026년 12월 30일|December 30, 2026|2026年12月30日/ },
  { app: 'pipi-tide', version: '1.4.2', locales: ['en', 'ko'] },
  { app: 'pipi-word-voyage', after: '1.5.2', analytics: true, superseded: true, effective: /2027년 1월 1일|January 1, 2027|2027年1月1日/, only: { ko: '광고를 보고 힌트를 열 수는 없으며', en: 'cannot reveal hints by watching an ad', ja: '広告を見てヒントを解放することはできません' } },
  // 첫 공개본(1.0.0)부터 들어 있어 '어느 버전부터'를 적지 않는다.
  { app: 'pipi-habit', first: true, analytics: true, only: { ko: 'Pro 이용자만 쓸 수 있습니다', en: 'available only to Pro users', ja: 'Proのユーザーのみ使えます' } },
  { app: 'pipi-spend', after: '1.0.0', analytics: true, effective: /2026년 12월 29일|December 29, 2026|2026年12月29日/, only: { ko: 'Pro를 구매해야', en: 'only by buying Pro', ja: 'Proを購入した場合にのみ' } },
];
const since = {
  ko: a => (a.version ? `앱 버전 ${a.version}부터` : `앱 버전 ${a.after} 다음 업데이트부터`),
  en: a => (a.version ? `app version ${a.version}` : `the update after app version ${a.after}`),
  ja: a => (a.version ? `バージョン${a.version}から` : `バージョン${a.after}の次のアップデートから`),
};
const analytics = { ko: /추적 허용 요청, [^.]*(?:사용 통계|이용 통계|이용 분석)/, en: /the tracking request and [^.]*(?:usage statistics|app analytics)/, ja: /トラッキング許可のリクエスト、[^。]*(?:利用統計|利用分析)/ };

for (const a of apps) test(`${a.app}: every language states the store age check, what stays on the device and what is turned off`, () => {
  for (const [lang, path] of pages(a.app, a.locales)) {
    const text = read(path);
    for (const phrase of [...stored[lang], ...limits[lang].filter(p => !(a.superseded && ADDED.test(p))), ...(a.first ? [] : [since[lang](a)]), ...(a.only ? [a.only[lang]] : [])]) assert.ok(text.includes(phrase), `${path}: ${phrase}`);
    // 변경 조항에도 같은 날짜가 있어 머리말 시행일은 따로 본다.
    assert.match((source(path).match(/<p class="legal-date">.*<\/p>/)?.[0] ?? '').replace(/<[^>]+>/g, ' '), a.effective ?? EFFECTIVE, `${path}: 머리말 시행일`);
    // 분석 도구가 없는 앱이 '분석을 끈다'고 쓰거나, 있는 앱이 빠뜨리면 안 된다.
    assert.equal(analytics[lang].test(text), Boolean(a.analytics), `${path}: 분석 문구`);
  }
});

test('pipi-spend: the 7 extra languages carry the same row, limit and version', () => {
  const html = readFileSync(new URL('../src/pages/apps/pipi-spend/privacy.astro', import.meta.url), 'utf8');
  const phrases = {
    de: ['erwachsen, 13 bis 17, unter 13 oder nicht bestätigt', 'unter 18 sind oder der Store'],
    fr: ['adulte, 13 à 17 ans, moins de 13 ans ou non confirmée', 'moins de 18 ans ou si le store'],
    es: ['adulto, de 13 a 17 años, menor de 13 años o sin confirmar', 'menor de 18 años o la tienda'],
    pt: ['adulto, 13 a 17 anos, menor de 13 anos ou não confirmada', 'menos de 18 anos ou se a loja'],
    it: ['adulto, da 13 a 17 anni, meno di 13 anni o non confermata', 'meno di 18 anni o se lo store'],
    zh: ['成人、13 至 17 歲、未滿 13 歲或未確認', '未滿 18 歲，或商店未提供年齡範圍'],
    id: ['dewasa, 13 sampai 17 tahun, di bawah 13 tahun, atau belum terkonfirmasi', 'berusia di bawah 18 tahun'],
  };
  for (const [id, list] of Object.entries(phrases)) {
    const sec = html.match(new RegExp(`<section id="${id}"[\\s\\S]*?</section>`))?.[0] ?? '';
    for (const phrase of [...list, '1.0.0', '26.2', 'Pro']) assert.ok(sec.includes(phrase), `${id}: ${phrase}`);
  }
});

// 기분 한 칸은 광고·추적·외부 이용 분석 도구가 없어 확인 결과로 달라지는 기능이 없다. 다른 앱의 '켜지 않습니다' 제한을 옮겨 적으면 사실과 달라진다.
// 근거: pipi-log lib/domain/age_signals(승인 거절도 대기와 같은 값으로 남고, 다시 확인하면 지워질 수 있다), docs/release/_app-facts.md.
// 표 행·설명 문단·보관 기간을 따로 보아, 한 곳에서 빠지거나 버전이 틀려도 다른 곳의 문구로 통과하지 않게 한다.
const log = {
  ko: {
    row: ['스토어가 준 값은 저장하지 않으며', '성인, 13~17세, 13세 미만, 확인되지 않음', '앱이 정한 연령 구분', '보호자 승인을 기다리거나 거절된 상태인지(둘을 구분하지 않음)', '다시 확인할 수 있는 시각만', '서버·광고사·분석 도구로 보내지 않습니다', '기기 자체의 백업(iCloud 백업 등)에는 포함될 수 있습니다', '앱 버전 1.0.16 다음 업데이트부터'],
    text: ['앱 버전 1.0.16 다음 업데이트부터', '법이 요구하는 일부 지역에서는', '그 밖의 지역에서는 연령대를 요청하지 않습니다', '지역과 스토어 설정에 따라 스토어가 연령대를 바로 알려 주거나, 앱에 알려 줄지 먼저 물을 수 있습니다', '연령대를 알려 주지 않은 경우를 포함해, 확인 결과와 관계없이 앱의 모든 기능을 똑같이 쓸 수 있습니다', '이 확인은 법을 지키는 데만 씁니다'],
    kept: ['연령대 확인 결과(기기 내): 늦어도 사용자가 앱을 삭제할 때까지', '바뀌거나 지워질 수 있습니다', "'모든 데이터 삭제'로는 지워지지 않습니다"],
    page: ['연령대와 그 확인 결과는 앱이 기기 안에서만 처리하며, 회사는 받지 않습니다', '2026년 12월 28일 스토어가 알려 주는'],
  },
  en: {
    row: ['does not store the value the store gives', 'adult, 13 to 17, under 13, or not confirmed', 'age category assigned by the App', 'whether a guardian approval is pending or was declined (the App does not distinguish the two)', 'the time after which the App may check again', 'not sent to our servers, advertisers or analytics tools', 'may be included in your device’s own backups', '(from the update after app version 1.0.16)'],
    text: ['Starting with the update after app version 1.0.16,', 'in some regions where the law requires it', 'In other regions, the App does not request it', 'Depending on your region and store settings, the store may provide your age range right away or ask first whether to share it', 'works the same whatever the result, including when no age range is shared', 'used only to comply with the law'],
    kept: ['Result of the age range check (on your device): Until the user deletes the App at the latest', 'may change or remove it', '“Delete all data” in the App does not remove it'],
    page: ['processed only on your device, and we do not receive them', 'On December 28, 2026, we added'],
  },
  ja: {
    row: ['ストアから受け取った値は保存しません', '成人、13〜17歳、13歳未満、未確認', 'アプリが判定した年齢区分', '保護者の承認待ち、または承認されなかった状態かどうか（両者は区別しません）', '再び確認できる時刻だけ', 'サーバー・広告会社・分析ツールへ送信することはありません', '端末自体のバックアップ（iCloudバックアップなど）に含まれることがあります', 'バージョン1.0.16の次のアップデートから'],
    text: ['バージョン1.0.16の次のアップデートから', '法律で求められる一部の地域では', 'それ以外の地域では年齢層を要求しません', '地域やストアの設定によって、ストアが年齢層をそのまま知らせることも、アプリに知らせるかどうかを先にたずねることもあります', '年齢層が知らされなかった場合も含め、確認の結果にかかわらず、アプリのすべての機能を同じように使えます', '法律を守るためだけに使います'],
    kept: ['年齢層の確認結果（端末内）: 遅くともユーザーがアプリを削除するまで', '消去されたりすることがあります', '「すべてのデータを削除」では消去されません'],
    page: ['本アプリが端末の中だけで扱い、当社は受け取りません', '2026年12月28日、ストアが知らせる'],
  },
};
test('pipi-log: every language states the store age check and that nothing in the app changes with it', () => {
  const label = /연령대|Age range|年齢層/;
  for (const [lang, path] of pages('pipi-log')) {
    const html = source(path), plain = part => part.replace(/<[^>]+>/g, '');
    const one = (tag, extra = () => true) => {
      const found = [...html.matchAll(new RegExp(`<${tag}>[\\s\\S]*?</${tag}>`, 'g'))].map(m => plain(m[0])).filter(extra);
      assert.equal(found.length, 1, `${path}: <${tag}> 하나`);
      return found[0];
    };
    const parts = {
      row: one('tr', t => label.test(t)),
      text: one('p', t => t.includes(log[lang].text[0])),
      kept: one('li', t => t.includes(log[lang].kept[0])),
      page: plain(html),
    };
    for (const [part, phrases] of Object.entries(log[lang])) for (const phrase of phrases) assert.ok(parts[part].includes(phrase), `${path} ${part}: ${phrase}`);
    assert.match((html.match(/<p class="legal-date">.*<\/p>/)?.[0] ?? '').replace(/<[^>]+>/g, ' '), EFFECTIVE, `${path}: 머리말 수정일`);
    assert.ok(!parts.page.includes(limits[lang][0]) && !analytics[lang].test(parts.page), `${path}: 이 앱에 없는 광고·통계 제한`);
  }
});

// 하늘멍은 광고·분석·결제가 없어 확인 결과로 달라지는 것이 없다. 그래서 제한 문장 대신 '똑같이 작동한다'를 적는다.
test('pipi-sky: every language states the age check, what stays on the device and that nothing changes', () => {
  const phrases = {
    ko: ['일부 지역에서만 생기는 연령 확인 결과', '18세 이상, 13~17세, 13세 미만, 확인되지 않음 중 하나', '운영자나 다른 곳으로 보내지 않습니다', '연령대를 알려 주지 않아도 앱은 똑같이 작동합니다', '위의 연령대 확인 말고는'],
    en: ['an age check result, created only in some regions', '18 or over, 13 to 17, under 13, or not confirmed', 'does not send it to us or anyone else', 'works the same whatever the result', 'apart from the age range check above'],
    ja: ['一部の地域でのみ作成される年齢確認の結果', '18歳以上、13〜17歳、13歳未満、未確認のいずれか', '運営者やその他の第三者に送信しません', '年齢層を知らせない場合も、アプリは同じように使えます', '上記の年齢層の確認を除き'],
  };
  for (const [lang, path] of pages('pipi-sky')) {
    const text = read(path);
    for (const phrase of phrases[lang]) assert.ok(text.includes(phrase), `${path}: ${phrase}`);
    assert.match(source(path).match(/<p class="legal-date">.*<\/p>/)?.[0] ?? '', /2027년 1월 1일|January 1, 2027|2027年1月1日/, `${path}: 머리말 시행일`);
  }
});

// 한 폭: 확인 결과로 달라지는 화면이 없고, 결과를 백업에서 빼며, 인터넷 권한이 없는 앱이라 문장이 다르다.
// 어느 칸에서 무엇을 말하는지까지 본다: 같은 말이 다른 곳에 있어도, 뜻이 반대로 바뀌어도 걸리도록 문장째 맞춘다.
const hanpok = {
  ko: {
    row: ['연령대(일부 지역)',
      '스토어가 알려 주는 연령대. 스토어가 준 값은 저장하지 않으며, 기기에는 앱이 분류한 연령 구분(성인, 13~17세, 13세 미만, 확인되지 않음), 보호자 승인 표시(18세 미만으로 분류되고, Google Play가 앱의 중대한 변경에 대해 보호자의 승인 대기나 거절을 알린 경우에만 켜짐), 다시 확인할 수 있는 시각만 남음',
      '법이 요구하는 일부 지역에서만 앱이 기기 안에서 확인함(앱 버전 1.3.4부터). 회사 서버, 광고사, 분석 도구를 비롯해 누구에게도 보내지 않으며, 확인 결과로 달라지는 화면이나 기능은 없음'],
    kept: "연령대 확인 결과: 이용자가 앱을 삭제할 때까지. 그 전이라도 연령대 확인이 필요한 지역이 아닌 것이 확인되면 앱이 지웁니다. '확인되지 않음'은 바로, 연령 구분은 스토어에서 받은 지 12개월이 지난 뒤에 지웁니다. 다시 확인할 때 공유를 거절했다면 그보다 늦게 지울 수 있습니다.",
    records: "한 폭과 엽서 기록: 이용자가 해당 한 폭이나 엽서의 기록을 지우거나 앱을 삭제할 때까지. '1년 뒤 다시 받기'를 위해 남긴 사본은 제8조를 따릅니다.",
    settings: '앱 설정: 이용자가 앱을 삭제할 때까지.',
    purpose: '연령대 확인(일부 지역): 법이 요구하는 일부 지역에서만, 스토어(Google Play 또는 App Store)가 알려 주는 연령대를 확인합니다. 연령 관련 법을 지키는 데만 씁니다(앱 버전 1.3.4부터).',
    short: '법이 요구하는 일부 지역에서는 스토어가 알려 주는 연령대를 기기 안에서 확인하며, 그 결과로 달라지는 화면이나 기능은 없습니다.',
    backup: '연령대 확인 결과는 백업에서 빠지도록 표시해 둡니다.',
    network: '앱은 네트워크를 전혀 사용하지 않습니다.',
    store: '연령대 확인이 필요한 지역인지 앱이 물으면, 기기의 Google Play나 iOS가 답을 찾기 위해 스스로 인터넷에 연결할 수 있습니다.',
    ask: '스토어의 연령대 확인 창: 권한은 아니지만, 법이 요구하는 일부 지역에서는 스토어가 연령대를 앱에 알려 줄지 묻는 창을 띄울 수 있습니다(앱 버전 1.3.4부터). 알려 주지 않아도 모든 기능을 그대로 이용할 수 있습니다.',
    gone: '기기 안의 정보: 저장한 한 폭을 지우거나 엽서의 날을 비우면 앱에 저장된 기록에서 즉시 삭제됩니다(그 기록에 쓰인 직접 만든 작품은 아래를 따릅니다). 1년 뒤 다시 받기를 고른 엽서는 그때 보낼 사본이 따로 남으며, 기록을 고칠 때 바꾼 내용으로 받기를 고르면 그 날의 내용만 바뀝니다. 그 변경으로 사본에 남는 기록이 없어지면, 한 번 더 확인한 뒤 예약과 사본을 지웁니다. 다시 받기를 취소하면 사본을 지웁니다. 돌아온 뒤에는 이용자가 그 사본을 지우거나 다음 사본이 도착할 때까지 남습니다. 엽서의 날을 모두 비우면 사본도 함께 지웁니다. 보내려고 만든 그림과 기록 파일의 임시 사본은 제2조에 적은 대로 지워지고, 사진 앱에 저장했거나 다른 곳에 저장하거나 보낸 그림과 기록 파일은 그곳에 남으므로 이용자가 직접 지워야 합니다. 앱을 삭제하면 앱의 모든 데이터가 기기에서 삭제됩니다. 기기 백업에 들어 있는 사본은 제3조를 참고해 주세요.',
    own: 'Apple과 Google이 자체적으로 처리하는 정보(다운로드, 이용자의 연령대, 이용자가 동의한 오류 보고 등)에는 각 회사의 개인정보처리방침이 적용됩니다.',
    head: '시행일: 2026년 12월 31일', since: '2026년 12월 31일부터 적용됩니다', change: '2026년 12월 28일 연령대 확인 반영',
  },
  en: {
    row: ['Age range (some regions)',
      "The age range that the store provides. The App does not store the value the store gives. Only the age category assigned by the App (adult, 13 to 17, under 13, or not confirmed), a guardian approval flag (turned on only if you are categorized as under 18 and Google Play reports that a guardian's approval of a significant change to the App is pending or declined), and the time from which it may check again stay on your device",
      'Checked by the App on your device, only in some regions where the law requires it (from app version 1.3.4). Not sent to anyone, including our servers, advertisers or analytics tools; no screen or feature changes with the result'],
    kept: 'Result of the age range check: until you uninstall the App. The App removes it earlier once it learns that you are not in a region where the check is required: "not confirmed" at once, and an age category after 12 months have passed since the store gave it, or later if you declined to share when the App checked again.',
    records: "Your scrolls and week cards: until you delete the scroll or a card's day, or uninstall the App. The copy kept when you ask for a postcard again in a year follows Section 8.",
    settings: 'App settings: until you uninstall the App.',
    purpose: 'Age range check (some regions): only in some regions where the law requires it, the App checks the age range that the store (Google Play or the App Store) provides. This is used only to comply with age-related laws (from app version 1.3.4).',
    short: 'In some regions where the law requires it, the App checks on your device the age range your app store provides; no screen or feature changes with the result.',
    backup: 'The result of the age range check is marked to be left out of backups.',
    network: 'The App does not use the network at all.',
    store: 'When the App asks whether you are in a region where the age range check is required, however, Google Play or iOS on your device may connect to the internet on its own to find the answer.',
    ask: 'The store\'s age range prompt: this is not a permission, but in some regions where the law requires it, the store may ask whether to share your age range with the App (from app version 1.3.4). Every feature stays available without sharing it.',
    gone: 'On your device: deleting a saved scroll, or emptying a card\'s day, removes it from the App\'s saved files immediately (for a handmade piece used in it, see below). If you asked for a postcard again in a year, a separate copy is kept for it. If you edit a day and choose to use the change, only that day changes in the copy. If that would leave the copy with no days, the App deletes the request and the copy only if you confirm again. Canceling the request deletes the copy. Once it has come back, the copy stays until you delete it or the next one arrives. Emptying every day of the card deletes the copies too. Pictures made for sharing and the temporary copy of a records file are removed as described in section 2. Pictures and records files you saved or sent elsewhere stay where you put them, for you to delete. Uninstalling the App removes all App data from the device. For copies in device backups, see section 3.',
    own: 'Information that Apple and Google handle on their own (such as downloads, your age range and crash reports you agree to share) is governed by their privacy policies.',
    head: 'Effective Date: December 31, 2026', since: 'effective as of December 31, 2026', change: 'updated December 28, 2026 for the age range check',
  },
  ja: {
    row: ['年齢層(一部の地域)',
      'ストアが提供する年齢層。ストアから受け取った値は保存せず、端末に残るのは、本アプリが判定した年齢区分(成人、13〜17歳、13歳未満、未確認)、保護者の承認に関する表示(18歳未満と判定され、本アプリの重要な変更について保護者の承認待ちまたは拒否をGoogle Playが知らせた場合にのみオンになる)、再び確認できるようになる時刻のみ',
      '法律で求められる一部の地域でのみ、本アプリが端末内で確認する(アプリのバージョン1.3.4から)。当社のサーバー、広告会社、分析ツールを含め、誰にも送信しない。確認の結果によって画面や機能が変わることはない'],
    kept: '年齢層の確認結果：本アプリを削除するまで。それより前でも、年齢層の確認が必要な地域ではないとわかると、本アプリが消去します。「未確認」はすぐに、年齢の区分はストアから受け取って12か月が過ぎた後に消去します。再び確認したときに共有を断った場合は、それより遅くなることがあります。',
    records: '一幅と絵はがきの記録：利用者がその一幅や絵はがきの記録を削除するか、本アプリを削除するまで。一年後にもう一度受け取るために残したコピーは第8条に従います。',
    settings: 'アプリ設定：利用者が本アプリを削除するまで。',
    purpose: '年齢層の確認(一部の地域)：法律で求められる一部の地域でのみ、ストア(Google PlayまたはApp Store)が提供する年齢層を確認します。年齢に関する法律を守るためだけに使います(アプリのバージョン1.3.4から)。',
    short: '法律で求められる一部の地域では、ストアが提供する年齢層を端末内で確認しますが、その結果によって画面や機能が変わることはありません。',
    backup: '年齢層の確認結果は、バックアップから除外するよう設定しています。',
    network: '本アプリはネットワークを一切使用しません。',
    store: '年齢層の確認が必要な地域かどうかを本アプリが尋ねると、端末のGoogle PlayまたはiOSが、答えを調べるために自らインターネットに接続することがあります。',
    ask: 'ストアによる年齢層の確認画面：権限ではありませんが、法律で求められる一部の地域では、年齢層を本アプリに共有するかをストアが尋ねる画面が表示されることがあります(アプリのバージョン1.3.4から)。共有しなくても、すべての機能をそのまま利用できます。',
    gone: '端末内の情報：保存した一幅を削除するか、絵はがきの日を空にすると、本アプリに保存された記録から直ちに削除されます(その記録で使っている手作りの作品は下記に従います)。一年後にもう一度受け取ることを選んだ絵はがきは、そのときに届けるコピーが別に残り、記録を直すときに変更後の内容で受け取ることを選ぶと、その日の内容だけが変わります。その変更でコピーに記録が残らなくなる場合は、もう一度確認したうえで、予約とコピーを削除します。受け取りを取り消すと、コピーは削除されます。届いた後は、利用者がそのコピーを削除するか、次のコピーが届くまで残ります。絵はがきの日をすべて空にすると、コピーも一緒に削除されます。送るために作った絵と記録ファイルの一時的なコピーは第2条のとおり削除されます。写真やほかの場所に保存または送信した絵と記録ファイルはその場所に残るため、利用者が削除してください。本アプリを削除すると、本アプリのすべてのデータが端末から削除されます。端末のバックアップに含まれるコピーについては第3条をご覧ください。',
    own: 'AppleとGoogleが独自に取り扱う情報(ダウンロード、利用者の年齢層、利用者が同意したエラー報告など)には、各社のプライバシーポリシーが適用されます。',
    head: '施行日：2026年12月31日', since: '2026年12月31日から施行します', change: '2026年12月28日に年齢層の確認を反映',
  },
};
const plain = html => html.replace(/<[^>]+>/g, '').trim();
// 사람이 보는 그대로(지어진 페이지)를 본다. 0번은 제1조 앞(머리말과 요약), n번은 제n조.
const decode = text => text.replace(/&quot;|&#34;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&amp;/g, '&');
const sections = path => {
  const html = readFileSync(new URL(`../dist/${path}/privacy/index.html`, import.meta.url), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
  const from = html.search(/<p class="legal-date"/), page = html.slice(from, html.indexOf('</main>', from));
  assert.ok(from > 0 && page.length > 5000, `${path}: 본문`);
  assert.ok(!/<template|<details|\shidden\b|display:\s*none|visibility:\s*hidden/i.test(page), `${path}: 본문에 가린 내용이 없다`);
  return decode(page).split(/<h2[^>]*>/);
};
const list = html => [...html.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map(m => plain(m[1]));
const title = item => item.split(/[:：]/)[0];
test('gathering-scroll: every language states the store age check, what stays on the device and when it goes', () => {
  for (const [lang, path] of pages('gathering-scroll')) {
    const at = sections(path), want = hanpok[lang],
      // 그 제목의 항목은 하나뿐이고, 문장째 같다
      only = (n, part) => assert.deepEqual(list(at[n]).filter(i => title(i) === title(want[part])), [want[part]], `${path} ${n}: ${part}`),
      once = (n, part) => assert.equal(plain(at[n]).split(want[part]).length, 2, `${path} ${n}: ${part}`);
    assert.equal(plain(at[0].match(/<p class="legal-date"[^>]*>.*?<\/p>/)[0]), want.head, `${path}: 머리말 시행일`);
    once(0, 'short');
    only(1, 'purpose');
    once(2, 'network'); once(2, 'store');
    const rows = [...at[2].matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map(m => [...m[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map(c => plain(c[1])));
    assert.deepEqual(rows.filter(r => r[0] === want.row[0]), [want.row], `${path} 2: 표의 연령대 행`);
    for (const part of ['records', 'settings', 'kept']) only(3, part);
    once(3, 'backup');
    once(5, 'own');
    assert.ok(!/App Store/.test(plain(at[5])), `${path} 5: 배포하는 스토어를 단정하지 않는다`);
    only(7, 'ask'); only(8, 'gone');
    once(15, 'since'); once(15, 'change');
  }
});

// 혈압 기록: 사용 통계는 기본 꺼짐(동의)이라, 켰더라도 연령 확인 결과가 앞선다는 것까지 적는다. 기록과 다른 기능은 막지 않는다.
// 표 행·설명 문단·보관 기간을 따로 보아, 한 곳에서 빠져도 다른 곳의 문구로 통과하지 않게 한다.
// 근거: pipi-bp #32 lib/domain/analytics/app_analytics.dart, data_section.dart(모두 지우기는 연령 확인 결과를 지우지 않는다).
const bp = {
  ko: {
    row: ['스토어가 준 값은 저장하지 않으며', '연령대(일부 지역)', 'Google Play 또는 App Store가 알려 주는 연령대', stored.ko[0], '보호자 승인을 기다리거나 거절된 상태인지(둘을 구분하지 않음)', stored.ko[2], '법이 요구하는 일부 지역에서만', '앱 버전 1.1.4부터', '회사 서버·광고사·분석 도구로 보내지 않음', '기기 자체의 백업에는 포함될 수 있음'],
    text: ['앱 버전 1.1.4부터, 법이 요구하는 일부 지역에서는', '혈압 기록을 비롯한 앱의 모든 기능을 그대로 쓸 수 있습니다', ...limits.ko.slice(0, 3), '사용 통계 보내기를 켰더라도 이용 통계(Firebase Analytics)를 켜지 않으며, 이미 켜져 있었다면 끕니다', '스토어가 연령대를 앱에 알려 줄지 물을 수 있으며', '다른 지역으로 옮겨도 이 제한이 1년 정도 이어질 수 있습니다'],
    kept: ['연령대 확인 결과(기기 안): 늦어도 이용자가 앱을 삭제할 때까지', "'모든 데이터 지우기'로는 지워지지 않습니다", '다시 확인하면 바뀌거나 지워질 수 있으며'],
    page: ['최종 수정: 2026년 12월 29일', '2026년 12월 29일 — 일부 지역의 스토어 연령대 확인', '위젯 표시 정보, 연령대 확인 결과(일부 지역)가', '일부 지역에서는 연령대 확인 결과)가', 'Pro 구매 여부, 연령대 확인 결과(일부 지역)는 남습니다', '앱에 표시되지 않으며, 앱을 삭제하면 지워집니다'],
  },
  en: {
    row: ['does not store the value the store gives', 'Age range (some regions)', 'The age range that Google Play or the App Store provides', stored.en[0], 'whether a guardian approval is pending or was declined (the App does not distinguish the two)', stored.en[2], 'only in some regions where the law requires it', 'from app version 1.1.4', 'Not sent to our servers, advertisers or analytics tools', "may be included in your device's own backups"],
    text: ['Starting with app version 1.1.4, in some regions where the law requires it', 'including logging your readings, stays available without sharing it', ...limits.en.slice(0, 3), 'stay off even if you turned on "Share usage statistics", and are turned off if they were already on', 'The store may ask whether to share your age range', 'this limit may continue for about a year even if you move to another region'],
    kept: ['Result of the age range check (on your device): until you delete the App at the latest', '"Delete all data" in the App does not remove it', 'A later check may change or remove it'],
    page: ['Last updated: December 29, 2026', 'December 29, 2026 — added the store age range check', 'widget content and, in some regions, the result of the age range check are included', 'settings and, in some regions, the result of the age range check) is included', 'your Pro purchase and, in some regions, the result of the age range check remain', 'is not shown in the App and is removed when you delete the App'],
  },
  ja: {
    row: ['ストアから受け取った値は保存せず', '年齢層(一部の地域)', 'Google PlayまたはApp Storeが知らせる年齢層', stored.ja[0], '保護者の承認待ち、または承認されなかった状態かどうか(両者は区別しない)', stored.ja[2], '法律で求められる一部の地域でのみ', 'バージョン1.1.4から', '当社のサーバー・広告会社・分析ツールには送信しない', '端末自体のバックアップに含まれることがある'],
    text: ['バージョン1.1.4から、法律で求められる一部の地域では', '血圧の記録を含むアプリのすべての機能をそのまま利用できます', ...limits.ja.slice(0, 3), '「利用統計を送信」をオンにしていても、利用統計(Firebase Analytics)を有効にせず、すでに有効だった場合は停止します', '知らせるかどうかをストアがたずねることがありますが', '別の地域に移っても、この制限が1年ほど続くことがあります'],
    kept: ['年齢層の確認結果(端末内)：遅くともアプリを削除するまで', '「すべてのデータを削除」では消去されません', '再び確認すると変わったり消去されたりすることがあります'],
    page: ['最終更新日：2026年12月29日', '2026年12月29日 — 一部の地域におけるストアの年齢層の確認', 'ウィジェットの表示情報、年齢層の確認結果(一部の地域)が', '一部の地域では年齢層の確認結果)が', 'Proの購入の有無、年齢層の確認結果(一部の地域)は残ります', 'アプリに表示されず、アプリを削除すると消去されます'],
  },
};
test('pipi-bp: every language states the store age check and that it overrides the usage statistics switch', () => {
  for (const [lang, path] of pages('pipi-bp')) {
    const html = source(path), text = part => part.replace(/<[^>]+>/g, '');
    const one = (tag, phrase) => {
      const found = [...html.matchAll(new RegExp(`<${tag}>[\\s\\S]*?</${tag}>`, 'g'))].map(m => text(m[0])).filter(t => t.includes(phrase));
      assert.equal(found.length, 1, `${path}: <${tag}> 하나 — ${phrase}`);
      return found[0];
    };
    const parts = { row: one('tr', bp[lang].row[0]), text: one('p', bp[lang].text[0]), kept: one('li', bp[lang].kept[0]), page: text(html) };
    for (const [part, phrases] of Object.entries(bp[lang])) for (const phrase of phrases) assert.ok(parts[part].includes(phrase), `${path} ${part}: ${phrase}`);
    // 이 앱에는 광고도 추적도 없다. 다른 앱의 광고·추적 제한 문장을 옮겨 적으면 사실과 달라진다.
    assert.doesNotMatch(parts.text, /AdMob|추적|tracking|トラッキング/, `${path}: 이 앱에 없는 광고·추적 제한`);
  }
});
