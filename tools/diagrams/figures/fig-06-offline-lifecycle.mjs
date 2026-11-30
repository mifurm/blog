// Figure 6 — controlled offline software lifecycle (section 5). Replaces the AI-generated raster "Figure 2".
export const meta = {
  file: 'fig-06-offline-lifecycle',
  width: 1200,
  height: 900,
  title: 'Controlled offline software lifecycle',
  desc: 'Seven steps across an isolation boundary. In the external preparation zone: approved sources, security validation and a signed offline package. After an approved transfer across the isolation boundary, in the isolated environment: controlled import, local artifact registry, local deployment with rollback, and local monitoring.',
};

const prep = [
  { icon: 'cloud-download', title: 'Approved sources', body: 'Obtain software, container images, models and dependencies from trusted, approved sources.' },
  { icon: 'shield-check', title: 'Security validation', body: 'Scan for vulnerabilities, verify integrity and compatibility, and validate against policy.' },
  { icon: 'package-check', title: 'Offline package', body: 'Create a signed package with every required artifact, license file, metadata and checksum.' },
];
const local = [
  { icon: 'hard-drive-download', title: 'Controlled import', body: 'Transfer the package through an approved process and import it.' },
  { icon: 'archive', title: 'Local artifact registry', body: 'Store approved artifacts with access control and retention policies.' },
  { icon: 'rocket', title: 'Local deployment', body: 'Deploy to Azure Local, AKS or VMs from validated artifacts with repeatable processes.' },
  { icon: 'activity', title: 'Local monitoring', body: 'Monitor health, compliance and usage locally. Keep audit logs.' },
];
const payload = ['Container images', 'Models', 'License files', 'Checksums'];

export function draw(d) {
  const W = d.width, M = 44;
  let y = d.header({ eyebrow: 'Operating without the cloud', title: 'Controlled offline software lifecycle', subtitle: 'Prepare and validate artifacts in an approved environment, transfer them across an authorized boundary,\nthen deploy from a local registry.', width: W - 2 * M - 20 });
  y += 24;

  const cx = M, cw = W - 2 * M, inner = cw - 32, ix = cx + 16;
  const o = { titleSize: 19, bodySize: 16, tile: 40, shadow: 1 };

  // ---- zone 1: external preparation ----
  const g1 = 40, w1 = (inner - 2 * g1) / 3;
  const h1 = Math.max(...prep.map((c) => d.cardHeight(w1, { ...c, ...o })));
  const z1 = y, z1h = 56 + h1 + 18;
  d.container(cx, z1, cw, z1h, { tone: 'blue', label: 'External preparation zone', sub: 'Connected · approved tooling', icon: 'globe' });
  prep.forEach((c, i) => {
    const x = ix + i * (w1 + g1), cy = z1 + 56;
    d.card(x, cy, w1, h1, { ...c, ...o, tone: 'blue' });
    d.numBadge(x, cy, i + 1, { r: 15, fill: 'blue', size: 16 });
    if (i < 2) d.arrow([[x + w1 + 6, cy + h1 / 2], [x + w1 + g1 - 6, cy + h1 / 2]], { stroke: 'blue', sw: 3, headLen: 12, headW: 13 });
  });

  // ---- isolation boundary band ----
  const bandTop = z1 + z1h, bandH = 104, lineY = bandTop + bandH / 2;
  d.line(cx + 4, lineY, cx + cw - 4, lineY, { stroke: 'teal', sw: 3, dash: '3 9' });
  d.circle(cx + 40, lineY, 25, { fill: 'card', stroke: 'teal', sw: 2.5 });
  d.icon('lock-keyhole', cx + 40, lineY, 26, { stroke: 'tealInk', sw: 2.2 });
  d.label(cx + 78, lineY - 14, 'ISOLATION BOUNDARY', { size: 14.5, weight: 700, fill: 'tealInk', tracking: 0.14 });
  d.label(cx + 78, lineY + 16, 'The air gap', { size: 16, weight: 500, fill: 'muted' });
  // payload chips riding on the boundary
  let px = cx + 306;
  d.label(px, lineY - 30, 'WHAT CROSSES', { size: 13.5, weight: 700, fill: 'faint', tracking: 0.12 });
  for (const t of payload) {
    px += d.pill(px, lineY - 15, t, { h: 30, size: 15, weight: 600, padX: 12, fill: 'card', stroke: 'tealMid', color: 'tealInk' }).width + 8;
  }
  const crossX = cx + cw - 110;
  if (px - 8 > crossX - 14 - 170) d.warn('payload chips collide with the transfer pill');

  // ---- zone 2: isolated environment (flows right to left) ----
  const g2 = 30, w2 = (inner - 3 * g2) / 4;
  const h2 = Math.max(...local.map((c) => d.cardHeight(w2, { ...c, ...o })));
  const z2 = bandTop + bandH, z2h = 56 + h2 + 18 + 58;
  d.container(cx, z2, cw, z2h, { tone: 'teal', label: 'Isolated environment', sub: 'No internet · customer-controlled', icon: 'shield-check' });
  const xs = local.map((_, i) => ix + (3 - i) * (w2 + g2));
  const cy2 = z2 + 56;
  local.forEach((c, i) => {
    const x = xs[i];
    d.card(x, cy2, w2, h2, { ...c, ...o, tone: 'teal' });
    d.numBadge(x, cy2, i + 4, { r: 15, fill: 'teal', size: 16 });
    if (i < 3) d.arrow([[x - 6, cy2 + h2 / 2], [x - g2 + 6, cy2 + h2 / 2]], { stroke: 'teal', sw: 3, headLen: 12, headW: 13 });
  });

  // crossing arrow (step 3 -> step 4)
  const c3x = ix + 2 * (w1 + g1), c3b = z1 + 56 + h1;
  d.arrow([[crossX, c3b + 4], [crossX, cy2 - 4]], { stroke: 'blue', sw: 3.5, headLen: 14, headW: 16 });
  d.pill(crossX - 14, lineY - 17, 'Approved transfer', { h: 34, size: 15.5, weight: 700, padX: 14, fill: 'blue', stroke: 'blue', color: 'onAccent', anchor: 'end' });

  // rollback loop: deployment (6) back to registry (5)
  const bx6 = xs[2] + w2 / 2, bx5 = xs[1] + w2 / 2, by = cy2 + h2;
  d.arrow([[bx6, by + 3], [bx6, by + 28], [bx5, by + 28], [bx5, by + 5]], { stroke: 'amber', sw: 2.75, r: 12, headLen: 11, headW: 12 });
  d.label((bx5 + bx6) / 2, by + 46, 'Roll back to the last known-good version', { size: 15.5, weight: 600, fill: 'amberInk', anchor: 'middle' });
  const bottom = z2 + z2h;

  // note
  d.icon('refresh-cw', M + 14, bottom + 30, 22, { stroke: 'muted', sw: 2.2 });
  d.label(M + 36, bottom + 30, 'Every new image, model update or license file enters through the same controlled path.', { size: 16.5, weight: 500, fill: 'muted' });

  d.height = bottom + 62 + 34;
  d.footer();
}
