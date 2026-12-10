/**
 * Every user-facing string on the site. To add a language, copy this file,
 * translate it, satisfy the `Strings` type and register it in ./index.ts.
 *
 * Strings ending in `Html` are rendered as HTML and may contain inline markup
 * (links, <code>, <strong>). They are authored here, never taken from the
 * registry. Everything else is plain text.
 *
 * Nothing here states the current state of the research (dates, bit
 * estimates, who said what): that comes from registry/findings.yaml.
 *
 * Vocabulary (one word per concept): the site records "projects" and
 * "shared components"; a project lists its "verifiers", the unit of record;
 * every verifier answers the same four questions (`questions`), and the
 * third one decides its impact, shown as "Impact" with the impact's name;
 * the summed value is "the total"; a collector run is
 * an "update"; a stale reading is a "last known value"; a missing figure is
 * "not tracked" (no source) or "no data" (nothing collected yet); timeline
 * findings are "entries" and chart markers are "events".
 */
import type {
  Category,
  Checks,
  ComponentKind,
  Curve,
  Impact,
  Location,
  LossKind,
  LossOwner,
  MigrationStage,
  MitigationType,
  NonDefenceType,
  ProofRole,
  Submitter,
  Usage,
  Verifier,
  VerifierStatus,
} from '@schema/registry';
import type { Finding, FindingKind } from '@schema/findings';
import type { Question } from '../config';

type Review = Finding['review'];

type Upgradeability = Verifier['upgradeability'];
type ExposureSourceId = Verifier['exposure']['source'];

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const verifiers = (n: number) => plural(n, 'verifier', 'verifiers');

/** The gloss shown wherever a security estimate in bits appears. */
const bitsGloss = 'n bits means an attack costs about 2ⁿ operations.';

export const en = {
  locale: 'en',
  dir: 'ltr',

  site: {
    skipToContent: 'Skip to content',
    homeLabel: 'bn254.live home',
    titleSuffix: 'bn254.live',
    defaultDescription:
      'Which blockchain projects rely on the BN254 (alt_bn128) elliptic curve, how much value rests on each verifier, and how far each has migrated.',
    nav: {
      label: 'Sections',
      overview: 'Overview',
      projects: 'Projects',
      components: 'Shared components',
      research: 'Research',
      methodology: 'Methodology',
    },
    footer: {
      sources: (hours: number) =>
        `Data from DefiLlama, ETHBEAT (formerly L2BEAT) and a curated public registry, updated every ${hours} hours.`,
      notAdvice: 'Figures measure dependence on BN254, not expected losses. Nothing here is investment advice.',
      contribute: 'Corrections and additions:',
      contributeLink: 'how to contribute',
    },
  },

  banner: {
    tag: 'Alert',
  },

  /** The plain-words introduction on the overview (Primer.astro). General facts only. */
  primer: {
    title: 'Does this concern you?',
    lead: 'Only if you hold funds in, or rely on, an application that checks BN254 proofs or signatures. ETH and tokens in an ordinary Ethereum wallet do not.',
    searchLabel: 'Find an application',
    searchPlaceholder: (n: number) => `Search ${plural(n, 'project', 'projects')}`,
    noMatch: 'Not among the projects tracked here.',
    allLink: 'All projects',
    notCounted: 'Not counted',
    directLabel: 'Directly affected, largest first:',
    basics: {
      summary: 'What is BN254, and what would “broken” mean?',
      paras: [
        'BN254 (also called alt_bn128) is an elliptic curve that software uses to check zero-knowledge proofs and some signatures. Ethereum has supported it since 2017, so rollups, privacy pools, bridges and login systems were built on it.',
        'Its security rests on one hard maths problem, the discrete logarithm. If solving it becomes cheap enough, an attacker can forge a proof or signature that a contract accepts as genuine, and take what it guards without stealing anyone’s keys.',
      ],
    },
  },
  overview: {
    pageTitle: (usd: string | null) =>
      usd ? `${usd} resting on BN254 · bn254.live` : 'Value resting on BN254 · bn254.live',
    shareDescription: (usd: string | null, finding: string | null) =>
      [
        usd ? `${usd} rests on the BN254 curve.` : 'What relies on the BN254 curve.',
        finding ? `Latest: ${finding}.` : '',
        'Value and migration progress, updated every few hours.',
      ]
        .filter(Boolean)
        .join(' '),
    headlineLabel: 'Value resting on BN254',
    headlineSub:
      'Value guarded by proofs and signatures checked on the BN254 curve, which can be forged if the curve is broken. This measures dependence, not expected loss.',
    pending: 'Data pending: no update has completed yet. Numbers appear after the first update.',
    noReadings: 'No verifier has data in the latest update yet.',
    includesStale: (n: number) =>
      `Includes ${plural(n, 'last known value', 'last known values')}: the latest update failed for ${n === 1 ? 'that verifier' : 'those verifiers'}.`,
    /** `untracked` of the `n` have no figure because we do not track one; the rest have no data yet. */
    excludesMissing: (n: number, untracked: number) =>
      untracked === n
        ? `Excludes ${verifiers(n)} whose value is not tracked.`
        : untracked === 0
          ? `Excludes ${verifiers(n)} with no data.`
          : `Excludes ${verifiers(n)} without a figure: ${untracked} not tracked, ${n - untracked} with no data.`,
    /** Fig. 1's title on the overview: the security estimates of the last weeks. */
    estimatesTitle: 'How close is a break?',
    recentAll: 'Research timeline',
    /** Fig. 1 on the overview (RecentEstimates.astro): estimates in bits over the last weeks. */
    estimateChart: {
      ariaLabel: (weeks: number) => `Published security estimates for BN254 in bits, last ${weeks} weeks`,
      /** A claim that is not peer reviewed, with the footnote mark; `n` same-day claims of one value share a label. */
      claim: (bits: number, n: number) => (n > 1 ? `${bits}* ×${n}` : `${bits}*`),
      /** The label on the reviewed line. */
      line: (bits: number) => `${bits} reviewed`,
      /** After each number in the lead above the chart. */
      unit: 'bits',
      axis: 'Bits of security',
      /** Tooltip of a point: the entry's title and date. */
      point: (title: string, date: string) => `${title} (${date})`,
      footnoteHtml:
        '* Not peer reviewed: a preprint, a figure stated without a public derivation, or a disputed claim. Who made each one, and how it was received: <a href="/research/">research timeline</a>.',
      caption: (weeks: number, from: string, to: string) =>
        `Published estimates of BN254’s security in bits, from ${from} to ${to} (the last ${weeks} weeks).`,
      captionLine: (carried: string | null) =>
        `The solid line is the latest reviewed estimate at each date${carried ? `, starting with the one of ${carried}, made before these weeks` : ''}.`,
      captionClaims: (n: number) =>
        n === 0
          ? 'No other estimate was published in these weeks.'
          : `${plural(n, 'claim', 'claims')} in these weeks, each marked *: not peer reviewed.`,
      captionTrend: 'The dashed line joins the claims in date order, starting from the reviewed estimate; it is not an estimate itself.',
      /** In the list of the chart's figures. */
      reviewedTag: 'reviewed',
      carriedTag: 'reviewed, before these weeks',
    },
    /** The impact-level stacks on the methodology page (stack/Explainer). */
    explainer: {
      exampleOf: (name: string) => `Example: ${name}`,
      none: 'No verifiers recorded yet.',
    },
    /** Verifiers drawn in a chart group: only those with a figure. */
    withData: (n: number) => `${verifiers(n)} with value data`,

    estimatesLabel: 'Published security estimates',
    estimateReviewed: 'Latest reviewed estimate',
    estimateClaimed: (hasReviewed: boolean) => (hasReviewed ? 'Lowest claim since' : 'Lowest claim'),
    estimateValue: (bits: number) => `~${bits} bits`,
    estimatesNote: 'Claims by the people named, not measurements by this site. Unreviewed figures have no public, checked derivation.',
    /** What a figure in bits means; shown under the estimates. */
    bits: {
      title: 'What the bits mean',
      scale: `${bitsGloss} Each bit fewer halves the work.`,
      /** `factor` is 2^(reviewed − claimed), already formatted. */
      gap: (reviewed: number, claimed: number, factor: string) =>
        `${claimed} bits is about ${factor} times less work than ${reviewed} bits.`,
      caveat:
        'A bit count is not a price or a date. It leaves out memory, hardware and running time, and sources count operations differently, so two figures are not always comparable.',
    },
    /** Before a finding's `inPractice` text: what its source says the attack would take. */
    inPractice: 'In practice, per the source:',
    lastUpdated: 'Last updated',
    notYet: 'no update yet',
    cadence: (hours: number) => `updated every ${hours} hours`,
    overdue: 'This update is older than expected. The next one may be delayed, so figures may be out of date.',

    /** Fig. 2 on the overview (UsageRing.astro): verifiers, or the total, by what BN254 is used for. */
    figUsage: 'What BN254 is used for',
    /** Fig. 2's title when the total has a figure: the use holding the largest part of it. */
    figUsageTitle: (usage: string, pct: string, n: number, all: number) =>
      `${usage}: ${pct} of the total, from ${n} of the ${verifiers(all)}`,
    figUsageCaption: (n: number, uncounted: number) =>
      `Each segment is the verifiers with that use, as a share of all ${verifiers(n)} recorded${uncounted > 0 ? `, including the ${uncounted} not counted in the total` : ''}.`,
    figUsageCaptionValue: (date: string) =>
      `By value, the total on ${date} split the same way; a use whose verifiers are all not counted reads “not counted”.`,
    showBy: 'Show',
    byVerifiers: 'Verifiers',
    byValue: 'Value',
    /** The two parts of a bar in the verifiers view. */
    usageUncounted: 'Not counted in the total',
    /** In the ring's key, after a use's number of verifiers. */
    usageNotCounted: (n: number) => `${n} not counted`,
    /** Column of the figures table: the use's part of the total. */
    usageShare: 'Share of the total',

    figTreemap: 'Where the value sits',
    /** Fig. 3's title on the overview: the directly affected part of the total. */
    figTreemapTitle: (usd: string, pct: string) =>
      `${usd} (${pct}) is directly affected: nothing but BN254 stands in the way`,
    figTreemapCaption: (n: number, date: string) =>
      `Each verifier drawn with an area in proportion to its value: the ${verifiers(n)} with value data on ${date}.`,
    groupBy: 'Group by',
    byImpact: 'Impact',
    byUsage: 'Used for',
    figTreemapEmpty: 'No values to draw yet.',
    shareOf: (pct: string) => `${pct} of the total`,
    topAll: (n: number) => `All ${verifiers(n)}, by project`,

    figSeries: 'The total over time',
    /** Fig. 4's title on the overview: the first and the latest total of the series. */
    figSeriesTitle: (first: string, firstDate: string, last: string) => `${first} on ${firstDate}, ${last} now`,
    figSeriesCaption: (from: string, to: string) => `The total each day from ${from} to ${to}.`,
    figSeriesSingle: (date: string, usd: string) =>
      `Only one day of data so far (${date}): ${usd}. The chart fills in with each update.`,
    /** Change of the total since a research entry, above the chart. */
    change: {
      amount: (usd: string, pct: string | null) => `${usd}${pct ? `, ${pct}` : ''} (USD, incl. price moves)`,
      since: (title: string, date: string) => `since the entry “${title}” (${date})`,
      /** History starts after the entry: measured from the first day with data. */
      sinceLater: (from: string, title: string, date: string) =>
        `since ${from}, the first day with data (the entry “${title}” is from ${date})`,
    },
  },

  chart: {
    fig: (n: number) => `Fig. ${n}`,
    methodology: 'Methodology',
    figures: 'The figures',
    range: 'Range',
    rangeDays: (n: number) => `${n}D`,
    rangeAll: 'All',
    total: 'Total',
    date: 'Date',
    noData: 'No data to draw yet.',
    /** Summary of the event list under a chart: the one place the counts are stated. */
    events: (entries: number, markers: number, notes: number) =>
      'Events on the chart: ' +
      [
        entries > 0 && `${plural(entries, 'research entry', 'research entries')} in ${plural(markers, 'marker', 'markers')}`,
        notes > 0 && plural(notes, 'data note', 'data notes'),
      ]
        .filter(Boolean)
        .join(', '),
    dataNote: 'Data note',
    noteLine: (date: string, text: string) => `Data note, ${date}: ${text}`,
    staleDays: (n: number) =>
      `Includes ${plural(n, 'last known value', 'last known values')} from ${n === 1 ? 'a day' : 'days'} when the update failed.`,
  },

  table: {
    pageTitle: 'Projects · bn254.live',
    metaDescription:
      'Every tracked verifier on BN254 and its answers to four questions: what a break would lose, where it is verified, what else stands in the way, and what it is shared with.',
    title: 'Projects',
    /** Heading of the counted verifiers' table, below the summaries. */
    verifiersTitle: 'Counted verifiers',
    intro: 'Each row is one verifier that relies on BN254; open its project for the reasoning and evidence behind the row.',
    controlsLabel: 'Filter and sort verifiers',
    filterImpact: 'Impact',
    filterUsage: 'Used for',
    filterCategory: 'Category',
    filterStage: 'Migration stage',
    all: 'All',
    sort: 'Sort by',
    sortDefault: 'Impact, then value',
    sortUsd: 'Value',
    sortName: 'Project name',
    sortStageAsc: 'Least migrated first',
    sortStageDesc: 'Most migrated first',
    reset: 'Reset',
    /** Client-side template; {shown} and {total} are replaced. */
    showing: 'Showing {shown} of {total} counted verifiers',
    noMatch: 'No verifiers match these filters.',
    empty: 'No verifiers are recorded in the registry yet.',
    caption: 'Counted verifiers on BN254, sorted by impact and then by value.',
    /** Accessible name of the other table built from the same rows. */
    uncountedCaption: 'Verifiers on BN254 that are listed but not counted in the total.',
    /** Column headings; the verifier table heads its other columns with `questions`. */
    col: {
      project: 'Project',
      impact: 'Impact',
      usage: 'Uses BN254 for',
      usd: 'Value',
    },
    /** Before a shared component's or trusted setup's name, for screen readers and tooltips. */
    sharedKind: (kind: string, name: string) => `${kind}: ${name}`,
    none: 'None recorded',
    immutable: 'Immutable',
    immutableTitle: 'The contracts cannot be upgraded: exposure only falls as funds are withdrawn.',
    stale: 'last known value',
    staleTitle: (date: string) => `Last known value, from ${date}: the latest update failed for this verifier.`,
    missing: 'no data',
    missingTitle: 'This verifier is tracked, but no figure has been collected yet.',
    untracked: 'not tracked',
    untrackedTitle: 'No USD figure is tracked for this verifier.',
    migrated: 'migrated',
    migratedTitle: 'Migration completed: this value is no longer in the total.',
  },

  matrix: {
    title: 'Use × impact',
    lead: 'The total split two ways: rows by what BN254 is used for, columns by how a break would affect the funds.',
    caption: (date: string) =>
      `Value and number of verifiers in each combination on ${date}. Verifiers that are not counted are listed by number only.`,
    captionNoDate: 'Number of verifiers in each combination. Values appear after the first update.',
    corner: 'Used for',
    total: 'Total',
    deps: verifiers,
    uncounted: (n: number) => `${verifiers(n)} not counted`,
    notCounted: 'not counted',
  },

  migration: {
    title: 'Migration progress',
    /** The overview's title: the conclusion, not the topic. */
    summaryTitle: (done: number, pct: string) =>
      done === 0 ? 'No verifier has finished migrating' : `${pct} of the value has migrated`,
    unknownStage: 'Stage not known',
    intro: 'Where each counted verifier stands.',
    rule: 'A migration completes only when the BN254 path is switched off; until then its value stays in the total.',
    /** Overview lead: the share of value whose migration has completed. */
    migratedShare: (pct: string) => `${pct} migrated by value`,
    migratedCount: (done: number, total: number) =>
      done === 0
        ? 'no counted verifier has completed a migration yet.'
        : `${done} of ${total} counted verifiers ${done === 1 ? 'has' : 'have'} completed a migration.`,
    projectsLink: 'Each verifier’s stage',
    stepOf: (step: number, of: number) => `Step ${step} of ${of}`,
    deps: verifiers,
    ofValue: (pct: string) => `${pct} of value`,
    /** Every verifier at this stage lacks a figure. */
    valueMissing: (untracked: boolean) => (untracked ? 'value not tracked' : 'no data'),
    immutableNote: (n: number, pct: string | null) =>
      `${plural(n, 'immutable verifier', 'immutable verifiers')}${pct ? ` (${pct} of value)` : ''} cannot be upgraded; that exposure only falls as users withdraw.`,
    /** Counted verifiers whose stage is `unknown`: on no step of the ladder. */
    unknownNote: (n: number, pct: string | null) =>
      `${plural(n, 'counted verifier has', 'counted verifiers have')} no known stage${pct ? ` (${pct} of value)` : ''}: the sources checked do not establish it. They are on no step above and stay in the total.`,
    stagesLink: 'Stage definitions',
  },

  uncounted: {
    title: 'Not counted in the total',
    intro:
      'A break of BN254 either does not affect these verifiers or would lose something other than money, such as the uniqueness of people in an identity system.',
    empty: 'Nothing recorded here yet.',
  },

  /**
   * The four questions every verifier answers (docs/structure.md section 1).
   * `heading` heads a section on a project page; `label` heads a column or
   * a field in lists.
   */
  questions: {
    lost: { heading: 'What would be lost?', label: 'What would be lost' },
    where: { heading: 'Where is it verified?', label: 'Where it is verified' },
    way: { heading: 'What else stands in the way?', label: 'What else stands in the way' },
    shared: { heading: 'What is it shared with?', label: 'Shared with' },
  } satisfies Record<Question, { heading: string; label: string }>,

  project: {
    breadcrumb: 'Projects',
    breadcrumbLabel: 'Breadcrumb',
    metaDescription: (name: string) =>
      `${name}: what a break of BN254 would lose, where each verifier is checked, what else stands in the way, and what it shares with other projects.`,
    website: 'Website',
    value: 'Value resting on BN254',
    verifiers,

    // What would be lost?
    lossKind: 'Kind',
    lossOwner: 'Whose',
    notCounted: (lossKind: string) => `Not counted in the total: what a break would lose is not money (${lossKind}).`,
    exposure: 'What is counted',
    noExposureNote: 'No note recorded.',
    source: 'Source',
    asOf: 'Upstream data as of',

    // Where is it verified?
    what: 'How it uses BN254',
    location: 'Where it runs',
    contracts: 'Contracts',
    noContracts: 'No contract addresses recorded yet.',
    /** For verifiers that run in the chain's own validation or off chain. */
    noContractNeeded: 'None: it is not checked by a contract or program.',
    checks: 'What it checks',
    proofSystem: 'Proof scheme',
    submitter: 'Who can submit',
    upgradeability: 'Upgradeability',
    status: 'Status',
    migration: 'Migration',
    target: 'Migration target',
    updated: 'Status updated',

    // What else stands in the way?
    why: (impactName: string) => `Why “${impactName}”`,
    proofRole: 'Role of the proof',
    mitigations: 'Safeguards and other controls',
    /** The two tests of docs/structure.md section 3, asked of each safeguard. */
    criteria: {
      independent: 'Independent of BN254',
      beforeLoss: 'Acts before the loss',
      yes: 'Yes',
      no: 'No',
      unset: 'Not assessed',
    },
    nonDefences: 'Looks like a safeguard, but is not',
    rule: 'A safeguard counts only if it does not depend on BN254 and takes effect before anything is lost.',
    ruleLink: 'How impact is decided',
    evidence: 'Evidence',

    // What is it shared with?
    sharedLead:
      'Each layer of this column rests on BN254. A trusted setup or shared component is the same for every verifier built on it, so a break there reaches all of them at once.',
    downstream: 'Relied on by',

    history: 'History',
    historyCaption: (from: string, to: string, first: string, last: string) =>
      `Value each day from ${from} to ${to}: ${first} at the start, ${last} at the end.`,
    historySingle: (date: string, usd: string) => `One value so far: ${usd} on ${date}.`,
    historyNone: 'No USD figure is tracked for this verifier, so there is no history to draw.',
    historyMissing: 'No data collected yet.',
    historyGaps: 'Days without data are skipped.',
  },

  /** The tree of what is built on what: the #setups section of the shared components page (RelianceTree.astro). */
  setups: {
    title: 'What is built on what',
    intro:
      'Verifiers on the same trusted setup share one secret trapdoor: recovering it once lets an attacker forge proofs for all of them.',
    caption: (usd: string, n: number) =>
      `All ${verifiers(n)}, including those not counted, under the trusted setups and shared components they are built on; the root shows ${usd}, the same as the total.`,
    noSetup: 'No trusted setup recorded',
    noSetupNote: 'BLS signatures, or proof systems without a recorded setup',
    setupKind: 'Trusted setup',
    sharedBy: (n: number) => `shared by ${plural(n, 'project', 'projects')}`,
    builtOn: (usd: string) => `${usd} built on it`,
    shownUnder: 'shown under',
    expandAll: 'Expand all',
    collapseAll: 'Collapse all',
    empty: 'No verifiers are recorded in the registry yet.',
  },

  /** The shared components page (registry/components, and the tree in `setups`). */
  components: {
    pageTitle: 'Shared components · bn254.live',
    metaDescription:
      'Trusted setups, proof systems and signing keys that several BN254 projects build on, the verifiers built on each, and their combined value.',
    title: 'Shared components',
    intro:
      'Trusted setups, proof systems and sets of operators’ signing keys that several projects build on, with the value of the verifiers built on each: every verifier counted once, and already in the total.',
    /** Group headings, plural. */
    kinds: {
      'proof-system': 'Proof systems',
      'signing-keys': 'Signing keys',
    } satisfies Record<ComponentKind, string>,
    cols: { component: 'Component', projects: 'Projects using it', value: 'Combined value' },
    projects: (n: number) => plural(n, 'project', 'projects'),
    unused: 'No project in the registry uses it yet.',
    empty: 'None recorded yet.',
  },

  /** A shared component's page (registry/components). */
  component: {
    breadcrumb: 'Shared components',
    metaDescription: (name: string) =>
      `${name}: a shared component on BN254, the projects that rely on it and their combined value.`,
    website: 'Website',
    value: 'Combined value of its users',
    valueNote:
      'A shared component holds no value of its own: this is the value of the counted verifiers built on it, each counted once and already in the total.',
    what: 'How it uses BN254',
    users: 'Who uses it',
    usersNone: 'No project in the registry uses it yet, so there is no value to show.',
    through: (names: string) => `through ${names}`,
    builtOn: 'Built on',
    usedBy: 'Shared components built on it',
    trustedSetup: 'Trusted setup',
    proofSystem: 'Proof scheme',
    upgradeability: 'Upgradeability',
    migration: 'Migration',
    target: 'Migration target',
    updated: 'Status updated',
    contracts: 'Contracts',
    noContracts: 'No contract addresses recorded yet.',
    evidence: 'Evidence',
  },

  /** The stack diagram: one verifier as bricks, from the curve up. */
  stack: {
    label: (name: string) => `Cryptographic stack of ${name}, from the curve up`,
    column: 'Layers, from the curve up',
    leg: 'Independent safeguards',
    roles: {
      curve: 'Curve',
      keys: 'Operator keys',
      setup: 'Trusted setup',
      proof: 'Proof system',
      component: 'Shared component',
      parent: 'Upstream verifier',
      self: 'Verifier',
      selfSignature: 'Signature verifier',
    },
    curveTitle: 'The curve every brick above rests on.',
    keysValue: 'BLS keys',
    noneRecorded: 'None recorded',
    locked: 'Immutable',
    lockedTitle: 'Immutable: the verifier cannot be upgraded. Exposure only falls as funds are withdrawn.',
    emptySlot: 'No independent safeguard',
    emptySlotSub: 'Nothing else protects the funds if BN254 is broken',
    emptySlotSignature: 'No independent safeguard recorded',
    other: 'Recorded, but not counted as a safeguard:',
    ghost: 'Migration target',
    top: {
      funds: 'Funds resting on it',
      fundsSignature: 'What it authorises',
      noReading: 'No data',
      untracked: 'Not tracked',
      migrated: 'Migration completed',
      migratedValue: 'No longer rests on BN254; not counted',
      uncounted: 'Not counted in the total',
      reliedOn: (n: number, usd: string | null) =>
        `${plural(n, 'counted verifier', 'counted verifiers')}${usd ? ` (${usd})` : ''} ${n === 1 ? 'relies' : 'rely'} on it`,
    },
    fails: 'Rests on BN254: broken if BN254 is broken',
    holds: 'Independent safeguard: an attacker would also have to get past it',
    fundsKey: 'The funds',
    emptyKey: 'Empty slot: no independent safeguard',
    legend: 'Key',
    estimates: (reviewed: string | null, claimed: string | null) =>
      [
        reviewed && `Latest reviewed estimate for BN254: ${reviewed}.`,
        claimed && `${reviewed ? 'Lowest claim since' : 'Lowest claim'}: ${claimed}.`,
        (reviewed || claimed) && bitsGloss,
      ]
        .filter(Boolean)
        .join(' '),
    estimate: (bits: number, who: string, date: string, review: string) => `~${bits} bits (${who}, ${date}, ${review.toLowerCase()})`,
  },

  research: {
    pageTitle: 'Research timeline · bn254.live',
    metaDescription:
      'Dated research results, advisories and computation records about the security of BN254, and the security level each one claims.',
    title: 'Research',
    intro:
      'Dated research results, advisories, computation records and statements about BN254.',
    figEstimate: 'Claimed security of BN254 over time',
    estimateCaption: (n: number, first: string, last: string) =>
      `${plural(n, 'published claim', 'published claims')} of BN254’s classical security level in bits, from ${first} to ${last}. Each point is numbered after the entry that makes the claim and styled by how much review it has had.`,
    estimateLine:
      'The solid line is the latest reviewed estimate at each date (peer-reviewed or adopted by a standards body); it holds until the next reviewed estimate.',
    estimateNoReviewed: 'No claim in the timeline has been reviewed yet, so no reviewed line is drawn.',
    estimateEmpty: 'No entry in the timeline states a security level yet.',
    bitsAxis: 'Claimed bits of security',
    claim: (bits: number) => `claims ~${bits} bits`,
    claimShort: (bits: number, review: string, date: string) => `~${bits} bits (${review}, ${date})`,
    reviewedLine: 'Latest reviewed estimate',
    legend: 'Key',
    rangeRecent: (days: number) => `${days}D`,
    timeline: 'Timeline',
    current: 'Current banner',
    sources: 'Sources',
    empty: 'No research entries yet.',
  },

  /** Short labels for the client-side relative time; Intl handles the rest. */
  time: {
    utc: 'UTC',
  },

  /** How much review an entry's claim has had (Finding.review). */
  reviews: {
    reviewed: { name: 'Reviewed', def: 'Peer-reviewed paper, or adopted by a standards body.' },
    preprint: { name: 'Preprint', def: 'Public technical write-up, not yet peer reviewed.' },
    unreviewed: { name: 'Unreviewed', def: 'A number stated without a public derivation.' },
    disputed: { name: 'Disputed', def: 'Publicly contested by named researchers.' },
  } satisfies Record<Review, { name: string; def: string }>,

  findingKinds: {
    advisory: 'Advisory',
    paper: 'Paper',
    record: 'Computation record',
    statement: 'Statement',
    incident: 'Incident',
  } satisfies Record<FindingKind, string>,

  /**
   * Impact of a break of BN254 on a verifier: whether anything independent
   * of the curve stands between a forgery and the funds. `name` is the label
   * used everywhere.
   */
  impacts: {
    direct: {
      name: 'Directly affected',
      short: 'A forged proof or signature is enough: nothing independent of BN254 stands in the way.',
      long: 'A proof or signature verified on BN254 is enough to move funds or state. If BN254 is broken, nothing independent of the curve stands in the way.',
    },
    guarded: {
      name: 'Affected, with a safeguard',
      short: 'A forgery is not enough on its own: at least one safeguard that does not depend on BN254 acts before the loss.',
      long: 'Funds or state are released by a proof or signature verified on BN254, but at least one safeguard (a permissioned prover, a second signature, an exit delay) would also have to be defeated or bypassed. This is not the same as safe: the proof still carries the weight.',
    },
    unaffected: {
      name: 'Not affected',
      short: 'Uses only BN254’s scalar field (hashing, embedded curves); no verifier to forge. Not counted.',
      long: 'Not counted in any total: uses only BN254’s scalar field, such as hashing or an embedded curve, and has no verifier on the curve, so a break gives an attacker nothing to forge.',
    },
  } satisfies Record<Impact, { name: string; short: string; long: string }>,

  /**
   * What a break would lose (Verifier.loss.kind). Whether a kind can count
   * toward the total is decided in schema/registry.ts (COUNTED_LOSS_KINDS),
   * not here.
   */
  lossKinds: {
    'custody-funds': { name: 'Funds in custody', def: 'Funds held in the project’s own contracts, such as a pool or a bridge escrow.' },
    'account-control': { name: 'Control of user accounts', def: 'Control of users’ own accounts, where a forgery can spend from them.' },
    'downstream-funds': {
      name: 'Downstream funds',
      def: 'Funds held by applications that act on what the verifier accepts, such as contracts that trust a rollup’s messages.',
    },
    'data-availability': { name: 'Data availability', def: 'The assurance that data was published and can be retrieved.' },
    'price-feed': { name: 'Price feed', def: 'A price that other contracts read and act on.' },
    randomness: { name: 'Randomness', def: 'A random value that others rely on being unpredictable.' },
    identity: { name: 'Uniqueness of people', def: 'The assurance that each account belongs to a different person.' },
    vote: { name: 'Vote outcome', def: 'The result of a vote.' },
    attestation: { name: 'Attestation', def: 'A claim made to outsiders, such as a proof of reserves.' },
  } satisfies Record<LossKind, { name: string; def: string }>,

  /** Whose it is that would be lost (Verifier.loss.owner). */
  lossOwners: {
    'project-custody': 'Held by the project',
    'user-accounts': 'In users’ own accounts',
    'downstream-apps': 'With applications that rely on it',
    'relying-parties': 'With those who rely on the claim',
  } satisfies Record<LossOwner, string>,

  /** Where the verification runs (Verifier.location). */
  locations: {
    'evm-contract': 'Smart contract (EVM)',
    'solana-program': 'Solana program',
    'chain-native': 'Inside the chain’s own validation, no contract',
    'bitcoin-script': 'Bitcoin script',
    'offchain-software': 'Off-chain software',
  } satisfies Record<Location, string>,

  /** What the verifier checks (Verifier.checks). */
  checks: {
    proof: 'A proof',
    signature: 'A signature',
    'kzg-commitment': 'A KZG commitment',
  } satisfies Record<Checks, string>,

  /** Who can submit what the verifier checks (Verifier.submitter). */
  submitters: {
    anyone: 'Anyone',
    allowlist: 'Only allowlisted addresses',
    operator: 'Only the operator',
    unknown: 'Not recorded',
  } satisfies Record<Submitter, string>,

  /** Current state of a verifier (Verifier.status). */
  statuses: {
    live: 'Live',
    testnet: 'Testnet only',
    legacy: 'Retired for new activity, still holds funds',
    retired: 'Retired',
  } satisfies Record<VerifierStatus, string>,

  /** The part the proof plays in releasing the asset (Verifier.proofRole). */
  proofRoles: {
    'sole-gate': 'The only check: a valid proof is enough',
    'any-of': 'One of several accepted proofs: any one is enough',
    'all-of': 'Required together with something else',
    'dispute-only': 'Used only when a claim is disputed',
    'second-opinion': 'Advisory only',
    attestation: 'Produces a statement; releases nothing itself',
  } satisfies Record<ProofRole, string>,

  /**
   * Mechanisms that look like safeguards but do not count
   * (Verifier.nonDefences): the name, and why it does not count.
   */
  nonDefences: {
    challenger: {
      name: 'A challenger, as in BitVM',
      why: 'A forged proof verifies, so there is nothing for a challenger to disprove.',
    },
    'inner-stark': {
      name: 'A STARK underneath the on-chain wrapper',
      why: 'Only the wrapper is checked on chain. The inner proof can only help someone notice a forgery afterwards.',
    },
    'honest-setup': {
      name: 'An honest trusted-setup ceremony',
      why: 'A ceremony only ensures that no participant kept the secret. Once discrete logs can be computed for the public parameters, proofs can be forged without that secret, however the ceremony was run. This affects whether new proofs can be trusted; it does not reveal private inputs of past proofs.',
    },
    'threshold-signers': {
      name: 'Several operators, or a threshold signature',
      why: 'For a given set of signers and a given message, the chain makes one check against one aggregate key. Breaking that key is enough; the operators’ keys do not have to be broken one by one. A different set of signers has a different aggregate key, so one break does not carry over to it.',
    },
    'offchain-recheck': {
      name: 'Operators re-verifying off chain',
      why: 'They re-run the same check on the same curve, which a forgery passes.',
    },
  } satisfies Record<NonDefenceType, { name: string; why: string }>,

  /** Kinds of shared component (Component.kind). */
  componentKinds: {
    'proof-system': 'Proof system',
    'signing-keys': 'Signing keys',
  } satisfies Record<ComponentKind, string>,

  stages: {
    'no-response': { name: 'No response', def: 'No public acknowledgement from the team yet.' },
    acknowledged: { name: 'Acknowledged', def: 'The team has publicly acknowledged the issue.' },
    'plan-announced': {
      name: 'Plan announced',
      def: 'A migration plan, with a replacement, has been published.',
    },
    testnet: { name: 'On testnet', def: 'The replacement is running on a public testnet.' },
    audited: { name: 'Audited', def: 'The replacement has a published audit.' },
    'mainnet-live': {
      name: 'Live on mainnet',
      def: 'The replacement is live on mainnet, but the BN254 path is still accepted.',
    },
    completed: {
      name: 'Completed',
      def: 'The BN254 path is switched off; this verifier no longer relies on BN254.',
    },
    unknown: {
      name: 'Not known',
      def: 'The sources checked do not establish this verifier’s stage. It is not on the ladder and stays in the total.',
    },
  } satisfies Record<MigrationStage, { name: string; def: string }>,

  categories: {
    privacy: 'Privacy',
    rollup: 'Rollup',
    bridge: 'Bridge / light client',
    avs: 'AVS / restaking',
    identity: 'Identity',
    login: 'Account login',
    randomness: 'Randomness',
    'proof-of-reserves': 'Proof of reserves',
    dex: 'DEX',
    other: 'Other',
  } satisfies Record<Category, string>,

  /** What BN254 is used for. A second view of the same value, related to (not independent of) the impact. */
  usages: {
    'privacy-proof': {
      name: 'Privacy proofs',
      def: 'A proof of an earlier deposit releases funds from a shielded pool or mixer.',
    },
    'rollup-state-proof': {
      name: 'Validity proofs',
      def: 'A validity proof lets Ethereum accept a rollup’s new state and release the funds bridged to it.',
    },
    'membership-proof': {
      name: 'Membership proofs',
      def: 'Proves membership of a set, such as an identity or a credential, with no funds directly at stake.',
    },
    'bridge-proof': {
      name: 'Bridge proofs',
      def: 'A bridge or light client checks another chain’s state with a proof verified on BN254.',
    },
    'login-proof': {
      name: 'Login proofs',
      def: 'A proof ties a user’s account to a login, such as a Google or Apple sign-in, and authorises its transactions.',
    },
    'solvency-proof': {
      name: 'Solvency proofs',
      def: 'A proof backs an exchange’s published claim about its users’ balances, such as a proof of reserves. It moves no funds itself.',
    },
    'bls-signature': {
      name: 'BLS signatures',
      def: 'Aggregated or threshold BLS signatures on BN254 authorise actions or produce random values.',
    },
    indirect: {
      name: 'Indirect use',
      def: 'Hashing over the scalar field, embedded curves or precompile support only.',
    },
  } satisfies Record<Usage, { name: string; def: string }>,

  mitigations: {
    'multi-proof': 'Multi-proof',
    'permissioned-prover': 'Permissioned prover',
    'exit-delay': 'Exit delay',
    'security-council': 'Security council',
    'rate-limit': 'Rate limit',
    pausable: 'Pause',
    'submitter-allowlist': 'Submitter allowlist',
    'co-signature': 'Co-signature',
    'committee-quorum': 'Committee quorum',
    'manual-confirmation': 'Manual confirmation',
    other: 'Other',
  } satisfies Record<MitigationType, string>,

  upgradeability: {
    immutable: 'Immutable',
    upgradeable: 'Upgradeable',
    'timelocked-upgradeable': 'Upgradeable (timelock)',
    unknown: 'Unknown',
  } satisfies Record<Upgradeability, string>,

  sources: {
    defillama: 'DefiLlama',
    l2beat: 'ETHBEAT',
    manual: 'Curated figure',
    none: 'Not tracked',
  } satisfies Record<ExposureSourceId, string>,

  /**
   * Display names for proof-system keys (Verifier.proofSystem, which may
   * list several keys with notes: see site/utils/names.ts). Unknown keys are
   * shown as written.
   */
  proofSystems: {
    groth16: 'Groth16',
    plonk: 'PLONK',
    'plonk-kzg': 'PLONK (KZG)',
    fflonk: 'fflonk',
    ultrahonk: 'UltraHonk',
    'halo2-kzg': 'Halo2 (KZG)',
    turboplonk: 'TurboPLONK',
    kzg: 'KZG commitments',
    bls: 'BLS signatures',
    'bls-aggregate': 'BLS aggregate signatures',
    'bls-threshold': 'Threshold BLS signatures',
  } as Record<string, string>,

  /** Display names for chain slugs (Contract.chain); unknown slugs are capitalised. */
  chains: {
    ethereum: 'Ethereum',
    arbitrum: 'Arbitrum',
    optimism: 'Optimism',
    base: 'Base',
    polygon: 'Polygon',
    'polygon-zkevm': 'Polygon zkEVM',
    bsc: 'BNB Chain',
    gnosis: 'Gnosis',
    avalanche: 'Avalanche',
    linea: 'Linea',
    scroll: 'Scroll',
    zksync: 'ZKsync Era',
    mantle: 'Mantle',
    taiko: 'Taiko',
    'world-chain': 'World Chain',
    celo: 'Celo',
    solana: 'Solana',
  } as Record<string, string>,

  /** Display names for migration targets; unknown values are shown as written. */
  targets: {
    'bls12-381': 'BLS12-381',
    'bls12-377': 'BLS12-377',
    'bw6-761': 'BW6-761',
    stark: 'STARK',
    starks: 'STARK',
    'post-quantum': 'Post-quantum',
  } as Record<string, string>,

  curves: {
    bn254: 'BN254',
    'bls12-381': 'BLS12-381',
    'bls12-377': 'BLS12-377',
    'bw6-761': 'BW6-761',
    secp256k1: 'secp256k1',
    ed25519: 'Ed25519',
  } satisfies Record<Curve, string>,

  methodology: {
    title: 'Methodology',
    metaDescription:
      'What the total on bn254.live counts and what it does not, how each verifier’s impact and migration stage are decided, where the data comes from and how to correct it.',
    lead: 'How the numbers on this site are produced, what they mean, and how to correct them.',
    toc: 'On this page',
    /** The three parts the sections are grouped under. */
    parts: {
      number: 'What the number means',
      impact: 'How impact is decided',
      data: 'Data and corrections',
    },
    sections: {
      structure: {
        title: 'Projects, components and four questions',
        intro:
          'The site records two kinds of things. A <strong>project</strong> is something people know by name, such as a rollup, a privacy pool or an identity system. A <strong>shared component</strong> is something several projects build on.',
        verifiers:
          'Each project lists its <strong>verifiers</strong>, the places that check a BN254 proof or signature, usually one or two. The verifier is the unit of record, and every verifier answers the same four questions:',
        /** What each of the four questions covers (headings from `questions`). */
        questions: {
          lost: 'What a break would put at risk, whose it is, and how much it is worth where a figure is tracked.',
          where:
            'The verifier itself: where it runs, what it checks with which proof scheme, who can submit to it, whether it can be upgraded, and its migration progress and status.',
          way: 'Anything besides the proof or signature that an attacker would also have to get past. <strong>The answer decides the verifier’s impact</strong>, described below.',
          shared:
            'The shared components and trusted setup it is built on. A break there reaches every verifier built on the same thing.',
        } satisfies Record<Question, string>,
        /** Where the former “Shared components” section was folded in (#components). */
        components:
          'Shared components come in two kinds so far: <strong>proof systems</strong>, such as a zkVM whose proofs are wrapped in a BN254 proof for checking on chain, and <strong>signing keys</strong>, a set of operators’ keys checked as one aggregate signature. A component has no impact of its own and holds no value: what is at risk is counted under the verifiers that accept its proofs or signatures, so a component and its verifiers are never added twice. Its migration, though, carries every project built on it.',
        /** Where the former shared setups section was folded in (#setups). */
        setups:
          'Trusted setups, which many verifiers share, are recorded once too. In the tree on the <a href="/components/#setups">shared components page</a>, a verifier built on more than one component or verifier is counted once, so the root equals the total.',
      },
      measure: {
        title: 'What is measured',
        paras: [
          'For each verifier we record what a break would lose, as a sentence and as one of the kinds below, and, where a public source reports it, the US dollar value whose protection rests on it: usually the value locked in the contracts it guards.',
          '<strong>The total</strong> adds up the US dollar figures of every verifier that a break would affect (“Directly affected” or “Affected, with a safeguard”), whose loss is money, and whose migration has not completed. Other kinds of loss are listed but never summed, even where a figure exists.',
          '<strong>Rollups</strong> are measured by ETHBEAT’s (formerly L2BEAT) <strong>canonically bridged value</strong>: the assets locked in the rollup’s escrow contracts on Ethereum, which a proof accepted there can release, or the chain’s share where chains share one escrow, as ZKsync Era does. It includes the rollup’s own token where that is escrowed on Ethereum, a large share for some, such as Taiko and Linea, and leaves out assets minted natively on the rollup or brought in through other bridges.',
          'Each verifier’s “What is counted” note gives the details, including how much of a rollup’s figure is its own token.',
        ],
        kindsCaption: 'Kinds of loss, and whether each can enter the total',
        kindsCols: { kind: 'What would be lost', def: 'What it covers', counted: 'In the total' },
        counted: 'Yes',
        notCounted: 'No',
      },
      meaning: {
        title: 'What it means, and what it does not',
        does: 'What the total means',
        doesList: [
          'If BN254 is broken in practice, these are the funds whose protection rests, at least partly, on the curve: an attacker could forge the proofs and signatures these verifiers accept.',
          'Every figure is traceable to a public source and to evidence attached in the registry.',
        ],
        doesNot: 'What it does not mean',
        doesNotList: [
          'It is not an estimate of losses, and it does not mean funds are being, or will be, stolen.',
          'It is not all reachable by one attacker at once: “Affected, with a safeguard” also needs a safeguard to be defeated or bypassed.',
          'It is not de-duplicated across projects. Where two verifiers cover the same assets, for example a rollup and a bridge into it, the same value can be counted twice.',
          'It does not rate projects. A project with no recorded response may simply not have published one yet.',
        ],
      },
      impact: {
        title: 'Impact: what else stands in the way',
        paras: [
          'A verifier’s impact answers the third question: if BN254 is broken and an attacker can forge the proofs or signatures it accepts, does anything else stand between the forgery and the loss? Proofs and signatures are judged by the same rule.',
          'There are three levels, each with its own colour and shape (triangle, square, ring). Below, each is drawn with a real verifier as a stack of bricks on BN254, with its safeguards beside it.',
        ],
        criteriaTitle: 'What counts as a safeguard',
        criteria: 'A safeguard moves a verifier from Directly affected to Affected, with a safeguard only if both of these hold:',
        criteriaList: [
          '<strong>It does not depend on BN254.</strong> Anything that rests on the same curve falls with it.',
          '<strong>It takes effect before anything is lost.</strong> A measure that only helps once funds have left, such as noticing an attack afterwards, does not stand in the way.',
        ],
        counts: [
          'Examples that can count: a withdrawal delay together with the ability to pause during it, a second proof that is not on BN254, or a rule that only allowlisted addresses may submit proofs.',
          'Project pages give both answers for each recorded safeguard (or “not assessed”), list any of the mechanisms below that apply, and explain each verifier’s level under “Why …”.',
        ],
        notTitle: 'What looks like a safeguard, but is not',
        notIntro: 'These come up often and do not count:',
        notCols: { mechanism: 'Mechanism', why: 'Why it does not count' },
      },
      usage: {
        title: 'What BN254 is used for',
        intro:
          'Every verifier also records the job the curve does: a second view of the same value, not independent of impact. The rare entry that is not a verifier is listed as <strong>indirect use</strong>, always “Not affected”. The overview splits the total either way; the <a href="/projects/">projects page</a> crosses the two.',
        none: 'none recorded yet',
        overview:
          'On the overview, the chart of what BN254 is used for counts verifiers by default: every verifier recorded, counted in the total or not, so its bars add up to all of them. Its value view follows the rules of the total, so a use whose verifiers are all not counted reads “not counted”, never $0.',
      },
      stages: {
        title: 'Migration stages',
        intro:
          'Seven ordered stages, recorded per verifier with the date of the last change. Only <strong>Completed</strong> removes a verifier from the total.',
        immutable:
          '<strong>Immutable</strong> verifiers cannot be upgraded. Their stage records the team’s response, and the exposure falls only as users withdraw.',
        unknown:
          '<strong>Not known</strong>: the sources checked do not establish the stage, for example when a shared component has announced a plan but it is not known whether this verifier follows. It is not a step on the ladder nor the same as <strong>No response</strong>, and the verifier stays in the total.',
      },
      charts: {
        title: 'Charts and history',
        paras: [
          'Time-series charts use one update per day: the last one that day (UTC). Days with no data at all are left out rather than drawn as zero; a single verifier’s chart skips days without data.',
          'The registry has no history of its own, so <strong>past days are drawn with today’s registry</strong>: today’s list of verifiers, with each one’s impact and migration status. A verifier added recently counts on every past day its value was recorded, and a change in a verifier’s impact redraws the past.',
          'Early days were backfilled from the sources’ own daily histories; curated figures and verifiers that are not tracked have none.',
          'Values are in US dollars on each day, so a change over time mixes token price moves with money flowing in or out (ETH fell substantially over the period shown), and the charts cannot separate the two. A change shown with a chart therefore carries only the short label “(USD, incl. price moves)”, and runs from the date it names.',
          'Numbered markers flag <strong>events</strong>, research entries from the timeline; entries on the same day share one marker. Lettered grey markers are <strong>data notes</strong>: changes in the data that are not events, such as a source changing its methodology. Both are listed in “Events on the chart” under each chart, which gives their counts; data notes are also stated in the chart’s caption.',
          'Every chart has a caption and a table of its figures, and works without JavaScript. In “Where the value sits”, tiles keep their impact colour when grouped by what BN254 is used for; without JavaScript, that grouping is in the table, as is the value view of “What BN254 is used for”. That ring gives each use a colour of its own, none of them the red or amber of the impact levels; red and amber always mean impact.',
        ],
      },
      research: {
        title: 'Research entries',
        paras: [
          'Research results, advisories, computation records and statements are kept as dated entries in <code>registry/findings.yaml</code>. The banner on the overview is the most recent entry flagged for it; the events on the charts and the research timeline come from the same list.',
          `Where an entry states a security level in bits, the research page plots it. <strong>${bitsGloss}</strong> These are <strong>claims by the people named in each entry</strong>, not measurements by this site, and different claims may assume different attack models.`,
          'Each entry records how much review its claim has had:',
        ],
        after:
          'The site never shows an unreviewed number on its own as “the” estimate: wherever an estimate appears, the latest reviewed figure is shown next to the lowest claim made since, each with who made it, when, and its review status.',
        /** `weeks` is the overview chart's window. */
        overview: (weeks: number) =>
          `On the overview, those two figures head a chart of the estimates of the last ${weeks} weeks. The solid line is the latest reviewed estimate, carried in from before those weeks when it is older. Every other estimate is a point marked with an asterisk (*), short for “not peer reviewed”; it links to its entry here, which says who made it and how it was reviewed. A dashed line joins those points in date order, starting from the reviewed estimate, to show how far the claims sit below it; the line is not an estimate.`,
      },
      sources: {
        title: 'Data sources',
        items: [
          '<strong>DefiLlama</strong>: total value locked for projects such as privacy pools and bridges.',
          '<strong>ETHBEAT</strong>: the canonically bridged value of rollups (see “What is measured”).',
          '<strong>Curated registry</strong>: every fact that is not a live number, from the answers to the four questions to evidence and research entries, kept in human-reviewed YAML files. The few figures that no public API reports are entered by hand and marked “Curated figure”.',
          '<strong>Icons</strong>: project logos from DefiLlama’s icon service or the project’s own GitHub organisation, copied into this site and listed with their sources in <code>site/public/icons/SOURCES.md</code>. Projects without one get a lettered tile.',
        ],
        noRequests:
          'The site itself makes no third-party requests: no analytics, fonts or remote images. Numbers are fetched by the collectors at build time, not by your browser.',
      },
      cadence: {
        title: 'Update cadence',
        paras: [
          'The collectors run every {hours} hours, and each update rebuilds the site; the overview shows when the latest one ran. Registry facts change when a correction is merged, on the next rebuild.',
          'If a source fails during an update, its previous value is kept and marked <strong>last known value</strong> until a later update succeeds. A verifier without a figure shows “—” with <strong>not tracked</strong> (we do not track one) or <strong>no data</strong> (nothing collected yet), and is left out of the total; the overview says how many.',
        ],
      },
      contribute: {
        title: 'Corrections and additions',
        paras: [
          'Every project is a single YAML file under <code>registry/projects/</code>, every shared component one under <code>registry/components/</code>, and research entries are in <code>registry/findings.yaml</code>.',
          'To correct a fact or add a project, component or entry, edit or add it and attach evidence: at least one public source (an announcement, paper, audit, contract or documentation page). Migration updates should include the date and a link showing the new stage. Changes are validated automatically against the registry schema before they are merged.',
        ],
        repo: 'Repository',
        repoPending: 'Repository link to be published.',
      },
    },
  },
};

export type Strings = typeof en;
