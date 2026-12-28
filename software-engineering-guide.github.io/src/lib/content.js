import index from '#lib/manifest-index.json';
import manifestLoaders from 'virtual:manifest-loaders';
import { DEFAULT_LOCALE } from '#lib/locales.js';

/** @typedef {import('virtual:manifest-loaders').LocaleManifest} LocaleManifest */

export { DEFAULT_LOCALE };

/**
 * Every locale this site publishes, sorted by code. This is the order the
 * header PickerBar's LocalePicker shows its listbox in — the `-001`
 * suffix happens to sort before any letter-starting regional suffix, so
 * variants (e.g. `en-001`) already come first within their language group
 * here (see spec/locales-for-global-sharing-with-svelte/index.md). The
 * home page's own locale list sorts differently (default locale first,
 * then grouped by language); see +page.server.js for that.
 */
export function locales() {
  return [...index.availableLocales].sort();
}

/** @type {Map<string, LocaleManifest>} */
const loaded = new Map();

/**
 * Fetches one locale's table of contents; a no-op after the first call.
 * @param {string} locale a full locale code
 * @returns {Promise<LocaleManifest | null>}
 */
export async function loadLocaleManifest(locale) {
  if (!manifestLoaders[locale]) return null;
  let manifest = loaded.get(locale);
  if (!manifest) {
    manifest = (await manifestLoaders[locale]()).default;
    loaded.set(locale, manifest);
  }
  return manifest;
}

/**
 * A table of contents that loadLocaleManifest() has already fetched.
 * @param {string} locale
 * @returns {LocaleManifest}
 */
export function getLocaleManifest(locale) {
  const manifest = loaded.get(locale);
  if (!manifest) throw new Error(`manifest for ${locale} was not loaded`);
  return manifest;
}

/**
 * Language aliases: a bare two-letter language code is an alias of that
 * language's world locale, so `/en/` renders `/en-001/`. Only languages that
 * have a `<lang>-001` locale get one.
 * @returns {Record<string, string>} alias -> canonical locale code
 */
export function localeAliases() {
  /** @type {Record<string, string>} */
  const aliases = {};
  for (const code of index.availableLocales) {
    if (code.endsWith('-001')) aliases[code.slice(0, -4)] = code;
  }
  return aliases;
}

/**
 * Maps a URL locale segment (a full code or a language alias) to the
 * canonical locale code, or null when it is neither.
 * @param {string | undefined} param
 */
export function resolveLocale(param) {
  if (!param) return null;
  if (index.availableLocales.includes(param)) return param;
  return localeAliases()[param] ?? null;
}

/**
 * The URL segment for a locale's topics section, translated per locale
 * (`topics`, `themen`, `temas`, ...). It comes from the topics_slug column of
 * the book repo's locales.tsv. Accepts a language alias ("en") too.
 * @param {string} locale
 */
export function topicsSlug(locale) {
  const code = resolveLocale(locale) ?? locale;
  return /** @type {Record<string, string>} */ (index.topicsSlugs)[code] ?? 'topics';
}

/**
 * `/<locale-or-alias>/<topics-slug>`: where a locale's topic pages live.
 * @param {string} locale the URL segment, a code or alias
 */
export function topicsBase(locale) {
  return `/${locale}/${topicsSlug(locale)}`;
}

/** Every valid `[topics]` URL segment: one per locale. */
export function allTopicsSlugs() {
  return [...new Set(Object.values(index.topicsSlugs))];
}

/** Every valid `[locale]` URL segment: full codes plus language aliases. */
export function localeParams() {
  return [...index.availableLocales, ...Object.keys(localeAliases())];
}
