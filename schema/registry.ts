/**
 * Registry schema: the human-curated facts. Numbers that change over time
 * (USD exposure) are NOT stored here; they come from collectors and live in
 * snapshots/.
 *
 * Two kinds of record:
 *  - a project (registry/projects/<id>.yaml) lists its *verifiers*: each
 *    place that checks a proof or signature on one curve. The verifier is
 *    the unit of record; impact, what would be lost, safeguards and
 *    migration progress all hang off the verifier, not the project.
 *  - a shared component (registry/components/<id>.yaml) is something several
 *    projects build on, such as a zkVM or a set of signing keys. It has no
 *    impact and no exposure of its own; its value is the sum of the
 *    verifiers that use it.
 *
 * Trusted setups are kept once in registry/setups.yaml and named by slug.
 */
import { z } from 'zod';

const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'lowercase kebab-case');
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'YYYY-MM-DD');

/** Curves are a top-level dimension so the site can grow beyond BN254. */
export const Curve = z.enum(['bn254', 'bls12-381', 'bls12-377', 'bw6-761', 'secp256k1', 'ed25519']);

/**
 * What kind of project it is. `bridge` covers light clients too; `login` is
 * account login such as zkLogin or keyless accounts; `proof-of-reserves` is
 * an exchange's published claim about its balances.
 */
export const Category = z.enum([
  'privacy',
  'rollup',
  'bridge',
  'avs',
  'identity',
  'login',
  'randomness',
  'proof-of-reserves',
  'dex',
  'other',
]);

/**
 * What the curve is used for. Independent of impact: impact says whether
 * anything independent of the curve stands between a break and the loss,
 * usage says what job the curve does. The site offers both as ways to slice
 * the same value.
 */
export const Usage = z.enum([
  'privacy-proof', // a proof of a prior deposit releases funds from a shielded pool or mixer
  'rollup-state-proof', // a validity proof lets L1 accept a rollup's state and release bridged funds
  'membership-proof', // proves membership of a set (identity, credentials) without funds at stake directly
  'bridge-proof', // a bridge or light client verifies another chain's state with a proof on this curve
  'login-proof', // a proof ties a user's account to a login (zkLogin, keyless accounts) and authorises its transactions
  'solvency-proof', // a proof backs an exchange's published claim about user balances (proof of reserves)
  'bls-signature', // aggregated or threshold BLS signatures on this curve authorise actions or produce randomness
  'indirect', // scalar-field hashing, embedded curves, or precompile support only
]);

/**
 * Impact of a break of the curve on one verifier. See the methodology page
 * for the public definition (docs/structure.md section 3).
 *  direct      a forged proof or signature is enough; nothing else stands in the way
 *  guarded     at least one safeguard that does not depend on the curve acts before the loss
 *  unaffected  only the curve's scalar field is used (hashes, embedded curves); no verifier
 */
export const Impact = z.enum(['direct', 'guarded', 'unaffected']);

/** What a break would lose [1.2]. Only the first three can be summed in USD. */
export const LossKind = z.enum([
  'custody-funds', // funds held in the project's contracts (a pool, a bridge escrow)
  'account-control', // control of users' own accounts
  'downstream-funds', // funds of applications that rely on the verifier's output
  'data-availability',
  'price-feed',
  'randomness',
  'identity', // uniqueness of a person (proof of personhood)
  'vote', // a vote's outcome
  'attestation', // a claim made to outsiders (e.g. proof of reserves)
]);

/** Loss kinds whose USD counts toward the totals (docs/structure.md 1.5). */
export const COUNTED_LOSS_KINDS = ['custody-funds', 'account-control', 'downstream-funds'] as const satisfies readonly z.infer<
  typeof LossKind
>[];

/**
 * Who holds what would be lost [1.3]. `relying-parties` is for a claim with
 * no custody behind it, such as a proof of reserves: what is lost is the
 * trust of those who read and rely on the claim, not funds anyone holds.
 */
export const LossOwner = z.enum(['project-custody', 'user-accounts', 'downstream-apps', 'relying-parties']);

export const Loss = z.object({
  /** One sentence: what would be lost [1.1]. */
  summary: z.string().min(1),
  kind: LossKind,
  owner: LossOwner,
});

/** Where the verification runs [2.2]. */
export const Location = z.enum([
  'evm-contract',
  'solana-program',
  'chain-native', // inside the chain's own validation, no contract
  'bitcoin-script',
  'offchain-software',
]);

/** What the verifier checks [2.4]. */
export const Checks = z.enum(['proof', 'signature', 'kzg-commitment']);

/** Who can submit what the verifier checks [2.6]. `unknown` = the registry text does not say. */
export const Submitter = z.enum(['anyone', 'allowlist', 'operator', 'unknown']);

/** Current state of the verifier [2.9]. `legacy` = no longer used for new activity but still holds funds. */
export const VerifierStatus = z.enum(['live', 'testnet', 'legacy', 'retired']);

/** What part the proof plays in releasing the asset [3.3]. */
export const ProofRole = z.enum([
  'sole-gate', // the one validity check
  'any-of', // one of several accepted proofs; any one suffices
  'all-of', // must be satisfied together with something else
  'dispute-only', // used only when a claim is disputed
  'second-opinion', // advisory only
  'attestation', // produces a statement, releases nothing itself
]);

export const MitigationType = z.enum([
  'multi-proof',
  'permissioned-prover',
  'exit-delay',
  'security-council',
  'rate-limit',
  'pausable',
  'submitter-allowlist',
  'co-signature',
  'committee-quorum',
  'manual-confirmation',
  'other',
]);

/** Mechanisms that look like defences but are not [3.6]; see docs/structure.md section 3. */
export const NonDefenceType = z.enum([
  'challenger', // e.g. BitVM challengers: a forged proof verifies, there is nothing to refute
  'inner-stark', // only the outer BN254 wrapper is checked on chain
  'honest-setup', // forging needs discrete logs of the public parameters, not a participant's secret
  'threshold-signers', // one check against one aggregate key per signer set and message
  'offchain-recheck', // re-runs the same BN254 verification
]);

export const Upgradeability = z.enum([
  'immutable',
  'upgradeable',
  'timelocked-upgradeable',
  'unknown',
]);

/**
 * Migration stage, ordered. Immutable deployments cannot migrate; they stay
 * at whatever stage describes the team's response and the site shows fund
 * withdrawal progress instead.
 */
export const MIGRATION_STAGES = [
  'no-response', // 0
  'acknowledged', // 1
  'plan-announced', // 2
  'testnet', // 3
  'audited', // 4
  'mainnet-live', // 5 new verifier live, old path still accepted
  'completed', // 6 old path disabled
] as const;
/**
 * `unknown`: the sources checked do not establish this verifier's stage (for
 * example, an upstream component announced a plan but whether this verifier
 * follows is not known). It is not one of the ordered stages and never
 * stands in for `no-response`, which means the team was checked and has
 * said nothing.
 */
export const MIGRATION_STAGE_UNKNOWN = 'unknown';
export const MigrationStage = z.enum([...MIGRATION_STAGES, MIGRATION_STAGE_UNKNOWN]);

export const Migration = z.object({
  stage: MigrationStage,
  target: z.string().optional(), // bls12-381, stark, ...
  note: z.string().optional(),
  updatedAt: isoDate,
});

export const Evidence = z.object({
  title: z.string().min(1),
  url: z.string().url(),
  date: isoDate.optional(),
});

/**
 * Address format per chain. Every chain not listed here is EVM: "0x" and 40
 * hex digits. Solana addresses (program IDs, accounts) are base58 public
 * keys of 32 to 44 characters. A verifier with no on-chain address (chain
 * native, off-chain software) lists no contracts.
 */
const EVM_ADDRESS = { pattern: /^0x[0-9a-fA-F]{40}$/, format: '"0x" and 40 hex digits' };
const NON_EVM_ADDRESSES: Record<string, { pattern: RegExp; format: string }> = {
  solana: { pattern: /^[1-9A-HJ-NP-Za-km-z]{32,44}$/, format: 'a base58 address of 32 to 44 characters' },
};

export const Contract = z
  .object({
    chain: slug, // e.g. ethereum, base, solana; display names live in site/i18n
    address: z.string(),
    label: z.string().optional(),
  })
  .superRefine((c, ctx) => {
    const { pattern, format } = NON_EVM_ADDRESSES[c.chain] ?? EVM_ADDRESS;
    if (!pattern.test(c.address)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['address'], message: `${c.chain} address must be ${format}` });
    }
  });

/**
 * A safeguard or other measure beside the proof [3.4]. `label` is the short
 * name shown in the UI: required for type `other` (which has no name of its
 * own), optional otherwise, where it replaces the type's name.
 *
 * The two booleans are the criteria of docs/structure.md section 3 [3.5]. A
 * safeguard counts only when both hold; unset means not assessed.
 */
export const Mitigation = z
  .object({
    type: MitigationType,
    label: z.string().min(1).optional(),
    note: z.string().min(1),
    /** It does not depend on the curve. */
    independentOfCurve: z.boolean().optional(),
    /** It takes effect before the asset is lost. */
    actsBeforeLoss: z.boolean().optional(),
  })
  .refine((m) => m.type !== 'other' || m.label !== undefined, {
    message: 'label is required when type is other',
    path: ['label'],
  });

export const NonDefence = z.object({
  type: NonDefenceType,
  note: z.string().min(1),
});

/**
 * Proof system: one key, or several separated by ", ", each optionally
 * followed by a note in parentheses: "groth16", "plonk, fflonk (wrapping
 * Boojum)", "plonk (SP1), groth16 (RISC Zero)". Keys are lowercase
 * kebab-case; the site maps each to its display name (site/i18n).
 */
const proofKey = '[a-z0-9]+(?:-[a-z0-9]+)*(?: \\([^()]+\\))?';
export const ProofSystem = z
  .string()
  .regex(new RegExp(`^${proofKey}(?:, ${proofKey})*$`), 'keys like "groth16" or "plonk, fflonk (wrapping Boojum)"');

/**
 * A trusted setup (structured reference string) that verifiers and
 * components name in `trustedSetup`. Kept once in registry/setups.yaml
 * because several share one. `name` is what the site shows: the ceremony's
 * name where the registry names one, else "<Project> circuit setup".
 */
export const TrustedSetup = z.object({
  id: slug,
  name: z.string().min(1),
});
export const TrustedSetups = z.array(TrustedSetup);

/**
 * Where the USD exposure number comes from [1.4]. `source` names a collector
 * id (collectors/<source>.ts); `key` is that collector's identifier for the
 * asset pool (a DefiLlama protocol slug, an L2BEAT project id, ...).
 * `source: none` means no number is tracked (always the case for impact
 * `unaffected`).
 */
export const ExposureSource = z.object({
  source: z.enum(['defillama', 'l2beat', 'manual', 'none']),
  key: z.string().optional(),
  /** Only for source: manual. */
  usd: z.number().nonnegative().optional(),
  /** What the number covers, and what it leaves out. Shown in the UI. */
  note: z.string().optional(),
});

/** "project-id/verifier-id": the key snapshots and links use. */
const verifierKeyPattern = z.string().regex(/^[a-z0-9-]+\/[a-z0-9-]+$/, 'project-id/verifier-id');

export const Verifier = z.object({
  /** Stable key (URLs, anchors, snapshots). Never shown as a name. */
  id: slug,
  /**
   * What the site calls this verifier [2.1]: short (2-4 words) and factual,
   * taken from the summary or contract labels, e.g. "SP1 PLONK verifier",
   * "Pool verifier (v2)". Shown next to the project name.
   */
  name: z.string().min(1),
  curve: Curve,
  usage: Usage,
  /** [3.1] */
  impact: Impact,
  /** One or two sentences: what this verifier does with the curve. */
  summary: z.string().min(1),
  /** Why this impact [3.2]. Must be defensible; shown in the UI. */
  impactRationale: z.string().min(1),
  /** What a break would lose [1.1-1.3]. */
  loss: Loss,
  /** [2.2]; `contracts` holds the concrete location [2.3]. */
  location: Location,
  /** [2.4] */
  checks: Checks,
  /** [2.6] */
  submitter: Submitter,
  /** [2.9] */
  status: VerifierStatus,
  /** [3.3] */
  proofRole: ProofRole,
  /** [2.5] */
  proofSystem: ProofSystem.optional(),
  /**
   * Shared-setup group id, e.g. aztec-ignition [4.2]. Same id = same SRS.
   * Must be listed, with its display name, in registry/setups.yaml.
   */
  trustedSetup: slug.optional(),
  /**
   * Shared components this verifier is built on [4.1, 4.3], as component
   * ids ("succinct-sp1"). List only direct ones; each must exist in
   * registry/components/.
   */
  uses: z.array(slug).default([]),
  /**
   * Other verifiers this one relies on, as verifier keys
   * ("aztec/rollup-verifier"): e.g. an application's portal that trusts a
   * rollup's outbox. Each must exist in the registry.
   */
  dependsOn: z.array(verifierKeyPattern).default([]),
  contracts: z.array(Contract).default([]),
  /** [3.4, 3.5] */
  mitigations: z.array(Mitigation).default([]),
  /** Mechanisms that look like defences but do not count [3.6]. */
  nonDefences: z.array(NonDefence).default([]),
  /** What an attacker needs besides a break of the curve [3.7]. */
  precondition: z.string().min(1).optional(),
  /** The operator could already forge without a break [3.8]. */
  operatorCanForge: z.boolean().optional(),
  /** [2.7] */
  upgradeability: Upgradeability,
  /** [2.8] */
  migration: Migration,
  /** [1.4] */
  exposure: ExposureSource,
  /** Every verifier needs at least one source backing its claims [3.9]. */
  evidence: z.array(Evidence).min(1),
});

export const Project = z.object({
  id: slug, // must equal the file name without .yaml
  name: z.string().min(1),
  category: Category,
  website: z.string().url().optional(),
  description: z.string().optional(),
  verifiers: z.array(Verifier).min(1),
});

/**
 * Upgrade leverage of a shared component [5.10]: whether an upgrade of the
 * component itself carries the verifiers built on it.
 *  shared       its users verify through a contract the component's team
 *               controls (a gateway or router that can add and freeze
 *               verifier routes), so a new route or a frozen BN254 route
 *               reaches all of them at once
 *  independent  each user runs its own copy of the verifier, so each has to
 *               migrate on its own
 * Unset means not recorded. Set it only where the component's evidence or
 * docs/research supports it.
 */
export const UpgradePath = z.enum(['shared', 'independent']);

export const ComponentKind = z.enum([
  'proof-system', // a zkVM, prover stack or aggregation layer whose proofs others verify
  'signing-keys', // a set of operators' keys checked as one aggregate signature
]);

/**
 * A shared component (docs/structure.md section 5). No impact and no
 * exposure: what is at risk is counted under the verifiers that use it.
 */
export const Component = z.object({
  id: slug, // must equal the file name without .yaml, and not be a project id
  name: z.string().min(1),
  kind: ComponentKind,
  curve: Curve,
  website: z.string().url().optional(),
  /** What it is, and why it holds no value of its own [5.1]. */
  description: z.string().optional(),
  /** One or two sentences: what it does with the curve. */
  summary: z.string().min(1),
  proofSystem: ProofSystem.optional(),
  trustedSetup: slug.optional(),
  /** Other components it is built on [5.4], as component ids. */
  uses: z.array(slug).default([]),
  contracts: z.array(Contract).default([]),
  upgradeability: Upgradeability,
  /**
   * Upgrade leverage [5.10]; unset when not recorded. A `shared` path runs
   * through a contract of the component, so it needs at least one entry in
   * `contracts` (checked by validateRegistry).
   */
  upgradePath: UpgradePath.optional(),
  /**
   * Who the upgrade path reaches, when the users differ or it is not
   * recorded for all of them [5.10]. Plain text, shown on the component's page.
   */
  upgradePathNote: z.string().optional(),
  /** A component's migration carries every user with it [5.5]. */
  migration: Migration,
  evidence: z.array(Evidence).min(1),
});

export type Curve = z.infer<typeof Curve>;
export type Category = z.infer<typeof Category>;
export type Usage = z.infer<typeof Usage>;
export type Impact = z.infer<typeof Impact>;
export type LossKind = z.infer<typeof LossKind>;
export type LossOwner = z.infer<typeof LossOwner>;
export type Loss = z.infer<typeof Loss>;
export type Location = z.infer<typeof Location>;
export type Checks = z.infer<typeof Checks>;
export type Submitter = z.infer<typeof Submitter>;
export type VerifierStatus = z.infer<typeof VerifierStatus>;
export type ProofRole = z.infer<typeof ProofRole>;
export type MitigationType = z.infer<typeof MitigationType>;
export type NonDefenceType = z.infer<typeof NonDefenceType>;
export type MigrationStage = z.infer<typeof MigrationStage>;
export type Mitigation = z.infer<typeof Mitigation>;
export type NonDefence = z.infer<typeof NonDefence>;
export type TrustedSetup = z.infer<typeof TrustedSetup>;
export type Verifier = z.infer<typeof Verifier>;
export type Project = z.infer<typeof Project>;
export type ComponentKind = z.infer<typeof ComponentKind>;
export type UpgradePath = z.infer<typeof UpgradePath>;
export type Component = z.infer<typeof Component>;

/** Stable key for a verifier across registry and snapshots: "project-id/verifier-id". */
export const verifierKey = (projectId: string, verifierId: string) => `${projectId}/${verifierId}`;

/**
 * Whether a verifier's USD counts toward the totals [1.5]: it is affected
 * and what it would lose is money.
 */
export const isCounted = (v: Pick<Verifier, 'impact' | 'loss'>): boolean =>
  v.impact !== 'unaffected' && (COUNTED_LOSS_KINDS as readonly LossKind[]).includes(v.loss.kind);
