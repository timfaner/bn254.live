/**
 * Stacks labels that would collide. Positions are in any unit (here: percent
 * of chart width); each gets the first row whose previous label is at least
 * `gap` away. Rows beyond `maxRows` reuse the last row.
 */
export function assignRows(positions: readonly number[], gap: number, maxRows = 3): number[] {
  const order = positions.map((p, i) => [p, i] as const).sort((a, b) => a[0] - b[0]);
  const lastInRow: number[] = [];
  const rows = new Array<number>(positions.length).fill(0);
  for (const [p, i] of order) {
    let row = lastInRow.findIndex((last) => p - last >= gap);
    if (row === -1) row = lastInRow.length < maxRows ? lastInRow.length : maxRows - 1;
    lastInRow[row] = p;
    rows[i] = row;
  }
  return rows;
}

/** Horizontal anchoring for a label at `pct` percent so it stays inside the box. */
export const edgeAlign = (pct: number, margin = 6): 'start' | 'middle' | 'end' =>
  pct < margin ? 'start' : pct > 100 - margin ? 'end' : 'middle';

// ------------------------------------------------------ labels beside points
//
// Charts drawn in percent of a box whose width is only known in the browser
// (and changes with it) but whose height is fixed in px. A box's horizontal
// edges are therefore a fraction of the width plus a px offset, and a
// placement is checked over a whole range of widths: both ends suffice,
// because every edge moves linearly with the width.

/** left = fl * width + dl, right = fr * width + dr (px); top and bottom in px. */
export interface Box {
  fl: number;
  dl: number;
  fr: number;
  dr: number;
  top: number;
  bottom: number;
}

/** A box `w` px wide whose left edge is `dx` px from the fraction `fx` of the width. */
export const boxAt = (fx: number, dx: number, w: number, top: number, h: number): Box => ({
  fl: fx,
  dl: dx,
  fr: fx,
  dr: dx + w,
  top,
  bottom: top + h,
});

/**
 * True when the boxes come within `pad` px of each other at any width in
 * [w0, w1]. They stay apart only if they are apart vertically, or on the same
 * side of each other at both widths (in between, edges move linearly).
 */
export function boxesOverlap(a: Box, b: Box, [w0, w1]: readonly [number, number], pad = 0): boolean {
  if (a.top >= b.bottom + pad || b.top >= a.bottom + pad) return false;
  const leftOf = (p: Box, q: Box, w: number) => p.fr * w + p.dr + pad <= q.fl * w + q.dl;
  if (leftOf(a, b, w0) && leftOf(a, b, w1)) return false;
  if (leftOf(b, a, w0) && leftOf(b, a, w1)) return false;
  return true;
}

export interface LabelPoint {
  /** The point: fraction of the width, and px from the top. */
  fx: number;
  y: number;
  /** Width of its label in px. */
  width: number;
}

export interface PlacedLabel {
  /** The label's left edge: `dx` px from the point's x (fx of the width). */
  fx: number;
  dx: number;
  top: number;
  width: number;
  /** A vertical line from the point to a label moved away from it (at fx). */
  leader: { top: number; height: number } | null;
}

export interface PlaceOptions {
  /** Plot widths in px over which no two labels may touch. */
  widths: readonly [number, number];
  /** Plot height in px; labels stay inside it. */
  height: number;
  labelHeight: number;
  /** Radius of the point's mark: every point is an obstacle. */
  radius: number;
  /** Space between a point and its label, and between labels. */
  gap: number;
  /** How many label heights a label may move away from its point. */
  maxSteps: number;
}

/**
 * Places one label per point, in the order given (put the most important
 * first), each above or below its point, centred or hanging to either side,
 * moving away a label height at a time (with a leader line back to the
 * point) until it touches no point, no other label and no obstacle at any
 * width in `widths`. Labels stay inside the plot. When nothing fits, the
 * position with the fewest collisions is used. Returns labels in input
 * order.
 */
export function placeLabels(
  points: readonly LabelPoint[],
  obstacles: readonly Box[],
  { widths, height, labelHeight: h, radius: r, gap, maxSteps }: PlaceOptions,
): PlacedLabel[] {
  const [w0] = widths;
  const dots = points.map((p) => boxAt(p.fx, -r, 2 * r, p.y - r, 2 * r));
  const taken: Box[] = [...obstacles, ...dots];
  const out: PlacedLabel[] = [];

  points.forEach((p, i) => {
    const w = p.width;
    // Keep the label inside [0, width]: checked at the narrowest width, it holds at every wider one.
    // (+ 0 turns -0 into 0.)
    const clampDx = (dx: number) => Math.min(Math.max(dx, -p.fx * w0), (1 - p.fx) * w0 - w) + 0;
    let best: { label: PlacedLabel; hits: number } | null = null;
    search: for (let k = 0; k <= maxSteps; k++) {
      for (const side of ['above', 'below'] as const) {
        const top =
          side === 'above' ? p.y - r - gap - h - k * (h + gap) : p.y + r + gap + k * (h + gap);
        if (top < 0 || top + h > height) continue;
        for (const dx0 of [-w / 2, -(w - r), -r]) {
          const dx = clampDx(dx0);
          const box = boxAt(p.fx, dx, w, top, h);
          const leader =
            k === 0
              ? null
              : side === 'above'
                ? { top: top + h, height: p.y - r - (top + h) }
                : { top: p.y + r, height: top - (p.y + r) };
          const parts = leader ? [box, boxAt(p.fx, -0.5, 1, leader.top, leader.height)] : [box];
          const hits = taken.filter(
            (o, j) => j !== obstacles.length + i && parts.some((b) => boxesOverlap(b, o, widths, 1)),
          ).length;
          const label = { fx: p.fx, dx, top, width: w, leader };
          if (!best || hits < best.hits) best = { label, hits };
          if (hits === 0) break search;
        }
      }
    }
    // A plot too small for any position: centred above, wherever that is.
    const label = best?.label ?? { fx: p.fx, dx: -w / 2, top: p.y - r - gap - h, width: w, leader: null };
    out.push(label);
    taken.push(boxAt(label.fx, label.dx, w, label.top, h));
    if (label.leader) taken.push(boxAt(label.fx, -0.5, 1, label.leader.top, label.leader.height));
  });
  return out;
}
