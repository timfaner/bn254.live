/** Run with: npx tsx --test lib/findings.test.ts */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Finding } from '../schema/findings';
import { currentEstimates, estimateWindow } from './findings';

function finding(id: string, date: string, review: Finding['review'], securityBits?: number, curve = 'bn254'): Finding {
  return {
    id,
    curve: curve as Finding['curve'],
    date,
    kind: 'statement',
    title: id,
    summary: id,
    review,
    banner: false,
    sources: [{ title: 's', url: 'https://example.org' }],
    ...(securityBits !== undefined ? { securityBits } : {}),
  };
}

const findings: Finding[] = [
  finding('old-reviewed', '2017-04-18', 'reviewed', 100),
  finding('old-claim', '2020-06-01', 'unreviewed', 80),
  finding('no-bits', '2026-11-08', 'preprint'),
  finding('recent-reviewed', '2026-11-16', 'reviewed', 100),
  finding('claim-a', '2026-12-03', 'unreviewed', 79),
  finding('disputed', '2026-12-06', 'disputed', 78),
  finding('preprint', '2026-12-07', 'preprint', 76),
  finding('other-curve', '2026-12-08', 'unreviewed', 60, 'bls12-381'),
  finding('same-day-1', '2026-12-09', 'unreviewed', 68),
  finding('same-day-2', '2026-12-09', 'unreviewed', 68),
];
const ids = (fs: readonly Finding[]) => fs.map((f) => f.id);

test('estimate window: claims and reviewed estimates in the window, oldest first', () => {
  const w = estimateWindow(findings, 'bn254', '2026-11-04', '2026-12-09');
  assert.equal(w.from, '2026-11-04');
  assert.equal(w.to, '2026-12-09');
  assert.deepEqual(ids(w.reviewed), ['recent-reviewed']);
  assert.deepEqual(ids(w.claims), ['claim-a', 'disputed', 'preprint', 'same-day-1', 'same-day-2']);
  // The line still starts at the left edge, from the last reviewed estimate before the window.
  assert.equal(w.carried?.id, 'old-reviewed');
});

test('estimate window: a reviewed estimate that slid out of the window is carried in', () => {
  const w = estimateWindow(findings, 'bn254', '2026-12-01', '2027-01-05');
  assert.deepEqual(ids(w.reviewed), []);
  assert.equal(w.carried?.id, 'recent-reviewed');
  assert.equal(w.carried?.securityBits, 100);
  // Ends are inclusive; findings without bits and other curves never appear.
  const edge = estimateWindow(findings, 'bn254', '2026-11-08', '2026-12-08');
  assert.deepEqual(ids(edge.claims), ['claim-a', 'disputed', 'preprint']);
  assert.equal(edge.carried?.id, 'old-reviewed');
});

test('estimate window: nothing reviewed means nothing carried; sorted by date whatever the input order', () => {
  const w = estimateWindow([...findings].reverse().filter((f) => f.review !== 'reviewed'), 'bn254', '2026-12-01', '2026-12-09');
  assert.equal(w.carried, null);
  assert.deepEqual(ids(w.reviewed), []);
  assert.deepEqual(
    w.claims.map((f) => f.date),
    ['2026-12-03', '2026-12-06', '2026-12-07', '2026-12-09', '2026-12-09'],
  );
  assert.deepEqual(estimateWindow([], 'bn254', '2026-12-01', '2026-12-09'), {
    from: '2026-12-01',
    to: '2026-12-09',
    carried: null,
    reviewed: [],
    claims: [],
  });
});

test('current estimates: latest reviewed and the lowest claim since', () => {
  const e = currentEstimates(findings, 'bn254');
  assert.equal(e.reviewed?.id, 'recent-reviewed');
  assert.equal(e.claimed?.securityBits, 68);
});

test('finding schema: attack is optional short text, never empty', async () => {
  const { Finding } = await import('../schema/findings');
  const base = finding('x', '2026-12-09', 'unreviewed', 68);
  assert.equal(Finding.parse(base).attack, undefined);
  assert.equal(Finding.parse({ ...base, attack: 'STNFS precomputation' }).attack, 'STNFS precomputation');
  assert.equal(Finding.safeParse({ ...base, attack: '' }).success, false);
});
