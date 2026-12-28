// Built by scripts/vite-locale-chunks.mjs.
// Declared here rather than in app.d.ts: that file is a module, where
// `declare module` only augments a module that already exists.
declare module 'virtual:manifest-shared' {
  const manifest: Omit<typeof import('#lib/manifest.json').default, 'locales'>;
  export default manifest;
}
declare module 'virtual:manifest-loaders' {
  export type LocaleManifest = (typeof import('#lib/manifest.json').default)['locales'][string];
  const loaders: Record<string, () => Promise<{ default: LocaleManifest }>>;
  export default loaders;
}
declare module 'virtual:chapter-loaders' {
  const loaders: Record<string, () => Promise<{ default: Record<string, () => Promise<unknown>> }>>;
  export default loaders;
}
