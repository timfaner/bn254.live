/**
 * Filter and sort state of the project table on /projects/, kept in the
 * query string so other pages can deep-link into it. DOM-free (tested in
 * project-filters.test.ts); ProjectList.astro's script does the DOM work.
 *
 * Query parameters (unknown or invalid values are ignored):
 *   tab=tracked|direct|guarded|non-tvl   tracked: projects with a USD figure;
 *                                        the others: one risk level (guarded
 *                                        has no tab of its own; it shows one
 *                                        only while selected)
 *   level=direct|guarded|non-tvl         older alias of tab=<level>
 *   q=<text>                             search in project and verifier names
 *   immutable=1                          only projects with a verifier that can't be upgraded
 *   noresponse=1                         only projects whose least advanced stage is no-response
 *   stage=<stage slug>                   least advanced stage, e.g. acknowledged, unknown
 *   category=<category slug>             e.g. privacy, rollup
 *   sort=value|name|stage                default (omitted): risk, then value
 * e.g. /projects/?tab=direct, /projects/?level=direct, /projects/?tab=tracked&immutable=1
 */

export const LEVELS = ['direct', 'guarded', 'non-tvl'] as const;
export const TABS = ['tracked', ...LEVELS] as const;
export const SORTS = ['risk', 'value', 'name', 'stage'] as const;
export type Level = (typeof LEVELS)[number];
export type Tab = (typeof TABS)[number];
export type Sort = (typeof SORTS)[number];

/** The stage the "No response" chip keeps. */
export const NO_RESPONSE = 'no-response';

export interface Filter {
  /** '' is the "All" tab. */
  tab: Tab | '';
  /** Search text as typed. */
  q: string;
  immutable: boolean;
  noResponse: boolean;
  stage: string;
  category: string;
  sort: Sort;
}

export const EMPTY: Filter = {
  tab: '',
  q: '',
  immutable: false,
  noResponse: false,
  stage: '',
  category: '',
  sort: 'risk',
};

/** One project row as the script sees it (from its data attributes). */
export interface Item {
  /** Position in the server-rendered (risk, then value) order. */
  order: number;
  level: string;
  immutable: boolean;
  /** Least advanced stage. */
  stage: string;
  /** Index into MIGRATION_STAGES; -1 when unknown. */
  stageIndex: number;
  category: string;
  /** USD in the total; -1 when none. */
  usd: number;
  name: string;
  /** Lower-case text the search looks in (project and verifier names). */
  search: string;
}

const has = <T extends string>(list: readonly T[], v: string | null): v is T => v !== null && list.includes(v as T);
const flag = (v: string | null) => v === '1' || v === 'true';

/** Reads a filter from the query string; `stages` and `categories` are the values that occur. */
export function parseFilter(
  params: URLSearchParams,
  allowed: { stages: readonly string[]; categories: readonly string[] },
): Filter {
  const tab = params.get('tab');
  const level = params.get('level');
  const stage = params.get('stage');
  const category = params.get('category');
  const sort = params.get('sort');
  return {
    tab: has(TABS, tab) ? tab : has(LEVELS, level) ? level : '',
    q: (params.get('q') ?? '').trim(),
    immutable: flag(params.get('immutable')),
    noResponse: flag(params.get('noresponse')),
    stage: has(allowed.stages, stage) ? stage : '',
    category: has(allowed.categories, category) ? category : '',
    sort: has(SORTS, sort) ? sort : 'risk',
  };
}

/** The query string for a filter, defaults left out ('' when nothing is set). */
export function filterQuery(f: Filter): string {
  const p = new URLSearchParams();
  if (f.tab) p.set('tab', f.tab);
  if (f.q.trim()) p.set('q', f.q.trim());
  if (f.immutable) p.set('immutable', '1');
  if (f.noResponse) p.set('noresponse', '1');
  if (f.stage) p.set('stage', f.stage);
  if (f.category) p.set('category', f.category);
  if (f.sort !== 'risk') p.set('sort', f.sort);
  const q = p.toString();
  return q ? `?${q}` : '';
}

/** Whether an item is in a tab ('' is every item). */
export function inTab(item: Pick<Item, 'level' | 'usd'>, tab: Filter['tab']): boolean {
  if (!tab) return true;
  if (tab === 'tracked') return item.usd >= 0;
  return item.level === tab;
}

/** Every word of the search must occur in the item's search text. */
export function matchesSearch(item: Pick<Item, 'search'>, q: string): boolean {
  return q
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => item.search.includes(word));
}

export function matches(item: Item, f: Filter): boolean {
  return (
    inTab(item, f.tab) &&
    matchesSearch(item, f.q) &&
    (!f.immutable || item.immutable) &&
    (!f.noResponse || item.stage === NO_RESPONSE) &&
    (!f.stage || item.stage === f.stage) &&
    (!f.category || item.category === f.category)
  );
}

/** Comparator for a sort key; ties keep the default order. "Least migrated" puts unknown stages last. */
export function comparator(sort: Sort, locale?: string): (a: Item, b: Item) => number {
  const byOrder = (a: Item, b: Item) => a.order - b.order;
  const rank = (i: Item) => (i.stageIndex < 0 ? Number.MAX_SAFE_INTEGER : i.stageIndex);
  switch (sort) {
    case 'value':
      return (a, b) => b.usd - a.usd || byOrder(a, b);
    case 'name':
      return (a, b) => a.name.localeCompare(b.name, locale) || byOrder(a, b);
    case 'stage':
      return (a, b) => rank(a) - rank(b) || byOrder(a, b);
    default:
      return byOrder;
  }
}
