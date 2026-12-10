/** Ring (donut) charts. Pure; angles in radians from 12 o'clock, clockwise. */

export interface RingOptions {
  /** Centre and radii, in the SVG's units. */
  cx: number;
  cy: number;
  outer: number;
  inner: number;
  /** Space left between neighbouring segments, measured along the middle of the ring. */
  gap: number;
}

export interface RingSegment<T> {
  data: T;
  value: number;
  /** value / sum of the values drawn. */
  share: number;
  /** Closed path of the segment. */
  path: string;
  /** Middle of the segment, on the middle of the ring: where a label goes. */
  mid: readonly [number, number];
  /** Length of the segment along the middle of the ring, after the gap: what a label has to fit in. */
  arc: number;
}

const n = (v: number) => (Math.round(v * 100) / 100).toString();
const at = (cx: number, cy: number, r: number, a: number) => [cx + r * Math.sin(a), cy - r * Math.cos(a)] as const;

/**
 * One segment per item with a positive value, in input order, starting at
 * 12 o'clock and running clockwise. The angles are the items' shares of
 * their sum, so the ring is always full; items without a positive value are
 * left out (list them beside the chart). A lone segment is a full ring
 * without a gap.
 */
export function ring<T>(items: readonly { value: number | null; data: T }[], o: RingOptions): RingSegment<T>[] {
  const drawn = items.filter((i): i is { value: number; data: T } => i.value !== null && i.value > 0);
  const sum = drawn.reduce((s, i) => s + i.value, 0);
  if (sum <= 0) return [];
  const rm = (o.outer + o.inner) / 2;
  const pad = drawn.length > 1 ? o.gap / rm / 2 : 0;
  let a = 0;
  return drawn.map(({ value, data }) => {
    const share = value / sum;
    const sweep = share * 2 * Math.PI;
    // A sliver narrower than the gap keeps a third of its sweep rather than vanishing.
    const p = Math.min(pad, sweep / 3);
    const a0 = a + p;
    const a1 = a + sweep - p;
    a += sweep;
    const m = (a0 + a1) / 2;
    const arcTo = (r: number, from: number, to: number, cw: 0 | 1) => {
      // A full turn is drawn as two halves: an arc cannot end where it starts.
      const full = Math.abs(to - from) >= 2 * Math.PI - 1e-9;
      const end = at(o.cx, o.cy, r, full ? to - (to - from) * 1e-4 : to);
      const half = at(o.cx, o.cy, r, (from + to) / 2);
      const large = !full && Math.abs(to - from) > Math.PI ? 1 : 0;
      return full
        ? `A${n(r)} ${n(r)} 0 0 ${cw} ${n(half[0])} ${n(half[1])} A${n(r)} ${n(r)} 0 0 ${cw} ${n(end[0])} ${n(end[1])}`
        : `A${n(r)} ${n(r)} 0 ${large} ${cw} ${n(end[0])} ${n(end[1])}`;
    };
    const s = at(o.cx, o.cy, o.outer, a0);
    const i1 = at(o.cx, o.cy, o.inner, a1);
    const path = `M${n(s[0])} ${n(s[1])} ${arcTo(o.outer, a0, a1, 1)} L${n(i1[0])} ${n(i1[1])} ${arcTo(o.inner, a1, a0, 0)} Z`;
    return { data, value, share, path, mid: at(o.cx, o.cy, rm, m), arc: (a1 - a0) * rm };
  });
}
