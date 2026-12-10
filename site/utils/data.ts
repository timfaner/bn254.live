/**
 * Build-time data access for pages. Reads the registry, findings and
 * snapshots once per build and returns everything the pages render.
 */
import { loadRegistry } from '@lib/registry';
import { loadHistory, loadLatest } from '@lib/snapshots';
import { currentBanner, currentEstimates, loadFindings } from '@lib/findings';
import {
  buildDashboard,
  buildTree,
  dailyTotals,
  verifierLinks,
  verifierSeries,
  type Dashboard,
  type DayPoint,
  type SeriesPoint,
  type TreeNode,
  type VerifierLinks,
} from '@lib/aggregate';
import type { Component, Project, TrustedSetup } from '@schema/registry';
import type { Finding } from '@schema/findings';
import type { Snapshot } from '@schema/snapshot';
import { DATA_NOTES, SITE, type DataNote } from '../config';

export interface SiteData {
  projects: Project[];
  /** Shared components (registry/components), registry order. */
  components: Component[];
  /** Trusted setups by id (registry/setups.yaml). */
  setups: Map<string, TrustedSetup>;
  dashboard: Dashboard;
  /** Findings about this site's curve, oldest first. */
  findings: Finding[];
  banner: Finding | null;
  /** Latest reviewed estimate and lowest later claim; never one alone as "the" estimate. */
  estimates: { reviewed: Finding | null; claimed: Finding | null };
  /** Stored history plus the latest snapshot, oldest first. */
  snapshots: Snapshot[];
  /** Headline per day, by impact. */
  points: DayPoint[];
  tree: TreeNode;
  links: Map<string, VerifierLinks>;
  /** Latest day with data or with a finding: the right edge of date axes. */
  today: string;
}

let cached: SiteData | undefined;

export function getData(): SiteData {
  if (cached) return cached;
  const curve = SITE.curve;
  const { projects, components, setups, issues } = loadRegistry();
  const { findings: all, issues: findingIssues } = loadFindings();
  // `npm run build` validates first and fails on issues; a bare `astro build`
  // renders what is valid and reports the rest here.
  for (const i of [...issues, ...findingIssues]) console.warn(`[registry] ${i.file}: ${i.message}`);

  // A malformed snapshot throws on purpose: better a failed build (the last
  // good deployment stays up) than a site that silently shows no data.
  const latest = loadLatest();
  const snapshots = loadHistory();
  if (latest && !snapshots.some((s) => s.takenAt === latest.takenAt)) {
    snapshots.push(latest);
    snapshots.sort((a, b) => a.takenAt.localeCompare(b.takenAt));
  }

  const dashboard = buildDashboard(projects, latest, { curve, components });
  const findings = all.filter((f) => f.curve === curve);
  const points = dailyTotals(projects, snapshots, { curve });
  const days = [points.at(-1)?.date, findings.at(-1)?.date, latest?.takenAt.slice(0, 10)].filter(
    (d): d is string => Boolean(d),
  );

  cached = {
    projects,
    components,
    setups: new Map(setups.map((s) => [s.id, s])),
    dashboard,
    findings,
    banner: currentBanner(findings, curve),
    estimates: currentEstimates(findings, curve),
    snapshots,
    points,
    tree: buildTree(dashboard.rows, components, curve),
    links: verifierLinks(dashboard.rows, components, curve),
    today: days.sort().at(-1) ?? new Date().toISOString().slice(0, 10),
  };
  return cached;
}

/** One verifier's daily readings. */
export const seriesFor = (key: string): SeriesPoint[] => verifierSeries(getData().snapshots, key);

/** Data notes for a chart: all of them, or those for one verifier. */
export const notesFor = (key?: string): DataNote[] =>
  DATA_NOTES.filter((n) => !key || !n.keys || n.keys.includes(key));
