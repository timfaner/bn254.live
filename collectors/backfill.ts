/**
 * `npm run backfill -- --from YYYY-MM-DD`: reconstruct one snapshot per day,
 * at 00:00:00Z, from upstream daily history, so charts have a past.
 *
 * Covers --from through yesterday: today's midnight values can still be
 * settling upstream, and a written file is never rewritten. Days that
 * already have a 00:00:00Z file are skipped; latest.json is not touched.
 * Writes nothing unless every collector's history succeeded, for the same
 * reason: a day filled from only some sources would stay that way.
 */
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { parseArgs } from 'node:util';
import { allTargets, loadRegistry } from '../lib/registry';
import { HISTORY_DIR, historyFileName } from '../lib/snapshots';
import type { HistoryPoint } from '../schema/collector';
import { Snapshot } from '../schema/snapshot';
import { collectors } from './index';
import { buildBackfill, dayRange, formatSnapshot, runHistories } from './runner';

const { values } = parseArgs({ options: { from: { type: 'string' } } });
const from = values.from ?? '';
const to = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || Number.isNaN(Date.parse(from)) || from > to) {
  console.error(`usage: npm run backfill -- --from YYYY-MM-DD   (a date no later than ${to})`);
  process.exit(1);
}

const { projects, issues } = loadRegistry();
if (issues.length > 0) {
  for (const i of issues) console.error(`✗ ${i.file}: ${i.message}`);
  console.error(`\nregistry has ${issues.length} issue(s); not backfilling`);
  process.exit(1);
}

mkdirSync(HISTORY_DIR, { recursive: true });
const existing = new Set(readdirSync(HISTORY_DIR));
const midnight = (day: string) => historyFileName(`${day}T00:00:00Z`);
const days = dayRange(from, to).filter((d) => !existing.has(midnight(d)));
if (days.length === 0) {
  console.log(`backfill ${from}..${to}: every day already has a 00:00Z snapshot`);
  process.exit(0);
}

const targets = allTargets(projects);
const outcomes = await runHistories(collectors, targets, days[0], days[days.length - 1]);
console.log(`backfill ${from}..${to}: ${days.length} days missing a 00:00Z snapshot`);
const series: Record<string, Record<string, HistoryPoint[]>> = {};
for (const [source, outcome] of Object.entries(outcomes)) {
  if (!outcome.ok) {
    console.log(`  FAIL ${source.padEnd(10)} ${outcome.error}`);
    continue;
  }
  series[source] = outcome.series;
  const points = Object.values(outcome.series).reduce((n, s) => n + s.length, 0);
  console.log(`  ok   ${source.padEnd(10)} ${Object.keys(outcome.series).length} verifiers, ${points} daily values`);
}
if (Object.values(outcomes).some((o) => !o.ok)) {
  console.error('a history source failed; nothing written (rerun to retry)');
  process.exit(1);
}

const { snapshots, notes } = buildBackfill({ days, targets, series });
for (const n of notes) console.log(`  ! ${n}`);
for (const s of snapshots) {
  // 'wx' refuses to overwrite, even if a file appeared since the listing above.
  writeFileSync(join(HISTORY_DIR, historyFileName(s.takenAt)), formatSnapshot(Snapshot.parse(s)), { flag: 'wx' });
}
const skipped = days.length - snapshots.length;
console.log(
  `wrote ${snapshots.length} files to ${relative(process.cwd(), HISTORY_DIR)}` +
    (skipped ? ` (${skipped} days had no data)` : ''),
);
