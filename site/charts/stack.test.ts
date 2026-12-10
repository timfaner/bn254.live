/** Run with: npx tsx --test lib/*.test.ts site/charts/*.test.ts */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Component, Project, Verifier } from '../../schema/registry';
import type { Snapshot } from '../../schema/snapshot';
import { buildRows, verifierLinks } from '../../lib/aggregate';
import { archetypes, downstream, guardsOf, layerCount, stackModel } from './stack';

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
    proofSystem: 'plonk',
    trustedSetup: 'ignition',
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

const project = (id: string, verifiers: Verifier[]): Project => ({ id, name: id, category: 'other', verifiers });

const comp = (id: string): Component => ({
  id,
  name: id,
  kind: 'proof-system',
  curve: 'bn254',
  summary: 's',
  uses: [],
  contracts: [],
  upgradeability: 'unknown',
  migration: { stage: 'no-response', updatedAt: '2026-12-09' },
  evidence: [{ title: 'source', url: 'https://example.org' }],
});

const components = [comp('zkvm'), comp('prover')];

const registry: Project[] = [
  project('mixer', [
    ver('pool', {
      impact: 'direct',
      usage: 'privacy-proof',
      upgradeability: 'immutable',
      proofSystem: 'groth16',
      trustedSetup: undefined,
      mitigations: [{ type: 'pausable', note: 'limits losses' }],
    }),
  ]),
  project('rollup', [
    ver('verifier', {
      uses: ['zkvm', 'prover'],
      mitigations: [
        { type: 'permissioned-prover', note: 'a' },
        { type: 'exit-delay', note: 'b' },
        { type: 'multi-proof', note: 'c' },
      ],
      migration: { stage: 'plan-announced', target: 'stark', updatedAt: '2026-12-09' },
    }),
  ]),
  project('small', [ver('verifier', { uses: ['zkvm'], mitigations: [{ type: 'exit-delay', note: 'd' }] })]),
  project('portal', [
    ver('app', {
      uses: ['zkvm'],
      dependsOn: ['rollup/verifier'],
      mitigations: [{ type: 'co-signature', note: 'enclave' }],
    }),
  ]),
  project('restaking', [
    ver('bls', {
      usage: 'bls-signature',
      checks: 'signature',
      proofSystem: 'bls',
      trustedSetup: undefined,
      exposure: { source: 'none' },
    }),
  ]),
  project('done', [
    ver('verifier', { migration: { stage: 'completed', target: 'stark', updatedAt: '2026-12-09' }, mitigations: [{ type: 'pausable', note: 'e' }] }),
  ]),
  project('people', [
    ver('id', {
      impact: 'direct',
      usage: 'membership-proof',
      loss: { summary: 'l', kind: 'identity', owner: 'downstream-apps' },
      exposure: { source: 'none' },
    }),
  ]),
  project('scalar', [ver('hash', { impact: 'unaffected', usage: 'indirect', exposure: { source: 'none' } })]),
];

const snapshot: Snapshot = {
  version: 1,
  takenAt: '2026-12-09T12:00:00.000Z',
  collectors: {},
  exposures: Object.fromEntries(
    Object.entries({ 'mixer/pool': 400, 'rollup/verifier': 2000, 'small/verifier': 50, 'portal/app': 30, 'done/verifier': 70 }).map(
      ([k, usd]) => [k, { usd, stale: false, source: 'l2beat', asOf: '2026-12-09T12:00:00.000Z' }],
    ),
  ),
};

const rows = buildRows(registry, snapshot);
const links = verifierLinks(rows, components);
const row = (key: string) => rows.find((r) => r.key === key)!;
const model = (key: string) => stackModel(row(key), links);

test('stack: proof column is curve, setup, proof system, component, then the verifier, funds on top', () => {
  const m = model('small/verifier');
  assert.deepEqual(
    m.rows.map((r) => r.map((b) => b.role)),
    [['curve'], ['setup'], ['proof'], ['component'], ['self']],
  );
  assert.equal(m.rows[0]![0]!.value, 'bn254');
  assert.equal(m.rows[1]![0]!.value, 'ignition');
  assert.equal(m.rows[3]![0]!.value, 'zkvm');
  assert.equal(m.rows.at(-1)![0]!.value, 'small/verifier');
  assert.deepEqual(m.top, { kind: 'funds', usd: 50, reliedOn: null });
  assert.equal(layerCount(m), 6);
});

test('stack: two components stand side by side in one row, in registry order', () => {
  const m = model('rollup/verifier');
  const upstream = m.rows.find((r) => r[0]!.role === 'component')!;
  assert.deepEqual(upstream.map((b) => b.value), ['zkvm', 'prover']);
  assert.equal(m.rows.length, 5);
});

test('stack: components and parent verifiers share the upstream row; a parent shows what relies on it', () => {
  const m = model('portal/app');
  assert.deepEqual(m.rows[3], [
    { role: 'component', value: 'zkvm' },
    { role: 'parent', value: 'rollup/verifier' },
  ]);
  assert.deepEqual(model('rollup/verifier').top.reliedOn, { count: 1, usd: 30 });
});

test('stack: guarded with several mitigations stands them all beside the column', () => {
  const m = model('rollup/verifier');
  assert.deepEqual(m.safeguards.map((s) => s.type), ['permissioned-prover', 'exit-delay', 'multi-proof']);
  assert.equal(m.emptySlot, false);
  assert.deepEqual(m.other, []);
  assert.deepEqual(m.ghost, { target: 'stark', stage: 'plan-announced' });
});

test('stack: directly affected shows an empty slot; recorded measures are not counted as safeguards', () => {
  const m = model('mixer/pool');
  assert.equal(m.impact, 'direct');
  assert.deepEqual(m.safeguards, []);
  assert.equal(m.emptySlot, true);
  assert.deepEqual(m.other.map((o) => o.type), ['pausable']);
  assert.equal(m.locked, true);
  assert.equal(m.ghost, null);
  // No trusted setup recorded: the brick is still drawn, with no value.
  assert.deepEqual(m.rows[1], [{ role: 'setup', value: null }]);
});

test('stack: BLS signatures swap setup and proof system for keys', () => {
  const m = model('restaking/bls');
  assert.equal(m.signature, true);
  assert.deepEqual(m.rows.map((r) => r[0]!.role), ['curve', 'keys', 'self']);
  assert.equal(m.emptySlot, true);
  assert.equal(m.top.kind, 'untracked');
});

test('stack: uncounted verifiers are marked; only an unaffected one gets no safeguard slot', () => {
  const identity = model('people/id');
  assert.equal(identity.top.kind, 'uncounted');
  assert.equal(identity.emptySlot, true);
  const scalar = model('scalar/hash');
  assert.equal(scalar.top.kind, 'uncounted');
  assert.equal(scalar.emptySlot, false);
  assert.deepEqual(scalar.safeguards, []);
});

test('stack: a completed migration has no ghost and is marked migrated', () => {
  const m = model('done/verifier');
  assert.equal(m.top.kind, 'migrated');
  assert.equal(m.ghost, null);
});

test('stack: downstream is transitive and cycle-safe', () => {
  const cyc = buildRows(
    [project('p', [ver('a', { dependsOn: ['p/b'] }), ver('b', { dependsOn: ['p/a'] }), ver('c', { dependsOn: ['p/b'] })])],
    null,
  );
  const l = verifierLinks(cyc);
  assert.deepEqual(downstream('p/a', l).map((r) => r.key).sort(), ['p/b', 'p/c']);
});

test('archetypes: the largest counted verifier per impact, only impacts present', () => {
  assert.deepEqual(archetypes(rows).map((r) => r.key), ['mixer/pool', 'rollup/verifier']);
  assert.deepEqual(archetypes(rows.filter((r) => r.impact !== 'direct')).map((r) => r.key), ['rollup/verifier']);
  assert.deepEqual(archetypes([]), []);
});

test('guards: the same rule without the column, for list markers', () => {
  for (const key of ['mixer/pool', 'rollup/verifier', 'restaking/bls', 'people/id', 'scalar/hash']) {
    const r = row(key);
    const m = model(key);
    assert.deepEqual(guardsOf(r.verifier, r.impact), { safeguards: m.safeguards, emptySlot: m.emptySlot, other: m.other });
  }
});
