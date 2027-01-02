/** 보드 — 눈으로 보는 칸과, 화면 읽기 프로그램용 낱말 목록. */
import type { WordVoyageDailyCopy } from '../../data/word-voyage-daily.ts';
import { cellKey, hintOnlyCells, pendingCells, revealedCells, type GameState } from './rules.ts';
import type { Cell, Stage, Word } from './types.ts';

/** `{이름}` 자리를 채운다. */
export const fill = (template: string, values: Readonly<Record<string, string | number>>): string =>
  template.replace(/\{(\w+)\}/g, (all, name: string) => String(values[name] ?? all));

/** 아직 못 찾은 낱말의 모양 — 열린 칸은 글자, 나머지는 [blank]. */
export function patternOf(word: Word, state: GameState, blank: string, joiner = ''): string {
  const revealed = revealedCells(state);
  return word.cells.map((cell) => revealed.get(cellKey(cell)) ?? blank).join(joiner);
}

export function mountBoard(board: HTMLElement, slots: HTMLElement, stage: Stage, copy: WordVoyageDailyCopy) {
  const squares = new Map<string, HTMLElement>();
  for (const [row, col] of stage.words.flatMap((word) => word.cells)) {
    const key = cellKey([row, col]);
    if (squares.has(key)) continue;
    const square = document.createElement('span');
    square.className = 'wvd-cell';
    square.lang = 'ko';
    square.style.gridArea = `${row + 1} / ${col + 1}`;
    squares.set(key, square);
  }
  board.style.setProperty('--cols', String(stage.cols));
  board.style.setProperty('--rows', String(stage.rows));
  board.replaceChildren(...squares.values());

  function render(state: GameState): void {
    const revealed = revealedCells(state);
    const hintOnly = hintOnlyCells(state);
    const pending = pendingCells(state);
    for (const [key, square] of squares) {
      square.textContent = revealed.get(key) ?? '';
      square.classList.toggle('is-solved', revealed.has(key) && !hintOnly.has(key));
      square.classList.toggle('is-hint', hintOnly.has(key));
      square.classList.toggle('was-hint', state.hinted.has(key));
      square.classList.toggle('is-pending', pending.has(key));
    }
    slots.replaceChildren(...stage.words.map((word) => {
      const item = document.createElement('li');
      item.textContent = state.solved.has(word.text)
        ? fill(copy.slot.found, { word: word.text })
        : fill(copy.slot.open, { n: word.text.length, pattern: patternOf(word, state, copy.slot.blank, ' ') });
      return item;
    }));
  }

  /** 칸을 차례로 움직인다. 동작 줄이기에서는 CSS 가 애니메이션을 끈다. */
  function animate(cells: readonly Cell[], name: 'pop' | 'flash' | 'wave', stepMs = 60): void {
    cells.forEach((cell, i) => {
      const square = squares.get(cellKey(cell));
      if (!square) return;
      const className = `do-${name}`;
      square.classList.remove('do-pop', 'do-flash', 'do-wave');
      void square.offsetWidth; // 같은 칸을 연달아 움직일 때 다시 시작하게 한다.
      square.style.setProperty('--delay', `${i * stepMs}ms`);
      square.classList.add(className);
      square.addEventListener('animationend', () => square.classList.remove(className), { once: true });
    });
  }

  return {
    render,
    pop: (word: string) => animate(stage.words.find(({ text }) => text === word)?.cells ?? [], 'pop'),
    flash: (word: string) => animate(stage.words.find(({ text }) => text === word)?.cells ?? [], 'flash', 0),
    wave: () => {
      const cells = [...squares.keys()].map((key) => key.split(',').map(Number) as unknown as Cell);
      animate([...cells].sort((a, b) => a[0] + a[1] - (b[0] + b[1])), 'wave', 35);
    },
  };
}
