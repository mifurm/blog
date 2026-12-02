// Figure 2 — LiteLLM and Langfuse reference architecture on Azure (section 2).

export const meta = {
  file: 'fig-02-reference-architecture',
  width: 1200,
  height: 1200,
  title: 'LiteLLM and Langfuse on Azure: reference architecture',
  desc: 'Clients reach the platform through Azure Front Door. The primary region, active across availability zones, contains an Application Gateway ingress, an AKS cluster with LiteLLM, Langfuse Web and Langfuse Workers, and managed data services: PostgreSQL, Azure Managed Redis, ClickHouse and Blob Storage, plus private endpoints, Key Vault and Container Registry. LiteLLM routes requests to AI model providers and sends telemetry to Langfuse. A secondary warm-standby region has its own ingress, AKS deployment and a recovery option for each data service, fed by asynchronous replication. Front Door redirects traffic to it on failover.',
};

const dataPrimary = [
  ['database', 'PostgreSQL', 'Azure Database for PostgreSQL', 'Zone-redundant HA'],
  ['zap', 'Redis', 'Azure Managed Redis', 'HA and failover'],
  ['chart-column', 'ClickHouse', 'ClickHouse Cloud or AKS', 'Multi-zone replication'],
  ['hard-drive', 'Object storage', 'Azure Blob Storage', 'ZRS or GZRS'],
];
const dataSecondary = [
  ['PostgreSQL', 'Cross-region replica or restore'],
  ['Redis', 'Geo-replication if supported, or rebuild'],
  ['ClickHouse', 'Cross-region replication or restore'],
  ['Blob Storage', 'GRS or GZRS, optional read access'],
];

export function draw(d) {
  const W = d.width, M = 44;
  let y0 = d.header({ eyebrow: 'Reference architecture', title: 'LiteLLM and Langfuse on Azure', subtitle: 'AKS runs the application layer, managed services hold the data, and a warm-standby region provides active-passive recovery.', width: W - 2 * M - 40 });
  y0 += 28;

  const lx = M, lw = 150;
  const px = 230, pw = 470;
  const sx = 790, sw = W - M - sx;
  const pix = px + 16, piw = pw - 32;      // primary inner
  const six = sx + 16, siw = sw - 32;      // secondary inner

  // ---- Front Door ----------------------------------------------------------
  const fdH = 84, fdW = W - M - px;
  d.rect(px, y0, fdW, fdH, { r: 16, fill: 'card', stroke: 'blueMid', sw: 1.5, shadow: 1 });
  d.iconBadge(px + 20 + 22, y0 + fdH / 2, 'globe', { size: 44, bg: 'blueFill', fg: 'blue', border: 'blueMid', r: 12, iconSize: 24 });
  d.label(px + 88, y0 + 30, 'Azure Front Door', { size: 20, weight: 700, fill: 'ink' });
  d.label(px + 88, y0 + 57, 'Global routing, health probes and regional failover', { size: 16, fill: 'muted' });
  d.chip(px + fdW - 20, y0 + fdH / 2 - 13, 'Optional', { tone: 'blue', anchor: 'end' });

  // clients
  d.rect(lx, y0, lw, fdH, { r: 14, fill: 'card', stroke: 'slateMid', sw: 1.5, shadow: 1 });
  d.iconBadge(lx + 12 + 16, y0 + fdH / 2, 'users', { size: 32, bg: 'slateFill', fg: 'slate', border: 'slateMid', r: 9, iconSize: 18 });
  d.paragraph(lx + 54, y0 + 14, 'Clients', { size: 17, weight: 700, fill: 'ink', width: 88, lh: 1.2 });
  d.paragraph(lx + 54, y0 + 36, 'Apps, agents and CI/CD', { size: 14, fill: 'muted', width: 90, lh: 1.25, maxLines: 2 });
  d.arrow([[lx + lw + 3, y0 + fdH / 2], [px - 3, y0 + fdH / 2]], { stroke: 'slate', sw: 2.75, headLen: 11 });

  // ---- layout numbers ----------------------------------------------------------
  const note = 'Targets, not guarantees. Options depend on service tier, region and replication support.';
  const noteH = d.fit(note, { size: 13.5, width: siw - 56, lh: 1.3 }).height + 24;
  const ry = y0 + fdH + 56;
  const c0 = ry + 58;                        // first content row
  const ingH = 56;
  const aksY = c0 + ingH + 24, aksH = 292;
  const dataY = aksY + aksH + 28, dataH = 44 + 4 * 58 + 3 * 6 + 16;
  const stripY = dataY + dataH + 14;
  const regionH = stripY + Math.max(32, noteH) + 18 - ry;

  // ---- regions ------------------------------------------------------------
  d.container(px, ry, pw, regionH, { tone: 'green', label: 'Primary region', sub: 'Active · availability zones' });
  d.container(sx, ry, sw, regionH, { tone: 'slate', label: 'Secondary region', sub: 'Warm standby', dash: '8 6' });

  d.arrow([[px + pw / 2, y0 + fdH + 3], [px + pw / 2, ry - 3]], { stroke: 'green', sw: 3 });
  d.pill(px + pw / 2 + 14, y0 + fdH + 13, 'Normal traffic', { h: 28, size: 14, weight: 700, padX: 12, fill: 'greenFill', stroke: 'greenMid', color: 'greenInk' });
  d.arrow([[sx + sw / 2, y0 + fdH + 3], [sx + sw / 2, ry - 3]], { stroke: 'amber', sw: 3, dash: '7 6' });
  d.pill(sx + sw / 2 + 14, y0 + fdH + 13, 'On failover', { h: 28, size: 14, weight: 700, padX: 12, fill: 'amberFill', stroke: 'amberMid', color: 'amberInk' });

  // ---- primary region ----------------------------------------------------------
  d.row(pix, c0, piw, ingH, { icon: 'network', tone: 'blue', title: 'Application Gateway', sub: 'Ingress · zone-redundant' });
  d.arrow([[pix + piw / 2, c0 + ingH + 2], [pix + piw / 2, aksY - 2]], { stroke: 'blue', sw: 2.75, headLen: 11 });

  d.container(pix, aksY, piw, aksH, { tone: 'blue', label: 'AKS', sub: 'Multi-zone node pools', icon: 'container', r: 16, labelY: 26 });
  const ax = pix + 14, aw = piw - 28;
  const lY = aksY + 44, lH = 60;
  d.row(ax, lY, aw, lH, { icon: 'waypoints', tone: 'purple', title: 'LiteLLM', sub: 'AI gateway and model routing', chip: '3+ replicas', chipTone: 'purple' });
  const lfY = lY + lH + 34, lfH = aksY + aksH - 16 - lfY;
  d.container(ax, lfY, aw, lfH, { tone: 'teal', label: 'Langfuse', sub: 'v4', icon: 'scan-eye', r: 14, labelY: 24, labelSize: 14 });
  const cw2 = (aw - 28 - 12) / 2, cardY = lfY + 42, cardH = lfH - 42 - 12;
  d.row(ax + 14, cardY, cw2, cardH, { icon: 'monitor-cog', tone: 'teal', title: 'Web', sub: 'UI and APIs', extra: '3+ replicas', tile: 30 });
  d.row(ax + 14 + cw2 + 12, cardY, cw2, cardH, { icon: 'cog', tone: 'teal', title: 'Workers', sub: 'Async telemetry', extra: '2+ replicas', tile: 30 });
  d.arrow([[ax + aw / 2, lY + lH + 2], [ax + aw / 2, lfY - 2]], { stroke: 'teal', sw: 2.75, headLen: 11 });
  d.pill(ax + aw / 2 + 12, lY + lH + 4, 'Telemetry', { h: 26, size: 13.5, weight: 700, padX: 11, fill: 'tealFill', stroke: 'tealMid', color: 'tealInk' });

  d.arrow([[pix + piw / 2, aksY + aksH + 2], [pix + piw / 2, dataY - 2]], { stroke: 'slate', sw: 2.75, headLen: 11 });
  d.container(pix, dataY, piw, dataH, { tone: 'slate', label: 'Managed data services', sub: 'Zone-redundant', icon: 'database', r: 16, labelY: 26 });
  dataPrimary.forEach(([icon, title, sub, chip], i) => d.row(pix + 14, dataY + 44 + i * 64, piw - 28, 58, { icon, tone: 'blue', title, sub, chip }));

  let sxp = pix;
  const strip = [['lock-keyhole', 'Private endpoints'], ['key-round', 'Key Vault'], ['package', 'Container Registry']];
  for (const [icon, t] of strip) sxp += d.pill(sxp, stripY, t, { h: 32, size: 14.5, weight: 600, padX: 13, fill: 'blueFill', stroke: 'blueMid', color: 'blueInk', icon }).width + 8;

  // ---- secondary region -----------------------------------------------------------
  d.row(six, c0, siw, ingH, { icon: 'network', tone: 'slate', title: 'Regional ingress', sub: 'Ready for failover', dash: '6 5' });
  d.arrow([[six + siw / 2, c0 + ingH + 2], [six + siw / 2, aksY - 2]], { stroke: 'slateMid', sw: 2.75, headLen: 11 });
  d.container(six, aksY, siw, aksH, { tone: 'slate', label: 'AKS', sub: 'Secondary cluster', icon: 'container', r: 16, labelY: 26, dash: '6 5' });
  const sr = (aksH - 44 - 16 - 16) / 3;
  [['waypoints', 'purple', 'LiteLLM', 'Secondary deployment'], ['monitor-cog', 'teal', 'Langfuse Web', 'Warm standby'], ['cog', 'teal', 'Langfuse Workers', 'Start after data recovery']]
    .forEach(([icon, tone, title, sub], i) => d.row(six + 14, aksY + 44 + i * (sr + 8), siw - 28, sr, { icon, tone, title, sub, dash: '6 5' }));

  d.container(six, dataY, siw, dataH, { tone: 'slate', label: 'Data recovery', icon: 'database-backup', r: 16, labelY: 26, dash: '6 5' });
  dataSecondary.forEach(([title, sub], i) => d.row(six + 14, dataY + 44 + i * 64, siw - 28, 58, { tone: 'slate', title, sub, dash: '6 5' }));

  // asynchronous replication, aligned row by row
  const gx0 = pix + 14 + piw - 28, gx1 = six + 14;
  for (let i = 0; i < 4; i++) {
    const yy = dataY + 44 + i * 64 + 29;
    d.arrow([[gx0 + 3, yy], [gx1 - 3, yy]], { stroke: 'blue', sw: 2.5, dash: '6 5', headLen: 10, headW: 10 });
  }
  d.paragraph((px + pw + sx) / 2, dataY + 44 + 64 + 64 - 21, 'Asynchronous replication', { size: 12.5, weight: 600, fill: 'blueInk', width: 88, lh: 1.2, anchor: 'middle', maxLines: 3 });

  // caveat carried over from the source text
  d.rect(six, stripY, siw, noteH, { r: 12, fill: 'amberFill', stroke: 'amberMid', sw: 1.25 });
  d.icon('info', six + 24, stripY + noteH / 2, 20, { stroke: 'amberInk', sw: 2.2 });
  d.paragraph(six + 44, stripY + 12, note, { size: 13.5, weight: 500, fill: 'amberInk', width: siw - 56, lh: 1.3 });

  // ---- AI providers --------------------------------------------------------------------
  const prov = { tone: 'slate', icon: 'cloud', title: 'AI model providers', body: 'Including Azure-hosted models', stack: true, titleSize: 17, bodySize: 14.5, tile: 36, pad: 14 };
  const ph = d.cardHeight(lw, prov);
  const lyc = lY + lH / 2;
  d.card(lx, lyc - ph / 2, lw, ph, prov);
  d.arrow([[ax - 3, lyc], [lx + lw + 3, lyc]], { stroke: 'purple', sw: 2.75, headLen: 11 });

  d.height = ry + regionH + 54;
  d.footer('LiteLLM + Langfuse on Azure  ·  Michal Furmankiewicz');
}
