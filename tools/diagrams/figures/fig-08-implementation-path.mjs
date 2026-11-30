// Figure 8 — implementation path and acceptance exercise (section 8).
export const meta = {
  file: 'fig-08-implementation-path',
  width: 1200,
  height: 900,
  title: 'From isolation model to proven design',
  desc: 'A five-step implementation path: prove the isolation model, validate product support, build the minimum viable platform, introduce AI incrementally and test failure deliberately. An acceptance exercise then disconnects every external route and verifies six behaviors while measuring six operational metrics.',
};

const path = [
  { icon: 'shield-check', title: 'Prove the isolation model', body: 'Document allowed connections, required local dependencies and the servicing boundary.' },
  { icon: 'badge-check', title: 'Validate product support', body: 'Confirm eligibility, Azure Local release, hardware, AKS or VMs, GPUs, containers and licenses.' },
  { icon: 'blocks', title: 'Build the minimum viable platform', body: 'Local identity, networking, storage, artifact registry, monitoring and backup.' },
  { icon: 'sparkles', title: 'Introduce AI incrementally', body: 'Start with one supported container or model runtime. Measure performance and lifecycle.' },
  { icon: 'flask-conical', title: 'Test failure deliberately', body: 'Remove connectivity, stop inference, fail nodes and restore from backups.' },
];

const tests = [
  ['key-round', 'Local sign-in and authorization'],
  ['gauge', 'Inference throughput and tail latency'],
  ['server-crash', 'Failover after losing a node or GPU'],
  ['database-backup', 'Restoration from local backup'],
  ['package-check', 'Artifact import with integrity checks'],
  ['file-key', 'Recovery from an expired or invalid license'],
];

const metrics = ['Successful requests per minute', 'p95 inference latency', 'Time to restore service', 'Recovery-point loss', 'Operator actions required', 'Cost per processed request'];

export function draw(d) {
  const W = d.width, M = 44;
  let y = d.header({ eyebrow: 'A practical implementation approach', title: 'From isolation model to proven design', subtitle: 'Prove the design by disconnecting it. Record pass or fail and the operational effort for every case.', width: W - 2 * M - 40 });
  y += 30;

  // ---- path ----
  const gap = 24, cw = (W - 2 * M - 4 * gap) / 5;
  const o = { titleSize: 18.5, bodySize: 16, stack: true, tile: 40, shadow: 1 };
  const ch = Math.max(...path.map((c) => d.cardHeight(cw, { ...c, ...o })));
  path.forEach((c, i) => {
    const x = M + i * (cw + gap);
    d.card(x, y, cw, ch, { ...c, ...o, tone: i === 4 ? 'amber' : 'blue' });
    d.numBadge(x + cw - 24, y + 28, i + 1, { r: 15, fill: i === 4 ? 'amber' : 'blue', size: 16 });
    if (i < 4) d.arrow([[x + cw + 3, y + ch / 2], [x + cw + gap - 3, y + ch / 2]], { stroke: 'borderStrong', sw: 2.75, headLen: 10, headW: 11 });
  });
  y += ch + 34;

  // ---- acceptance exercise ----
  const tw = 704, mw = W - 2 * M - 32 - tw - 18;
  const tg = 12, tc = (tw - 2 * tg) / 3, tth = 112;
  const exH = 56 + 2 * tth + tg + 14 + 40 + 18;
  d.container(M, y, W - 2 * M, exH, { tone: 'amber', label: 'Acceptance exercise', sub: 'Disconnect every external route, then verify', icon: 'unplug' });
  const gx = M + 16, gy = y + 56;
  tests.forEach(([icon, text], i) => {
    const x = gx + (i % 3) * (tc + tg), yy = gy + Math.floor(i / 3) * (tth + tg);
    d.rect(x, yy, tc, tth, { r: 14, fill: 'card', stroke: 'amberMid', sw: 1.25, shadow: 1 });
    d.iconBadge(x + 14 + 20, yy + 14 + 20, icon, { size: 40, bg: 'amberFill', fg: 'amber', border: 'amberMid', r: 11 });
    d.paragraph(x + 14, yy + 14 + 40 + 6, text, { size: 16, weight: 600, fill: 'ink', width: tc - 28, lh: 1.25, maxLines: 2 });
  });
  const ny = gy + 2 * tth + tg + 14;
  d.icon('clipboard-check', gx + 12, ny + 14, 22, { stroke: 'amberInk', sw: 2.1 });
  d.label(gx + 34, ny + 14, 'Record pass or fail and the operational effort for each case.', { size: 16, weight: 500, fill: 'muted' });

  // measure panel
  const mx = gx + tw + 18, my = gy;
  const mh = 2 * tth + tg;
  d.rect(mx, my, mw, mh + 54, { r: 14, fill: 'card', stroke: 'tealMid', sw: 1.25, shadow: 1 });
  d.label(mx + 18, my + 24, 'MEASURE', { size: 14.5, weight: 700, fill: 'tealInk', tracking: 0.14 });
  metrics.forEach((m, i) => {
    const my2 = my + 54 + i * 29;
    d.circle(mx + 24, my2, 4.5, { fill: 'teal' });
    d.label(mx + 40, my2, m, { size: 16.5, weight: 500, fill: 'ink', maxWidth: mw - 56 });
  });
  d.paragraph(mx + 18, my + 54 + 6 * 29 - 8, 'Compare against a connected alternative, including hardware use and the cost of duplicated site capacity.', { size: 15.5, fill: 'muted', width: mw - 36, lh: 1.32 });

  d.height = y + exH + 58;
  d.footer();
}
