import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EMPTY, comparator, filterQuery, matches, parseFilter, type Item } from './project-filters';

const allowed = { stages: ['no-response', 'acknowledged', 'unknown'], categories: ['privacy', 'rollup'] };

test('parseFilter reads known values and ignores the rest', () => {
  const f = parseFilter(new URLSearchParams('level=direct&immutable=1&stage=unknown&category=privacy&sort=value'), allowed);
  assert.deepEqual(f, { level: 'direct', immutable: true, stage: 'unknown', category: 'privacy', sort: 'value' });
  const bad = parseFilter(new URLSearchParams('level=bogus&immutable=0&stage=audited&category=x&sort=y'), allowed);
  assert.deepEqual(bad, EMPTY);
});

test('filterQuery round-trips and leaves defaults out', () => {
  assert.equal(filterQuery(EMPTY), '');
  const f = { ...EMPTY, level: 'non-tvl' as const, immutable: true, sort: 'stage' as const };
  assert.equal(filterQuery(f), '?level=non-tvl&immutable=1&sort=stage');
  assert.deepEqual(parseFilter(new URLSearchParams(filterQuery(f)), allowed), f);
});

const item = (o: Partial<Item>): Item => ({
  order: 0,
  level: 'direct',
  immutable: false,
  stage: 'no-response',
  stageIndex: 0,
  category: 'privacy',
  usd: -1,
  name: 'A',
  ...o,
});

test('matches combines every set filter', () => {
  const a = item({ immutable: true });
  assert.ok(matches(a, EMPTY));
  assert.ok(matches(a, { ...EMPTY, level: 'direct', immutable: true, category: 'privacy' }));
  assert.ok(!matches(a, { ...EMPTY, level: 'guarded' }));
  assert.ok(!matches(item({}), { ...EMPTY, immutable: true }));
  assert.ok(!matches(a, { ...EMPTY, stage: 'unknown' }));
});

test('comparator sorts by value, name and stage, ties in default order', () => {
  const list = [
    item({ order: 0, name: 'b', usd: 5, stageIndex: 2 }),
    item({ order: 1, name: 'a', usd: -1, stageIndex: -1 }),
    item({ order: 2, name: 'c', usd: 9, stageIndex: 0 }),
    item({ order: 3, name: 'd', usd: 5, stageIndex: 0 }),
  ];
  const names = (sort: Parameters<typeof comparator>[0]) => [...list].sort(comparator(sort, 'en')).map((i) => i.name);
  assert.deepEqual(names('risk'), ['b', 'a', 'c', 'd']);
  assert.deepEqual(names('value'), ['c', 'b', 'd', 'a']);
  assert.deepEqual(names('name'), ['a', 'b', 'c', 'd']);
  // Unknown stage (-1) last.
  assert.deepEqual(names('stage'), ['c', 'd', 'b', 'a']);
});
