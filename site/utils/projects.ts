/**
 * Build-time helpers for the projects pages: a verifier's risk label, a
 * project's latest status update, and what its value cell says. Pure.
 */
import type { ProjectSummary, RiskLevel, VerifierRow } from '@lib/aggregate';
import { MIGRATION_STAGES, MIGRATION_STAGE_UNKNOWN, type MigrationStage } from '@schema/registry';

/** A verifier's risk label: its impact when it holds value, else `non-tvl`. */
export const verifierLevel = (row: VerifierRow): RiskLevel =>
  row.counted && row.impact !== 'unaffected' ? row.impact : 'non-tvl';

/** The stage at an index of MIGRATION_STAGES; -1 (or out of range) is `unknown`. */
export const stageAt = (index: number): MigrationStage => MIGRATION_STAGES[index] ?? MIGRATION_STAGE_UNKNOWN;

/** The most recent migration status date among the rows (ISO day), or null. */
export const lastStatusUpdate = (rows: readonly VerifierRow[]): string | null =>
  rows.reduce<string | null>((max, r) => {
    const d = r.verifier.migration.updatedAt;
    return max === null || d > max ? d : max;
  }, null);

/**
 * What a project's value cell shows:
 *  usd       a figure (possibly leaving out verifiers without one: `missing`);
 *  non-tvl   no verifier holds value: name the use instead;
 *  migrated  every verifier holding value has completed its migration;
 *  untracked no verifier holding value has a USD source;
 *  missing   tracked, but nothing collected yet.
 */
export type ValueState = 'usd' | 'non-tvl' | 'migrated' | 'untracked' | 'missing';

export function valueState(s: ProjectSummary): ValueState {
  if (s.level === 'non-tvl') return 'non-tvl';
  if (s.usd !== null) return 'usd';
  const exposed = s.rows.filter((r) => r.exposed);
  if (exposed.length === 0) return 'migrated';
  return exposed.every((r) => r.status === 'untracked') ? 'untracked' : 'missing';
}
