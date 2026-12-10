/** Loads registry/findings.yaml. Shared by the validator and the site. */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { Findings, type Finding, type FindingRelation } from '../schema/findings';
import type { RegistryIssue } from './registry';

export const FINDINGS_PATH = join(process.cwd(), 'registry', 'findings.yaml');

/** Findings sorted oldest first. A missing file is an empty list. */
export function loadFindings(): { findings: Finding[]; issues: RegistryIssue[] } {
  const file = 'findings.yaml';
  if (!existsSync(FINDINGS_PATH)) return { findings: [], issues: [] };

  let raw: unknown;
  try {
    raw = parse(readFileSync(FINDINGS_PATH, 'utf8')) ?? [];
  } catch (e) {
    return { findings: [], issues: [{ file, message: `YAML parse error: ${(e as Error).message}` }] };
  }
  const result = Findings.safeParse(raw);
  if (!result.success) {
    return {
      findings: [],
      issues: result.error.issues.map((i) => ({ file, message: `${i.path.join('.')}: ${i.message}` })),
    };
  }
  const findings = [...result.data].sort((a, b) => a.date.localeCompare(b.date));
  return { findings, issues: checkFindings(result.data).map((message) => ({ file, message })) };
}

/**
 * Checks zod cannot make across entries: ids are unique; an upper bound has
 * a figure; every `related` id names another entry (not itself), at most
 * once per entry. Pure; returns one message per problem.
 */
export function checkFindings(findings: readonly Finding[]): string[] {
  const issues: string[] = [];
  const ids = new Set<string>();
  for (const f of findings) {
    if (ids.has(f.id)) issues.push(`duplicate finding id "${f.id}"`);
    ids.add(f.id);
  }
  for (const f of findings) {
    if (f.securityBitsUpperBound && f.securityBits === undefined) {
      issues.push(`${f.id}: securityBitsUpperBound needs securityBits`);
    }
    const targets = new Set<string>();
    for (const rel of f.related ?? []) {
      if (rel.id === f.id) issues.push(`${f.id}: related names the entry itself`);
      else if (!ids.has(rel.id)) issues.push(`${f.id}: related id "${rel.id}" is not a finding`);
      if (targets.has(rel.id)) issues.push(`${f.id}: related lists "${rel.id}" more than once`);
      targets.add(rel.id);
    }
  }
  return issues;
}

/**
 * One end of a relation between two entries, as seen from one of them.
 * `out`: this entry declared it ("Disputes → B"); `in`: the other entry
 * did ("Disputed by ← A").
 */
export interface RelatedLink {
  relation: FindingRelation;
  direction: 'out' | 'in';
  other: Finding;
}

/**
 * Every entry's relations in both directions, keyed by entry id. Outgoing
 * links come first, in the order declared; incoming ones follow, oldest
 * entry first. Ids that do not resolve are skipped (checkFindings reports
 * them). Entries without relations are absent from the map.
 */
export function relatedLinks(findings: readonly Finding[]): Map<string, RelatedLink[]> {
  const byId = new Map(findings.map((f) => [f.id, f]));
  const out = new Map<string, RelatedLink[]>();
  const incoming = new Map<string, RelatedLink[]>();
  const push = (map: Map<string, RelatedLink[]>, id: string, link: RelatedLink) =>
    map.set(id, [...(map.get(id) ?? []), link]);
  const ordered = [...findings].sort((a, b) => a.date.localeCompare(b.date));
  for (const f of ordered) {
    for (const rel of f.related ?? []) {
      const other = byId.get(rel.id);
      if (!other || other.id === f.id) continue;
      push(out, f.id, { relation: rel.relation, direction: 'out', other });
      push(incoming, other.id, { relation: rel.relation, direction: 'in', other: f });
    }
  }
  const links = new Map<string, RelatedLink[]>();
  for (const f of findings) {
    const all = [...(out.get(f.id) ?? []), ...(incoming.get(f.id) ?? [])];
    if (all.length > 0) links.set(f.id, all);
  }
  return links;
}

/** The research page's timeline filters, in display order ('all' shows every entry). */
export const FINDING_FILTERS = ['all', 'estimates', 'advisories', 'reviewed', 'disputed'] as const;
export type FindingFilter = (typeof FINDING_FILTERS)[number];

/**
 * The filters (other than 'all') an entry matches: `estimates` when it
 * states a security level, `advisories` for kind advisory, `reviewed` when
 * peer reviewed, `disputed` when its review is disputed or another entry
 * disputes it. `links` is relatedLinks() of the same list.
 */
export function findingFilters(f: Finding, links: ReadonlyMap<string, RelatedLink[]>): FindingFilter[] {
  const disputed =
    f.review === 'disputed' ||
    (links.get(f.id) ?? []).some((l) => l.direction === 'in' && l.relation === 'disputes');
  return [
    ...(f.securityBits !== undefined ? (['estimates'] as const) : []),
    ...(f.kind === 'advisory' ? (['advisories'] as const) : []),
    ...(f.review === 'reviewed' ? (['reviewed'] as const) : []),
    ...(disputed ? (['disputed'] as const) : []),
  ];
}

/** The most recent advisory for a curve (kind: advisory), if any. */
export const latestAdvisory = (findings: readonly Finding[], curve: string): Finding | null =>
  [...findings]
    .filter((f) => f.curve === curve && f.kind === 'advisory')
    .sort((a, b) => a.date.localeCompare(b.date))
    .at(-1) ?? null;

/**
 * The first sentence of a summary: up to the first ".", "!" or "?" that is
 * followed by a space and a capital letter (or ends the text). The whole
 * text when there is no such break.
 */
export function firstSentence(text: string): string {
  const m = /^(.+?[.!?])(?=\s+[A-Z“"(]|\s*$)/s.exec(text.trim());
  return m ? m[1]! : text.trim();
}

/** The finding to show as the dashboard banner, if any. */
export const currentBanner = (findings: Finding[], curve: string): Finding | null =>
  findings.filter((f) => f.curve === curve && f.banner).at(-1) ?? null;

/**
 * The security estimates to show for a curve: the most recent one that has
 * been reviewed, and the lowest more recent claim that has not. Either may
 * be null. Showing both keeps an unreviewed number from standing alone as
 * "the" estimate.
 */
export function currentEstimates(
  findings: Finding[],
  curve: string,
): { reviewed: Finding | null; claimed: Finding | null } {
  const withBits = findings.filter((f) => f.curve === curve && f.securityBits !== undefined);
  const reviewed = withBits.filter((f) => f.review === 'reviewed').at(-1) ?? null;
  const later = withBits.filter(
    (f) => f.review !== 'reviewed' && (!reviewed || f.date >= reviewed.date),
  );
  const claimed =
    later.reduce<Finding | null>(
      (min, f) => (!min || f.securityBits! <= min.securityBits! ? f : min),
      null,
    ) ?? null;
  return { reviewed, claimed };
}

export interface EstimateWindow {
  /** First and last day of the window (YYYY-MM-DD, inclusive). */
  from: string;
  to: string;
  /**
   * The latest reviewed estimate dated before `from`: it still holds at the
   * window's left edge, so the reviewed figure never drops out of view.
   */
  carried: Finding | null;
  /** Reviewed estimates dated in the window, oldest first. */
  reviewed: Finding[];
  /** Every other estimate dated in the window (preprint, unreviewed, disputed), oldest first. */
  claims: Finding[];
}

/**
 * The security estimates (findings with securityBits) of a window of days.
 * Pure and clock-free: the caller passes the window.
 */
export function estimateWindow(findings: readonly Finding[], curve: string, from: string, to: string): EstimateWindow {
  const withBits = findings
    .filter((f) => f.curve === curve && f.securityBits !== undefined)
    .sort((a, b) => a.date.localeCompare(b.date));
  const inWindow = withBits.filter((f) => f.date >= from && f.date <= to);
  return {
    from,
    to,
    carried: withBits.filter((f) => f.review === 'reviewed' && f.date < from).at(-1) ?? null,
    reviewed: inWindow.filter((f) => f.review === 'reviewed'),
    claims: inWindow.filter((f) => f.review !== 'reviewed'),
  };
}
