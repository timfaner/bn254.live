/**
 * Locale registry. Components call getStrings(Astro.currentLocale); with no
 * Astro i18n routing configured that is undefined and English is used. To add
 * a language: add <code>.ts satisfying `Strings`, register it below, and
 * enable Astro's i18n routing.
 */
import { en, type Strings } from './en';

export const DEFAULT_LOCALE = 'en';

const LOCALES: Record<string, Strings> = { en };

export function getStrings(locale?: string): Strings {
  return (locale && LOCALES[locale]) || LOCALES[DEFAULT_LOCALE]!;
}

export type { Strings };
