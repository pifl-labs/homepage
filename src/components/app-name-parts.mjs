/** Explicit, short reading units; not a general Japanese tokenizer.
 * Unknown text remains ordinary prose. Every source code point is retained.
 * ICU segmentation is deliberately not used as a linguistic authority.
 */
const readingUnits = {
  name: ['ポモドーロ', 'タイマー', 'ことばの航海', '韓国語', '単語パズル'],
  category: ['気分日記', '学校の準備', 'クリエイティブ', 'カウントダウン', 'ライフスタイル'],
  tagline: ['向き合う'],
  title: ['しよう', '夢日記', '気分ひとつ、', '絵はがき一枚。', '城門を守る', 'ローグライク', 'ディフェンス'],
  lede: ['確認できます。', 'アプリで。', '端末の中で。', '絵はがき',
    // Spinfantry. A unit takes its particle along, so that no line starts with one.
    'ばあちゃんが', 'ばあちゃんの', 'ばあちゃんと', 'のみこんだ', '魔法使いが', '魔法使いと', 'くい止め', '第1章の', '第1章を', '第1ウェーブの', '第2ウェーブで', '「もう一度！」ですぐに', '打ちおろします。'],
  logLede: ['登録不要。', '日記と写真'],
  drawLede: ['ぬりえ図案', '仕上がり', '主役', '始めましょう。'],
  drawDownloadNote: ['インターネット'],
  storeLabel: ['Google Play', 'App Store', 'で入手'],
};

export function japaneseReadingParts(text, kind) {
  const units = readingUnits[kind] || [];
  const parts = [];
  let cursor = 0;
  while (cursor < text.length) {
    const next = units.map(unit => ({ unit, index: text.indexOf(unit, cursor) }))
      .filter(match => match.index >= 0)
      .sort((a, b) => a.index - b.index || b.unit.length - a.unit.length)[0];
    if (!next) { parts.push({ text: text.slice(cursor), keepWhole: false }); break; }
    if (next.index > cursor) parts.push({ text: text.slice(cursor, next.index), keepWhole: false });
    parts.push({ text: next.unit, keepWhole: true });
    cursor = next.index + next.unit.length;
  }
  return parts;
}

export function japaneseAppNameParts(name) {
  return name.split('：').flatMap((part, i, parts) => {
    const result = japaneseReadingParts(part, 'name');
    const suffix = i < parts.length - 1 ? '：' : '';
    // Keep punctuation with its preceding segment, including empty colon fields.
    if (result.length) result[result.length - 1].text += suffix;
    else if (suffix) result.push({ text: suffix, keepWhole: false });
    return result;
  });
}
