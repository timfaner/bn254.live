/** Run with: npx tsx --test lib/aggregate.test.ts */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Component, Project, Verifier } from '../schema/registry';
import type { Snapshot } from '../schema/snapshot';
import {
  COUNTED_IMPACTS,
  IMPACTS,
  USAGES,
  NO_SETUP,
  buildDashboard,
  buildRows,
  buildTree,
  changeSince,
  componentGroups,
  componentSummaries,
  dailyTotals,
  groupByTrustedSetup,
  lastSnapshotPerDay,
  migrationSummary,
  projectSummaries,
  riskCounts,
  verifierLinks,
  verifierSeries,
  type TreeNode,
} from './aggregate';

// ---------------------------------------------------------------- fixtures

function ver(id: string, over: Partial<Verifier> = {}): Verifier {
  return {
    id,
    name: id,
    curve: 'bn254',
    usage: 'privacy-proof',
    impact: 'direct',
    summary: `${id} summary`,
    impactRationale: `${id} rationale`,
    loss: { summary: `${id} loss`, kind: 'custody-funds', owner: 'project-custody' },
    location: 'evm-contract',
    checks: 'proof',
    submitter: 'anyone',
    status: 'live',
    proofRole: 'sole-gate',
    uses: [],
    dependsOn: [],
    contracts: [],
    mitigations: [],
    nonDefences: [],
    upgradeability: 'upgradeable',
    migration: { stage: 'no-response', updatedAt: '2026-12-09' },
    exposure: { source: 'defillama', key: id },
    evidence: [{ title: 'source', url: 'https://example.org' }],
    ...over,
  };
}

const identityLoss = { summary: 'uniqueness of people', kind: 'identity', owner: 'downstream-apps' } as const;

function project(id: string, verifiers: Verifier[], name = id): Project {
  return { id, name, category: 'other', verifiers };
}

function comp(id: string, over: Partial<Component> = {}): Component {
  return {
    id,
    name: `${id} name`,
    kind: 'proof-system',
    curve: 'bn254',
    summary: `${id} summary`,
    uses: [],
    contracts: [],
    upgradeability: 'unknown',
    migration: { stage: 'no-response', updatedAt: '2026-12-09' },
    evidence: [{ title: 'source', url: 'https://example.org' }],
    ...over,
  };
}

const NOW = '2026-12-09T12:00:00.000Z';

function snapshot(
  exposures: Record<string, number | { usd: number; stale: boolean }>,
  takenAt = NOW,
): Snapshot {
  return {
    version: 1,
    takenAt,
    collectors: {},
    exposures: Object.fromEntries(
      Object.entries(exposures).map(([k, v]) => {
        const { usd, stale } = typeof v === 'number' ? { usd: v, stale: false } : v;
        return [k, { usd, stale, source: 'defillama', asOf: NOW }];
      }),
    ),
  };
}

const registry: Project[] = [
  project('mixer', [
    ver('pool', {
      impact: 'direct',
      upgradeability: 'immutable',
      trustedSetup: 'ignition',
    }),
  ]),
  project('rollup', [
    ver('verifier', {
      impact: 'guarded',
      usage: 'rollup-state-proof',
      trustedSetup: 'ignition',
      migration: { stage: 'completed', updatedAt: '2026-12-09' },
    }),
    ver('bridge-sigs', { impact: 'guarded', usage: 'bls-signature', exposure: { source: 'l2beat', key: 'x' } }),
    ver('precompile', { impact: 'unaffected', usage: 'indirect', exposure: { source: 'none' } }),
    ver('other-curve', { curve: 'bls12-381', impact: 'direct' }),
  ]),
  project('solo', [ver('prover', { impact: 'guarded', usage: 'rollup-state-proof', trustedSetup: 'solo-setup' })]),
  // Directly affected, but what it loses is not money: listed, never summed.
  project('people', [
    ver('membership', { impact: 'direct', usage: 'membership-proof', loss: identityLoss, exposure: { source: 'none' } }),
  ]),
];

const fullSnapshot = snapshot({
  'mixer/pool': 400,
  'rollup/verifier': 300, // migration completed: tracked, not in the headline
  'rollup/bridge-sigs': { usd: 100, stale: true },
  // Never counted even if a reading shows up: unaffected, and identity loss.
  'rollup/precompile': 9_999,
  'people/membership': 7_777,
  // Orphan key with no registry entry: ignored.
  'gone/old': 5_000,
  // solo/prover deliberately missing.
});

// ------------------------------------------------------------------- tests

test('no snapshot: every number is null, nothing is invented', () => {
  const d = buildDashboard(registry, null);
  assert.equal(d.takenAt, null);
  assert.equal(d.headline.usd, null);
  assert.equal(d.headline.count, 3);
  assert.equal(d.headline.missing, 3);
  assert.equal(d.tracked.count, 4);
  assert.ok(d.rows.every((r) => r.usd === null));
  assert.equal(d.rows.find((r) => r.key === 'rollup/precompile')?.status, 'untracked');
  assert.equal(d.rows.find((r) => r.key === 'people/membership')?.status, 'untracked');
  assert.equal(d.rows.find((r) => r.key === 'mixer/pool')?.status, 'missing');
  assert.equal(d.impacts.direct.usd, null);
  assert.equal(d.impacts.direct.share, null);
  assert.equal(d.migration.completed.count, 1);
  assert.equal(d.migration.completed.usdShare, null);
  assert.equal(d.trustedSetups[0]?.usd, null);
});

test('headline is direct + guarded; unaffected rows and other curves are never counted', () => {
  const d = buildDashboard(registry, fullSnapshot);
  assert.equal(d.takenAt, NOW);
  assert.equal(d.headline.usd, 500);
  assert.equal(d.headline.readings, 2);
  assert.equal(d.headline.stale, 1);
  assert.equal(d.headline.missing, 1);
  assert.deepEqual([d.impacts.direct.usd, d.impacts.guarded.usd, d.impacts.unaffected.usd], [400, 100, null]);
  assert.equal(d.impacts.direct.share, 0.8);
  assert.equal(d.impacts.guarded.share, 0.2);
  assert.equal(d.impacts.unaffected.share, null);
  assert.equal(d.impacts.unaffected.count, 0);
  assert.equal(d.counted.length, 4);
  assert.ok(!d.rows.some((r) => r.verifier.curve !== 'bn254'));
  assert.equal(d.projectCount, 3);
});

test('counted rule: a directly affected verifier whose loss is identity is listed, never summed', () => {
  const d = buildDashboard(registry, fullSnapshot);
  const membership = d.rows.find((r) => r.key === 'people/membership')!;
  assert.equal(membership.impact, 'direct');
  assert.equal(membership.counted, false);
  assert.equal(membership.exposed, false);
  assert.equal(membership.usd, 7_777); // the reading is shown...
  assert.equal(d.impacts.direct.usd, 400); // ...but not added
  assert.equal(d.impacts.direct.uncounted, 1);
  assert.equal(d.impacts.unaffected.uncounted, 1);
  assert.deepEqual(
    d.uncounted.map((r) => r.key),
    ['people/membership', 'rollup/precompile'],
  );
  assert.ok(!d.counted.includes(membership));
  // Every loss kind that is money counts; the others do not.
  const counted = (kind: Verifier['loss']['kind']) =>
    buildRows([project('p', [ver('v', { loss: { summary: 's', kind, owner: 'user-accounts' } })])], null)[0]!.counted;
  assert.deepEqual(
    (['custody-funds', 'account-control', 'downstream-funds', 'identity', 'vote', 'price-feed'] as const).map(counted),
    [true, true, true, false, false, false],
  );
  // Unaffected is never counted, whatever the loss.
  assert.equal(buildRows([project('p', [ver('v', { impact: 'unaffected' })])], null)[0]!.counted, false);
});

test('a completed migration leaves the headline but stays tracked and listed', () => {
  const d = buildDashboard(registry, fullSnapshot);
  const verifier = d.rows.find((r) => r.key === 'rollup/verifier')!;
  assert.equal(verifier.counted, true);
  assert.equal(verifier.exposed, false);
  assert.equal(verifier.usd, 300);
  assert.equal(d.tracked.usd, 800);
  assert.ok(d.counted.includes(verifier));
});

test('stale and missing readings are flagged per row', () => {
  const rows = buildRows(registry, fullSnapshot);
  const byKey = new Map(rows.map((r) => [r.key, r]));
  assert.equal(byKey.get('rollup/bridge-sigs')?.stale, true);
  assert.equal(byKey.get('rollup/bridge-sigs')?.status, 'stale');
  assert.equal(byKey.get('rollup/bridge-sigs')?.usd, 100);
  assert.equal(byKey.get('rollup/verifier')?.stale, false);
  assert.equal(byKey.get('solo/prover')?.usd, null);
  assert.equal(byKey.get('solo/prover')?.status, 'missing');
  assert.equal(byKey.get('mixer/pool')?.status, 'ok');
  assert.equal(byKey.get('mixer/pool')?.immutable, true);
});

test('rows sort counted first, then by impact, then USD descending with no-reading last', () => {
  const reg = [
    project('p', [
      ver('b-small', { impact: 'guarded' }),
      ver('a-none', { impact: 'direct' }),
      ver('id', { impact: 'direct', loss: identityLoss, exposure: { source: 'none' } }),
      ver('b-big', { impact: 'guarded' }),
      ver('a-some', { impact: 'direct' }),
      ver('u', { impact: 'unaffected', exposure: { source: 'none' } }),
    ]),
  ];
  const rows = buildRows(reg, snapshot({ 'p/b-small': 1, 'p/b-big': 50, 'p/a-some': 2 }));
  assert.deepEqual(
    rows.map((r) => r.verifier.id),
    ['a-some', 'a-none', 'b-big', 'b-small', 'id', 'u'],
  );
});

test('migration summary: counts and USD shares per stage, completed share', () => {
  const m = migrationSummary(buildRows(registry, fullSnapshot));
  assert.equal(m.stages.length, 7);
  assert.equal(m.stages[0]?.stage, 'no-response');
  assert.equal(m.stages[0]?.count, 3); // pool, bridge-sigs, prover (uncounted rows excluded)
  assert.equal(m.stages[0]?.usd, 500);
  assert.equal(m.stages[0]?.readings, 2); // solo/prover has no reading
  assert.equal(m.completed.stage, 'completed');
  assert.equal(m.completed.count, 1);
  assert.equal(m.completed.countShare, 0.25);
  assert.equal(m.completed.usdShare, 300 / 800);
  assert.equal(m.immutable.count, 1);
  assert.equal(m.immutable.usdShare, 0.5); // 400 of 800 tracked
  const shares = m.stages.reduce((s, x) => s + (x.countShare ?? 0), 0);
  assert.equal(shares, 1);
  assert.equal(m.unknown.count, 0);
});

test('migration summary: an unknown stage is on no step, counted and exposed', () => {
  const reg = [
    project('p', [
      ver('known', { migration: { stage: 'acknowledged', updatedAt: '2026-12-09' } }),
      ver('unsure', { migration: { stage: 'unknown', updatedAt: '2026-12-09' } }),
    ]),
  ];
  const rows = buildRows(reg, snapshot({ 'p/known': 100, 'p/unsure': 300 }));
  const unsure = rows.find((r) => r.key === 'p/unsure')!;
  assert.equal(unsure.stageIndex, -1);
  assert.equal(unsure.exposed, true);
  const m = migrationSummary(rows);
  assert.equal(m.stages.length, 7);
  assert.equal(m.stages.reduce((s, x) => s + x.count, 0), 1);
  assert.equal(m.unknown.count, 1);
  assert.equal(m.unknown.usdShare, 0.75);
  assert.equal(m.stages.reduce((s, x) => s + (x.countShare ?? 0), 0) + (m.unknown.countShare ?? 0), 1);
  assert.equal(buildDashboard(reg, snapshot({ 'p/known': 100, 'p/unsure': 300 })).headline.usd, 400);
});

test('trusted setups: combined USD across projects, shared groups first', () => {
  const groups = groupByTrustedSetup(buildRows(registry, fullSnapshot));
  assert.deepEqual(
    groups.map((g) => [g.id, g.shared]),
    [
      ['ignition', true],
      ['solo-setup', false],
    ],
  );
  const ignition = groups[0]!;
  assert.equal(ignition.usd, 400); // rollup/verifier has completed migration
  assert.equal(ignition.rows.length, 2);
  assert.deepEqual(
    ignition.projects.map((p) => p.id),
    ['mixer', 'rollup'],
  );
  assert.deepEqual(ignition.components, []);
  assert.equal(groups[1]?.usd, null); // solo/prover has no reading
});

test('a single project with a single verifier still produces a full view', () => {
  const d = buildDashboard([project('only', [ver('one')])], snapshot({ 'only/one': 42 }));
  assert.equal(d.headline.usd, 42);
  assert.equal(d.impacts.direct.share, 1);
  assert.equal(d.impacts.guarded.usd, null);
  assert.equal(d.impacts.guarded.share, 0);
  assert.equal(d.migration.stages[0]?.usdShare, 1);
  assert.deepEqual(d.trustedSetups, []);
  assert.deepEqual(d.uncounted, []);
  assert.deepEqual(d.components, []);
});

test('a snapshot with no readings for counted rows leaves the headline null', () => {
  const d = buildDashboard(registry, snapshot({ 'rollup/precompile': 1, 'people/membership': 1 }));
  assert.equal(d.takenAt, NOW);
  assert.equal(d.headline.usd, null);
  assert.equal(d.impacts.direct.share, null);
});

// ----------------------------------------------------------------- history

test('history: last snapshot per UTC day, oldest first', () => {
  const days = lastSnapshotPerDay([
    snapshot({}, '2026-12-02T18:00:00Z'),
    snapshot({}, '2026-12-01T06:00:00Z'),
    snapshot({}, '2026-12-02T06:00:00Z'),
    snapshot({}, '2026-12-01T23:59:00Z'),
  ]);
  assert.deepEqual(
    days.map((s) => s.takenAt),
    ['2026-12-01T23:59:00Z', '2026-12-02T18:00:00Z'],
  );
});

test("history: daily totals use today's impact, skip empty days, tolerate gaps", () => {
  const points = dailyTotals(registry, [
    snapshot({ 'mixer/pool': 100 }, '2026-12-01T06:00:00Z'),
    snapshot({ 'gone/old': 7, 'people/membership': 3 }, '2026-12-02T06:00:00Z'), // nothing counted: skipped
    snapshot(
      {
        'mixer/pool': 120,
        'rollup/bridge-sigs': { usd: 30, stale: true },
        'rollup/verifier': 999, // completed today: not in the headline on any day
        'rollup/precompile': 5, // unaffected
        'people/membership': 11, // identity loss
      },
      '2026-12-03T06:00:00Z',
    ),
  ]);
  assert.deepEqual(
    points.map((p) => [p.date, p.impacts.direct, p.impacts.guarded, p.total, p.readings, p.stale]),
    [
      ['2026-12-01', 100, 0, 100, 1, 0],
      ['2026-12-03', 120, 30, 150, 2, 1],
    ],
  );
  // The last point applies the headline rule, so it matches the dashboard.
  const d = buildDashboard(registry, fullSnapshot);
  const last = dailyTotals(registry, [fullSnapshot]).at(-1)!;
  assert.equal(last.total, d.headline.usd);
});

test("history: one verifier's series skips days without a reading", () => {
  const series = verifierSeries(
    [
      snapshot({ 'mixer/pool': 1 }, '2026-12-01T06:00:00Z'),
      snapshot({}, '2026-12-02T06:00:00Z'),
      snapshot({ 'mixer/pool': { usd: 3, stale: true } }, '2026-12-03T06:00:00Z'),
    ],
    'mixer/pool',
  );
  assert.deepEqual(series, [
    { date: '2026-12-01', usd: 1, stale: false },
    { date: '2026-12-03', usd: 3, stale: true },
  ]);
});

test('history: change since a date starts from the last point taken before that day', () => {
  const pts = dailyTotals(registry, [
    snapshot({ 'mixer/pool': 100 }, '2026-12-01T06:00:00Z'),
    snapshot({ 'mixer/pool': 80 }, '2026-12-05T06:00:00Z'),
    snapshot({ 'mixer/pool': 60 }, '2026-12-09T06:00:00Z'),
  ]);
  const c = changeSince(pts, '2026-12-06')!;
  assert.equal(c.from.date, '2026-12-05');
  assert.equal(c.delta, -20);
  assert.equal(c.pct, -0.25);
  assert.equal(c.exact, true);
  // A point later on the day itself is after the news: not the baseline.
  assert.equal(changeSince(pts, '2026-12-05')!.from.date, '2026-12-01');
  // A 00:00 UTC snapshot on the day is (just) before it.
  const midnight = dailyTotals(registry, [
    snapshot({ 'mixer/pool': 100 }, '2026-12-05T00:00:00Z'),
    snapshot({ 'mixer/pool': 60 }, '2026-12-09T06:00:00Z'),
  ]);
  assert.equal(changeSince(midnight, '2026-12-05')!.from.date, '2026-12-05');
  const early = changeSince(pts, '2026-11-01')!;
  assert.equal(early.from.date, '2026-12-01');
  assert.equal(early.exact, false);
  assert.equal(changeSince([], '2026-12-06'), null);
});

// ------------------------------------------------------------------- usage

test('usage totals: same rules as impact totals, and they add up to the headline', () => {
  const d = buildDashboard(registry, fullSnapshot);
  const u = d.usages;
  assert.equal(u['privacy-proof'].usd, 400);
  assert.equal(u['privacy-proof'].count, 1);
  // rollup/verifier completed its migration: out; solo/prover has no reading.
  assert.equal(u['rollup-state-proof'].count, 1);
  assert.equal(u['rollup-state-proof'].usd, null);
  assert.equal(u['rollup-state-proof'].missing, 1);
  assert.equal(u['bls-signature'].usd, 100);
  assert.equal(u['bls-signature'].stale, 1);
  // Uncounted rows are listed, never summed.
  assert.equal(u.indirect.count, 0);
  assert.equal(u.indirect.usd, null);
  assert.equal(u.indirect.uncounted, 1);
  assert.equal(u['membership-proof'].count, 0);
  assert.equal(u['membership-proof'].usd, null);
  assert.equal(u['membership-proof'].uncounted, 1);
  assert.equal(u['bridge-proof'].count + u['bridge-proof'].uncounted, 0);
  const sum = USAGES.reduce((s, k) => s + (u[k].usd ?? 0), 0);
  assert.equal(sum, d.headline.usd);
  assert.equal(u['privacy-proof'].share, 0.8);
});

test('impact x usage matrix: columns equal the impact totals, cells sum to the headline', () => {
  const d = buildDashboard(registry, fullSnapshot);
  for (const impact of IMPACTS) {
    const count = USAGES.reduce((s, k) => s + d.matrix[k][impact].count, 0);
    assert.equal(count, d.impacts[impact].count, `count for ${impact}`);
    const uncounted = USAGES.reduce((s, k) => s + d.matrix[k][impact].uncounted, 0);
    assert.equal(uncounted, d.impacts[impact].uncounted, `uncounted for ${impact}`);
  }
  for (const impact of COUNTED_IMPACTS) {
    const usd = USAGES.reduce((s, k) => s + (d.matrix[k][impact].usd ?? 0), 0);
    assert.equal(usd, d.impacts[impact].usd ?? 0, `usd for ${impact}`);
  }
  assert.equal(d.matrix['privacy-proof'].direct.usd, 400);
  assert.equal(d.matrix['rollup-state-proof'].guarded.count, 1);
  assert.equal(d.matrix.indirect.unaffected.uncounted, 1);
  assert.equal(d.matrix['membership-proof'].direct.uncounted, 1);
  assert.equal(d.matrix['membership-proof'].direct.usd, null);
  assert.equal(d.matrix['privacy-proof'].guarded.count, 0);
});

test('usage totals with no snapshot are null but keep their counts', () => {
  const d = buildDashboard(registry, null);
  assert.equal(d.usages['privacy-proof'].usd, null);
  assert.equal(d.usages['privacy-proof'].count, 1);
  assert.equal(d.usages['privacy-proof'].share, null);
  assert.equal(d.usages['privacy-proof'].noFigure, 'missing');
  assert.equal(d.usages['privacy-proof'].verifiers, 1);
});

test('usage verifiers: every row counted once, uncounted and completed ones included', () => {
  const d = buildDashboard(registry, fullSnapshot);
  const u = d.usages;
  // rollup/verifier (completed) and solo/prover.
  assert.equal(u['rollup-state-proof'].verifiers, 2);
  assert.equal(u.indirect.verifiers, 1);
  assert.equal(u['membership-proof'].verifiers, 1);
  assert.equal(u['bridge-proof'].verifiers, 0);
  // The other curve's verifier is not a row, so it is in no usage.
  const sum = USAGES.reduce((s, k) => s + u[k].verifiers, 0);
  assert.equal(sum, d.rows.length);
  assert.equal(sum, 6);
});

test('usage noFigure: why a usage has no value, never $0', () => {
  const d = buildDashboard(registry, fullSnapshot);
  const u = d.usages;
  assert.equal(u['privacy-proof'].noFigure, null);
  assert.equal(u['bls-signature'].noFigure, null, 'a stale reading is still a figure');
  // solo/prover has a source but no reading; rollup/verifier completed.
  assert.equal(u['rollup-state-proof'].noFigure, 'missing');
  // Not affected, or a loss that is not money: listed, never valued.
  assert.equal(u.indirect.noFigure, 'uncounted');
  assert.equal(u['membership-proof'].noFigure, 'uncounted');
  assert.equal(u['membership-proof'].usd, null);

  const other = buildDashboard(
    [
      project('done', [
        ver('v', { usage: 'bridge-proof', migration: { stage: 'completed', updatedAt: '2026-12-09' } }),
        ver('ids', { usage: 'bridge-proof', loss: identityLoss, exposure: { source: 'none' } }),
      ]),
      project('curated', [ver('login', { usage: 'login-proof', exposure: { source: 'none' } })]),
    ],
    snapshot({ 'done/v': 50, 'done/ids': 70 }),
  );
  // Counted, but its only counted verifier has migrated: not in the total.
  assert.equal(other.usages['bridge-proof'].noFigure, 'migrated');
  assert.equal(other.usages['bridge-proof'].usd, null);
  assert.equal(other.usages['bridge-proof'].verifiers, 2);
  // Counted and exposed, but no source: not tracked.
  assert.equal(other.usages['login-proof'].noFigure, 'untracked');
  // No verifiers at all.
  assert.equal(other.usages['privacy-proof'].noFigure, 'uncounted');
  assert.equal(other.usages['privacy-proof'].verifiers, 0);
});

// ------------------------------------------------- components, links, tree

/**
 * A shared zkVM (with its own setup) and an aggregation layer built on it;
 * a verifier that depends on another verifier as well as the zkVM; a
 * verifier with its own setup; one with none; and a dependsOn cycle.
 */
const components: Component[] = [
  comp('zkvm', { trustedSetup: 'ignition' }),
  comp('agg', { uses: ['zkvm'] }),
  comp('elsewhere', { curve: 'bls12-381' }),
];
const graph: Project[] = [
  project('l2a', [ver('proof', { impact: 'guarded', trustedSetup: 'ignition', uses: ['zkvm'] })]),
  project('l2b', [
    ver('proof', { impact: 'guarded', trustedSetup: 'ignition', uses: ['zkvm'], dependsOn: ['l2a/proof'] }),
  ]),
  project('l2c', [ver('proof', { impact: 'guarded', uses: ['agg'] })]),
  project('solo', [ver('verifier', { impact: 'direct', trustedSetup: 'own' })]),
  project('sigs', [ver('bls', { impact: 'guarded', usage: 'bls-signature' })]),
  project('loop', [
    ver('x', { impact: 'direct', dependsOn: ['loop/y'] }),
    ver('y', { impact: 'direct', dependsOn: ['loop/x'] }),
  ]),
];
const graphSnap = snapshot({
  'l2a/proof': 100,
  'l2b/proof': 50,
  'l2c/proof': 7,
  'solo/verifier': 30,
  'sigs/bls': 20,
  'loop/x': 5,
  'loop/y': 4,
});

const flatten = (n: TreeNode): TreeNode[] => [n, ...n.children.flatMap(flatten)];

test('components: users include those reached through another component; USD counts each once', () => {
  const rows = buildRows(graph, graphSnap);
  const summaries = componentSummaries(rows, components);
  // Only components on the rows' curve.
  assert.deepEqual(summaries.map((s) => s.component.id), ['zkvm', 'agg']);
  const zkvm = summaries[0]!;
  assert.deepEqual(zkvm.directUsers.map((r) => r.key), ['l2a/proof', 'l2b/proof']);
  assert.deepEqual(zkvm.users.map((r) => r.key), ['l2a/proof', 'l2b/proof', 'l2c/proof']);
  assert.deepEqual(zkvm.usedByComponents.map((c) => c.id), ['agg']);
  assert.deepEqual(zkvm.builtOn, []);
  assert.equal(zkvm.total.usd, 157);
  assert.equal(zkvm.total.count, 3);
  const agg = summaries[1]!;
  assert.deepEqual(agg.builtOn.map((c) => c.id), ['zkvm']);
  assert.deepEqual(agg.users.map((r) => r.key), ['l2c/proof']);
  assert.equal(agg.total.usd, 7);
  // The dashboard carries the same summaries.
  const d = buildDashboard(graph, graphSnap, { components });
  assert.deepEqual(d.components.map((s) => [s.component.id, s.total.usd]), [
    ['zkvm', 157],
    ['agg', 7],
  ]);
});

test('components: uncounted and completed users are listed but not summed', () => {
  const reg = [
    project('a', [ver('x', { uses: ['kit'] })]),
    project('b', [ver('id', { uses: ['kit'], loss: identityLoss, exposure: { source: 'none' } })]),
    project('c', [ver('done', { uses: ['kit'], migration: { stage: 'completed', updatedAt: '2026-12-09' } })]),
    project('d', [ver('other', {})]),
  ];
  const [kit] = componentSummaries(buildRows(reg, snapshot({ 'a/x': 10, 'b/id': 99, 'c/done': 5, 'd/other': 1 })), [
    comp('kit'),
  ]);
  assert.deepEqual(kit!.users.map((r) => r.key), ['a/x', 'c/done', 'b/id']);
  assert.deepEqual(kit!.projects.map((p) => p.id), ['a', 'c', 'b']);
  assert.equal(kit!.total.usd, 10);
  assert.equal(kit!.total.count, 1);
  // A component nobody uses still gets a summary, with nothing in it.
  const [unused] = componentSummaries(buildRows(reg, null), [comp('unused')]);
  assert.deepEqual(unused!.users, []);
  assert.equal(unused!.total.usd, null);
});

test('component groups: kinds in schema order, largest value first, no figure last, empty kinds kept', () => {
  const reg = [
    project('a', [ver('x', { uses: ['small'] })]),
    project('b', [ver('y', { uses: ['big'] })]),
  ];
  const summaries = componentSummaries(buildRows(reg, snapshot({ 'a/x': 5, 'b/y': 50 })), [
    comp('unused-b', { name: 'Beta' }),
    comp('small'),
    comp('unused-a', { name: 'Alpha' }),
    comp('big'),
  ]);
  const groups = componentGroups(summaries);
  assert.deepEqual(groups.map((g) => g.kind), ['proof-system', 'signing-keys']);
  assert.deepEqual(groups[0]!.summaries.map((s) => s.component.id), ['big', 'small', 'unused-a', 'unused-b']);
  assert.deepEqual(groups[1]!.summaries, []);
  // Sorting does not reorder the input.
  assert.deepEqual(summaries.map((s) => s.component.id), ['unused-b', 'small', 'unused-a', 'big']);

  const keys = componentGroups(componentSummaries([], [comp('quorum', { kind: 'signing-keys' })]));
  assert.deepEqual(keys[1]!.summaries.map((s) => s.component.id), ['quorum']);
});

test('trusted setups: a verifier belongs to the setup of a component it is built on', () => {
  const groups = groupByTrustedSetup(buildRows(graph, graphSnap), components);
  const ignition = groups.find((g) => g.id === 'ignition')!;
  assert.deepEqual(ignition.rows.map((r) => r.key), ['l2a/proof', 'l2b/proof', 'l2c/proof']);
  assert.deepEqual(ignition.components.map((c) => c.id), ['zkvm', 'agg']);
  assert.equal(ignition.usd, 157);
  assert.equal(ignition.shared, true);
  assert.deepEqual(groups.map((g) => g.id), ['ignition', 'own']);
});

test('tree: curve -> setup -> shared component -> verifiers built on it', () => {
  const tree = buildTree(buildRows(graph, graphSnap), components);
  assert.equal(tree.kind, 'curve');
  assert.equal(tree.id, 'bn254');
  const ignition = tree.children.find((c) => c.id === 'ignition')!;
  assert.deepEqual(ignition.children.map((c) => [c.kind, c.id]), [['component', 'zkvm']]);
  const zkvm = ignition.children[0]!;
  // The component holds nothing itself but carries what is built on it.
  assert.equal(zkvm.usd, 157);
  assert.equal(zkvm.count, 3);
  assert.deepEqual(zkvm.children.map((c) => [c.kind, c.id, c.ref]), [
    ['verifier', 'l2a/proof', false],
    ['verifier', 'l2b/proof', true],
    ['component', 'agg', false],
  ]);
  const agg = zkvm.children[2]!;
  assert.deepEqual(agg.children.map((c) => c.id), ['l2c/proof']);
  assert.equal(agg.usd, 7);
  // l2b has two parents: drawn in full once, as a reference elsewhere.
  const l2b = flatten(tree).filter((n) => n.id === 'l2b/proof');
  assert.deepEqual(l2b.map((n) => n.ref).sort(), [false, true]);
  // Components on another curve are left out; the no-setup group is last.
  assert.ok(!flatten(tree).some((n) => n.id === 'elsewhere'));
  assert.equal(tree.children.at(-1)?.id, NO_SETUP);
});

test('tree: totals count each verifier once; root equals the headline', () => {
  const rows = buildRows(graph, graphSnap);
  const tree = buildTree(rows, components);
  const d = buildDashboard(graph, graphSnap, { components });
  assert.equal(tree.usd, d.headline.usd);
  assert.equal(tree.usd, 100 + 50 + 7 + 30 + 20 + 5 + 4);
  assert.equal(tree.count, rows.length);
  const l2a = flatten(tree).find((n) => n.id === 'l2a/proof' && !n.ref)!;
  assert.equal(l2a.usd, 150); // itself + l2b beneath it
});

test('tree: a dependsOn cycle terminates and every verifier is placed', () => {
  const tree = buildTree(buildRows(graph, graphSnap), components);
  const placed = new Set(flatten(tree).filter((n) => n.kind === 'verifier' && !n.ref).map((n) => n.id));
  assert.ok(placed.has('loop/x') && placed.has('loop/y'));
  assert.equal(placed.size, 7);
  const x = flatten(tree).filter((n) => n.id === 'loop/x');
  assert.equal(x.filter((n) => !n.ref).length, 1);
});

test('links ignore unknown keys and self references', () => {
  const reg = [
    project('p', [
      ver('a', { dependsOn: ['p/a', 'nope/missing'], uses: ['nope'] }),
      ver('b', { dependsOn: ['p/a'], uses: ['kit'] }),
    ]),
  ];
  const links = verifierLinks(buildRows(reg, null), [comp('kit')]);
  assert.deepEqual(links.get('p/a')!.parents, []);
  assert.deepEqual(links.get('p/a')!.components, []);
  assert.deepEqual(links.get('p/a')!.children.map((r) => r.key), ['p/b']);
  assert.deepEqual(links.get('p/b')!.parents.map((r) => r.key), ['p/a']);
  assert.deepEqual(links.get('p/b')!.components.map((c) => c.id), ['kit']);
  const tree = buildTree(buildRows(reg, null));
  assert.equal(tree.usd, null);
  assert.equal(tree.count, 2);
});

test('tree: empty registry', () => {
  const tree = buildTree([]);
  assert.deepEqual(tree.children, []);
  assert.equal(tree.usd, null);
  assert.equal(tree.count, 0);
});

// ---------------------------------------------------------- project rollup

test('projects: level is the worst counted impact; no counted row is non-tvl', () => {
  const d = buildDashboard(registry, fullSnapshot);
  const list = projectSummaries(d);
  assert.deepEqual(
    list.map((p) => [p.project.id, p.level]),
    [
      ['mixer', 'direct'],
      ['rollup', 'guarded'],
      ['solo', 'guarded'],
      // Directly affected, but its loss is identity: nothing counted.
      ['people', 'non-tvl'],
    ],
  );
  const rollup = list.find((p) => p.project.id === 'rollup')!;
  // Rows on other curves are left out; uncounted rows stay listed.
  assert.deepEqual(
    rollup.rows.map((r) => r.verifier.id),
    ['verifier', 'bridge-sigs', 'precompile'],
  );
  assert.deepEqual(rollup.usages, ['rollup-state-proof', 'bls-signature', 'indirect']);
  assert.equal(rollup.category, 'other');
  assert.equal(rollup.countedCount, 2);
});

test('projects: a direct row anywhere makes the project direct, even beside guarded ones', () => {
  const reg = [project('mixed', [ver('a', { impact: 'guarded' }), ver('b', { impact: 'direct' })])];
  const [p] = projectSummaries(buildDashboard(reg, snapshot({ 'mixed/a': 5, 'mixed/b': 1 })));
  assert.equal(p!.level, 'direct');
  assert.equal(p!.usd, 6);
});

test('projects: USD sums exposed rows only, null without a reading, and adds up to the headline', () => {
  const d = buildDashboard(registry, fullSnapshot);
  const list = projectSummaries(d);
  const usd = Object.fromEntries(list.map((p) => [p.project.id, p.usd]));
  // rollup: completed migration (300) left out, stale bridge-sigs (100) in.
  assert.deepEqual(usd, { mixer: 400, rollup: 100, solo: null, people: null });
  assert.equal(list.find((p) => p.project.id === 'rollup')!.stale, 1);
  assert.equal(list.find((p) => p.project.id === 'solo')!.missing, 1);
  assert.equal(
    list.reduce((s, p) => s + (p.usd ?? 0), 0),
    d.headline.usd,
  );
  assert.ok(projectSummaries(buildDashboard(registry, null)).every((p) => p.usd === null));
});

test('projects: sort by level, then USD descending with null last, then name', () => {
  const reg = [
    project('b', [ver('x', { impact: 'guarded' })], 'Beta'),
    project('a', [ver('x', { impact: 'guarded' })], 'Alpha'),
    project('c', [ver('x', { impact: 'guarded' })], 'Gamma'),
    project('d', [ver('x', { impact: 'direct' })], 'Delta'),
    project('e', [ver('x', { impact: 'unaffected', usage: 'indirect', exposure: { source: 'none' } })], 'Eps'),
  ];
  const list = projectSummaries(buildDashboard(reg, snapshot({ 'c/x': 10, 'd/x': 1 })));
  assert.deepEqual(
    list.map((p) => p.project.id),
    ['d', 'c', 'a', 'b', 'e'],
  );
});

test('projects: immutable overlay and the least advanced known stage', () => {
  const reg = [
    project('p', [
      ver('old', { upgradeability: 'immutable', migration: { stage: 'acknowledged', updatedAt: '2026-12-09' } }),
      ver('new', { migration: { stage: 'testnet', updatedAt: '2026-12-09' } }),
      ver('unk', { migration: { stage: 'unknown', updatedAt: '2026-12-09' } }),
      // Uncounted rows do not set the stage when counted ones exist.
      ver('id', { loss: identityLoss, migration: { stage: 'no-response', updatedAt: '2026-12-09' } }),
    ]),
    project('q', [ver('u', { migration: { stage: 'unknown', updatedAt: '2026-12-09' } })]),
    project('r', [ver('i', { loss: identityLoss, upgradeability: 'immutable', migration: { stage: 'audited', updatedAt: '2026-12-09' } })]),
  ];
  const list = projectSummaries(buildDashboard(reg, null));
  const by = Object.fromEntries(list.map((p) => [p.project.id, p]));
  assert.equal(by.p!.stageIndex, 1);
  assert.equal(by.p!.immutable, true);
  assert.equal(by.p!.immutableCount, 1);
  assert.equal(by.q!.stageIndex, -1);
  // No counted row: stage from all rows; an immutable uncounted row is no overlay.
  assert.equal(by.r!.level, 'non-tvl');
  assert.equal(by.r!.stageIndex, 4);
  assert.equal(by.r!.immutable, false);
});

test('risk counts: projects per level, immutable overlapping', () => {
  const counts = riskCounts(projectSummaries(buildDashboard(registry, fullSnapshot)));
  assert.deepEqual(counts, { direct: 1, guarded: 2, 'non-tvl': 1, immutable: 1 });
  assert.deepEqual(riskCounts([]), { direct: 0, guarded: 0, 'non-tvl': 0, immutable: 0 });
});
