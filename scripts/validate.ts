/** Validates every registry file. Exits non-zero on any issue (used in CI). */
import { loadRegistry } from '../lib/registry';
import { loadFindings } from '../lib/findings';

const { projects, components, setups, issues: registryIssues } = loadRegistry();
const { findings, issues: findingIssues } = loadFindings();
const issues = [...registryIssues, ...findingIssues];

if (issues.length > 0) {
  for (const i of issues) console.error(`✗ ${i.file}: ${i.message}`);
  console.error(`\n${issues.length} issue(s) in registry`);
  process.exit(1);
}

const verifiers = projects.reduce((n, p) => n + p.verifiers.length, 0);
console.log(
  `✓ registry ok: ${projects.length} projects, ${verifiers} verifiers, ${components.length} components, ` +
    `${setups.length} trusted setups, ${findings.length} findings`,
);
