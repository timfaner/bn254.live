/**
 * Groupings for the shared stack page: which projects share the same
 * underlying building block (a shared component, a trusted setup, a proof
 * system, a place where verification runs). Pure functions over dashboard
 * rows, like aggregate.ts: no file system, no clock, no Astro.
 *
 * Within a group, each project is rolled up from only its rows in that group
 * (summarizeProject), so a project with one Groth16 and one PLONK verifier
 * shows each verifier's level and value under the matching group. A group's
 * value follows the headline rules over its rows: exposed rows with a
 * reading, each verifier once.
 */
import { Location as LocationEnum, type Location } from '../schema/registry';
import { compareProjects, summarizeProject, total, type ProjectSummary, type RiskLevel, type Total, type VerifierRow } from './aggregate';

export interface StackGroup<K extends string = string> {
  key: K;
  /** Rows in the group, in the order given (table order). */
  rows: VerifierRow[];
  /** Projects with rows in the group, rolled up over those rows only; compareProjects order. */
  apps: ProjectSummary[];
  /** Headline rules over `rows`. */
  total: Total;
}

/** A single verifier's risk level: its impact when counted, else `non-tvl` (the project rollup rule on one row). */
export const rowLevel = (r: Pick<VerifierRow, 'counted' | 'impact'>): RiskLevel =>
  !r.counted ? 'non-tvl' : r.impact === 'direct' ? 'direct' : 'guarded';

/** Rolls `rows` up per project (each over its own rows among them), in compareProjects order. */
export function groupApps(rows: readonly VerifierRow[]): ProjectSummary[] {
  const byProject = new Map<string, VerifierRow[]>();
  for (const r of rows) {
    const list = byProject.get(r.project.id);
    if (list) list.push(r);
    else byProject.set(r.project.id, [r]);
  }
  return [...byProject.values()].map((list) => summarizeProject(list[0]!.project, list)).sort(compareProjects);
}

/** A group from its rows. */
export function stackGroup<K extends string>(key: K, rows: readonly VerifierRow[]): StackGroup<K> {
  return { key, rows: [...rows], apps: groupApps(rows), total: total(rows.filter((r) => r.exposed)) };
}

/**
 * Proof-system keys of a Verifier.proofSystem value, notes dropped, each
 * once: "plonk, fflonk (wrapping Boojum)" -> ["plonk", "fflonk"];
 * "groth16 (RISC Zero)" -> ["groth16"].
 */
export function proofSystemKeys(value: string | undefined): string[] {
  if (!value) return [];
  const keys = value
    .split(/,\s*(?![^()]*\))/)
    .map((part) => part.replace(/\s*\(.*\)\s*$/, '').trim())
    .filter(Boolean);
  return [...new Set(keys)];
}

/** Largest value first (no figure last), then more projects, then key. */
function compareGroups(a: StackGroup, b: StackGroup): number {
  return (
    (b.total.usd ?? -1) - (a.total.usd ?? -1) ||
    b.apps.length - a.apps.length ||
    a.key.localeCompare(b.key)
  );
}

/**
 * Rows grouped by proof-system key. A verifier listing several keys is in
 * each of their groups; one without a proofSystem is in none.
 */
export function byProofSystem(rows: readonly VerifierRow[]): StackGroup[] {
  const groups = new Map<string, VerifierRow[]>();
  for (const r of rows) {
    for (const key of proofSystemKeys(r.verifier.proofSystem)) groups.set(key, [...(groups.get(key) ?? []), r]);
  }
  return [...groups].map(([key, list]) => stackGroup(key, list)).sort(compareGroups);
}

/** Rows grouped by where verification runs (Verifier.location), in schema order; empty locations left out. */
export function byLocation(rows: readonly VerifierRow[]): StackGroup<Location>[] {
  return LocationEnum.options.map((loc) => stackGroup(loc, rows.filter((r) => r.verifier.location === loc))).filter(
    (g) => g.rows.length > 0,
  );
}

/** Chains named by the rows' contracts, with how many of the rows have a contract on each; most first, then slug. */
export function chainCounts(rows: readonly VerifierRow[]): { chain: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const r of rows) {
    for (const chain of new Set(r.verifier.contracts.map((c) => c.chain))) counts.set(chain, (counts.get(chain) ?? 0) + 1);
  }
  return [...counts]
    .map(([chain, count]) => ({ chain, count }))
    .sort((a, b) => b.count - a.count || a.chain.localeCompare(b.chain));
}
