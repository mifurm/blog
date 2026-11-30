// Generates every article diagram (light + dark SVG) into the article's images folder.
// Usage: node build.mjs [filter ...]   e.g. node build.mjs fig-02
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Diagram } from './lib/kit.mjs';
import { OUT, PREVIEW } from './lib/paths.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const only = process.argv.slice(2);

fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(PREVIEW, { recursive: true });
const files = fs.readdirSync(path.join(here, 'figures')).filter((f) => f.endsWith('.mjs')).sort();
let warnings = 0;
for (const f of files) {
  if (only.length && !only.some((o) => f.includes(o))) continue;
  const { meta, draw, variants = [] } = await import(pathToFileURL(path.join(here, 'figures', f)).href);
  for (const v of [{}, ...variants]) {
    const file = v.file ?? meta.file;
    for (const theme of meta.themes ?? ['light', 'dark']) {
      const d = new Diagram({ name: file, width: v.width ?? meta.width, height: v.height ?? meta.height, theme, title: meta.title, desc: meta.desc, frame: meta.frame });
      draw(d, v);
      for (const w of d.warnings) { console.warn('WARN', w); warnings++; }
      const out = path.join(v.scratch ? PREVIEW : OUT, `${file}${theme === 'dark' ? '-dark' : ''}.svg`);
      fs.writeFileSync(out, d.toSVG());
      console.log('wrote', path.relative(process.cwd(), out), `${(fs.statSync(out).size / 1024).toFixed(0)} KB`);
    }
  }
}
if (warnings) { console.error(`${warnings} layout warning(s)`); process.exitCode = 1; }
