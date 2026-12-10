/** Run with: npx tsx --test site/charts/estimates.test.ts */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bars } from './bars';
import { boxAt, boxesOverlap, placeLabels, type Box, type PlacedLabel } from './labels';
import { bitTicks, domainTicks, estimateChart, mergeClaims, type EstimateChartOptions, type EstimateWindowInput } from './estimates';

// ------------------------------------------------------------------- bars

test('bars: largest first, no value last, ties in input order, widths against the largest', () => {
  const out = bars(
    [
      { value: 3, data: 'a' },
      { value: null, data: 'none' },
      { value: 14, data: 'b' },
      { value: 3, data: 'c' },
      { value: 0, data: 'zero' },
    ],
    20,
  );
  assert.deepEqual(
    out.map((b) => b.data),
    ['b', 'a', 'c', 'zero', 'none'],
  );
  assert.equal(out[0]!.width, 100);
  assert.equal(out[1]!.width, (3 / 14) * 100);
  assert.equal(out[1]!.share, 3 / 20);
  // No value: no bar and no share, never 0 dressed up as a figure.
  assert.equal(out[4]!.width, 0);
  assert.equal(out[4]!.share, null);
  assert.equal(out[3]!.share, 0);
});

test('bars: no positive whole means no shares; all null means no widths', () => {
  const out = bars([{ value: null, data: 1 }, { value: null, data: 2 }], null);
  assert.deepEqual(
    out.map((b) => [b.data, b.width, b.share]),
    [
      [1, 0, null],
      [2, 0, null],
    ],
  );
  assert.equal(bars([{ value: 5, data: 1 }], 0)[0]!.share, null);
  assert.deepEqual(bars([], 10), []);
});

// ---------------------------------------------------------- label boxes

test('boxes: apart vertically, or on the same side at both widths', () => {
  const a = boxAt(0.5, 0, 20, 0, 10);
  const below = boxAt(0.5, 0, 20, 12, 10);
  assert.equal(boxesOverlap(a, below, [200, 1000]), false);
  assert.equal(boxesOverlap(a, below, [200, 1000], 3), true, 'within the padding');
  // 10% apart: 20px at 200px wide, 100px at 1000px; labels are 20px wide.
  const right = boxAt(0.6, 0, 20, 0, 10);
  assert.equal(boxesOverlap(a, right, [200, 1000]), false);
  assert.equal(boxesOverlap(a, right, [150, 1000]), true, 'too close at the narrow end');
  // A label hung to the left of a point further right swaps sides as the width grows.
  const swapped = boxAt(0.55, -40, 20, 0, 10);
  assert.equal(boxesOverlap(a, swapped, [100, 100]), false);
  assert.equal(boxesOverlap(a, swapped, [100, 1000]), true);
  // A segment spanning part of the width.
  const segment: Box = { fl: 0, dl: 0, fr: 0.4, dr: 0, top: 4, bottom: 6 };
  assert.equal(boxesOverlap(a, segment, [200, 1000]), false);
  assert.equal(boxesOverlap(boxAt(0.3, 0, 10, 0, 10), segment, [200, 1000]), true);
});

const OPTS = { height: 200, labelHeight: 16, radius: 5, gap: 2, maxSteps: 4 } as const;

/** Every pair of labels, and every label and point, apart at both widths. */
function assertClear(
  points: { fx: number; y: number }[],
  labels: PlacedLabel[],
  widths: readonly [number, number],
  extra: Box[] = [],
) {
  const boxes = labels.map((l) => boxAt(l.fx, l.dx, l.width, l.top, OPTS.labelHeight));
  boxes.forEach((b, i) => {
    assert.ok(b.top >= 0 && b.bottom <= OPTS.height, `label ${i} inside the plot`);
    for (const w of widths) {
      assert.ok(b.fl * w + b.dl >= -1e-9 && b.fr * w + b.dr <= w + 1e-9, `label ${i} inside at ${w}px`);
    }
    boxes.forEach((c, j) => {
      if (j > i) assert.equal(boxesOverlap(b, c, widths), false, `labels ${i} and ${j} touch`);
    });
    points.forEach((p, j) => {
      const dot = boxAt(p.fx, -OPTS.radius, 2 * OPTS.radius, p.y - OPTS.radius, 2 * OPTS.radius);
      assert.equal(boxesOverlap(b, dot, widths), false, `label ${i} covers point ${j}`);
    });
    for (const o of extra) assert.equal(boxesOverlap(b, o, widths), false, `label ${i} covers an obstacle`);
  });
}

test('labels: a lone point gets its label centred right above it', () => {
  const [l] = placeLabels([{ fx: 0.5, y: 100, width: 30 }], [], { ...OPTS, widths: [200, 1200] });
  assert.deepEqual(l, { fx: 0.5, dx: -15, top: 100 - 5 - 2 - 16, width: 30, leader: null });
});

test('labels: clustered points (days and bits apart) never collide, at any width in the range', () => {
  // The shape of early December 2026: four claims within a week, three of them within three bits.
  const points = [
    { fx: 29 / 35, y: 112, width: 29 },
    { fx: 32 / 35, y: 115, width: 29 },
    { fx: 33 / 35, y: 122, width: 29 },
    { fx: 1, y: 151, width: 29 },
  ];
  const line: Box = { fl: 0, dl: 0, fr: 1, dr: 0, top: 35, bottom: 37 };
  for (const widths of [
    [200, 1200],
    [520, 1200],
  ] as const) {
    const labels = placeLabels(points, [line], { ...OPTS, widths });
    assert.equal(labels.length, points.length);
    assertClear(points, labels, widths, [line]);
    // A label moved away from its point is joined to it by a leader.
    for (const [i, l] of labels.entries()) {
      if (l.leader) {
        const p = points[i]!;
        const above = l.top < p.y;
        assert.equal(above ? l.top + 16 : p.y + 5, l.leader.top);
        assert.equal(above ? p.y - 5 : l.top, l.leader.top + l.leader.height);
      }
    }
  }
});

test('labels: points at the edges keep their labels inside the plot', () => {
  const points = [
    { fx: 0, y: 100, width: 40 },
    { fx: 1, y: 100, width: 40 },
  ];
  const labels = placeLabels(points, [], { ...OPTS, widths: [200, 1200] });
  assertClear(points, labels, [200, 1200]);
  assert.equal(labels[0]!.dx, 0);
  assert.equal(labels[1]!.dx, -40);
});

// -------------------------------------------------------- estimate chart

const CHART: EstimateChartOptions = {
  height: 200,
  padTop: 26,
  padBottom: 8,
  minSpan: 20,
  viewWidth: 1000,
  labelHeight: 16,
  charWidth: 7,
  labelPad: 4,
  radius: 5,
  layouts: { narrow: [200, 1200], wide: [520, 1200] },
  claimText: (bits, n) => (n > 1 ? `${bits}* ×${n}` : `${bits}*`),
  lineText: (bits) => `${bits} reviewed`,
};

const e = (date: string, bits: number, item: string) => ({ date, bits, item });

const december: EstimateWindowInput<string> = {
  from: '2026-11-05',
  to: '2026-12-09',
  carried: e('2019-11-01', 100, 'old-reviewed'),
  reviewed: [e('2026-11-16', 100, 'recent-reviewed')],
  claims: [
    e('2026-12-03', 79, 'a'),
    e('2026-12-06', 78, 'b'),
    e('2026-12-07', 76, 'c'),
    e('2026-12-09', 68, 'd1'),
    e('2026-12-09', 68, 'd2'),
  ],
};

test('merge: same-day claims of one value share a point, oldest first', () => {
  assert.deepEqual(mergeClaims([e('2026-12-09', 68, 'x'), e('2026-12-08', 70, 'y'), e('2026-12-09', 68, 'z')]), [
    { date: '2026-12-08', bits: 70, items: ['y'] },
    { date: '2026-12-09', bits: 68, items: ['x', 'z'] },
  ]);
  // Same day, different values: two points.
  assert.equal(mergeClaims([e('2026-12-09', 68, 'x'), e('2026-12-09', 70, 'y')]).length, 2);
});

test('bit ticks enclose every value, at least the minimum span', () => {
  const t = bitTicks([68, 79, 100], 20);
  assert.ok(t[0]! <= 66 && t.at(-1)! >= 102);
  const one = bitTicks([100], 20);
  assert.ok(one[0]! <= 90 && one.at(-1)! >= 110);
  assert.deepEqual(bitTicks([], 20), []);
});

test('domain ticks: a fixed axis, widened by whole steps to enclose every value', () => {
  assert.deepEqual(domainTicks([68, 100], [60, 110, 10]), [60, 70, 80, 90, 100, 110]);
  // A value within 2 bits of an end, or past it, adds a step on that side.
  assert.deepEqual(domainTicks([59, 109], [60, 110, 10]), [50, 60, 70, 80, 90, 100, 110, 120]);
  assert.deepEqual(domainTicks([128], [60, 110, 10]).at(-1), 130);
  assert.deepEqual(domainTicks([], [60, 110, 10]), [60, 70, 80, 90, 100, 110]);
});

test('estimate chart: a fixed domain sets the axis and places reference values on it', () => {
  const c = estimateChart(december, { ...CHART, domain: [60, 110, 10] });
  assert.deepEqual(
    c.ticks.map((t) => t.v),
    [60, 70, 80, 90, 100, 110],
  );
  const y80 = c.bitsY!(80);
  assert.equal(y80, c.ticks.find((t) => t.v === 80)!.y);
  assert.ok(c.claims.at(-1)!.y > y80, '68 sits below the 80-bit line');
  assert.equal(estimateChart({ from: '2026-11-05', to: '2026-12-09', carried: null, reviewed: [], claims: [] }, { ...CHART, domain: [60, 110, 10] }).bitsY, null);
});

test('estimate chart: the reviewed line runs from the left edge and ends at the reviewed value', () => {
  const c = estimateChart(december, CHART);
  assert.ok(c.line);
  assert.equal(c.line.bits, 100);
  assert.match(c.line.path, /^M0 /, 'starts at the left edge: carried in from before the window');
  assert.match(c.line.path, /H1000$/, 'holds to the right edge');
  assert.equal(c.line.label.text, '100 reviewed');
  assert.deepEqual(
    c.steps.map((s) => s.item),
    ['recent-reviewed'],
  );
  // Same-day duplicates share one labelled point.
  assert.deepEqual(
    c.claims.map((p) => [p.date, p.text]),
    [
      ['2026-12-03', '79*'],
      ['2026-12-06', '78*'],
      ['2026-12-07', '76*'],
      ['2026-12-09', '68* ×2'],
    ],
  );
  assert.equal(c.claims.at(-1)!.fx, 1);
  // Lower bits sit lower.
  assert.ok(c.claims[3]!.y > c.claims[0]!.y && c.claims[0]!.y > c.steps[0]!.y);
  // Ticks enclose every value and stay inside the plot.
  for (const tk of c.ticks) assert.ok(tk.y >= 0 && tk.y <= CHART.height);
  assert.ok(c.ticks[0]!.v <= 68 && c.ticks.at(-1)!.v >= 100);
  assert.ok(c.xTicks.every((x) => x.date >= december.from && x.date <= december.to));
});

test('estimate chart: no label touches another, a point or the line label, in either layout', () => {
  const c = estimateChart(december, CHART);
  const lineLabel = c.line!.label;
  const lineBox = boxAt(lineLabel.fx, lineLabel.dx, lineLabel.width, lineLabel.top, CHART.labelHeight);
  for (const [key, widths] of Object.entries(CHART.layouts)) {
    const labels = c.labels[key]!;
    assert.equal(labels.length, c.claims.length);
    assertClear(c.claims, labels, widths, [lineBox, ...c.steps.map((s) => boxAt(s.fx, -5, 10, s.y - 5, 10))]);
  }
  // The line label itself is clear of every point.
  for (const p of c.claims) {
    assert.equal(boxesOverlap(lineBox, boxAt(p.fx, -5, 10, p.y - 5, 10), [200, 1200]), false);
  }
});

test('estimate chart: a newer reviewed estimate inside the window steps the line', () => {
  const c = estimateChart(
    { ...december, reviewed: [e('2026-11-16', 100, 'r1'), e('2026-12-01', 90, 'r2')] },
    CHART,
  );
  assert.equal(c.line!.bits, 90);
  assert.match(c.line!.path, /^M0 [\d.]+ H[\d.]+ V[\d.]+ H[\d.]+ V[\d.]+ H1000$/);
});

test('estimate chart: no reviewed estimate means no line; nothing at all means an empty chart', () => {
  const c = estimateChart({ ...december, carried: null, reviewed: [] }, CHART);
  assert.equal(c.line, null);
  assert.equal(c.claims.length, 4);
  const empty = estimateChart({ from: '2026-11-05', to: '2026-12-09', carried: null, reviewed: [], claims: [] }, CHART);
  assert.deepEqual(empty.ticks, []);
  assert.equal(empty.line, null);
  // Only the carried estimate: a flat line across the whole window.
  const flat = estimateChart({ ...december, reviewed: [], claims: [] }, CHART);
  assert.match(flat.line!.path, /^M0 [\d.]+ H1000$/);
});

test('estimate chart: a dashed line joins the claims in date order, starting on the reviewed line', () => {
  const c = estimateChart(december, CHART);
  const pts = c.trend!.split(/[ML]/).filter(Boolean).map((p) => p.trim().split(' ').map(Number));
  // The reviewed estimate of Nov 16, then the four claim points.
  assert.equal(pts.length, 5);
  assert.deepEqual(pts[0], [Math.round(c.steps[0]!.fx * 100000) / 100, Math.round(c.steps[0]!.y * 100) / 100]);
  assert.equal(pts.at(-1)![0], 1000);
  for (let i = 1; i < pts.length; i++) {
    assert.ok(pts[i]![0]! > pts[i - 1]![0]!, 'left to right');
    assert.ok(pts[i]![1]! > pts[i - 1]![1]!, 'each claim here is lower than the one before');
  }
  // Only a carried estimate: the line starts at the left edge, on the reviewed line.
  const carried = estimateChart({ ...december, reviewed: [] }, CHART);
  assert.match(carried.trend!, /^M0 /);
  // No reviewed line: the claims alone are joined; one claim alone is not a line.
  const alone = estimateChart({ ...december, carried: null, reviewed: [] }, CHART);
  assert.equal(alone.trend!.split('L').length, 4);
  const one = estimateChart({ ...december, carried: null, reviewed: [], claims: [e('2026-12-03', 79, 'a')] }, CHART);
  assert.equal(one.trend, null);
  assert.equal(estimateChart({ ...december, claims: [] }, CHART).trend, null);
});

// ------------------------------------------------------------------- ring

test('ring: shares of the values drawn, clockwise from the top, null and zero left out', async () => {
  const { ring } = await import('./donut');
  const o = { cx: 100, cy: 100, outer: 100, inner: 60, gap: 2 };
  const segs = ring(
    [
      { value: 2, data: 'a' },
      { value: null, data: 'none' },
      { value: 1, data: 'b' },
      { value: 0, data: 'zero' },
      { value: 1, data: 'c' },
    ],
    o,
  );
  assert.deepEqual(
    segs.map((s) => [s.data, s.share]),
    [
      ['a', 0.5],
      ['b', 0.25],
      ['c', 0.25],
    ],
  );
  // Half the ring, starting at the top: its middle is at 3 o'clock, on the middle radius.
  assert.ok(Math.abs(segs[0]!.mid[0] - 180) < 1e-9 && Math.abs(segs[0]!.mid[1] - 100) < 1e-9);
  assert.ok(segs[1]!.mid[0] < 100 && segs[1]!.mid[1] > 100, 'second quarter: lower left');
  assert.ok(segs[2]!.mid[0] < 100 && segs[2]!.mid[1] < 100, 'last quarter: upper left');
  // The gap is taken off each segment: half the ring at radius 80 is 80π long, less 2.
  assert.ok(Math.abs(segs[0]!.arc - (80 * Math.PI - 2)) < 1e-9);
  for (const s of segs) assert.match(s.path, /^M[\d. -]+ A[\d. -]+ L[\d. -]+ A[\d. -]+ Z$/);
  assert.match(segs[0]!.path, / 0 0 1 /, 'half a turn or less is the small arc');
});

test('ring: one item is a full ring without a gap; nothing to draw is empty; more than half is a large arc', async () => {
  const { ring } = await import('./donut');
  const o = { cx: 100, cy: 100, outer: 100, inner: 60, gap: 2 };
  const [only] = ring([{ value: 5, data: 'x' }], o);
  assert.equal(only!.share, 1);
  assert.ok(Math.abs(only!.arc - 160 * Math.PI) < 1e-9);
  assert.equal(only!.path.match(/A/g)!.length, 4, 'two half arcs outside, two inside');
  assert.deepEqual(ring([{ value: null, data: 'x' }, { value: 0, data: 'y' }], o), []);
  const [big, sliver] = ring([{ value: 999, data: 'big' }, { value: 1, data: 'sliver' }], o);
  assert.match(big!.path, / 0 1 1 /);
  assert.ok(sliver!.arc > 0, 'a sliver narrower than the gap is still drawn');
});
