/**
 * Display names for registry values stored as keys: trusted setups, proof
 * systems, mitigations and chains. Components print these, never the raw
 * slug; ids stay in URLs, anchors, keys and data attributes only. (A
 * verifier's or component's display name is its own `name` field.)
 */
import type { Mitigation } from '@schema/registry';
import type { Strings } from '../i18n';
import { getData } from './data';

/** "aztec-ignition" -> "Aztec Ignition", from registry/setups.yaml. */
export const setupName = (id: string): string => getData().setups.get(id)?.name ?? id;

/**
 * "plonk, fflonk (wrapping Boojum)" -> "PLONK, fflonk (wrapping Boojum)": each
 * key is mapped through t.proofSystems, notes in parentheses are kept as
 * written. Unknown keys are shown as written.
 */
export const proofSystemName = (value: string, t: Strings): string =>
  value.replace(
    /(^|, )([a-z0-9]+(?:-[a-z0-9]+)*)/g,
    (_, sep: string, key: string) => sep + (t.proofSystems[key] ?? key),
  );

/** The mitigation's own label (always set for type other), else its type's name. */
export const mitigationName = (m: Mitigation, t: Strings): string => m.label ?? t.mitigations[m.type];

/** "world-chain" -> "World Chain"; unknown slugs get a capital first letter. */
export const chainName = (slug: string, t: Strings): string =>
  t.chains[slug] ?? slug.charAt(0).toUpperCase() + slug.slice(1);
