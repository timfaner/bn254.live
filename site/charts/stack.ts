/**
 * The stack diagram: one verifier drawn as bricks, bottom to top, from
 * registry data only. The curve is the foundation; every brick in the column
 * above it inherits its security from the curve. Beside the column stands a
 * second kind of brick, the independent safeguards that would still hold the
 * funds up if the column failed. The funds rest on top.
 *
 * Pure functions: `stackModel` decides which bricks exist and `guardsOf`
 * gives the safeguard side alone, for list markers. The components only draw
 * what these return.
 */
import type { Impact, MigrationStage, Mitigation, Verifier } from '../../schema/registry';
import { COUNTED_IMPACTS, type VerifierRow, type VerifierLinks } from '../../lib/aggregate';

export type { Mitigation };

/**
 * Column bricks. `curve` is the foundation; `keys` replaces setup and proof
 * system for BLS signatures; `component` is a shared component the verifier
 * is built on and `parent` another verifier it relies on; `self` is the
 * verifier itself (a proof verifier, or a signature checker).
 */
export type BrickRole = 'curve' | 'keys' | 'setup' | 'proof' | 'component' | 'parent' | 'self';

export interface Brick {
  role: BrickRole;
  /**
   * The registry value the brick shows: the trusted-setup slug, the proof
   * system, a component id, a parent's verifier key, or this verifier's key.
   * Null when the registry records nothing (drawn as "none recorded").
   */
  value: string | null;
}

/** What sits on top of the column. */
export type TopKind =
  /** Counted USD resting on the stack. */
  | 'funds'
  /** Counted, but no reading in the latest snapshot. */
  | 'no-reading'
  /** Counted, but no USD figure is tracked. */
  | 'untracked'
  /** Migration completed: listed, no longer counted. */
  | 'migrated'
  /** Not counted: not affected, or what it would lose is not money. */
  | 'uncounted';

export interface Top {
  kind: TopKind;
  usd: number | null;
  /** Counted verifiers further up the tree that rely on this one. */
  reliedOn: { count: number; usd: number | null } | null;
}

export interface StackModel {
  key: string;
  impact: Impact;
  /** BLS signatures: curve -> keys -> signature checker -> what it authorises. */
  signature: boolean;
  /** Column, bottom to top. Each row holds one brick, or several side by side. */
  rows: Brick[][];
  /** Independent safeguards: what holds the funds up if the column fails. */
  safeguards: Mitigation[];
  /** Draw an explicit empty slot where a safeguard would stand. */
  emptySlot: boolean;
  /** Recorded measures that the impact does not count as a second line. */
  other: Mitigation[];
  /** Immutable: the verifier cannot be replaced. */
  locked: boolean;
  /** Announced replacement for the foundation, drawn as a ghost brick. */
  ghost: { target: string; stage: MigrationStage } | null;
  top: Top;
}

/**
 * Every verifier that relies on `key` (dependsOn), directly or further up,
 * each counted once (cycle-safe). Excludes `key` itself.
 */
export function downstream(key: string, links: ReadonlyMap<string, VerifierLinks>): VerifierRow[] {
  const seen = new Set([key]);
  const out: VerifierRow[] = [];
  const queue = [key];
  while (queue.length > 0) {
    for (const child of links.get(queue.shift()!)?.children ?? []) {
      if (seen.has(child.key)) continue;
      seen.add(child.key);
      out.push(child);
      queue.push(child.key);
    }
  }
  return out;
}

function reliedOn(key: string, links: ReadonlyMap<string, VerifierLinks>): Top['reliedOn'] {
  const counted = downstream(key, links).filter((r) => r.counted && r.exposed);
  if (counted.length === 0) return null;
  const withValue = counted.filter((r) => r.usd !== null);
  return {
    count: counted.length,
    usd: withValue.length > 0 ? withValue.reduce((s, r) => s + r.usd!, 0) : null,
  };
}

function top(row: VerifierRow, links: ReadonlyMap<string, VerifierLinks>): Top {
  const relied = reliedOn(row.key, links);
  if (!row.counted) return { kind: 'uncounted', usd: null, reliedOn: relied };
  if (!row.exposed) return { kind: 'migrated', usd: row.usd, reliedOn: relied };
  if (row.status === 'untracked') return { kind: 'untracked', usd: null, reliedOn: relied };
  if (row.usd === null) return { kind: 'no-reading', usd: null, reliedOn: relied };
  return { kind: 'funds', usd: row.usd, reliedOn: relied };
}

export interface Guards {
  /** Independent safeguards: what holds the funds up if the column fails. */
  safeguards: Mitigation[];
  /** Draw an explicit empty slot where a safeguard would stand. */
  emptySlot: boolean;
  /** Recorded measures that the impact does not count as a second line. */
  other: Mitigation[];
}

/**
 * What stands beside the column. A guarded verifier has independent
 * safeguards by definition; for a directly affected one any recorded measure
 * is, by its impact rationale, not a second line; an unaffected one has
 * nothing for a safeguard to protect, so it gets no slot.
 */
export function guardsOf(verifier: Verifier, impact: Impact): Guards {
  const guarded = impact === 'guarded';
  const safeguards = guarded ? [...verifier.mitigations] : [];
  return {
    safeguards,
    emptySlot: impact !== 'unaffected' && safeguards.length === 0,
    other: guarded ? [] : [...verifier.mitigations],
  };
}

export const isSignature = (verifier: Verifier) =>
  verifier.usage === 'bls-signature' || verifier.checks === 'signature';

/**
 * Which bricks one verifier stands on. Components come from `uses` and
 * parents from `dependsOn`, in registry order, side by side in one row; both
 * are kept only when they are on the same curve (they must exist in `links`).
 */
export function stackModel(row: VerifierRow, links: ReadonlyMap<string, VerifierLinks>): StackModel {
  const verifier = row.verifier;
  const signature = isSignature(verifier);
  const rows: Brick[][] = [[{ role: 'curve', value: verifier.curve }]];
  if (signature) {
    rows.push([{ role: 'keys', value: null }]);
  } else {
    rows.push([{ role: 'setup', value: verifier.trustedSetup ?? null }]);
    rows.push([{ role: 'proof', value: verifier.proofSystem ?? null }]);
  }
  const link = links.get(row.key);
  const upstream: Brick[] = [
    ...(link?.components ?? []).map((c) => ({ role: 'component' as const, value: c.id })),
    ...(link?.parents ?? []).map((p) => ({ role: 'parent' as const, value: p.key })),
  ];
  if (upstream.length > 0) rows.push(upstream);
  rows.push([{ role: 'self', value: row.key }]);

  const stage = verifier.migration.stage;
  return {
    key: row.key,
    impact: row.impact,
    signature,
    rows,
    ...guardsOf(verifier, row.impact),
    locked: verifier.upgradeability === 'immutable',
    ghost:
      verifier.migration.target && stage !== 'completed'
        ? { target: verifier.migration.target, stage }
        : null,
    top: top(row, links),
  };
}

/** Number of layers drawn, funds slab included. */
export const layerCount = (m: StackModel) => m.rows.length + 1;

/**
 * Archetype stacks for the explainer: per impact, the counted verifier with
 * the most value (ties and no-value rows fall back to table order). Only
 * impacts present in the data are returned, in impact order.
 */
export function archetypes(
  rows: readonly VerifierRow[],
  impacts: readonly Impact[] = COUNTED_IMPACTS,
): VerifierRow[] {
  const out: VerifierRow[] = [];
  for (const impact of impacts) {
    const candidates = rows.filter((r) => r.impact === impact && r.exposed);
    if (candidates.length === 0) continue;
    const best = candidates.reduce((a, b) => ((b.usd ?? -1) > (a.usd ?? -1) ? b : a));
    out.push(best);
  }
  return out;
}
