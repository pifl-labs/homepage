/** 웹판 화면 — 오늘 판을 가져와 놀이·저장·결과를 잇는다. 규칙과 판정은 rules.ts·wheel.ts 에 있다. */
import type { WordVoyageDailyCopy } from '../../data/word-voyage-daily.ts';
import { fill, mountBoard, patternOf } from './board-view.ts';
import { RoundClock } from './clock.ts';
import { dailyIndexFor, epochDayOf, msUntilNextDay, puzzlePath } from './dates.ts';
import { browserStore, loadProgress, progressKey, pruneProgress, saveProgress } from './progress.ts';
import { applyHint, applySubmit, clueWord, hasHintableCell, isCleared, type GameState } from './rules.ts';
import { composeShareText, puzzleLabel, shareSquares, shareStats, shareUrl, summaryOf } from './share.ts';
import type { Lang, Puzzle } from './types.ts';
import { mountWheel } from './wheel-view.ts';

/** 결과 알림이 머무는 시간. 지나면 뜻 단서나 안내로 돌아간다. */
const NOTICE_MS = 2600;
/** 마지막 낱말을 채운 보드를 보여 준 뒤 결과를 연다. */
const CLEAR_PAUSE_MS = 900;

const root = document.querySelector<HTMLElement>('[data-wvd]');
if (root) void open(root);

function part<T extends Element = HTMLElement>(page: HTMLElement, name: string): T {
  const element = page.querySelector<T>(`[data-wvd-${name}]`);
  if (!element) throw new Error(`data-wvd-${name} 이 없다`);
  return element;
}

async function fetchPuzzle(epochDay: number): Promise<Puzzle> {
  const index = dailyIndexFor(epochDay);
  const response = await fetch(puzzlePath(index));
  if (!response.ok) throw new Error(`판 ${index}: HTTP ${response.status}`);
  const puzzle = (await response.json()) as Puzzle;
  if (puzzle.index !== index || !Array.isArray(puzzle.words)) throw new Error(`판 ${index}: 내용이 다르다`);
  return puzzle;
}

async function open(page: HTMLElement): Promise<void> {
  const { lang, copy } = JSON.parse(part(page, 'data').textContent ?? '') as { lang: Lang; copy: WordVoyageDailyCopy };
  // 판은 연 순간의 날짜로 고정한다 — 풀다가 자정을 넘겨도 판이 바뀌지 않는다(앱과 같다).
  const epochDay = epochDayOf(new Date());
  const loading = part(page, 'loading');
  const error = part(page, 'error');
  part(page, 'day').textContent = puzzleLabel(epochDay);
  loading.hidden = false;
  error.hidden = true;
  try {
    const puzzle = await fetchPuzzle(epochDay);
    loading.hidden = true;
    play(page, { lang, copy, epochDay, puzzle });
  } catch (cause) {
    console.warn('오늘의 퍼즐을 가져오지 못했다', cause);
    loading.hidden = true;
    error.hidden = false;
    part(page, 'retry').addEventListener('click', () => void open(page), { once: true });
  }
}

interface Round {
  readonly lang: Lang;
  readonly copy: WordVoyageDailyCopy;
  readonly epochDay: number;
  readonly puzzle: Puzzle;
}

function play(page: HTMLElement, round: Round): void {
  const { copy, epochDay, puzzle } = round;
  const store = browserStore();
  pruneProgress(store, epochDay);
  const saved = loadProgress(store, puzzle, epochDay);
  let state: GameState = saved.state;
  const clock = new RoundClock(() => performance.now(), saved.elapsedMs);
  clock.setHidden(document.hidden);

  const line = part(page, 'line');
  const lineRoom = part(page, 'line-room');
  const lineText = part(page, 'line-text');
  const say = part(page, 'say');
  const count = part(page, 'count');
  const bonusCount = part(page, 'bonus-count');
  const hint = part<HTMLButtonElement>(page, 'hint');
  const board = mountBoard(part(page, 'board'), part(page, 'slots'), puzzle, copy);
  let preview = '';
  let notice = '';
  let noticeTimer = 0;
  /** 글자를 고른 채로 알려야 할 때 — 다음 글자를 고를 때까지 알림을 먼저 보인다. */
  let noticeFirst = false;

  const save = (): void => {
    saveProgress(store, epochDay, { state, elapsedMs: clock.elapsedMs });
  };

  function clueText(): string {
    const word = clueWord(state);
    return word
      ? fill(copy.clue, { pattern: patternOf(word, state, '○'), meaning: puzzle.meanings[round.lang][word.text] })
      : '';
  }

  /** 한 줄 자리의 순서: 잇는 중인 글자 > 방금 결과 > 뜻 단서 > 안내. */
  function renderLine(): void {
    const word = noticeFirst && notice ? '' : preview;
    line.classList.toggle('is-word', word !== '');
    const resting = clueText() || copy.coach;
    lineRoom.textContent = resting;
    lineText.textContent = word || notice || resting;
  }

  function announce(text: string, overWord = false): void {
    say.textContent = text;
    notice = text;
    noticeFirst = overWord;
    window.clearTimeout(noticeTimer);
    noticeTimer = window.setTimeout(() => {
      notice = '';
      renderLine();
    }, NOTICE_MS);
    renderLine();
  }

  function render(): void {
    board.render(state);
    count.textContent = `${copy.found} ${state.solved.size}/${puzzle.words.length}`;
    bonusCount.textContent = state.bonus.size > 0 ? fill(copy.share.bonus, { n: state.bonus.size }) : '\u00a0';
    hint.setAttribute('aria-disabled', String(isCleared(state) || !hasHintableCell(state)));
    renderLine();
  }

  function submit(word: string): void {
    if (isCleared(state)) return;
    const outcome = applySubmit(state, word);
    state = outcome.state;
    save();
    render();
    if (outcome.result === 'solved' || outcome.result === 'cleared') {
      board.pop(word);
      const auto = outcome.autoCompleted.join(', ');
      announce(fill(auto ? copy.result.auto : copy.result.solved, { word, auto }));
      if (outcome.result === 'cleared') finish();
      return;
    }
    if (outcome.result === 'alreadyFound') board.flash(word);
    if (outcome.result === 'notInStage') shake(line);
    announce(fill(copy.result[outcome.result], { word }));
  }

  function finish(): void {
    clock.stop();
    save();
    wheel.destroy();
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.setTimeout(board.wave, calm ? 0 : 320);
    window.setTimeout(() => showResult(page, round, state, clock.elapsedMs, true), calm ? 0 : CLEAR_PAUSE_MS);
  }

  const wheel = mountWheel({
    root: part(page, 'wheel'),
    line: part<SVGPolylineElement>(page, 'chain'),
    undo: part<HTMLButtonElement>(page, 'undo'),
    submit: part<HTMLButtonElement>(page, 'submit'),
    letters: puzzle.letters,
    onTouched: () => clock.start(),
    onPreview: (word, dragging) => {
      // 긋는 동안은 글자가 빠르게 바뀌므로, 하나씩 고를 때만 소리 내어 알린다.
      if (!dragging && word && word !== preview) say.textContent = fill(copy.picked, { word });
      preview = word;
      noticeFirst = false;
      renderLine();
    },
    onSubmit: submit,
    onTooShort: () => announce(copy.result.tooShort, true),
  });

  hint.addEventListener('click', () => {
    if (isCleared(state)) return;
    const opened = applyHint(state);
    if (opened.cell === null) {
      announce(copy.noHint);
      return;
    }
    clock.start();
    state = opened.state;
    save();
    notice = '';
    render();
    say.textContent = clueText();
  });

  document.addEventListener('visibilitychange', () => {
    clock.setHidden(document.hidden);
    if (document.hidden && !isCleared(state)) save();
    if (!document.hidden) checkNewDay(page, epochDay);
  });
  window.addEventListener('pagehide', () => {
    if (!isCleared(state)) save();
  });
  // 같은 판을 다른 탭에서도 열었다 — 뒤처진 상태로 덮어쓰지 않게 그쪽 진행을 받아들인다.
  window.addEventListener('storage', (event) => {
    if (event.key !== progressKey(epochDay) || !event.newValue || isCleared(state)) return;
    const other = loadProgress(store, puzzle, epochDay);
    state = other.state;
    render();
    if (isCleared(state)) {
      wheel.destroy();
      showResult(page, round, state, other.elapsedMs, false);
    }
  });

  render();
  if (isCleared(state)) {
    wheel.destroy();
    showResult(page, round, state, saved.elapsedMs, false);
  }
}

function shake(element: HTMLElement): void {
  element.classList.remove('do-shake');
  void element.offsetWidth;
  element.classList.add('do-shake');
}

/** 연 뒤로 날짜가 바뀌었으면 새 판을 알린다. 풀던 판은 마저 풀 수 있게 그대로 둔다. */
function checkNewDay(page: HTMLElement, epochDay: number): boolean {
  const changed = epochDayOf(new Date()) !== epochDay;
  const notice = part(page, 'newday');
  if (changed && notice.hidden) {
    notice.hidden = false;
    part(page, 'open-today').addEventListener('click', () => window.location.reload());
  }
  return changed;
}

function durationText(elapsedMs: number, { duration }: WordVoyageDailyCopy): string {
  const seconds = Math.floor(elapsedMs / 1000);
  const [h, m, s] = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60];
  return [
    ...(h > 0 ? [fill(duration.h, { n: h })] : []),
    ...(h > 0 || m > 0 ? [fill(duration.m, { n: m })] : []),
    fill(duration.s, { n: s }),
  ].join(duration.join);
}

function wordList(words: readonly string[], meanings: Readonly<Record<string, string>>): HTMLElement[] {
  return words.map((word) => {
    const row = document.createElement('div');
    const term = document.createElement('dt');
    term.lang = 'ko';
    term.textContent = word;
    const meaning = document.createElement('dd');
    meaning.textContent = meanings[word];
    row.append(term, meaning);
    return row;
  });
}

function showResult(page: HTMLElement, round: Round, state: GameState, elapsedMs: number, justCleared: boolean): void {
  const { lang, copy, epochDay, puzzle } = round;
  const summary = summaryOf(epochDay, state);
  part(page, 'time').textContent = fill(copy.time, { time: durationText(elapsedMs, copy) });
  part(page, 'squares').textContent = shareSquares(summary);
  part(page, 'stats').textContent = shareStats(summary, copy.share);
  part(page, 'words').replaceChildren(...wordList(puzzle.words.map(({ text }) => text), puzzle.meanings[lang]));
  part(page, 'bonus').hidden = state.bonus.size === 0;
  part(page, 'bonus-words').replaceChildren(...wordList([...state.bonus], puzzle.meanings[lang]));
  part(page, 'share').addEventListener('click', () =>
    void shareResult(page, copy, composeShareText(summary, copy.share, shareUrl(lang))));
  part(page, 'play').hidden = true;
  part(page, 'hint').hidden = true;
  part(page, 'done').hidden = false;
  // 막 끝냈을 때만 결과로 옮긴다 — 다시 연 페이지에서 초점을 빼앗지 않는다.
  if (justCleared) part(page, 'done-title').focus();
  startCountdown(page, epochDay);
}

async function shareResult(page: HTMLElement, copy: WordVoyageDailyCopy, text: string): Promise<void> {
  const note = part(page, 'share-note');
  const say = part(page, 'say');
  const report = (message: string): void => {
    note.textContent = message;
    say.textContent = message;
  };
  // 손가락으로 쓰는 기기는 공유 창, 나머지는 복사가 빠르다.
  if (typeof navigator.share === 'function' && window.matchMedia('(pointer: coarse)').matches) {
    try {
      await navigator.share({ text });
      return;
    } catch (cause) {
      if (cause instanceof DOMException && cause.name === 'AbortError') return;
    }
  }
  try {
    await navigator.clipboard.writeText(text);
    report(copy.copied);
  } catch {
    const manual = part(page, 'share-text');
    manual.textContent = text;
    manual.hidden = false;
    report(copy.copyFailed);
  }
}

function startCountdown(page: HTMLElement, epochDay: number): void {
  const next = part(page, 'next');
  const two = (n: number): string => String(n).padStart(2, '0');
  const tick = (): void => {
    if (checkNewDay(page, epochDay)) {
      window.clearInterval(timer);
      next.parentElement!.hidden = true;
      return;
    }
    const seconds = Math.ceil(msUntilNextDay(new Date()) / 1000);
    next.textContent = `${two(Math.floor(seconds / 3600))}:${two(Math.floor(seconds / 60) % 60)}:${two(seconds % 60)}`;
  };
  const timer = window.setInterval(tick, 1000);
  tick();
}
