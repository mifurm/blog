// Generates every article diagram (light + dark SVG) into each article's images folder.
// Figures of the first article live directly in figures/; every later article has figures/<slug>/.
// Usage: node build.mjs [--article <slug>] [filter ...]   e.g. node build.mjs --article my-article fig-02
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { Diagram } from './lib/kit.mjs';
import { FIGURES, LEGACY_SLUG, outDir, previewDir } from './lib/paths.mjs';

const args = process.argv.slice(2);
const at = args.indexOf('--article');
const onlyArticle = at >= 0 ? args[at + 1] : null;
const filters = args.filter((_, i) => at < 0 || (i !== at && i !== at + 1));

const sources = [];
for (const entry of fs.readdirSync(FIGURES, { withFileTypes: true })) {
  if (entry.isFile() && entry.name.endsWith('.mjs')) {
    sources.push({ slug: LEGACY_SLUG, name: entry.name, file: path.join(FIGURES, entry.name) });
  } else if (entry.isDirectory()) {
    for (const name of fs.readdirSync(path.join(FIGURES, entry.name)).filter((n) => n.endsWith('.mjs'))) {
      sources.push({ slug: entry.name, name, file: path.join(FIGURES, entry.name, name) });
    }
  }
}
sources.sort((a, b) => a.slug.localeCompare(b.slug) || a.name.localeCompare(b.name));

let warnings = 0;
for (const s of sources) {
  if (onlyArticle && s.slug !== onlyArticle) continue;
  if (filters.length && !filters.some((o) => s.name.includes(o))) continue;
  fs.mkdirSync(outDir(s.slug), { recursive: true });
  fs.mkdirSync(previewDir(s.slug), { recursive: true });
  const { meta, draw, variants = [] } = await import(pathToFileURL(s.file).href);
  for (const v of [{}, ...variants]) {
    const file = v.file ?? meta.file;
    for (const theme of meta.themes ?? ['light', 'dark']) {
      const d = new Diagram({ name: file, width: v.width ?? meta.width, height: v.height ?? meta.height, theme, title: meta.title, desc: meta.desc, frame: meta.frame });
      draw(d, v);
      for (const w of d.warnings) { console.warn('WARN', w); warnings++; }
      const out = path.join(v.scratch ? previewDir(s.slug) : outDir(s.slug), `${file}${theme === 'dark' ? '-dark' : ''}.svg`);
      fs.writeFileSync(out, d.toSVG());
      console.log('wrote', path.relative(process.cwd(), out), `${(fs.statSync(out).size / 1024).toFixed(0)} KB`);
    }
  }
}
if (warnings) { console.error(`${warnings} layout warning(s)`); process.exitCode = 1; }
