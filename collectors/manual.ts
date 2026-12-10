/** Manual: the curated exposure.usd from the registry, for pools no API tracks. */
import type { Collector, CollectorReading } from '../schema/collector';

const manual: Collector = {
  id: 'manual',
  async collect(targets) {
    const asOf = new Date().toISOString();
    const out: Record<string, CollectorReading> = {};
    for (const t of targets) {
      const usd = t.verifier.exposure.usd;
      if (usd !== undefined) out[t.key] = { usd, asOf };
    }
    return out;
  },
};

export default manual;
