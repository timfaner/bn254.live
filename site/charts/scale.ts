/**
 * Scales and ticks for the build-time charts. Pure functions, no DOM.
 * Dates are "YYYY-MM-DD" strings (UTC days) throughout.
 */

export const DAY_MS = 86_400_000;

/** "YYYY-MM-DD" -> ms since epoch (UTC midnight). */
export const dayToMs = (day: string): number => Date.parse(`${day.slice(0, 10)}T00:00:00Z`);

/** ms -> "YYYY-MM-DD" (UTC). */
export const msToDay = (ms: number): string => new Date(ms).toISOString().slice(0, 10);

/** Whole days from a to b (b later = positive). */
export const daysBetween = (a: string, b: string): number => Math.round((dayToMs(b) - dayToMs(a)) / DAY_MS);

/** Adds n days to a day string. */
export const addDays = (day: string, n: number): string => msToDay(dayToMs(day) + n * DAY_MS);

/**
 * Linear map from [d0, d1] to [r0, r1]. A zero-width domain maps every value
 * to the middle of the range, so a single data point sits centred.
 */
export function linear(d0: number, d1: number, r0: number, r1: number): (v: number) => number {
  if (d1 === d0) return () => (r0 + r1) / 2;
  const k = (r1 - r0) / (d1 - d0);
  return (v) => r0 + (v - d0) * k;
}

/** Day-string scale over [first, last]. */
export function dayScale(first: string, last: string, r0: number, r1: number): (day: string) => number {
  const s = linear(dayToMs(first), dayToMs(last), r0, r1);
  return (day) => s(dayToMs(day));
}

/** A "nice" step (1, 2, 2.5 or 5 x 10^n) giving about `count` intervals over `span`. */
export function niceStep(span: number, count: number): number {
  if (!(span > 0) || count < 1) return 1;
  const raw = span / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const norm = raw / mag;
  const nice = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10;
  return nice * mag;
}

/**
 * Ticks from 0 up to at least `max`, about `count` intervals. The last tick
 * is the top of the axis (>= max). max <= 0 gives [0, 1] so an empty chart
 * still has an axis.
 */
export function zeroBasedTicks(max: number, count = 4): number[] {
  if (!(max > 0)) return [0, 1];
  const step = niceStep(max, count);
  const top = Math.ceil(max / step - 1e-9) * step;
  const ticks: number[] = [];
  for (let i = 0; i * step <= top + step * 1e-9; i++) ticks.push(+(i * step).toPrecision(12));
  return ticks;
}

/**
 * Nice ticks enclosing [min, max] (not forced to start at 0), about `count`
 * intervals. Equal min and max get one step of padding either side.
 */
export function rangeTicks(min: number, max: number, count = 4): number[] {
  if (!Number.isFinite(min) || !Number.isFinite(max)) return [0, 1];
  if (min === max) {
    const pad = niceStep(Math.abs(min) || 1, count);
    return rangeTicks(min - pad, max + pad, count);
  }
  const step = niceStep(max - min, count);
  const lo = Math.floor(min / step + 1e-9) * step;
  const hi = Math.ceil(max / step - 1e-9) * step;
  const ticks: number[] = [];
  for (let v = lo; v <= hi + step * 1e-9; v += step) ticks.push(+v.toPrecision(12));
  return ticks;
}

/**
 * Date ticks between first and last (inclusive), at most `max` of them, on
 * calendar-friendly boundaries: every 1, 2 or 7 days, the 1st and 15th, the
 * 1st of each month, of every quarter, or of every year.
 */
export function dayTicks(first: string, last: string, max = 6): string[] {
  const span = daysBetween(first, last);
  if (span <= 0) return [first];
  const all = (pick: (day: string) => boolean): string[] => {
    const out: string[] = [];
    for (let d = first; d <= last; d = addDays(d, 1)) if (pick(d)) out.push(d);
    return out;
  };
  const dayOf = (d: string) => Number(d.slice(8, 10));
  const monthOf = (d: string) => Number(d.slice(5, 7));
  const candidates: ((d: string) => boolean)[] = [
    () => true,
    (d) => daysBetween(first, d) % 2 === 0,
    (d) => new Date(dayToMs(d)).getUTCDay() === 1, // Mondays
    (d) => dayOf(d) === 1 || dayOf(d) === 15,
    (d) => dayOf(d) === 1,
    (d) => dayOf(d) === 1 && (monthOf(d) - 1) % 3 === 0,
    (d) => d.slice(5) === '01-01',
  ];
  for (const pick of candidates) {
    const ticks = all(pick);
    if (ticks.length > 0 && ticks.length <= max) return ticks;
  }
  // Very long spans: every n-th January.
  const years = all((d) => d.slice(5) === '01-01');
  const every = Math.ceil(years.length / max);
  return years.filter((_, i) => i % every === 0);
}
