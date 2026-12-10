/**
 * Filter and sort state of the app list on /projects/, kept in the query
 * string so other pages can deep-link into it. DOM-free (tested in
 * project-filters.test.ts); the page's inline script does the DOM work.
 *
 * Query parameters (unknown or invalid values are ignored):
 *   level=direct|guarded|non-tvl   one exposure level
 *   immutable=1                    only apps with a verifier that can't be upgraded
 *   stage=<stage slug>             least advanced stage, e.g. no-response, unknown
 *   category=<category slug>       e.g. privacy, rollup
 *   sort=value|name|stage          default (omitted): risk, then value
 * e.g. /projects/?level=direct, /projects/?immutable=1#apps
 */

export const LEVELS = ['direct', 'guarded', 'non-tvl'] as const;
export const SORTS = ['risk', 'value', 'name', 'stage'] as const;
export type Level = (typeof LEVELS)[number];
export type Sort = (typeof SORTS)[number];

export interface Filter {
  level: Level | '';
  immutable: boolean;
  stage: string;
  category: string;
  sort: Sort;
}

export const EMPTY: Filter = { level: '', immutable: false, stage: '', category: '', sort: 'risk' };

/** One app row as the script sees it (from its data attributes). */
export interface Item {
  /** Position in the server-rendered (risk, then value) order. */
  order: number;
  level: string;
  immutable: boolean;
  stage: string;
  /** Index into MIGRATION_STAGES; -1 when unknown. */
  stageIndex: number;
  category: string;
  /** USD in the total; -1 when none. */
  usd: number;
  name: string;
}

const has = <T extends string>(list: readonly T[], v: string | null): v is T => v !== null && list.includes(v as T);

/** Reads a filter from the query string; `stages` and `categories` are the values that occur. */
export function parseFilter(
  params: URLSearchParams,
  allowed: { stages: readonly string[]; categories: readonly string[] },
): Filter {
  const level = params.get('level');
  const stage = params.get('stage');
  const category = params.get('category');
  const sort = params.get('sort');
  return {
    level: has(LEVELS, level) ? level : '',
    immutable: params.get('immutable') === '1' || params.get('immutable') === 'true',
    stage: has(allowed.stages, stage) ? stage : '',
    category: has(allowed.categories, category) ? category : '',
    sort: has(SORTS, sort) ? sort : 'risk',
  };
}

/** The query string for a filter, defaults left out ('' when nothing is set). */
export function filterQuery(f: Filter): string {
  const p = new URLSearchParams();
  if (f.level) p.set('level', f.level);
  if (f.immutable) p.set('immutable', '1');
  if (f.stage) p.set('stage', f.stage);
  if (f.category) p.set('category', f.category);
  if (f.sort !== 'risk') p.set('sort', f.sort);
  const q = p.toString();
  return q ? `?${q}` : '';
}

export function matches(item: Item, f: Filter): boolean {
  return (
    (!f.level || item.level === f.level) &&
    (!f.immutable || item.immutable) &&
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
