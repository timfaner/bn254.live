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
 * "shared components" (the "shared stack" in navigation); a project lists
 * its "verifiers", the unit of record; every verifier answers the same four
 * questions (`questions`), and the third one decides its impact, shown as
 * "Impact" with the impact's name; the summed value is "the total"; a
 * collector run is an "update"; a stale reading is a "last known value"; a
 * missing figure is "not tracked" (no source) or "no data" (nothing
 * collected yet); timeline findings are "entries" and chart markers are
 * "events".
 *
 * Projects versus verifiers: user-facing headings, search, cards and
 * project-level counts say "projects" (or "apps"); "verifiers" (or
 * "contracts") appear only in technical detail, migration counting and
 * detail pages, and the first use on a page carries an ⓘ with
 * `terms.verifierTip`.
 *
 * Risk labels (`risk`, one set everywhere, for projects and verifiers):
 * "Direct exposure", "With safeguard", "Non-TVL dependency" (what used to
 * read "not counted": nothing of it is in the total), plus the "Immutable"
 * overlay. `impacts.*.name` uses the same words for verifier impacts.
 *
 * Disclosure marks (styles in site/styles/global.css):
 *  - `*` after a number is reserved for security estimates that are NOT
 *    peer reviewed ("68*"), via Unreviewed.astro with `terms.unreviewed`;
 *  - `ⓘ` is reserved for counting-boundary notes (dependence, not expected
 *    loss; excluded untracked verifiers; project versus verifier), via
 *    InfoTip.astro with the `terms.*Tip` strings;
 *  - `.fine` is footnote and disclaimer text.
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
import type { Finding, FindingKind, FindingRelation } from '@schema/findings';
import type { RiskLevel } from '@lib/aggregate';
import type { UpgradeLeverage } from '@lib/stack-view';
import type { FindingFilter } from '@lib/findings';
import type { Question } from '../config';

type Review = Finding['review'];

type Upgradeability = Verifier['upgradeability'];
type ExposureSourceId = Verifier['exposure']['source'];

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const verifiers = (n: number) => plural(n, 'verifier', 'verifiers');
/** "A", "A and B", "A, B and C". */
const andList = (items: string[]) =>
  items.length < 2 ? (items[0] ?? '') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`;
/** Upgradeability in running text, after a count: "1 immutable, 1 upgradeable". */
const upgradeWords: Record<Upgradeability, string> = {
  immutable: 'immutable',
  upgradeable: 'upgradeable',
  'timelocked-upgradeable': 'upgradeable after a timelock',
  unknown: 'of unknown upgradeability',
};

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
      components: 'Shared stack',
      research: 'Research',
      methodology: 'Methodology',
    },
    /** The update stamp at the right of the header. */
    sync: {
      /** `when` is already formatted, e.g. "Dec 9, 22:49 UTC". */
      synced: (when: string) => `Synced ${when}`,
      never: 'Not synced yet',
      /**
       * Shown on hover and focus of the amber dot when the latest update is
       * overdue. Client-side template: {hours} is replaced with the age.
       */
      overdue: (refreshHours: number) =>
        `The last update is {hours} hours old; updates run every ${refreshHours} hours, so the next may be delayed.`,
      overdueLabel: 'Update overdue',
    },
    footer: {
      label: 'Site information',
      disclaimerTitle: 'Disclaimer',
      disclaimer: [
        'Figures measure dependence on BN254, not expected loss.',
        'Nothing here is investment advice.',
        'Security estimates are claims by the people named; * marks those not peer reviewed.',
      ],
      sourcesTitle: 'Data sources',
      sources: (hours: number) =>
        `DefiLlama, ETHBEAT (formerly L2BEAT) and a curated public registry. Live values are updated every ${hours} hours.`,
      methodologyLink: 'Methodology',
      contributeTitle: 'Contribute',
      teamQuestion: 'Are you from a tracked team?',
      submitUpdate: 'Submit a migration update',
      corrections: 'Corrections and additions',
      contact: 'Contact',
      /** After a link that leaves the site. */
      external: '↗',
    },
  },

  /** The contact page (/contact/). Addresses come from SITE.contact. */
  contact: {
    pageTitle: 'Contact · bn254.live',
    metaDescription: 'How to reach the maintainer of bn254.live: email, GitHub and X.',
    title: 'Contact',
    intro:
      'Corrections, migration updates from project teams, research to add, or questions about the figures: get in touch through any of the channels below.',
    channelsLabel: 'Contact channels',
    email: { name: 'Email', note: 'Best for anything private, or for teams sending a migration update with evidence.' },
    github: {
      name: 'GitHub',
      note: 'The site’s source and registry. Open an issue or a pull request to correct an entry or add one.',
    },
    x: { name: 'X', note: 'For quick questions and public discussion.' },
    teamTitle: 'Are you from a tracked team?',
    teamHtml:
      'Send the new migration stage with a public source (an announcement, a merged pull request, a deployed contract). Every change to the registry needs evidence; see <a href="/methodology/#contribute">how corrections are handled</a>.',
  },

  /** Risk labels for projects and verifiers (RiskTag.astro). One-sentence tips. */
  risk: {
    direct: {
      name: 'Direct exposure',
      tip: 'Only BN254 guards these funds. No pause or multisig fallback.',
    },
    guarded: {
      name: 'With safeguard',
      tip: 'Relies on pause switches, multisigs, or dispute windows — not a BN254 fix.',
    },
    'non-tvl': {
      name: 'Non-TVL dependency',
      tip: 'No locked TVL counted, but relies on BN254 for identity, login, bridges, or proofs.',
    },
    immutable: {
      name: 'Immutable',
      tip: 'Contract cannot be upgraded. Exposure only drops as users withdraw.',
    },
  } satisfies Record<RiskLevel | 'immutable', { name: string; tip: string }>,

  /** Disclosure notes shared by every page (InfoTip.astro, Unreviewed.astro). */
  terms: {
    /** ⓘ on the first use of "verifier" on a page. */
    verifierTip: 'A single project can run multiple BN254 verifier contracts (e.g., v1 and v2).',
    /** ⓘ beside the total or any USD figure that heads a section. */
    dependenceTip: 'Measures dependence, not expected loss.',
    /** ⓘ beside a total that leaves out verifiers without a figure. */
    untrackedTip: (n: number) => `Excludes ${plural(n, 'untracked verifier', 'untracked verifiers')}.`,
    /** Screen-reader name of an ⓘ when the caller gives none. */
    infoLabel: 'More information',
    /** The `*` after an unreviewed estimate; `date` already formatted. */
    unreviewed: (date: string) => `Unreviewed claim, ${date}`,
  },

  /**
   * The overview's plain words (home/Hero.astro, home/ExposureCheck.astro):
   * what BN254 is, the folded basics, and the exposure check. General facts
   * only; `intro.narrowing` is a statement about the research and is shown
   * only when registry/findings.yaml supports it.
   */
  primer: {
    intro: {
      what: 'BN254 is the cryptographic curve securing many Ethereum rollups, privacy pools, and ZK apps.',
      /** Shown only when findings.yaml has a claim newer than, and below, the latest reviewed estimate. */
      narrowing: 'Recent research suggests its security margin may be narrowing faster than expected.',
      broken: 'If broken, attackers could forge proofs and drain funds without stealing private keys.',
    },
    basics: {
      summary: 'How BN254 works',
      paras: [
        'BN254 (also called alt_bn128) is an elliptic curve that software uses to check zero-knowledge proofs and some signatures. Ethereum has supported it since 2017, so rollups, privacy pools, bridges and login systems were built on it.',
        'Its security rests on one hard maths problem, the discrete logarithm. If solving it becomes cheap enough, an attacker can forge a proof or signature that a contract accepts as genuine, and take what it guards without stealing anyone’s keys.',
      ],
    },
    /** Module 2 of the overview: search and filter every tracked app. */
    check: {
      title: 'Check your exposure',
      lead: 'Standard ETH wallets (MetaMask, hardware wallets) are not affected. Exposure only applies if you hold funds in, or rely on, an app that verifies BN254 proofs or signatures.',
      searchLabel: 'Search tracked apps',
      /** `examples` are names of tracked projects. */
      searchPlaceholder: (n: number, examples: string[]) =>
        `Search ${plural(n, 'tracked app', 'tracked apps')}${examples.length > 0 ? ` (e.g. ${examples.join(', ')})` : ''}…`,
      filterLabel: 'Show apps by risk',
      /** A filter chip: the label and the number of apps it shows. */
      chip: (name: string, n: number) => `${name} (${n})`,
      immutableChip: 'Immutable / can’t upgrade',
      /** Result count for the live region; client-side templates, {n} is replaced. */
      countOne: '1 app shown',
      countMany: '{n} apps shown',
      noMatch: 'Not among the apps tracked here.',
      allLink: (n: number) => `All ${plural(n, 'project', 'projects')} →`,
      /** Migration status of an app in plain words. */
      cannotUpgrade: 'Cannot upgrade',
      /** After the use of an app whose value is not tracked. */
      notTracked: 'value not tracked',
      colStatus: 'Migration',
    },
  },
  overview: {
    pageTitle: (usd: string | null) =>
      usd ? `${usd} relies on BN254 · bn254.live` : 'What relies on BN254 · bn254.live',
    shareDescription: (usd: string | null, finding: string | null) =>
      [
        usd ? `${usd} relies on the BN254 curve.` : 'What relies on the BN254 curve.',
        finding ? `Latest: ${finding}.` : '',
        'Value at risk, security estimates and migration progress, updated every few hours.',
      ]
        .filter(Boolean)
        .join(' '),

    /** Module 1: the title, the plain-words intro and three key figures. */
    hero: {
      /** `usd` already formatted. */
      title: (usd: string) => `${usd} relies on BN254.`,
      titlePending: 'What relies on BN254',
      noneMigrated: 'No deployment has migrated off it yet.',
      /** `pct` of the counted value whose migration has completed. */
      someMigrated: (pct: string) => `${pct} of value has migrated off it.`,
      pending: 'Data pending: no update has completed yet. Numbers appear after the first update.',
      cardsLabel: 'Key figures',
      threat: {
        eyebrow: 'Security estimate',
        unit: 'bits',
        /** Under a claim below the latest reviewed estimate. */
        downFrom: (bits: number, date: string) => `Down from ${bits} bits (reviewed, ${date})`,
        /** Under a claim that is not below it. */
        reviewedAlso: (bits: number, date: string) => `Latest reviewed estimate: ${bits} bits (${date})`,
        /** Under the reviewed estimate when no later claim exists. */
        reviewedOnly: (date: string) => `Latest reviewed estimate (${date})`,
        /** `review` is reviews.*.name; `def` its definition. */
        footnote: (review: string, date: string, def: string) => `* ${review} claim (${date}). ${def}`,
        none: 'No published estimate yet',
      },
      scale: {
        eyebrow: 'Value on BN254',
        tipLabel: 'About this total',
        direct: (usd: string) => `${usd} directly exposed`,
        immutable: (n: number) => `${plural(n, 'immutable contract', 'immutable contracts')} cannot be upgraded`,
      },
      migration: {
        eyebrow: 'Migrations completed',
        of: (done: number, all: number) => `${done} of ${all}`,
        unit: 'verifiers',
        planned: (pct: string) => `${pct} have announced plans`,
        byValue: 'by value',
        noResponse: (pct: string) => `${pct} have made no public response`,
      },
      /** The strip under the cards: the latest banner entry of the research timeline. */
      latest: {
        label: 'Latest',
        /** `review` is reviews.*.name. */
        meta: (date: string, review: string) => `(${date}, ${review})`,
        timeline: 'Full timeline ↓',
      },
      /** Link to a finding's first source, worded by its kind. */
      readSource: {
        advisory: 'Read advisory',
        paper: 'Read paper',
        record: 'See record',
        statement: 'Read statement',
        incident: 'Read report',
      } satisfies Record<FindingKind, string>,
    },

    /** Module 3: published security estimates. */
    threat: {
      eyebrow: 'The threat',
      /** The title up to the claimed figure; its `*` and `titleEnd` follow. */
      titleStart: (from: number, to: number) => `Security estimates dropped from ${from} to ${to}`,
      /** `span` from `span()`. */
      titleEnd: (span: string) => ` bits in ${span}`,
      span: (days: number) =>
        days < 14 ? plural(Math.max(days, 1), 'day', 'days') : plural(Math.round(days / 7), 'week', 'weeks'),
      titleNeutral: 'Published security estimates for BN254',
      sub: 'Modern cryptography targets 128 bits. Below 80 bits is generally considered within reach of well-funded attackers. Each bit lost halves the work required to forge a proof.',
      ariaLabel: (weeks: number) => `Published security estimates for BN254 in bits, last ${weeks} weeks`,
      axis: 'Bits of security',
      /** A claim that is not peer reviewed, with the footnote mark; `n` same-day claims of one value share a label. */
      claim: (bits: number, n: number) => (n > 1 ? `${bits}* ×${n}` : `${bits}*`),
      /** The label on the reviewed line. */
      line: (bits: number) => `${bits} reviewed`,
      threshold: '80-bit threshold',
      zone: 'Sub-80-bit zone',
      /** Above the plot when the axis stops below 128. */
      standard: '128-bit standard is above this range',
      legendReviewed: 'Peer-reviewed estimate',
      legendClaims: 'Unreviewed claims (*)',
      /** Tooltip of a point: who said it (the entry's title), when, and its review status. */
      point: (title: string, date: string, review: string) => `${date} · ${review}: ${title}`,
      footnote:
        '* Not peer reviewed: a preprint, a figure stated without a public derivation, or a disputed claim. A bit count is not a price or a date; it leaves out memory and hardware.',
      table: (n: number) => `View all ${plural(n, 'estimate', 'estimates')} (table)`,
      col: { date: 'Date', estimate: 'Estimate', review: 'Review status', source: 'Source' },
      researchLink: 'See the full research log →',
    },

    /** Module 4: where the value sits, and what relies on BN254 without holding value. */
    impact: {
      eyebrow: 'Impact & blast radius',
      /** `direct` and `guarded` are formatted USD. */
      title: (direct: string, guarded: string) => `${direct} has no safeguard; ${guarded} relies on fallback controls`,
      titleNeutral: 'Where the value sits',
      groupBy: 'Group by',
      byRisk: 'Risk level',
      byUse: 'Use case',
      ariaLabel: 'Value relying on BN254: one tile per verifier, area in proportion to its value',
      /** After a risk name in the key: its value and share of the total. */
      legendValue: (usd: string, pct: string) => `${usd} · ${pct}`,
      empty: 'No values to draw yet.',
      nonTvl: {
        title: 'Beyond locked funds: critical systems using BN254',
        note: 'These systems do not hold counted TVL, but a broken curve could allow forged identities, fake solvency proofs, or compromised bridges.',
      },
      /** Summary of the folded verifier table. */
      raw: (tracked: number, untracked: number, noData: number, nonTvl: number) =>
        `View raw breakdown by verifier (${[
          `${tracked} tracked`,
          untracked > 0 && `${untracked} untracked`,
          noData > 0 && `${noData} with no data`,
          nonTvl > 0 && `${nonTvl} non-TVL`,
        ]
          .filter(Boolean)
          .join(', ')})`,
      col: { verifier: 'Project / verifier', risk: 'Risk', use: 'Use', usd: 'Value', stage: 'Migration' },
      notTracked: 'Not tracked',
      noData: 'No data',
      allLink: (n: number) => `Browse all ${verifiers(n)} on the projects page →`,
      /** The entry card to the shared stack page; `name` is the block's display name, `usd` formatted. */
      stack: {
        title: 'Systemic concentration',
        text: (projects: number, blocks: number, name: string, usd: string | null, k: number) =>
          `${plural(projects, 'project shares', 'projects share')} ${plural(blocks, 'building block', 'building blocks')}. The largest, ${name}, ${usd ? `carries ${usd} across` : 'is relied on by'} ${plural(k, 'project', 'projects')}.`,
        setup: (name: string) => `the ${name} trusted setup`,
        link: 'Shared stack →',
      },
    },

    /** Module 5: how far migration has come. */
    migration: {
      eyebrow: 'Migration status',
      title: (done: number, all: number) => `${done} of ${verifiers(all)} ${done === 1 ? 'has' : 'have'} finished migrating`,
      rule: 'A migration only completes when the BN254 verification path is switched off.',
      /** `pct` is a share of the tracked value, or null without readings. */
      immutable: (n: number, pct: string | null) =>
        `${plural(n, 'immutable contract', 'immutable contracts')}${pct ? ` (${pct} of tracked value)` : ''} cannot be upgraded — ${n === 1 ? 'its' : 'their'} exposure only falls as users withdraw.`,
      show: 'Show',
      byValue: 'By value',
      byCount: 'By count',
      ariaLabel: (mode: string) => `Migration stages of the verifiers in the total, ${mode.toLowerCase()}`,
      noResponse: 'No public response',
      /** Under the bar: what its shares are of. */
      base: (n: number) => `Shares of the ${verifiers(n)} counted in the total. By value uses the latest update.`,
      stagesLink: 'What each stage means',
      cannotUpgrade: (n: number, pct: string | null) =>
        `Cannot be upgraded (${plural(n, 'contract', 'contracts')}${pct ? ` · ${pct} of value` : ''})`,
      silent: (pct: string | null) => `No public response yet${pct ? ` (${pct} of value)` : ''}`,
      teamAsk: 'Are you from this team?',
      submit: 'Submit an update',
    },

    /** Module 6: the total over time, folded. */
    history: {
      summary: (first: string, firstDate: string, last: string) =>
        `Historical value trend (${first} on ${firstDate} → ${last} now, incl. price moves)`,
      summaryPlain: 'Historical value trend',
      caveat: 'USD includes token price moves, so a falling total does not by itself show withdrawals.',
      ariaLabel: 'The total over time',
      single: (date: string, usd: string) => `Only one day of data so far (${date}): ${usd}.`,
      csv: 'Download CSV',
    },

    /** In the verifier table (VerifierRow): a row's part of the total. */
    shareOf: (pct: string) => `${pct} of the total`,
    /** A security estimate in bits (StepChart.astro on the research page). */
    estimateValue: (bits: number) => `~${bits} bits`,
    /** Notes inside the ⓘ of the total, after terms.dependenceTip. */
    includesStale: (n: number) =>
      `Includes ${plural(n, 'last known value', 'last known values')}: the latest update failed for ${n === 1 ? 'that verifier' : 'those verifiers'}.`,
    /** `untracked` of the `n` have no figure because we do not track one; the rest have no data yet. */
    excludesMissing: (n: number, untracked: number) =>
      untracked === n
        ? `Excludes ${verifiers(n)} whose value is not tracked.`
        : untracked === 0
          ? `Excludes ${verifiers(n)} with no data.`
          : `Excludes ${verifiers(n)} without a figure: ${untracked} not tracked, ${n - untracked} with no data.`,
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
      'Every tracked project that verifies proofs or signatures on BN254: the value exposed, its risk and upgradeability, how far its migration has got, and the stack it shares with other projects.',
    title: 'Projects',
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
    title: 'Use × risk',
    lead: 'The total split two ways: rows by what BN254 is used for, columns by risk level.',
    caption: (date: string) =>
      `Value and number of verifiers in each combination on ${date}. Non-TVL dependencies hold nothing in the total, so they are listed by number only.`,
    captionNoDate: 'Number of verifiers in each combination. Values appear after the first update.',
    corner: 'Used for',
    total: 'Total',
    deps: verifiers,
    uncounted: (n: number) => `${verifiers(n)} non-TVL`,
    notCounted: 'Non-TVL dependency',
  },

  migration: {
    title: 'Migration progress',
    /** The conclusion under the title of the collapsed migration part. */
    summaryTitle: (done: number, pct: string) =>
      done === 0 ? 'No verifier has finished migrating' : `${pct} of the value has migrated`,
    intro: 'Where each verifier holding value stands.',
    rule: 'A migration completes only when the BN254 path is switched off; until then its value stays in the total.',
    stepOf: (step: number, of: number) => `Step ${step} of ${of}`,
    deps: verifiers,
    ofValue: (pct: string) => `${pct} of value`,
    /** Every verifier at this stage lacks a figure. */
    valueMissing: (untracked: boolean) => (untracked ? 'value not tracked' : 'no data'),
    immutableNote: (n: number, pct: string | null) =>
      `${plural(n, 'immutable verifier', 'immutable verifiers')}${pct ? ` (${pct} of value)` : ''} cannot be upgraded; that exposure only falls as users withdraw.`,
    /** Counted verifiers whose stage is `unknown`: on no step of the ladder. */
    unknownNote: (n: number, pct: string | null) =>
      `${plural(n, 'verifier holding value has', 'verifiers holding value have')} no known stage${pct ? ` (${pct} of value)` : ''}: the sources checked do not establish it. They are on no step above and stay in the total.`,
    stagesLink: 'Stage definitions',
  },

  /**
   * The projects page (/projects/): one table of projects (verifiers as
   * sub-rows) with tabs, search and filters, then the collapsed analysis
   * (trend, use × risk, migration).
   */
  projects: {
    /** Lead under the H1, split around the ⓘ that explains "verifier". */
    leadCount: (projects: number, n: number) =>
      `${plural(projects, 'project runs', 'projects run')} ${plural(n, 'BN254 verifier', 'BN254 verifiers')}`,
    leadRest: 'Open one for the reasoning and evidence behind its row.',
    controlsLabel: 'Filter and sort projects',
    /** Tabs above the table. `tracked`: projects with a USD figure; `guarded` shows only when a link selects it. */
    tabsLabel: 'Show',
    tabs: {
      all: 'All',
      tracked: 'Value tracked',
      direct: 'Direct exposure',
      guarded: 'With safeguard',
      'non-tvl': 'Non-TVL',
    },
    search: 'Search',
    searchPlaceholder: 'Project or verifier name',
    /** Quick-filter chips beside the tabs. */
    quickLabel: 'Quick filters',
    immutableToggle: 'Immutable',
    immutableToggleTitle: 'Projects with a verifier holding value that cannot be upgraded',
    noResponseToggle: 'No response',
    noResponseToggleTitle: 'Projects whose least advanced verifier has had no public response yet',
    all: 'All',
    filterStage: 'Migration stage',
    filterCategory: 'Category',
    sort: 'Sort by',
    sortRisk: 'Risk, then value',
    sortValue: 'Value',
    sortName: 'Name',
    sortStage: 'Least migrated first',
    reset: 'Reset',
    /** Client-side template; {shown} and {total} are replaced. */
    showing: 'Showing {shown} of {total} projects',
    noMatch: 'No projects match these filters.',
    caption:
      'Every tracked project that relies on BN254, by risk and then by value. A project with several verifiers lists them under its row.',
    col: {
      project: 'Project',
      exposure: 'Exposure',
      risk: 'Risk & upgradeability',
      stage: 'Migration stage',
      stack: 'Shared stack',
    },
    /** The disclosure in a project row with several verifiers; the name is for screen readers. */
    verifierToggle: (n: number) => plural(n, 'verifier', 'verifiers'),
    verifierToggleLabel: (n: number, name: string) => `${plural(n, 'verifier', 'verifiers')} of ${name}`,
    /** Screen-reader prefix of an exposure cell without a figure: what BN254 secures there. */
    atStake: 'At stake',
    /** ⓘ in the exposure cell. */
    untrackedTip: 'No USD figure is tracked for this project, so it adds nothing to the total.',
    missingTip: 'Tracked, but no figure has been collected yet, so it adds nothing to the total.',
    migratedTip: 'Every verifier holding value has completed its migration, so nothing is left in the total.',
    /** Under the stage of a project with immutable verifiers holding value. */
    cannotUpgrade: (n: number, of: number) => (n === of ? 'Cannot upgrade' : `${n} of ${of} cannot upgrade`),
    /** Shared stack cell: chip tooltip, the "+N" chip and its tooltip, and the empty cell. */
    stackShared: (kind: string, name: string, others: number) =>
      `${kind}: ${name}, shared with ${plural(others, 'other project', 'other projects')}`,
    stackMore: (n: number) => `+${n}`,
    stackMoreLabel: (names: string) => `Also shared: ${names}`,
    stackNone: 'Not shared',
    /** Footnote under the table: how a project row is rolled up from its verifiers. */
    rollup:
      'A project’s risk is the worst among its verifiers holding value; its value is their sum; its stage is that of its least advanced verifier, so a project has migrated only when every verifier has.',
    /** Footnote: where unknown stages go when sorting. */
    stageUnknownNote: '“Not known” stages sort last under “Least migrated first”.',

    /** The collapsed analysis area under the table (trend, use × risk, migration). */
    analysis: {
      title: 'Analysis',
      lead: 'The total over time, the total split by use and risk, and how far migrations have got. Open a part to see it.',
    },

    trend: {
      title: 'The total over time',
      /** Titled with its conclusion once there are two days to compare. */
      titleChange: (first: string, firstDate: string, last: string) => `${first} on ${firstDate}, ${last} now`,
      caption: (from: string, to: string) => `The total each day from ${from} to ${to}, split by exposure.`,
      single: (date: string, usd: string) =>
        `Only one day of data so far (${date}): ${usd}. The chart fills in with each update.`,
      /** The caveat every USD series carries. */
      priceCaveat:
        'Values are in USD, so they move with token prices as well as with deposits and withdrawals: a rising line is not necessarily more exposure.',
    },

    /** The light call-to-action in the migration area and on project pages. */
    submit: {
      question: 'Are you from this team?',
      questionAny: 'Are you from a tracked team?',
      action: 'Submit a migration update',
    },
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
    /** Header of a non-TVL project, in place of the value: what it uses BN254 for. */
    usesFor: 'Relies on BN254 for',
    verifiers,

    // What would be lost?
    lossKind: 'Kind',
    lossOwner: 'Whose',
    notCounted: (lossKind: string) =>
      `Non-TVL dependency: what a break would lose is not money (${lossKind}), so it is not in the total.`,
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

    // What is it shared with?
    sharedLead:
      'Each layer of this column rests on BN254. A trusted setup or shared component is the same for every verifier built on it, so a break there reaches all of them at once.',
    downstream: 'Relied on by',

    history: 'History',
    historyCaption: (from: string, to: string, first: string, last: string) =>
      `Value each day from ${from} to ${to}: ${first} at the start, ${last} at the end.`,
    historySingle: (date: string, usd: string) => `One value so far: ${usd} on ${date}.`,
    historyGaps: 'Days without data are skipped.',

    /**
     * The summary box under the title (components/project/Verdict.astro):
     * what is at stake, the risk level with upgradeability, migration
     * progress, and one conclusion built from the templates in `verdict`.
     */
    summaryLabel: 'Summary',
    /** Kicker of the stake when there is no USD figure: the loss kinds, never a lone dash. */
    atStake: 'At stake',
    riskLevel: 'Risk level',
    /** Upgradeability of the verifiers, when they differ: "1 immutable, 1 upgradeable". */
    upgradeMixed: (parts: { n: number; value: Upgradeability }[]) =>
      parts.map((p) => `${p.n} ${upgradeWords[p.value]}`).join(', '),
    /** Migration kicker when the verifiers are at different stages. */
    migrationLeast: 'Migration, least advanced verifier',
    lastUpdate: 'Status updated',
    verdict: {
      /** Worst impact among the verifiers considered (those in the total, else all of them). */
      direct: (stake: string) => `Only BN254 guards ${stake} here`,
      guarded: (safeguards: string | null) =>
        safeguards
          ? `A safeguard (${safeguards}) can act before a loss, but it is not a BN254 fix`
          : 'A safeguard can act before a loss, but it is not a BN254 fix',
      unaffected: 'Only BN254’s scalar field is used here, so a break leaves nothing to forge',
      migrated: 'Every verifier that held value has switched off its BN254 path',
      /** What is at stake when no USD figure names it (Verifier.loss.kind). */
      stake: {
        'custody-funds': 'the funds in its custody',
        'account-control': 'control of its users’ accounts',
        'downstream-funds': 'the funds of applications that rely on it',
        'data-availability': 'its data-availability guarantee',
        'price-feed': 'the prices it publishes',
        randomness: 'the randomness it produces',
        identity: 'the uniqueness of the people it verifies',
        vote: 'the outcome of its votes',
        attestation: 'the claims it attests to',
      } satisfies Record<LossKind, string>,
      /** Joined to the claim with "and": every verifier considered is immutable. */
      immutable: (money: boolean) =>
        money
          ? 'the contracts cannot be upgraded; exposure only falls as users withdraw'
          : 'the contracts cannot be upgraded',
      someImmutable: (n: number, of: number, money: boolean) =>
        `${n} of its ${of} verifiers cannot be upgraded${money ? ', so exposure there only falls as users withdraw' : ''}`,
      /** Second sentence when nothing is immutable: the least advanced known stage. */
      stage: {
        'no-response': 'The team has not responded publicly.',
        acknowledged: 'The team has acknowledged the issue but published no migration plan.',
        'plan-announced': 'A migration plan is announced, but nothing has shipped yet.',
        testnet: 'A replacement is on testnet, not yet on mainnet.',
        audited: 'A replacement has been audited but is not live yet.',
        'mainnet-live': 'A replacement is live, but the BN254 path is still accepted.',
        completed: 'The migration is complete: the BN254 path is switched off.',
        unknown: 'The sources checked do not establish a migration stage.',
      } satisfies Record<MigrationStage, string>,
      and: (claim: string, clause: string) => `${claim} and ${clause}.`,
      then: (claim: string, sentence: string) => `${claim}. ${sentence}`,
      alone: (claim: string) => `${claim}.`,
    },

    /** The sections of each verifier, in page order. */
    sections: {
      why: 'Risk level and safeguards',
      migration: 'Migration and upgradeability',
      tech: 'Technical details and contracts',
      value: 'Value history',
      evidence: 'Evidence and sources',
    },
    /** Inside "Risk level and safeguards": the highlighted box of non-defences. */
    nonDefencesLead: 'These can look like protection against a break of BN254, but none of them stops a forged proof or signature.',
    usage: 'Used for',
    trustedSetup: 'Trusted setup',
    migrationNote: 'Status details',
    latestValue: 'Latest value',
    /** Title of the chart inside the value section. */
    historyDaily: 'Value per day',
    /** Several verifiers: what they have in common is stated once, then one tab per verifier. */
    common: (n: number) => (n === 2 ? 'Common to both verifiers' : `Common to all ${n} verifiers`),
    commonLead: (names: string[]) =>
      `Everything in this section holds for ${andList(names)} alike. Each tab below shows only what differs.`,
    tabsLabel: 'Verifiers',
  },

  /** Trusted setups and the tree of what is built on what: the #setups section of the shared stack page (RelianceTree.astro). */
  setups: {
    title: 'Trusted setups',
    intro:
      'A trusted setup produces the public parameters a proof system needs. Verifiers on the same setup share the one secret value behind those parameters: whoever can compute it, by solving a discrete logarithm on BN254, can forge proofs for all of them at once.',
    /** The one sentence under the heading; `introMore` folds under it. */
    introShort:
      'Verifiers on the same trusted setup share one secret value: whoever can compute it can forge proofs for all of them at once.',
    introMoreLabel: 'How a setup differs from the curve',
    introMore: [
      'A trusted setup produces the public parameters a proof system needs. The secret behind them is meant to be destroyed after the ceremony; on BN254 it can also be computed by solving a discrete logarithm, which a break of the curve would make possible.',
      'Sharing a setup and sharing the curve are separate risks. A leaked setup lets someone forge proofs only for the verifiers built on that setup; a broken curve reaches every verifier on BN254, whatever its setup.',
    ],
    sharedTitle: 'Shared by several projects',
    ownTitle: 'Used by one project',
    /** A trusted setup's own page (/components/setups/<id>/). */
    page: {
      metaDescription: (name: string) =>
        `${name}: a trusted setup BN254 verifiers rely on, the projects built on it and the value resting on them.`,
      crumb: 'Trusted setups',
      sharedBy: (n: number) => `Relied on by ${plural(n, 'project', 'projects')}`,
      value: 'Value resting on it',
      valueNote:
        'A trusted setup holds no value of its own: this is the value of the counted verifiers that rely on it, each counted once and already in the total.',
      components: 'Shared components built on it',
      users: 'Projects relying on it',
      usersLead: (projects: number, n: number) =>
        `${plural(projects, 'project relies', 'projects rely')} on it through ${verifiers(n)}: their own verifier names it, or it is under a shared component or verifier they build on. Each is shown with the level and value of those verifiers only.`,
      inTree: 'See it in the tree of what is built on what',
      direct: 'names it directly',
    },
    /** The tree beneath the setup groups. */
    treeTitle: 'What is built on what',
    treeIntro:
      'Every verifier, under the trusted setup and the shared components it is built on. A verifier or component that relies on more than one thing is drawn in full once and referred to elsewhere.',
    caption: (usd: string, n: number) =>
      `All ${verifiers(n)}, including non-TVL dependencies, under the trusted setups and shared components they are built on. The root shows ${usd}, the same as the total: each verifier is counted once.`,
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

  /** The shared stack page (/components/): shared components, trusted setups, proof systems, where verification runs. */
  components: {
    pageTitle: 'Shared stack · bn254.live',
    metaDescription:
      'The BN254 building blocks many projects share: the alt_bn128 precompiles, proof systems such as Groth16 and PLONK, zkVMs and prover stacks, signing keys and trusted setups, with the projects built on each.',
    title: 'Shared stack',
    intro:
      'Projects on BN254 rarely build their cryptography alone. Most share a few building blocks: the alt_bn128 precompiles that Ethereum added in 2017 (EIP-196 and EIP-197), a handful of proof systems such as Groth16 and PLONK, zkVMs and prover stacks, operators’ signing keys, and trusted setups reused across teams.',
    intro2:
      'A weakness in one block reaches every project built on it, and a replacement often has to land in the block before the projects on it can move. That is one reason migrating away from BN254 is slow. Each group below lists the projects that share a block, with their risk level and the value resting on them.',
    /** The jump links under the introduction. */
    jump: 'Groups on this page',
    nav: {
      components: 'Shared components',
      setups: 'Trusted setups',
      proofSystems: 'Proof systems',
      where: 'Where it runs',
    },
    sections: {
      components: {
        title: 'Shared components',
        lead: 'zkVMs, prover stacks and sets of operators’ signing keys that several projects build on. A component holds no value of its own: its figure is the value of the projects relying on it, each verifier counted once and already in the total.',
      },
      proofSystems: {
        title: 'Proof systems and signature schemes',
        lead: 'The scheme each verifier checks on BN254. A project whose verifiers use more than one scheme is listed under each, with the level and value of those verifiers only.',
      },
      where: {
        title: 'Where verification runs',
        lead: 'Where each verifier checks BN254: a smart contract, a chain’s own validation, or software off chain. Moving a contract means deploying a new verifier; moving a chain’s own check means upgrading the chain.',
      },
    },
    /** Group headings, plural. */
    kinds: {
      'proof-system': 'Proof systems',
      'signing-keys': 'Signing keys',
    } satisfies Record<ComponentKind, string>,
    /** Where verification runs (Verifier.location), as a group on the shared stack page. */
    locations: {
      'evm-contract': {
        name: 'EVM smart contracts',
        note: 'Contracts on Ethereum and other EVM chains, which check BN254 through the alt_bn128 precompiles (EIP-196 for addition and multiplication, EIP-197 for the pairing check).',
      },
      'solana-program': { name: 'Solana programs', note: 'Programs on Solana that check BN254 proofs.' },
      'chain-native': {
        name: 'Inside a chain’s own validation',
        note: 'The chain’s validators check BN254 as part of its own rules, with no contract to replace: moving away needs an upgrade of the chain.',
      },
      'bitcoin-script': { name: 'Bitcoin script', note: 'Checked in Bitcoin script.' },
      'offchain-software': {
        name: 'Off-chain software',
        note: 'Checked by software outside any chain, such as a client or a verification tool.',
      },
    } satisfies Record<Location, { name: string; note: string }>,
    /** Before the chains a group's contracts are on. */
    chains: 'Contracts on',
    cols: { component: 'Component', projects: 'Projects using it', value: 'Combined value' },
    projects: (n: number) => plural(n, 'project', 'projects'),
    verifiers,
    /** Label of a group's value. */
    value: 'Value resting on them',
    /** Why a group or a project in it has no figure. */
    noFigure: {
      uncounted: 'Nothing in the total',
      untracked: 'Not tracked',
      missing: 'No data',
    },
    /** The fold under a group's first projects. */
    more: (n: number) => `Show ${plural(n, 'more project', 'more projects')}`,
    details: 'Details',
    unused: 'No project in the registry uses it yet.',
    empty: 'None recorded yet.',
    /** The compact group under each section's full cards (blockTier in lib/stack-view.ts). */
    minorTitle: 'Smaller blocks',
    minorNote: 'Used by one project, or shared by two with nothing in the total.',
    /** A block's kind, above its title. */
    kicker: {
      setup: 'Trusted setup',
      proofSystem: 'Scheme',
      location: 'Where it runs',
    },
    /** The two status slots on every block (lib/stack-view.ts). */
    slots: {
      leverage: 'Upgrade leverage',
      upstream: 'Upstream status',
      leverageValues: {
        shared: 'Shared upgrade path',
        independent: 'No shared upgrade path',
        'not-recorded': 'Not recorded',
        'not-applicable': 'Not applicable',
      } satisfies Record<UpgradeLeverage, string>,
      leverageDefs: {
        shared: 'Its users verify through a contract of this block, so an upgrade here reaches all of them at once.',
        independent: 'Each project instantiates it in its own verifier, so each has to migrate on its own.',
        'not-recorded': 'Whether an upgrade here carries the projects on it is not recorded.',
        'not-applicable': 'A place where verification runs, not something that is upgraded.',
      } satisfies Record<UpgradeLeverage, string>,
      notApplicable: 'Not applicable',
      upstreamDef: 'The block’s own migration off BN254, and when it was last checked.',
      upstreamNone: 'It has no migration of its own: each project on it migrates its own verifiers.',
      /** The key under the page's introduction. */
      key: 'Every block shows two status lines: its upgrade leverage (does an upgrade here carry the projects on it?) and its upstream status (its own migration off BN254).',
    },
    /** The share bars under the introduction. */
    share: {
      title: 'How the total spreads over the blocks',
      lead: 'Each bar splits the same total, or the same verifiers, one grouping at a time. A verifier relying on more than one block of a grouping is counted once, under “Several”.',
      show: 'Show',
      value: 'Value',
      verifiers: 'Verifiers',
      several: 'Several',
      none: {
        components: 'No shared component',
        setups: 'No trusted setup recorded',
        proofSystems: 'No scheme recorded',
        where: 'Not recorded',
      },
      ariaLabel: (grouping: string, measure: string) => `${grouping}, share of ${measure.toLowerCase()}`,
      verifierCount: (n: number) => verifiers(n),
      /** The smaller blocks summed in the line under a bar. */
      others: (n: number) => `${n} more`,
    },
  },

  /** A shared component's page (registry/components). */
  component: {
    breadcrumb: 'Shared stack',
    metaDescription: (name: string) =>
      `${name}: a building block several BN254 projects share, the projects built on it and the value resting on them.`,
    website: 'Website',
    value: 'Value resting on its users',
    valueNote:
      'A shared component holds no value of its own: this is the value of the counted verifiers built on it, each counted once and already in the total.',
    what: 'How it uses BN254',
    users: 'Projects built on it',
    usersLead: (projects: number, n: number) =>
      `${plural(projects, 'project relies', 'projects rely')} on it through ${verifiers(n)}, directly or through something built on it. Each is shown with the level and value of those verifiers only.`,
    usersNone: 'No project in the registry uses it yet, so there is no value to show.',
    through: (names: string) => `through ${names}`,
    builtOn: 'Built on',
    usedBy: 'Shared components built on it',
    trustedSetup: 'Trusted setup',
    proofSystem: 'Proof scheme',
    upgradeability: 'Upgradeability',
    migration: 'Migration',
    migrationNote:
      'Projects built on it can leave BN254 on this route only once a replacement exists here; whether it then reaches them by itself is the upgrade leverage.',
    /** The two status slots under the header. */
    status: 'Status',
    upgradePathNote: 'Who it reaches',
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
      uncounted: 'Non-TVL dependency',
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
      'Every paper, standards draft, computation record and statement on the security of BN254 tracked by this site, newest first, with the estimate each one claims, its method and its review status.',
    title: 'Research',
    intro:
      'Every paper, standards draft, computation record and public statement on BN254’s security that this site tracks, newest first. Each entry gives the estimate it claims, the method behind it where the source names one, and how much review it has had, so every figure shown elsewhere on the site can be traced to its source.',
    figEstimate: 'Claimed security of BN254 over time',
    /** Fig. 1 by default: the overview's chart of the last weeks (charts/ThreatChart.astro). */
    figRecent: (weeks: number) => `Security estimates over the last ${weeks} weeks`,
    recentCaption: (from: string, to: string) =>
      `Published estimates of BN254’s security in bits from ${from} to ${to}, the same chart as on the overview. The solid line is the latest reviewed estimate; each point marked * is a claim that is not peer reviewed, and the dashed line joins them in date order. Points link to their entries below.`,
    /** The folded full-history chart under Fig. 1. */
    fullHistory: (n: number, first: string) => `Full history: all ${plural(n, 'estimate', 'estimates')} since ${first}`,
    estimateCaption: (n: number, first: string, last: string) =>
      `${plural(n, 'published claim', 'published claims')} of BN254’s classical security level in bits, from ${first} to ${last}. Each point is numbered after the entry that makes the claim and styled by how much review it has had.`,
    estimateLine:
      'The solid line is the latest reviewed estimate at each date (peer-reviewed or adopted by a standards body); it holds until the next reviewed estimate.',
    estimateNoReviewed: 'No claim in the timeline has been reviewed yet, so no reviewed line is drawn.',
    estimateEmpty: 'No entry in the timeline states a security level yet.',
    bitsAxis: 'Claimed bits of security',
    claimShort: (bits: number, review: string, date: string) => `~${bits} bits (${review}, ${date})`,
    reviewedLine: 'Latest reviewed estimate',
    legend: 'Key',
    rangeRecent: (days: number) => `${days}D`,
    timeline: 'Timeline',
    timelineLead:
      'Newest first. Peer-reviewed entries have a solid rule; preprints, figures stated without a public derivation and disputed claims have a broken one, and their estimates carry *. Where an entry disputes, reviews, supports or responds to another, both entries link to each other at the foot of the card.',
    current: 'Current banner',
    sources: 'Sources',
    empty: 'No research entries yet.',
    /**
     * The type filter above the timeline (needs JavaScript; without it every
     * entry shows and the chips stay hidden). `?show=<filter>` in the URL.
     */
    filter: {
      label: 'Show',
      names: {
        all: 'All',
        estimates: 'Bit estimates',
        advisories: 'Advisories',
        reviewed: 'Peer-reviewed',
        disputed: 'Disputed',
      } satisfies Record<FindingFilter, string>,
      /** What each filter keeps, as the chip's tooltip. */
      defs: {
        all: 'Every entry.',
        estimates: 'Entries that state a security level in bits.',
        advisories: 'Advisories: an organisation tells users what to do.',
        reviewed: 'Peer-reviewed papers and estimates adopted by a standards body.',
        disputed: 'Entries marked disputed, or disputed by another entry.',
      } satisfies Record<FindingFilter, string>,
      count: (n: number) => plural(n, 'entry', 'entries'),
      none: 'No entries match this filter.',
      showAll: 'Show all entries',
    },
    /**
     * The links at the foot of a timeline entry (Finding.related): `out` on
     * the entry that declares the relation, `in` on the other one.
     */
    related: {
      label: 'Related entries',
      out: {
        disputes: 'Disputes',
        reviews: 'Reviews',
        supports: 'Supports',
        'responds-to': 'Responds to',
      } satisfies Record<FindingRelation, string>,
      in: {
        disputes: 'Disputed by',
        reviews: 'Reviewed by',
        supports: 'Supported by',
        'responds-to': 'Responded to by',
      } satisfies Record<FindingRelation, string>,
    },
    /** The facts of one timeline entry. */
    fields: {
      estimate: 'Estimate',
      attack: 'Method',
      review: 'Review',
      kind: 'Kind',
    },
    /** The entry's number, as on the chart. */
    entryNumber: (n: number) => `Entry ${n}, numbered as on the chart`,
    /**
     * The three cards at the top of the page (research/Signals.astro): the
     * latest peer-reviewed estimate, the lowest claim since it (never shown
     * as the established figure) and the latest official advisory.
     */
    estimates: {
      label: 'At a glance',
      reviewed: 'Peer-reviewed estimate',
      reviewedSub: 'Latest, peer reviewed or adopted by a standards body',
      reviewedNone: 'No peer-reviewed estimate is recorded.',
      claimed: 'Lowest unreviewed claim',
      /** `since` is the reviewed estimate's date, already formatted. */
      claimedSub: (since: string | null) => (since ? `Lowest claim since ${since}; not the established figure` : 'Not the established figure'),
      claimedNone: 'No unreviewed claim is recorded since the reviewed estimate.',
      advisory: 'Official advisory',
      advisorySub: 'Latest guidance from an organisation to its users',
      advisoryNone: 'No official advisory is recorded.',
      /** The card's link to its timeline entry. */
      entry: 'Timeline entry',
      value: (bits: number) => `~${bits} bits`,
      /** An estimate the source states as strictly below the figure (Finding.securityBitsUpperBound). */
      below: (bits: number) => `<${bits} bits`,
      note: 'Claims by the people named, not measurements by this site. * marks a figure that is not peer reviewed: it has no public, checked derivation.',
      inPractice: 'In practice, per the source:',
      bits: {
        title: 'What the bits mean',
        scale: `${bitsGloss} Each bit fewer halves the work.`,
        /** `factor` is 2^(reviewed − claimed), already formatted. */
        gap: (reviewed: number, claimed: number, factor: string) =>
          `${claimed} bits is about ${factor} times less work than ${reviewed} bits.`,
        caveat:
          'A bit count is not a price or a date. It leaves out memory, hardware and running time, and sources count operations differently, so two figures are not always comparable.',
        moreLink: 'How to read these figures',
      },
    },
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
      name: 'Direct exposure',
      short: 'A forged proof or signature is enough: nothing independent of BN254 stands in the way.',
      long: 'A proof or signature verified on BN254 is enough to move funds or state. If BN254 is broken, nothing independent of the curve stands in the way.',
    },
    guarded: {
      name: 'With safeguard',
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
      'What the figures on bn254.live measure and what they do not, how risk levels and migration stages are decided, where the data comes from, how security estimates are reported, and how to correct an entry.',
    lead: 'How the figures on this site are produced, what they mean and what they do not, and how to correct them. The definitions here are the ones every page uses.',
    toc: 'On this page',
    /** The impact-level stacks (stack/Explainer.astro). */
    explainer: {
      exampleOf: (name: string) => `Example: ${name}`,
      none: 'No verifiers recorded yet.',
    },
    sections: {
      /* 1 ------------------------------------------------------------ */
      dependence: {
        title: 'Dependence, not expected loss',
        introHtml:
          'The headline figure, the <strong>value resting on BN254</strong>, measures <strong>dependence</strong>: the US dollar value whose protection rests, at least partly, on proofs or signatures checked on the curve. It is not an estimate of what will be lost, by whom, or when.',
      },
      measure: {
        title: 'What is measured',
        parasHtml: [
          'For each verifier we record what a break would lose, as a sentence and as one of the kinds below, and, where a public source reports it, the US dollar value whose protection rests on it: usually the value locked in the contracts it guards.',
          '<strong>The total</strong> adds up the US dollar figures of every verifier with Direct exposure or With safeguard whose migration has not completed. Other kinds of loss are listed but never summed, even where a figure exists.',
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
          'It is not all reachable by one attacker at once: With safeguard also needs a safeguard to be defeated or bypassed.',
          'It is not de-duplicated across projects. Where two verifiers cover the same assets, for example a rollup and a bridge into it, the same value can be counted twice.',
          'It does not rate projects. A project with no recorded response may simply not have published one yet.',
          'It is not investment advice.',
        ],
      },

      /* 2 ------------------------------------------------------------ */
      levels: {
        title: 'Risk levels',
        introHtml:
          'Every project and every verifier carries one of three risk levels, and some also carry the <strong>Immutable</strong> mark. A level answers two questions: if BN254 is broken and an attacker can forge what a verifier accepts, does anything independent of the curve still stand between the forgery and the loss? And is what would be lost money?',
        cols: { label: 'Label', when: 'When it applies', total: 'In the total' },
        when: {
          direct:
            'A forged proof or signature is enough: nothing independent of BN254 acts before the loss. What would be lost is money: funds in custody, control of user accounts, or downstream funds.',
          guarded:
            'What would be lost is money, but at least one safeguard passes both tests below: it does not depend on BN254, and it takes effect before anything is lost. This is not the same as safe: the proof still carries the weight.',
          'non-tvl':
            'What a break would lose is not money (uniqueness of people, randomness, attestations, votes, data availability, price feeds), or the curve is used only for hashing or an embedded curve, so there is nothing to forge. Listed, never summed, whatever its safeguards.',
          immutable:
            'Shown beside a level, never instead of one: the contract cannot be upgraded, so its exposure falls only as users withdraw. On a project, it means at least one verifier in the total is immutable.',
        },
        inTotal: { direct: 'Yes', guarded: 'Yes', 'non-tvl': 'No', immutable: 'As its level' },
        projectRuleHtml:
          'A <strong>project</strong> takes the worst level among its verifiers that count toward the total: Direct exposure over With safeguard. A project with none of those is a Non-TVL dependency.',
        examplesTitle: 'Each impact, drawn from a real verifier',
        examplesIntro:
          'A verifier’s impact is the first test alone: Direct exposure, With safeguard, or Not affected when only the curve’s scalar field is used. Below, the largest verifier of each impact is drawn as a stack of bricks on BN254, with its safeguards beside it.',
        criteriaTitle: 'What counts as a safeguard',
        criteria: 'A safeguard moves a verifier from Direct exposure to With safeguard only if both of these hold:',
        criteriaListHtml: [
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

      /* 3 ------------------------------------------------------------ */
      apps: {
        title: 'Projects and verifiers',
        countsHtml: (projects: number, n: number) =>
          `The site tracks <strong>${plural(projects, 'project', 'projects')}</strong> and <strong>${verifiers(n)}</strong>. A <strong>project</strong> (an app, in plain words) is something people know by name: a rollup, a privacy pool, an identity system. A <strong>verifier</strong> is one place that checks a BN254 proof or signature: a contract, a program, or a chain’s own validation.`,
        whyHtml:
          'One project can have several verifiers: a pool with a v1 and a v2 contract, a rollup that accepts proofs from two systems, an exit portal that relies on its rollup’s own verifier. The verifier is the unit of record: impact, loss, safeguards, migration and value are recorded per verifier and rolled up to the project. Headings, search and cards count projects; technical detail and migration counting use verifiers.',
        questionsTitle: 'Four questions per verifier',
        questionsIntro: 'Every verifier answers the same four questions:',
        /** What each of the four questions covers (headings from `questions`). */
        questionsHtml: {
          lost: 'What a break would put at risk, whose it is, and how much it is worth where a figure is tracked.',
          where:
            'The verifier itself: where it runs, what it checks with which proof scheme, who can submit to it, whether it can be upgraded, and its migration progress and status.',
          way: 'Anything besides the proof or signature that an attacker would also have to get past. <strong>The answer decides the verifier’s impact</strong> (see Risk levels).',
          shared:
            'The shared components and trusted setup it is built on. A break there reaches every verifier built on the same thing.',
        } satisfies Record<Question, string>,
        componentsHtml:
          '<strong>Shared components</strong> are what several projects build on: <strong>proof systems</strong>, such as a zkVM whose proofs are wrapped in a BN254 proof for checking on chain, and <strong>signing keys</strong>, a set of operators’ keys checked as one aggregate signature. A component has no level of its own and holds no value: what is at risk is counted under the verifiers that accept its proofs or signatures, so a component and its verifiers are never added twice. Its migration, though, carries every project built on it.',
        setupsHtml:
          'Trusted setups, which many verifiers share, are recorded once too. The <a href="/components/">shared stack page</a> groups projects by component, trusted setup, proof system and where verification runs; in its tree, a verifier built on more than one thing is counted once, so the root equals the total.',
        rulesTitle: 'Counting rules',
        rulesHtml: [
          'One row per verifier. US dollar figures come only from the collected data: a verifier without a reading has no figure (“—”), never $0.',
          'A verifier is <strong>counted</strong> when it is affected (Direct exposure or With safeguard) and what it would lose is money. Other verifiers are listed but never summed, even if a figure shows up for them.',
          'The <strong>total</strong> covers counted verifiers whose migration has not completed: a completed migration has switched the BN254 path off. Last known values are included and flagged.',
          'Migration shares are taken over all counted verifiers, completed ones included, so progress shows as a growing share.',
          'A shared component’s figure is the sum of the verifiers in the total that rely on it, each counted once; it adds nothing of its own.',
          'A project’s figure is the sum of its verifiers in the total that have a reading, so project figures add up to the total. Its level is the worst among its counted verifiers; it carries Immutable when any counted verifier is immutable; its stage is the least advanced known stage among its counted verifiers (all of them when none is counted): a project has migrated only when every verifier has.',
        ],
      },
      usage: {
        title: 'What BN254 is used for',
        introHtml:
          'Every verifier also records the job the curve does: a second view of the same value, not independent of the risk level. The rare entry that is not a verifier is listed as <strong>indirect use</strong>, always Not affected. The overview splits the total either way; the <a href="/projects/">projects page</a> crosses the two.',
        none: 'none recorded yet',
        overview:
          'On the overview, “Where the value sits” can group the total by use instead of by risk level; each tile keeps its risk colour either way. Verifiers outside the total are not drawn there as $0: they are listed below it as non-TVL dependencies, grouped by category.',
      },

      /* 4 ------------------------------------------------------------ */
      sources: {
        title: 'Where the numbers come from',
        itemsHtml: [
          '<strong>DefiLlama</strong>: total value locked for projects such as privacy pools and bridges.',
          '<strong>ETHBEAT</strong> (formerly L2BEAT): the canonically bridged value of rollups (see What is measured).',
          '<strong>Curated figures</strong>: the few values that no public API reports are entered by hand in the registry with their source, and marked “Curated figure”.',
          '<strong>Curated registry</strong>: every fact that is not a live number, from the answers to the four questions to evidence and research entries, kept in human-reviewed YAML files.',
          '<strong>Icons</strong>: project logos from DefiLlama’s icon service or the project’s own GitHub organisation, copied into this site and listed with their sources in <code>site/public/icons/SOURCES.md</code>. Projects without one get a lettered tile.',
        ],
        noRequests:
          'The site itself makes no third-party requests: no analytics, fonts or remote images. Numbers are fetched by the collectors at build time, not by your browser.',
      },
      cadence: {
        title: 'Update cadence and last known values',
        /** `hours` is SITE.refreshHours. */
        parasHtml: (hours: number) => [
          `The collectors run every ${hours} hours, and each update rebuilds the site; the header shows when the latest one ran. Registry facts change when a correction is merged, on the next rebuild.`,
          'If a source fails during an update, its previous value is kept and marked <strong>last known value</strong> until a later update succeeds; it stays in the total. A verifier without a figure shows “—” with <strong>not tracked</strong> (no source is configured) or <strong>no data</strong> (nothing collected yet), and is left out of the total.',
        ],
      },
      charts: {
        title: 'Charts and history',
        parasHtml: [
          'Time-series charts use one update per day: the last one that day (UTC). Days with no data at all are left out rather than drawn as zero; a single verifier’s chart skips days without data.',
          'The registry has no history of its own, so <strong>past days are drawn with today’s registry</strong>: today’s list of verifiers, with each one’s risk level and migration status. A verifier added recently counts on every past day its value was recorded, and a change in a verifier’s level redraws the past.',
          'Early days were backfilled from the sources’ own daily histories; curated figures and verifiers that are not tracked have none.',
          'Values are in US dollars on each day, so a change over time mixes token price moves with money flowing in or out, and the charts cannot separate the two. A change shown with a chart therefore carries the short label “(USD, incl. price moves)”, and runs from the date it names.',
          'Numbered markers flag <strong>events</strong>, research entries from the timeline; entries on the same day share one marker. Lettered grey markers are <strong>data notes</strong>: changes in the data that are not events, such as a source changing its methodology. Both are listed under each chart.',
          'Every chart has a caption and a table of its figures, and works without JavaScript. Red and amber always mean risk level.',
        ],
      },

      /* 5 ------------------------------------------------------------ */
      excluded: {
        title: 'Why some verifiers are not in the total',
        intro: 'A verifier is listed on its project’s page whether or not it is in the total. It is left out of the total for one of these reasons:',
        untrackedTitle: (n: number) => `Not tracked: ${verifiers(n)}`,
        untracked:
          'They would count toward the total, but no source is configured for their value: no public API reports the pool they guard, or the value is spread across user accounts or downstream applications. Totals that leave them out carry an ⓘ saying how many.',
        nonTvlTitle: (n: number) => `Non-TVL dependencies: ${verifiers(n)}`,
        nonTvl:
          'What a break would lose is not money: uniqueness of people, randomness, attestations and the like. They rely on BN254 just as much, but there is no dollar value to add.',
        missingTitle: (n: number) => `No data yet: ${verifiers(n)}`,
        missing: 'A source is configured, but no value has been collected yet.',
        completedTitle: (n: number) => `Migration completed: ${verifiers(n)}`,
        completed: 'The BN254 path is switched off, so the value no longer rests on the curve.',
        none: 'None at present.',
      },

      /* 6 ------------------------------------------------------------ */
      stages: {
        title: 'Migration stages',
        introHtml:
          'Seven ordered stages, recorded per verifier with the date of the last change and a public source for it. Only <strong>Completed</strong> removes a verifier from the total.',
        evidence: 'What moves a verifier here',
        /** The public evidence that sets each stage. */
        judged: {
          'no-response': 'The team’s public channels were checked and show no statement about BN254 for this verifier.',
          acknowledged: 'A public statement by the team that names the issue.',
          'plan-announced': 'A published plan that names a replacement, such as another curve or proof system.',
          testnet: 'The replacement deployed on a public testnet, with an address or a release.',
          audited: 'A published audit report covering the replacement.',
          'mainnet-live': 'The replacement deployed on mainnet and in use, while the old path is still accepted.',
          completed: 'The BN254 path disabled on chain, as shown by the contract or the upgrade that removed it.',
        } satisfies Record<Exclude<MigrationStage, 'unknown'>, string>,
        unknownHtml:
          '<strong>Not known</strong>: the sources checked do not establish the stage, for example when a shared component has announced a plan but it is not known whether this verifier follows. It is not a step on the ladder nor the same as <strong>No response</strong>, and the verifier stays in the total.',
        immutableHtml:
          '<strong>Immutable</strong> verifiers cannot be upgraded. Their stage records the team’s response, and the exposure falls only as users withdraw.',
      },

      /* 7 ------------------------------------------------------------ */
      research: {
        title: 'Security estimates',
        parasHtml: [
          `A security estimate says how much work an attack would take, in bits. <strong>${bitsGloss}</strong> Each bit fewer halves the work: 70 bits is about a thousand times less work than 80.`,
          'Two reference points help in reading them. <strong>128 bits</strong> is the usual target for new systems. <strong>80 bits</strong> is a long-standing floor: NIST has not accepted new keys at that strength since 2013 (SP 800-131A), and work of that order is generally considered within reach of a well-resourced attacker. A bit count is not a price or a date, though: it leaves out memory, hardware and running time, and sources count operations differently.',
          'Estimates are <strong>claims by the people named in each entry</strong>, not measurements by this site, and different claims may assume different attack models. Research results, advisories, computation records and statements are kept as dated entries in <code>registry/findings.yaml</code>; the overview banner, the chart events and the <a href="/research/">research timeline</a> all come from that list.',
          'Each entry records how much review its claim has had:',
        ],
        afterHtml:
          'The site never shows an unreviewed number on its own as “the” estimate: wherever an estimate appears, the latest reviewed figure is shown next to the lowest claim made since, each with who made it, when, and its review status. A figure that is not peer reviewed (preprint, unreviewed or disputed) carries <strong>*</strong>.',
        /** `weeks` is the overview chart's window. */
        overview: (weeks: number) =>
          `On the overview, a chart shows the estimates of the last ${weeks} weeks on a fixed axis from 60 to 110 bits, so a fall is never exaggerated by zooming in. A dashed horizontal line marks the 80-bit threshold, and the zone below it is shaded pale. The solid step line is the latest reviewed estimate, carried in from before those weeks when it is older. Every other estimate is a point marked *, linked to its entry in the timeline; a dashed line joins those points in date order to show how far the claims sit below the reviewed estimate. That line is not an estimate.`,
      },

      /* 8 ------------------------------------------------------------ */
      marks: {
        title: 'Marks used across the site',
        intro: 'Each mark means one thing only, on every page.',
        star: {
          name: 'Asterisk',
          tip: 'Not peer reviewed',
          def: 'After a security estimate: the figure is not peer reviewed (a preprint, a figure stated without a public derivation, or a disputed claim). Hover or focus it for the date of the claim.',
        },
        info: {
          name: 'Information',
          def: 'A note on what a figure counts: that it measures dependence, not expected loss; which verifiers a total leaves out; or that one project can have several verifiers. Hover or focus it to read the note.',
        },
        fine: {
          name: 'Fine print',
          def: 'Small grey monospace text is a footnote or a disclaimer: what a figure covers, where it comes from, what it leaves out.',
          sample: 'Measures dependence, not expected loss.',
        },
        dash: {
          name: 'Dash',
          def: 'No figure: the value is not tracked, or no data has been collected yet. Never the same as $0.',
        },
        stale: {
          name: 'Last known value',
          def: 'The latest update could not read this figure, so the previous one is shown. It stays in the total.',
        },
        risk: {
          name: 'Risk level',
          def: 'Each level has its own shape as well as its colour (triangle, square, ring; a lock for Immutable), so colour is never the only cue.',
        },
      },

      /* 9 ------------------------------------------------------------ */
      contribute: {
        title: 'Corrections and additions',
        parasHtml: [
          'Every project is a single YAML file under <code>registry/projects/</code>, every shared component one under <code>registry/components/</code>, and research entries are in <code>registry/findings.yaml</code>.',
          'To correct a fact or add a project, component or entry, edit or add it and attach evidence: at least one public source, such as an announcement, paper, audit, contract or documentation page. Changes are validated automatically against the registry schema before they are merged.',
          'If you would rather not edit files, send the correction and its source through the <a href="/contact/">contact page</a>.',
        ],
        migrationTitle: 'Migration updates from teams',
        migrationHtml:
          'Teams can report a change of stage with the <strong>migration update</strong> form. It asks for the project, the verifier (or all of them), the new stage, a public source showing it, the date of the change, and optional notes such as the new contract addresses or the migration target. The stage is updated once the source is checked.',
        submit: 'Submit a migration update',
        submitPending: 'The form opens as an issue in the public repository; its link appears here once the repository is published.',
        repo: 'Repository',
        repoPending: 'Repository link to be published.',
      },
    },
  },
};

export type Strings = typeof en;
