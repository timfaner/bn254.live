/**
 * Number and date formatting. The only place the site turns numbers and
 * timestamps into text; every helper takes the locale explicitly.
 */

export const DASH = '—';

/** "$4.27B", "$412M", "$950". Three significant digits. */
export function usdCompact(usd: number | null | undefined, locale: string): string {
  if (usd === null || usd === undefined) return DASH;
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'USD',
    notation: 'compact',
    maximumSignificantDigits: 3,
  }).format(usd);
}

/** "$4,271,334,120". Whole dollars. */
export function usdFull(usd: number | null | undefined, locale: string): string {
  if (usd === null || usd === undefined) return DASH;
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(usd);
}

/** 0.1234 -> "12.3%". Tiny non-zero shares read "<0.1%" rather than "0%". */
export function percent(share: number | null | undefined, locale: string): string {
  if (share === null || share === undefined) return DASH;
  const fmt = (n: number) =>
    new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 1 }).format(n);
  if (share > 0 && share < 0.001) return `<${fmt(0.001)}`;
  return fmt(share);
}

export function integer(n: number, locale: string): string {
  return new Intl.NumberFormat(locale).format(n);
}

/** ISO timestamp -> "Dec 9, 2026, 06:00 UTC" (always UTC so builds are reproducible). */
export function dateTimeUtc(iso: string, locale: string, utcLabel = 'UTC'): string {
  const text = new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: 'UTC',
  }).format(new Date(iso));
  return `${text} ${utcLabel}`;
}

/** ISO timestamp -> "Dec 9, 22:49 UTC": the header's update stamp (no year, always UTC). */
export function dayTimeUtc(iso: string, locale: string, utcLabel = 'UTC'): string {
  const text = new Intl.DateTimeFormat(locale, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: 'UTC',
  }).format(new Date(iso));
  return `${text} ${utcLabel}`;
}

/** "2026-12-09" -> "Dec 9, 2026". */
export function date(isoDate: string, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${isoDate.slice(0, 10)}T00:00:00Z`));
}

/** "2026-12-09" -> "Dec 9" (axis labels). */
export function dayShort(isoDate: string, locale: string): string {
  return new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(
    new Date(`${isoDate.slice(0, 10)}T00:00:00Z`),
  );
}

/** "+$1.2B" / "−$300M" / "$0". */
export function usdSigned(usd: number | null | undefined, locale: string): string {
  if (usd === null || usd === undefined) return DASH;
  const body = usdCompact(Math.abs(usd), locale);
  return usd > 0 ? `+${body}` : usd < 0 ? `\u2212${body}` : body;
}

/** "+12.3%" / "−4%". */
export function percentSigned(share: number | null | undefined, locale: string): string {
  if (share === null || share === undefined) return DASH;
  const body = percent(Math.abs(share), locale);
  return share > 0 ? `+${body}` : share < 0 ? `\u2212${body}` : body;
}

/**
 * The first sentence of a registry text, for one-line descriptions:
 * "RISC-V zkVM by Succinct. Its core proof system is ..." -> "RISC-V zkVM by
 * Succinct.". A sentence ends at ".", "!" or "?" followed by a space and a
 * capital letter or an opening bracket; text without one is returned whole.
 */
export function firstSentence(text: string): string {
  const flat = text.replace(/\s+/g, ' ').trim();
  const end = /[.!?](?= [A-Z(“"])/.exec(flat);
  return end ? flat.slice(0, end.index + 1) : flat;
}

/** "0x1234…cdef" for compact address display. */
export function shortAddress(address: string): string {
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}
