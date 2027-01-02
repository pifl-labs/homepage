/** 판 파일(public/data/word-voyage/daily/NNN.json)과 게임 상태의 꼴. */
export type Lang = 'ko' | 'en' | 'ja';
export type Cell = readonly [row: number, col: number];

export interface Word {
  readonly text: string;
  readonly cells: readonly Cell[];
}

export interface Stage {
  readonly id: number;
  readonly letters: readonly string[];
  readonly rows: number;
  readonly cols: number;
  readonly words: readonly Word[];
  readonly extraValidWords: readonly string[];
}

export interface Puzzle extends Stage {
  readonly index: number;
  readonly chapter: number;
  readonly meanings: Readonly<Record<Lang, Readonly<Record<string, string>>>>;
}
