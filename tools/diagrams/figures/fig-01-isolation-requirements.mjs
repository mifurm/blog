// Figure 1 — five meanings of "disconnected" (section 1).
// The five requirements are independent: they are ordered by the operational independence they demand,
// but meeting one does not imply meeting the next.
export const meta = {
  file: 'fig-01-isolation-requirements',
  width: 1200,
  height: 820,
  title: 'Disconnected means five different things',
  desc: 'Five isolation requirements, ordered by the operational independence they demand: local data, local inference, connectivity tolerance, disconnected infrastructure and an air-gapped environment. Each shows its definition and what it does not prove or demands. Meeting one requirement does not imply meeting the next.',
};

const levels = [
  { n: 1, tone: 'blue', icon: 'database', name: 'Local data', def: 'Processing and storage stay inside a defined boundary.', kind: 'caution', note: 'Control-plane management or authentication may still depend on external services.' },
  { n: 2, tone: 'blue', icon: 'brain', name: 'Local inference', def: 'Models and inference runtimes execute on local infrastructure.', kind: 'caution', note: 'Running a model offline is the easy part. Identity, licensing, updates and recovery remain open.' },
  { n: 3, tone: 'blue', icon: 'wifi-off', name: 'Connectivity tolerance', def: 'Workloads withstand temporary external-service outages.', kind: 'caution', note: 'Surviving a short interruption does not prove long-term operational independence.' },
  { n: 4, tone: 'teal', icon: 'server-cog', name: 'Disconnected infrastructure', def: 'Management and essential platform services work locally.', kind: 'demand', note: 'Local identity, monitoring, logging, backups and recovery that work independently.' },
  { n: 5, tone: 'teal', icon: 'lock-keyhole', name: 'Air-gapped environment', def: 'No ongoing external network dependency; servicing uses controlled offline transfer.', kind: 'demand', note: 'A controlled offline supply chain for images, models and license files.' },
];

export function draw(d) {
  const W = d.width, M = 44, gap = 16;
  let y = d.header({ eyebrow: 'Start with isolation requirements', title: 'Disconnected means five different things', subtitle: 'Ordered by the operational independence they demand. Meeting one does not imply meeting the next.\nDecide which one you need before you choose technology.', width: W - 2 * M - 80 });
  y += 28;

  const cw = (W - 2 * M - gap * 4) / 5, pad = 16, tw = cw - 2 * pad;
  const nameF = { size: 20.5, weight: 700, width: tw, lh: 1.2 };
  const defF = { size: 16.5, width: tw, lh: 1.36 };
  const noteF = { size: 16, width: tw - 24, lh: 1.34 };
  const nameH = Math.max(...levels.map((l) => d.fit(l.name, nameF).height));
  const defH = Math.max(...levels.map((l) => d.fit(l.def, defF).height));
  const noteH = Math.max(...levels.map((l) => d.fit(l.note, noteF).height));
  const tile = 46;
  const noteBoxH = 12 + 20 + 8 + noteH + 14;
  const cardH = pad + tile + 16 + nameH + 10 + defH + 18 + noteBoxH + pad;

  levels.forEach((l, i) => {
    const x = M + i * (cw + gap);
    const t = d.tone(l.tone);
    d.rect(x, y, cw, cardH, { r: 16, fill: 'card', stroke: t.mid, sw: 1.5, shadow: 1 });
    d.iconBadge(x + pad + tile / 2, y + pad + tile / 2, l.icon, { size: tile, bg: t.fill, fg: t.fg, border: t.mid, r: 12 });
    d.numBadge(x + cw - pad - 17, y + pad + tile / 2, l.n, { r: 17, fill: l.tone, size: 17 });
    let cy = y + pad + tile + 16;
    d.paragraph(x + pad, cy, l.name, { ...nameF, fill: 'ink' });
    cy += nameH + 10;
    d.paragraph(x + pad, cy, l.def, { ...defF, fill: 'muted' });
    cy += defH + 18;
    const caution = l.kind === 'caution';
    const nt = d.tone(caution ? 'amber' : l.tone);
    d.rect(x + pad - 6, cy, cw - 2 * pad + 12, noteBoxH, { r: 10, fill: nt.fill, stroke: nt.mid, sw: 1.25 });
    d.label(x + pad + 6, cy + 20, caution ? 'DOES NOT PROVE' : 'DEMANDS', { size: 14, weight: 700, fill: nt.ink, tracking: 0.1 });
    d.paragraph(x + pad + 6, cy + 20 + 14, l.note, { ...noteF, fill: 'ink' });
  });

  // independence axis
  const barY = y + cardH + 46;
  const grad = d.gradient('f1-axis', M + 10, 0, W - M - 10, 0, [[0, 'blue'], [1, 'teal']]);
  d.rect(M + 10, barY - 5, W - 2 * M - 40, 10, { r: 5, fill: grad });
  d.arrow([[W - M - 34, barY], [W - M - 4, barY]], { stroke: 'teal', sw: 10, head: 'end', headLen: 18, headW: 26 });
  levels.forEach((l, i) => {
    const cx = M + i * (cw + gap) + cw / 2;
    d.line(cx, y + cardH + 4, cx, barY - 18, { stroke: 'borderStrong', sw: 1.5, dash: '2 5' });
    d.numBadge(cx, barY, l.n, { r: 17, fill: l.tone, size: 17 });
  });
  d.label(M + 10, barY + 44, 'External services may still be involved', { size: 16.5, weight: 500, fill: 'muted' });
  d.label(W - M - 10, barY + 44, 'No ongoing external network dependency', { size: 16.5, weight: 500, fill: 'muted', anchor: 'end' });
  d.label(W / 2, barY + 44, 'OPERATIONAL INDEPENDENCE', { size: 14.5, weight: 700, fill: 'blue', anchor: 'middle', tracking: 0.14 });

  d.height = barY + 44 + 56;
  d.footer();
}
