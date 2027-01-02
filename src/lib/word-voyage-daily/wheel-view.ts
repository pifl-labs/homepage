/**
 * 글자 휠의 입력. 세 가지가 같은 낱말 제출로 모인다.
 * - 긋기: 처음 닿은 손가락 하나만 따라가고, 떼면 바로 낸다.
 * - 하나씩 누르기: 글자를 차례로 고른 뒤 '확인'으로 낸다.
 * - 키보드: 휠은 탭 이동으로 한 곳이고 안에서는 방향키로 옮긴다.
 */
import {
  fitTileRadius, HIT_SCALE, pointsBetween, SETTLE_MS, SETTLE_SLOP, tileCenters, WheelDragTracker, WheelGeometry, type Point,
} from './wheel.ts';

/** 보통 글자 크기에서 타일 지름(rem) — 16px 이면 앱과 같은 60. */
const TILE_REM = 3.75;
const TURN: Readonly<Record<string, number | undefined>> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

export interface WheelOptions {
  readonly root: HTMLElement;
  readonly line: SVGPolylineElement;
  readonly undo: HTMLButtonElement;
  readonly submit: HTMLButtonElement;
  readonly letters: readonly string[];
  /** 판을 처음 만졌다(여러 번 불릴 수 있다). */
  readonly onTouched: () => void;
  readonly onPreview: (word: string, dragging: boolean) => void;
  readonly onSubmit: (word: string) => void;
  /** 글자가 모자란데 내려고 했다. */
  readonly onTooShort: () => void;
}

export function mountWheel(options: WheelOptions): { destroy: () => void } {
  const { root, line, letters } = options;
  const events = new AbortController();
  const { signal } = events;

  let size = 0;
  let geometry = new WheelGeometry([], 0);
  const tracker = new WheelDragTracker(geometry);
  let picks: readonly number[] = [];
  let pointerId: number | null = null;
  let lastPoint: Point | null = null;
  let settleTimer = 0;
  let settleAnchor: Point = { x: 0, y: 0 };
  let handledPointerAt = -Infinity;

  const tiles = letters.map((letter, i) => {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'wvd-letter';
    tile.lang = 'ko';
    tile.textContent = letter;
    tile.tabIndex = i === 0 ? 0 : -1;
    tile.setAttribute('aria-pressed', 'false');
    root.append(tile);
    return tile;
  });

  const wordOf = (chain: readonly number[]): string => chain.map((i) => letters[i]).join('');

  /** 화면에 보일 고른 글자 — 긋는 중이면 그은 글자, 아니면 눌러 고른 글자. */
  function shownChain(): readonly number[] {
    const [first, ...rest] = tracker.chain;
    if (pointerId === null || first === undefined) return picks;
    if (rest.length > 0) return tracker.chain;
    return picks.includes(first) ? picks : [...picks, first];
  }

  function drawLine(): void {
    const points = shownChain().map((i) => geometry.centers[i]);
    if (pointerId !== null && lastPoint && tracker.chain.length > 0) {
      const inside = (value: number) => Math.min(size, Math.max(0, value));
      points.push({ x: inside(lastPoint.x), y: inside(lastPoint.y) });
    }
    line.setAttribute('points', points.map(({ x, y }) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' '));
  }

  function render(): void {
    const chain = shownChain();
    tiles.forEach((tile, i) => {
      const chosen = chain.includes(i);
      tile.classList.toggle('is-picked', chosen);
      tile.setAttribute('aria-pressed', String(chosen));
    });
    options.undo.setAttribute('aria-disabled', String(picks.length === 0));
    options.submit.setAttribute('aria-disabled', String(picks.length < 2));
    drawLine();
    options.onPreview(wordOf(chain), pointerId !== null);
  }

  function layout(): void {
    size = root.clientWidth;
    if (size === 0) return;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const radius = fitTileRadius(letters.length, size, (TILE_REM * rem) / 2);
    geometry = new WheelGeometry(tileCenters(letters.length, size, radius), radius * HIT_SCALE);
    tracker.geometry = geometry;
    root.style.setProperty('--tile', `${radius * 2}px`);
    tiles.forEach((tile, i) => {
      tile.style.left = `${geometry.centers[i].x}px`;
      tile.style.top = `${geometry.centers[i].y}px`;
    });
    drawLine();
  }

  // ── 하나씩 고르기(누르기·키보드) ──────────────────────────

  function setPicks(next: readonly number[]): void {
    picks = next;
    render();
  }

  /** 새 글자는 잇고, 마지막 글자는 빼고, 앞에서 고른 글자는 거기까지 되돌린다. */
  function pick(tile: number): void {
    const at = picks.indexOf(tile);
    if (at < 0) setPicks([...picks, tile]);
    else setPicks(picks.slice(0, at === picks.length - 1 ? at : at + 1));
  }

  function submitPicks(): void {
    if (picks.length < 2) {
      options.onTooShort();
      return;
    }
    const word = wordOf(picks);
    setPicks([]);
    options.onSubmit(word);
  }

  function focusTile(tile: number): void {
    tiles.forEach((element, i) => { element.tabIndex = i === tile ? 0 : -1; });
    tiles[tile].focus();
  }

  root.addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const tile = tiles.indexOf(event.target as HTMLButtonElement);
    if (tile < 0) return;
    const turn = TURN[event.key];
    if (turn) focusTile((tile + turn + tiles.length) % tiles.length);
    else if (event.key === 'Backspace') setPicks(picks.slice(0, -1));
    else if (event.key === 'Escape' && picks.length > 0) setPicks([]);
    // 마지막에 고른 글자에서 Enter 를 한 번 더 — 확인 버튼까지 가지 않아도 낼 수 있다.
    else if (event.key === 'Enter' && !event.repeat && picks.length >= 2 && picks.at(-1) === tile) submitPicks();
    else if (event.key === 'Enter' && event.repeat) { /* 길게 눌러 골랐다 뺐다 하지 않게 */ }
    else return;
    options.onTouched();
    event.preventDefault();
  }, { signal });

  // 키보드와 화면 읽기 프로그램은 click 만 보낸다. 손가락·마우스는 pointerup 에서 이미 처리했다.
  root.addEventListener('click', (event) => {
    const tile = tiles.indexOf((event.target as Element).closest('button') as HTMLButtonElement);
    if (tile < 0 || event.timeStamp - handledPointerAt < 400) return;
    options.onTouched();
    pick(tile);
  }, { signal });

  options.undo.addEventListener('click', () => setPicks(picks.slice(0, -1)), { signal });
  options.submit.addEventListener('click', (event) => {
    const byKeyboard = event.detail === 0;
    submitPicks();
    // 키보드로 냈으면 다음 낱말을 바로 고를 수 있게 휠로 돌려보낸다.
    if (byKeyboard && root.isConnected && root.offsetParent) tiles.find((tile) => tile.tabIndex === 0)?.focus();
  }, { signal });

  // ── 긋기 ──────────────────────────────────────────────────

  function pointOf(event: PointerEvent): Point {
    const box = root.getBoundingClientRect();
    return { x: event.clientX - box.left - root.clientLeft, y: event.clientY - box.top - root.clientTop };
  }

  function moveTo(point: Point): boolean {
    let changed = false;
    for (const between of pointsBetween(lastPoint ?? point, point)) changed = tracker.move(between) || changed;
    lastPoint = point;
    return changed;
  }

  function stopSettling(): void {
    window.clearTimeout(settleTimer);
    settleTimer = 0;
  }

  /** 가장자리 글자 위에서 잠깐 멈추면 고른다 — 손을 떼기 전에 강조가 보이게. */
  function watchSettle(point: Point): void {
    if (!tracker.hasCandidate) {
      stopSettling();
      return;
    }
    if (settleTimer && Math.hypot(point.x - settleAnchor.x, point.y - settleAnchor.y) < SETTLE_SLOP) return;
    stopSettling();
    settleAnchor = point;
    settleTimer = window.setTimeout(() => {
      settleTimer = 0;
      if (tracker.settle()) render();
    }, SETTLE_MS);
  }

  function release(): void {
    stopSettling();
    pointerId = null;
    lastPoint = null;
    tracker.reset();
  }

  root.addEventListener('pointerdown', (event) => {
    if (pointerId !== null || event.button !== 0) return;
    pointerId = event.pointerId;
    root.setPointerCapture(event.pointerId);
    options.onTouched();
    lastPoint = pointOf(event);
    tracker.down(lastPoint);
    render();
  }, { signal });

  root.addEventListener('pointermove', (event) => {
    if (event.pointerId !== pointerId) return;
    // 화면 갱신 사이에 묶인 이동을 풀어 실제 지나간 자리를 모두 본다(없는 브라우저는 보간만).
    const bundled = event.getCoalescedEvents?.() ?? [];
    let changed = false;
    for (const each of bundled.length > 0 ? bundled : [event]) changed = moveTo(pointOf(each)) || changed;
    if (changed) render();
    else drawLine();
    if (lastPoint) watchSettle(lastPoint);
  }, { signal });

  root.addEventListener('pointerup', (event) => {
    if (event.pointerId !== pointerId) return;
    handledPointerAt = event.timeStamp;
    const point = pointOf(event);
    moveTo(point);
    tracker.up();
    const chain = tracker.chain;
    const pressed = chain.length === 1 && geometry.tileAt(point) === chain[0] ? chain[0] : null;
    release();
    if (chain.length >= 2) {
      setPicks([]);
      options.onSubmit(wordOf(chain));
    } else if (pressed !== null) {
      tiles.forEach((tile, i) => { tile.tabIndex = i === pressed ? 0 : -1; });
      pick(pressed);
    } else {
      render();
    }
  }, { signal });

  // 시스템이 손가락을 가져갔다(알림·전화 등) — 긋던 것을 버리고 내지 않는다.
  root.addEventListener('pointercancel', (event) => {
    if (event.pointerId !== pointerId) return;
    release();
    render();
  }, { signal });

  root.addEventListener('contextmenu', (event) => event.preventDefault(), { signal });

  const observer = new ResizeObserver(layout);
  observer.observe(root);
  layout();
  render();

  return {
    destroy: () => {
      stopSettling();
      observer.disconnect();
      events.abort();
      tiles.forEach((tile) => tile.remove());
      line.setAttribute('points', '');
    },
  };
}
