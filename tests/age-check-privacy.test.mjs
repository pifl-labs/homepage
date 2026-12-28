import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// 스토어 연령대 확인을 적은 방침 5개(단어장·디데이·물시계·한글 항해·가계부).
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
// version = 연령 확인이 들어간 공개 버전, after = 아직 공개 전이라 '이 공개본 다음 업데이트부터'로 적은 앱.
const apps = [
  { app: 'pipi-words', version: '1.1.5' },
  { app: 'pipi-dday', version: '2.0.4' },
  { app: 'pipi-tide', version: '1.4.2', locales: ['en', 'ko'] },
  { app: 'pipi-word-voyage', after: '1.5.2', analytics: true, only: { ko: '광고를 보고 힌트를 열 수는 없으며', en: 'cannot reveal hints by watching an ad', ja: '広告を見てヒントを解放することはできません' } },
  { app: 'pipi-spend', after: '1.0.0', analytics: true, only: { ko: 'Pro를 구매해야', en: 'only by buying Pro', ja: 'Proを購入した場合にのみ' } },
];
const since = {
  ko: a => (a.version ? `앱 버전 ${a.version}부터` : `앱 버전 ${a.after} 다음 업데이트부터`),
  en: a => (a.version ? `app version ${a.version}` : `the update after app version ${a.after}`),
  ja: a => (a.version ? `バージョン${a.version}から` : `バージョン${a.after}の次のアップデートから`),
};
const analytics = { ko: /추적 허용 요청, [^.]*(?:사용 통계|이용 분석)/, en: /the tracking request and [^.]*(?:usage statistics|app analytics)/, ja: /トラッキング許可のリクエスト、[^。]*(?:利用統計|利用分析)/ };

for (const a of apps) test(`${a.app}: every language states the store age check, what stays on the device and what is turned off`, () => {
  for (const [lang, path] of pages(a.app, a.locales)) {
    const text = read(path);
    for (const phrase of [...stored[lang], ...limits[lang], since[lang](a), ...(a.only ? [a.only[lang]] : [])]) assert.ok(text.includes(phrase), `${path}: ${phrase}`);
    // 변경 조항에도 같은 날짜가 있어 머리말 시행일은 따로 본다.
    assert.match((source(path).match(/<p class="legal-date">.*<\/p>/)?.[0] ?? '').replace(/<[^>]+>/g, ' '), EFFECTIVE, `${path}: 머리말 시행일`);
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

// 한 폭: 확인 결과로 달라지는 화면이 없고, 결과를 백업에서 빼며, 인터넷 권한이 없는 앱이라 문장이 다르다.
// 어느 칸에서 무엇을 말하는지까지 본다: 같은 말이 다른 곳에 있어도, 뜻이 반대로 바뀌어도 걸리도록 문장째 맞춘다.
const hanpok = {
  ko: {
    row: ['연령대(일부 지역)',
      '스토어가 알려 주는 연령대. 스토어가 준 값은 저장하지 않으며, 기기에는 앱이 분류한 연령 구분(성인, 13~17세, 13세 미만, 확인되지 않음), 보호자의 승인을 받지 못한 상태인지(대기 또는 거절), 다시 확인할 수 있는 시각만 남음',
      '법이 요구하는 일부 지역에서만 앱이 기기 안에서 확인함(앱 버전 1.3.4부터). 회사 서버, 광고사, 분석 도구를 비롯해 누구에게도 보내지 않으며, 확인 결과로 달라지는 화면이나 기능은 없음'],
    kept: "연령대 확인 결과: 이용자가 앱을 삭제할 때까지. 그 전이라도 연령대 확인이 필요한 지역이 아닌 것이 확인되면 앱이 지웁니다. '확인되지 않음'은 바로, 연령 구분은 스토어에서 받은 지 12개월이 지난 뒤에 지웁니다. 다시 확인할 때 공유를 거절했다면 그보다 늦게 지울 수 있습니다.",
    records: "한 폭과 엽서 기록: 이용자가 해당 한 폭이나 엽서의 기록을 지우거나 앱을 삭제할 때까지. '1년 뒤 다시 받기'를 위해 남긴 사본은 제8조를 따릅니다.",
    settings: '앱 설정: 이용자가 앱을 삭제할 때까지.',
    purpose: '연령대 확인(일부 지역): 법이 요구하는 일부 지역에서만, 스토어(Google Play 또는 App Store)가 알려 주는 연령대를 확인합니다. 연령 관련 법을 지키는 데만 씁니다(앱 버전 1.3.4부터).',
    short: '법이 요구하는 일부 지역에서는 스토어가 알려 주는 연령대를 기기 안에서 확인하며, 그 결과로 달라지는 화면이나 기능은 없습니다.',
    backup: '연령대 확인 결과는 백업에서 빠지도록 표시해 둡니다.',
    network: '앱은 네트워크를 전혀 사용하지 않습니다.',
    store: '연령대 확인이 필요한 지역인지 앱이 물으면, 기기의 Google Play나 iOS가 답을 찾기 위해 스스로 인터넷에 연결할 수 있습니다.',
    prompt: '연령대를 앱에 알려 줄지 묻는 창을 띄울 수 있습니다(앱 버전 1.3.4부터). 알려 주지 않아도 모든 기능을 그대로 이용할 수 있습니다.',
    head: '시행일: 2026년 12월 28일', since: '2026년 12월 28일부터 적용됩니다', change: '2026년 12월 28일 연령대 확인 반영',
  },
  en: {
    row: ['Age range (some regions)',
      "The age range that the store provides. The App does not store the value the store gives. Only the age category assigned by the App (adult, 13 to 17, under 13, or not confirmed), whether a guardian's approval is missing (pending or declined), and the time from which it may check again stay on your device",
      'Checked by the App on your device, only in some regions where the law requires it (from app version 1.3.4). Not sent to anyone, including our servers, advertisers or analytics tools; no screen or feature changes with the result'],
    kept: 'Result of the age range check: until you uninstall the App. The App removes it earlier once it learns that you are not in a region where the check is required: "not confirmed" at once, and an age category after 12 months have passed since the store gave it, or later if you declined to share when the App checked again.',
    records: "Your scrolls and week cards: until you delete the scroll or a card's day, or uninstall the App. The copy kept when you ask for a postcard again in a year follows Section 8.",
    settings: 'App settings: until you uninstall the App.',
    purpose: 'Age range check (some regions): only in some regions where the law requires it, the App checks the age range that the store (Google Play or the App Store) provides. This is used only to comply with age-related laws (from app version 1.3.4).',
    short: 'In some regions where the law requires it, the App checks on your device the age range your app store provides; no screen or feature changes with the result.',
    backup: 'The result of the age range check is marked to be left out of backups.',
    network: 'The App does not use the network at all.',
    store: 'When the App asks whether you are in a region where the age range check is required, however, Google Play or iOS on your device may connect to the internet on its own to find the answer.',
    prompt: 'the store may ask whether to share your age range with the App (from app version 1.3.4). Every feature stays available without sharing it.',
    head: 'Effective Date: December 28, 2026', since: 'effective as of December 28, 2026', change: 'updated December 28, 2026 for the age range check',
  },
  ja: {
    row: ['年齢層(一部の地域)',
      'ストアが提供する年齢層。ストアから受け取った値は保存せず、端末に残るのは、本アプリが判定した年齢区分(成人、13〜17歳、13歳未満、未確認)、保護者の承認が得られていない状態か(承認待ちまたは拒否)、再び確認できるようになる時刻のみ',
      '法律で求められる一部の地域でのみ、本アプリが端末内で確認する(アプリのバージョン1.3.4から)。当社のサーバー、広告会社、分析ツールを含め、誰にも送信しない。確認の結果によって画面や機能が変わることはない'],
    kept: '年齢層の確認結果：本アプリを削除するまで。それより前でも、年齢層の確認が必要な地域ではないとわかると、本アプリが消去します。「未確認」はすぐに、年齢の区分はストアから受け取って12か月が過ぎた後に消去します。再び確認したときに共有を断った場合は、それより遅くなることがあります。',
    records: '一幅と絵はがきの記録：利用者がその一幅や絵はがきの記録を削除するか、本アプリを削除するまで。一年後にもう一度受け取るために残したコピーは第8条に従います。',
    settings: 'アプリ設定：利用者が本アプリを削除するまで。',
    purpose: '年齢層の確認(一部の地域)：法律で求められる一部の地域でのみ、ストア(Google PlayまたはApp Store)が提供する年齢層を確認します。年齢に関する法律を守るためだけに使います(アプリのバージョン1.3.4から)。',
    short: '法律で求められる一部の地域では、ストアが提供する年齢層を端末内で確認しますが、その結果によって画面や機能が変わることはありません。',
    backup: '年齢層の確認結果は、バックアップから除外するよう設定しています。',
    network: '本アプリはネットワークを一切使用しません。',
    store: '年齢層の確認が必要な地域かどうかを本アプリが尋ねると、端末のGoogle PlayまたはiOSが、答えを調べるために自らインターネットに接続することがあります。',
    prompt: '年齢層を本アプリに共有するかをストアが尋ねる画面が表示されることがあります(アプリのバージョン1.3.4から)。共有しなくても、すべての機能をそのまま利用できます。',
    head: '施行日：2026年12月28日', since: '2026年12月28日から施行します', change: '2026年12月28日に年齢層の確認を反映',
  },
};
const plain = html => html.replace(/<[^>]+>/g, '').trim();
// 주석으로 가린 것은 없는 것으로 본다. 0번은 제1조 앞(머리말과 요약), n번은 제n조.
const sections = path => source(path).replace(/<!--[\s\S]*?-->/g, '').replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, '').split(/<h2[^>]*>/);
const list = html => [...html.matchAll(/<li>([\s\S]*?)<\/li>/g)].map(m => plain(m[1]));
test('gathering-scroll: every language states the store age check, what stays on the device and when it goes', () => {
  for (const [lang, path] of pages('gathering-scroll')) {
    const at = sections(path), want = hanpok[lang], once = (n, part) => assert.equal(plain(at[n]).split(want[part]).length, 2, `${path} ${n}: ${part}`);
    assert.equal(plain(at[0].match(/<p class="legal-date">.*<\/p>/)[0]), want.head, `${path}: 머리말 시행일`);
    once(0, 'short');
    assert.equal(list(at[1]).filter(i => i === want.purpose).length, 1, `${path} 1: 목적`);
    once(2, 'network'); once(2, 'store');
    const rows = [...at[2].matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map(m => [...m[1].matchAll(/<td>([\s\S]*?)<\/td>/g)].map(c => plain(c[1])));
    assert.deepEqual(rows.filter(r => r[0] === want.row[0]), [want.row], `${path} 2: 표의 연령대 행`);
    for (const part of ['records', 'settings', 'kept']) assert.equal(list(at[3]).filter(i => i === want[part]).length, 1, `${path} 3: ${part}`);
    once(3, 'backup');
    once(7, 'prompt');
    once(15, 'since'); once(15, 'change');
  }
});
