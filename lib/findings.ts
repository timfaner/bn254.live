/** Loads registry/findings.yaml. Shared by the validator and the site. */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { Findings, type Finding } from '../schema/findings';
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
  const issues: RegistryIssue[] = [];
  const seen = new Set<string>();
  for (const f of result.data) {
    if (seen.has(f.id)) issues.push({ file, message: `duplicate finding id "${f.id}"` });
    if (f.securityBitsUpperBound && f.securityBits === undefined) {
      issues.push({ file, message: `${f.id}: securityBitsUpperBound needs securityBits` });
    }
    seen.add(f.id);
  }
  const findings = [...result.data].sort((a, b) => a.date.localeCompare(b.date));
  return { findings, issues };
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
