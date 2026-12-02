import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(here, '..');
export const FIGURES = path.join(ROOT, 'figures');
export const ARTICLES = path.resolve(ROOT, '../../articles');

// The first article's figure modules sit directly in figures/. Every later article keeps its own
// modules in figures/<slug>/ and gets its own output folder.
export const LEGACY_SLUG = 'beyond-data-residency';

export const outDir = (slug) => path.join(ARTICLES, slug, 'images');
export const previewDir = (slug) => path.join(ROOT, '_preview', slug);
