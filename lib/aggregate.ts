/**
 * Joins the curated registry with the latest snapshot into the view model the
 * site renders. Pure functions only: no file system, no clock, no Astro.
 *
 * Counting rules (also stated on the methodology page):
 *  - one row per verifier on the selected curve;
 *  - USD comes only from the snapshot; no reading means null, never 0;
 *  - stale readings are included in totals and flagged;
 *  - a row is *counted* when its impact is not `unaffected` and what it
 *    would lose is money (custody funds, account control or downstream
 *    funds; see isCounted in schema/registry.ts). Other rows are listed but
 *    never summed, even if a reading shows up for them;
 *  - the headline and impact totals cover *exposed* rows: counted rows whose
 *    migration is not completed (a completed migration has disabled the
 *    BN254 path, so that value is no longer secured by BN254);
 *  - migration shares are taken over all counted rows, completed included,
 *    so progress shows as a growing share;
 *  - shared components hold no USD of their own: their figure is the sum of
 *    the exposed verifiers that rely on them, each counted once;
 *  - the number of verifiers per usage covers every row with that usage,
 *    counted or not and completed migrations included, so those numbers add
 *    up to all rows; the USD per usage follows the headline rules, and a
 *    usage with nothing in the total says why (see UsageTotal.noFigure)
 *    instead of showing $0.
 *
 * Project rollup (projectSummaries; what headings, search and cards show,
 * where the unit is the project, not the verifier):
 *  - a project's risk level is the worst impact among its *counted* rows
 *    (direct beats guarded); a project with no counted row is `non-tvl`: it
 *    relies on BN254 for something other than money held (identity, login,
 *    randomness, attestations) or is not affected at all, and holds nothing
 *    in the total;
 *  - `immutable` when any counted row is immutable (an overlay on the level,
 *    not a level of its own);
 *  - its USD is the sum of its *exposed* rows with a reading, so the project
 *    figures add up to the headline; null (never 0) when none has one;
 *  - its stage is the least advanced known stage among its counted rows (all
 *    rows when none is counted): a project has migrated only when every
 *    verifier has.
 */
import {
  ComponentKind as ComponentKindEnum,
  Impact as ImpactEnum,
  MIGRATION_STAGES,
  Usage as UsageEnum,
  isCounted,
  verifierKey,
} from '../schema/registry';
import type {
  Category,
  Component,
  ComponentKind,
  Curve,
  Impact,
  MigrationStage,
  Project,
  Usage,
  Verifier,
} from '../schema/registry';
import type { ExposureReading, Snapshot } from '../schema/snapshot';

/** Impacts in schema order: direct, guarded, unaffected. */
export const IMPACTS = ImpactEnum.options;
/** Impacts whose rows can count toward the headline. */
export const COUNTED_IMPACTS = ['direct', 'guarded'] as const satisfies readonly Impact[];
export type CountedImpact = (typeof COUNTED_IMPACTS)[number];

/** Rows with this impact can count (whether one does also depends on its loss). */
export const canCount = (impact: Impact): impact is CountedImpact => impact !== 'unaffected';

export type ExposureStatus =
  | 'ok' // fresh reading in the snapshot
  | 'stale' // reading carried forward after a collector failure
  | 'missing' // a source is configured but there is no reading (or no snapshot)
  | 'untracked'; // exposure.source is none and there is no reading

export interface VerifierRow {
  /** verifierKey(project.id, verifier.id) */
  key: string;
  project: Project;
  verifier: Verifier;
  impact: Impact;
  /** Affected, and what it would lose is money: false rows are shown, never summed. */
  counted: boolean;
  /** Counted and migration not completed: contributes to the headline. */
  exposed: boolean;
  usd: number | null;
  stale: boolean;
  status: ExposureStatus;
  reading: ExposureReading | null;
  /** Index into MIGRATION_STAGES (0 = no-response, 6 = completed); -1 when the stage is unknown. */
  stageIndex: number;
  /** Immutable deployments cannot migrate; only withdrawals reduce exposure. */
  immutable: boolean;
}

/** USD sum over rows. `usd` is null when no row has a reading. */
export interface Total {
  usd: number | null;
  /** Rows in the group. */
  count: number;
  /** Rows with a reading (fresh or stale). */
  readings: number;
  /** Rows whose reading is stale (included in usd). */
  stale: number;
  /** Rows without a reading (excluded from usd). */
  missing: number;
}

export interface ImpactTotal extends Total {
  impact: Impact;
  /** Share of the headline USD; null for `unaffected` or when the headline is null. */
  share: number | null;
  /** Rows with this impact that are not counted: listed, never summed. */
  uncounted: number;
}

/** One cell of the impact x usage cross-tab: exposed rows summed, uncounted rows only numbered. */
export interface MatrixCell extends Total {
  uncounted: number;
}

export interface Share {
  count: number;
  /** Rows in `count` that have a reading (usd sums only these). */
  readings: number;
  usd: number;
  countShare: number | null;
  usdShare: number | null;
}

export interface StageSummary extends Share {
  stage: MigrationStage;
  index: number;
}

export interface MigrationSummary {
  /** All stages in order, including empty ones. */
  stages: StageSummary[];
  /** The last stage: BN254 path switched off. */
  completed: StageSummary;
  /** Counted rows whose stage is unknown: in no stage above, never completed. */
  unknown: Share;
  /** Counted rows in immutable deployments (they also appear at their stage). */
  immutable: Share;
}

export interface TrustedSetupGroup {
  id: string;
  /**
   * Every verifier that relies on this setup, uncounted ones included, in
   * table order: those that name it, and those built on something that does
   * (a shared component, or a verifier they depend on).
   */
  rows: VerifierRow[];
  /** Shared components that name this setup or are built on one that does. */
  components: Component[];
  /** Distinct projects of `rows`, in order of first appearance. */
  projects: Project[];
  /** Combined USD of exposed rows with a reading; null if none. */
  usd: number | null;
  /** True when more than one project uses the setup. */
  shared: boolean;
}

/** What a shared component's page needs: who uses it and what rests on it. */
export interface ComponentSummary {
  component: Component;
  /** Components it is built on (its `uses`), registry order. */
  builtOn: Component[];
  /** Components built directly on it. */
  usedByComponents: Component[];
  /** Verifiers that name it in their own `uses`, in table order. */
  directUsers: VerifierRow[];
  /**
   * Every verifier that relies on it, each once, in table order: directly,
   * through a component built on it, or through a verifier that depends on
   * one of those. Uncounted rows included.
   */
  users: VerifierRow[];
  /** Distinct projects of `users`, in order of first appearance. */
  projects: Project[];
  /** The headline rules over `users`: their exposed rows summed. */
  total: Total;
}

export interface Dashboard {
  curve: Curve;
  /** snapshot.takenAt, or null before the first collection run. */
  takenAt: string | null;
  /** Every verifier on the curve, sorted with compareRows. */
  rows: VerifierRow[];
  /** Counted rows. */
  counted: VerifierRow[];
  /** Rows listed but never summed: loss not in USD, or not affected. */
  uncounted: VerifierRow[];
  /** Exposed rows per impact; `unaffected` never has any. */
  impacts: Record<Impact, ImpactTotal>;
  /** The same value sliced by what the curve is used for (same counting rules). */
  usages: Record<Usage, UsageTotal>;
  /** Impact x usage: every cell follows the impact-total rules, so the cells sum to the headline. */
  matrix: Record<Usage, Record<Impact, MatrixCell>>;
  /** Sum over exposed rows. */
  headline: Total;
  /** All counted rows, completed migrations included. */
  tracked: Total;
  migration: MigrationSummary;
  trustedSetups: TrustedSetupGroup[];
  /** Shared components on the curve, registry order. */
  components: ComponentSummary[];
  /** Projects with at least one counted verifier on the curve. */
  projectCount: number;
}

export interface BuildOptions {
  curve?: Curve;
  /** Shared components (registry/components). Only those on `curve` are used. */
  components?: readonly Component[];
}

const IMPACT_RANK: Record<Impact, number> = { direct: 0, guarded: 1, unaffected: 2 };
const COMPLETED = MIGRATION_STAGES.length - 1;

const share = (part: number, whole: number | null): number | null =>
  whole !== null && whole > 0 ? part / whole : null;

/** Position on the ordered ladder; -1 for `unknown`, which is on no step. */
export function stageIndex(stage: MigrationStage): number {
  return (MIGRATION_STAGES as readonly MigrationStage[]).indexOf(stage);
}

/** One row per verifier on `curve`, joined with its snapshot reading. */
export function buildRows(
  projects: readonly Project[],
  snapshot: Snapshot | null,
  curve: Curve = 'bn254',
): VerifierRow[] {
  const rows: VerifierRow[] = [];
  for (const project of projects) {
    for (const verifier of project.verifiers) {
      if (verifier.curve !== curve) continue;
      const key = verifierKey(project.id, verifier.id);
      const reading = snapshot?.exposures[key] ?? null;
      const counted = isCounted(verifier);
      const index = stageIndex(verifier.migration.stage);
      const status: ExposureStatus = reading
        ? reading.stale
          ? 'stale'
          : 'ok'
        : verifier.exposure.source === 'none'
          ? 'untracked'
          : 'missing';
      rows.push({
        key,
        project,
        verifier,
        impact: verifier.impact,
        counted,
        exposed: counted && index !== COMPLETED,
        usd: reading ? reading.usd : null,
        stale: reading?.stale ?? false,
        status,
        reading,
        stageIndex: index,
        immutable: verifier.upgradeability === 'immutable',
      });
    }
  }
  return rows.sort(compareRows);
}

/**
 * Default table order: counted rows first, then impact, then USD descending
 * (no reading last), then name.
 */
export function compareRows(a: VerifierRow, b: VerifierRow): number {
  return (
    Number(b.counted) - Number(a.counted) ||
    IMPACT_RANK[a.impact] - IMPACT_RANK[b.impact] ||
    (b.usd ?? -1) - (a.usd ?? -1) ||
    a.project.name.localeCompare(b.project.name) ||
    a.verifier.id.localeCompare(b.verifier.id)
  );
}

/** Sums rows as given; callers decide which rows count. */
export function total(rows: readonly VerifierRow[]): Total {
  let usd = 0;
  let readings = 0;
  let stale = 0;
  for (const r of rows) {
    if (r.usd === null) continue;
    usd += r.usd;
    readings += 1;
    if (r.stale) stale += 1;
  }
  return {
    usd: readings > 0 ? usd : null,
    count: rows.length,
    readings,
    stale,
    missing: rows.length - readings,
  };
}

/** Headline: exposed rows (counted, migration not completed). */
export function headlineTotal(rows: readonly VerifierRow[]): Total {
  return total(rows.filter((r) => r.exposed));
}

/** Exposed rows per impact, with the number of uncounted rows beside each. */
export function impactTotals(rows: readonly VerifierRow[]): Record<Impact, ImpactTotal> {
  const headline = headlineTotal(rows).usd;
  const out = {} as Record<Impact, ImpactTotal>;
  for (const impact of IMPACTS) {
    const mine = rows.filter((r) => r.impact === impact);
    const t = total(mine.filter((r) => r.exposed));
    out[impact] = {
      ...t,
      impact,
      share: canCount(impact) ? share(t.usd ?? 0, headline) : null,
      uncounted: mine.filter((r) => !r.counted).length,
    };
  }
  return out;
}

// ------------------------------------------------------------------ usage

/** Usages in schema order (what the curve is used for). */
export const USAGES = UsageEnum.options;

/**
 * Why a group has no USD figure:
 *   uncounted  none of its rows is counted (not affected, or a loss that is not money);
 *   migrated   it has counted rows, but every one has completed its migration;
 *   untracked  its exposed rows have no reading and no source;
 *   missing    its exposed rows have no reading, and at least one has a source.
 */
export type NoFigure = 'uncounted' | 'migrated' | 'untracked' | 'missing';

export interface UsageTotal extends Total {
  usage: Usage;
  /** Share of the headline USD; null when the headline is null. */
  share: number | null;
  /** Uncounted rows with this usage: listed, never summed. */
  uncounted: number;
  /**
   * Every row with this usage: counted or not, completed migrations
   * included. Summed over all usages this is the number of rows.
   */
  verifiers: number;
  /** Why `usd` is null; null when there is a figure. */
  noFigure: NoFigure | null;
}

/**
 * Counted value per usage, with the headline rules: exposed rows are summed
 * (completed migrations left out); uncounted rows are only counted in
 * `uncounted`. The usage totals add up to the headline; `verifiers` add up
 * to the number of rows.
 */
export function usageTotals(rows: readonly VerifierRow[]): Record<Usage, UsageTotal> {
  const headline = headlineTotal(rows).usd;
  const out = {} as Record<Usage, UsageTotal>;
  for (const usage of USAGES) {
    const mine = rows.filter((r) => r.verifier.usage === usage);
    const exposed = mine.filter((r) => r.exposed);
    const t = total(exposed);
    const uncounted = mine.filter((r) => !r.counted).length;
    out[usage] = {
      ...t,
      usage,
      share: t.usd !== null || t.count > 0 ? share(t.usd ?? 0, headline) : null,
      uncounted,
      verifiers: mine.length,
      noFigure:
        t.usd !== null
          ? null
          : exposed.length > 0
            ? exposed.every((r) => r.status === 'untracked')
              ? 'untracked'
              : 'missing'
            : uncounted < mine.length
              ? 'migrated'
              : 'uncounted',
    };
  }
  return out;
}

/** Impact x usage cross-tab with the impact-total rules in every cell. */
export function impactUsageMatrix(rows: readonly VerifierRow[]): Record<Usage, Record<Impact, MatrixCell>> {
  const out = {} as Record<Usage, Record<Impact, MatrixCell>>;
  for (const usage of USAGES) {
    out[usage] = {} as Record<Impact, MatrixCell>;
    for (const impact of IMPACTS) {
      const mine = rows.filter((r) => r.verifier.usage === usage && r.impact === impact);
      out[usage][impact] = { ...total(mine.filter((r) => r.exposed)), uncounted: mine.filter((r) => !r.counted).length };
    }
  }
  return out;
}

/**
 * Count and USD share at each migration stage, over counted rows (completed
 * included). USD shares are relative to the USD of all counted rows with a
 * reading; count shares to the number of counted rows. Rows whose stage is
 * unknown are in those denominators but at no stage: they are in `unknown`,
 * so the stage shares plus the unknown share add up to 1.
 */
export function migrationSummary(rows: readonly VerifierRow[]): MigrationSummary {
  const counted = rows.filter((r) => r.counted);
  const usdTotal = total(counted).usd;
  const summarise = (subset: VerifierRow[]): Share => {
    const usd = subset.reduce((s, r) => s + (r.usd ?? 0), 0);
    return {
      count: subset.length,
      readings: subset.filter((r) => r.usd !== null).length,
      usd,
      countShare: share(subset.length, counted.length),
      usdShare: share(usd, usdTotal),
    };
  };
  const stages = MIGRATION_STAGES.map((stage, index) => ({
    stage,
    index,
    ...summarise(counted.filter((r) => r.stageIndex === index)),
  }));
  return {
    stages,
    completed: stages[stages.length - 1]!,
    unknown: summarise(counted.filter((r) => r.stageIndex === -1)),
    immutable: summarise(counted.filter((r) => r.immutable)),
  };
}

// ------------------------------------------------------------ project rollup

/**
 * A project's risk level, for project-level views (headings, search, cards):
 *   direct   at least one counted verifier is `direct`;
 *   guarded  counted verifiers exist, all `guarded`;
 *   non-tvl  no counted verifier: it relies on BN254 for identity, login,
 *            randomness, attestations and the like (or is not affected), and
 *            nothing of it is in the total.
 * `immutable` is an overlay shown beside the level, never a level itself.
 */
export type RiskLevel = 'direct' | 'guarded' | 'non-tvl';
/** Risk levels, worst first: the order projectSummaries sorts by. */
export const RISK_LEVELS = ['direct', 'guarded', 'non-tvl'] as const satisfies readonly RiskLevel[];

const RISK_RANK: Record<RiskLevel, number> = { direct: 0, guarded: 1, 'non-tvl': 2 };

/** One project with its verifier rows rolled up (rules at the top of this file). */
export interface ProjectSummary {
  project: Project;
  /** Every row of the project on the curve, in table order (compareRows). */
  rows: VerifierRow[];
  /** Worst impact among its counted rows; `non-tvl` when none is counted. */
  level: RiskLevel;
  /** True when any counted row is immutable. */
  immutable: boolean;
  /** Counted rows that are immutable. */
  immutableCount: number;
  /** Counted rows (the verifiers that can contribute to the total). */
  countedCount: number;
  /** Sum of its exposed rows with a reading; null when none has one. */
  usd: number | null;
  /** Exposed rows with a stale reading (included in usd). */
  stale: number;
  /** Exposed rows without a reading (excluded from usd). */
  missing: number;
  /**
   * Least advanced known stage (index into MIGRATION_STAGES) among its
   * counted rows, or among all rows when none is counted; -1 when every
   * stage considered is unknown.
   */
  stageIndex: number;
  /** Distinct usages, in row order. */
  usages: Usage[];
  /** The project's category (one per project in the registry). */
  category: Category;
}

/** Roll one project's rows up (rows: that project's rows, table order). */
export function summarizeProject(project: Project, rows: readonly VerifierRow[]): ProjectSummary {
  const counted = rows.filter((r) => r.counted);
  const t = total(rows.filter((r) => r.exposed));
  const known = (counted.length > 0 ? counted : rows).map((r) => r.stageIndex).filter((i) => i >= 0);
  const immutableCount = counted.filter((r) => r.immutable).length;
  return {
    project,
    rows: [...rows],
    level: counted.length === 0 ? 'non-tvl' : counted.some((r) => r.impact === 'direct') ? 'direct' : 'guarded',
    immutable: immutableCount > 0,
    immutableCount,
    countedCount: counted.length,
    usd: t.usd,
    stale: t.stale,
    missing: t.missing,
    stageIndex: known.length > 0 ? Math.min(...known) : -1,
    usages: [...new Set(rows.map((r) => r.verifier.usage))],
    category: project.category,
  };
}

/** Default project order: risk level (direct, guarded, non-tvl), then USD descending (null last), then name. */
export function compareProjects(a: ProjectSummary, b: ProjectSummary): number {
  return (
    RISK_RANK[a.level] - RISK_RANK[b.level] ||
    (b.usd ?? -1) - (a.usd ?? -1) ||
    a.project.name.localeCompare(b.project.name) ||
    a.project.id.localeCompare(b.project.id)
  );
}

/**
 * One summary per project with at least one row on the dashboard's curve,
 * sorted with compareProjects. Project USD figures add up to the headline.
 */
export function projectSummaries(d: Pick<Dashboard, 'rows'>): ProjectSummary[] {
  const byProject = new Map<string, VerifierRow[]>();
  for (const r of d.rows) {
    const list = byProject.get(r.project.id);
    if (list) list.push(r);
    else byProject.set(r.project.id, [r]);
  }
  return [...byProject.values()].map((rows) => summarizeProject(rows[0]!.project, rows)).sort(compareProjects);
}

/** Number of projects per risk level, plus those with any immutable counted verifier. */
export type RiskCounts = Record<RiskLevel | 'immutable', number>;

/** Counts projects per risk level; `immutable` overlaps the levels. */
export function riskCounts(list: readonly ProjectSummary[]): RiskCounts {
  const out: RiskCounts = { direct: 0, guarded: 0, 'non-tvl': 0, immutable: 0 };
  for (const p of list) {
    out[p.level] += 1;
    if (p.immutable) out.immutable += 1;
  }
  return out;
}

// --------------------------------------------------------- reliance graph
//
// One graph over shared components and verifier rows. An edge runs from
// what is relied on to what relies on it:
//   component -> component  (the second lists the first in `uses`)
//   component -> verifier   (the verifier lists it in `uses`)
//   verifier  -> verifier   (the second lists the first in `dependsOn`)
// Unknown ids, other curves and self references are ignored; cycles are
// tolerated by every traversal.

interface GraphNode {
  /** componentNode(id) or verifierNode(key). */
  id: string;
  row?: VerifierRow;
  component?: Component;
  /** Node ids it is built on, registry order. */
  parents: string[];
  /** Node ids built on it, in the order they were added. */
  children: string[];
}

const componentNode = (id: string) => `component:${id}`;
const verifierNode = (key: string) => `verifier:${key}`;

function relianceGraph(
  rows: readonly VerifierRow[],
  components: readonly Component[],
  curve: Curve,
): Map<string, GraphNode> {
  const graph = new Map<string, GraphNode>();
  for (const c of components) {
    if (c.curve !== curve) continue;
    const id = componentNode(c.id);
    if (!graph.has(id)) graph.set(id, { id, component: c, parents: [], children: [] });
  }
  for (const r of rows) {
    const id = verifierNode(r.key);
    graph.set(id, { id, row: r, parents: [], children: [] });
  }
  const link = (parent: string, child: string) => {
    const p = graph.get(parent);
    const c = graph.get(child);
    if (!p || !c || p === c || c.parents.includes(parent)) return;
    c.parents.push(parent);
    p.children.push(child);
  };
  for (const node of [...graph.values()]) {
    if (node.component) for (const id of node.component.uses) link(componentNode(id), node.id);
    if (node.row) {
      for (const id of node.row.verifier.uses) link(componentNode(id), node.id);
      for (const key of node.row.verifier.dependsOn) link(verifierNode(key), node.id);
    }
  }
  return graph;
}

/** Every node id reachable downstream of `start`, itself included (BFS, cycle-safe). */
function reachable(graph: ReadonlyMap<string, GraphNode>, start: string): Set<string> {
  const seen = new Set([start]);
  const queue = [start];
  while (queue.length > 0) {
    for (const child of graph.get(queue.shift()!)?.children ?? []) {
      if (!seen.has(child)) {
        seen.add(child);
        queue.push(child);
      }
    }
  }
  return seen;
}

/** The rows among `ids`, in table order (the order of `rows`). */
const rowsAmong = (rows: readonly VerifierRow[], ids: ReadonlySet<string>): VerifierRow[] =>
  rows.filter((r) => ids.has(verifierNode(r.key)));

const distinctProjects = (rows: readonly VerifierRow[]): Project[] => [
  ...new Map(rows.map((r) => [r.project.id, r.project])).values(),
];

export interface VerifierLinks {
  /** Shared components this verifier uses (its `uses`), registry order. */
  components: Component[];
  /** Verifiers it depends on (its `dependsOn`), registry order. */
  parents: VerifierRow[];
  /** Verifiers that depend on it. */
  children: VerifierRow[];
}

/**
 * Direct links per verifier key, from Verifier.uses and Verifier.dependsOn.
 * Ids that are not in `rows` or `components` (another curve, or a typo the
 * validator should catch) and self references are ignored.
 */
export function verifierLinks(
  rows: readonly VerifierRow[],
  components: readonly Component[] = [],
  curve: Curve = 'bn254',
): Map<string, VerifierLinks> {
  const graph = relianceGraph(rows, components, curve);
  const links = new Map<string, VerifierLinks>();
  for (const r of rows) {
    const node = graph.get(verifierNode(r.key))!;
    const parents = node.parents.map((id) => graph.get(id)!);
    links.set(r.key, {
      components: parents.flatMap((p) => (p.component ? [p.component] : [])),
      parents: parents.flatMap((p) => (p.row ? [p.row] : [])),
      children: node.children.flatMap((id) => graph.get(id)!.row ?? []),
    });
  }
  return links;
}

/** Per shared component on `curve`: what it is built on and who relies on it. */
export function componentSummaries(
  rows: readonly VerifierRow[],
  components: readonly Component[],
  curve: Curve = 'bn254',
): ComponentSummary[] {
  const graph = relianceGraph(rows, components, curve);
  const out: ComponentSummary[] = [];
  for (const node of graph.values()) {
    const component = node.component;
    if (!component) continue;
    const users = rowsAmong(rows, reachable(graph, node.id));
    out.push({
      component,
      builtOn: node.parents.flatMap((id) => graph.get(id)!.component ?? []),
      usedByComponents: node.children.flatMap((id) => graph.get(id)!.component ?? []),
      directUsers: rowsAmong(rows, new Set(node.children)),
      users,
      projects: distinctProjects(users),
      total: total(users.filter((r) => r.exposed)),
    });
  }
  return out;
}

export interface ComponentGroup {
  kind: ComponentKind;
  /** Components of this kind: largest combined USD first, those without a figure last, then by name. */
  summaries: ComponentSummary[];
}

/** Shared components grouped by kind, kinds in schema order, empty kinds included. */
export function componentGroups(summaries: readonly ComponentSummary[]): ComponentGroup[] {
  return ComponentKindEnum.options.map((kind) => ({
    kind,
    summaries: summaries
      .filter((s) => s.component.kind === kind)
      .sort(
        (a, b) =>
          (b.total.usd ?? -1) - (a.total.usd ?? -1) || a.component.name.localeCompare(b.component.name),
      ),
  }));
}

/**
 * Groups verifiers by trusted setup; largest combined USD first, shared
 * setups before the rest. A verifier belongs to every setup above it in the
 * reliance graph: its own, its components' and those of verifiers it
 * depends on.
 */
export function groupByTrustedSetup(
  rows: readonly VerifierRow[],
  components: readonly Component[] = [],
  curve: Curve = 'bn254',
): TrustedSetupGroup[] {
  const graph = relianceGraph(rows, components, curve);
  const seeds = new Map<string, string[]>();
  for (const node of graph.values()) {
    const id = node.component?.trustedSetup ?? node.row?.verifier.trustedSetup;
    if (id) seeds.set(id, [...(seeds.get(id) ?? []), node.id]);
  }
  const groups: TrustedSetupGroup[] = [];
  for (const [id, starts] of seeds) {
    const ids = new Set(starts.flatMap((s) => [...reachable(graph, s)]));
    const members = rowsAmong(rows, ids);
    const projects = distinctProjects(members);
    groups.push({
      id,
      rows: members,
      components: [...ids].flatMap((n) => graph.get(n)!.component ?? []),
      projects,
      usd: total(members.filter((r) => r.exposed)).usd,
      shared: projects.length > 1,
    });
  }
  return groups.sort(
    (a, b) =>
      Number(b.shared) - Number(a.shared) ||
      (b.usd ?? -1) - (a.usd ?? -1) ||
      a.id.localeCompare(b.id),
  );
}

/** Everything the dashboard renders, from registry + latest snapshot. */
export function buildDashboard(
  projects: readonly Project[],
  snapshot: Snapshot | null,
  { curve = 'bn254', components = [] }: BuildOptions = {},
): Dashboard {
  const rows = buildRows(projects, snapshot, curve);
  const counted = rows.filter((r) => r.counted);
  return {
    curve,
    takenAt: snapshot?.takenAt ?? null,
    rows,
    counted,
    uncounted: rows.filter((r) => !r.counted),
    impacts: impactTotals(rows),
    usages: usageTotals(rows),
    matrix: impactUsageMatrix(rows),
    headline: headlineTotal(rows),
    tracked: total(counted),
    migration: migrationSummary(rows),
    trustedSetups: groupByTrustedSetup(rows, components, curve),
    components: componentSummaries(rows, components, curve),
    projectCount: new Set(counted.map((r) => r.project.id)).size,
  };
}

// ------------------------------------------------------------------ history
//
// Past days are drawn with *today's* registry: today's impact, today's
// migration status and today's list of verifiers. The registry has no
// history of its own, so the charts say so in their captions.

/** "YYYY-MM-DD" (UTC) of an ISO timestamp. */
export const utcDay = (iso: string): string => iso.slice(0, 10);

/** The last snapshot taken on each UTC day, oldest day first. */
export function lastSnapshotPerDay(snapshots: readonly Snapshot[]): Snapshot[] {
  const byDay = new Map<string, Snapshot>();
  for (const s of snapshots) {
    const day = utcDay(s.takenAt);
    const kept = byDay.get(day);
    if (!kept || s.takenAt > kept.takenAt) byDay.set(day, s);
  }
  return [...byDay.values()].sort((a, b) => a.takenAt.localeCompare(b.takenAt));
}

export interface DayPoint {
  /** YYYY-MM-DD (UTC). */
  date: string;
  /** takenAt of the snapshot used for this day. */
  takenAt: string;
  /** Exposed value per counted impact; 0 when an impact has no reading that day. */
  impacts: Record<CountedImpact, number>;
  /** impacts.direct + impacts.guarded: the headline rule applied to that day. */
  total: number;
  /** Exposed verifiers with a reading that day. */
  readings: number;
  /** Of those, readings carried forward (stale). */
  stale: number;
}

/**
 * Headline value per day, split by impact. Days on which no exposed verifier
 * has a reading are left out rather than drawn as zero.
 */
export function dailyTotals(
  projects: readonly Project[],
  snapshots: readonly Snapshot[],
  { curve = 'bn254' }: BuildOptions = {},
): DayPoint[] {
  const points: DayPoint[] = [];
  for (const snapshot of lastSnapshotPerDay(snapshots)) {
    const rows = buildRows(projects, snapshot, curve).filter((r) => r.exposed && r.usd !== null);
    if (rows.length === 0) continue;
    const impacts: Record<CountedImpact, number> = { direct: 0, guarded: 0 };
    for (const r of rows) if (canCount(r.impact)) impacts[r.impact] += r.usd!;
    points.push({
      date: utcDay(snapshot.takenAt),
      takenAt: snapshot.takenAt,
      impacts,
      total: impacts.direct + impacts.guarded,
      readings: rows.length,
      stale: rows.filter((r) => r.stale).length,
    });
  }
  return points;
}

export interface SeriesPoint {
  date: string;
  usd: number;
  stale: boolean;
}

/** One verifier's readings, one per day; days without a reading are skipped. */
export function verifierSeries(snapshots: readonly Snapshot[], key: string): SeriesPoint[] {
  const out: SeriesPoint[] = [];
  for (const s of lastSnapshotPerDay(snapshots)) {
    const r = s.exposures[key];
    if (r) out.push({ date: utcDay(s.takenAt), usd: r.usd, stale: r.stale });
  }
  return out;
}

export interface Change {
  /** Last point taken at or before the start of `since` (UTC), else the first point. */
  from: DayPoint;
  to: DayPoint;
  delta: number;
  /** Relative change; null when `from.total` is 0. */
  pct: number | null;
  /** False when no point was taken before `since` (history starts later). */
  exact: boolean;
}

/**
 * Change in the headline total from the start of day `since` (YYYY-MM-DD,
 * 00:00 UTC) to the latest point: "since <a finding's date>" compares with
 * the last value recorded before anything published that day.
 */
export function changeSince(points: readonly DayPoint[], since: string): Change | null {
  if (points.length === 0) return null;
  const cutoff = `${since}T00:00:00Z`;
  const before = points.filter((p) => Date.parse(p.takenAt) <= Date.parse(cutoff));
  const from = before.at(-1) ?? points[0]!;
  const to = points.at(-1)!;
  const delta = to.total - from.total;
  return { from, to, delta, pct: from.total > 0 ? delta / from.total : null, exact: before.length > 0 };
}

// ------------------------------------------------------------------- tree

/** trustedSetup id used for roots that record none. */
export const NO_SETUP = '';

export interface TreeNode {
  kind: 'curve' | 'setup' | 'component' | 'verifier';
  /** Curve id, setup id (NO_SETUP for none), component id or verifier key. */
  id: string;
  row?: VerifierRow;
  component?: Component;
  /**
   * True for a component or verifier already drawn in full under an earlier
   * parent: drawn again here as a reference, without children.
   */
  ref: boolean;
  children: TreeNode[];
  /** Exposed USD of every verifier at or beneath this node, each counted once. */
  usd: number | null;
  /** Verifiers at or beneath this node, each counted once (components are not counted). */
  count: number;
}

/**
 * The reliance tree: curve -> trusted setup -> what nothing else in the
 * registry is built on (a shared component, or a verifier) -> what is built
 * on it, recursively.
 *
 * - A component or verifier with several parents is drawn in full under the
 *   first parent reached (in display order) and as a reference under the
 *   others.
 * - Totals follow the graph, not the drawing, and count every verifier once;
 *   components add nothing of their own, so the root total equals the
 *   headline.
 * - Cycles cannot loop: traversal never revisits a node, and members of a
 *   cycle with no outside parent are drawn as roots.
 */
export function buildTree(
  rows: readonly VerifierRow[],
  components: readonly Component[] = [],
  curve: Curve = 'bn254',
): TreeNode {
  const graph = relianceGraph(rows, components, curve);
  const rowKeys = new Map(rows.map((r) => [verifierNode(r.key), r]));

  const reach = new Map<string, Set<string>>();
  const reachOf = (id: string): Set<string> => {
    let seen = reach.get(id);
    if (!seen) reach.set(id, (seen = reachable(graph, id)));
    return seen;
  };
  const sum = (ids: Iterable<string>): { usd: number | null; count: number } => {
    const members = [...ids].flatMap((id) => rowKeys.get(id) ?? []);
    return { usd: total(members.filter((r) => r.exposed)).usd, count: members.length };
  };
  const label = (n: GraphNode) => (n.row ? `${n.row.project.name} ${n.row.verifier.id}` : n.component!.name);
  const byValue = (a: { usd: number | null; label: string }, b: { usd: number | null; label: string }) =>
    (b.usd ?? -1) - (a.usd ?? -1) || a.label.localeCompare(b.label);
  const order = (ids: readonly string[]) =>
    ids
      .map((id) => ({ id, label: label(graph.get(id)!), ...sum(reachOf(id)) }))
      .sort(byValue)
      .map((x) => x.id);
  const node = (id: string, ref: boolean, children: TreeNode[]): TreeNode => {
    const g = graph.get(id)!;
    return g.row
      ? { kind: 'verifier', id: g.row.key, row: g.row, ref, children, ...sum(reachOf(id)) }
      : { kind: 'component', id: g.component!.id, component: g.component, ref, children, ...sum(reachOf(id)) };
  };

  const placed = new Set<string>();
  const draw = (id: string): TreeNode => {
    placed.add(id);
    const children = order(graph.get(id)!.children).map((child) =>
      placed.has(child) ? node(child, true, []) : draw(child),
    );
    return node(id, false, children);
  };

  // Roots: nothing they are built on. Then anything still unplaced (a cycle
  // with no outside parent) becomes a root too.
  const all = [...graph.keys()];
  const roots: { id: string; tree: TreeNode }[] = [];
  for (const id of order(all.filter((id) => graph.get(id)!.parents.length === 0))) roots.push({ id, tree: draw(id) });
  for (const id of order(all)) if (!placed.has(id)) roots.push({ id, tree: draw(id) });

  const groups = new Map<string, { ids: string[]; trees: TreeNode[] }>();
  for (const { id, tree } of roots) {
    const g = graph.get(id)!;
    const setup = g.component?.trustedSetup ?? g.row?.verifier.trustedSetup ?? NO_SETUP;
    const group = groups.get(setup) ?? { ids: [], trees: [] };
    group.ids.push(id);
    group.trees.push(tree);
    groups.set(setup, group);
  }
  const setupNodes: TreeNode[] = [...groups].map(([id, { ids, trees }]) => ({
    kind: 'setup',
    id,
    ref: false,
    children: trees,
    ...sum(new Set(ids.flatMap((r) => [...reachOf(r)]))),
  }));
  setupNodes.sort(
    (a, b) =>
      Number(a.id === NO_SETUP) - Number(b.id === NO_SETUP) ||
      byValue({ usd: a.usd, label: a.id }, { usd: b.usd, label: b.id }),
  );

  return { kind: 'curve', id: curve, ref: false, children: setupNodes, ...sum(rowKeys.keys()) };
}
