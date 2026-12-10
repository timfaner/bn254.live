/** SVG path builders. Coordinates are already scaled; output is rounded. */

export type Pt = readonly [number, number];

const n = (v: number) => (Math.round(v * 100) / 100).toString();

/** Polyline through points ("M x y L x y ..."). Empty for no points. */
export function linePath(points: readonly Pt[]): string {
  return points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${n(x)} ${n(y)}`).join(' ');
}

/**
 * Closed area between an upper and a lower edge that share x positions
 * (upper left to right, then lower right to left).
 */
export function bandPath(upper: readonly Pt[], lower: readonly Pt[]): string {
  if (upper.length === 0) return '';
  const back = [...lower].reverse();
  return `${linePath(upper)} ${back.map(([x, y]) => `L${n(x)} ${n(y)}`).join(' ')} Z`;
}

/**
 * Step line: each value holds until the next point, and the last one until
 * `endX`. Points must be sorted by x.
 */
export function stepPath(points: readonly Pt[], endX: number): string {
  if (points.length === 0) return '';
  const parts: string[] = [`M${n(points[0]![0])} ${n(points[0]![1])}`];
  for (let i = 1; i < points.length; i++) {
    parts.push(`H${n(points[i]![0])}`, `V${n(points[i]![1])}`);
  }
  parts.push(`H${n(Math.max(endX, points.at(-1)![0]))}`);
  return parts.join(' ');
}

/**
 * Cumulative layers for a stacked chart. values[i][k] is series k at point i;
 * returns per series k the [lower, upper] value at each point.
 */
export function stack(values: readonly (readonly number[])[]): [number, number][][] {
  const series = values[0]?.length ?? 0;
  const out: [number, number][][] = Array.from({ length: series }, () => []);
  for (const row of values) {
    let base = 0;
    for (let k = 0; k < series; k++) {
      const v = Math.max(0, row[k] ?? 0);
      out[k]!.push([base, base + v]);
      base += v;
    }
  }
  return out;
}
