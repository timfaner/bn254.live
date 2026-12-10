/**
 * Build-time helpers for the project detail page (pages/projects/[id].astro):
 * which verifier facts are identical across a project's verifiers (stated
 * once, above the tabs), and the inputs of the summary box. Pure: no
 * strings, no Astro.
 */
import { total, type VerifierRow } from '@lib/aggregate';
import { isCounted, type Impact, type Mitigation, type Verifier } from '@schema/registry';

export type EvidenceItem = Verifier['evidence'][number];

/**
 * The facts a verifier section shows, one key per fact. A multi-verifier
 * project states a fact once, above the tabs, when every verifier has the
 * same value for it (compared as JSON, so empty lists compare equal too).
 */
export const FIELDS = {
  /** The impact and whether it counts: decides the risk label and its one-line meaning. */
  impact: (v: Verifier) => [v.impact, isCounted(v)],
  'loss.summary': (v: Verifier) => v.loss.summary,
  'loss.kind': (v: Verifier) => [v.loss.kind, isCounted(v)],
  'loss.owner': (v: Verifier) => v.loss.owner,
  exposure: (v: Verifier) => [v.exposure.source, v.exposure.key, v.exposure.note],
  impactRationale: (v: Verifier) => v.impactRationale,
  proofRole: (v: Verifier) => v.proofRole,
  mitigations: (v: Verifier) => v.mitigations,
  nonDefences: (v: Verifier) => v.nonDefences,
  upgradeability: (v: Verifier) => v.upgradeability,
  /** Stage and the date it was last checked, as one line. */
  'migration.status': (v: Verifier) => [v.migration.stage, v.migration.updatedAt],
  'migration.target': (v: Verifier) => v.migration.target ?? null,
  'migration.note': (v: Verifier) => v.migration.note ?? null,
  summary: (v: Verifier) => v.summary,
  usage: (v: Verifier) => v.usage,
  location: (v: Verifier) => v.location,
  checks: (v: Verifier) => v.checks,
  proofSystem: (v: Verifier) => v.proofSystem ?? null,
  trustedSetup: (v: Verifier) => v.trustedSetup ?? null,
  submitter: (v: Verifier) => v.submitter,
  status: (v: Verifier) => v.status,
  contracts: (v: Verifier) => v.contracts,
} satisfies Record<string, (v: Verifier) => unknown>;

export type Field = keyof typeof FIELDS;
export const ALL_FIELDS = Object.keys(FIELDS) as Field[];

/** Fields with the same value in every verifier; none when there are fewer than two. */
export function commonFields(verifiers: readonly Verifier[]): Set<Field> {
  if (verifiers.length < 2) return new Set();
  return new Set(
    ALL_FIELDS.filter((f) => {
      const first = JSON.stringify(FIELDS[f](verifiers[0]!));
      return verifiers.every((v) => JSON.stringify(FIELDS[f](v)) === first);
    }),
  );
}

const evidenceKey = (e: EvidenceItem) => `${e.url} ${e.title}`;

/** Evidence every verifier lists (same title and URL), in the first verifier's order; none for one verifier. */
export function commonEvidence(verifiers: readonly Verifier[]): EvidenceItem[] {
  if (verifiers.length < 2) return [];
  const rest = verifiers.slice(1).map((v) => new Set(v.evidence.map(evidenceKey)));
  return verifiers[0]!.evidence.filter((e) => rest.every((keys) => keys.has(evidenceKey(e))));
}

/** A verifier's evidence without the items already listed as common. */
export const ownEvidence = (v: Verifier, common: readonly EvidenceItem[]): EvidenceItem[] => {
  const shared = new Set(common.map(evidenceKey));
  return v.evidence.filter((e) => !shared.has(evidenceKey(e)));
};

/** A safeguard that passes both tests of docs/structure.md section 3. */
export const counts = (m: Mitigation): boolean => m.independentOfCurve === true && m.actsBeforeLoss === true;

/**
 * What the summary box needs beyond ProjectSummary. `considered` are the
 * verifiers in the total, or all of them when none is (a non-TVL project).
 */
export interface VerdictInputs {
  considered: VerifierRow[];
  /** Worst impact among `considered`. */
  impact: Impact;
  /** USD of the considered direct verifiers that are exposed and have a reading; null when none has one. */
  directUsd: number | null;
  /** Loss kind of the first considered verifier with the worst impact. */
  lossKind: Verifier['loss']['kind'];
  /** Distinct safeguards that pass both tests, over considered `guarded` verifiers, as mitigations. */
  safeguards: Mitigation[];
  immutableCount: number;
  /** Distinct upgradeability values over `considered`, with counts, in first-seen order. */
  upgradeability: { value: Verifier['upgradeability']; n: number }[];
  /** More than one migration stage among `considered`. */
  stagesDiffer: boolean;
}

export function verdictInputs(rows: readonly VerifierRow[]): VerdictInputs {
  const counted = rows.filter((r) => r.counted);
  const considered = counted.length > 0 ? counted : [...rows];
  const impact: Impact = considered.some((r) => r.impact === 'direct')
    ? 'direct'
    : considered.some((r) => r.impact === 'guarded')
      ? 'guarded'
      : 'unaffected';
  const worst = considered.find((r) => r.impact === impact)!;
  const safeguards = new Map<string, Mitigation>();
  for (const r of considered.filter((r) => r.impact === 'guarded')) {
    for (const m of r.verifier.mitigations.filter(counts)) safeguards.set(`${m.type}:${m.label ?? ''}`, m);
  }
  const upgrades = new Map<Verifier['upgradeability'], number>();
  for (const r of considered) upgrades.set(r.verifier.upgradeability, (upgrades.get(r.verifier.upgradeability) ?? 0) + 1);
  return {
    considered,
    impact,
    directUsd: total(considered.filter((r) => r.impact === 'direct' && r.exposed)).usd,
    lossKind: worst.verifier.loss.kind,
    safeguards: [...safeguards.values()],
    immutableCount: considered.filter((r) => r.verifier.upgradeability === 'immutable').length,
    upgradeability: [...upgrades].map(([value, n]) => ({ value, n })),
    stagesDiffer: new Set(considered.map((r) => r.verifier.migration.stage)).size > 1,
  };
}
