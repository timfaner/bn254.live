/**
 * Loads and validates the registry. Shared by the validator, the collector
 * runner and the site, so there is exactly one reading of the YAML files.
 *
 * Reading (loadRegistry) and the cross-file checks (validateRegistry) are
 * separate so the checks can be tested without files.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, basename } from 'node:path';
import { parse } from 'yaml';
import type { ZodType, ZodTypeDef } from 'zod';
import {
  Component,
  Project,
  TrustedSetups,
  verifierKey,
  type TrustedSetup,
} from '../schema/registry';
import type { CollectorTarget } from '../schema/collector';

export const ROOT = process.cwd();
export const REGISTRY_DIR = join(ROOT, 'registry', 'projects');
export const COMPONENTS_DIR = join(ROOT, 'registry', 'components');
export const SETUPS_PATH = join(ROOT, 'registry', 'setups.yaml');

export interface RegistryIssue {
  file: string;
  message: string;
}

export interface Registry {
  projects: Project[];
  components: Component[];
  setups: TrustedSetup[];
}

/** registry/setups.yaml. A missing file is an empty list. */
function loadSetups(): { setups: TrustedSetup[]; issues: RegistryIssue[] } {
  const file = 'setups.yaml';
  if (!existsSync(SETUPS_PATH)) return { setups: [], issues: [] };
  let raw: unknown;
  try {
    raw = parse(readFileSync(SETUPS_PATH, 'utf8')) ?? [];
  } catch (e) {
    return { setups: [], issues: [{ file, message: `YAML parse error: ${(e as Error).message}` }] };
  }
  const result = TrustedSetups.safeParse(raw);
  if (!result.success) {
    return {
      setups: [],
      issues: result.error.issues.map((i) => ({ file, message: `${i.path.join('.')}: ${i.message}` })),
    };
  }
  return { setups: result.data, issues: [] };
}

/**
 * One record per YAML file in `dir`, parsed with `schema`. The record's id
 * must equal the file name. A missing directory is an empty list. Issues
 * name the file as "<prefix><file>".
 */
function loadDir<T extends { id: string }>(
  dir: string,
  schema: ZodType<T, ZodTypeDef, unknown>,
  prefix: string,
): { items: T[]; issues: RegistryIssue[] } {
  const items: T[] = [];
  const issues: RegistryIssue[] = [];
  if (!existsSync(dir)) return { items, issues };
  for (const name of readdirSync(dir).filter((f) => f.endsWith('.yaml')).sort()) {
    const file = `${prefix}${name}`;
    let raw: unknown;
    try {
      raw = parse(readFileSync(join(dir, name), 'utf8'));
    } catch (e) {
      issues.push({ file, message: `YAML parse error: ${(e as Error).message}` });
      continue;
    }
    const result = schema.safeParse(raw);
    if (!result.success) {
      for (const i of result.error.issues) issues.push({ file, message: `${i.path.join('.')}: ${i.message}` });
      continue;
    }
    if (result.data.id !== basename(name, '.yaml')) {
      issues.push({ file, message: `id "${result.data.id}" must match the file name` });
    }
    items.push(result.data);
  }
  return { items, issues };
}

export function loadRegistry(): Registry & { issues: RegistryIssue[] } {
  const { setups, issues: setupIssues } = loadSetups();
  const { items: projects, issues: projectIssues } = loadDir(REGISTRY_DIR, Project, '');
  const { items: components, issues: componentIssues } = loadDir(COMPONENTS_DIR, Component, 'components/');
  const registry = { projects, components, setups };
  return {
    ...registry,
    issues: [...setupIssues, ...projectIssues, ...componentIssues, ...validateRegistry(registry)],
  };
}

/** Cross-record checks on an already parsed registry. Empty when valid. */
export function validateRegistry({ projects, components, setups }: Registry): RegistryIssue[] {
  const issues: RegistryIssue[] = [];
  const projectFile = (p: Project) => `${p.id}.yaml`;
  const componentFile = (c: Component) => `components/${c.id}.yaml`;

  // Setups: unique ids.
  const listed = new Set<string>();
  for (const s of setups) {
    if (listed.has(s.id)) issues.push({ file: 'setups.yaml', message: `duplicate setup id "${s.id}"` });
    listed.add(s.id);
  }

  // Components: unique ids that are not also project ids.
  const projectIds = new Set(projects.map((p) => p.id));
  const componentIds = new Set<string>();
  for (const c of components) {
    if (componentIds.has(c.id)) issues.push({ file: componentFile(c), message: `duplicate component id "${c.id}"` });
    componentIds.add(c.id);
    if (projectIds.has(c.id)) {
      issues.push({ file: componentFile(c), message: `component id "${c.id}" is also a project id` });
    }
    // A shared upgrade path runs through a contract of the component (a gateway or router).
    if (c.upgradePath === 'shared' && c.contracts.length === 0) {
      issues.push({ file: componentFile(c), message: `upgradePath shared needs the contract it runs through in contracts` });
    }
  }

  // Verifiers, one project at a time.
  for (const project of projects) {
    const file = projectFile(project);
    const ids = new Set<string>();
    const names = new Set<string>();
    for (const v of project.verifiers) {
      if (ids.has(v.id)) issues.push({ file, message: `duplicate verifier id "${v.id}"` });
      ids.add(v.id);
      if (names.has(v.name)) issues.push({ file, message: `duplicate verifier name "${v.name}"` });
      names.add(v.name);
      if (v.impact === 'unaffected' && v.exposure.source !== 'none') {
        issues.push({ file, message: `${v.id}: impact unaffected must use exposure.source: none` });
      }
      if (v.impact === 'direct') {
        for (const m of v.mitigations) {
          if (m.independentOfCurve === true && m.actsBeforeLoss === true) {
            issues.push({
              file,
              message: `${v.id}: impact direct, but mitigation "${m.label ?? m.type}" is independent of the curve and acts before the loss (that makes it guarded)`,
            });
          }
        }
      }
      if (v.exposure.source === 'manual' && v.exposure.usd === undefined) {
        issues.push({ file, message: `${v.id}: exposure.source manual needs usd` });
      }
      if (['defillama', 'l2beat'].includes(v.exposure.source) && !v.exposure.key) {
        issues.push({ file, message: `${v.id}: exposure.source ${v.exposure.source} needs key` });
      }
      for (const id of v.uses) {
        if (!componentIds.has(id)) issues.push({ file, message: `${v.id}: uses unknown component "${id}"` });
      }
    }
  }

  // dependsOn must point at real verifiers, and never at itself.
  const known = new Set(allTargets(projects).map((t) => t.key));
  for (const { key, project, verifier } of allTargets(projects)) {
    for (const parent of verifier.dependsOn) {
      if (parent === key) {
        issues.push({ file: projectFile(project), message: `${verifier.id}: dependsOn itself` });
      } else if (!known.has(parent)) {
        issues.push({ file: projectFile(project), message: `${verifier.id}: dependsOn unknown verifier "${parent}"` });
      }
    }
  }

  // A component's uses must point at other real components, without cycles.
  const byId = new Map(components.map((c) => [c.id, c]));
  for (const c of components) {
    for (const id of c.uses) {
      if (id === c.id) issues.push({ file: componentFile(c), message: `uses itself` });
      else if (!byId.has(id)) issues.push({ file: componentFile(c), message: `uses unknown component "${id}"` });
    }
  }
  const state = new Map<string, 'visiting' | 'done'>();
  const visit = (c: Component, path: string[]): void => {
    state.set(c.id, 'visiting');
    for (const id of c.uses) {
      const next = byId.get(id);
      if (!next || next.id === c.id) continue;
      if (state.get(id) === 'visiting') {
        issues.push({ file: componentFile(c), message: `uses forms a cycle: ${[...path, c.id, id].join(' -> ')}` });
      } else if (!state.has(id)) visit(next, [...path, c.id]);
    }
    state.set(c.id, 'done');
  };
  for (const c of components) if (!state.has(c.id)) visit(c, []);

  // Every trustedSetup needs an entry (and so a display name) in setups.yaml,
  // and every entry there must be used by a verifier or a component.
  const used = new Set<string>();
  const checkSetup = (file: string, owner: string, id: string | undefined) => {
    if (!id) return;
    used.add(id);
    if (!listed.has(id)) {
      issues.push({ file, message: `${owner}trustedSetup "${id}" is not listed in registry/setups.yaml` });
    }
  };
  for (const { project, verifier } of allTargets(projects)) {
    checkSetup(projectFile(project), `${verifier.id}: `, verifier.trustedSetup);
  }
  for (const c of components) checkSetup(componentFile(c), '', c.trustedSetup);
  for (const s of setups) {
    if (!used.has(s.id)) {
      issues.push({ file: 'setups.yaml', message: `setup "${s.id}" is not used by any verifier or component` });
    }
  }
  return issues;
}

/** Flattens projects into one target per verifier. */
export function allTargets(projects: readonly Project[]): CollectorTarget[] {
  return projects.flatMap((project) =>
    project.verifiers.map((verifier) => ({
      key: verifierKey(project.id, verifier.id),
      project,
      verifier,
    })),
  );
}
