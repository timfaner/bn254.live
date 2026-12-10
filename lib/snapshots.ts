/** Reads snapshots written by the collector runner. Shared by runner and site. */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Snapshot } from '../schema/snapshot';

export const SNAPSHOT_DIR = join(process.cwd(), 'snapshots');
export const LATEST_PATH = join(SNAPSHOT_DIR, 'latest.json');
export const HISTORY_DIR = join(SNAPSHOT_DIR, 'history');

/** File name for a history entry: ISO timestamp with ':' replaced by '-'. */
export const historyFileName = (takenAt: string) => `${takenAt.replace(/:/g, '-')}.json`;

/** The most recent snapshot, or null before the first collection run. */
export function loadLatest(): Snapshot | null {
  if (!existsSync(LATEST_PATH)) return null;
  return Snapshot.parse(JSON.parse(readFileSync(LATEST_PATH, 'utf8')));
}

/** Every stored snapshot, oldest first. Unreadable files are skipped. */
export function loadHistory(): Snapshot[] {
  if (!existsSync(HISTORY_DIR)) return [];
  const out: Snapshot[] = [];
  for (const f of readdirSync(HISTORY_DIR).filter((f) => f.endsWith('.json')).sort()) {
    const parsed = Snapshot.safeParse(JSON.parse(readFileSync(join(HISTORY_DIR, f), 'utf8')));
    if (parsed.success) out.push(parsed.data);
  }
  return out.sort((a, b) => a.takenAt.localeCompare(b.takenAt));
}
