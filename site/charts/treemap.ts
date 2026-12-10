/**
 * Squarified treemap (Bruls, Huizing, van Wijk): tiles with areas
 * proportional to value, kept as close to square as the greedy row-fill
 * allows. Pure; output is in the units of the given rectangle.
 */

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Tile<T> extends Rect {
  value: number;
  data: T;
}

interface Sized<T> {
  value: number;
  data: T;
  area: number;
}

/** Worst aspect ratio in a row laid along a side of length `side`. */
function worst<T>(row: readonly Sized<T>[], side: number): number {
  const s = row.reduce((t, r) => t + r.area, 0);
  let max = -Infinity;
  let min = Infinity;
  for (const r of row) {
    max = Math.max(max, r.area);
    min = Math.min(min, r.area);
  }
  return Math.max((side * side * max) / (s * s), (s * s) / (side * side * min));
}

/** Places one row against the shorter side of `r`; returns what is left of `r`. */
function place<T>(row: readonly Sized<T>[], r: Rect, out: Tile<T>[]): Rect {
  const s = row.reduce((t, x) => t + x.area, 0);
  if (r.w >= r.h) {
    // Column on the left, items stacked top to bottom.
    const w = s / r.h;
    let y = r.y;
    for (const item of row) {
      const h = item.area / w;
      out.push({ x: r.x, y, w, h, value: item.value, data: item.data });
      y += h;
    }
    return { x: r.x + w, y: r.y, w: r.w - w, h: r.h };
  }
  // Row along the top, items left to right.
  const h = s / r.w;
  let x = r.x;
  for (const item of row) {
    const w = item.area / h;
    out.push({ x, y: r.y, w, h, value: item.value, data: item.data });
    x += w;
  }
  return { x: r.x, y: r.y + h, w: r.w, h: r.h - h };
}

/**
 * Lays out items (largest first) to fill `rect`. Items with value <= 0 are
 * dropped; an empty input or empty rect gives no tiles.
 */
export function squarify<T>(items: readonly { value: number; data: T }[], rect: Rect): Tile<T>[] {
  const list = items.filter((i) => i.value > 0).sort((a, b) => b.value - a.value);
  const sum = list.reduce((t, i) => t + i.value, 0);
  if (list.length === 0 || rect.w <= 0 || rect.h <= 0) return [];
  const k = (rect.w * rect.h) / sum;
  const sized: Sized<T>[] = list.map((i) => ({ ...i, area: i.value * k }));

  const out: Tile<T>[] = [];
  let r = { ...rect };
  let row: Sized<T>[] = [];
  let i = 0;
  while (i < sized.length) {
    const side = Math.min(r.w, r.h);
    const next = [...row, sized[i]!];
    if (row.length === 0 || worst(next, side) <= worst(row, side)) {
      row = next;
      i += 1;
    } else {
      r = place(row, r, out);
      row = [];
    }
  }
  if (row.length > 0) place(row, r, out);
  return out;
}
