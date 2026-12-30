/**
 * 판 규칙 — 앱의 game_rules.dart 와 game_state.dart 를 옮긴 순수 함수.
 * 상태는 바꾸지 않고 새로 만든다.
 */
import type { Cell, Stage, Word } from './types.ts';

export type SubmitResult = 'solved' | 'cleared' | 'bonus' | 'alreadyFound' | 'notInStage';

export interface GameState {
  readonly stage: Stage;
  readonly solved: ReadonlySet<string>;
  /** 목표는 아니지만 맞는 낱말 — 보드에는 채우지 않는다. */
  readonly bonus: ReadonlySet<string>;
  /** 힌트로 연 칸 → 음절. 낱말을 푼 뒤에도 남는다(공유의 🟨 판정). */
  readonly hinted: ReadonlyMap<string, string>;
  readonly hintedWord: string | null;
}

export const cellKey = ([row, col]: Cell): string => `${row},${col}`;
const syllablesOf = (word: Word): string[] => word.text.split('');

export function newGame(stage: Stage): GameState {
  return { stage, solved: new Set(), bonus: new Set(), hinted: new Map(), hintedWord: null };
}

export const isCleared = (state: GameState): boolean => state.solved.size === state.stage.words.length;

const unsolvedWords = (state: GameState): Word[] =>
  state.stage.words.filter((word) => !state.solved.has(word.text));

/** 푼 낱말의 칸 → 음절. */
function solvedCells(state: GameState): Map<string, string> {
  const cells = new Map<string, string>();
  for (const word of state.stage.words) {
    if (!state.solved.has(word.text)) continue;
    const syllables = syllablesOf(word);
    word.cells.forEach((cell, i) => cells.set(cellKey(cell), syllables[i]));
  }
  return cells;
}

/** 보드에 보이는 칸 = 힌트 칸 + 푼 낱말의 칸. */
export function revealedCells(state: GameState): Map<string, string> {
  return new Map([...state.hinted, ...solvedCells(state)]);
}

/** 힌트로만 열린 칸 — 직접 푼 칸과 다르게 그린다. */
export function hintOnlyCells(state: GameState): Set<string> {
  const solved = solvedCells(state);
  return new Set([...state.hinted.keys()].filter((key) => !solved.has(key)));
}

/** 칸은 다 드러났지만 아직 찾지 못한 낱말의 칸 — "여기 낱말이 남아 있다"는 표시. */
export function pendingCells(state: GameState): Set<string> {
  const revealed = revealedCells(state);
  return new Set(
    unsolvedWords(state)
      .map((word) => word.cells.map(cellKey))
      .filter((keys) => keys.every((key) => revealed.has(key)))
      .flat(),
  );
}

export function hasHintableCell(state: GameState): boolean {
  const revealed = revealedCells(state);
  return unsolvedWords(state).some((word) => word.cells.some((cell) => !revealed.has(cellKey(cell))));
}

/** 뜻 단서를 보여 줄 낱말 — 마지막 힌트의 낱말을 아직 못 찾았을 때만. */
export function clueWord(state: GameState): Word | null {
  return unsolvedWords(state).find((word) => word.text === state.hintedWord) ?? null;
}

/**
 * 교차 완성 — 푼 낱말들의 칸으로 모든 칸이 덮인 낱말은 함께 찾은 것으로 친다.
 * 가장 긴 낱말은 공짜로 넘어가지 않게 뺀다. 길이가 한 종류뿐인 판에는 지킬 대표 낱말이
 * 없으므로 모두 자동 완성한다. 힌트로만 열린 칸은 세지 않는다.
 */
function crossCompleted(state: GameState): string[] {
  const lengths = state.stage.words.map((word) => word.text.length);
  const longest = Math.max(...lengths);
  const protectLongest = Math.min(...lengths) < longest;
  const covered = solvedCells(state);
  return unsolvedWords(state)
    .filter((word) => !(protectLongest && word.text.length === longest))
    .filter((word) => word.cells.every((cell) => covered.has(cellKey(cell))))
    .map((word) => word.text);
}

export interface SubmitOutcome {
  readonly state: GameState;
  readonly result: SubmitResult;
  readonly autoCompleted: readonly string[];
}

export function applySubmit(state: GameState, word: string): SubmitOutcome {
  const same = (result: SubmitResult): SubmitOutcome => ({ state, result, autoCompleted: [] });
  const isTarget = state.stage.words.some((target) => target.text === word);
  if (!isTarget) {
    if (!state.stage.extraValidWords.includes(word)) return same('notInStage');
    if (state.bonus.has(word)) return same('alreadyFound');
    return { state: { ...state, bonus: new Set([...state.bonus, word]) }, result: 'bonus', autoCompleted: [] };
  }
  if (state.solved.has(word)) return same('alreadyFound');
  const solved = { ...state, solved: new Set([...state.solved, word]) };
  const autoCompleted = crossCompleted(solved);
  const next = { ...solved, solved: new Set([...solved.solved, ...autoCompleted]) };
  return { state: next, result: isCleared(next) ? 'cleared' : 'solved', autoCompleted };
}

/** 힌트 — 가장 짧은 미해결 낱말의 첫 빈칸을 연다. 열 칸이 없으면 cell 이 null. */
export function applyHint(state: GameState): { state: GameState; cell: string | null } {
  const revealed = revealedCells(state);
  const byLength = [...unsolvedWords(state)].sort((a, b) => a.text.length - b.text.length);
  for (const word of byLength) {
    const at = word.cells.findIndex((cell) => !revealed.has(cellKey(cell)));
    if (at < 0) continue;
    const cell = cellKey(word.cells[at]);
    const hinted = new Map([...state.hinted, [cell, syllablesOf(word)[at]] as const]);
    return { state: { ...state, hinted, hintedWord: word.text }, cell };
  }
  return { state, cell: null };
}
