/**
 * Collector contract. Adding a data source = adding one file under
 * collectors/ that default-exports a Collector, and registering it in
 * collectors/index.ts. Nothing else changes.
 */
import type { Project, Verifier } from './registry';

export interface CollectorTarget {
  /** verifierKey(projectId, verifierId) */
  key: string;
  project: Project;
  verifier: Verifier;
}

export interface CollectorReading {
  usd: number;
  /** ISO 8601; when upstream was fetched. */
  asOf: string;
}

/** One day of upstream history: the value at 00:00:00Z on `date`. */
export interface HistoryPoint {
  /** YYYY-MM-DD, UTC. */
  date: string;
  usd: number;
}

export interface Collector {
  /** Matches Verifier.exposure.source. */
  id: string;
  /**
   * Receives only the verifiers whose exposure.source equals this id.
   * Returns readings keyed by target.key. Omit a key if no value could be
   * obtained for it; throw only if the whole source is unusable. The runner
   * carries forward the previous value (marked stale) for anything missing.
   */
  collect(targets: CollectorTarget[]): Promise<Record<string, CollectorReading>>;
  /**
   * Optional, used by `npm run backfill`. Daily values of the same figure
   * collect() returns, for `from`..`to` (YYYY-MM-DD, inclusive), keyed by
   * target.key. Leave out days, or whole keys, that upstream has no data
   * for; throw if any request fails, since backfilled files are permanent.
   */
  history?(
    targets: CollectorTarget[],
    from: string,
    to: string,
  ): Promise<Record<string, HistoryPoint[]>>;
}
