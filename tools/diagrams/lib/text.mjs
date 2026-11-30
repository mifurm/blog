// Text engine: shapes text with Inter (GPOS kerning) and converts glyphs to SVG outlines,
// so the published diagrams render pixel-identically on every platform and font stack.
import { createRequire } from 'node:module';
import * as fontkit from 'fontkit';

const require = createRequire(import.meta.url);
const WEIGHTS = [400, 500, 600, 700, 800];
const fonts = new Map();
const glyphCache = new Map();
const NO_LIGATURES = { liga: false, clig: false, calt: false };

function font(weight) {
  if (!WEIGHTS.includes(weight)) throw new Error(`Unsupported weight ${weight}`);
  if (!fonts.has(weight)) {
    const file = require.resolve(`@fontsource/inter/files/inter-latin-${weight}-normal.woff`);
    fonts.set(weight, fontkit.openSync(file));
  }
  return fonts.get(weight);
}

function glyphCommands(weight, glyph) {
  const key = `${weight}:${glyph.id}`;
  if (!glyphCache.has(key)) glyphCache.set(key, glyph.path.commands);
  return glyphCache.get(key);
}

const fmt = (n) => {
  const s = (Math.round(n * 100) / 100).toString();
  return s === '-0' ? '0' : s;
};

export const metrics = (weight = 400) => {
  const f = font(weight);
  return { upm: f.unitsPerEm, capHeight: f.capHeight / f.unitsPerEm, xHeight: f.xHeight / f.unitsPerEm, ascent: f.ascent / f.unitsPerEm, descent: -f.descent / f.unitsPerEm };
};

function shape(str, weight) {
  const f = font(weight);
  const run = f.layout(str, NO_LIGATURES);
  const missing = run.glyphs.filter((g) => g.id === 0).length;
  if (missing) throw new Error(`Glyph(s) missing in Inter for "${str}"`);
  return { f, run };
}

/** Width in px of a single line of text. `tracking` is letter-spacing in em. */
export function measure(str, { size = 16, weight = 400, tracking = 0 } = {}) {
  if (!str) return 0;
  const { f, run } = shape(str, weight);
  return (run.advanceWidth * size) / f.unitsPerEm + tracking * size * (run.glyphs.length - 1);
}

/** Converts one line of text to an SVG path (`d`) with its baseline at (x, y). */
export function textPath(str, { x = 0, y = 0, size = 16, weight = 400, tracking = 0, anchor = 'start' } = {}) {
  const { f, run } = shape(str, weight);
  const s = size / f.unitsPerEm;
  const n = run.glyphs.length;
  const width = run.advanceWidth * s + tracking * size * (n - 1);
  const x0 = anchor === 'middle' ? x - width / 2 : anchor === 'end' ? x - width : x;
  let pen = 0;
  const out = [];
  for (let i = 0; i < n; i++) {
    const g = run.glyphs[i];
    const p = run.positions[i];
    const ox = x0 + pen + p.xOffset * s;
    const oy = y - p.yOffset * s;
    for (const c of glyphCommands(weight, g)) {
      const a = c.args;
      switch (c.command) {
        case 'moveTo': out.push(`M${fmt(ox + a[0] * s)} ${fmt(oy - a[1] * s)}`); break;
        case 'lineTo': out.push(`L${fmt(ox + a[0] * s)} ${fmt(oy - a[1] * s)}`); break;
        case 'quadraticCurveTo': out.push(`Q${fmt(ox + a[0] * s)} ${fmt(oy - a[1] * s)} ${fmt(ox + a[2] * s)} ${fmt(oy - a[3] * s)}`); break;
        case 'bezierCurveTo': out.push(`C${fmt(ox + a[0] * s)} ${fmt(oy - a[1] * s)} ${fmt(ox + a[2] * s)} ${fmt(oy - a[3] * s)} ${fmt(ox + a[4] * s)} ${fmt(oy - a[5] * s)}`); break;
        case 'closePath': out.push('Z'); break;
        default: throw new Error(`Unknown path command ${c.command}`);
      }
    }
    pen += p.xAdvance * s + tracking * size;
  }
  return { d: out.join(''), width };
}


/** Compact relative path data for a glyph outline in font units (integers, y up). */
function glyphPathData(weight, glyph) {
  const key = `d${weight}:${glyph.id}`;
  if (glyphCache.has(key)) return glyphCache.get(key);
  const join = (nums) => nums.reduce((acc, n, i) => acc + (i && n >= 0 ? ' ' : '') + n, '');
  let cx = 0, cy = 0, out = '';
  for (const c of glyph.path.commands) {
    const a = c.args.map(Math.round);
    switch (c.command) {
      case 'moveTo': out += `M${join([a[0], a[1]])}`; cx = a[0]; cy = a[1]; break;
      case 'lineTo': out += `l${join([a[0] - cx, a[1] - cy])}`; cx = a[0]; cy = a[1]; break;
      case 'quadraticCurveTo': out += `q${join([a[0] - cx, a[1] - cy, a[2] - cx, a[3] - cy])}`; cx = a[2]; cy = a[3]; break;
      case 'bezierCurveTo': out += `c${join([a[0] - cx, a[1] - cy, a[2] - cx, a[3] - cy, a[4] - cx, a[5] - cy])}`; cx = a[4]; cy = a[5]; break;
      case 'closePath': out += 'z'; break;
      default: throw new Error(`Unknown path command ${c.command}`);
    }
  }
  glyphCache.set(key, out);
  return out;
}

/**
 * Lays out one line as shared-glyph references.
 * Returns the uses (font-unit x/y offsets), the font-unit→px scale and the line width.
 */
export function glyphRun(str, { size = 16, weight = 400, tracking = 0 } = {}) {
  const { f, run } = shape(str, weight);
  const k = size / f.unitsPerEm;
  const n = run.glyphs.length;
  const width = run.advanceWidth * k + tracking * size * (n - 1);
  const trackUnits = (tracking * size) / k;
  let pen = 0;
  const uses = [];
  for (let i = 0; i < n; i++) {
    const g = run.glyphs[i];
    const p = run.positions[i];
    const d = glyphPathData(weight, g);
    if (d) uses.push({ id: `g${weight / 100}-${g.id}`, d, x: Math.round(pen + p.xOffset), y: Math.round(p.yOffset) });
    pen += p.xAdvance + trackUnits;
  }
  return { uses, k, width };
}

/** Greedy word wrap with optional balancing (same line count, narrowest width). */
export function wrap(str, maxWidth, opts = {}, { balance = true } = {}) {
  const lines = [];
  for (const para of String(str).split('\n')) lines.push(...wrapOne(para, maxWidth, opts, balance));
  return lines;
}

function greedy(words, maxWidth, opts) {
  const lines = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? `${cur} ${w}` : w;
    if (!cur || measure(test, opts) <= maxWidth) cur = test;
    else { lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines;
}

function wrapOne(para, maxWidth, opts, balance) {
  const words = para.split(/ +/).filter(Boolean).map((w) => w.replace(/\u00a0/g, ' '));
  if (!words.length) return [''];
  let lines = greedy(words, maxWidth, opts);
  if (balance && lines.length > 1) {
    let lo = Math.max(...words.map((w) => measure(w, opts)));
    let hi = maxWidth;
    while (hi - lo > 1) {
      const mid = (lo + hi) / 2;
      if (greedy(words, mid, opts).length === lines.length) hi = mid; else lo = mid;
    }
    lines = greedy(words, hi + 0.5, opts);
  }
  return lines;
}
