import { error } from '@sveltejs/kit';
import index from '#lib/manifest-index.json';
import { loadLocaleManifest, topicsBase } from '#lib/content.js';

export const prerender = true;

// Old URL: /<code>/chapters/<slug>/ . The topics segment is now translated
// per locale (/<code>/<topics_slug>/<slug>/), so every locale whose segment
// is no longer "chapters" gets a redirect page here.
export async function entries() {
  const perLocale = await Promise.all(
    index.availableLocales.map(async (locale) =>
      ((await loadLocaleManifest(locale))?.chapters ?? []).map((c) => ({ locale, slug: c.slug }))
    )
  );
  return perLocale.flat();
}

export async function load({ params }) {
  const localeManifest = await loadLocaleManifest(params.locale);
  const chapter = localeManifest?.chapters.find((c) => c.slug === params.slug);
  if (!chapter) error(404, 'Not found');
  return { to: `${topicsBase(params.locale)}/${params.slug}/` };
}
