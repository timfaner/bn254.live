/** Horizontal bar charts. Pure; widths are percent of the track. */

export interface Bar<T> {
  data: T;
  value: number | null;
  /** Percent of the track: the largest value fills it; 0 for no value. */
  width: number;
  /** value / whole; null without a value or a positive whole. */
  share: number | null;
}

/**
 * One bar per item, largest value first, items without a value (null) last.
 * Equal values keep their input order, so pass items in the tie-break order.
 */
export function bars<T>(items: readonly { value: number | null; data: T }[], whole: number | null): Bar<T>[] {
  const max = Math.max(0, ...items.map((i) => i.value ?? 0));
  return items
    .map((item, index) => ({ item, index }))
    .sort((a, b) => (b.item.value ?? -Infinity) - (a.item.value ?? -Infinity) || a.index - b.index)
    .map(({ item }) => ({
      data: item.data,
      value: item.value,
      width: item.value !== null && max > 0 ? (Math.max(0, item.value) / max) * 100 : 0,
      share: item.value !== null && whole !== null && whole > 0 ? item.value / whole : null,
    }));
}
