// Figure 4 — deployment approaches (section 3).
export const meta = {
  file: 'fig-04-deployment-paths',
  width: 1200,
  height: 900,
  title: 'Two deployment approaches',
  desc: 'Option A, Terraform and Helm, is the recommended starting point for organizations that already operate Kubernetes. Terraform provisions Azure infrastructure and Helm deploys the application components into AKS. Five stages: prepare the Azure foundation, deploy the data services, deploy Langfuse, deploy LiteLLM, and enable production operations. Langfuse provides an Azure Terraform repository and LiteLLM provides Kubernetes and Helm guidance. Third-party Helm charts must be confirmed with platform engineering. Option B, managed Azure infrastructure with containerized applications, minimizes Kubernetes operational complexity, but background workers, networking, deployment model and scaling must be validated.',
};

const stages = [
  { tone: 'blue', icon: 'layers', title: 'Prepare the Azure foundation', body: 'Networking, private connectivity, identity, Key Vault and container registry access.' },
  { tone: 'blue', icon: 'database', title: 'Deploy the data services', body: 'PostgreSQL, Redis, ClickHouse and object storage, with backups and encryption.' },
  { tone: 'teal', icon: 'scan-eye', title: 'Deploy Langfuse', body: 'Install Web and Workers, configure dependencies and validate telemetry ingestion.' },
  { tone: 'purple', icon: 'waypoints', title: 'Deploy LiteLLM', body: 'Configure model endpoints, credentials, gateway policies and the Langfuse integration.' },
  { tone: 'amber', icon: 'activity', title: 'Enable production operations', body: 'Autoscaling, monitoring, alerting, deployment pipelines and recovery procedures.' },
];

// Thin bracket with a caption above it, spanning x1..x2. y is the horizontal line.
function bracket(d, x1, x2, y, text, icon) {
  d.path(`M${x1} ${y + 8}V${y}H${x2}V${y + 8}`, { stroke: 'borderStrong', sw: 2 });
  const tw = x2 - x1 - 36;
  const top = y - 14 - d.fit(text, { size: 15, weight: 600, width: tw, lh: 1.3 }).height;
  d.icon(icon, x1 + 12, top + 11, 20, { stroke: 'muted', sw: 2 });
  d.paragraph(x1 + 32, top, text, { size: 15, weight: 600, fill: 'muted', width: tw, lh: 1.3 });
}

export function draw(d) {
  const W = d.width, M = 44;
  let y = d.header({ eyebrow: 'Deploying the platform', title: 'Two deployment approaches', subtitle: 'Terraform and Helm is the recommended starting point for organizations that already operate Kubernetes platforms.', width: W - 2 * M - 40 });
  y += 26;

  // ---- Option A ------------------------------------------------------------
  const ix = M + 22, iw = W - 2 * M - 44, gap = 22, cw = (iw - 4 * gap) / 5;
  const o = { titleSize: 18.5, bodySize: 15.5, stack: true, tile: 40, shadow: 1 };
  const ch = Math.max(...stages.map((s) => d.cardHeight(cw, { ...s, ...o })));
  const bracketH = 98;
  const cardsY = y + 56 + bracketH;
  const refY = cardsY + ch + 24, refH = 78;
  const aH = refY + refH + 22 - y;
  d.container(M, y, W - 2 * M, aH, { tone: 'blue', label: 'Option A', sub: 'Terraform and Helm', icon: 'blocks' });
  d.chip(W - M - 22, y + 15, 'Recommended starting point', { tone: 'green', anchor: 'end' });

  bracket(d, ix, ix + 2 * cw + gap, cardsY - 22, 'Terraform provisions Azure infrastructure, including networking, AKS, databases, storage, and supporting services', 'blocks');
  bracket(d, ix + 2 * (cw + gap), ix + 3 * (cw + gap) + cw, cardsY - 22, 'Helm deploys the application components into AKS', 'ship-wheel');

  stages.forEach((s, i) => {
    const x = ix + i * (cw + gap);
    d.card(x, cardsY, cw, ch, { ...s, ...o });
    d.numBadge(x + cw - 24, cardsY + 28, i + 1, { r: 15, fill: s.tone, size: 16 });
    if (i < 4) d.arrow([[x + cw + 3, cardsY + ch / 2], [x + cw + gap - 3, cardsY + ch / 2]], { stroke: 'borderStrong', sw: 2.75, headLen: 10, headW: 11 });
  });

  const rw = [300, 300, iw - 600 - 2 * 16];
  d.row(ix, refY, rw[0], refH, { icon: 'scan-eye', tone: 'teal', title: 'Langfuse', sub: 'Provides an Azure Terraform repository', tile: 38 });
  d.row(ix + rw[0] + 16, refY, rw[1], refH, { icon: 'waypoints', tone: 'purple', title: 'LiteLLM', sub: 'Provides Kubernetes and Helm deployment guidance', tile: 38 });
  d.row(ix + rw[0] + rw[1] + 32, refY, rw[2], refH, { icon: 'git-compare', tone: 'amber', title: 'Check third-party Helm charts', sub: 'Confirm with platform engineering. Otherwise plan chart review or alternative manifests.', tile: 38 });

  // ---- Option B ------------------------------------------------------------
  const by = y + aH + 26;
  const bH = 56 + 24 + 2 * 44 + 14;
  d.container(M, by, W - 2 * M, bH, { tone: 'slate', label: 'Option B', sub: 'Managed Azure infrastructure with containerized applications', icon: 'container', dash: '8 6' });
  const half = (iw - 36) / 2;
  d.paragraph(ix, by + 62, 'Organizations that want to minimize Kubernetes operational complexity can evaluate managed container platforms.', { size: 17, weight: 500, fill: 'ink', width: half, lh: 1.35 });
  const vx = ix + half + 36;
  d.label(vx, by + 70, 'VALIDATE FIRST', { size: 14, weight: 700, fill: 'slateInk', tracking: 0.12 });
  [[['cog', 'Background workers'], ['network', 'Networking']], [['package', 'Deployment model'], ['scale', 'Scaling']]].forEach((pair, r) => {
    let px = vx;
    for (const [icon, t] of pair) {
      px += d.pill(px, by + 90 + r * 44, t, { h: 34, size: 15.5, weight: 600, padX: 15, fill: 'slateFill', stroke: 'slateMid', color: 'slateInk', icon }).width + 10;
    }
  });

  // ---- closing band --------------------------------------------------------
  const cy = by + bH + 22;
  d.rect(M, cy, W - 2 * M, 60, { r: 16, fill: 'card', stroke: 'border', sw: 1.5, shadow: 1 });
  d.iconBadge(M + 18 + 20, cy + 30, 'scale', { size: 40, bg: 'blueFill', fg: 'blue', border: 'blueMid', r: 11, iconSize: 22 });
  d.label(M + 78, cy + 30, 'For enterprises standardized on AKS, Terraform and Helm often give a more consistent operational approach.', { size: 18, weight: 600, fill: 'ink', maxWidth: W - 2 * M - 100 });

  d.height = cy + 60 + 54;
  d.footer('LiteLLM + Langfuse on Azure  ·  Michal Furmankiewicz');
}
