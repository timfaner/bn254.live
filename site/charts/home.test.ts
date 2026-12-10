/**
 * Tests for site/utils/home.ts (the overview's computed figures). Kept here
 * so `npm test` (site/charts/*.test.ts) runs them.
 * Run with: npx tsx --test site/charts/home.test.ts
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Finding } from '../../schema/findings';
import type { DayPoint, MigrationSummary, ProjectSummary, VerifierRow } from '../../lib/aggregate';
import {
  categoryGroups,
  daysBetween,
  estimateDrop,
  historyCsv,
  migrationFigures,
  migrationSegments,
  narrowing,
  percentWhole,
  projectsAtStage,
} from '../utils/home';

const f = (date: string, bits: number | undefined, review: Finding['review']): Finding =>
  ({
    id: `f-${date}-${bits}`,
    curve: 'bn254',
    date,
    kind: 'statement',
    title: 't',
    summary: 's',
    securityBits: bits,
    review,
    banner: false,
    sources: [{ title: 'x', url: 'https://example.org' }],
  }) as Finding;

test('days between two dates', () => {
  assert.equal(daysBetween('2026-11-16', '2026-12-09'), 23);
  assert.equal(daysBetween('2026-12-09', '2026-12-09'), 0);
});

test('estimate drop: only a later claim below the reviewed figure is a drop', () => {
  const reviewed = f('2026-11-16', 100, 'reviewed');
  assert.deepEqual(estimateDrop(reviewed, f('2026-12-09', 68, 'unreviewed')), { from: 100, to: 68, days: 23 });
  assert.equal(estimateDrop(reviewed, f('2026-12-09', 100, 'unreviewed')), null);
  assert.equal(estimateDrop(reviewed, f('2026-12-09', 110, 'unreviewed')), null);
  assert.equal(estimateDrop(reviewed, null), null);
  assert.equal(estimateDrop(null, f('2026-12-09', 68, 'unreviewed')), null);
});

test('narrowing: a drop whose claim is recent', () => {
  const reviewed = f('2026-11-16', 100, 'reviewed');
  const claim = f('2026-12-09', 68, 'unreviewed');
  assert.equal(narrowing(reviewed, claim, '2026-12-10', 35), true);
  assert.equal(narrowing(reviewed, claim, '2027-03-01', 35), false);
  assert.equal(narrowing(reviewed, f('2026-12-09', 120, 'unreviewed'), '2026-12-10', 35), false);
});

const row = (stageIndex: number, counted = true) => ({ stageIndex, counted }) as VerifierRow;
const share = (count: number, usdShare: number | null) => ({
  count,
  readings: count,
  usd: 0,
  countShare: count / 10,
  usdShare,
});
const STAGES = ['no-response', 'acknowledged', 'plan-announced', 'testnet', 'audited', 'mainnet-live', 'completed'] as const;
const summary = (counts: number[], usd: (number | null)[], unknown = share(0, 0)): MigrationSummary => {
  const stages = STAGES.map((stage, index) => ({ stage, index, ...share(counts[index]!, usd[index]!) }));
  return { stages, completed: stages[6]!, unknown, immutable: share(0, 0) };
};

test('migration figures: completed over every row, planned and silent by counted value', () => {
  const m = summary([3, 7, 6, 1, 0, 0, 0], [0.1, 0.05, 0.6, 0.2, 0, 0, 0]);
  const rows = [row(0), row(2), row(6), row(-1, false)];
  const out = migrationFigures(rows, m);
  assert.equal(out.all, 4);
  assert.equal(out.completed, 1);
  assert.ok(Math.abs(out.planned! - 0.8) < 1e-9, 'plan announced through live on mainnet');
  assert.equal(out.silent, 0.1);
  // No value readings: no shares, never 0 dressed up as a figure.
  const none = migrationFigures(rows, summary([1, 0, 0, 0, 0, 0, 0], [null, null, null, null, null, null, null]));
  assert.equal(none.planned, null);
  assert.equal(none.silent, null);
});

test('migration segments: most advanced first, completed always, empty stages dropped, unknown last', () => {
  const m = summary([3, 7, 6, 0, 0, 0, 0], [0.1, 0.05, 0.8, 0, 0, 0, 0], share(9, 0.05));
  assert.deepEqual(
    migrationSegments(m).map((s) => [s.key, s.count]),
    [
      ['completed', 0],
      ['plan-announced', 6],
      ['acknowledged', 7],
      ['no-response', 3],
      ['unknown', 9],
    ],
  );
  assert.equal(migrationSegments(summary([1, 0, 0, 0, 0, 0, 0], [1, 0, 0, 0, 0, 0, 0])).at(-1)!.key, 'no-response');
});

const project = (id: string, category: string, stages: number[], counted = true) =>
  ({
    project: { id, name: id.toUpperCase() },
    category,
    rows: stages.map((s) => row(s, counted)),
  }) as unknown as ProjectSummary;

test('projects at a stage: any counted verifier at it', () => {
  const list = [project('a', 'privacy', [0, 2]), project('b', 'rollup', [2]), project('c', 'identity', [0], false)];
  assert.deepEqual(
    projectsAtStage(list, 'no-response').map((p) => p.project.id),
    ['a'],
  );
});

test('category groups: schema order, names sorted, empty categories left out', () => {
  const list = [project('w', 'identity', []), project('d', 'randomness', []), project('a', 'randomness', []), project('s', 'bridge', [])];
  assert.deepEqual(
    categoryGroups(list).map((g) => [g.category, g.projects.map((p) => p.project.id)]),
    [
      ['bridge', ['s']],
      ['identity', ['w']],
      ['randomness', ['a', 'd']],
    ],
  );
});

test('whole percent', () => {
  assert.equal(percentWhole(0.8324, 'en'), '83%');
  assert.equal(percentWhole(0.001, 'en'), '<1%');
  assert.equal(percentWhole(0, 'en'), '0%');
  assert.equal(percentWhole(null, 'en'), '—');
});

test('history CSV: one line per day, whole dollars', () => {
  const p = (date: string, direct: number, guarded: number, stale: number) =>
    ({ date, takenAt: `${date}T00:00:00Z`, impacts: { direct, guarded }, total: direct + guarded, readings: 3, stale }) as DayPoint;
  assert.equal(
    historyCsv([p('2026-10-01', 1.4, 2.6, 0), p('2026-10-02', 10, 20.5, 1)]),
    'date,total,direct,guarded,stale\n2026-10-01,4,1,3,0\n2026-10-02,31,10,21,1\n',
  );
  assert.equal(historyCsv([]), 'date,total,direct,guarded,stale\n');
});
