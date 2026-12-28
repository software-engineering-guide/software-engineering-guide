// Splits the manifest and the chapter imports by locale.
//
// src/lib/manifest.json holds every locale's table of contents (over 12 MB), and
// one import.meta.glob over every locale's chapters is nearly as unwieldy.
// Imported whole, both were downloaded by every page. These virtual modules give
// the browser one locale at a time:
//
//   virtual:manifest-shared        the manifest without its `locales`
//   virtual:manifest-loaders       { <locale>: () => import(that locale's part) }
//   virtual:chapter-loaders        { <locale>: () => import(that locale's glob) }
import { readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const manifestFile = fileURLToPath(new URL('../src/lib/manifest.json', import.meta.url));
const SHARED = 'virtual:manifest-shared';
const MANIFEST_LOADERS = 'virtual:manifest-loaders';
const MANIFEST = 'virtual:manifest-locale/';
const CHAPTER_LOADERS = 'virtual:chapter-loaders';
const CHAPTERS = 'virtual:chapters/';

let cache;
function readManifest() {
  const { mtimeMs } = statSync(manifestFile);
  if (cache?.mtimeMs !== mtimeMs) {
    cache = { mtimeMs, manifest: JSON.parse(readFileSync(manifestFile, 'utf-8')) };
  }
  return cache.manifest;
}

/** A module whose default export is `value`; JSON.parse is the fastest way in. */
const jsonModule = (value) => `export default JSON.parse(${JSON.stringify(JSON.stringify(value))});`;

/** A module mapping each locale to a lazy import of `prefix + locale`. */
const loaderModule = (codes, prefix) =>
  `export default {${codes
    .map((code) => `${JSON.stringify(code)}: () => import(${JSON.stringify(prefix + code)})`)
    .join(',\n')}};`;

/** @returns {import('vite').Plugin} */
export function localeChunks() {
  return {
    name: 'locale-chunks',
    resolveId(id) {
      if (/^virtual:(manifest|chapter)/.test(id)) return '\0' + id;
    },
    load(id) {
      if (!/^\0virtual:(manifest|chapter)/.test(id)) return;
      this.addWatchFile(manifestFile);
      const name = id.slice(1);
      const { locales, ...shared } = readManifest();
      if (name === SHARED) return jsonModule(shared);
      if (name === MANIFEST_LOADERS) return loaderModule(Object.keys(locales), MANIFEST);
      if (name === CHAPTER_LOADERS) return loaderModule(Object.keys(locales), CHAPTERS);
      if (name.startsWith(MANIFEST)) return jsonModule(locales[name.slice(MANIFEST.length)]);
      if (name.startsWith(CHAPTERS)) {
        const pattern = `/src/content/locales/${name.slice(CHAPTERS.length)}/chapters/*.md`;
        return `export default import.meta.glob(${JSON.stringify(pattern)});`;
      }
    }
  };
}
