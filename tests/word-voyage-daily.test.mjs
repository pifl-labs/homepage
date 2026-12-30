import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { gitBlobHash, LANGS, puzzleFileName, readSource } from '../scripts/build-word-voyage-daily.mjs';
import { wordVoyageDailyCopy } from '../src/data/word-voyage-daily.ts';
import { RoundClock } from '../src/lib/word-voyage-daily/clock.ts';
import * as dates from '../src/lib/word-voyage-daily/dates.ts';
import * as progress from '../src/lib/word-voyage-daily/progress.ts';
import * as rules from '../src/lib/word-voyage-daily/rules.ts';
import * as share from '../src/lib/word-voyage-daily/share.ts';
import * as wheel from '../src/lib/word-voyage-daily/wheel.ts';

const dataDir = new URL('../public/data/word-voyage/daily/', import.meta.url).pathname;
const puzzles = Array.from({ length: dates.POOL_SIZE }, (_, i) =>
  JSON.parse(readFileSync(join(dataDir, puzzleFileName(i)), 'utf8')));
const source = JSON.parse(readFileSync(join(dataDir, 'source.json'), 'utf8'));
// 앱의 Dart 원본(daily_puzzle_provider·daily_share·daily_share_text·game_rules·wheel_drag_tracker)을
// import 줄만 바꿔 실제로 실행한 결과다. WORD_VOYAGE_DART_REFERENCE 로 더 큰 표본을 줄 수 있다.
const reference = JSON.parse(readFileSync(new URL('./fixtures/word-voyage-daily-dart.json', import.meta.url), 'utf8'));
const extraReference = process.env.WORD_VOYAGE_DART_REFERENCE
  ? JSON.parse(readFileSync(process.env.WORD_VOYAGE_DART_REFERENCE, 'utf8'))
  : { wheel: [], rules: [] };

// ── 날짜와 판 ────────────────────────────────────────────────

test('날짜 → epoch day·인덱스·공유 번호·날짜 표기가 앱 실행값과 같다(400일 = 인덱스 400개 전부)', () => {
  const seen = new Set();
  for (const [y, m, d, epochDay, index, number, text] of reference.dates) {
    for (const [hour, minute] of [[0, 0], [12, 0], [23, 59]]) {
      assert.equal(dates.epochDayOf(new Date(y, m - 1, d, hour, minute)), epochDay, text);
    }
    assert.equal(dates.dailyIndexFor(epochDay), index, text);
    assert.equal(dates.dailyShareNumber(epochDay), number, text);
    assert.equal(dates.dailyDateText(epochDay), text);
    seen.add(index);
  }
  assert.equal(seen.size, 400);
  assert.deepEqual([dates.epochDayOf(new Date(2026, 11, 30)), dates.dailyIndexFor(20817), dates.dailyShareNumber(20817)], [20817, 17, 172]);
  assert.equal(dates.dailyIndexFor(-1), 399, 'Dart 의 % 처럼 음수가 없다');
});

test('다음 퍼즐까지 남은 시간은 로컬 자정 기준이다', () => {
  assert.equal(dates.msUntilNextDay(new Date(2026, 11, 30, 23, 59, 30)), 30_000);
  assert.equal(dates.msUntilNextDay(new Date(2026, 11, 31, 0, 0, 0)), 86_400_000);
});

test('판 400개를 모으면 앱의 daily_v1.json 이 바이트까지 그대로 나온다', () => {
  assert.equal(readdirSync(dataDir).length, 401, '판 400개 + source.json');
  const stages = puzzles.map(({ index, meanings, ...stage }, i) => {
    assert.equal(index, i);
    assert.equal(stage.id, i + 1);
    return stage;
  });
  const rebuilt = Buffer.from(JSON.stringify({ ...source.header, stages }, null, 1));
  assert.equal(gitBlobHash(rebuilt), source.gitBlobs['assets/levels/daily_v1.json']);
});

test('판마다 목표·보너스 낱말의 뜻이 세 언어로 빠짐없이, 그 판 낱말만 있다', () => {
  for (const puzzle of puzzles) {
    const words = [...puzzle.words.map(({ text }) => text), ...puzzle.extraValidWords].sort();
    for (const lang of LANGS) {
      assert.deepEqual(Object.keys(puzzle.meanings[lang]).sort(), words, `${puzzle.index} ${lang}`);
      assert.ok(Object.values(puzzle.meanings[lang]).every((meaning) => meaning.trim()), `${puzzle.index} ${lang}`);
    }
  }
});

const root = process.env.WORD_VOYAGE_SOURCE;
test('게임 저장소 원본과 글자·낱말·칸·뜻이 같다', { skip: !root && 'WORD_VOYAGE_SOURCE 에 게임 저장소 경로를 주면 돈다' }, () => {
  const { daily, meanings, hashes } = readSource(root);
  assert.deepEqual(hashes, source.gitBlobs);
  let same = 0;
  daily.stages.forEach((stage, i) => {
    const { index, meanings: own, ...rest } = puzzles[i];
    assert.deepEqual(rest, stage);
    for (const lang of LANGS) {
      for (const [word, meaning] of Object.entries(own[lang])) assert.equal(meaning, meanings[lang][word]);
    }
    same++;
  });
  assert.equal(same, 400);
});

// ── 규칙 ─────────────────────────────────────────────────────

const sorted = (values) => [...values].sort();

function replayRules({ index, log, ...expected }) {
  let state = rules.newGame(puzzles[index]);
  const half = log.length - puzzles[index].words.length;
  let pendingMid = '';
  log.forEach(([action, ...outcome], i) => {
    if (i === half) pendingMid = sorted(rules.pendingCells(state)).join(' ');
    if (action === '?') {
      const hint = rules.applyHint(state);
      state = hint.state;
      assert.deepEqual([hint.cell, rules.clueWord(state)?.text ?? null], outcome, `판 ${index} 힌트`);
    } else {
      const { result, autoCompleted, ...next } = rules.applySubmit(state, action);
      state = next.state;
      assert.deepEqual([result, autoCompleted.join(' ')], outcome, `판 ${index} ${action}`);
    }
  });
  const summary = share.summaryOf(0, state);
  assert.deepEqual({
    pendingMid,
    solved: sorted(state.solved), bonus: sorted(state.bonus), hinted: sorted(state.hinted.keys()),
    hintOnly: sorted(rules.hintOnlyCells(state)),
    revealed: sorted([...rules.revealedCells(state)].map(([key, value]) => `${key}=${value}`)),
    hintable: rules.hasHintableCell(state), cleared: rules.isCleared(state), marks: share.shareSquares(summary),
  }, expected, `판 ${index}`);
}

test('정답·보너스·교차 완성·힌트 결과가 앱 실행값과 같다', () => {
  for (const item of [...reference.rules, ...extraReference.rules]) replayRules(item);
});

const stageOf = (words, extraValidWords = []) => ({
  id: 1, letters: [], rows: 9, cols: 9, extraValidWords,
  words: words.map(([text, ...cells]) => ({ text, cells })),
});

test('짧은 낱말은 교차로 함께 완성되고, 가장 긴 낱말은 직접 이어야 한다', () => {
  const stage = stageOf([
    ['계곡', [0, 0], [1, 0]], ['이름', [0, 1], [0, 2]], ['계이름', [0, 0], [0, 1], [0, 2]],
  ]);
  const first = rules.applySubmit(rules.newGame(stage), '계곡');
  const second = rules.applySubmit(first.state, '이름');
  assert.deepEqual([second.result, second.autoCompleted], ['solved', []], '긴 낱말이 공짜로 넘어가지 않는다');
  assert.deepEqual(sorted(rules.pendingCells(second.state)), ['0,0', '0,1', '0,2'], '남은 낱말이 있다고 표시한다');
  assert.equal(rules.hasHintableCell(second.state), false);
  assert.equal(rules.applySubmit(second.state, '계이름').result, 'cleared');

  const longFirst = rules.applySubmit(rules.newGame(stage), '계이름');
  assert.deepEqual(longFirst.autoCompleted, ['이름'], '긴 낱말을 이으면 그 안의 짧은 낱말은 함께 찾는다');
});

test('낱말 길이가 모두 같은 판은 보호할 대표 낱말이 없어 전부 자동 완성한다', () => {
  const stage = stageOf([['가수', [0, 0], [0, 1]], ['방수', [1, 0], [0, 1]], ['가방', [0, 0], [1, 0]]]);
  const { state } = rules.applySubmit(rules.newGame(stage), '가수');
  const outcome = rules.applySubmit(state, '방수');
  assert.deepEqual([outcome.result, outcome.autoCompleted], ['cleared', ['가방']]);
});

test('상태를 바꾸지 않는다 — 제출 전 상태는 그대로다', () => {
  const before = rules.newGame(puzzles[17]);
  rules.applySubmit(before, '간식');
  rules.applySubmit(before, '분식');
  rules.applyHint(before);
  assert.deepEqual([before.solved.size, before.bonus.size, before.hinted.size, before.hintedWord], [0, 0, 0, null]);
});

test('400판 모두 목표 낱말을 차례로 내면 끝난다', () => {
  for (const puzzle of puzzles) {
    const end = puzzle.words.reduce((state, { text }) => rules.applySubmit(state, text).state, rules.newGame(puzzle));
    assert.ok(rules.isCleared(end), `판 ${puzzle.index}`);
  }
});

// ── 휠 ───────────────────────────────────────────────────────

const RADIUS = 30;
const geometryOf = (count, size, radius = RADIUS) =>
  new wheel.WheelGeometry(wheel.tileCenters(count, size, radius), radius * wheel.HIT_SCALE);

function drag(geometry, stops, { step = 5, offset = { x: 0, y: 0 } } = {}) {
  const tracker = new wheel.WheelDragTracker(geometry);
  const points = stops.map((stop) => {
    const center = typeof stop === 'number' ? geometry.centers[stop] : stop;
    return { x: center.x + offset.x, y: center.y + offset.y };
  });
  tracker.down(points[0]);
  for (let i = 1; i < points.length; i++) {
    for (const point of wheel.pointsBetween(points[i - 1], points[i], step)) tracker.move(point);
  }
  tracker.up();
  return [...tracker.chain];
}

test('휠 궤적의 점마다 고른 글자가 앱 실행값과 같다', () => {
  let points = 0;
  for (const item of [...reference.wheel, ...extraReference.wheel]) {
    const geometry = geometryOf(item.n, item.size);
    assert.ok(Math.abs(geometry.commitRadius - item.commit) < 1e-9);
    const tracker = new wheel.WheelDragTracker(geometry, item.max || null);
    const steps = [];
    for (let i = 0; i < item.points.length / 2; i++) {
      const point = { x: item.points[i * 2], y: item.points[i * 2 + 1] };
      if (i === 0) tracker.down(point);
      else tracker.move(point);
      if (i === item.settleAt) tracker.settle();
      steps.push(tracker.chain.join(''));
      points++;
    }
    tracker.up();
    steps.push(tracker.chain.join(''));
    assert.deepEqual(steps, item.steps);
  }
  assert.ok(points > 1000);
});

test('8글자 휠에서 한 글자 건너 곧게 그어도 가운데 글자가 끼지 않는다', () => {
  for (const size of [280, 296, 340]) {
    const geometry = geometryOf(8, size);
    for (let from = 0; from < 8; from++) {
      for (const jump of [2, 6]) {
        // 손끝이 중심에서 조금 빗나가도 같아야 한다.
        for (const offset of [{ x: 0, y: 0 }, { x: 6, y: -4 }, { x: -7, y: 5 }]) {
          const to = (from + jump) % 8;
          assert.deepEqual(drag(geometry, [from, to], { offset }), [from, to], `${size} ${from}→${to}`);
        }
      }
    }
  }
});

test('누른 순간의 글자가 첫 글자다 — 빠르게 그어도 빠지지 않는다', () => {
  const geometry = geometryOf(6, 296);
  const tracker = new wheel.WheelDragTracker(geometry);
  assert.equal(tracker.down(geometry.centers[0]), true);
  assert.deepEqual([...tracker.chain], [0], '움직이기 전에 이미 골랐다');
  // 화면 갱신 한 번 사이에 글자 하나를 통째로 건너뛰는 속도 — 사이를 채워 판정한다.
  assert.deepEqual(drag(geometry, [0, 1, 2, 3]), [0, 1, 2, 3]);
  for (const point of wheel.pointsBetween(geometry.centers[0], geometry.centers[3])) tracker.move(point);
  assert.deepEqual([...tracker.chain], [0, 3]);
});

test('가장자리만 닿은 글자는 꺾거나 멈추거나 뗄 때만 고른다', () => {
  const geometry = geometryOf(8, 296);
  const [start, middle, end] = [0, 1, 2].map((i) => geometry.centers[i]);
  const center = { x: 148, y: 148 };
  // 1번 글자의 안쪽 가장자리: 닿기는 하지만 바로 고르는 반경에는 못 미친다.
  const toward = Math.hypot(center.x - middle.x, center.y - middle.y);
  const edge = {
    x: middle.x + ((center.x - middle.x) / toward) * 26,
    y: middle.y + ((center.y - middle.y) / toward) * 26,
  };
  assert.ok(geometry.commitRadius < 26 && geometry.hitRadius > 26);
  assert.deepEqual(drag(geometry, [start, edge, center]), [0, 1], '꺾으면 고른다');
  assert.deepEqual(drag(geometry, [start, edge]), [0, 1], '거기서 떼면 고른다');
  assert.deepEqual(drag(geometry, [start, end]), [0, 2], '곧게 지나가면 버린다');

  const tracker = new wheel.WheelDragTracker(geometry);
  tracker.down(start);
  for (const point of wheel.pointsBetween(start, edge)) tracker.move(point);
  assert.deepEqual([[...tracker.chain], tracker.hasCandidate], [[0], true]);
  assert.equal(tracker.settle(), true);
  assert.deepEqual([...tracker.chain], [0, 1], '멈추면 고른다');
});

test('직전 글자로 되돌아가면 마지막 글자를 뺀다', () => {
  const geometry = geometryOf(6, 296);
  assert.deepEqual(drag(geometry, [0, 1, 2, 1]), [0, 1]);
  assert.deepEqual(drag(geometry, [0, 1, 0]), [0]);
});

test('보통 글자 크기에서 타일은 앱과 같고, 200% 에서도 서로 겹치지 않는다', () => {
  for (const count of [5, 6, 7, 8]) {
    assert.equal(wheel.fitTileRadius(count, 296, 30), 30, `${count}글자`);
    const size = 343;
    const radius = wheel.fitTileRadius(count, size, 60);
    const [a, b] = wheel.tileCenters(count, size, radius);
    assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > radius * 2 + 4, `${count}글자 타일이 붙는다`);
    assert.ok(radius > 38, `${count}글자: 48px 글자가 들어갈 만큼 크다(${radius.toFixed(1)})`);
  }
});

// ── 공유·저장·시계 ───────────────────────────────────────────

test('공유 글은 링크만 빼고 앱과 한 글자도 다르지 않다', () => {
  for (const { lang, epochDay, hints, bonus, marks, text } of reference.share) {
    const summary = { epochDay, hints, bonus, hintedWords: [...marks].map((mark) => mark === 'h') };
    const own = share.composeShareText(summary, wordVoyageDailyCopy[lang].share, share.shareUrl(lang)).split('\n');
    const app = text.split('\n');
    assert.deepEqual(own.slice(0, -1), app.slice(0, -1));
    const [ownUrl, appUrl] = [own.at(-1), app.at(-1)].map((url) => new URL(url));
    assert.equal(ownUrl.search, appUrl.search);
    assert.equal(ownUrl.pathname, `${appUrl.pathname}daily/`, '받은 사람이 바로 풀 수 있는 주소');
  }
});

test('공유 글에 정답 낱말이 들어가지 않는다(400판 × 3언어)', () => {
  for (const puzzle of puzzles) {
    const end = puzzle.words.reduce((state, { text }) => rules.applySubmit(state, text).state, rules.applyHint(rules.newGame(puzzle)).state);
    for (const lang of LANGS) {
      const lines = share.composeShareText(share.summaryOf(20817, end), wordVoyageDailyCopy[lang].share, share.shareUrl(lang)).split('\n');
      // 첫 줄은 앱 이름과 '오늘의 퍼즐'이라는 고정 글이다. 판에서 온 줄은 그 아래다.
      const fromBoard = lines.slice(1).join('\n');
      assert.ok(puzzle.words.every(({ text }) => !fromBoard.includes(text)), `${puzzle.index} ${lang}`);
      assert.equal(lines[0], `${wordVoyageDailyCopy[lang].share.appName} ${wordVoyageDailyCopy[lang].share.title} #172 (2026-12-30)`);
    }
  }
});

function memoryStore(entries = {}) {
  const map = new Map(Object.entries(entries));
  return {
    get length() { return map.size; },
    key: (i) => [...map.keys()][i] ?? null,
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => map.set(key, value),
    removeItem: (key) => map.delete(key),
  };
}

test('진행은 날짜별로 저장되고 그대로 이어진다', () => {
  const store = memoryStore();
  let state = rules.applyHint(rules.newGame(puzzles[17])).state;
  state = rules.applySubmit(state, '분식집').state;
  state = rules.applySubmit(state, '분식').state;
  assert.equal(progress.saveProgress(store, 20817, { state, elapsedMs: 65_400 }), true);
  assert.deepEqual(progress.loadProgress(store, puzzles[17], 20817), { state, elapsedMs: 65_400 });
  assert.equal(progress.loadProgress(store, puzzles[18], 20818).state.solved.size, 0, '다른 날에는 새 판');
});

test('망가졌거나 다른 판의 저장값은 버리고 새로 시작한다', () => {
  const stage = puzzles[17];
  for (const raw of [null, '', '{', 'null', '[]', '3', '{"v":2,"solved":["간식"]}']) {
    assert.deepEqual(progress.deserialize(stage, raw), { state: rules.newGame(stage), elapsedMs: 0 }, String(raw));
  }
  const mixed = progress.deserialize(stage, JSON.stringify({
    v: 1, solved: ['간식', '없는말', 3], bonus: ['간식', '분식'], hinted: ['0,0', '9,9', null], hintedWord: '없는말', elapsedMs: -5,
  }));
  assert.deepEqual([...mixed.state.solved], ['간식']);
  assert.deepEqual([...mixed.state.bonus], ['분식']);
  assert.deepEqual([...mixed.state.hinted], [['0,0', '간']]);
  assert.deepEqual([mixed.state.hintedWord, mixed.elapsedMs], [null, 0]);
});

test('저장소가 막혀 있어도 예외가 나지 않는다', () => {
  const blocked = new Proxy({}, { get() { throw new Error('SecurityError'); } });
  assert.equal(progress.loadProgress(blocked, puzzles[0], 1).state.solved.size, 0);
  assert.equal(progress.saveProgress(blocked, 1, { state: rules.newGame(puzzles[0]), elapsedMs: 0 }), false);
  progress.pruneProgress(blocked, 1);
  progress.pruneProgress(null, 1);
});

test('일주일 지난 진행만 지우고 사이트의 다른 설정은 건드리지 않는다', () => {
  const store = memoryStore({
    'pifl-theme': 'dark', 'pifl-word-voyage-daily-20800': '{}', 'pifl-word-voyage-daily-20816': '{}',
    'pifl-word-voyage-daily-x': '{}', 'pifl-word-voyage-daily-20817': '{}',
  });
  progress.pruneProgress(store, 20817);
  assert.deepEqual(Array.from({ length: store.length }, (_, i) => store.key(i)),
    ['pifl-theme', 'pifl-word-voyage-daily-20816', 'pifl-word-voyage-daily-20817']);
});

test('시계는 첫 입력부터 재고 화면이 가려진 동안은 멈춘다', () => {
  let now = 1000;
  const clock = new RoundClock(() => now, 500);
  now += 5000;
  assert.equal(clock.elapsedMs, 500, '첫 입력 전에는 흐르지 않는다');
  clock.start();
  now += 2000;
  clock.setHidden(true);
  now += 60_000;
  assert.equal(clock.elapsedMs, 2500);
  clock.setHidden(false);
  clock.start();
  now += 1000;
  clock.stop();
  now += 9000;
  assert.equal(clock.elapsedMs, 3500);
});

// ── 페이지 ───────────────────────────────────────────────────

test('세 언어가 같은 문구 항목을 갖고, 앱 표기를 따른다', () => {
  const shape = (value) => (typeof value === 'object' ? Object.fromEntries(Object.keys(value).sort().map((key) => [key, shape(value[key])])) : typeof value);
  assert.deepEqual(shape(wordVoyageDailyCopy.en), shape(wordVoyageDailyCopy.ko));
  assert.deepEqual(shape(wordVoyageDailyCopy.ja), shape(wordVoyageDailyCopy.ko));
  assert.deepEqual(LANGS.map((lang) => wordVoyageDailyCopy[lang].share.title), ['오늘의 퍼즐', 'Daily Puzzle', '今日のパズル']);
  assert.doesNotMatch(JSON.stringify(wordVoyageDailyCopy.ja), /単語/, "낱말은 ことば 로 쓴다");
});

// 다른 페이지에서 링크하지 않는지는 빌드 결과로 확인한다(scripts/check-word-voyage-daily.mjs).
test('공개 전: 세 언어 페이지가 있고 색인·사이트맵에서 빠진다', () => {
  const component = readFileSync(new URL('../src/components/WordVoyageDaily.astro', import.meta.url), 'utf8');
  assert.match(component, /robots="noindex,follow"/);
  const config = readFileSync(new URL('../astro.config.mjs', import.meta.url), 'utf8');
  assert.match(config, /pipi-word-voyage\\\/daily/);
  for (const lang of LANGS) {
    assert.ok(existsSync(new URL(`../src/pages/${lang}/apps/pipi-word-voyage/daily.astro`, import.meta.url)));
  }
});
