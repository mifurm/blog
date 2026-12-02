// Cover / social card: applications reach AI models through one gateway, while an observability layer records every call.
export const meta = {
  file: 'cover',
  width: 1200,
  height: 630,
  themes: ['light'],
  frame: false,
  title: 'Building an Enterprise AI Gateway with LiteLLM and Langfuse on Microsoft Azure',
  desc: 'Cover illustration. Applications and agents send requests into a central AI gateway hub, which routes them to four AI model providers. A dashed telemetry line runs from the gateway to an observability panel showing traces.',
};
// A square-cornered copy is rendered to PNG for the social-share card.
export const variants = [
  { file: 'cover-og', square: true, scratch: true },
  // Text-free artwork used in the website hero (transparent background).
  { file: 'hero-art', art: true, width: 600, height: 600 },
];

export function draw(d, { square = false, art = false } = {}) {
  const W = d.width, H = d.height;
  if (art) return drawArt(d, W / 2, 276);
  const R = square ? 0 : 28;
  const clipId = 'cov-clip';
  d.defs.push(`<clipPath id="${clipId}"><rect width="${W}" height="${H}" rx="${R}"/></clipPath>`);

  const cx = 905, cy = 291;
  const bg = d.gradient('cov-bg', 0, 0, W, H, [[0, '#0a1230'], [0.55, '#15206a'], [1, '#1d4fa8']]);
  const glow = d.radial('cov-glow', cx, cy, 440, [[0, '#7b6dff', 0.4], [0.55, '#5a52e0', 0.13], [1, '#5a52e0', 0]]);
  const dots = d.pattern('cov-dots', 30, 30, '<circle cx="15" cy="15" r="1.3" fill="#a9b4ff" opacity="0.15"/>');

  d.group({ 'clip-path': `url(#${clipId})` }, () => {
    d.rect(0, 0, W, H, { r: 0, fill: bg });
    d.rect(0, 0, W, H, { r: 0, fill: dots });
    d.rect(0, 0, W, H, { r: 0, fill: glow });
  });

  drawArt(d, cx, cy);

  // ---- text ------------------------------------------------------------
  d.rect(72, 86, 56, 5, { r: 2.5, fill: '#8f86ff' });
  d.label(72, 122, 'REFERENCE ARCHITECTURE', { size: 16, weight: 700, fill: '#b7b1ff', tracking: 0.18 });
  d.text(68, 220, 'Enterprise AI', { size: 76, weight: 800, fill: '#ffffff', maxWidth: 560 });
  d.text(68, 300, 'Gateway', { size: 76, weight: 800, fill: '#ffffff', maxWidth: 560 });
  d.paragraph(72, 332, 'LiteLLM and Langfuse on Microsoft Azure', { size: 29, weight: 500, fill: '#d3d0ff', width: 500, lh: 1.3 });

  let px = 72;
  for (const label of ['LiteLLM gateway', 'Langfuse observability', 'AKS']) {
    const { width } = d.pill(px, 468, label, { h: 36, size: 15.5, weight: 600, padX: 16, fill: 'rgba(255,255,255,0.09)', color: '#e8e6ff', stroke: '#9d95ff' });
    px += width + 10;
  }
  d.label(72, 566, 'Michal Furmankiewicz', { size: 21, weight: 700, fill: '#ffffff' });
  d.label(72 + 244, 566, '·  December 2026', { size: 21, weight: 500, fill: '#b9b4f2' });
}

// Straight arrow between two circles, trimmed to their edges.
function link(d, a, ra, b, rb, o = {}) {
  const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy);
  const ux = dx / L, uy = dy / L;
  d.arrow([[a.x + ux * (ra + 5), a.y + uy * (ra + 5)], [b.x - ux * (rb + 5), b.y - uy * (rb + 5)]], { stroke: '#b5afff', sw: 2, headLen: 9, headW: 9, opacity: 0.55, ...o });
}

function drawArt(d, cx, cy) {
  const hub = { x: cx, y: cy }, hubR = 88;
  const core = d.radial('cov-core', cx - 20, cy - 28, 120, [[0, '#a79fff'], [1, '#3d33b3']]);
  d.circle(cx, cy, 148, { stroke: '#b5afff', sw: 1.5, opacity: 0.18 });
  d.circle(cx, cy, 120, { stroke: '#b5afff', sw: 2.5, dash: '2 10', opacity: 0.45 });

  const apps = [['app-window', -120], ['bot', 0], ['workflow', 120]].map(([icon, dy]) => ({ icon, x: cx - 228, y: cy + dy }));
  const models = [['brain-circuit', -165], ['sparkles', -55], ['cloud', 55], ['cpu', 165]].map(([icon, dy]) => ({ icon, x: cx + 228, y: cy + dy }));
  for (const n of apps) link(d, n, 32, hub, hubR);
  for (const n of models) link(d, hub, hubR, n, 32);

  d.circle(cx, cy, hubR, { fill: core, stroke: '#cfcaff', sw: 2.5 });
  d.icon('waypoints', cx, cy, 70, { stroke: '#ffffff', sw: 1.7 });
  for (const n of [...apps, ...models]) {
    d.circle(n.x, n.y, 32, { fill: '#10205e', stroke: '#b5afff', sw: 2 });
    d.icon(n.icon, n.x, n.y, 30, { stroke: '#e3e1ff', sw: 1.9 });
  }
  d.pill(cx - 228, cy - 188, 'Apps and agents', { h: 32, size: 15, weight: 600, padX: 14, fill: '#0f1d57', stroke: '#8f86ff', color: '#dcd9ff', anchor: 'middle' });
  d.pill(cx + 228 + 32, cy - 238, 'Model providers', { h: 32, size: 15, weight: 600, padX: 14, fill: '#0f1d57', stroke: '#8f86ff', color: '#dcd9ff', anchor: 'end' });
  d.pill(cx, cy + hubR - 16, 'AI gateway', { h: 32, size: 15, weight: 700, padX: 16, fill: '#251d8a', stroke: '#cfcaff', color: '#ffffff', anchor: 'middle' });

  // telemetry line into the observability panel
  const py = cy + 178;
  d.line(cx, cy + hubR + 20, cx, py - 4, { stroke: '#5fe3d6', sw: 2.5, dash: '1 8', opacity: 0.9 });
  d.circle(cx, py - 4, 4.5, { fill: '#5fe3d6' });
  d.rect(cx - 150, py, 300, 100, { r: 18, fill: '#0b2c4d', stroke: '#5fe3d6', sw: 2 });
  d.icon('scan-eye', cx - 122, py + 26, 26, { stroke: '#8ff0e4', sw: 2 });
  d.label(cx - 100, py + 26, 'Observability', { size: 15.5, weight: 700, fill: '#c3f7f1' });
  const bars = [[0, 88, '#5fe3d6'], [26, 118, '#a79fff'], [58, 74, '#5fe3d6'], [30, 96, '#a79fff']];
  bars.forEach(([off, w, fill], i) => d.rect(cx - 126 + off, py + 50 + i * 11, w, 7, { r: 3.5, fill, opacity: 0.9 }));
  d.path(`M${cx + 40} ${py + 84}l16 -14l14 8l18 -22l16 10l14 -16`, { stroke: '#8ff0e4', sw: 2.5 });
}
