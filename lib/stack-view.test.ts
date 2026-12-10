/** Run with: npx tsx --test lib/stack-view.test.ts */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Component, Project, Verifier } from '../schema/registry';
import type { Snapshot } from '../schema/snapshot';
import { buildRows, componentSummaries, groupByTrustedSetup } from './aggregate';
import { byLocation, byProofSystem, stackGroup } from './stack';
import {
  blockTier,
  compareBlocks,
  concentration,
  noFigureOf,
  shareRow,
  splitTiers,
  upgradeLeverage,
  upstreamStatus,
} from './stack-view';

function ver(id: string, over: Partial<Verifier> = {}): Verifier {
  return {
    id,
    name: id,
    curve: 'bn254',
    usage: 'rollup-state-proof',
    impact: 'guarded',
    summary: 's',
    impactRationale: 'r',
    loss: { summary: 'l', kind: 'custody-funds', owner: 'project-custody' },
    location: 'evm-contract',
    checks: 'proof',
    submitter: 'allowlist',
    status: 'live',
    proofRole: 'sole-gate',
    uses: [],
    dependsOn: [],
    contracts: [],
    mitigations: [],
    nonDefences: [],
    upgradeability: 'upgradeable',
    migration: { stage: 'no-response', updatedAt: '2026-12-09' },
    exposure: { source: 'l2beat', key: id },
    evidence: [{ title: 'source', url: 'https://example.org' }],
    ...over,
  };
}
const comp = (id: string, over: Partial<Component> = {}): Component => ({
  id,
  name: id,
  kind: 'proof-system',
  curve: 'bn254',
  summary: 's',
  uses: [],
  contracts: [],
  upgradeability: 'unknown',
  migration: { stage: 'plan-announced', updatedAt: '2026-12-08' },
  evidence: [{ title: 'e', url: 'https://example.org' }],
  ...over,
});
const project = (id: string, verifiers: Verifier[]): Project => ({ id, name: id, category: 'rollup', verifiers });
const nonTvl = { loss: { summary: 'l', kind: 'identity', owner: 'downstream-apps' }, exposure: { source: 'none' } } as const;

const components = [comp('zkvm', { trustedSetup: 'ceremony' }), comp('keys', { kind: 'signing-keys' })];
const projects = [
  project('big', [ver('v', { uses: ['zkvm'], proofSystem: 'plonk' })]),
  project('small', [ver('v', { uses: ['zkvm'], proofSystem: 'plonk' })]),
  project('pool', [ver('v', { trustedSetup: 'pool-setup', proofSystem: 'groth16' })]),
  project('both', [ver('v', { uses: ['zkvm', 'keys'], proofSystem: 'plonk, fflonk' })]),
  project('id', [ver('v', { ...nonTvl, proofSystem: 'groth16', location: 'chain-native' })]),
  project('untracked', [ver('v', { proofSystem: 'groth16' })]),
];
const reading = (usd: number) => ({ usd, source: 'l2beat', asOf: '2026-12-09T12:00:00.000Z', stale: false });
const snapshot: Snapshot = {
  version: 1,
  takenAt: '2026-12-09T12:00:00.000Z',
  collectors: {},
  exposures: { 'big/v': reading(1000), 'small/v': reading(10), 'pool/v': reading(300), 'both/v': reading(5) },
};
const rows = buildRows(projects, snapshot);
const summaries = componentSummaries(rows, components);
const setups = groupByTrustedSetup(rows, components);

test('blocks sort by value, then verifiers, then projects, then key', () => {
  const g = (key: string, keys: string[]) => stackGroup(key, rows.filter((r) => keys.includes(r.key)));
  const sorted = [
    g('a-nothing', ['id/v']),
    g('b-untracked-two', ['id/v', 'untracked/v']),
    g('c-small', ['small/v']),
    g('d-big', ['big/v']),
  ].sort(compareBlocks);
  assert.deepEqual(
    sorted.map((x) => x.key),
    ['d-big', 'c-small', 'b-untracked-two', 'a-nothing'],
  );
});

test('tier: shared by two projects with a value, or by three without, gets a full card', () => {
  const g = (keys: string[]) => stackGroup('x', rows.filter((r) => keys.includes(r.key)));
  assert.equal(blockTier(g(['big/v', 'small/v'])), 'major');
  assert.equal(blockTier(g(['pool/v'])), 'minor', 'one project, however large');
  assert.equal(blockTier(g(['id/v', 'untracked/v'])), 'minor', 'two projects, nothing in the total');
  assert.equal(blockTier(g(['id/v', 'untracked/v', 'both/v'])), 'major', 'three projects');
  assert.equal(blockTier(g([])), 'minor', 'unused');
  const zkvm = summaries.find((s) => s.component.id === 'zkvm')!;
  const tiers = splitTiers(summaries, (s) => stackGroup(s.component.id, s.users));
  assert.deepEqual(
    tiers.major.map((s) => s.component.id),
    ['zkvm'],
  );
  assert.deepEqual(
    tiers.minor.map((s) => s.component.id),
    ['keys'],
  );
  assert.equal(zkvm.projects.length, 3);
});

test('share row: each verifier once, in its only block, under several, or under none', () => {
  const groups = summaries.map((s) => ({ key: s.component.id, rows: s.users }));
  const row = shareRow(rows, groups);
  assert.deepEqual(row.slices, [{ key: 'zkvm', usd: 1010, verifiers: 2 }]);
  assert.deepEqual(row.several, { usd: 5, verifiers: 1 }, '"both" uses zkvm and keys');
  assert.deepEqual(row.none, { usd: 300, verifiers: 3 });
  assert.deepEqual(row.total, { usd: 1315, verifiers: 6 });
  // Parts add up, whatever the grouping.
  for (const grouping of [byProofSystem(rows), byLocation(rows), setups.map((s) => ({ key: s.id, rows: s.rows }))]) {
    const r = shareRow(rows, grouping);
    const parts = [...r.slices, r.several, r.none];
    assert.equal(parts.reduce((s, p) => s + p.verifiers, 0), rows.length);
    assert.equal(parts.reduce((s, p) => s + p.usd, 0), 1315);
  }
  const proofs = shareRow(rows, byProofSystem(rows));
  assert.deepEqual(
    proofs.slices.map((s) => [s.key, s.usd, s.verifiers]),
    [
      ['plonk', 1010, 2],
      ['groth16', 300, 3],
    ],
  );
  assert.deepEqual(proofs.several, { usd: 5, verifiers: 1 });
});

test('status slots: recorded for components, structural for setups and proof systems', () => {
  assert.equal(upgradeLeverage('component', comp('a', { upgradePath: 'shared' })), 'shared');
  assert.equal(upgradeLeverage('component', comp('a', { upgradePath: 'independent' })), 'independent');
  assert.equal(upgradeLeverage('component', comp('a')), 'not-recorded');
  assert.equal(upgradeLeverage('trusted-setup'), 'independent');
  assert.equal(upgradeLeverage('proof-system'), 'independent');
  assert.equal(upgradeLeverage('location'), 'not-applicable');
  assert.deepEqual(upstreamStatus('component', comp('a')), { stage: 'plan-announced', updatedAt: '2026-12-08' });
  for (const kind of ['trusted-setup', 'proof-system', 'location'] as const) {
    assert.equal(upstreamStatus(kind), 'not-applicable');
  }
});

test('concentration: blocks two or more projects share, and the largest', () => {
  const c = concentration(summaries, setups);
  // zkvm (big, small, both) and the ceremony under it; keys and pool-setup have one project each.
  assert.equal(c.blocks, 2);
  assert.equal(c.projects, 3);
  // Same value and projects: the id decides.
  assert.deepEqual(c.largest, { kind: 'trusted-setup', id: 'ceremony', usd: 1015, projects: 3 });
  assert.deepEqual(concentration([], []), { projects: 0, blocks: 0, largest: null });
});

test('no figure: non-TVL, migrated, untracked or missing', () => {
  const of = (...keys: string[]) => noFigureOf(rows.filter((r) => keys.includes(r.key)));
  assert.equal(of('big/v', 'id/v'), null);
  assert.equal(of('id/v'), 'uncounted');
  assert.equal(of(), 'uncounted');
  assert.equal(of('untracked/v', 'id/v'), 'missing', 'an l2beat source without a reading');
  const [untracked] = buildRows([project('u', [ver('v', { exposure: { source: 'none' } })])], snapshot);
  assert.equal(noFigureOf([untracked!]), 'untracked');
  const [done] = buildRows(
    [project('d', [ver('v', { migration: { stage: 'completed', updatedAt: '2026-12-09' } })])],
    snapshot,
  );
  assert.equal(noFigureOf([done!]), 'migrated');
});
