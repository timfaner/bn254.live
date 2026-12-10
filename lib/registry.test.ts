/** Run with: npx tsx --test lib/registry.test.ts */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Component, Project, Verifier } from '../schema/registry';
import { loadRegistry, validateRegistry, type Registry } from './registry';

// ---------------------------------------------------------------- fixtures

function ver(id: string, over: Record<string, unknown> = {}): Verifier {
  return Verifier.parse({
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
    upgradeability: 'upgradeable',
    migration: { stage: 'no-response', updatedAt: '2026-12-09' },
    exposure: { source: 'l2beat', key: id },
    evidence: [{ title: 'e', url: 'https://example.org' }],
    ...over,
  });
}

function comp(id: string, over: Record<string, unknown> = {}): Component {
  return Component.parse({
    id,
    name: id,
    kind: 'proof-system',
    curve: 'bn254',
    summary: 's',
    upgradeability: 'unknown',
    migration: { stage: 'no-response', updatedAt: '2026-12-09' },
    evidence: [{ title: 'e', url: 'https://example.org' }],
    ...over,
  });
}

const project = (id: string, verifiers: Verifier[]): Project =>
  Project.parse({ id, name: id, category: 'rollup', verifiers });

/** A valid registry; each test breaks one thing. */
function base(): Registry {
  return {
    setups: [{ id: 'ceremony', name: 'Ceremony' }],
    components: [comp('zkvm', { trustedSetup: 'ceremony' }), comp('agg', { uses: ['zkvm'] })],
    projects: [
      project('rollup', [ver('proof', { uses: ['zkvm'] })]),
      project('app', [ver('portal', { uses: ['agg'], dependsOn: ['rollup/proof'] })]),
    ],
  };
}

const messages = (r: Registry) => validateRegistry(r).map((i) => `${i.file}: ${i.message}`);

// ------------------------------------------------------------------- tests

test('a valid registry has no issues', () => {
  assert.deepEqual(messages(base()), []);
});

test('the registry on disk is valid', () => {
  const { issues, components, projects } = loadRegistry();
  assert.deepEqual(issues, []);
  assert.ok(components.length > 0);
  assert.ok(projects.length > 0);
});

test('uses must name an existing component', () => {
  const r = base();
  r.projects[0] = project('rollup', [ver('proof', { uses: ['zkvm', 'sp1'] })]);
  assert.deepEqual(messages(r), ['rollup.yaml: proof: uses unknown component "sp1"']);
});

test('uses cannot name a project or a verifier key', () => {
  const r = base();
  r.projects[0] = project('rollup', [ver('proof', { uses: ['app'] })]);
  assert.deepEqual(messages(r), ['rollup.yaml: proof: uses unknown component "app"']);
  // A verifier key is not even a valid component id.
  assert.throws(() => ver('proof', { uses: ['rollup/proof'] }));
});

test("a component's uses must name other existing components, without cycles", () => {
  const r = base();
  r.components = [
    comp('zkvm', { trustedSetup: 'ceremony', uses: ['zkvm', 'missing'] }),
    comp('agg', { uses: ['zkvm', 'wrap'] }),
    comp('wrap', { uses: ['agg'] }),
  ];
  assert.deepEqual(messages(r), [
    'components/zkvm.yaml: uses itself',
    'components/zkvm.yaml: uses unknown component "missing"',
    // Reported in the file whose `uses` closes the cycle.
    'components/wrap.yaml: uses forms a cycle: agg -> wrap -> agg',
  ]);
});

test('component ids must be unique and must not collide with project ids', () => {
  const r = base();
  r.components.push(comp('rollup'), comp('agg'));
  assert.deepEqual(messages(r), [
    'components/rollup.yaml: component id "rollup" is also a project id',
    'components/agg.yaml: duplicate component id "agg"',
  ]);
});

test('a shared upgrade path needs the contract it runs through', () => {
  const r = base();
  const gateway = { chain: 'ethereum', address: '0x' + 'a'.repeat(40), label: 'gateway' };
  r.components.push(
    comp('routed', { upgradePath: 'shared', contracts: [gateway] }),
    comp('own-copies', { upgradePath: 'independent' }),
    comp('bare', { upgradePath: 'shared' }),
  );
  assert.deepEqual(messages(r), [
    'components/bare.yaml: upgradePath shared needs the contract it runs through in contracts',
  ]);
  assert.throws(() => comp('typo', { upgradePath: 'gateway' }));
});

test('dependsOn must name another existing verifier', () => {
  const r = base();
  r.projects[1] = project('app', [ver('portal', { dependsOn: ['app/portal', 'rollup/missing'] })]);
  assert.deepEqual(messages(r), [
    'app.yaml: portal: dependsOn itself',
    'app.yaml: portal: dependsOn unknown verifier "rollup/missing"',
  ]);
});

test('impact unaffected requires exposure.source none', () => {
  const r = base();
  r.projects[1] = project('app', [ver('portal', { impact: 'unaffected' })]);
  assert.deepEqual(messages(r), ['app.yaml: portal: impact unaffected must use exposure.source: none']);
  r.projects[1] = project('app', [ver('portal', { impact: 'unaffected', exposure: { source: 'none' } })]);
  assert.deepEqual(messages(r), []);
});

test('impact direct cannot have a safeguard that is independent of the curve and acts before the loss', () => {
  const r = base();
  const mitigation = (over: Record<string, unknown>) => ({ type: 'permissioned-prover', note: 'n', ...over });
  const withMitigation = (over: Record<string, unknown>) =>
    project('app', [ver('portal', { impact: 'direct', mitigations: [mitigation(over)] })]);
  r.projects[1] = withMitigation({ independentOfCurve: true, actsBeforeLoss: true });
  assert.deepEqual(messages(r), [
    'app.yaml: portal: impact direct, but mitigation "permissioned-prover" is independent of the curve and acts before the loss (that makes it guarded)',
  ]);
  // One criterion failing, or not assessed, is fine.
  for (const over of [{ independentOfCurve: true, actsBeforeLoss: false }, { independentOfCurve: true }, {}]) {
    r.projects[1] = withMitigation(over);
    assert.deepEqual(messages(r), []);
  }
});

test('trusted setups must be listed, and every listed setup used by a verifier or a component', () => {
  const r = base();
  r.components[0] = comp('zkvm', { trustedSetup: 'other' });
  assert.deepEqual(messages(r), [
    'components/zkvm.yaml: trustedSetup "other" is not listed in registry/setups.yaml',
    'setups.yaml: setup "ceremony" is not used by any verifier or component',
  ]);
  // Used by a verifier only is enough.
  r.components[0] = comp('zkvm');
  r.projects[0] = project('rollup', [ver('proof', { trustedSetup: 'ceremony' })]);
  assert.deepEqual(messages(r), []);
});

test('exposure sources need what their collector reads', () => {
  const r = base();
  r.projects[0] = project('rollup', [ver('proof', { exposure: { source: 'manual' }, uses: ['zkvm'] })]);
  r.projects[1] = project('app', [ver('portal', { exposure: { source: 'defillama' } })]);
  assert.deepEqual(messages(r), [
    'rollup.yaml: proof: exposure.source manual needs usd',
    'app.yaml: portal: exposure.source defillama needs key',
  ]);
});

test('contract addresses follow their chain: EVM hex by default, base58 on Solana', () => {
  const at = (chain: string, address: string) => () => ver('v', { contracts: [{ chain, address }] });
  assert.doesNotThrow(at('ethereum', '0xc3c6dDDAc8829b233Dc6536Ec024775a57b0AF2A'));
  assert.doesNotThrow(at('gnosis', '0xDF3A408c53E5078af6e8fb2A85088D46Ee09A61b'));
  assert.doesNotThrow(at('solana', '9fhQBbumKEFuXtMBDw8AaQyAjCorLGJQiS3skWZdQyQD'));
  // A Solana address on an EVM chain, an EVM address on Solana, and a short hex address all fail.
  assert.throws(at('ethereum', '9fhQBbumKEFuXtMBDw8AaQyAjCorLGJQiS3skWZdQyQD'));
  assert.throws(at('solana', '0xc3c6dDDAc8829b233Dc6536Ec024775a57b0AF2A'));
  assert.throws(at('base', '0x1'));
  // No contracts at all is valid (chain-native or off-chain verifiers).
  assert.doesNotThrow(() => ver('v', { location: 'chain-native', contracts: [] }));
});
