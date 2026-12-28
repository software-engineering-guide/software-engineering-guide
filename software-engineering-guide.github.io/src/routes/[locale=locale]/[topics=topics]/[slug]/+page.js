import { error } from '@sveltejs/kit';
import manifest from 'virtual:manifest-shared';
import chapterLoaders from 'virtual:chapter-loaders';
import { loadLocaleManifest, localeParams, resolveLocale, topicsSlug } from '#lib/content.js';

export const prerender = true;

export async function entries() {
  const entries = [];
  for (const locale of localeParams()) {
    const code = /** @type {string} */ (resolveLocale(locale));
    for (const chapter of (await loadLocaleManifest(code))?.chapters ?? []) {
      entries.push({ locale, topics: topicsSlug(code), slug: chapter.slug });
    }
  }
  return entries;
}

export async function load({ params }) {
  const locale = resolveLocale(params.locale);
  const localeManifest = locale ? await loadLocaleManifest(locale) : null;
  if (!locale || !localeManifest) error(404, 'Locale not found');

  // Only a locale's own topics segment is a real URL: /de-de/themen/..., not /de-de/topics/...
  if (params.topics !== topicsSlug(locale)) error(404, 'Not found');

  const chapter = localeManifest.chapters.find((c) => c.slug === params.slug);
  if (!chapter) error(404, 'Chapter not translated into this locale yet');

  const index = localeManifest.order.indexOf(chapter.decimal);
  const prevDecimal = index > 0 ? localeManifest.order[index - 1] : null;
  const nextDecimal =
    index >= 0 && index < localeManifest.order.length - 1 ? localeManifest.order[index + 1] : null;

  // A universal load function may return non-serializable values (like a
  // Svelte component constructor) because it re-runs in the browser on
  // client-side navigation rather than being passed across the network.
  const modules = (await chapterLoaders[locale]()).default;
  const importModule = modules[`/src/content/locales/${locale}/chapters/${params.slug}.md`];
  if (!importModule) error(404, 'Chapter content not found');
  /** @type {{ default: import('svelte').Component }} */
  const mod = /** @type {any} */ (await importModule());

  return {
    chapter,
    prev: prevDecimal ? localeManifest.chaptersByDecimal[prevDecimal] : null,
    next: nextDecimal ? localeManifest.chaptersByDecimal[nextDecimal] : null,
    content: mod.default,
    // The English chapter with the same decimal, for the "view in English"
    // link and the language-switch mapping in the header picker.
    enChapter: manifest.chaptersByDecimal[chapter.decimal] ?? null
  };
}
