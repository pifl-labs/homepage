/**
 * 글자 휠 판정 — 앱의 wheel_drag_tracker.dart 와 letter_wheel.dart(자리 계산)를 옮겼다.
 * DOM 을 모르는 순수 로직이라 앱 원본의 실행 결과와 점 하나하나 대조할 수 있다.
 */
export interface Point {
  readonly x: number;
  readonly y: number;
}

const minus = (a: Point, b: Point): Point => ({ x: a.x - b.x, y: a.y - b.y });
const lengthOf = (p: Point): number => Math.sqrt(p.x * p.x + p.y * p.y);
const distance = (a: Point, b: Point): number => lengthOf(minus(a, b));

/** 판정 반경은 보이는 원보다 조금 넓다(kLetterWheelHitScale). */
export const HIT_SCALE = 1.15;

/** 가장자리 글자 위에서 이만큼 멈추면 고른다(kWheelSettleDelay). */
export const SETTLE_MS = 90;
/** 손떨림으로 보는 움직임 폭(_settleSlop). */
export const SETTLE_SLOP = 3;

/** 12시에서 시계 방향으로 고르게 놓은 타일 중심들(휠 좌상단 기준). */
export function tileCenters(count: number, size: number, tileRadius: number): Point[] {
  const center = size / 2;
  const orbit = center - tileRadius - 6;
  return Array.from({ length: count }, (_, i) => {
    const angle = -Math.PI / 2 + (2 * Math.PI * i) / count;
    return { x: center + orbit * Math.cos(angle), y: center + orbit * Math.sin(angle) };
  });
}

/**
 * 글자 크기를 키운 사용자에게는 타일도 키우되, 이웃 타일과 붙지 않는 데서 멈춘다.
 * 보통 크기(반지름 30)에서는 앱과 같은 자리가 된다.
 */
export function fitTileRadius(count: number, size: number, wanted: number): number {
  const reach = 0.86 * Math.sin(Math.PI / count);
  return Math.min(wanted, (reach * (size / 2 - 6)) / (1 + reach));
}

export class WheelGeometry {
  /** 건너뛴 직선과 가운데 글자 사이에 남길 여유. */
  static readonly grazeMargin = 16;
  static readonly minCommitRadius = 16;

  readonly centers: readonly Point[];
  /** 이 안에 닿으면 그 글자를 지났다고 본다. */
  readonly hitRadius: number;
  /** 이 안에 들어오면 바로 고른다. */
  readonly commitRadius: number;

  constructor(centers: readonly Point[], hitRadius: number) {
    this.centers = centers;
    this.hitRadius = hitRadius;
    this.commitRadius = WheelGeometry.#commitRadiusOf(centers, hitRadius);
  }

  static #commitRadiusOf(centers: readonly Point[], hitRadius: number): number {
    if (centers.length < 4) return hitRadius;
    // 0번에서 2번으로 곧게 그은 선과 1번 중심 사이의 거리.
    const middle = { x: (centers[0].x + centers[2].x) / 2, y: (centers[0].y + centers[2].y) / 2 };
    const clearance = distance(centers[1], middle);
    return Math.min(hitRadius, Math.max(WheelGeometry.minCommitRadius, clearance - WheelGeometry.grazeMargin));
  }

  /** 닿은 글자 번호 — 겹치면 가까운 쪽, 없으면 null. */
  tileAt(position: Point): number | null {
    let nearest: number | null = null;
    let best = this.hitRadius;
    this.centers.forEach((center, i) => {
      const d = distance(position, center);
      if (d <= best) {
        best = d;
        nearest = i;
      }
    });
    return nearest;
  }

  commitsAt(position: Point, tile: number): boolean {
    return distance(position, this.centers[tile]) <= this.commitRadius;
  }
}

function degreesBetween(a: Point, b: Point): number {
  const lengths = lengthOf(a) * lengthOf(b);
  if (lengths === 0) return 0;
  const cosine = (a.x * b.x + a.y * b.y) / lengths;
  return (Math.acos(Math.min(1, Math.max(-1, cosine))) * 180) / Math.PI;
}

/**
 * 손가락 하나의 궤적 → 고른 글자 번호.
 *
 * - 누른 자리부터 판정한다. 첫 글자는 닿는 즉시 고른다.
 * - 안쪽까지 들어온 글자는 바로 고른다. 가장자리만 닿은 글자는 거기서 꺾이거나 멈추거나
 *   손을 떼면 고르고, 곧게 지나가면 버린다.
 * - 직전 글자로 되돌아가면 마지막 글자를 뺀다.
 */
export class WheelDragTracker {
  static readonly turnDegrees = 25;
  static readonly #directionSpan = 12;

  geometry: WheelGeometry;
  readonly maxLength: number | null;
  #chain: readonly number[] = [];
  #trail: readonly Point[] = [];
  #candidate: number | null = null;
  #entryDirection: Point = { x: 0, y: 0 };

  constructor(geometry: WheelGeometry, maxLength: number | null = null) {
    this.geometry = geometry;
    this.maxLength = maxLength;
  }

  get chain(): readonly number[] {
    return this.#chain;
  }

  get hasCandidate(): boolean {
    return this.#candidate !== null;
  }

  /** 아래 네 가지 모두 고른 글자가 바뀌었으면 true. */
  down(position: Point): boolean {
    this.reset();
    this.#trail = [position];
    return this.#advance(position);
  }

  move(position: Point): boolean {
    this.#trail = [...this.#trail, position];
    const changed = this.#advance(position);
    this.#trimTrail();
    return changed;
  }

  settle(): boolean {
    return this.#commitCandidate();
  }

  up(): boolean {
    return this.#commitCandidate();
  }

  reset(): void {
    this.#chain = [];
    this.#trail = [];
    this.#candidate = null;
  }

  #advance(position: Point): boolean {
    const tile = this.geometry.tileAt(position);
    let changed = false;
    if (this.#candidate !== null && tile !== this.#candidate) {
      if (degreesBetween(this.#entryDirection, this.#direction()) >= WheelDragTracker.turnDegrees) {
        changed = this.#commitCandidate();
      }
      this.#candidate = null;
    }
    if (tile === null || this.#chain.at(-1) === tile) return changed;
    if (this.#chain.length === 0 || this.geometry.commitsAt(position, tile)) {
      this.#candidate = null;
      return this.#commit(tile) || changed;
    }
    if (this.#candidate === null) {
      this.#candidate = tile;
      this.#entryDirection = this.#direction();
    }
    return changed;
  }

  #commitCandidate(): boolean {
    const tile = this.#candidate;
    this.#candidate = null;
    return tile !== null && this.#commit(tile);
  }

  #commit(tile: number): boolean {
    if (!this.#chain.includes(tile)) {
      if (this.maxLength !== null && this.#chain.length >= this.maxLength) return false;
      this.#chain = [...this.#chain, tile];
      return true;
    }
    if (this.#chain.length >= 2 && this.#chain.at(-2) === tile) {
      this.#chain = this.#chain.slice(0, -1);
      return true;
    }
    return false;
  }

  /** 최근 12 이상 움직인 방향 — 손떨림 한두 점에 흔들리지 않게. */
  #direction(): Point {
    const last = this.#trail[this.#trail.length - 1];
    for (let i = this.#trail.length - 2; i >= 0; i--) {
      const delta = minus(last, this.#trail[i]);
      if (lengthOf(delta) >= WheelDragTracker.#directionSpan) return delta;
    }
    return minus(last, this.#trail[0]);
  }

  #trimTrail(): void {
    const last = this.#trail[this.#trail.length - 1];
    for (let i = this.#trail.length - 2; i > 0; i--) {
      if (distance(last, this.#trail[i]) >= WheelDragTracker.#directionSpan) {
        this.#trail = this.#trail.slice(i);
        return;
      }
    }
  }
}

/**
 * 브라우저는 화면 갱신마다 한 번만 이동을 알려, 빠르게 그으면 점 사이가 글자 하나보다 벌어진다.
 * 사이를 [step] 이하로 채워 앱(기기 원래 주기)과 같은 촘촘함으로 판정한다. 끝점을 포함한다.
 */
export function pointsBetween(from: Point, to: Point, step = 6): Point[] {
  const count = Math.max(1, Math.ceil(distance(from, to) / step));
  return Array.from({ length: count }, (_, i) => ({
    x: from.x + ((to.x - from.x) * (i + 1)) / count,
    y: from.y + ((to.y - from.y) * (i + 1)) / count,
  }));
}
