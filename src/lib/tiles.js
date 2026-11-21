// Six plain-language tile cards on each locale landing page. The chapter each
// tile links to is fixed by decimal number (TILE_TOPICS); its slug varies by
// locale and is looked up from that locale's own chapters. Tile text lives in
// tiles/<locale>.json or tiles/<language>.json; a locale without its own file
// falls back to its language, and a language without a file shows the English tiles.

/** One tile card: a plain-language benefit and a link to the chapter with more. */
/** @typedef {{ title: string, text: string, link: string }} Tile */

/** Chapter decimals the six tiles link to, in order. */
export const TILE_TOPICS = ['1.2', '2.4', '3.1', '4.2', '6.4', '8.1'];

/** @type {Record<string, Tile[]>} */
const files = import.meta.glob('./tiles/*.json', { eager: true, import: 'default' });

/** @type {Record<string, Tile[]>} */
const byCode = {};
for (const [path, tiles] of Object.entries(files)) {
  byCode[path.replace('./tiles/', '').replace('.json', '')] = /** @type {Tile[]} */ (tiles);
}

/**
 * @param {string} locale a locale code such as "de-001" or "pt-br"
 * @returns {Tile[]}
 */
export function tilesFor(locale) {
  const code = locale.toLowerCase();
  return byCode[code] ?? byCode[code.split('-')[0]] ?? byCode.en;
}
