/**
 * L2BEAT: exposure.key is the project slug, as in l2beat.com/scaling/projects/<slug>.
 *
 * Uses L2BEAT's documented public API (https://api.ethbeat.org/docs; L2BEAT
 * now runs as ETHBEAT and api.l2beat.com 301-redirects there). The older
 * l2beat.com/api/scaling/* endpoints are deprecated and shut down on
 * 2026-12-15, so they are not used.
 *
 * The figure is ETHBEAT's canonically bridged value, bySource.canonical of
 * GET /v1/tvs/<projectId>: the USD value (amount x price) of the tokens held
 * in the rollup's canonical-bridge escrow contracts on Ethereum, which is
 * what a forged proof accepted on L1 could release. In detail:
 *  - amounts are escrow balances on Ethereum, for a few tokens capped at
 *    their circulating supply; where escrows are shared between chains
 *    (zkSync Era's shared bridge, Sky's USDS/sUSDS escrow for Base) the
 *    token's L2 total supply stands in for this chain's share of the escrow;
 *  - the project's own token counts when it sits in the escrow (MNT, TAIKO,
 *    LINEA, LIT); ZK and SCR are minted on L2, so they do not;
 *  - natively minted and externally bridged tokens are excluded, and so are
 *    restricted RWA tokens (ETHBEAT's default).
 * /v1/projects has no canonical field, so it is only used to map slugs to
 * project ids (zksync-era is "zksync2") and to skip untracked projects.
 */
import type { Collector, CollectorReading, CollectorTarget, HistoryPoint } from '../schema/collector';
import { getJson } from './http';

const API = 'https://api.ethbeat.org';
const DAY = 86_400;
// Upstream picks the point spacing from the range (hourly, six-hourly or
// daily); every one of them has a point at 00:00Z, so take the shortest.
const RANGES: [days: number, range: string][] = [[7, '7d'], [30, '30d'], [90, '90d'], [180, '180d'], [365, '1y']];

interface ApiProject {
  id: string;
  slug: string;
  tvs: object | null;
}

interface TvsPoint {
  timestamp: number;
  bySource: { canonical: number };
}

/** The API project for each target that has TVS data; others are warned about and left out. */
async function findProjects(targets: CollectorTarget[]): Promise<Map<CollectorTarget, ApiProject>> {
  const projects = await getJson(`${API}/v1/projects`);
  if (!Array.isArray(projects)) throw new Error('unexpected /v1/projects response: not an array');
  const bySlug = new Map((projects as ApiProject[]).map((p) => [p.slug, p]));

  const found = new Map<CollectorTarget, ApiProject>();
  for (const t of targets) {
    const slug = t.verifier.exposure.key!;
    const project = bySlug.get(slug);
    if (!project) console.warn(`l2beat: no project with slug "${slug}"`);
    else if (!project.tvs) console.warn(`l2beat: "${slug}" has no TVS data`);
    else found.set(t, project);
  }
  return found;
}

const tvsPoints = async (project: ApiProject, range: string) =>
  (await getJson(`${API}/v1/tvs/${encodeURIComponent(project.id)}?range=${range}`)) as TvsPoint[];

const l2beat: Collector = {
  id: 'l2beat',

  async collect(targets) {
    const asOf = new Date().toISOString();
    const out: Record<string, CollectorReading> = {};
    let firstError: unknown;
    // One project at a time: the API is rate limited.
    for (const [t, project] of await findProjects(targets)) {
      try {
        // The last point is the latest synced hour.
        const latest = (await tvsPoints(project, '7d')).at(-1);
        if (latest) out[t.key] = { usd: latest.bySource?.canonical, asOf };
        else console.warn(`l2beat: "${project.slug}" returned no TVS points`);
      } catch (e) {
        firstError ??= e;
        console.warn(`l2beat: ${(e as Error).message}`);
      }
    }
    // One bad project is that target's problem; nothing at all means the source is down.
    if (Object.keys(out).length === 0 && firstError) throw firstError;
    return out;
  },

  async history(targets, from, to) {
    const daysBack = (Date.now() - Date.parse(`${from}T00:00:00Z`)) / (DAY * 1000);
    const range = RANGES.find(([days]) => days >= daysBack + 1)?.[1] ?? 'max';
    const out: Record<string, HistoryPoint[]> = {};
    for (const [t, project] of await findProjects(targets)) {
      out[t.key] = (await tvsPoints(project, range))
        .filter((p) => p.timestamp % DAY === 0)
        .map((p) => ({ date: new Date(p.timestamp * 1000).toISOString().slice(0, 10), usd: p.bySource?.canonical }))
        .filter((p) => p.date >= from && p.date <= to);
    }
    return out;
  },
};

export default l2beat;
