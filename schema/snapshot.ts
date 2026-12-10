/**
 * Snapshot schema: what a collection run writes.
 *
 *   snapshots/latest.json                 the most recent run (site reads this)
 *   snapshots/history/<takenAt>.json      one file per run, same shape
 *
 * <takenAt> in file names is the ISO timestamp with ':' replaced by '-'.
 */
import { z } from 'zod';

export const ExposureReading = z.object({
  usd: z.number().nonnegative(),
  /** Collector id that produced the number. */
  source: z.string(),
  /** When the upstream data was fetched (ISO 8601). */
  asOf: z.string().datetime(),
  /**
   * True when the collector failed this run and the value was carried
   * forward from the previous snapshot. The UI flags stale numbers.
   */
  stale: z.boolean().default(false),
});

export const CollectorStatus = z.object({
  ok: z.boolean(),
  error: z.string().optional(),
  count: z.number().int().nonnegative(),
});

export const Snapshot = z.object({
  version: z.literal(1),
  takenAt: z.string().datetime(),
  /**
   * True when reconstructed later from upstream daily history (`npm run
   * backfill`) instead of observed live. Its readings are the values at
   * takenAt (always 00:00:00Z), so their asOf equals takenAt.
   */
  backfilled: z.boolean().optional(),
  /** Keyed by collector id. */
  collectors: z.record(CollectorStatus),
  /** Keyed by verifierKey(projectId, verifierId). */
  exposures: z.record(ExposureReading),
});

export type ExposureReading = z.infer<typeof ExposureReading>;
export type CollectorStatus = z.infer<typeof CollectorStatus>;
export type Snapshot = z.infer<typeof Snapshot>;
