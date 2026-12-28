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
    assert.match(source(path).match(/<p class="legal-date">.*<\/p>/)?.[0] ?? '', EFFECTIVE, `${path}: 머리말 시행일`);
  }
});
