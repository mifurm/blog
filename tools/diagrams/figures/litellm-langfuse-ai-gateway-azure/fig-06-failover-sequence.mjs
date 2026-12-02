// Figure 6 — regional failover sequence (section 4, "Why active-passive?").
export const meta = {
  file: 'fig-06-failover-sequence',
  width: 1200,
  height: 760,
  title: 'Active-passive regional failover, step by step',
  desc: 'When the primary region is unavailable, failover runs in order. One: activate or scale up secondary infrastructure. Two: promote or restore persistent data services. Three: start Langfuse Workers after data dependencies are available. Four: validate the LiteLLM and Langfuse endpoints. Five: redirect traffic to the recovery environment. Failover is not just an infrastructure operation: data consistency, background processing, credentials, DNS and application dependencies must be considered. PostgreSQL, ClickHouse and Redis may each recover differently, and RTO and RPO should drive the final architecture.',
};

const steps = [
  { tone: 'blue', icon: 'rocket', title: 'Activate secondary infrastructure', body: 'Activate or scale up the secondary region.' },
  { tone: 'blue', icon: 'database-backup', title: 'Recover the data services', body: 'Promote or restore the persistent data services.' },
  { tone: 'teal', icon: 'play', title: 'Start Langfuse Workers', body: 'Only after their data dependencies are available.' },
  { tone: 'green', icon: 'badge-check', title: 'Validate the endpoints', body: 'Check LiteLLM and Langfuse before sending traffic.' },
  { tone: 'blue', icon: 'route', title: 'Redirect traffic', body: 'Point users and applications at the recovery environment.' },
];

const concerns = [
  ['database', 'Data consistency'],
  ['cog', 'Background processing'],
  ['key-round', 'Credentials'],
  ['globe', 'DNS'],
  ['plug', 'Application dependencies'],
];

export function draw(d) {
  const W = d.width, M = 44;
  let y = d.header({ eyebrow: 'Regional failover', title: 'Active-passive recovery, step by step', subtitle: 'Failover is an ordered sequence. The secondary region keeps recovery infrastructure and configuration ready without running every workload all the time.', width: W - 2 * M - 40 });
  y += 28;

  // trigger
  d.rect(M, y, 340, 52, { r: 26, fill: 'redFill', stroke: 'redMid', sw: 1.5 });
  d.iconBadge(M + 30, y + 26, 'cloud-off', { size: 36, bg: 'card', fg: 'red', border: 'redMid', r: 18, iconSize: 20 });
  d.label(M + 62, y + 26, 'Primary region unavailable', { size: 18, weight: 700, fill: 'redInk' });
  d.arrow([[M + 40, y + 56], [M + 40, y + 84]], { stroke: 'red', sw: 3, headLen: 11 });
  y += 88;

  // steps
  const gap = 22, cw = (W - 2 * M - 4 * gap) / 5;
  const o = { titleSize: 18.5, bodySize: 15.5, stack: true, tile: 40, shadow: 1 };
  const ch = Math.max(...steps.map((s) => d.cardHeight(cw, { ...s, ...o })));
  steps.forEach((s, i) => {
    const x = M + i * (cw + gap);
    d.card(x, y, cw, ch, { ...s, ...o });
    d.numBadge(x + cw - 24, y + 28, i + 1, { r: 15, fill: s.tone, size: 16 });
    if (i < 4) d.arrow([[x + cw + 3, y + ch / 2], [x + cw + gap - 3, y + ch / 2]], { stroke: i === 1 ? 'teal' : 'borderStrong', sw: i === 1 ? 3.25 : 2.75, headLen: 10, headW: 11 });
  });
  d.pill(M + 2 * cw + 1.5 * gap, y - 40, 'Data first', { h: 28, size: 14, weight: 700, padX: 12, fill: 'tealFill', stroke: 'tealMid', color: 'tealInk', anchor: 'middle' });

  // restored
  const ry = y + ch + 26;
  d.arrow([[M + 4 * (cw + gap) + cw / 2, y + ch + 3], [M + 4 * (cw + gap) + cw / 2, ry + 2]], { stroke: 'green', sw: 3, headLen: 11 });
  const rw = 280;
  d.rect(W - M - rw, ry + 4, rw, 52, { r: 26, fill: 'greenFill', stroke: 'greenMid', sw: 1.5 });
  d.iconBadge(W - M - rw + 30, ry + 30, 'circle-check', { size: 36, bg: 'card', fg: 'green', border: 'greenMid', r: 18, iconSize: 20 });
  d.label(W - M - rw + 62, ry + 30, 'Service restored', { size: 18, weight: 700, fill: 'greenInk' });

  // ---- considerations ---------------------------------------------------------------
  const cy = ry + 80;
  const half = 676, gx = M + half + 20, gw = W - M - gx;
  const chipH = 38;
  const boxH = 56 + 2 * chipH + 12 + 20;
  d.container(M, cy, half, boxH, { tone: 'amber', label: 'More than an infrastructure operation', icon: 'triangle' });
  let px = M + 22, py = cy + 54;
  for (const [icon, t] of concerns) {
    const w = d.pill(px, py, t, { h: chipH, size: 16, weight: 600, padX: 16, fill: 'card', stroke: 'amberMid', color: 'amberInk', icon }).width;
    px += w + 10;
    if (px > M + half - 140 && t !== concerns[concerns.length - 1][1]) { px = M + 22; py += chipH + 12; }
  }

  d.container(gx, cy, gw, boxH, { tone: 'slate', label: 'Different recovery characteristics', icon: 'git-compare' });
  let sx = gx + 22;
  for (const t of ['PostgreSQL', 'ClickHouse', 'Redis']) sx += d.pill(sx, cy + 54, t, { h: chipH, size: 16, weight: 600, padX: 16, fill: 'card', stroke: 'slateMid', color: 'slateInk' }).width + 10;
  d.paragraph(gx + 22, cy + 54 + chipH + 14, 'RTO and RPO should drive the final architecture.', { size: 16, weight: 700, fill: 'ink', width: gw - 44, lh: 1.3 });

  d.height = cy + boxH + 54;
  d.footer('LiteLLM + Langfuse on Azure  ·  Michal Furmankiewicz');
}
