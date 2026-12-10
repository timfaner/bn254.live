import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EMPTY, comparator, filterQuery, inTab, matches, matchesSearch, parseFilter, type Item } from './project-filters';

const allowed = { stages: ['no-response', 'acknowledged', 'unknown'], categories: ['privacy', 'rollup'] };

test('parseFilter reads known values and ignores the rest', () => {
  const f = parseFilter(
    new URLSearchParams('tab=tracked&q=%20tornado%20&immutable=1&noresponse=1&stage=unknown&category=privacy&sort=value'),
    allowed,
  );
  assert.deepEqual(f, {
    tab: 'tracked',
    q: 'tornado',
    immutable: true,
    noResponse: true,
    stage: 'unknown',
    category: 'privacy',
    sort: 'value',
  });
  const bad = parseFilter(
    new URLSearchParams('tab=bogus&level=x&immutable=0&noresponse=2&stage=audited&category=x&sort=y'),
    allowed,
  );
  assert.deepEqual(bad, EMPTY);
});

test('level= is an alias of tab=, and tab= wins', () => {
  assert.equal(parseFilter(new URLSearchParams('level=direct'), allowed).tab, 'direct');
  assert.equal(parseFilter(new URLSearchParams('level=non-tvl'), allowed).tab, 'non-tvl');
  assert.equal(parseFilter(new URLSearchParams('level=guarded'), allowed).tab, 'guarded');
  assert.equal(parseFilter(new URLSearchParams('level=tracked'), allowed).tab, '');
  assert.equal(parseFilter(new URLSearchParams('tab=tracked&level=direct'), allowed).tab, 'tracked');
});

test('filterQuery round-trips and leaves defaults out', () => {
  assert.equal(filterQuery(EMPTY), '');
  const f = { ...EMPTY, tab: 'non-tvl' as const, immutable: true, noResponse: true, sort: 'stage' as const };
  assert.equal(filterQuery(f), '?tab=non-tvl&immutable=1&noresponse=1&sort=stage');
  assert.deepEqual(parseFilter(new URLSearchParams(filterQuery(f)), allowed), f);
  assert.equal(filterQuery({ ...EMPTY, q: '  world id ' }), '?q=world+id');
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
  search: 'a pool verifier',
  ...o,
});

test('tabs: tracked means a USD figure; the others are risk levels', () => {
  assert.ok(inTab(item({}), ''));
  assert.ok(!inTab(item({ usd: -1 }), 'tracked'));
  assert.ok(inTab(item({ usd: 0 }), 'tracked'));
  assert.ok(inTab(item({ level: 'non-tvl' }), 'non-tvl'));
  assert.ok(!inTab(item({ level: 'guarded' }), 'direct'));
});

test('search: every word must occur, case ignored', () => {
  assert.ok(matchesSearch(item({}), ''));
  assert.ok(matchesSearch(item({}), 'POOL  a'));
  assert.ok(!matchesSearch(item({}), 'pool rollup'));
});

test('matches combines tab, search, chips and filters', () => {
  const a = item({ immutable: true, usd: 5 });
  assert.ok(matches(a, EMPTY));
  assert.ok(matches(a, { ...EMPTY, tab: 'tracked', immutable: true, noResponse: true, category: 'privacy', q: 'pool' }));
  assert.ok(!matches(a, { ...EMPTY, tab: 'guarded' }));
  assert.ok(!matches(item({}), { ...EMPTY, immutable: true }));
  assert.ok(!matches(item({ stage: 'acknowledged', stageIndex: 1 }), { ...EMPTY, noResponse: true }));
  assert.ok(!matches(a, { ...EMPTY, stage: 'unknown' }));
  assert.ok(!matches(a, { ...EMPTY, q: 'bridge' }));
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
