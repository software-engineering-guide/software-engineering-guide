import index from '#lib/manifest-index.json';

export const prerender = true;

// Old URL: /locales/<code>/contents/ .
export function entries() {
  return index.availableLocales.map((locale) => ({ locale }));
}

export function load({ params }) {
  return { to: `/${params.locale}/contents/` };
}
