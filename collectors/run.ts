/**
 * `npm run collect`: fetch every tracked exposure and write a snapshot.
 * Exits non-zero only when every collector failed; partial failures are
 * carried forward as stale values and recorded in the snapshot. Afterwards
 * thins history older than 7 days to the first snapshot of each day.
 */
import { mkdirSync, readdirSync, renameSync, unlinkSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { allTargets, loadRegistry } from '../lib/registry';
import { HISTORY_DIR, LATEST_PATH, historyFileName, loadLatest } from '../lib/snapshots';
import { Snapshot } from '../schema/snapshot';
import { collectors } from './index';
import { buildSnapshot, formatSnapshot, groupBySource, runCollectors, thinHistory } from './runner';

const { projects, issues } = loadRegistry();
if (issues.length > 0) {
  for (const i of issues) console.error(`✗ ${i.file}: ${i.message}`);
  console.error(`\nregistry has ${issues.length} issue(s); not collecting`);
  process.exit(1);
}

// Whole seconds keep history file names short; nothing runs more than once a second.
const takenAt = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
const targets = allTargets(projects);
const outcomes = await runCollectors(collectors, targets);
const { snapshot, notes } = buildSnapshot({ takenAt, targets, outcomes, previous: loadLatest() });
const valid = Snapshot.parse(snapshot);

const groups = groupBySource(targets);
console.log(`collect ${takenAt}: ${projects.length} projects, ${targets.length} verifiers`);
for (const [source, status] of Object.entries(valid.collectors)) {
  const keys = groups.get(source)?.map((t) => t.key) ?? [];
  const stale = keys.filter((k) => valid.exposures[k]?.stale).length;
  const line = `${status.count}/${keys.length} fresh, ${stale} stale`;
  console.log(`  ${status.ok ? 'ok  ' : 'FAIL'} ${source.padEnd(10)} ${line}${status.error ? `  ${status.error}` : ''}`);
}
for (const n of notes) console.log(`  ! ${n}`);

const statuses = Object.values(valid.collectors);
if (statuses.length > 0 && statuses.every((s) => !s.ok)) {
  // Nothing new to record: keep the last good snapshot as latest and let CI go red.
  console.error('every collector failed; snapshot not written');
  process.exit(1);
}

const json = formatSnapshot(valid);
const historyPath = join(HISTORY_DIR, historyFileName(takenAt));
mkdirSync(HISTORY_DIR, { recursive: true });
writeFileSync(historyPath, json);
// A site build reading latest.json mid-write would see truncated JSON; a
// rename within one directory swaps the whole file at once.
writeFileSync(`${LATEST_PATH}.tmp`, json);
renameSync(`${LATEST_PATH}.tmp`, LATEST_PATH);
console.log(`wrote ${relative(process.cwd(), LATEST_PATH)}, ${relative(process.cwd(), historyPath)}`);

const thinned = thinHistory(readdirSync(HISTORY_DIR), new Date());
for (const f of thinned) unlinkSync(join(HISTORY_DIR, f));
if (thinned.length > 0) console.log(`thinned ${thinned.length} history file(s) older than 7 days`);
