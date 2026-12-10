/**
 * Project icons by convention: site/public/icons/<project-id>.<ext>. Resolved
 * once at build time; a project without a file gets a monogram tile.
 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const DIR = join(process.cwd(), 'site', 'public', 'icons');
const EXTENSIONS = ['png', 'webp', 'jpg', 'svg'] as const;
const cache = new Map<string, string | null>();

/** Public URL of the project's icon, or null when there is none. */
export function iconUrl(projectId: string): string | null {
  if (!cache.has(projectId)) {
    const ext = EXTENSIONS.find((e) => existsSync(join(DIR, `${projectId}.${e}`)));
    cache.set(projectId, ext ? `/icons/${projectId}.${ext}` : null);
  }
  return cache.get(projectId)!;
}

/** First letter or digit of a name, for the monogram fallback. */
export function monogram(name: string): string {
  return (name.match(/[\p{L}\p{N}]/u)?.[0] ?? '?').toUpperCase();
}
