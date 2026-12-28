import index from '#lib/manifest-index.json';

export const prerender = true;

// Old URL: /locales/<code>/ . A locale is now served directly at /<code>/.
export function entries() {
  return index.availableLocales.map((locale) => ({ locale }));
}

export function load({ params }) {
  return { to: `/${params.locale}/` };
}
