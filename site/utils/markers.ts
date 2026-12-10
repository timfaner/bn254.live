/**
 * Chart markers: research findings numbered in timeline order (1, 2, ...)
 * and data notes lettered (a, b, ...), so the two are never confused.
 * Findings on the same day share one marker ("10–15"): numbers follow date
 * order, so same-day findings are consecutive.
 */
import type { Finding } from '@schema/findings';
import type { DataNote } from '../config';
import type { Marker } from '../charts/types';

export function chartMarkers(findings: readonly Finding[], notes: readonly DataNote[]): Marker[] {
  const byDay = new Map<string, { n: number; f: Finding }[]>();
  findings.forEach((f, i) => byDay.set(f.date, [...(byDay.get(f.date) ?? []), { n: i + 1, f }]));
  const findingMarkers = [...byDay].map(([date, group]): Marker => {
    const first = group[0]!;
    const last = group.at(-1)!;
    return {
      date,
      label: group.length === 1 ? String(first.n) : `${first.n}–${last.n}`,
      text: group.map(({ n, f }) => (group.length === 1 ? f.title : `${n}. ${f.title}`)).join('; '),
      href: `/research/#${first.f.id}`,
      kind: 'finding',
      count: group.length,
    };
  });
  const noteMarkers = notes.map(
    (n, i): Marker => ({
      date: n.date,
      label: String.fromCharCode(97 + (i % 26)),
      text: n.text,
      kind: 'note',
    }),
  );
  return [...findingMarkers, ...noteMarkers].sort((a, b) => a.date.localeCompare(b.date));
}
