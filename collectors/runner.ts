/**
 * The collection run minus its I/O: run collectors in isolation, then merge
 * their readings with the previous snapshot. Kept apart from run.ts so tests
 * can drive it with fake collectors and no network or disk.
 */
import type { Collector, CollectorReading, CollectorTarget, HistoryPoint } from '../schema/collector';
import { ExposureReading, type CollectorStatus, type Snapshot } from '../schema/snapshot';

const DAY_MS = 86_400_000;

export type Outcome =
  | { ok: true; readings: Record<string, CollectorReading> }
  | { ok: false; error: string };

export type HistoryOutcome =
  | { ok: true; series: Record<string, HistoryPoint[]> }
  | { ok: false; error: string };

const errorMessage = (e: unknown) => (e instanceof Error ? e.message : String(e));

/** Targets keyed by collector id. `none` is dropped: nothing is tracked for it. */
export function groupBySource(targets: CollectorTarget[]): Map<string, CollectorTarget[]> {
  const groups = new Map<string, CollectorTarget[]>();
  for (const t of targets) {
    const source = t.verifier.exposure.source;
    if (source === 'none') continue;
    groups.set(source, [...(groups.get(source) ?? []), t]);
  }
  return groups;
}

/** Runs each source's collector concurrently; a throw is captured, never propagated. */
export async function runCollectors(
  collectors: Collector[],
  targets: CollectorTarget[],
): Promise<Record<string, Outcome>> {
  const entries = await Promise.all(
    [...groupBySource(targets)].map(async ([source, group]): Promise<[string, Outcome]> => {
      const collector = collectors.find((c) => c.id === source);
      if (!collector) return [source, { ok: false, error: `no collector registered for "${source}"` }];
      try {
        return [source, { ok: true, readings: await collector.collect(group) }];
      } catch (e) {
        return [source, { ok: false, error: errorMessage(e) }];
      }
    }),
  );
  return Object.fromEntries(entries);
}

/** Like runCollectors, for history(). Sources whose collector has no history are left out. */
export async function runHistories(
  collectors: Collector[],
  targets: CollectorTarget[],
  from: string,
  to: string,
): Promise<Record<string, HistoryOutcome>> {
  const entries: [string, HistoryOutcome][] = [];
  await Promise.all(
    [...groupBySource(targets)].map(async ([source, group]) => {
      const collector = collectors.find((c) => c.id === source);
      if (!collector?.history) return;
      try {
        entries.push([source, { ok: true, series: await collector.history(group, from, to) }]);
      } catch (e) {
        entries.push([source, { ok: false, error: errorMessage(e) }]);
      }
    }),
  );
  return Object.fromEntries(entries.sort(([a], [b]) => (a < b ? -1 : 1)));
}

/** Why a reading must not be published, or undefined if it is fine. */
function rejectReason(reading: unknown): string | undefined {
  if (typeof reading !== 'object' || reading === null) return 'not an object';
  const { usd, asOf } = reading as Record<string, unknown>;
  if (typeof usd !== 'number' || !Number.isFinite(usd)) return `usd is not a finite number (${usd})`;
  if (usd < 0) return `usd is negative (${usd})`;
  if (!ExposureReading.shape.asOf.safeParse(asOf).success) return `asOf is not an ISO datetime (${asOf})`;
  return undefined;
}

/**
 * Merges this run's outcomes into a snapshot. Every tracked target gets this
 * run's reading if it passed the sanity guard, else the previous snapshot's
 * value marked stale, else nothing. Previous values for targets no longer in
 * the registry are dropped. `notes` lists what a human should look at.
 */
export function buildSnapshot(input: {
  takenAt: string;
  targets: CollectorTarget[];
  outcomes: Record<string, Outcome>;
  previous: Snapshot | null;
}): { snapshot: Snapshot; notes: string[] } {
  const collectors: Record<string, CollectorStatus> = {};
  const exposures: Record<string, ExposureReading> = {};
  const notes: string[] = [];

  for (const [source, group] of groupBySource(input.targets)) {
    const outcome = input.outcomes[source] ?? { ok: false, error: 'collector did not run' };
    let count = 0;
    for (const { key } of group) {
      const reading = outcome.ok ? outcome.readings?.[key] : undefined;
      const reason = reading === undefined ? undefined : rejectReason(reading);
      if (reading !== undefined && !reason) {
        exposures[key] = { usd: reading.usd, source, asOf: reading.asOf, stale: false };
        count++;
        continue;
      }
      if (reason) notes.push(`rejected ${source} reading for ${key}: ${reason}`);
      const prev = input.previous?.exposures[key];
      if (prev) exposures[key] = { ...prev, stale: true };
      else notes.push(`no value for ${key}: ${source} gave none and there is no previous reading`);
    }
    collectors[source] = outcome.ok ? { ok: true, count } : { ok: false, error: outcome.error, count };
  }

  return { snapshot: { version: 1, takenAt: input.takenAt, collectors, exposures }, notes };
}

/** Every date from `from` to `to`, inclusive, as YYYY-MM-DD. */
export function dayRange(from: string, to: string): string[] {
  const days: string[] = [];
  for (let t = Date.parse(`${from}T00:00:00Z`); t <= Date.parse(`${to}T00:00:00Z`); t += DAY_MS) {
    days.push(new Date(t).toISOString().slice(0, 10));
  }
  return days;
}

/**
 * One backfilled snapshot per day at 00:00:00Z from collectors' history.
 * A verifier without a valid value for a day is absent that day; a day
 * with no values at all gets no snapshot. `notes` flags thin coverage.
 */
export function buildBackfill(input: {
  days: string[];
  targets: CollectorTarget[];
  /** Keyed by collector id, then target key. */
  series: Record<string, Record<string, HistoryPoint[]>>;
}): { snapshots: Snapshot[]; notes: string[] } {
  const groups = [...groupBySource(input.targets)].filter(([source]) => input.series[source]);
  const valueOn = new Map<string, Map<string, unknown>>();
  for (const [source, group] of groups) {
    for (const t of group) {
      valueOn.set(t.key, new Map((input.series[source][t.key] ?? []).map((p) => [p.date, p.usd])));
    }
  }

  const snapshots: Snapshot[] = [];
  const notes: string[] = [];
  const daysWithData = new Map<string, string[]>();
  for (const day of input.days) {
    const takenAt = `${day}T00:00:00Z`;
    const collectors: Record<string, CollectorStatus> = {};
    const exposures: Record<string, ExposureReading> = {};
    for (const [source, group] of groups) {
      let count = 0;
      for (const { key } of group) {
        const usd = valueOn.get(key)?.get(day);
        if (usd === undefined) continue;
        const reason = rejectReason({ usd, asOf: takenAt });
        if (reason) {
          notes.push(`rejected ${source} history for ${key} on ${day}: ${reason}`);
          continue;
        }
        exposures[key] = { usd: usd as number, source, asOf: takenAt, stale: false };
        daysWithData.set(key, [...(daysWithData.get(key) ?? []), day]);
        count++;
      }
      collectors[source] = { ok: true, count };
    }
    if (Object.keys(exposures).length > 0) {
      snapshots.push({ version: 1, takenAt, backfilled: true, collectors, exposures });
    }
  }

  for (const [, group] of groups) {
    for (const { key } of group) {
      const have = daysWithData.get(key) ?? [];
      if (have.length === 0) notes.push(`no history for ${key}`);
      else if (have.length < input.days.length) {
        notes.push(`${key}: data for ${have.length} of ${input.days.length} days, first ${have[0]}`);
      }
    }
  }
  return { snapshots, notes };
}

/**
 * History files to delete so that every day more than `keepDays` before
 * `now` keeps only its first snapshot. Deleting whole files, never editing
 * them, keeps the git history of snapshots/ a plain sequence of adds and
 * removes. Names that are not <ISO timestamp>.json are never touched.
 */
export function thinHistory(fileNames: string[], now: Date, keepDays = 7): string[] {
  const cutoff = new Date(now.getTime() - keepDays * DAY_MS).toISOString().slice(0, 10);
  const seen = new Set<string>();
  const doomed: string[] = [];
  // ISO names sort chronologically, so the first name of a day is its first snapshot.
  for (const name of fileNames.filter((n) => /^\d{4}-\d{2}-\d{2}T.*\.json$/.test(n)).sort()) {
    const day = name.slice(0, 10);
    if (day >= cutoff) continue;
    if (seen.has(day)) doomed.push(name);
    else seen.add(day);
  }
  return doomed;
}

/**
 * Pretty JSON with keys sorted at every level, whatever order the objects
 * were built in, so consecutive snapshots diff line by line.
 */
export function formatSnapshot(s: Snapshot): string {
  const sortKeys = (_: string, v: unknown) =>
    v && typeof v === 'object' && !Array.isArray(v)
      ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)))
      : v;
  return `${JSON.stringify(s, sortKeys, 2)}\n`;
}
