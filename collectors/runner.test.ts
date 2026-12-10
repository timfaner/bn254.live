import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Collector, CollectorTarget } from '../schema/collector';
import { Project, Verifier, verifierKey } from '../schema/registry';
import { Snapshot } from '../schema/snapshot';
import {
  buildBackfill,
  buildSnapshot,
  dayRange,
  formatSnapshot,
  runCollectors,
  runHistories,
  thinHistory,
  type Outcome,
} from './runner';

const takenAt = '2026-12-09T12:00:00Z';
const before = '2026-12-09T06:00:00Z';
const now = '2026-12-09T12:00:01Z';

function target(projectId: string, verifierId: string, source: Verifier['exposure']['source']): CollectorTarget {
  const verifier = Verifier.parse({
    id: verifierId,
    name: verifierId,
    curve: 'bn254',
    usage: 'privacy-proof',
    impact: source === 'none' ? 'unaffected' : 'direct',
    summary: 'test',
    impactRationale: 'test',
    loss: { summary: 'test', kind: 'custody-funds', owner: 'project-custody' },
    location: 'evm-contract',
    checks: 'proof',
    submitter: 'anyone',
    status: 'live',
    proofRole: 'sole-gate',
    upgradeability: 'immutable',
    migration: { stage: 'no-response', updatedAt: '2026-12-09' },
    exposure: { source, key: verifierId },
    evidence: [{ title: 'test', url: 'https://example.com' }],
  });
  const project = Project.parse({ id: projectId, name: projectId, category: 'other', verifiers: [verifier] });
  return { key: verifierKey(projectId, verifierId), project, verifier };
}

function previous(exposures: Record<string, number>): Snapshot {
  return {
    version: 1,
    takenAt: before,
    collectors: {},
    exposures: Object.fromEntries(
      Object.entries(exposures).map(([k, usd]) => [k, { usd, source: 'defillama', asOf: before, stale: false }]),
    ),
  };
}

function build(targets: CollectorTarget[], outcomes: Record<string, Outcome>, prev: Snapshot | null) {
  const result = buildSnapshot({ takenAt, targets, outcomes, previous: prev });
  Snapshot.parse(result.snapshot); // every result must be publishable
  return result;
}

test('fresh readings are recorded and counted', () => {
  const a = target('p', 'a', 'defillama');
  const { snapshot, notes } = build([a], { defillama: { ok: true, readings: { 'p/a': { usd: 10, asOf: now } } } }, null);
  assert.deepEqual(snapshot.exposures['p/a'], { usd: 10, source: 'defillama', asOf: now, stale: false });
  assert.deepEqual(snapshot.collectors.defillama, { ok: true, count: 1 });
  assert.deepEqual(notes, []);
});

test('a missing reading carries the previous value forward as stale, keeping its asOf', () => {
  const a = target('p', 'a', 'defillama');
  const b = target('p', 'b', 'defillama');
  const { snapshot } = build(
    [a, b],
    { defillama: { ok: true, readings: { 'p/a': { usd: 10, asOf: now } } } },
    previous({ 'p/a': 1, 'p/b': 2 }),
  );
  assert.equal(snapshot.exposures['p/a'].stale, false);
  assert.deepEqual(snapshot.exposures['p/b'], { usd: 2, source: 'defillama', asOf: before, stale: true });
  assert.deepEqual(snapshot.collectors.defillama, { ok: true, count: 1 });
});

test('a missing reading with no previous value is left out and noted', () => {
  const a = target('p', 'a', 'defillama');
  const { snapshot, notes } = build([a], { defillama: { ok: true, readings: {} } }, null);
  assert.equal(snapshot.exposures['p/a'], undefined);
  assert.match(notes.join('\n'), /no value for p\/a/);
});

test('a throwing collector does not block the others; all its targets go stale', async () => {
  const a = target('p', 'a', 'defillama');
  const b = target('p', 'b', 'defillama');
  const c = target('q', 'c', 'manual');
  const collectors: Collector[] = [
    { id: 'defillama', collect: async () => { throw new Error('boom'); } },
    { id: 'manual', collect: async () => ({ 'q/c': { usd: 5, asOf: now } }) },
  ];
  const outcomes = await runCollectors(collectors, [a, b, c]);
  assert.deepEqual(outcomes.defillama, { ok: false, error: 'boom' });

  const { snapshot, notes } = build([a, b, c], outcomes, previous({ 'p/a': 1 }));
  assert.deepEqual(snapshot.collectors.defillama, { ok: false, error: 'boom', count: 0 });
  assert.deepEqual(snapshot.collectors.manual, { ok: true, count: 1 });
  assert.deepEqual(snapshot.exposures['p/a'], { usd: 1, source: 'defillama', asOf: before, stale: true });
  assert.equal(snapshot.exposures['p/b'], undefined);
  assert.deepEqual(snapshot.exposures['q/c'], { usd: 5, source: 'manual', asOf: now, stale: false });
  assert.match(notes.join('\n'), /no value for p\/b/);
});

test('a source with no registered collector fails on its own', async () => {
  const a = target('p', 'a', 'l2beat');
  const outcomes = await runCollectors([], [a]);
  assert.equal(outcomes.l2beat.ok, false);
});

test('invalid readings are rejected and the previous value is carried forward', () => {
  const bad: Record<string, unknown> = {
    nan: { usd: NaN, asOf: now },
    inf: { usd: Infinity, asOf: now },
    neg: { usd: -1, asOf: now },
    str: { usd: '5', asOf: now },
    date: { usd: 5, asOf: 'yesterday' },
    nul: null,
  };
  const targets = Object.keys(bad).map((id) => target('p', id, 'defillama'));
  const readings = Object.fromEntries(Object.entries(bad).map(([id, r]) => [`p/${id}`, r]));
  const { snapshot, notes } = build(
    targets,
    { defillama: { ok: true, readings: readings as never } },
    previous({ 'p/nan': 7 }),
  );
  assert.deepEqual(snapshot.collectors.defillama, { ok: true, count: 0 });
  assert.deepEqual(snapshot.exposures['p/nan'], { usd: 7, source: 'defillama', asOf: before, stale: true });
  assert.deepEqual(Object.keys(snapshot.exposures), ['p/nan']);
  assert.equal(notes.filter((n) => n.startsWith('rejected')).length, 6);
});

test('source none is skipped and verifiers gone from the registry are dropped', () => {
  const d = target('p', 'd', 'none');
  const { snapshot } = build([d], {}, previous({ 'p/d': 1, 'gone/x': 2 }));
  assert.deepEqual(snapshot.collectors, {});
  assert.deepEqual(snapshot.exposures, {});
});

test('formatted output does not depend on insertion order', () => {
  const reading = { usd: 1, source: 'manual', asOf: now, stale: false };
  const one: Snapshot = { version: 1, takenAt, collectors: { b: { ok: true, count: 1 }, a: { ok: true, count: 1 } }, exposures: { 'z/z': reading, 'a/a': reading } };
  const two: Snapshot = { takenAt, version: 1, exposures: { 'a/a': { stale: false, asOf: now, source: 'manual', usd: 1 }, 'z/z': reading }, collectors: { a: { count: 1, ok: true }, b: { ok: true, count: 1 } } };
  assert.equal(formatSnapshot(one), formatSnapshot(two));
  assert.deepEqual(Snapshot.parse(JSON.parse(formatSnapshot(one))), Snapshot.parse(one));
});

test('dayRange is inclusive and crosses month ends', () => {
  assert.deepEqual(dayRange('2026-09-29', '2026-10-02'), ['2026-09-29', '2026-09-30', '2026-10-01', '2026-10-02']);
  assert.deepEqual(dayRange('2026-10-02', '2026-10-01'), []);
});

test('runHistories skips collectors without history and captures throws', async () => {
  const a = target('p', 'a', 'defillama');
  const b = target('p', 'b', 'l2beat');
  const c = target('p', 'c', 'manual');
  const collectors: Collector[] = [
    { id: 'defillama', collect: async () => ({}), history: async () => ({ 'p/a': [{ date: '2026-10-01', usd: 1 }] }) },
    { id: 'l2beat', collect: async () => ({}), history: async () => { throw new Error('rate limited'); } },
    { id: 'manual', collect: async () => ({}) },
  ];
  const outcomes = await runHistories(collectors, [a, b, c], '2026-10-01', '2026-10-02');
  assert.deepEqual(outcomes, {
    defillama: { ok: true, series: { 'p/a': [{ date: '2026-10-01', usd: 1 }] } },
    l2beat: { ok: false, error: 'rate limited' },
  });
});

test('backfill writes one midnight snapshot per day with data, marked backfilled', () => {
  const a = target('p', 'a', 'defillama');
  const b = target('p', 'b', 'defillama');
  const z = target('q', 'z', 'l2beat');
  const { snapshots, notes } = buildBackfill({
    days: ['2026-10-01', '2026-10-02', '2026-10-03'],
    targets: [a, b, z],
    series: {
      defillama: {
        'p/a': [{ date: '2026-10-01', usd: 1 }, { date: '2026-10-02', usd: 2 }],
        'p/b': [{ date: '2026-10-02', usd: -5 }],
      },
      l2beat: { 'q/z': [{ date: '2026-10-02', usd: 9 }] },
    },
  });
  for (const s of snapshots) Snapshot.parse(s);
  // 10-03 has no values at all, so no file
  assert.deepEqual(snapshots.map((s) => s.takenAt), ['2026-10-01T00:00:00Z', '2026-10-02T00:00:00Z']);
  const [first, second] = snapshots;
  assert.equal(first.backfilled, true);
  assert.deepEqual(first.collectors, { defillama: { ok: true, count: 1 }, l2beat: { ok: true, count: 0 } });
  assert.deepEqual(first.exposures, {
    'p/a': { usd: 1, source: 'defillama', asOf: '2026-10-01T00:00:00Z', stale: false },
  });
  // the negative value is rejected, so p/b is absent rather than wrong
  assert.deepEqual(Object.keys(second.exposures).sort(), ['p/a', 'q/z']);
  assert.ok(notes.some((n) => n.startsWith('rejected defillama history for p/b on 2026-10-02')));
  assert.ok(notes.includes('no history for p/b'));
  assert.ok(notes.includes('q/z: data for 1 of 3 days, first 2026-10-02'));
});

test('thinning keeps the first snapshot of each day older than 7 days and nothing else', () => {
  const files = [
    '2026-11-20T12-17-00Z.json',
    '2026-11-20T00-00-00Z.json', // backfilled, sorts first
    '2026-11-20T06-17-00Z.json',
    '2026-11-21T06-17-00Z.json',
    '2026-12-01T18-17-00Z.json',
    '2026-12-01T00-17-00Z.json',
    '2026-12-02T00-17-00Z.json', // exactly 7 days old: kept whole
    '2026-12-02T06-17-00Z.json',
    '2026-12-09T06-17-00Z.json',
    'README.txt',
  ];
  const doomed = thinHistory(files, new Date('2026-12-09T08:00:00Z'));
  assert.deepEqual(doomed, ['2026-11-20T06-17-00Z.json', '2026-11-20T12-17-00Z.json', '2026-12-01T18-17-00Z.json']);
  assert.deepEqual(thinHistory(files.filter((f) => !doomed.includes(f)), new Date('2026-12-09T08:00:00Z')), []);
});
