/**
 * DefiLlama: exposure.key is a protocol slug (defillama.com/protocol/<slug>).
 *
 * Uses GET https://api.llama.fi/tvl/<slug>, which returns DefiLlama's default
 * headline TVL as a bare number: assets held in the protocol's own contracts,
 * summed over chains, with every optional extra left out (staking of the
 * protocol's own token, pool2, borrowed, vesting). Those extras are either
 * self-referential or double count deposits, so leaving them out gives the
 * conservative figure. Parent slugs (e.g. "aave") sum their child protocols
 * the same way. Deposits routed in from other protocols stay in, since they
 * really sit in these contracts.
 *
 * History uses GET /protocol/<slug>: its `tvl` series is the same figure,
 * one point per day at 00:00:00Z plus a final point for the current hour.
 * That final point matches /tvl/<slug> to the dollar, except right after an
 * hourly refresh, because the two endpoints are cached separately.
 */
import type { Collector, CollectorReading, HistoryPoint } from '../schema/collector';
import { getJson } from './http';

const API = 'https://api.llama.fi';
const DAY = 86_400;

const defillama: Collector = {
  id: 'defillama',
  async collect(targets) {
    const slugs = [...new Set(targets.map((t) => t.verifier.exposure.key!))];
    const asOf = new Date().toISOString();
    const tvl = new Map<string, unknown>();
    let firstError: unknown;

    await Promise.all(
      slugs.map(async (slug) => {
        try {
          tvl.set(slug, await getJson(`${API}/tvl/${encodeURIComponent(slug)}`));
        } catch (e) {
          firstError ??= e;
          console.warn(`defillama: ${(e as Error).message}`);
        }
      }),
    );
    // One bad slug is that target's problem; nothing at all means the source is down.
    if (tvl.size === 0 && firstError) throw firstError;

    const out: Record<string, CollectorReading> = {};
    for (const t of targets) {
      const usd = tvl.get(t.verifier.exposure.key!);
      // Unchecked here on purpose: the runner's sanity guard rejects non-numbers.
      if (usd !== undefined) out[t.key] = { usd: usd as number, asOf };
    }
    return out;
  },

  async history(targets, from, to) {
    const slugs = [...new Set(targets.map((t) => t.verifier.exposure.key!))];
    const series = new Map<string, HistoryPoint[]>();
    await Promise.all(
      slugs.map(async (slug) => {
        const protocol = (await getJson(`${API}/protocol/${encodeURIComponent(slug)}`)) as {
          tvl?: { date: number; totalLiquidityUSD: number }[];
        };
        const points = (protocol.tvl ?? [])
          .filter((p) => p.date % DAY === 0) // drops the current-hour point
          .map((p) => ({ date: new Date(p.date * 1000).toISOString().slice(0, 10), usd: p.totalLiquidityUSD }))
          .filter((p) => p.date >= from && p.date <= to);
        series.set(slug, points);
      }),
    );
    return Object.fromEntries(targets.map((t) => [t.key, series.get(t.verifier.exposure.key!) ?? []]));
  },
};

export default defillama;
