import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(here, '..');
export const OUT = path.resolve(ROOT, '../../articles/beyond-data-residency/images');
export const PREVIEW = path.resolve(ROOT, '_preview');
