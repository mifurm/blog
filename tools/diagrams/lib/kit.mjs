// Minimal SVG diagram kit: exact text layout (outlined Inter glyphs), Lucide icons, themed colours.
import { createRequire } from 'node:module';
import { measure, glyphRun, wrap, metrics } from './text.mjs';
import { themes } from './theme.mjs';

const require = createRequire(import.meta.url);
const ICONS = require('lucide-static/icon-nodes.json');

const num = (n) => {
  const s = (Math.round(n * 100) / 100).toString();
  return s === '-0' ? '0' : s;
};
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const attrs = (o) =>
  Object.entries(o)
    .filter(([, v]) => v !== undefined && v !== null && v !== false)
    .map(([k, v]) => ` ${k}="${typeof v === 'number' ? num(v) : esc(v)}"`)
    .join('');

export class Diagram {
  constructor({ name, width, height, theme = 'light', title, desc, frame = true }) {
    this.name = name;
    this.frame = frame;
    this.width = width;
    this.height = height;
    this.t = themes[theme];
    this.title = title;
    this.desc = desc;
    this.body = [];
    this.defs = [];
    this.defIds = new Set();
    this.glyphs = new Map();
    this.uid = 0;
    this.warnings = [];
  }

  warn(msg) { this.warnings.push(`[${this.name}/${this.t.name}] ${msg}`); }
  nextId(p = 'i') { return `${p}${++this.uid}`; }
  add(s) { this.body.push(s); return this; }

  /** Resolve a theme token ("blue", "ink"…) or pass raw colours through. */
  c(v) {
    if (v === undefined || v === null) return undefined;
    if (/^(#|rgb|hsl|url|none|transparent|currentColor)/.test(v)) return v;
    if (!(v in this.t)) throw new Error(`Unknown colour token "${v}"`);
    return this.t[v];
  }

  // ---------- defs ----------
  shadow(level = 1) {
    const id = `sh${level}`;
    if (!this.defIds.has(id)) {
      this.defIds.add(id);
      const { color, o1, o2 } = this.t.shadow;
      const [dy, blur, o] = level === 1 ? [2, 3, o1] : [6, 8, o2];
      this.defs.push(
        `<filter id="${id}" x="-15%" y="-15%" width="130%" height="140%" color-interpolation-filters="sRGB">` +
          `<feGaussianBlur in="SourceAlpha" stdDeviation="${blur}"/><feOffset dy="${dy}" result="b"/>` +
          `<feFlood flood-color="${color}" flood-opacity="${o}"/><feComposite in2="b" operator="in"/>` +
          `<feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>`,
      );
    }
    return `url(#${id})`;
  }

  gradient(id, x1, y1, x2, y2, stops) {
    if (/\s/.test(id)) throw new Error(`Invalid SVG id "${id}"`);
    if (this.defIds.has(id)) return `url(#${id})`;
    this.defIds.add(id);
    const s = stops.map(([o, col, op]) => `<stop offset="${o}" stop-color="${this.c(col)}"${op !== undefined ? ` stop-opacity="${op}"` : ''}/>`).join('');
    this.defs.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${num(x1)}" y1="${num(y1)}" x2="${num(x2)}" y2="${num(y2)}">${s}</linearGradient>`);
    return `url(#${id})`;
  }

  radial(id, cx, cy, r, stops) {
    if (this.defIds.has(id)) return `url(#${id})`;
    this.defIds.add(id);
    const s = stops.map(([o, col, op]) => `<stop offset="${o}" stop-color="${this.c(col)}"${op !== undefined ? ` stop-opacity="${op}"` : ''}/>`).join('');
    this.defs.push(`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${num(cx)}" cy="${num(cy)}" r="${num(r)}">${s}</radialGradient>`);
    return `url(#${id})`;
  }

  pattern(id, w, h, inner) {
    if (!this.defIds.has(id)) {
      this.defIds.add(id);
      this.defs.push(`<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${inner}</pattern>`);
    }
    return `url(#${id})`;
  }

  // ---------- primitives ----------
  rect(x, y, w, h, o = {}) {
    const { r = 12, fill = 'card', stroke, sw = 1.5, dash, shadow, opacity } = o;
    return this.add(
      `<rect${attrs({ x, y, width: w, height: h, rx: r, fill: this.c(fill) ?? 'none', stroke: this.c(stroke), 'stroke-width': stroke ? sw : undefined, 'stroke-dasharray': dash, opacity, filter: shadow ? this.shadow(shadow) : undefined })}/>`,
    );
  }

  /** Rounded rectangle with individually rounded corners [tl, tr, br, bl]. */
  roundRect(x, y, w, h, [tl, tr, br, bl], o = {}) {
    const d = `M${num(x + tl)} ${num(y)}H${num(x + w - tr)}Q${num(x + w)} ${num(y)} ${num(x + w)} ${num(y + tr)}V${num(y + h - br)}Q${num(x + w)} ${num(y + h)} ${num(x + w - br)} ${num(y + h)}H${num(x + bl)}Q${num(x)} ${num(y + h)} ${num(x)} ${num(y + h - bl)}V${num(y + tl)}Q${num(x)} ${num(y)} ${num(x + tl)} ${num(y)}Z`;
    return this.path(d, o);
  }

  path(d, o = {}) {
    const { fill = 'none', stroke, sw = 2, dash, opacity, cap = 'round', join = 'round', shadow } = o;
    return this.add(
      `<path${attrs({ d, fill: this.c(fill), stroke: this.c(stroke), 'stroke-width': stroke ? sw : undefined, 'stroke-dasharray': dash, 'stroke-linecap': stroke ? cap : undefined, 'stroke-linejoin': stroke ? join : undefined, opacity, filter: shadow ? this.shadow(shadow) : undefined })}/>`,
    );
  }

  circle(cx, cy, r, o = {}) {
    const { fill = 'none', stroke, sw = 2, dash, opacity, shadow } = o;
    return this.add(
      `<circle${attrs({ cx, cy, r, fill: this.c(fill), stroke: this.c(stroke), 'stroke-width': stroke ? sw : undefined, 'stroke-dasharray': dash, opacity, filter: shadow ? this.shadow(shadow) : undefined })}/>`,
    );
  }

  line(x1, y1, x2, y2, o = {}) {
    const { stroke = 'border', sw = 2, dash, cap = 'round', opacity } = o;
    return this.add(`<line${attrs({ x1, y1, x2, y2, stroke: this.c(stroke), 'stroke-width': sw, 'stroke-dasharray': dash, 'stroke-linecap': cap, opacity })}/>`);
  }

  group(a, fn) {
    const saved = this.body;
    this.body = [];
    fn();
    const inner = this.body.join('');
    this.body = saved;
    return this.add(`<g${attrs(a)}>${inner}</g>`);
  }

  // ---------- text ----------
  /** Single line; y is the baseline. Glyph outlines are shared through <use>. */
  text(x, y, str, o = {}) {
    const { size = 18, weight = 400, fill = 'ink', anchor = 'start', tracking = 0, opacity, maxWidth } = o;
    const { uses, k, width } = glyphRun(str, { size, weight, tracking });
    if (maxWidth && width > maxWidth + 0.5) this.warn(`"${str}" is ${num(width)}px wide (max ${num(maxWidth)})`);
    const x0 = anchor === 'middle' ? x - width / 2 : anchor === 'end' ? x - width : x;
    for (const u of uses) this.glyphs.set(u.id, u.d);
    const refs = uses.map((u) => `<use href="#${u.id}"${u.x ? ` x="${u.x}"` : ''}${u.y ? ` y="${u.y}"` : ''}/>`).join('');
    this.add(`<g${attrs({ transform: `translate(${num(x0)} ${num(y)}) scale(${k.toFixed(6)} ${(-k).toFixed(6)})`, fill: this.c(fill), opacity })}>${refs}</g>`);
    return { width };
  }

  /** Single line vertically centred (by cap height) on cy. */
  label(x, cy, str, o = {}) {
    const size = o.size ?? 18;
    const m = metrics(o.weight ?? 400);
    return this.text(x, cy + (m.capHeight * size) / 2, str, o);
  }

  /** Measure a wrapped paragraph without drawing it. */
  fit(str, { size = 18, weight = 400, width, lh = 1.38, tracking = 0, balance = true } = {}) {
    const lines = wrap(str, width, { size, weight, tracking }, { balance });
    return { lines, height: lines.length * lh * size };
  }

  /** Wrapped paragraph; y is the top of the first line box. anchor 'middle' → x is the centre. */
  paragraph(x, y, str, o = {}) {
    const { size = 18, weight = 400, fill = 'muted', width, lh = 1.38, anchor = 'start', maxLines, tracking = 0, balance = true, opacity } = o;
    const lines = wrap(str, width, { size, weight, tracking }, { balance });
    if (maxLines && lines.length > maxLines) this.warn(`"${String(str).slice(0, 48)}…" wraps to ${lines.length} lines (max ${maxLines})`);
    const m = metrics(weight);
    const lineH = lh * size;
    const base = (lineH - (m.ascent + m.descent) * size) / 2 + m.ascent * size;
    lines.forEach((ln, i) => this.text(x, y + i * lineH + base, ln, { size, weight, fill, anchor, tracking, opacity, maxWidth: width }));
    return { lines, height: lines.length * lineH, bottom: y + lines.length * lineH };
  }

  // ---------- icons ----------
  /** Lucide icon centred on (cx, cy), `size` px square. */
  icon(name, cx, cy, size = 24, o = {}) {
    const nodes = ICONS[name];
    if (!nodes) throw new Error(`Unknown icon "${name}"`);
    const { stroke = 'ink', sw = 2, opacity } = o;
    const inner = nodes.map(([tag, a]) => `<${tag}${attrs(a)}/>`).join('');
    const k = size / 24;
    return this.add(
      `<g${attrs({ transform: `translate(${num(cx - size / 2)} ${num(cy - size / 2)}) scale(${num(k * 1000) / 1000})`, fill: 'none', stroke: this.c(stroke), 'stroke-width': sw, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity })}>${inner}</g>`,
    );
  }

  /** Rounded tile with a centred icon. */
  iconBadge(cx, cy, name, o = {}) {
    const { size = 48, r = 13, bg = 'blueFill', fg = 'blue', border, sw = 2, iconSize } = o;
    this.rect(cx - size / 2, cy - size / 2, size, size, { r, fill: bg, stroke: border, sw: 1.25 });
    return this.icon(name, cx, cy, iconSize ?? Math.round(size * 0.52), { stroke: fg, sw });
  }

  numBadge(cx, cy, n, o = {}) {
    const { r = 16, fill = 'blue', color = 'onAccent', size = 17 } = o;
    this.circle(cx, cy, r, { fill });
    return this.label(cx, cy, String(n), { size, weight: 700, fill: color, anchor: 'middle' });
  }

  /** Pill label. y is the top edge; returns its width. */
  pill(x, y, str, o = {}) {
    const { h = 30, size = 15.5, weight = 600, padX = 14, fill = 'blueFill', stroke, color = 'blueInk', anchor = 'start', tracking = 0, icon, iconColor, minWidth = 0 } = o;
    const tw = measure(str, { size, weight, tracking });
    const iconW = icon ? size + 7 : 0;
    const w = Math.max(minWidth, tw + iconW + padX * 2);
    const x0 = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
    this.rect(x0, y, w, h, { r: h / 2, fill, stroke, sw: 1.25 });
    let tx = x0 + padX;
    if (icon) {
      this.icon(icon, tx + size / 2, y + h / 2, size + 1, { stroke: iconColor ?? color, sw: 2.2 });
      tx += iconW;
    }
    this.label(tx, y + h / 2, str, { size, weight, fill: color, tracking });
    return { width: w, x: x0 };
  }

  /** Orthogonal connector with rounded corners and triangular arrowheads. */
  arrow(pts, o = {}) {
    const { stroke = 'blue', sw = 2.5, dash, r = 14, head = 'end', headLen = 12, headW = 11, dot = false, opacity } = o;
    const P = pts.map(([x, y]) => ({ x, y }));
    const len = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
    const unit = (a, b) => { const L = len(a, b) || 1; return { x: (b.x - a.x) / L, y: (b.y - a.y) / L }; };
    const Q = P.map((p) => ({ ...p }));
    const n = P.length;
    const endDir = unit(P[n - 2], P[n - 1]);
    const startDir = unit(P[1], P[0]);
    if (head === 'end' || head === 'both') Q[n - 1] = { x: P[n - 1].x - endDir.x * (headLen - 1.5), y: P[n - 1].y - endDir.y * (headLen - 1.5) };
    if (head === 'start' || head === 'both') Q[0] = { x: P[0].x - startDir.x * (headLen - 1.5), y: P[0].y - startDir.y * (headLen - 1.5) };
    let d = `M${num(Q[0].x)} ${num(Q[0].y)}`;
    for (let i = 1; i < n - 1; i++) {
      const a = Q[i - 1], b = Q[i], c = Q[i + 1];
      const rr = Math.min(r, len(a, b) / 2, len(b, c) / 2);
      const u1 = unit(a, b), u2 = unit(b, c);
      d += `L${num(b.x - u1.x * rr)} ${num(b.y - u1.y * rr)}Q${num(b.x)} ${num(b.y)} ${num(b.x + u2.x * rr)} ${num(b.y + u2.y * rr)}`;
    }
    d += `L${num(Q[n - 1].x)} ${num(Q[n - 1].y)}`;
    this.path(d, { stroke, sw, dash, opacity });
    const tri = (tip, dir) => {
      const nx = -dir.y, ny = dir.x;
      const bx = tip.x - dir.x * headLen, by = tip.y - dir.y * headLen;
      this.add(`<path${attrs({ d: `M${num(tip.x)} ${num(tip.y)}L${num(bx + nx * headW / 2)} ${num(by + ny * headW / 2)}L${num(bx - nx * headW / 2)} ${num(by - ny * headW / 2)}Z`, fill: this.c(stroke), stroke: this.c(stroke), 'stroke-width': 1, 'stroke-linejoin': 'round', opacity })}/>`);
    };
    if (head === 'end' || head === 'both') tri(P[n - 1], endDir);
    if (head === 'start' || head === 'both') tri(P[0], startDir);
    if (dot) this.circle(P[0].x, P[0].y, 4.5, { fill: stroke, opacity });
    return this;
  }


  // ---------- tone-based building blocks ----------
  /** Colour set for a semantic tone ("blue", "purple", "teal", "amber", "green", "red", "slate"). */
  tone(name) {
    if (name === 'neutral') return { fg: 'muted', ink: 'ink', fill: 'cardAlt', mid: 'border' };
    return { fg: name, ink: `${name}Ink`, fill: `${name}Fill`, mid: `${name}Mid` };
  }

  /** Tinted panel with an uppercase caption (and optional icon / sub-caption) at its top-left. */
  container(x, y, w, h, o = {}) {
    const { tone = 'blue', label, sub, icon, dash, r = 18, fill, stroke, sw = 1.5, labelY = 28, labelX = 22, labelSize = 14.5 } = o;
    const t = this.tone(tone);
    this.rect(x, y, w, h, { r, fill: fill ?? t.fill, stroke: stroke ?? t.mid, sw, dash });
    let lx = x + labelX;
    if (icon) { this.icon(icon, lx + 10, y + labelY, 20, { stroke: t.ink, sw: 2.2 }); lx += 30; }
    if (label) {
      const { width } = this.label(lx, y + labelY, label.toUpperCase(), { size: labelSize, weight: 700, fill: t.ink, tracking: 0.1 });
      if (sub) this.label(lx + width + 14, y + labelY, sub, { size: 16, weight: 500, fill: 'muted' });
    }
    return this;
  }

  /** Small status chip with a coloured dot (GA / Preview / Approval…). Returns its width. */
  chip(x, y, str, o = {}) {
    const { tone = 'green', h = 26, size = 14.5, anchor = 'start', dot = true } = o;
    const t = this.tone(tone);
    const tw = measure(str, { size, weight: 700, tracking: 0.02 });
    const w = tw + 24 + (dot ? 14 : 0);
    const x0 = anchor === 'end' ? x - w : x;
    this.rect(x0, y, w, h, { r: h / 2, fill: t.fill, stroke: t.mid, sw: 1.25 });
    let tx = x0 + 12;
    if (dot) { this.circle(tx + 3.5, y + h / 2, 3.5, { fill: t.fg }); tx += 14; }
    this.label(tx, y + h / 2, str, { size, weight: 700, fill: t.ink, tracking: 0.02 });
    return { width: w, x: x0 };
  }

  /**
   * Standard card: icon tile + title on one line, body text below.
   * Returns the bottom of the content so callers can verify / equalise heights.
   */
  card(x, y, w, h, o = {}) {
    const { tone = 'blue', title, body, icon, chip, chipTone, titleSize = 19.5, bodySize = 16.5, pad = 16, shadow = 1, fill = 'card', border, dash, lh = 1.36, tile = 40, titleWeight = 700, r = 14, bodyFill = 'muted', accent, stack = false } = o;
    const t = this.tone(tone);
    this.rect(x, y, w, h, { r, fill, stroke: border ?? t.mid, sw: 1.5, dash, shadow });
    if (accent) this.roundRect(x, y, 6, h, [r, 0, 0, r], { fill: t.fg });
    let ty = y + pad;
    let textX = x + pad + (accent ? 4 : 0);
    if (stack) {
      const sx = textX;
      if (icon) this.iconBadge(sx + tile / 2, ty + tile / 2, icon, { size: tile, bg: t.fill, fg: t.fg, r: 11, border: t.mid });
      ty += (icon ? tile + 12 : 0);
      const ttl = this.paragraph(sx, ty, title, { size: titleSize, weight: titleWeight, fill: 'ink', width: x + w - pad - sx, lh: 1.2 });
      let bottom = ttl.bottom;
      if (body) bottom = this.paragraph(sx, bottom + 8, body, { size: bodySize, fill: bodyFill, width: x + w - pad - sx, lh }).bottom;
      if (bottom + pad > y + h + 0.5) this.warn(`card "${title}" content (${Math.round(bottom + pad - y)}px) exceeds height ${Math.round(h)}px`);
      return { bottom };
    }
    const chipW = chip ? this.chip(x + w - pad, y + pad - 2, chip, { tone: chipTone ?? tone, anchor: 'end' }).width : 0;
    if (icon) {
      this.iconBadge(textX + tile / 2, ty + tile / 2, icon, { size: tile, bg: t.fill, fg: t.fg, r: 11, border: t.mid });
      textX += tile + 12;
    }
    const titleW = x + w - pad - textX - (chip ? chipW + 8 : 0);
    const tl = this.fit(title, { size: titleSize, weight: titleWeight, width: titleW, lh: 1.2, balance: true });
    const titleH = tl.height;
    const rowH = icon ? Math.max(tile, titleH) : titleH;
    this.paragraph(textX, ty + (rowH - titleH) / 2, title, { size: titleSize, weight: titleWeight, fill: 'ink', width: titleW, lh: 1.2 });
    ty += rowH;
    let bottom = ty;
    if (body) {
      const bx = x + pad + (accent ? 4 : 0);
      const p = this.paragraph(bx, ty + 10, body, { size: bodySize, weight: 400, fill: bodyFill, width: x + w - pad - bx, lh });
      bottom = p.bottom;
    }
    if (bottom + pad > y + h + 0.5) this.warn(`card "${title}" content (${Math.round(bottom + pad - y)}px) exceeds height ${Math.round(h)}px`);
    return { bottom };
  }

  /** Height a card needs for the given content (mirrors card()). */
  cardHeight(w, o = {}) {
    const { title, body, icon, chip, titleSize = 19.5, bodySize = 16.5, pad = 16, lh = 1.36, tile = 40, titleWeight = 700, accent, stack = false } = o;
    if (stack) {
      const sw = w - 2 * pad - (accent ? 4 : 0);
      let hh = pad + (icon ? tile + 12 : 0) + this.fit(title, { size: titleSize, weight: titleWeight, width: sw, lh: 1.2 }).height;
      if (body) hh += 8 + this.fit(body, { size: bodySize, width: sw, lh }).height;
      return Math.ceil(hh + pad);
    }
    let textX = pad + (accent ? 4 : 0);
    const chipW = chip ? measure(chip, { size: 14.5, weight: 700, tracking: 0.02 }) + 38 : 0;
    if (icon) textX += tile + 12;
    const titleW = w - pad - textX - (chip ? chipW + 8 : 0);
    const th = this.fit(title, { size: titleSize, weight: titleWeight, width: titleW, lh: 1.2 }).height;
    let h = pad + (icon ? Math.max(tile, th) : th);
    if (body) h += 10 + this.fit(body, { size: bodySize, width: w - pad - (pad + (accent ? 4 : 0)), lh }).height;
    return Math.ceil(h + pad);
  }

  // ---------- composition helpers ----------
  /**
   * Compact service row: tinted icon tile, name, one descriptive line, optional third line and an optional
   * status chip on the title line. Text is centred vertically in the row.
   */
  row(x, y, w, h, o = {}) {
    const { icon, tone = 'blue', title, sub, extra, chip, chipTone = 'green', dash, tile = 34, titleSize = 17, subSize = 14.5 } = o;
    const t = this.tone(tone);
    this.rect(x, y, w, h, { r: 12, fill: 'card', stroke: t.mid, sw: 1.5, dash, shadow: dash ? 0 : 1 });
    let tx = x + 14;
    if (icon) {
      this.iconBadge(x + 12 + tile / 2, y + h / 2, icon, { size: tile, bg: t.fill, fg: t.fg, border: t.mid, r: 10, iconSize: Math.round(tile * 0.56) });
      tx = x + 12 + tile + 12;
    }
    const right = x + w - 12;
    const chipW = chip ? measure(chip, { size: 14.5, weight: 700, tracking: 0.02 }) + 38 + 10 : 0;
    const tw = right - tx;
    const lines = [
      { str: title, size: titleSize, weight: 700, fill: 'ink', lh: 1.2, width: tw - chipW },
      sub && { str: sub, size: subSize, weight: 400, fill: 'muted', lh: 1.3, width: tw },
      extra && { str: extra, size: subSize - 1, weight: 700, fill: t.ink, lh: 1.25, width: tw },
    ].filter(Boolean);
    const fits = lines.map((l) => this.fit(l.str, { size: l.size, weight: l.weight, width: l.width, lh: l.lh }));
    const total = fits.reduce((s, f) => s + f.height, 0) + (lines.length - 1) * 3;
    if (total + 12 > h) this.warn(`row "${title}" content (${Math.round(total + 12)}px) exceeds height ${Math.round(h)}px`);
    let cy = y + (h - total) / 2;
    if (chip) this.chip(right, cy + fits[0].height / 2 - 13, chip, { tone: chipTone, anchor: 'end' });
    lines.forEach((l, i) => {
      this.paragraph(tx, cy, l.str, { size: l.size, weight: l.weight, fill: l.fill, width: l.width, lh: l.lh });
      cy += fits[i].height + 3;
    });
    return { bottom: y + h };
  }

  /** Standard header: eyebrow, title and subtitle. Returns the y coordinate where content can start. */
  header({ eyebrow, title, subtitle, x = 44, y = 40, width }) {
    let cy = y;
    if (eyebrow) {
      this.label(x, cy + 8, eyebrow.toUpperCase(), { size: 14.5, weight: 700, fill: 'blue', tracking: 0.14 });
      cy += 30;
    }
    this.text(x, cy + 30, title, { size: 35, weight: 800, fill: 'ink', maxWidth: width });
    cy += 46;
    if (subtitle) {
      const p = this.paragraph(x, cy, subtitle, { size: 19, weight: 400, fill: 'muted', width: width ?? this.width - x * 2, lh: 1.35, balance: true });
      cy = p.bottom;
    }
    return cy;
  }

  footer(text = 'Beyond Data Residency  ·  Michal Furmankiewicz') {
    this.label(this.width - 36, this.height - 24, text, { size: 14.5, weight: 500, fill: 'faint', anchor: 'end' });
  }

  toSVG() {
    const { width: w, height: h } = this;
    const idT = `${this.name}-t`, idD = `${this.name}-d`;
    const frame = this.frame ? `<rect${attrs({ x: 0.75, y: 0.75, width: w - 1.5, height: h - 1.5, rx: 22, fill: this.c('frame'), stroke: this.c('frameStroke'), 'stroke-width': 1.5 })}/>` : '';
    return (
      `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="${idT} ${idD}">` +
      `<title id="${idT}">${esc(this.title)}</title><desc id="${idD}">${esc(this.desc)}</desc>` +
      `<defs>${this.defs.join('')}${[...this.glyphs].map(([id, d]) => `<path id="${id}" d="${d}"/>`).join('')}</defs>` +
      frame +
      this.body.join('') +
      `</svg>\n`
    );
  }
}
