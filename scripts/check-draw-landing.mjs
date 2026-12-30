#!/usr/bin/env node
/** Validate rendered Draw disclosures and keep them scoped to Draw. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { appSlugs, builtAppLandingFiles } from './built-app-pages.mjs';
import { focusWebTrialFor } from '../src/data/focus-web-trial.mjs';
import { wordsWebTrialFor } from '../src/data/words-web-trial.mjs';
import { voyageWebTrialFor } from '../src/data/voyage-web-trial.mjs';
import { legionWebTrialFor } from '../src/data/legion-web-trial.mjs';
import { ddayDateHelpFor } from '../src/data/dday-date-help.mjs';
import { createHash } from 'node:crypto';

const currentPublic = JSON.parse(readFileSync(new URL('../docs/release/homepage-refresh-public-20261117.json', import.meta.url), 'utf8'));
const draw140 = JSON.parse(readFileSync(new URL('../public/archive-draw-140-20261222.json', import.meta.url), 'utf8'));
const drawIOS = draw140.ios;
// The Play receipt and App Store receipt preserve separate publication dates. 2026-12-31: Android moved to 2.0.0 first.
const drawAndroid = JSON.parse(readFileSync(new URL('../public/archive-draw-android-200-20261231.json', import.meta.url), 'utf8')).android;
assert.equal(new URL(drawAndroid.url).searchParams.get('id'),'com.pifl.pipi.draw');
const kstDate = new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(drawIOS.KR.releaseTimestamp));
// Both public apps have the puzzle and the on-device photo filters, so neither is described as one platform's feature.
const puzzle = {ko:'내가 그린 그림은 조각 퍼즐로도 즐길 수 있어요',ja:'描いた絵は、ジグソーパズルにしても遊べます',en:'You can also turn your artwork into a jigsaw puzzle'};
const onePlatformOnly = /iOS에서는 내가 그린|Android의 23종|iOSでは、描いた絵|On iOS, turn your artwork/;
// The first card stays short, so every fact is pinned: styles above, background, line thickness on the result,
// New scene, and restyling of AI pages made from a photo or words only, at one conversion each.
const firstCard = {
  ko:['배경을 넣을지도 정해요','선 굵기는 결과 화면에서 조절해요','‘새 장면’은 자세와 장소를 바꾸고','‘그림체 바꾸기’는 사진·글로 만든 AI 밑그림을 30가지 그림체로 다시 그려요(각각 AI 변환 1회)'],
  ja:['背景を入れるかも決められます','線の太さは結果画面で調整します','「新しい場面」はポーズと場所を変え','「絵柄を変える」は写真やことばでつくったAI下絵を30種の絵柄で描き直します（どちらもAI変換1回）'],
  en:['with or without the background','Set line thickness on the result','“New scene” changes pose and place','“Change style” redraws AI pages (photo or text) in 30 styles (1 AI conversion each)'],
};
// 1.4.0 renamed these screens and buttons; the first-page guide must use the current names.
const renamedControls = /색칠 밑그림|AI 없이 바로|<strong[^>]*>(?:사진에 색칠|변환하기)<\/strong>|ぬりえ下絵(?!（色ぬり前）)|AIなしですぐ|写真にぬる|「変換する」|“Coloring Page”|“Convert”|“Without AI”|“Color a photo”|<span lang="en"[^>]*>(?:Coloring Page|Convert|Without AI|Color a photo)<\/span>/;
// The comic card names both stores; controls removed in 1.2.2 are not advertised.
const comic = {ko:['AI 네컷 만화','iOS와 Android에서 이용할 수 있어요'],ja:['AI 4コマまんが','iOSとAndroidで利用できます'],en:['AI 4-Panel Comics','Available on iOS and Android']};
// Drawing guides and layers are public on Android only: the card and the first-page guide both say so, next to
// what is free, what they need, and the names the app shows (Home card, list title and phone buttons differ by language).
const guideCard = {
  ko:['그리기 가이드','12편을 무료로','AI 변환 횟수도 인터넷도 필요 없어요','레이어','둘 다 Android 앱 2.0부터 쓸 수 있고, iPhone·iPad용은 지금 준비하고 있어요'],
  ja:['お絵かきガイド','12種類を、すべて無料で','AI変換の回数を使わず、インターネットがなくても','レイヤー','どちらもAndroidアプリ2.0以降で使えます。iPhoneとiPadは準備中です'],
  en:['Drawing guides','12 guides, all free','No AI conversions or internet needed','Layers','Both need Android app version 2.0 or later, and are in the works for iPhone and iPad'],
};
const guideSteps = {
  ko:['Android 앱 2.0부터 쓸 수 있고, iPhone·iPad는 준비 중이에요','그리기 시작','이어서 그리기','12편 모두 무료','인터넷 없이도'],
  ja:['Androidアプリ2.0以降で使えます。iPhoneとiPadは準備中です','かき方ガイド','かきはじめる','つづきをかく','12種類すべて無料','インターネットがなくても'],
  en:['in the Android app, version 2.0 or later. It’s in the works for iPhone and iPad','How to draw','Start drawing','Continue drawing','All 12 guides are free','without internet'],
};
const removedControls = /디테일·대비|細かさ・コントラスト|detail, contrast/;
const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const focusCss = readFileSync(new URL('../public/styles-focus-web-trial.css', import.meta.url));
const focusCssUrl = `/styles-focus-web-trial.css?v=${createHash('sha256').update(focusCss).digest('hex').slice(0, 12)}`;
assert.deepEqual(readFileSync(join(dist, 'styles-focus-web-trial.css')), focusCss, 'Focus stylesheet built bytes match source');
const wordsCss = readFileSync(new URL('../public/styles-words-web-trial.css', import.meta.url));
const wordsCssUrl = `/styles-words-web-trial.css?v=${createHash('sha256').update(wordsCss).digest('hex').slice(0, 12)}`;
assert.deepEqual(readFileSync(join(dist, 'styles-words-web-trial.css')), wordsCss, 'Words stylesheet built bytes match source');
const voyageCss = readFileSync(new URL('../public/styles-voyage-web-trial.css', import.meta.url));
const voyageCssUrl = `/styles-voyage-web-trial.css?v=${createHash('sha256').update(voyageCss).digest('hex').slice(0, 12)}`;
assert.deepEqual(readFileSync(join(dist, 'styles-voyage-web-trial.css')), voyageCss, 'Voyage stylesheet built bytes match source');
const legionCss = readFileSync(new URL('../public/styles-legion-landing.css', import.meta.url));
const legionCssUrl = `/styles-legion-landing.css?v=${createHash('sha256').update(legionCss).digest('hex').slice(0, 12)}`;
assert.deepEqual(readFileSync(join(dist, 'styles-legion-landing.css')), legionCss, 'Spinfantry stylesheet built bytes match source');
const ddayCss = readFileSync(new URL('../public/styles-dday-date-help.css', import.meta.url));
const ddayCssUrl = `/styles-dday-date-help.css?v=${createHash('sha256').update(ddayCss).digest('hex').slice(0, 12)}`;
assert.deepEqual(readFileSync(join(dist, 'styles-dday-date-help.css')), ddayCss, 'D-Day stylesheet built bytes match source');
const expected = {
  ko: { note: ['하루 2회 무료', '인터넷', '광고', '선택형 변환권 구매'], styles: ['원본 느낌', '동화풍', '꼬마 캐릭터', '만화풍'], sample: '예시 도안', direct: 'AI 변환 횟수를 쓰지 않는 무료 기능' },
  ja: { note: ['1日2回無料', 'インターネット', '広告', '任意の変換チケット購入'], styles: ['写真らしく', '絵本風', 'ちびキャラ', 'マンガ風'], sample: 'サンプル図案', direct: 'AI変換の回数を使わない無料機能' },
  en: { note: ['2 free AI conversions a day', 'internet required', 'ads', 'optional conversion-ticket purchases'], styles: ['True to Photo', 'Storybook', 'Chibi', 'Digital Comic'], sample: 'Sample page shown', direct: 'This uses no AI conversion credits' },
};
let checked = 0;
for (const [lang, checks] of Object.entries(expected)) {
  const html = readFileSync(join(dist, lang, 'apps/pipi-draw/index.html'), 'utf8');
  assert.ok(!html.includes('styles-focus-web-trial.css'), `${lang}: Focus-only CSS does not leak to Draw`);
  assert.ok(!html.includes('styles-words-web-trial.css'), `${lang}: Words-only CSS does not leak to Draw`);
  assert.ok(!html.includes('styles-voyage-web-trial.css'), `${lang}: Voyage-only CSS does not leak to Draw`);
  assert.ok(!html.includes('styles-legion-landing.css'), `${lang}: Spinfantry-only CSS does not leak to Draw`);
  assert.ok(!html.includes('styles-dday-date-help.css') && !html.includes('data-date-help="dday"'), `${lang}: D-Day help does not leak to Draw`);
  const photoGuides = [...html.matchAll(/<section\b[^>]*id="draw-ja-photo-guide"[^>]*>(.*?)<\/section>/gs)];
  assert.equal(photoGuides.length, lang === 'ja' ? 1 : 0, `${lang}: photo guide is Japanese Draw only`);
  if (lang === 'ja') {
    const guide = photoGuides[0][0];
    assert.match(guide, /aria-labelledby="draw-ja-photo-guide-title"/, 'JA photo guide heading association');
    assert.match(guide, /<h2\b[^>]*id="draw-ja-photo-guide-title"[^>]*>写真選び<\/h2>/, 'JA photo guide exact heading');
    const paragraphs = [...guide.matchAll(/<p\b[^>]*>(.*?)<\/p>/gs)];
    assert.match(guide, /<p\b[^>]*style="text-wrap: balance"[^>]*>/, 'JA guide paragraph uses only local balanced wrapping');
    assert.deepEqual([...guide.matchAll(/style="([^"]*)"/g)].map(match => match[1]), ['text-wrap: balance'], 'JA guide has exactly one local typography declaration');
    assert.deepEqual(paragraphs.map(match => match[1]), ['主役・背景・写真の端を見比べる無料ガイドです。写真は手元に置いたまま読めます。写真の変換機能ではありません。'], 'JA photo guide exact read-only boundary');
    const links = [...guide.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*hreflang="([^"]+)"[^>]*>(.*?)<\/a>/gs)];
    assert.equal((guide.match(/<a\b/g) ?? []).length, 1, 'JA photo guide has only one action');
    assert.equal(links.length, 1, 'JA photo guide has one language-marked link');
    assert.equal(links[0][1], 'https://pipi-worlds.com/ja/guides/photo-to-coloring-outline/', 'JA photo guide exact destination');
    assert.equal(links[0][2], 'ja', 'JA photo guide matching language');
    assert.equal(links[0][3].replace(/<[^>]+>/g, '').trim(), 'ガイドを読む', 'JA photo guide action label');
    assert.doesNotMatch(guide, /<form|<input|<button|<script|<img|<iframe|download=|target=|onclick|type="file"|app-download-note/, 'JA photo guide is a read-only resource, not a conversion/upload demo');
  }
  const notes = [...html.matchAll(/<p\b[^>]*class="app-download-note"[^>]*>(.*?)<\/p>/gs)];
  assert.equal(notes.length, 1, `${lang}: one disclosure near the hero downloads`);
  for (const text of checks.note) assert.ok(notes[0][1].includes(text), `${lang}: missing ${text}`);
  for (const text of [...checks.styles, checks.sample, checks.direct]) assert.ok(html.includes(text), `${lang}: missing ${text}`);
  assert.doesNotMatch(html, /ai_styles\.webp|iPad급|iPad級|iPad-grade|Default · Ink|基本 · インク|웹툰풍|ウェブトゥーン風|Webtoon/);
  assert.equal([...html.matchAll(/class="app-shot"/g)].length, 3);
  assert.ok(html.includes('submission/20261023-1.webp'));
  assert.ok(html.includes('1.2.3 (54)'));
  assert.ok(html.includes('app-media-note'));
  const jsonLd = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)]
    .map((match) => JSON.parse(match[1])).find((value) => value['@type'] === 'SoftwareApplication');
  // One shared version only when both stores publish it; otherwise each platform keeps its own.
  const versionLine = html.match(/class="app-rel-line"[^>]*>(.*?)<\/p>/s)?.[1];
  if (drawIOS.KR.version === drawAndroid.version) {
    assert.equal(jsonLd.softwareVersion, drawIOS.KR.version, 'all checked markets and both platforms share this version');
    assert.ok(versionLine?.includes(`>v${drawIOS.KR.version}</span>`), `${lang}: shared public version`);
  } else {
    assert.equal(jsonLd.softwareVersion, undefined, `${lang}: differing public versions are not collapsed`);
    assert.ok(versionLine?.includes(`iOS v${drawIOS.KR.version}`) && versionLine.includes(`Android v${drawAndroid.version}`), `${lang}: independent public versions`);
  }
  assert.equal((versionLine?.match(/class="app-rel-ver"/g)??[]).length,1);
  for (const text of comic[lang]) assert.ok(html.includes(text), `${lang}: comic card ${text}`);
  assert.doesNotMatch(html, removedControls, `${lang}: no pre-1.2.2 detail/contrast controls`);
  assert.ok(html.includes(puzzle[lang]), `${lang}: puzzle is described for both platforms`);
  assert.doesNotMatch(html, onePlatformOnly, `${lang}: no outdated one-platform limit`);
  const card = html.match(/<div\b[^>]*class="app-features"[^>]*>.*?<p\b[^>]*>(.*?)<\/p>/s)?.[1] ?? '';
  for (const text of [...checks.styles, ...firstCard[lang]]) assert.ok(card.includes(text), `${lang}: first card ${text}`);
  const cards = [...html.matchAll(/<article\b[^>]*class="app-feature"[^>]*>(.*?)<\/article>/gs)].map(match => match[1]);
  assert.equal(cards.length, 5, `${lang}: five feature cards`);
  for (const text of guideCard[lang]) assert.ok(cards[1].includes(text), `${lang}: guide card ${text}`);
  const guideHelp = [...html.matchAll(/<details\b[^>]*>(.*?)<\/details>/gs)].map(match => match[1].replace(/<[^>]+>/g, '')).filter(text => text.includes(guideSteps[lang][0]));
  assert.equal(guideHelp.length, 1, `${lang}: one question about drawing guides`);
  for (const text of guideSteps[lang]) assert.ok(guideHelp[0].includes(text), `${lang}: guide question ${text}`);
  // Five cards: two then three on wide screens, never one card alone on the last row.
  assert.match(html, /\.first-page[^{}]*~\.app-section \.app-features\{grid-template-columns:repeat\(6,minmax\(0,1fr\)\)\}/, `${lang}: five-card layout is built into the page`);
  assert.doesNotMatch(html.replace(/<span class="phrase"[^>]*>|(?<=[^>])<\/span>(?=<span class="phrase")/g, ''), renamedControls, `${lang}: no control names from before 1.4.0`);
  assert.equal(jsonLd.dateModified, [kstDate,drawAndroid.date].sort().at(-1));
  assert.equal(jsonLd.datePublished, undefined);
  for (const file of builtAppLandingFiles(dist, lang, appSlugs)) {
    if (file === join(dist, lang, 'apps', 'pipi-draw', 'index.html')) continue;
    const other = readFileSync(file, 'utf8');
    assert.ok(!other.includes('draw-ja-photo-guide'), `${file}: Japanese Draw guide does not leak`);
    if (!file.includes('/pipi-focus/')) assert.ok(!other.includes('styles-focus-web-trial.css'), `${file}: Focus-only CSS does not leak`);
    if (!file.includes('/pipi-words/')) assert.ok(!other.includes('styles-words-web-trial.css'), `${file}: Words-only CSS does not leak`);
    if (!file.includes('/pipi-word-voyage/') || lang === 'ja') assert.ok(!other.includes('styles-voyage-web-trial.css'), `${file}: Voyage-only CSS does not leak`);
    if (!file.includes('/pipi-legion/')) assert.ok(!other.includes('styles-legion-landing.css') && !other.includes('data-web-trial="legion"'), `${file}: Spinfantry-only demo link and CSS do not leak`);
    if (!file.includes('/pipi-dday/') || lang !== 'ko') assert.ok(!other.includes('styles-dday-date-help.css') && !other.includes('data-date-help="dday"'), `${file}: Korean D-Day-only help does not leak`);
    if(file.includes('/gathering-scroll/')) {
      // Hanpok (gathering-scroll): free, no ads, purchases or account, and Android only.
      const notes=[...other.matchAll(/<p\b[^>]*class="app-download-note"[^>]*>(.*?)<\/p>/gs)];
      assert.equal(notes.length,1,`${file}: one own cost and privacy note`);
      assert.match(notes[0][1],{ko:/광고도, 인앱 결제도, 계정도 없어요/,ja:/広告も、アプリ内課金も、アカウントもありません/,en:/no ads, no in-app purchases and no account/}[lang],`${file}: free with no ads, purchases or account`);
      assert.doesNotMatch(notes[0][1],/iPhone|iOS|App Store/,`${file}: no Apple version is implied`);
      // Group pictures stop at 8 to 12 people depending on the style, postcards arrive in the app, and the headline breaks between its two sentences.
      assert.ok(other.includes({ko:'8~12명까지',ja:'8〜12人まで',en:'8 to 12 people'}[lang]),`${file}: group size limit is stated`);
      assert.match(other.match(/class="app-hero-lede"[^>]*>(.*?)<\/p>/s)[1].replace(/<[^>]+>/g,''),{ko:/앱에 그림엽서/,ja:/アプリに絵はがき/,en:/arrives in the app/}[lang],`${file}: the postcard arrives in the app`);
      assert.equal((other.match(/<h1\b[^>]*class="app-hero-title"[^>]*>(.*?)<\/h1>/s)[1].match(/<br\b/g)??[]).length,1,`${file}: headline line break`);
      for(const text of [checks.note[0],checks.note[3]])assert.ok(!notes[0][1].includes(text),`${file}: Draw-specific conversion claim leaked`);
    } else if(file.includes('/pipi-bp/') || file.includes('/pipi-dream/') || file.includes('/pipi-legion/')) {
      const ownNotes=[...other.matchAll(/<p\b[^>]*class="app-download-note"[^>]*>(.*?)<\/p>/gs)];
      assert.equal(ownNotes.length,1,`${file}: one own factual boundary note`);
      // Legion (물레 군단 / Spinfantry): main game offline, opt-in leaderboards, no ads, and the optional one-time Full Version.
      assert.match(ownNotes[0][1],file.includes('/pipi-bp/')?/Pro/:file.includes('/pipi-legion/')?/(정식판|Full Version|製品版)/:/Android 13/);
      for(const text of [checks.note[0],checks.note[3]])assert.ok(!ownNotes[0][1].includes(text),`${file}: Draw-specific conversion claim leaked`);
      if(file.includes('/pipi-legion/')) {
        const demos=[...other.matchAll(/<div\b[^>]*data-web-trial="legion"[^>]*>(.*?)<\/div>/gs)];
        const trial=legionWebTrialFor({ slug: 'pipi-legion', status: 'live', lang });
        assert.equal(demos.length,1,`${file}: one browser demo entry`);
        const links=[...demos[0][1].matchAll(/<a\b[^>]*href="([^"]+)"[^>]*hreflang="([^"]+)"[^>]*>(.*?)<\/a>/gs)];
        assert.deepEqual(links.map(m=>m.slice(1)),[[trial.href,lang,trial.label]],`${file}: matching-language demo link`);
        assert.equal(demos[0][1].match(/<p\b[^>]*>(.*?)<\/p>/s)?.[1],trial.note,`${file}: exact scope and no-transfer note`);
        assert.ok(other.indexOf('data-store-link=')<demos[0].index && demos[0].index<ownNotes[0].index,`${file}: the demo comes right after the store button`);
        assert.deepEqual([...other.matchAll(/<link\b[^>]*href="(\/styles-legion-landing\.css[^\"]*)"[^>]*>/g)].map(m=>m[1]),[legionCssUrl],`${file}: exact content-versioned stylesheet`);
      }
    } else if(file.includes('/pipi-tide/')) {
      const notes=[...other.matchAll(/<p\b[^>]*class="app-download-note"[^>]*>(.*?)<\/p>/gs)];
      assert.equal(notes.length,1,`${file}: one tide forecast caveat`);
      const expected={
        ko:'예보로 계산한 시각은 참고용이에요. 현장 통제와 안내를 먼저 따르세요.',
        ja:'予報に基づく時刻は目安です。現地の規制や案内を優先してください。',
        en:'Times are estimates based on forecasts. Follow local closures and on-site instructions first.',
      };
      assert.equal(notes[0][1],expected[lang],`${file}: only the local tide forecast caveat`);
    } else if(file.includes('/pipi-spend/')) {
      const ownNote=other.match(/<p\b[^>]*class="app-download-note"[^>]*>(.*?)<\/p>/s)?.[1];
      assert.ok(ownNote, `${file}: Spend must disclose its own cost`);
      assert.match(ownNote,/Pro/);
      for(const text of [checks.note[0],checks.note[3]]) assert.ok(!ownNote.includes(text), `${file}: Draw-specific conversion claim leaked`);
    } else if (file.includes('/pipi-focus/')) {
      // Focus uses the same text-group style, but only for its separate web trial.
      // Keep every other app's no-disclosure guard and all Draw checks unchanged.
      const notes = [...other.matchAll(/<div\b[^>]*class="app-download-note"[^>]*>(.*?)<\/div>/gs)];
      const trial = focusWebTrialFor({ slug: 'pipi-focus', status: 'live', lang });
      assert.equal(notes.length, 1, `${file}: one Focus web trial note`);
      assert.match(notes[0][0], /data-web-trial="focus"/, `${file}: explicit Focus trial marker`);
      assert.equal((other.match(/class="app-download-note"/g) ?? []).length, 1, `${file}: no extra legacy paragraph disclosure`);
      const links = [...notes[0][1].matchAll(/<a\b[^>]*href="([^"]+)"[^>]*hreflang="([^"]+)"[^>]*>(.*?)<\/a>/gs)];
      assert.equal(links.length, 1, `${file}: one Focus trial destination`);
      assert.equal(links[0][1], trial.href, `${file}: matching-locale web timer`);
      assert.equal(links[0][2], lang, `${file}: matching link language`);
      assert.equal(links[0][3], trial.label, `${file}: web trial link label`);
      const paragraphs = [...notes[0][1].matchAll(/<p\b[^>]*>(.*?)<\/p>/gs)];
      assert.equal(paragraphs.length, 1, `${file}: boundary note has its own paragraph`);
      assert.equal(paragraphs[0][1], trial.note, `${file}: exact separate-web and no-transfer disclosure`);
      assert.equal(notes[0][1].replace(links[0][0], '').replace(paragraphs[0][0], '').trim(), '', `${file}: no inline boundary text or other content`);
      const styleLinks = [...other.matchAll(/<link\b[^>]*href="(\/styles-focus-web-trial\.css[^\"]*)"[^>]*>/g)];
      assert.deepEqual(styleLinks.map(match => match[1]), [focusCssUrl], `${file}: exact content-versioned Focus stylesheet`);
      for (const text of [checks.note[0], checks.note[3]]) assert.ok(!notes[0][1].includes(text), `${file}: Draw-specific conversion claim leaked`);
    } else if (file.includes('/pipi-words/')) {
      const notes = [...other.matchAll(/<div\b[^>]*class="app-download-note"[^>]*>(.*?)<\/div>/gs)];
      const trial = wordsWebTrialFor({ slug: 'pipi-words', status: 'live', lang });
      assert.equal(notes.length, 1, `${file}: one Words web sample note`);
      assert.match(notes[0][0], /data-web-trial="words"/, `${file}: explicit Words sample marker`);
      assert.equal((other.match(/class="app-download-note"/g) ?? []).length, 1, `${file}: no extra legacy paragraph disclosure`);
      const links = [...notes[0][1].matchAll(/<a\b[^>]*href="([^"]+)"[^>]*hreflang="([^"]+)"[^>]*>(.*?)<\/a>/gs)];
      assert.equal(links.length, 1, `${file}: one Words sample destination`);
      assert.equal(links[0][1], trial.href, `${file}: matching-locale vocabulary sample`);
      assert.equal(links[0][2], lang, `${file}: matching link language`);
      assert.equal(links[0][3], trial.label, `${file}: web sample link label`);
      const paragraphs = [...notes[0][1].matchAll(/<p\b[^>]*>(.*?)<\/p>/gs)];
      assert.equal(paragraphs.length, 1, `${file}: boundary note has its own paragraph`);
      assert.equal(paragraphs[0][1], trial.note, `${file}: exact separate-web and no-transfer disclosure`);
      assert.equal(notes[0][1].replace(links[0][0], '').replace(paragraphs[0][0], '').trim(), '', `${file}: no inline boundary text or other content`);
      const styleLinks = [...other.matchAll(/<link\b[^>]*href="(\/styles-words-web-trial\.css[^\"]*)"[^>]*>/g)];
      assert.deepEqual(styleLinks.map(match => match[1]), [wordsCssUrl], `${file}: exact content-versioned Words stylesheet`);
      for (const text of [checks.note[0], checks.note[3]]) assert.ok(!notes[0][1].includes(text), `${file}: Draw-specific conversion claim leaked`);
    } else if (file.includes('/pipi-word-voyage/') && lang !== 'ja') {
      const notes = [...other.matchAll(/<div\b[^>]*class="app-download-note"[^>]*>(.*?)<\/div>/gs)];
      const trial = voyageWebTrialFor({ slug: 'pipi-word-voyage', status: 'live', lang });
      assert.equal(notes.length, 1, `${file}: one Voyage web sample note`);
      assert.match(notes[0][0], /data-web-trial="voyage"/, `${file}: explicit Voyage sample marker`);
      assert.equal((other.match(/class="app-download-note"/g) ?? []).length, 1, `${file}: no extra legacy paragraph disclosure`);
      const links = [...notes[0][1].matchAll(/<a\b[^>]*href="([^"]+)"[^>]*hreflang="([^"]+)"[^>]*>(.*?)<\/a>/gs)];
      assert.equal(links.length, 1, `${file}: one Voyage sample destination`);
      assert.equal(links[0][1], trial.href, `${file}: matching-locale Korean word-link examples`);
      assert.equal(links[0][2], lang, `${file}: matching link language`);
      assert.equal(links[0][3], trial.label, `${file}: web sample link label`);
      const paragraphs = [...notes[0][1].matchAll(/<p\b[^>]*>(.*?)<\/p>/gs)];
      assert.equal(paragraphs.length, 1, `${file}: boundary note has its own paragraph`);
      assert.equal(paragraphs[0][1], trial.note, `${file}: exact separate-web and no-transfer disclosure`);
      assert.equal(notes[0][1].replace(links[0][0], '').replace(paragraphs[0][0], '').trim(), '', `${file}: no inline boundary text or other content`);
      const styleLinks = [...other.matchAll(/<link\b[^>]*href="(\/styles-voyage-web-trial\.css[^\"]*)"[^>]*>/g)];
      assert.deepEqual(styleLinks.map(match => match[1]), [voyageCssUrl], `${file}: exact content-versioned Voyage stylesheet`);
      for (const text of [checks.note[0], checks.note[3]]) assert.ok(!notes[0][1].includes(text), `${file}: Draw-specific conversion claim leaked`);
    } else if (file.includes('/pipi-dday/') && lang === 'ko') {
      const notes = [...other.matchAll(/<div\b[^>]*class="app-download-note"[^>]*>(.*?)<\/div>/gs)];
      const help = ddayDateHelpFor({ slug: 'pipi-dday', status: 'live', lang });
      assert.equal(notes.length, 1, `${file}: one Korean date-help note`);
      assert.match(notes[0][0], /data-date-help="dday"/, `${file}: explicit date-help marker`);
      assert.equal((other.match(/class="app-download-note"/g) ?? []).length, 1, `${file}: no additional disclosure`);
      const links = [...notes[0][1].matchAll(/<a\b[^>]*href="([^"]+)"[^>]*hreflang="([^"]+)"[^>]*>(.*?)<\/a>/gs)];
      assert.equal(links.length, 1, `${file}: one exact date-guide link`);
      assert.deepEqual(links[0].slice(1), [help.href, 'ko', help.label], `${file}: exact target, language and label`);
      const paragraphs = [...notes[0][1].matchAll(/<p\b[^>]*>(.*?)<\/p>/gs)];
      assert.equal(paragraphs.length, 1, `${file}: one boundary paragraph`);
      assert.equal(paragraphs[0][1], help.note, `${file}: exact separate-web and transfer boundary`);
      assert.equal(notes[0][1].replace(links[0][0], '').replace(paragraphs[0][0], '').trim(), '', `${file}: no extra content`);
      const styleLinks = [...other.matchAll(/<link\b[^>]*href="(\/styles-dday-date-help\.css[^\"]*)"[^>]*>/g)];
      assert.deepEqual(styleLinks.map(match => match[1]), [ddayCssUrl], `${file}: exact content-hashed stylesheet`);
      for (const text of [checks.note[0], checks.note[3]]) assert.ok(!notes[0][1].includes(text), `${file}: Draw-specific conversion claim leaked`);
    } else assert.doesNotMatch(other, /class="app-download-note"/, `${file}: Draw disclosure leaked`);
  }
  checked++;
}
console.log(`PASS: ${checked} Draw locales — limits, connectivity, optional purchases, current styles, sample provenance, release facts, no other-app leakage.`);
