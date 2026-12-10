/**
 * Pure helpers for the overview (site/pages/index.astro and
 * site/components/home/*): the figures its headings state, computed from the
 * dashboard and the findings so no page copy carries a number of its own.
 * No fs, no clock, no Astro. Tests: site/charts/home.test.ts.
 */
import type { DayPoint, MigrationSummary, ProjectSummary, VerifierRow } from '@lib/aggregate';
import type { Finding } from '@schema/findings';
import type { Category, MigrationStage } from '@schema/registry';
import { Category as CategoryEnum, MIGRATION_STAGES } from '@schema/registry';

import { date, dayShort } from './format';

const STAGE = (s: MigrationStage) => (MIGRATION_STAGES as readonly MigrationStage[]).indexOf(s);
const COMPLETED = MIGRATION_STAGES.length - 1;

/** "Nov 16" within the year of `today`, else "Nov 16, 2025". */
export const dateNear = (iso: string, today: string, locale: string): string =>
  iso.slice(0, 4) === today.slice(0, 4) ? dayShort(iso, locale) : date(iso, locale);

/** Whole days from one YYYY-MM-DD to another. */
export const daysBetween = (from: string, to: string): number =>
  Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);

/**
 * The drop from the latest reviewed estimate to the lowest claim since, when
 * there is one: the claim is below the reviewed figure and not older. Null
 * otherwise, so no heading speaks of a drop the findings do not show.
 */
export function estimateDrop(
  reviewed: Finding | null,
  claimed: Finding | null,
): { from: number; to: number; days: number } | null {
  if (!reviewed || !claimed) return null;
  const from = reviewed.securityBits;
  const to = claimed.securityBits;
  if (from === undefined || to === undefined || to >= from || claimed.date < reviewed.date) return null;
  return { from, to, days: daysBetween(reviewed.date, claimed.date) };
}

/**
 * Whether "recent research suggests the margin may be narrowing" holds: a
 * claim below the latest reviewed estimate, dated within `withinDays` of
 * `today`.
 */
export function narrowing(
  reviewed: Finding | null,
  claimed: Finding | null,
  today: string,
  withinDays: number,
): boolean {
  return estimateDrop(reviewed, claimed) !== null && daysBetween(claimed!.date, today) <= withinDays;
}

/** Value and count shares of the migration headline figures (counted verifiers). */
export interface MigrationFigures {
  /** Every verifier row, counted or not, and how many have completed. */
  all: number;
  completed: number;
  /** Share of counted value with a plan announced or further along, not completed. */
  planned: number | null;
  /** Share of counted value with no public response. */
  silent: number | null;
}

export function migrationFigures(rows: readonly VerifierRow[], m: MigrationSummary): MigrationFigures {
  const planned = m.stages.filter((s) => s.index >= STAGE('plan-announced') && s.index < COMPLETED);
  const sumShare = (list: { usdShare: number | null }[]) =>
    list.some((s) => s.usdShare !== null) ? list.reduce((t, s) => t + (s.usdShare ?? 0), 0) : null;
  return {
    all: rows.length,
    completed: rows.filter((r) => r.stageIndex === COMPLETED).length,
    planned: sumShare(planned),
    silent: sumShare(m.stages.filter((s) => s.index === STAGE('no-response'))),
  };
}

export type SegmentKey = MigrationStage;

export interface MigrationSegment {
  key: SegmentKey;
  count: number;
  /** Share of counted rows, and of their value; null when there is no denominator. */
  countShare: number | null;
  usdShare: number | null;
}

/**
 * The migration bar's segments, most advanced first: completed (always,
 * even when empty, so "nothing completed" stays visible), then every other
 * stage that has a verifier, then the unknown stage.
 */
export function migrationSegments(m: MigrationSummary): MigrationSegment[] {
  const stages = [...m.stages].reverse().filter((s) => s.index === COMPLETED || s.count > 0);
  const out: MigrationSegment[] = stages.map((s) => ({
    key: s.stage,
    count: s.count,
    countShare: s.countShare,
    usdShare: s.usdShare,
  }));
  if (m.unknown.count > 0)
    out.push({ key: 'unknown', count: m.unknown.count, countShare: m.unknown.countShare, usdShare: m.unknown.usdShare });
  return out;
}

/** The projects with any counted verifier at `stage`, in the order given. */
export const projectsAtStage = (list: readonly ProjectSummary[], stage: MigrationStage): ProjectSummary[] =>
  list.filter((p) => p.rows.some((r) => r.counted && r.stageIndex === STAGE(stage)));

/** Non-TVL projects grouped by category, categories in schema order, empty ones left out. */
export function categoryGroups(list: readonly ProjectSummary[]): { category: Category; projects: ProjectSummary[] }[] {
  return CategoryEnum.options
    .map((category) => ({
      category,
      projects: list
        .filter((p) => p.category === category)
        .sort((a, b) => a.project.name.localeCompare(b.project.name)),
    }))
    .filter((g) => g.projects.length > 0);
}

/** "83%": a share rounded to a whole percent, for the hero cards ("<1%" for tiny non-zero shares). */
export function percentWhole(share: number | null | undefined, locale: string): string {
  if (share === null || share === undefined) return '—';
  const fmt = (n: number) => new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 0 }).format(n);
  if (share > 0 && share < 0.005) return `<${fmt(0.01)}`;
  return fmt(share);
}

/** Daily totals as CSV: date,total,direct,guarded,stale (whole dollars). */
export function historyCsv(points: readonly DayPoint[]): string {
  const lines = ['date,total,direct,guarded,stale'];
  for (const p of points)
    lines.push(
      [p.date, Math.round(p.total), Math.round(p.impacts.direct), Math.round(p.impacts.guarded), p.stale].join(','),
    );
  return `${lines.join('\n')}\n`;
}
