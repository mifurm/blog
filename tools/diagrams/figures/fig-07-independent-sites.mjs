// Figure 7 — two autonomous processing sites (section 6). Replaces the AI-generated raster "Figure 3".
export const meta = {
  file: 'fig-07-independent-sites',
  width: 1200,
  height: 1000,
  title: 'Independent processing sites',
  desc: 'Two identical, self-contained sites, A and B. Each has application services, local AI inference, local data and Azure Local infrastructure. Nothing essential is shared between them. An optional, approved replication link connects only their local data layers.',
};

const layers = [
  { tone: 'blue', name: 'Application services', items: [['app-window', 'Business applications'], ['workflow', 'Orchestration and APIs'], ['users', 'Users and internal systems']] },
  { tone: 'purple', name: 'Local AI inference', items: [['audio-lines', 'Speech processing'], ['languages', 'Translation'], ['brain', 'Local model runtime']] },
  { tone: 'teal', name: 'Local data', items: [['database', 'Operational databases'], ['file-text', 'Documents and knowledge'], ['scroll-text', 'Logs, monitoring and audit']] },
  { tone: 'slate', name: 'Azure Local infrastructure', items: [['cpu', 'Compute and GPUs'], ['boxes', 'AKS and virtual machines'], ['server-cog', 'Local control plane and identity']] },
];

const principles = [
  { icon: 'power', tone: 'blue', title: 'Autonomous operation', body: 'Each site has the resources to operate independently: compute, data, models and management.' },
  { icon: 'unlink', tone: 'red', title: 'Nothing essential is shared', body: 'No dependence on another site for processing, identity, management, data, model artifacts or licensing.' },
  { icon: 'refresh-cw', tone: 'teal', title: 'Replication is a policy choice', body: 'Synchronization between sites is optional and must comply with the isolation model.' },
  { icon: 'gauge', tone: 'amber', title: 'Capacity is planned per site', body: 'Include degraded operation, peak concurrency, model memory, GPU use and recovery time objectives.' },
];

export function draw(d) {
  const W = d.width, M = 44;
  let y = d.header({ eyebrow: 'High availability is not operational independence', title: 'Independent processing sites', subtitle: 'Each site runs on its own. Replication is optional and happens only when the isolation model explicitly permits it.', width: W - 2 * M - 40 });
  y += 24;

  const pw = 500, mid = W - 2 * M - 2 * pw;
  const lx = M, rx = M + pw + mid, cx = M + pw + mid / 2;
  const hdr = 64, lpad = 16, lgap = 18;
  const itemW = (pw - 2 * lpad - 2 * 10 - 2 * 10) / 3;
  const layerH = 120;
  const panelH = hdr + lpad + layers.length * layerH + (layers.length - 1) * lgap + lpad;
  const dataRowY = (i) => y + hdr + lpad + 2 * (layerH + lgap) + layerH / 2;

  const site = (x, name) => {
    d.rect(x, y, pw, panelH, { r: 20, fill: 'card', stroke: 'blueMid', sw: 1.75, shadow: 2 });
    const g = d.gradient(`f7-h-${name.replace(/\W+/g, '-')}`, x, y, x + pw, y, [[0, '#0a4a86'], [1, '#0f6cbd']]);
    d.roundRect(x, y, pw, hdr, [20, 20, 0, 0], { fill: g });
    d.circle(x + 38, y + hdr / 2, 22, { fill: 'rgba(255,255,255,0.18)' });
    d.icon('map-pin', x + 38, y + hdr / 2, 24, { stroke: '#ffffff', sw: 2.1 });
    d.text(x + 74, y + 29, name, { size: 25, weight: 800, fill: '#ffffff' });
    d.label(x + 74, y + 48, 'Self-contained and autonomous', { size: 16, weight: 500, fill: 'rgba(255,255,255,0.9)' });
    layers.forEach((l, i) => {
      const ly = y + hdr + lpad + i * (layerH + lgap), t = d.tone(l.tone);
      d.rect(x + lpad, ly, pw - 2 * lpad, layerH, { r: 14, fill: t.fill, stroke: t.mid, sw: 1.25 });
      d.label(x + lpad + 14, ly + 20, l.name.toUpperCase(), { size: 13.5, weight: 700, fill: t.ink, tracking: 0.1 });
      l.items.forEach(([icon, text], j) => {
        const ix = x + lpad + 10 + j * (itemW + 10), icx = ix + itemW / 2;
        d.iconBadge(icx, ly + 50, icon, { size: 34, bg: 'card', fg: t.fg, border: t.mid, r: 10 });
        d.paragraph(icx, ly + 74, text, { size: 15, weight: 500, fill: 'ink', width: itemW - 8, lh: 1.22, anchor: 'middle', maxLines: 2 });
      });
      if (i < layers.length - 1) d.arrow([[x + pw / 2, ly + layerH + 2], [x + pw / 2, ly + layerH + lgap - 2]], { stroke: 'borderStrong', sw: 2, head: i === 2 ? 'both' : 'end', headLen: 8, headW: 9 });
    });
  };
  site(lx, 'Site A');
  site(rx, 'Site B');

  // centre column: no shared dependency + optional replication
  const topY = y + hdr + lpad + layerH / 2 + 4;
  d.circle(cx, topY - 14, 21, { fill: 'redFill', stroke: 'redMid', sw: 2 });
  d.icon('unlink', cx, topY - 14, 24, { stroke: 'red', sw: 2.2 });
  d.paragraph(cx, topY + 18, 'No essential dependency between sites', { size: 15.5, weight: 600, fill: 'redInk', width: mid - 14, lh: 1.25, anchor: 'middle' });

  const ry = dataRowY();
  d.arrow([[lx + pw + 6, ry], [rx - 6, ry]], { stroke: 'teal', sw: 3, dash: '9 7', head: 'both', headLen: 12, headW: 13 });
  d.paragraph(cx, ry + 16, 'Optional, approved replication', { size: 15.5, weight: 700, fill: 'tealInk', width: mid - 12, lh: 1.25, anchor: 'middle' });

  // principles
  const py = y + panelH + 28;
  const gw = (W - 2 * M - 3 * 16) / 4;
  const po = { titleSize: 18.5, bodySize: 16, stack: true, tile: 38 };
  const ph = Math.max(...principles.map((p) => d.cardHeight(gw, { ...p, ...po })));
  principles.forEach((p, i) => d.card(M + i * (gw + 16), py, gw, ph, { ...p, ...po, shadow: 1 }));

  d.height = py + ph + 56;
  d.footer();
}
