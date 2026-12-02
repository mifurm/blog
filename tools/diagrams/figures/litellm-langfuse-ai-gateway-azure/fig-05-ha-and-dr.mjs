// Figure 5 — high availability across zones, disaster recovery across regions (section 4).
export const meta = {
  file: 'fig-05-ha-and-dr',
  width: 1200,
  height: 880,
  title: 'High availability inside the region, disaster recovery across regions',
  desc: 'In the primary region, an availability-zone-aware deployment spreads LiteLLM across three zones with three or more replicas, Langfuse Web across three zones with three or more replicas, and Langfuse Workers across two or more replicas with controlled concurrency. Data services are zone redundant: PostgreSQL with zone-redundant high availability, Redis with managed high availability and failover, ClickHouse with multi-zone replication, and Blob Storage with ZRS or GZRS. High availability maintains service during failures inside the region. Disaster recovery restores service in a secondary region when the primary region is unavailable. These are architectural targets, not universal service guarantees.',
};

const pods = [
  { icon: 'waypoints', tone: 'purple', name: 'LiteLLM', note: '3+ replicas', zones: [0, 1, 2] },
  { icon: 'monitor-cog', tone: 'teal', name: 'Langfuse Web', note: '3+ replicas', zones: [0, 1, 2] },
  { icon: 'cog', tone: 'teal', name: 'Langfuse Workers', note: '2+ replicas', zones: [0, 1] },
];
const data = [
  { icon: 'database', name: 'PostgreSQL', text: 'Zone-redundant HA', svc: 'Azure Database for PostgreSQL' },
  { icon: 'zap', name: 'Redis', text: 'Managed HA and failover', svc: 'Azure Managed Redis' },
  { icon: 'chart-column', name: 'ClickHouse', text: 'Multi-zone replication', svc: 'ClickHouse Cloud or AKS' },
  { icon: 'hard-drive', name: 'Blob Storage', text: 'ZRS or GZRS', svc: 'Azure Blob Storage' },
];

export function draw(d) {
  const W = d.width, M = 44;
  let y = d.header({ eyebrow: 'Availability and recovery', title: 'HA inside the region, DR across regions', subtitle: 'High availability maintains service during failures inside the primary region. Disaster recovery restores service when the region is unavailable.', width: W - 2 * M - 40 });
  y += 26;

  // ---- primary region grid -------------------------------------------------------
  const rx = M, rw = 760;
  const lab = 170, laneW = 168, laneGap = 10;
  const gx = rx + 22 + lab + 8;                 // x of first lane
  const lanesW = 3 * laneW + 2 * laneGap;
  const podH = 44, rowGap = 10;
  const top = y + 54;
  const laneTop = top + 54;                      // below ingress bar
  const podsTop = laneTop + 42;
  const podsBottom = podsTop + 3 * podH + 2 * rowGap;
  const dataTop = podsBottom + 56;
  const dataBottom = dataTop + 4 * podH + 3 * rowGap;
  const regionH = dataBottom + 22 - y;
  d.container(rx, y, rw, regionH, { tone: 'green', label: 'Primary region', sub: 'Availability-zone-aware deployment', icon: 'map-pin' });

  // ingress
  d.rect(gx, top, lanesW, 40, { r: 11, fill: 'card', stroke: 'blueMid', sw: 1.5, shadow: 1 });
  d.icon('network', gx + 24, top + 20, 20, { stroke: 'blue', sw: 2.1 });
  d.label(gx + 44, top + 20, 'Redundant regional ingress', { size: 16, weight: 600, fill: 'ink' });
  d.label(rx + 22, top + 20, 'Ingress', { size: 16.5, weight: 700, fill: 'ink' });

  // lanes
  for (let z = 0; z < 3; z++) {
    const lx = gx + z * (laneW + laneGap);
    d.rect(lx, laneTop, laneW, podsBottom - laneTop + 10, { r: 12, fill: 'blueFill', stroke: 'blueMid', sw: 1.25 });
    d.label(lx + 14, laneTop + 17, `ZONE ${z + 1}`, { size: 13.5, weight: 700, fill: 'blueInk', tracking: 0.1 });
  }
  d.label(rx + 22, laneTop + 15, 'AKS', { size: 16.5, weight: 700, fill: 'ink' });
  d.label(rx + 22, laneTop + 33, 'Multi-zone node pools', { size: 13.5, fill: 'muted', maxWidth: lab });

  pods.forEach((p, r) => {
    const yy = podsTop + r * (podH + rowGap);
    const t = d.tone(p.tone);
    d.label(rx + 22, yy + 14, p.name, { size: 16, weight: 700, fill: 'ink', maxWidth: lab });
    d.label(rx + 22, yy + 33, p.note, { size: 14, weight: 600, fill: t.ink });
    p.zones.forEach((z) => {
      const lx = gx + z * (laneW + laneGap) + 10;
      d.rect(lx, yy, laneW - 20, podH, { r: 10, fill: 'card', stroke: t.mid, sw: 1.5, shadow: 1 });
      d.icon(p.icon, lx + 22, yy + podH / 2, 20, { stroke: t.fg, sw: 2.1 });
      d.label(lx + 42, yy + podH / 2, 'replica', { size: 14.5, weight: 500, fill: 'muted' });
    });
  });
  // data tier
  d.label(rx + 22, dataTop - 22, 'DATA SERVICES', { size: 13.5, weight: 700, fill: 'slateInk', tracking: 0.12 });
  d.label(rx + 22 + 138, dataTop - 22, 'zone-redundant', { size: 14, fill: 'muted' });
  data.forEach((s, i) => {
    const yy = dataTop + i * (podH + rowGap);
    d.label(rx + 22, yy + podH / 2, s.name, { size: 16, weight: 700, fill: 'ink', maxWidth: lab });
    d.rect(gx, yy, lanesW, podH, { r: 11, fill: 'card', stroke: 'slateMid', sw: 1.5, shadow: 1 });
    d.icon(s.icon, gx + 26, yy + podH / 2, 20, { stroke: 'slate', sw: 2.1 });
    d.label(gx + 48, yy + podH / 2, s.text, { size: 16, weight: 600, fill: 'ink' });
    d.label(gx + lanesW - 16, yy + podH / 2, s.svc, { size: 14.5, fill: 'muted', anchor: 'end' });
  });

  // ---- scope cards -----------------------------------------------------------------
  const cx = rx + rw + 40, cw = W - M - cx;
  const haText = 'Replicas in the remaining zones keep serving, and zone-redundant data services fail over inside the region.';
  const drText = 'Recover in a secondary region: activate infrastructure, recover data, then redirect traffic.';
  const haH = d.cardHeight(cw, { tone: 'green', icon: 'shield-check', title: 'High availability', body: haText, stack: true, titleSize: 20, bodySize: 16 });
  const drH = d.cardHeight(cw, { tone: 'amber', icon: 'life-buoy', title: 'Disaster recovery', body: drText, stack: true, titleSize: 20, bodySize: 16 });
  d.card(cx, y, cw, haH, { tone: 'green', icon: 'shield-check', title: 'High availability', body: haText, stack: true, titleSize: 20, bodySize: 16, accent: true });
  d.chip(cx + cw - 16, y + 18, 'Zone failure', { tone: 'green', anchor: 'end' });
  const dy = y + haH + 26;
  d.card(cx, dy, cw, drH, { tone: 'amber', icon: 'life-buoy', title: 'Disaster recovery', body: drText, stack: true, titleSize: 20, bodySize: 16, accent: true });
  d.chip(cx + cw - 16, dy + 18, 'Region failure', { tone: 'amber', anchor: 'end' });

  const sy = dy + drH + 26;
  const sH = Math.max(110, y + regionH - sy);
  d.container(cx, sy, cw, sH, { tone: 'slate', label: 'Secondary region', dash: '8 6' });
  d.paragraph(cx + 22, sy + 46, 'Warm standby with its own AKS cluster. Azure Front Door redirects traffic on failover.', { size: 15.5, fill: 'muted', width: cw - 44, lh: 1.35 });

  // ---- caveat ---------------------------------------------------------------------------
  const ny = y + regionH + 22;
  d.rect(M, ny, W - 2 * M, 56, { r: 14, fill: 'amberFill', stroke: 'amberMid', sw: 1.25 });
  d.icon('info', M + 28, ny + 28, 22, { stroke: 'amberInk', sw: 2.2 });
  d.label(M + 52, ny + 28, 'These are architectural targets, not universal service guarantees. Actual options depend on service tier, region and replication support.', { size: 15.5, weight: 600, fill: 'amberInk', maxWidth: W - 2 * M - 76 });

  d.height = ny + 56 + 54;
  d.footer('LiteLLM + Langfuse on Azure  ·  Michal Furmankiewicz');
}
