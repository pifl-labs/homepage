/**
 * 낱말항해 '오늘의 퍼즐' 웹판 문구. share 는 앱 번역(app_{ko,en,ja}.arb)과 글자까지 같아야 한다
 * — tests/word-voyage-daily.test.mjs 가 앱 실행값과 대조한다. {…} 자리는 화면 코드가 채운다.
 */
import type { ShareCopy } from '../lib/word-voyage-daily/share.ts';
import type { Lang } from '../lib/word-voyage-daily/types.ts';

export interface WordVoyageDailyCopy {
  readonly share: ShareCopy;
  readonly metaTitle: string;
  readonly metaDesc: string;
  readonly intro: string;
  readonly boardLabel: string;
  readonly wheelLabel: string;
  readonly slot: { readonly found: string; readonly open: string; readonly blank: string };
  readonly found: string;
  readonly hint: string;
  readonly undo: string;
  readonly submit: string;
  readonly coach: string;
  readonly picked: string;
  readonly result: {
    readonly solved: string;
    readonly auto: string;
    readonly bonus: string;
    readonly alreadyFound: string;
    readonly notInStage: string;
    readonly tooShort: string;
  };
  readonly clue: string;
  readonly noHint: string;
  readonly howTitle: string;
  readonly how: readonly string[];
  readonly loading: string;
  readonly loadError: string;
  readonly retry: string;
  readonly noScript: string;
  readonly doneTitle: string;
  readonly time: string;
  readonly duration: { readonly h: string; readonly m: string; readonly s: string; readonly join: string };
  readonly wordsTitle: string;
  readonly bonusTitle: string;
  readonly shareButton: string;
  readonly copied: string;
  readonly copyFailed: string;
  readonly noSpoiler: string;
  readonly next: string;
  readonly newDay: string;
  readonly openToday: string;
  readonly appTitle: string;
  readonly appNote: string;
  readonly about: string;
}

export const wordVoyageDailyCopy: Record<Lang, WordVoyageDailyCopy> = {
  ko: {
    share: {
      appName: '낱말항해',
      title: '오늘의 퍼즐',
      hints: { zero: '힌트 {n}개', one: '힌트 {n}개', other: '힌트 {n}개' },
      bonus: '보너스 {n}개',
    },
    metaTitle: '오늘의 퍼즐 — 낱말항해 웹판 | PiFl Labs',
    metaDesc: '낱말항해의 오늘의 퍼즐을 브라우저에서 바로 풀어 보세요. 글자를 이어 낱말을 만드는 한글 퍼즐 한 판입니다.',
    intro: '글자를 이어 낱말을 만들고 빈칸을 모두 채워 보세요.',
    boardLabel: '찾을 낱말',
    wheelLabel: '글자 휠',
    slot: { found: '찾음: {word}', open: '{n}글자: {pattern}', blank: '빈칸' },
    found: '찾은 낱말',
    hint: '힌트',
    undo: '지우기',
    submit: '확인',
    coach: '글자를 이어 그어 보세요. 하나씩 눌러도 돼요.',
    picked: '고른 글자: {word}',
    result: {
      solved: '{word} — 찾았어요',
      auto: '{word} — 찾았어요. 함께 찾은 낱말: {auto}',
      bonus: '보너스 낱말! {word}',
      alreadyFound: '{word} — 이미 찾은 낱말이에요',
      notInStage: '{word} — 이 퍼즐의 낱말이 아니에요',
      tooShort: '글자를 두 개 이상 골라 주세요',
    },
    clue: '{pattern} — {meaning}',
    noHint: '더 열어드릴 칸이 없어요. 글자를 이어 낱말을 완성해 주세요.',
    howTitle: '푸는 법',
    how: [
      '글자를 누른 채 다음 글자로 그으면 이어지고, 손을 떼면 낱말을 냅니다.',
      '긋기 어려우면 글자를 하나씩 누른 뒤 ‘확인’을 누르세요.',
      '키보드: 방향키로 옮기고 Enter로 고릅니다. 마지막에 고른 글자에서 Enter를 한 번 더 누르면 냅니다. Backspace는 한 글자, Esc는 전부 지웁니다.',
      '빈칸에 없는 낱말도 맞으면 보너스로 셉니다.',
      '힌트는 칸 하나를 열고 그 낱말의 뜻을 보여 줍니다.',
      '진행은 이 브라우저에만 저장되고 앱으로 옮겨지지 않습니다.',
    ],
    loading: '오늘의 판을 가져오는 중이에요.',
    loadError: '퍼즐을 가져오지 못했어요. 연결을 확인하고 다시 시도해 주세요.',
    retry: '다시 시도',
    noScript: '이 퍼즐은 자바스크립트를 켜야 풀 수 있어요.',
    doneTitle: '오늘의 퍼즐 완료!',
    time: '걸린 시간 {time}',
    duration: { h: '{n}시간', m: '{n}분', s: '{n}초', join: ' ' },
    wordsTitle: '찾은 낱말',
    bonusTitle: '보너스 낱말',
    shareButton: '결과 공유',
    copied: '결과를 복사했어요',
    copyFailed: '복사하지 못했어요. 아래 글을 직접 복사해 주세요.',
    noSpoiler: '정답 낱말은 공유 글에 들어가지 않아요.',
    next: '다음 퍼즐까지',
    newDay: '날짜가 바뀌어 새 퍼즐이 열렸어요.',
    openToday: '오늘의 퍼즐 열기',
    appTitle: '앱에서 더 풀기',
    appNote: '앱에는 12개 해역 120개 섬이 있어요. 웹에서 푼 기록은 앱으로 옮겨지지 않아요.',
    about: '낱말항해 소개',
  },
  ja: {
    share: {
      appName: 'ハングル航海',
      title: '今日のパズル',
      hints: { zero: 'ヒントなし', one: 'ヒント{n}回', other: 'ヒント{n}回' },
      bonus: 'ボーナス{n}個',
    },
    metaTitle: '今日のパズル — ハングル航海 Web版 | PiFl Labs',
    metaDesc: 'ハングル航海の「今日のパズル」をブラウザですぐに遊べます。文字をつないで韓国語のことばを作るパズル、一日一問です。',
    intro: '文字をつないで韓国語のことばを作り、空きマスをすべて埋めましょう。',
    boardLabel: '探すことば',
    wheelLabel: '文字ホイール',
    slot: { found: '見つけた: {word}', open: '{n}文字: {pattern}', blank: '空き' },
    found: '見つけたことば',
    hint: 'ヒント',
    undo: '1字消す',
    submit: '決定',
    coach: '文字をなぞってつなぎます。1つずつ押してもOKです。',
    picked: '選んだ文字: {word}',
    result: {
      solved: '{word} — 見つけました',
      auto: '{word} — 見つけました。一緒に見つけたことば: {auto}',
      bonus: 'ボーナスことば！{word}',
      alreadyFound: '{word} — もう見つけたことばです',
      notInStage: '{word} — このパズルのことばではありません',
      tooShort: '文字を2つ以上選んでください',
    },
    clue: '{pattern} — {meaning}',
    noHint: 'これ以上開けるマスがありません。文字をつないでことばを完成させてください。',
    howTitle: '遊び方',
    how: [
      '文字を押したまま次の文字へなぞるとつながり、指を離すと答えになります。',
      'なぞりにくいときは、文字を1つずつ押してから「決定」を押してください。',
      'キーボード: 矢印キーで移動し、Enterで選びます。最後に選んだ文字でもう一度Enterを押すと答えになります。Backspaceで1字、Escですべて消します。',
      '空きマスにないことばも、正しければボーナスとして数えます。',
      'ヒントはマスを1つ開け、そのことばの意味を表示します。',
      '進み具合はこのブラウザだけに保存され、アプリには引き継がれません。',
    ],
    loading: '今日のパズルを読み込んでいます。',
    loadError: 'パズルを読み込めませんでした。接続を確認して、もう一度お試しください。',
    retry: 'もう一度試す',
    noScript: 'このパズルで遊ぶにはJavaScriptを有効にしてください。',
    doneTitle: '今日のパズルクリア！',
    time: 'かかった時間 {time}',
    duration: { h: '{n}時間', m: '{n}分', s: '{n}秒', join: '' },
    wordsTitle: '見つけたことば',
    bonusTitle: 'ボーナスことば',
    shareButton: '結果をシェア',
    copied: '結果をコピーしました',
    copyFailed: 'コピーできませんでした。下の文を直接コピーしてください。',
    noSpoiler: '答えのことばはシェア文に入りません。',
    next: '次のパズルまで',
    newDay: '日付が変わり、新しいパズルが開きました。',
    openToday: '今日のパズルを開く',
    appTitle: 'アプリでもっと遊ぶ',
    appNote: 'アプリには12海域120の島があります。Webの記録はアプリに引き継がれません。',
    about: 'ハングル航海の紹介',
  },
  en: {
    share: {
      appName: 'Hangul Voyage',
      title: 'Daily Puzzle',
      hints: { zero: 'No hints', one: '{n} hint', other: '{n} hints' },
      bonus: 'Bonus {n}',
    },
    metaTitle: 'Daily Puzzle — Hangul Voyage on the web | PiFl Labs',
    metaDesc: 'Play the Hangul Voyage Daily Puzzle in your browser. Link letters to make Korean words, one puzzle a day.',
    intro: 'Link the letters to make Korean words and fill every blank.',
    boardLabel: 'Words to find',
    wheelLabel: 'Letter wheel',
    slot: { found: 'Found: {word}', open: '{n} letters: {pattern}', blank: 'blank' },
    found: 'Words found',
    hint: 'Hint',
    undo: 'Undo',
    submit: 'Enter',
    coach: 'Drag across the letters, or press them one at a time.',
    picked: 'Picked letters: {word}',
    result: {
      solved: '{word} — found',
      auto: '{word} — found. Also completed: {auto}',
      bonus: 'Bonus word! {word}',
      alreadyFound: '{word} — already found',
      notInStage: '{word} — not in this puzzle',
      tooShort: 'Pick at least two letters',
    },
    clue: '{pattern} — {meaning}',
    noHint: 'No tiles left to reveal. Link letters to finish a word.',
    howTitle: 'How to play',
    how: [
      'Press a letter and drag to the next one to link them. Let go to enter the word.',
      'If dragging is hard, press the letters one at a time, then press Enter below the wheel.',
      'Keyboard: move with the arrow keys and pick with Enter. Press Enter again on the last letter you picked to enter the word. Backspace removes one letter, Esc clears all.',
      'Valid words that are not on the board count as bonus words.',
      'A hint opens one tile and shows what that word means.',
      'Progress is saved in this browser only and does not move to the app.',
    ],
    loading: 'Loading today’s puzzle.',
    loadError: 'The puzzle did not load. Check your connection and try again.',
    retry: 'Try again',
    noScript: 'This puzzle needs JavaScript to be turned on.',
    doneTitle: 'Daily puzzle complete!',
    time: 'Time: {time}',
    duration: { h: '{n} hr', m: '{n} min', s: '{n} sec', join: ' ' },
    wordsTitle: 'Words found',
    bonusTitle: 'Bonus words',
    shareButton: 'Share result',
    copied: 'Result copied',
    copyFailed: 'Copying did not work. Please copy the text below yourself.',
    noSpoiler: 'Answer words are never included in the shared text.',
    next: 'Next puzzle in',
    newDay: 'It is a new day, and a new puzzle is open.',
    openToday: 'Open today’s puzzle',
    appTitle: 'More puzzles in the app',
    appNote: 'The app has 120 islands across 12 seas. Results from the web do not move to the app.',
    about: 'About Hangul Voyage',
  },
};
