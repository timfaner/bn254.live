/**
 * Site-wide constants. Anything that is a fact about the deployment (URLs,
 * cadence, which curve this build tracks) lives here, not in components.
 * Statements about the state of the research do NOT live here: they come
 * from registry/findings.yaml.
 */
import type { Curve } from '@schema/registry';

export const SITE = {
  name: 'bn254.live',
  /** Canonical origin; keep in sync with `site` in astro.config.mjs. */
  url: 'https://bn254.live',
  /** The curve this build of the site tracks. */
  curve: 'bn254' as Curve,
  /** How often the collectors run (hours). Stated on the site. */
  refreshHours: 6,
  /** Mark the header's update stamp as overdue when the snapshot is older than this (hours). */
  overdueAfterHours: 12,
  /** Range buttons (days) offered on time-series charts, besides "all". */
  chartRanges: [30, 90],
  /** Weeks of security estimates the overview's chart shows, up to the latest day with data or an entry. */
  estimateWeeks: 5,
  /**
   * Public source repository, e.g. 'https://github.com/<org>/<repo>'.
   * While null, pages print a placeholder instead of a link.
   */
  repoUrl: 'https://github.com/timfaner/bn254.live' as string | null,
  /** Branch that edit links point at once repoUrl is set. */
  repoBranch: 'main',
  /** Ways to reach the maintainer, listed on /contact/. */
  contact: {
    email: 'i@bn254.live',
    github: 'https://github.com/timfaner/bn254.live',
    x: 'https://x.com/CyberpigeonB',
  },
};

/**
 * The four questions every verifier answers, in the order the site asks
 * them (docs/structure.md section 1). Their wording is in site/i18n.
 */
export const QUESTIONS = ['lost', 'where', 'way', 'shared'] as const;
export type Question = (typeof QUESTIONS)[number];

/**
 * Notes about the data itself (not about BN254), drawn on time-series charts
 * as muted markers so a data artefact is not read as an event. `keys` limits
 * a note to the per-verifier charts of those verifier keys; the overall charts
 * always show every note.
 */
export interface DataNote {
  date: string;
  text: string;
  keys?: string[];
}

export const DATA_NOTES: DataNote[] = [];

/** Link into the repository, or null while SITE.repoUrl is unset. */
export function repoLink(path = ''): string | null {
  if (!SITE.repoUrl) return null;
  const base = SITE.repoUrl.replace(/\/$/, '');
  return path ? `${base}/tree/${SITE.repoBranch}/${path.replace(/^\//, '')}` : base;
}

/**
 * Where a team sends a migration update. With SITE.repoUrl set: a new GitHub
 * issue from .github/ISSUE_TEMPLATE/migration-update.yml, its title naming
 * the project (and its form field prefilled) when `projectId` is given. Without it (for now): the
 * methodology page's contribute section.
 */
export function submitUpdateUrl(projectId?: string): string {
  if (!SITE.repoUrl) return '/methodology/#contribute';
  const base = SITE.repoUrl.replace(/\/$/, '');
  const title = projectId ? `Migration update: ${projectId}` : 'Migration update';
  // Issue forms prefill a field from a query parameter named after its id.
  const project = projectId ? `&project=${encodeURIComponent(projectId)}` : '';
  return `${base}/issues/new?template=migration-update.yml&title=${encodeURIComponent(title)}${project}`;
}

/** True for links that leave the site (shown with an outward arrow). */
export const isExternal = (href: string): boolean => /^https?:\/\//.test(href);

/** Address-page prefix per chain slug (Contract.chain). Unknown chains render as text. */
export const EXPLORERS: Record<string, string> = {
  ethereum: 'https://etherscan.io/address/',
  arbitrum: 'https://arbiscan.io/address/',
  optimism: 'https://optimistic.etherscan.io/address/',
  base: 'https://basescan.org/address/',
  polygon: 'https://polygonscan.com/address/',
  bsc: 'https://bscscan.com/address/',
  gnosis: 'https://gnosisscan.io/address/',
  avalanche: 'https://snowtrace.io/address/',
  linea: 'https://lineascan.build/address/',
  scroll: 'https://scrollscan.com/address/',
  zksync: 'https://explorer.zksync.io/address/',
  'polygon-zkevm': 'https://zkevm.polygonscan.com/address/',
  mantle: 'https://explorer.mantle.xyz/address/',
  taiko: 'https://taikoscan.io/address/',
  'world-chain': 'https://worldscan.org/address/',
  celo: 'https://celo.blockscout.com/address/',
  solana: 'https://explorer.solana.com/address/',
};

export const explorerUrl = (chain: string, address: string): string | null =>
  EXPLORERS[chain] ? `${EXPLORERS[chain]}${address}` : null;
