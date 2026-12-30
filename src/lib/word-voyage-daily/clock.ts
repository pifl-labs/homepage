/** 걸린 시간 — 앱의 round_clock.dart 처럼 첫 입력부터 재고, 화면이 가려진 동안은 뺀다. */
export class RoundClock {
  #elapsed: number;
  #since: number | null = null;
  #started = false;
  #hidden = false;
  readonly #now: () => number;

  constructor(now: () => number, elapsedMs = 0) {
    this.#now = now;
    this.#elapsed = elapsedMs;
  }

  get elapsedMs(): number {
    return this.#elapsed + (this.#since === null ? 0 : Math.max(0, this.#now() - this.#since));
  }

  start(): void {
    this.#started = true;
    this.#sync();
  }

  setHidden(hidden: boolean): void {
    this.#hidden = hidden;
    this.#sync();
  }

  stop(): void {
    this.#started = false;
    this.#sync();
  }

  #sync(): void {
    const run = this.#started && !this.#hidden;
    if (run && this.#since === null) {
      this.#since = this.#now();
    } else if (!run && this.#since !== null) {
      this.#elapsed = this.elapsedMs;
      this.#since = null;
    }
  }
}
