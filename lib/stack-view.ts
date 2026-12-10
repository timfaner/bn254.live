/**
 * View rules for the shared stack pages (/components/, /components/<id>/,
 * /components/setups/<id>/) and the overview's link to them, on top of the
 * groupings in lib/stack.ts. Pure functions: no file system, no clock, no
 * Astro.
 *
 * Order (compareBlocks): largest value first (no figure last), then more
 * verifiers, then more projects, then key.
 *
 * Tier (blockTier): a block gets a full card ("major") when at least
 * TIER_RULE.minProjects projects rely on it and it either carries a figure
 * in the total or reaches TIER_RULE.minProjectsWithoutValue projects.
 * Everything else, a block one project uses on its own or a small group
 * with nothing in the total, is "minor" and goes in the compact group.
 *
 * Shares (shareRow): one grouping's split of the total and of the
 * verifiers, each verifier once. A verifier in exactly one block of the
 * grouping counts there; in several, under `several`; in none, under
 * `none`. Values follow the headline rules (exposed rows with a reading),
 * so the value parts add up to the total.
 *
 * Status slots, the same two on every block:
 *  - upgrade leverage (upgradeLeverage): whether an upgrade upstream carries
 *    the projects on the block. Recorded per shared component
 *    (Component.upgradePath, docs/structure.md 5.10); structural for trusted
 *    setups and proof systems, which every project instantiates itself (no
 *    shared path); not applicable to where verification runs.
 *  - upstream status (upstreamStatus): the block's own migration off BN254.
 *    Only shared components have one (Component.migration); for the other
 *    groupings it is not applicable.
 */
import type { Component, MigrationStage } from '../schema/registry';
import { total, type ComponentSummary, type NoFigure, type TrustedSetupGroup, type VerifierRow } from './aggregate';
import type { StackGroup } from './stack';

/** What the shared stack page groups by. */
export type BlockKind = 'component' | 'trusted-setup' | 'proof-system' | 'location';

type Block = Pick<StackGroup, 'key' | 'rows' | 'apps' | 'total'>;

/** Largest value first (no figure last), then more verifiers, then more projects, then key. */
export function compareBlocks(a: Block, b: Block): number {
  return (
    (b.total.usd ?? -1) - (a.total.usd ?? -1) ||
    b.rows.length - a.rows.length ||
    b.apps.length - a.apps.length ||
    a.key.localeCompare(b.key)
  );
}

/** The thresholds of blockTier. */
export const TIER_RULE = {
  /** Fewer projects than this: a single project's own block. */
  minProjects: 2,
  /** A block with nothing in the total needs this many projects for a full card. */
  minProjectsWithoutValue: 3,
} as const;

export type Tier = 'major' | 'minor';

/** Full card or compact card (rule at the top of this file). */
export function blockTier(b: Pick<StackGroup, 'apps' | 'total'>): Tier {
  const projects = b.apps.length;
  if (projects < TIER_RULE.minProjects) return 'minor';
  const hasValue = b.total.usd !== null && b.total.usd > 0;
  return hasValue || projects >= TIER_RULE.minProjectsWithoutValue ? 'major' : 'minor';
}

/** Items sorted with compareBlocks and split by tier, order kept within each. */
export function splitTiers<T>(items: readonly T[], block: (item: T) => Block): { major: T[]; minor: T[] } {
  const sorted = [...items].sort((a, b) => compareBlocks(block(a), block(b)));
  return {
    major: sorted.filter((i) => blockTier(block(i)) === 'major'),
    minor: sorted.filter((i) => blockTier(block(i)) === 'minor'),
  };
}

/**
 * Why a set of rows has no figure under the headline rules (the rule of
 * UsageTotal.noFigure in lib/aggregate.ts); null when it has one.
 *   uncounted  nothing of it is counted (a non-TVL dependency);
 *   migrated   it has counted rows, but every one has completed its migration;
 *   untracked  its exposed rows have no reading and no source;
 *   missing    its exposed rows have no reading, and at least one has a source.
 */
export function noFigureOf(rows: readonly VerifierRow[]): NoFigure | null {
  const exposed = rows.filter((r) => r.exposed);
  if (total(exposed).usd !== null) return null;
  if (exposed.length > 0) return exposed.every((r) => r.status === 'untracked') ? 'untracked' : 'missing';
  return rows.some((r) => r.counted) ? 'migrated' : 'uncounted';
}

// ------------------------------------------------------------------ shares

export interface ShareMeasure {
  /** Headline rules: exposed rows with a reading. */
  usd: number;
  /** Every row, uncounted ones included. */
  verifiers: number;
}

export interface ShareSlice extends ShareMeasure {
  key: string;
}

export interface ShareRow {
  /** Blocks with at least one verifier counted only there; largest value first, then verifiers, then key. */
  slices: ShareSlice[];
  /** Verifiers in more than one block of the grouping. */
  several: ShareMeasure;
  /** Verifiers in none. */
  none: ShareMeasure;
  /** All of `rows`: the sum of the parts above. */
  total: ShareMeasure;
}

const valueOf = (r: VerifierRow): number => (r.exposed && r.usd !== null ? r.usd : 0);

/** One grouping's split of `rows` (every verifier on the curve), each verifier once. */
export function shareRow(rows: readonly VerifierRow[], groups: readonly Pick<StackGroup, 'key' | 'rows'>[]): ShareRow {
  const homes = new Map<string, string[]>();
  for (const g of groups) {
    for (const r of g.rows) {
      const list = homes.get(r.key);
      if (list) {
        if (!list.includes(g.key)) list.push(g.key);
      } else homes.set(r.key, [g.key]);
    }
  }
  const zero = (): ShareMeasure => ({ usd: 0, verifiers: 0 });
  const slices = new Map<string, ShareSlice>();
  const several = zero();
  const none = zero();
  const total = zero();
  for (const r of rows) {
    const keys = homes.get(r.key) ?? [];
    let into: ShareMeasure;
    if (keys.length === 0) into = none;
    else if (keys.length > 1) into = several;
    else {
      const key = keys[0]!;
      if (!slices.has(key)) slices.set(key, { key, ...zero() });
      into = slices.get(key)!;
    }
    for (const m of [into, total]) {
      m.usd += valueOf(r);
      m.verifiers += 1;
    }
  }
  return {
    slices: [...slices.values()].sort(
      (a, b) => b.usd - a.usd || b.verifiers - a.verifiers || a.key.localeCompare(b.key),
    ),
    several,
    none,
    total,
  };
}

// ------------------------------------------------------------ status slots

export type UpgradeLeverage = 'shared' | 'independent' | 'not-recorded' | 'not-applicable';

/** Upgrade leverage of a block (rules at the top of this file). */
export function upgradeLeverage(kind: BlockKind, component?: Pick<Component, 'upgradePath'>): UpgradeLeverage {
  if (kind === 'component') return component?.upgradePath ?? 'not-recorded';
  if (kind === 'location') return 'not-applicable';
  return 'independent';
}

export type UpstreamStatus = { stage: MigrationStage; updatedAt: string } | 'not-applicable';

/** Upstream status of a block: a shared component's own migration, else not applicable. */
export function upstreamStatus(kind: BlockKind, component?: Pick<Component, 'migration'>): UpstreamStatus {
  if (kind !== 'component' || !component) return 'not-applicable';
  return { stage: component.migration.stage, updatedAt: component.migration.updatedAt };
}

// ---------------------------------------------------------- concentration

export interface ConcentrationBlock {
  kind: 'component' | 'trusted-setup';
  id: string;
  /** Headline rules over the verifiers relying on it; null when none has a reading. */
  usd: number | null;
  projects: number;
}

export interface Concentration {
  /** Distinct projects relying on at least one of the blocks. */
  projects: number;
  /** Shared components and trusted setups that at least two projects rely on. */
  blocks: number;
  /** The one with the largest value (no figure last), then most projects, then id; null when there is none. */
  largest: ConcentrationBlock | null;
}

/**
 * The overview's one-line summary of the shared stack: how many projects
 * share a shared component or trusted setup with another project, how many
 * such blocks there are, and the largest.
 */
export function concentration(
  components: readonly Pick<ComponentSummary, 'component' | 'projects' | 'total'>[],
  setups: readonly Pick<TrustedSetupGroup, 'id' | 'projects' | 'usd'>[],
): Concentration {
  const shared: (ConcentrationBlock & { members: string[] })[] = [
    ...components.map((c) => ({
      kind: 'component' as const,
      id: c.component.id,
      usd: c.total.usd,
      projects: c.projects.length,
      members: c.projects.map((p) => p.id),
    })),
    ...setups.map((s) => ({
      kind: 'trusted-setup' as const,
      id: s.id,
      usd: s.usd,
      projects: s.projects.length,
      members: s.projects.map((p) => p.id),
    })),
  ].filter((b) => b.projects >= 2);
  const largest = [...shared].sort(
    (a, b) => (b.usd ?? -1) - (a.usd ?? -1) || b.projects - a.projects || a.id.localeCompare(b.id),
  )[0];
  return {
    projects: new Set(shared.flatMap((b) => b.members)).size,
    blocks: shared.length,
    largest: largest ? { kind: largest.kind, id: largest.id, usd: largest.usd, projects: largest.projects } : null,
  };
}
