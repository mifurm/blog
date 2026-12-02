// Figure 8 — a practical starting point (section 6 and final thoughts).
export const meta = {
  file: 'fig-08-practical-starting-point',
  width: 1200,
  height: 820,
  title: 'A practical starting point',
  desc: 'Eight starting elements: one production AKS cluster across availability zones; dedicated deployments for LiteLLM, Langfuse Web and Workers; managed PostgreSQL and Redis; ClickHouse Cloud or appropriately operated ClickHouse on AKS, which deserves particular attention; Azure Blob Storage; private networking and centralized secrets management; infrastructure as code with Terraform; and a secondary-region recovery design based on agreed RTO and RPO. Start with a highly available single region and a clearly defined active-passive disaster recovery strategy, then evolve as workloads and governance expectations mature.',
};

const items = [
  { tone: 'blue', icon: 'layers', title: 'One production AKS cluster', body: 'Distributed across availability zones.' },
  { tone: 'purple', icon: 'boxes', title: 'Dedicated deployments', body: 'Separate deployments for LiteLLM, Langfuse Web and Workers.' },
  { tone: 'blue', icon: 'database', title: 'Managed PostgreSQL and Redis', body: 'Managed services for transactional data, caching and queues.' },
  { tone: 'amber', icon: 'chart-column', title: 'ClickHouse', body: 'ClickHouse Cloud or appropriately operated ClickHouse on AKS.', chip: 'Needs attention', chipTone: 'amber' },
  { tone: 'blue', icon: 'hard-drive', title: 'Azure Blob Storage', body: 'Object storage for events, attachments and large objects.' },
  { tone: 'green', icon: 'lock-keyhole', title: 'Private networking and secrets', body: 'Private connectivity and centralized secrets management.' },
  { tone: 'slate', icon: 'file-code', title: 'Infrastructure as Code', body: 'Terraform for repeatable infrastructure.' },
  { tone: 'green', icon: 'life-buoy', title: 'Secondary-region recovery', body: 'A design based on agreed RTO and RPO.' },
];

export function draw(d) {
  const W = d.width, M = 44;
  let y = d.header({ eyebrow: 'A practical starting point', title: 'Start here, then evolve', subtitle: 'For an enterprise platform built around LiteLLM and Langfuse, begin with this foundation.', width: W - 2 * M - 40 });
  y += 26;

  const gap = 22, cw = (W - 2 * M - 3 * gap) / 4;
  const o = { titleSize: 18.5, bodySize: 15.5, stack: true, tile: 42, shadow: 1 };
  const ch = Math.max(...items.map((c) => d.cardHeight(cw, { ...c, ...o })));
  items.forEach((c, i) => {
    const x = M + (i % 4) * (cw + gap), yy = y + Math.floor(i / 4) * (ch + gap);
    d.card(x, yy, cw, ch, { ...c, ...o, chip: undefined });
    d.circle(x + cw - 24, yy + 28, 14, { fill: c.tone });
    d.icon('check', x + cw - 24, yy + 28, 16, { stroke: 'onAccent', sw: 3.2 });
  });
  y += 2 * ch + gap + 28;

  // ClickHouse callout
  const text = 'ClickHouse deserves particular attention because it is a critical dependency for Langfuse observability. If you operate it inside your own Azure infrastructure, consult the ClickHouse AKS deployment documentation.';
  const tw = W - 2 * M - 100;
  const th = d.fit(text, { size: 17, weight: 500, width: tw, lh: 1.38 }).height;
  const bh = th + 36;
  d.rect(M, y, W - 2 * M, bh, { r: 16, fill: 'amberFill', stroke: 'amberMid', sw: 1.5 });
  d.iconBadge(M + 22 + 24, y + bh / 2, 'chart-column', { size: 48, bg: 'card', fg: 'amber', border: 'amberMid', r: 13, iconSize: 26 });
  d.paragraph(M + 22 + 48 + 18, y + 18, text, { size: 17, weight: 500, fill: 'amberInk', width: tw, lh: 1.38 });
  y += bh + 28;

  // evolution
  const steps = [
    ['server', 'blue', 'A highly available single region'],
    ['life-buoy', 'green', 'A clearly defined active-passive DR strategy'],
    ['trending-up', 'purple', 'Evolve as workloads and governance mature'],
  ];
  const sg = 40, sw = (W - 2 * M - 2 * sg) / 3, sh = 76;
  steps.forEach(([icon, tone, t], i) => {
    const x = M + i * (sw + sg);
    d.row(x, y, sw, sh, { icon, tone, title: t, tile: 40, titleSize: 17.5 });
    if (i < 2) d.arrow([[x + sw + 4, y + sh / 2], [x + sw + sg - 4, y + sh / 2]], { stroke: 'borderStrong', sw: 3, headLen: 11 });
  });
  y += sh + 26;

  d.label(W / 2, y + 14, 'Build a platform that teams can operate, trust and scale.', { size: 23, weight: 800, fill: 'ink', anchor: 'middle', maxWidth: W - 2 * M });

  d.height = y + 14 + 14 + 54;
  d.footer('LiteLLM + Langfuse on Azure  ·  Michal Furmankiewicz');
}
