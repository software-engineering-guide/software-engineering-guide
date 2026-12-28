import { loadLocaleManifest, resolveLocale } from '#lib/content.js';

/** @param {{ params: { locale: string }, data: Record<string, any> }} event */
export async function load({ params, data }) {
  // Ready for the pages under this layout to read with getLocaleManifest().
  const locale = resolveLocale(params.locale);
  if (locale) await loadLocaleManifest(locale);
  return data;
}
