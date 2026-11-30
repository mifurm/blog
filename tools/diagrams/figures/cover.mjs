// Cover / social card: an AI platform inside an isolation boundary, cut off from the cloud.
export const meta = {
  file: 'cover',
  width: 1200,
  height: 630,
  themes: ['light'],
  frame: false,
  title: 'Beyond Data Residency: Architecting Truly Disconnected AI with Azure Local',
  desc: 'Cover illustration. An AI core with speech, translation, data, security, infrastructure and agent services sits inside a dashed isolation boundary. A cloud outside the boundary is disconnected.',
};
// A square-cornered copy is rendered to PNG for the social-share card.
export const variants = [
  { file: 'cover-og', square: true, scratch: true },
  // Text-free artwork used in the website hero (transparent background).
  { file: 'hero-art', art: true, width: 600, height: 600 },
];

export function draw(d, { square = false, art = false } = {}) {
  const W = d.width, H = d.height;
  if (art) return drawArt(d, W / 2, H / 2);
  const R = square ? 0 : 28;
  const clipId = 'cov-clip';
  d.defs.push(`<clipPath id="${clipId}"><rect width="${W}" height="${H}" rx="${R}"/></clipPath>`);

  const cx = 905, cy = 318;
  const bg = d.gradient('cov-bg', 0, 0, W, H, [[0, '#091a35'], [0.55, '#0b2a55'], [1, '#0e4a96']]);
  const glow = d.radial('cov-glow', cx, cy, 430, [[0, '#3f93ff', 0.42], [0.55, '#2a6fd6', 0.14], [1, '#2a6fd6', 0]]);
  const dots = d.pattern('cov-dots', 30, 30, '<circle cx="15" cy="15" r="1.3" fill="#9cc8ff" opacity="0.16"/>');

  d.group({ 'clip-path': `url(#${clipId})` }, () => {
    d.rect(0, 0, W, H, { r: 0, fill: bg });
    d.rect(0, 0, W, H, { r: 0, fill: dots });
    d.rect(0, 0, W, H, { r: 0, fill: glow });
  });

  drawArt(d, cx, cy);

  // ---- text ------------------------------------------------------------
  d.rect(72, 86, 56, 5, { r: 2.5, fill: '#4da3ff' });
  d.label(72, 122, 'REFERENCE ARCHITECTURE', { size: 16, weight: 700, fill: '#8cc2ff', tracking: 0.18 });
  d.text(68, 228, 'Beyond Data', { size: 80, weight: 800, fill: '#ffffff', maxWidth: 560 });
  d.text(68, 312, 'Residency', { size: 80, weight: 800, fill: '#ffffff', maxWidth: 560 });
  d.paragraph(72, 344, 'Architecting truly disconnected AI with Azure Local', { size: 29, weight: 500, fill: '#c6ddfb', width: 500, lh: 1.3 });

  let px = 72;
  for (const label of ['Azure Local', 'Disconnected AI containers', 'Air-gapped operations']) {
    const { width } = d.pill(px, 468, label, { h: 36, size: 15.5, weight: 600, padX: 16, fill: 'rgba(255,255,255,0.09)', color: '#e3f0ff', stroke: '#6aa9f5' });
    px += width + 10;
  }
  d.label(72, 566, 'Michal Furmankiewicz', { size: 21, weight: 700, fill: '#ffffff' });
  d.label(72 + 244, 566, '·  November 2026', { size: 21, weight: 500, fill: '#9fc4f0' });
}

function drawArt(d, cx, cy) {
  const outer = 262, mid = 190;
  const core = d.radial('cov-core', cx - 20, cy - 30, 130, [[0, '#4da0ff'], [1, '#14468d']]);
  d.circle(cx, cy, outer, { stroke: '#8cc2ff', sw: 2.5, dash: '2 11', opacity: 0.6 });
  d.circle(cx, cy, mid, { stroke: '#8cc2ff', sw: 1.5, opacity: 0.3 });
  d.circle(cx, cy, 142, { fill: '#3f93ff', opacity: 0.12 });

  const nodes = [
    ['audio-lines', -90], ['languages', -30], ['database', 30],
    ['lock-keyhole', 90], ['server', 150], ['bot', 210],
  ].map(([icon, deg]) => ({ icon, x: cx + mid * Math.cos((deg * Math.PI) / 180), y: cy + mid * Math.sin((deg * Math.PI) / 180) }));
  for (const n of nodes) d.line(cx, cy, n.x, n.y, { stroke: '#8cc2ff', sw: 1.5, opacity: 0.28 });

  d.circle(cx, cy, 104, { fill: core, stroke: '#a9d2ff', sw: 2.5 });
  d.icon('cpu', cx, cy, 78, { stroke: '#ffffff', sw: 1.7 });
  for (const n of nodes) {
    d.circle(n.x, n.y, 35, { fill: '#0d2a55', stroke: '#8cc2ff', sw: 2 });
    d.icon(n.icon, n.x, n.y, 33, { stroke: '#d9ebff', sw: 1.9 });
  }

  // disconnected cloud
  const cloud = { x: cx + 241, y: cy - 226 };
  d.circle(cloud.x, cloud.y, 34, { fill: '#0d2a55', stroke: '#ff9db0', sw: 2 });
  d.icon('cloud-off', cloud.x, cloud.y, 34, { stroke: '#ffc2cd', sw: 1.9 });
  d.line(cloud.x - 24, cloud.y + 26, cloud.x - 58, cloud.y + 58, { stroke: '#ff9db0', sw: 2.5, dash: '1 8' });
  d.circle(cloud.x - 70, cloud.y + 70, 13, { fill: '#0d2a55', stroke: '#ff9db0', sw: 2 });
  d.icon('x', cloud.x - 70, cloud.y + 70, 15, { stroke: '#ffc2cd', sw: 2.6 });
  d.pill(cx + 153, cy + 210, 'Isolation boundary', { h: 34, size: 15.5, weight: 600, padX: 16, fill: '#0b2750', stroke: '#8cc2ff', color: '#d6e9ff', anchor: 'middle' });
}
