/**
 * Layout of the overview's security-estimate chart: published estimates in
 * bits over a window of days. Pure; the component only renders what this
 * returns.
 *
 *  - The reviewed estimate is a step line. One made before the window still
 *    holds at its left edge (`carried`); reviewed estimates inside the window
 *    are where the line steps.
 *  - Every other estimate is a labelled point. Estimates of the same value
 *    on the same day share one point and one label.
 *  - Labels are placed once per layout (a range of plot widths) so that
 *    none touches another label, a point or the line at any width in it.
 */
import { boxAt, boxesOverlap, placeLabels, type Box, type PlacedLabel } from './labels';
import { linePath, stepPath } from './paths';
import { dayScale, dayTicks, linear, rangeTicks } from './scale';

export interface Estimate<T> {
  date: string;
  bits: number;
  item: T;
}

export interface EstimateWindowInput<T> {
  /** First and last day drawn (inclusive). */
  from: string;
  to: string;
  /** The latest reviewed estimate made before `from`, if any. */
  carried: Estimate<T> | null;
  /** Reviewed estimates dated in the window, oldest first. */
  reviewed: Estimate<T>[];
  /** Other estimates dated in the window. */
  claims: Estimate<T>[];
}

export interface EstimateChartOptions<T = unknown> {
  /** Plot height in px; the y scale leaves `padTop` and `padBottom` free. */
  height: number;
  padTop: number;
  padBottom: number;
  /** Smallest span of the y axis in bits, so close values are not blown up. */
  minSpan: number;
  /**
   * A fixed y axis instead of one fitted to the values: [low, high, step]
   * in bits. It still widens, by whole steps, to enclose every value.
   */
  domain?: readonly [number, number, number];
  /** Width of the SVG's viewBox (its height is `height`). */
  viewWidth: number;
  /** Label size: width = characters x charWidth + 2 x labelPad. */
  labelHeight: number;
  charWidth: number;
  labelPad: number;
  /** Radius of a claim's mark (also the room kept around it). */
  radius: number;
  /** Plot widths in px each layout must hold for. */
  layouts: Record<string, readonly [number, number]>;
  /** `items` are the claims sharing the label (same day and value). */
  claimText: (bits: number, count: number, items: T[]) => string;
  lineText: (bits: number) => string;
}

export interface ClaimPoint<T> {
  date: string;
  bits: number;
  /** Same-day estimates of this value, oldest first. */
  items: T[];
  fx: number;
  y: number;
  text: string;
}

export interface EstimateChart<T> {
  ticks: { v: number; y: number }[];
  /** The y position (px) of a value in bits, for reference lines; null for an empty chart. */
  bitsY: ((bits: number) => number) | null;
  xTicks: { date: string; fx: number }[];
  /** The reviewed line, in viewBox units; null when no reviewed estimate reaches the window. */
  line: {
    path: string;
    /** The value at the right edge. */
    bits: number;
    label: { text: string; fx: number; dx: number; top: number; width: number };
  } | null;
  /**
   * Dashed line joining the claims in date order (same day: higher first),
   * in viewBox units. It starts on the reviewed line, at the latest reviewed
   * estimate made before the first claim, to show how far the claims sit
   * below it. It joins published figures and is not itself an estimate.
   * Null with no claim, or with one claim and no reviewed line to start from.
   */
  trend: string | null;
  /** Reviewed estimates inside the window: marks on the line. */
  steps: (Estimate<T> & { fx: number; y: number })[];
  /** Other estimates, oldest first. */
  claims: ClaimPoint<T>[];
  /** Per layout, one label per claim (same order as `claims`). */
  labels: Record<string, PlacedLabel[]>;
}

/** Same-day estimates of the same value become one point; oldest first. */
export function mergeClaims<T>(claims: readonly Estimate<T>[]): { date: string; bits: number; items: T[] }[] {
  const out: { date: string; bits: number; items: T[] }[] = [];
  for (const c of [...claims].sort((a, b) => a.date.localeCompare(b.date))) {
    const same = out.find((o) => o.date === c.date && o.bits === c.bits);
    if (same) same.items.push(c.item);
    else out.push({ date: c.date, bits: c.bits, items: [c.item] });
  }
  return out;
}

/**
 * Ticks every `step` bits from `low` to `high`, widened by whole steps to
 * enclose every value with a bit to spare.
 */
export function domainTicks(values: readonly number[], [low, high, step]: readonly [number, number, number]): number[] {
  if (step <= 0 || high < low) return [];
  let lo = low;
  let hi = high;
  for (const v of values) {
    while (v - 2 < lo) lo -= step;
    while (v + 2 > hi) hi += step;
  }
  const ticks: number[] = [];
  for (let v = lo; v <= hi + 1e-9; v += step) ticks.push(+v.toPrecision(12));
  return ticks;
}

/** Ticks enclosing every value with a bit to spare, at least `minSpan` wide. */
export function bitTicks(values: readonly number[], minSpan: number): number[] {
  if (values.length === 0) return [];
  let lo = Math.min(...values) - 2;
  let hi = Math.max(...values) + 2;
  if (hi - lo < minSpan) {
    const pad = (minSpan - (hi - lo)) / 2;
    lo -= pad;
    hi += pad;
  }
  return rangeTicks(lo, hi, 4);
}

export function estimateChart<T>(input: EstimateWindowInput<T>, o: EstimateChartOptions<T>): EstimateChart<T> {
  const { from, to, carried, reviewed } = input;
  const merged = mergeClaims(input.claims);
  const values = [...(carried ? [carried.bits] : []), ...reviewed.map((e) => e.bits), ...merged.map((c) => c.bits)];
  const ticks = o.domain
    ? values.length > 0
      ? domainTicks(values, o.domain)
      : []
    : bitTicks(values, o.minSpan);
  const empty = { ticks: [], bitsY: null, xTicks: [], line: null, trend: null, steps: [], claims: [], labels: {} };
  if (ticks.length === 0) return empty;

  const y = linear(ticks[0]!, ticks.at(-1)!, o.height - o.padBottom, o.padTop);
  const fx = dayScale(from, to, 0, 1);
  const labelWidth = (text: string) => text.length * o.charWidth + 2 * o.labelPad;
  const allWidths = Object.values(o.layouts);
  const span: readonly [number, number] = [
    Math.min(...allWidths.map((w) => w[0])),
    Math.max(...allWidths.map((w) => w[1])),
  ];

  const steps = [...reviewed]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((e) => ({ ...e, fx: fx(e.date), y: y(e.bits) }));
  const claims: ClaimPoint<T>[] = merged.map((c) => ({
    ...c,
    fx: fx(c.date),
    y: y(c.bits),
    text: o.claimText(c.bits, c.items.length, c.items),
  }));

  // The reviewed line and what it must not be covered by: its segments and marks.
  const vertices = [...(carried ? [{ fx: 0, y: y(carried.bits) }] : []), ...steps];
  const obstacles: Box[] = [];
  vertices.forEach((v, i) => {
    const next = vertices[i + 1];
    const endFx = next ? next.fx : 1;
    obstacles.push({ fl: v.fx, dl: 0, fr: endFx, dr: 0, top: v.y - 1, bottom: v.y + 1 });
    if (next && next.y !== v.y)
      obstacles.push(boxAt(next.fx, -1, 2, Math.min(v.y, next.y), Math.abs(next.y - v.y)));
  });
  for (const s of steps) obstacles.push(boxAt(s.fx, -o.radius, 2 * o.radius, s.y - o.radius, 2 * o.radius));
  const dots = claims.map((c) => boxAt(c.fx, -o.radius, 2 * o.radius, c.y - o.radius, 2 * o.radius));

  let line: EstimateChart<T>['line'] = null;
  const last = vertices.at(-1);
  if (last) {
    const bits = steps.at(-1)?.bits ?? carried!.bits;
    const text = o.lineText(bits);
    const w = labelWidth(text);
    const h = o.labelHeight;
    // Along the last segment, which shows that value: at its right end above
    // the line, else below it, else at the segment's left end.
    const candidates = [
      { fx: 1, dx: -w, top: last.y - 4 - h },
      { fx: 1, dx: -w, top: last.y + 4 },
      { fx: last.fx, dx: 0, top: last.y - 4 - h },
      { fx: last.fx, dx: 0, top: last.y + 4 },
    ].filter((c) => c.top >= 0 && c.top + h <= o.height);
    const fits = (c: { fx: number; dx: number; top: number }) =>
      ![...obstacles, ...dots].some((b) => boxesOverlap(boxAt(c.fx, c.dx, w, c.top, h), b, span, 1));
    const at = candidates.find(fits) ?? candidates[0] ?? { fx: 1, dx: -w, top: Math.max(0, last.y - 4 - h) };
    obstacles.push(boxAt(at.fx, at.dx, w, at.top, h));
    line = {
      path: stepPath(
        vertices.map((v) => [v.fx * o.viewWidth, v.y] as const),
        o.viewWidth,
      ),
      bits,
      label: { text, ...at, width: w },
    };
  }

  const joined = [...claims].sort((a, b) => a.date.localeCompare(b.date) || b.bits - a.bits);
  const start = joined[0] ? vertices.filter((v) => v.fx <= joined[0]!.fx).at(-1) : undefined;
  const trendPts = [...(start ? [start] : []), ...joined].map((p) => [p.fx * o.viewWidth, p.y] as const);
  const trend = trendPts.length > 1 ? linePath(trendPts) : null;

  // Newest first, so the latest claims get the closest places.
  const order = claims
    .map((_, i) => i)
    .sort((a, b) => claims[b]!.date.localeCompare(claims[a]!.date) || claims[a]!.bits - claims[b]!.bits);
  const labels: Record<string, PlacedLabel[]> = {};
  for (const [key, widths] of Object.entries(o.layouts)) {
    const placed = placeLabels(
      order.map((i) => ({ fx: claims[i]!.fx, y: claims[i]!.y, width: labelWidth(claims[i]!.text) })),
      obstacles,
      { widths, height: o.height, labelHeight: o.labelHeight, radius: o.radius, gap: 2, maxSteps: 4 },
    );
    const byClaim: PlacedLabel[] = new Array(claims.length);
    order.forEach((i, k) => (byClaim[i] = placed[k]!));
    labels[key] = byClaim;
  }

  return {
    ticks: ticks.map((v) => ({ v, y: y(v) })),
    bitsY: y,
    xTicks: dayTicks(from, to, 6).map((date) => ({ date, fx: fx(date) })),
    line,
    trend,
    steps,
    claims,
    labels,
  };
}
