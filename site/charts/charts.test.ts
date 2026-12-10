/** Run with: npx tsx --test lib/*.test.ts site/charts/*.test.ts */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addDays, dayScale, dayTicks, daysBetween, linear, niceStep, zeroBasedTicks } from './scale';
import { bandPath, linePath, stack, stepPath } from './paths';
import { squarify } from './treemap';

const close = (a: number, b: number, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, `${a} ≈ ${b}`);

test('linear scale maps ends, inverts ranges and centres a zero-width domain', () => {
  const s = linear(0, 10, 100, 0);
  assert.equal(s(0), 100);
  assert.equal(s(10), 0);
  assert.equal(s(5), 50);
  assert.equal(linear(3, 3, 0, 200)(3), 100);
});

test('day helpers and day scale', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(daysBetween('2026-10-01', '2026-12-09'), 69);
  const s = dayScale('2026-12-01', '2026-12-11', 0, 1000);
  assert.equal(s('2026-12-06'), 500);
  assert.equal(dayScale('2026-12-09', '2026-12-09', 0, 1000)('2026-12-09'), 500);
});

test('nice steps and zero-based ticks', () => {
  assert.equal(niceStep(100, 4), 25);
  assert.equal(niceStep(3.7e9, 4), 1e9);
  assert.deepEqual(zeroBasedTicks(3.7e9), [0, 1e9, 2e9, 3e9, 4e9]);
  assert.deepEqual(zeroBasedTicks(128, 4), [0, 50, 100, 150]);
  assert.deepEqual(zeroBasedTicks(100, 4), [0, 25, 50, 75, 100]);
  assert.deepEqual(zeroBasedTicks(0), [0, 1]);
  const t = zeroBasedTicks(4.79e9);
  assert.ok(t.at(-1)! >= 4.79e9 && t.length <= 6);
});

test('day ticks stay within range, at most max, on calendar boundaries', () => {
  assert.deepEqual(dayTicks('2026-12-09', '2026-12-09'), ['2026-12-09']);
  assert.deepEqual(dayTicks('2026-12-07', '2026-12-09'), ['2026-12-07', '2026-12-08', '2026-12-09']);
  assert.deepEqual(dayTicks('2026-10-01', '2026-12-09'), [
    '2026-10-01',
    '2026-10-15',
    '2026-11-01',
    '2026-11-15',
    '2026-12-01',
  ]);
  const long = dayTicks('2014-05-01', '2026-12-09');
  assert.ok(long.length <= 6 && long.every((d) => d.endsWith('-01-01')));
  for (const [a, b] of [
    ['2026-11-20', '2026-12-09'],
    ['2026-01-01', '2026-12-31'],
  ] as const) {
    const ticks = dayTicks(a, b);
    assert.ok(ticks.length >= 1 && ticks.length <= 6);
    assert.ok(ticks.every((d) => d >= a && d <= b));
  }
});

test('paths: line, band, step', () => {
  assert.equal(linePath([]), '');
  assert.equal(linePath([[0, 1], [2.345, 3]]), 'M0 1 L2.35 3');
  assert.equal(bandPath([[0, 0], [10, 0]], [[0, 5], [10, 5]]), 'M0 0 L10 0 L10 5 L0 5 Z');
  assert.equal(stepPath([[0, 10], [5, 20]], 9), 'M0 10 H5 V20 H9');
  assert.equal(stepPath([[3, 1]], 0), 'M3 1 H3');
});

test('stack: cumulative bands, negatives clamped to zero', () => {
  assert.deepEqual(stack([[1, 2, 3], [4, -1, 0]]), [
    [[0, 1], [0, 4]],
    [[1, 3], [4, 4]],
    [[3, 6], [4, 4]],
  ]);
  assert.deepEqual(stack([]), []);
});

test('treemap: tiles fill the rectangle in proportion, without overlap', () => {
  const rect = { x: 0, y: 0, w: 160, h: 90 };
  const values = [500, 250, 120, 80, 40, 9, 1];
  const tiles = squarify(values.map((v, i) => ({ value: v, data: i })), rect);
  assert.equal(tiles.length, values.length);
  const sum = values.reduce((a, b) => a + b, 0);
  close(tiles.reduce((a, t) => a + t.w * t.h, 0), rect.w * rect.h, 1e-6);
  for (const t of tiles) {
    close((t.w * t.h) / (rect.w * rect.h), t.value / sum, 1e-9);
    assert.ok(t.x >= -1e-9 && t.y >= -1e-9 && t.x + t.w <= 160 + 1e-9 && t.y + t.h <= 90 + 1e-9);
  }
  for (let i = 0; i < tiles.length; i++) {
    for (let j = i + 1; j < tiles.length; j++) {
      const a = tiles[i]!;
      const b = tiles[j]!;
      const overlapW = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
      const overlapH = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
      assert.ok(overlapW <= 1e-9 || overlapH <= 1e-9, `tiles ${i} and ${j} overlap`);
    }
  }
  // Largest first, and the largest tile is not a sliver.
  assert.equal(tiles[0]!.data, 0);
  assert.ok(Math.max(tiles[0]!.w / tiles[0]!.h, tiles[0]!.h / tiles[0]!.w) < 3);
});

test('treemap: one item fills the rect; zero values and empty input give nothing', () => {
  const [only] = squarify([{ value: 7, data: 'x' }], { x: 10, y: 20, w: 30, h: 40 });
  assert.deepEqual({ ...only }, { x: 10, y: 20, w: 30, h: 40, value: 7, data: 'x' });
  assert.deepEqual(squarify([{ value: 0, data: 1 }], { x: 0, y: 0, w: 1, h: 1 }), []);
  assert.deepEqual(squarify([], { x: 0, y: 0, w: 1, h: 1 }), []);
});

import { assignRows, edgeAlign } from './labels';

test('label rows: close labels stack, distant ones share a row, input order kept', () => {
  assert.deepEqual(assignRows([10, 50, 11, 12, 90], 5), [0, 0, 1, 2, 0]);
  assert.deepEqual(assignRows([10, 11, 12, 13], 5, 2), [0, 1, 1, 1]);
  assert.deepEqual(assignRows([], 5), []);
  assert.equal(edgeAlign(2), 'start');
  assert.equal(edgeAlign(50), 'middle');
  assert.equal(edgeAlign(99), 'end');
});

import { rangeTicks } from './scale';

test('range ticks enclose the data without starting at zero', () => {
  assert.deepEqual(rangeTicks(78, 100, 4), [70, 80, 90, 100]);
  const one = rangeTicks(78, 78, 4);
  assert.ok(one[0]! < 78 && one.at(-1)! > 78, 'a single value gets padding');
  const t = rangeTicks(96, 128, 4);
  assert.ok(t[0]! <= 96 && t.at(-1)! >= 128);
});
