/** Run with: npx tsx --test lib/stack.test.ts */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Project, Verifier } from '../schema/registry';
import type { Snapshot } from '../schema/snapshot';
import { buildRows } from './aggregate';
import { byLocation, byProofSystem, chainCounts, groupApps, projectStacks, proofSystemKeys, rowLevel } from './stack';

function ver(id: string, over: Partial<Verifier> = {}): Verifier {
  return {
    id,
    name: id,
    curve: 'bn254',
    usage: 'privacy-proof',
    impact: 'direct',
    summary: 's',
    impactRationale: 'r',
    loss: { summary: 'l', kind: 'custody-funds', owner: 'project-custody' },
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
const project = (id: string, verifiers: Verifier[]): Project => ({ id, name: id, category: 'other', verifiers });
const eth = (address: string) => ({ chain: 'ethereum', address });
const A1 = '0x' + '1'.repeat(40);

const projects = [
  project('pool', [ver('v1', { proofSystem: 'groth16', contracts: [eth(A1)] }), ver('v2', { proofSystem: 'groth16' })]),
  project('rollup', [
    ver('l1', {
      impact: 'guarded',
      proofSystem: 'plonk, fflonk (wrapping Boojum)',
      contracts: [eth(A1), { chain: 'base', address: A1 }],
    }),
  ]),
  project('id', [
    ver('members', {
      proofSystem: 'groth16 (Semaphore)',
      loss: { summary: 'l', kind: 'identity', owner: 'downstream-apps' },
      exposure: { source: 'none' },
    }),
  ]),
  project('login', [ver('auth', { location: 'chain-native', exposure: { source: 'none' } })]),
];
const reading = (usd: number) => ({ usd, source: 'defillama', asOf: '2026-12-09T12:00:00.000Z', stale: false });
const snapshot: Snapshot = {
  version: 1,
  takenAt: '2026-12-09T12:00:00.000Z',
  collectors: {},
  exposures: { 'pool/v1': reading(100), 'pool/v2': reading(50), 'rollup/l1': reading(1000) },
};
const rows = buildRows(projects, snapshot);

test('proof-system keys: notes dropped, several keys split, each once', () => {
  assert.deepEqual(proofSystemKeys('groth16'), ['groth16']);
  assert.deepEqual(proofSystemKeys('plonk, fflonk (wrapping Boojum)'), ['plonk', 'fflonk']);
  assert.deepEqual(proofSystemKeys('plonk (SP1), groth16 (RISC Zero)'), ['plonk', 'groth16']);
  assert.deepEqual(proofSystemKeys('plonk (a, b)'), ['plonk']);
  assert.deepEqual(proofSystemKeys('groth16, groth16'), ['groth16']);
  assert.deepEqual(proofSystemKeys(undefined), []);
});

test('row level: impact when counted, else non-tvl', () => {
  const level = Object.fromEntries(rows.map((r) => [r.key, rowLevel(r)]));
  assert.deepEqual(level, { 'pool/v1': 'direct', 'pool/v2': 'direct', 'rollup/l1': 'guarded', 'id/members': 'non-tvl', 'login/auth': 'direct' });
});

test('by proof system: a verifier with two keys is in both; values follow the headline rules', () => {
  const groups = byProofSystem(rows);
  assert.deepEqual(
    groups.map((g) => [g.key, g.rows.length, g.apps.map((a) => a.project.id), g.total.usd]),
    [
      ['fflonk', 1, ['rollup'], 1000],
      ['plonk', 1, ['rollup'], 1000],
      ['groth16', 3, ['pool', 'id'], 150],
    ],
  );
  // The identity verifier is listed but holds nothing; a row without a proof system is in no group.
  const groth = groups.find((g) => g.key === 'groth16')!;
  assert.equal(groth.apps.find((a) => a.project.id === 'id')!.level, 'non-tvl');
  assert.equal(groth.apps.find((a) => a.project.id === 'pool')!.usd, 150);
  assert.ok(!groups.some((g) => g.rows.some((r) => r.key === 'login/auth')));
});

test('by location: schema order, empty locations left out, untracked rows give no figure', () => {
  const groups = byLocation(rows);
  assert.deepEqual(
    groups.map((g) => [g.key, g.rows.length, g.total.usd]),
    [
      ['evm-contract', 4, 1150],
      ['chain-native', 1, null],
    ],
  );
});

test('group apps: one summary per project over its rows in the group only', () => {
  const apps = groupApps(rows.filter((r) => r.key !== 'pool/v2'));
  assert.deepEqual(
    apps.map((a) => [a.project.id, a.level, a.usd, a.rows.length]),
    [
      ['pool', 'direct', 100, 1],
      ['login', 'direct', null, 1],
      ['rollup', 'guarded', 1000, 1],
      ['id', 'non-tvl', null, 1],
    ],
  );
});

test('chain counts: each verifier once per chain, most first', () => {
  assert.deepEqual(chainCounts(rows), [
    { chain: 'ethereum', count: 2 },
    { chain: 'base', count: 1 },
  ]);
});

test('project stacks: components, setups and proof systems per project, most shared first', () => {
  const comp = { id: 'zkvm', name: 'zkVM' } as unknown as Parameters<typeof projectStacks>[1][number]['component'];
  const P = (id: string) => projects.find((p) => p.id === id)!;
  const stacks = projectStacks(rows, [{ component: comp, projects: [P('rollup')] }], [
    { id: 'ceremony', projects: [P('pool'), P('rollup')] },
  ]);
  assert.deepEqual(stacks.get('pool'), [
    { kind: 'trusted-setup', key: 'ceremony', projects: 2 },
    { kind: 'proof-system', key: 'groth16', projects: 2 },
  ]);
  assert.deepEqual(
    stacks.get('rollup')!.map((i) => `${i.kind}:${i.key}:${i.projects}`),
    ['component:zkvm:1', 'trusted-setup:ceremony:2', 'proof-system:fflonk:1', 'proof-system:plonk:1'],
  );
  assert.ok(!stacks.has('login'));
});
