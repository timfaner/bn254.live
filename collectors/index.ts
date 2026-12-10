/** Every registered collector. A new data source is one file plus one line here. */
import type { Collector } from '../schema/collector';
import defillama from './defillama';
import l2beat from './l2beat';
import manual from './manual';

export const collectors: Collector[] = [defillama, l2beat, manual];
