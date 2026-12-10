/** Run with: npx tsx --test lib/findings.test.ts */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Finding } from '../schema/findings';
import {
  checkFindings,
  currentEstimates,
  estimateWindow,
  findingFilters,
  firstSentence,
  latestAdvisory,
  relatedLinks,
} from './findings';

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

const rel = (f: Finding, related: NonNullable<Finding['related']>): Finding => ({ ...f, related });

test('check findings: related ids must resolve, not be the entry itself, and not repeat', () => {
  const a = finding('a', '2026-12-06', 'unreviewed', 78);
  const b = finding('b', '2026-12-06', 'unreviewed');
  assert.deepEqual(checkFindings([a, rel(b, [{ id: 'a', relation: 'disputes' }])]), []);
  assert.deepEqual(checkFindings([a, rel(b, [{ id: 'missing', relation: 'disputes' }])]), [
    'b: related id "missing" is not a finding',
  ]);
  assert.deepEqual(checkFindings([a, rel(b, [{ id: 'b', relation: 'supports' }])]), ['b: related names the entry itself']);
  assert.deepEqual(
    checkFindings([a, rel(b, [{ id: 'a', relation: 'disputes' }, { id: 'a', relation: 'responds-to' }])]),
    ['b: related lists "a" more than once'],
  );
  // The checks that were already there still run.
  assert.deepEqual(checkFindings([a, a]), ['duplicate finding id "a"']);
  assert.deepEqual(checkFindings([{ ...b, securityBitsUpperBound: true }]), ['b: securityBitsUpperBound needs securityBits']);
});

test('finding schema: related needs a known relation and at least one item', async () => {
  const { Finding } = await import('../schema/findings');
  const base = finding('x', '2026-12-09', 'unreviewed');
  assert.equal(Finding.parse(base).related, undefined);
  assert.equal(Finding.safeParse({ ...base, related: [] }).success, false);
  assert.equal(Finding.safeParse({ ...base, related: [{ id: 'y', relation: 'refutes' }] }).success, false);
  assert.deepEqual(Finding.parse({ ...base, related: [{ id: 'y', relation: 'responds-to' }] }).related, [
    { id: 'y', relation: 'responds-to' },
  ]);
});

test('related links: shown in both directions, outgoing first, incoming oldest first', () => {
  const claim = finding('claim', '2026-12-06', 'disputed', 78);
  const later = rel(finding('later', '2026-12-08', 'unreviewed'), [{ id: 'claim', relation: 'disputes' }]);
  const earlier = rel(finding('earlier', '2026-12-06', 'unreviewed'), [
    { id: 'claim', relation: 'disputes' },
    { id: 'paper', relation: 'supports' },
  ]);
  const paper = finding('paper', '2017-04-18', 'reviewed', 100);
  const reply = rel(finding('reply', '2026-12-09', 'unreviewed'), [{ id: 'earlier', relation: 'responds-to' }]);
  const lone = finding('lone', '2026-12-01', 'unreviewed');
  // Input order does not matter.
  const links = relatedLinks([reply, later, claim, earlier, paper, lone]);
  const view = (id: string) => links.get(id)?.map((l) => `${l.direction} ${l.relation} ${l.other.id}`);

  assert.deepEqual(view('claim'), ['in disputes earlier', 'in disputes later']);
  assert.deepEqual(view('earlier'), ['out disputes claim', 'out supports paper', 'in responds-to reply']);
  assert.deepEqual(view('later'), ['out disputes claim']);
  assert.deepEqual(view('paper'), ['in supports earlier']);
  assert.deepEqual(view('reply'), ['out responds-to earlier']);
  assert.equal(links.has('lone'), false);
  // Ids that do not resolve (reported by checkFindings) are skipped, not thrown on.
  const broken = relatedLinks([rel(lone, [{ id: 'nowhere', relation: 'disputes' }])]);
  assert.equal(broken.size, 0);
});

test('finding filters: estimates, advisories, reviewed, and disputed by status or by another entry', () => {
  const claim = finding('claim', '2026-12-06', 'unreviewed', 78);
  const flagged = finding('flagged', '2026-12-06', 'disputed', 76);
  const critic = rel(finding('critic', '2026-12-07', 'unreviewed'), [{ id: 'claim', relation: 'disputes' }]);
  const fan = rel(finding('fan', '2026-12-07', 'unreviewed'), [{ id: 'flagged', relation: 'supports' }]);
  const advisory: Finding = { ...finding('adv', '2026-12-06', 'unreviewed'), kind: 'advisory' };
  const paper = finding('paper', '2017-04-18', 'reviewed', 100);
  const all = [claim, flagged, critic, fan, advisory, paper];
  const links = relatedLinks(all);
  const tags = Object.fromEntries(all.map((f) => [f.id, findingFilters(f, links)]));
  assert.deepEqual(tags, {
    claim: ['estimates', 'disputed'],
    flagged: ['estimates', 'disputed'],
    // Disputing another entry does not make an entry disputed.
    critic: [],
    fan: [],
    adv: ['advisories'],
    paper: ['estimates', 'reviewed'],
  });
});

test('latest advisory: newest advisory for the curve, or null', () => {
  const adv = (id: string, date: string, curve = 'bn254'): Finding => ({ ...finding(id, date, 'unreviewed', undefined, curve), kind: 'advisory' });
  assert.equal(latestAdvisory(findings, 'bn254'), null);
  assert.equal(
    latestAdvisory([adv('new', '2026-12-06'), ...findings, adv('old', '2020-01-01'), adv('other', '2026-12-09', 'bls12-381')], 'bn254')?.id,
    'new',
  );
});

test('first sentence: up to the first sentence break, else the whole text', () => {
  assert.equal(firstSentence('A said B. Then C did D.'), 'A said B.');
  assert.equal(firstSentence('  One sentence only.  '), 'One sentence only.');
  assert.equal(firstSentence('No full stop'), 'No full stop');
  // A dot inside a number or formula is not a break.
  assert.equal(firstSentence('It costs 2^95.4 operations, about 2.5x less. More follows.'), 'It costs 2^95.4 operations, about 2.5x less.');
});
