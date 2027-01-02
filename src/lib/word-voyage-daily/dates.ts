/**
 * 날짜 → 판. 앱의 daily_puzzle_provider.dart(epochDayOf·dailyIndexFor)와
 * daily_share.dart(공유 번호)를 그대로 옮겼다. 두 쪽이 다르면 같은 날 다른 판을 푼다.
 */
const DAY_MS = 86_400_000;

/** 판 수 — daily_v1.json 의 stages 길이. 생성 스크립트가 이 값과 다르면 멈춘다. */
export const POOL_SIZE = 400;

/** 공유 번호 #1 의 날짜 2026-07-12(kDailyShareFirstEpochDay). 바꾸면 이미 퍼진 번호와 어긋난다. */
export const SHARE_FIRST_EPOCH_DAY = 20646;

/** 기기 로컬 날짜의 epoch day(1970-01-01 = 0). 날짜 성분만 UTC 로 옮겨 서머타임을 피한다. */
export function epochDayOf(local: Date): number {
  return Date.UTC(local.getFullYear(), local.getMonth(), local.getDate()) / DAY_MS;
}

/** Dart 의 % 는 음수가 없다 — 1970년 이전 시계에서도 같은 값이 나오게 맞춘다. */
export function dailyIndexFor(epochDay: number, poolSize: number = POOL_SIZE): number {
  return ((epochDay % poolSize) + poolSize) % poolSize;
}

export function dailyShareNumber(epochDay: number): number {
  return epochDay - SHARE_FIRST_EPOCH_DAY + 1;
}

/** `YYYY-MM-DD` */
export function dailyDateText(epochDay: number): string {
  return new Date(epochDay * DAY_MS).toISOString().slice(0, 10);
}

export function puzzlePath(index: number): string {
  return `/data/word-voyage/daily/${String(index).padStart(3, '0')}.json`;
}

/** 다음 로컬 자정까지 남은 시간(ms). 서머타임으로 하루가 23·25시간이어도 맞는다. */
export function msUntilNextDay(now: Date): number {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime() - now.getTime();
}
