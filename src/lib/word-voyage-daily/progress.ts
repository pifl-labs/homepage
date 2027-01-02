/** 날짜별 진행 저장(localStorage). 저장이 막힌 브라우저에서도 게임은 그대로 된다. */
import { cellKey, newGame, type GameState } from './rules.ts';
import type { Stage } from './types.ts';

const PREFIX = 'pifl-word-voyage-daily-';
/** 이보다 오래된 날짜의 진행은 지운다 — 브라우저에 끝없이 쌓이지 않게. */
const KEEP_DAYS = 7;

export interface Progress {
  readonly state: GameState;
  readonly elapsedMs: number;
}

type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem' | 'key' | 'length'>;

export const progressKey = (epochDay: number): string => `${PREFIX}${epochDay}`;

export function serialize({ state, elapsedMs }: Progress): string {
  return JSON.stringify({
    v: 1,
    solved: [...state.solved],
    bonus: [...state.bonus],
    hinted: [...state.hinted.keys()],
    hintedWord: state.hintedWord,
    elapsedMs: Math.round(elapsedMs),
  });
}

const stringsIn = (value: unknown, allowed: ReadonlySet<string>): string[] =>
  Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string' && allowed.has(item)) : [];

/** 저장값은 믿지 않는다 — 이 판에 있는 낱말·칸만 되살리고 나머지는 버린다. */
export function deserialize(stage: Stage, raw: string | null): Progress {
  const empty = { state: newGame(stage), elapsedMs: 0 };
  if (!raw) return empty;
  let saved: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return empty;
    saved = parsed as Record<string, unknown>;
  } catch {
    return empty;
  }
  if (saved.v !== 1) return empty;
  const words = new Set(stage.words.map((word) => word.text));
  const syllables = new Map(
    stage.words.flatMap((word) => word.cells.map((cell, i) => [cellKey(cell), word.text[i]] as const)),
  );
  const elapsed = saved.elapsedMs;
  return {
    state: {
      stage,
      solved: new Set(stringsIn(saved.solved, words)),
      bonus: new Set(stringsIn(saved.bonus, new Set(stage.extraValidWords))),
      hinted: new Map(stringsIn(saved.hinted, new Set(syllables.keys())).map((key) => [key, syllables.get(key)!])),
      hintedWord: typeof saved.hintedWord === 'string' && words.has(saved.hintedWord) ? saved.hintedWord : null,
    },
    elapsedMs: typeof elapsed === 'number' && Number.isFinite(elapsed) && elapsed > 0 ? elapsed : 0,
  };
}

export function loadProgress(store: Store | null, stage: Stage, epochDay: number): Progress {
  try {
    return deserialize(stage, store?.getItem(progressKey(epochDay)) ?? null);
  } catch {
    return deserialize(stage, null);
  }
}

/** 저장했으면 true. */
export function saveProgress(store: Store | null, epochDay: number, progress: Progress): boolean {
  if (!store) return false;
  try {
    store.setItem(progressKey(epochDay), serialize(progress));
    return true;
  } catch {
    return false;
  }
}

export function pruneProgress(store: Store | null, today: number): void {
  if (!store) return;
  try {
    const keys = Array.from({ length: store.length }, (_, i) => store.key(i));
    for (const key of keys) {
      if (!key?.startsWith(PREFIX)) continue;
      const day = Number(key.slice(PREFIX.length));
      if (!Number.isInteger(day) || day < today - KEEP_DAYS) store.removeItem(key);
    }
  } catch {
    // 저장소를 쓸 수 없으면 지울 것도 없다.
  }
}

/** 접근 자체가 예외인 브라우저가 있다(쿠키 차단 등). */
export function browserStore(): Store | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}
