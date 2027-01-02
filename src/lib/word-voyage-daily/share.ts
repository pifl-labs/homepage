/** 결과 공유 글 — 앱의 composeDailyShareText 와 같은 줄 구성. 정답 낱말은 받지도 넣지도 않는다. */
import { dailyDateText, dailyShareNumber } from './dates.ts';
import { cellKey, type GameState } from './rules.ts';
import type { Lang } from './types.ts';

export interface ShareSummary {
  readonly epochDay: number;
  readonly hints: number;
  readonly bonus: number;
  /** 목표 낱말마다 하나(판 정의 순서) — 힌트로 연 칸이 섞였으면 true. */
  readonly hintedWords: readonly boolean[];
}

export interface ShareCopy {
  readonly appName: string;
  readonly title: string;
  readonly hints: { readonly zero: string; readonly one: string; readonly other: string };
  readonly bonus: string;
}

export function summaryOf(epochDay: number, state: GameState): ShareSummary {
  return {
    epochDay,
    hints: state.hinted.size,
    bonus: state.bonus.size,
    hintedWords: state.stage.words.map((word) => word.cells.some((cell) => state.hinted.has(cellKey(cell)))),
  };
}

/** 앱은 소개 페이지로 보내지만, 웹판은 받은 사람이 바로 풀 수 있게 이 페이지로 보낸다. */
export function shareUrl(lang: Lang): string {
  return `https://pifl-labs.com/${lang}/apps/pipi-word-voyage/daily/`
    + '?utm_source=share&utm_medium=daily_result&utm_campaign=daily_share';
}

export const shareSquares = (summary: ShareSummary): string =>
  summary.hintedWords.map((hinted) => (hinted ? '🟨' : '🟩')).join('');

export function shareStats(summary: ShareSummary, copy: ShareCopy): string {
  const { hints, bonus } = summary;
  const hintCopy = hints === 0 ? copy.hints.zero : hints === 1 ? copy.hints.one : copy.hints.other;
  return [
    hintCopy.replace('{n}', String(hints)),
    ...(bonus > 0 ? [copy.bonus.replace('{n}', String(bonus))] : []),
  ].join(' · ');
}

/** 기기 시계가 #1 날짜보다 앞서면 번호를 뺀다('#-3' 방지, 앱과 같다). */
export function puzzleLabel(epochDay: number): string {
  const number = dailyShareNumber(epochDay);
  return [...(number >= 1 ? [`#${number}`] : []), `(${dailyDateText(epochDay)})`].join(' ');
}

export function composeShareText(summary: ShareSummary, copy: ShareCopy, url: string): string {
  return [
    `${copy.appName} ${copy.title} ${puzzleLabel(summary.epochDay)}`,
    shareStats(summary, copy),
    shareSquares(summary),
    url,
  ].join('\n');
}
