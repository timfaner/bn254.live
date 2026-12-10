/**
 * Findings: dated research results, advisories and records about a curve's
 * security, kept in registry/findings.yaml (newest need not be first; the
 * loader sorts). The site derives from this list, so nothing about the state
 * of the research is hard-coded in page copy:
 *
 *   - the banner on the dashboard = the most recent finding with banner: true
 *   - "current security estimate" = the most recent finding with securityBits
 *   - the research timeline, and event markers on the exposure chart
 *
 * When new research lands, add one entry here; the pages follow.
 */
import { z } from 'zod';
import { Curve, Evidence } from './registry';

export const FindingKind = z.enum([
  'advisory', // an organisation tells users what to do
  'paper', // published research (eprint, conference, blog with technical content)
  'record', // a computation actually carried out (discrete-log record, challenge solved)
  'statement', // a notable public statement from a researcher or team
  'incident', // an exploit or loss attributed to the curve
]);

/**
 * How one entry bears on another, as the entry's own summary or title says
 * (never inferred). Declared once, on the entry doing the disputing,
 * reviewing, supporting or responding; the research page shows the link on
 * both cards ("Disputes →" on one, "Disputed by ←" on the other).
 *   disputes     contests the other entry's claim
 *   reviews      assesses the other entry's claim without settling for or against
 *   supports     adopts or confirms the other entry's claim
 *   responds-to  answers the other entry, neither adopting nor contesting it
 */
export const FindingRelation = z.enum(['disputes', 'reviews', 'supports', 'responds-to']);

export const RelatedFinding = z.object({
  /** The other entry's id in findings.yaml (checked in lib/findings.ts). */
  id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'lowercase kebab-case'),
  relation: FindingRelation,
});

export const Finding = z.object({
  id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'lowercase kebab-case'),
  curve: Curve,
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'YYYY-MM-DD'),
  kind: FindingKind,
  /** Short, factual, no adjectives. Shown in the timeline. */
  title: z.string().min(1),
  /** One to three sentences: what was found or said, and by whom. */
  summary: z.string().min(1),
  /**
   * Estimated classical security in bits claimed by this finding, if it
   * gives one. Attribute the estimate in `summary`; it is a claim, not a fact.
   */
  securityBits: z.number().positive().max(256).optional(),
  /**
   * True when the source states the estimate as strictly below
   * `securityBits` ("below 2^76"), not as about that figure. Shown as "<76".
   * Set only where the entry's own source says so; needs securityBits.
   */
  securityBitsUpperBound: z.boolean().optional(),
  /**
   * The method behind the finding, in a few words, as the entry's own source
   * names it: "Special exTNFS", "STNFS precomputation", "Stated without
   * derivation". Shown on the research page beside the estimate. Omit when
   * the source does not say; never infer it.
   */
  attack: z.string().min(1).max(80).optional(),
  /**
   * What the source itself says the attack would take in practice (money,
   * hardware, time), in one or two sentences attributed to it. Shown next to
   * `securityBits`, so a reader who cannot weigh a bit count still learns
   * how near the source says the attack is. Omit when the source says
   * nothing of the kind; never fill it with this site's own estimate.
   */
  inPractice: z.string().min(1).optional(),
  /**
   * How much scrutiny the claim has had. The site must never present an
   * unreviewed number as the established estimate, so it shows the latest
   * `reviewed` estimate and the latest unreviewed claim side by side.
   *   reviewed    peer-reviewed paper, or adopted by a standards body
   *   preprint    public technical write-up, not yet peer reviewed
   *   unreviewed  a number stated without a public derivation
   *   disputed    publicly contested by named researchers (cite them)
   */
  review: z.enum(['reviewed', 'preprint', 'unreviewed', 'disputed']).default('unreviewed'),
  /**
   * Show this finding as the dashboard banner while it is the newest one
   * flagged. `bannerText` overrides the default "<title>. <summary>".
   */
  banner: z.boolean().default(false),
  bannerText: z.string().optional(),
  /**
   * Other entries this one disputes, reviews, supports or responds to. Set
   * only where this entry's own summary or title states the relationship.
   * Every id must exist and differ from this entry's own.
   */
  related: z.array(RelatedFinding).min(1).optional(),
  sources: z.array(Evidence).min(1),
});

export const Findings = z.array(Finding);

export type FindingKind = z.infer<typeof FindingKind>;
export type FindingRelation = z.infer<typeof FindingRelation>;
export type RelatedFinding = z.infer<typeof RelatedFinding>;
export type Finding = z.infer<typeof Finding>;
