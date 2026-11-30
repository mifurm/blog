// Renders the generated SVGs to PNG (via headless Chromium) for visual QA and for the social-share card.
// Usage: node render-png.mjs [--scale 2] [--out dir] [filter ...]
//        node render-png.mjs --og            -> writes articles/.../images/og-card.png (1200x630)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { OUT, PREVIEW } from './lib/paths.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const flag = (n) => args.includes(n);
const val = (n, d) => (args.includes(n) ? args[args.indexOf(n) + 1] : d);
const scale = Number(val('--scale', 1));
const outDir = path.resolve(val('--out', path.join(here, '_preview')));
const skip = new Set(['--scale', '--out', val('--scale'), val('--out'), '--og']);
const filters = args.filter((a) => !skip.has(a));

fs.mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: scale });

async function shoot(svgFile, pngFile, { pad = 0, bg } = {}) {
  const svg = fs.readFileSync(svgFile, 'utf8');
  const [, w, h] = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
  const dark = svgFile.endsWith('-dark.svg');
  const html = path.join(outDir, `_wrap-${path.basename(svgFile)}.html`);
  fs.writeFileSync(html, `<!doctype html><meta charset=utf-8><body style="margin:0;padding:${pad}px;background:${bg ?? (dark ? '#0d1117' : '#ffffff')}"><img src="file://${svgFile}" width="${w}" height="${h}" style="display:block"></body>`);
  await page.setViewportSize({ width: Math.ceil(Number(w) + pad * 2), height: Math.ceil(Number(h) + pad * 2) });
  await page.goto(`file://${html}`);
  await page.screenshot({ path: pngFile, fullPage: true, omitBackground: bg === 'transparent' });
  fs.unlinkSync(html);
  console.log('png', path.relative(process.cwd(), pngFile));
}

if (flag('--og')) {
  await shoot(path.join(PREVIEW, 'cover-og.svg'), path.join(OUT, 'og-card.png'), { bg: '#0b1d3a' });
} else {
  for (const f of fs.readdirSync(OUT).filter((n) => n.endsWith('.svg')).sort()) {
    if (filters.length && !filters.some((x) => f.includes(x))) continue;
    await shoot(path.join(OUT, f), path.join(outDir, f.replace('.svg', '.png')), { pad: 24 });
  }
}
await browser.close();
