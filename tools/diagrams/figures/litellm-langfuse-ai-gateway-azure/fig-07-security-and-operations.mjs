// Figure 7 — security and operational considerations (section 5).
export const meta = {
  file: 'fig-07-security-and-operations',
  width: 1200,
  height: 900,
  title: 'Secure and operate the platform itself',
  desc: 'Five concerns. Private connectivity: keep databases, caches and storage off public endpoints wherever supported and use private networking between AKS and supporting services. Identity and secrets: use Microsoft Entra Workload ID and managed identities where supported, with Azure Key Vault for secrets that identity-based authentication cannot replace. Independent scaling: LiteLLM, Langfuse Web and Langfuse Workers scale separately because gateway traffic, UI activity and asynchronous telemetry processing behave differently. Observability of the observability platform: Azure Monitor and container monitoring track infrastructure health, resource consumption, availability and failures. Data governance: AI traces can contain prompts, responses and sensitive business information, so retention policies, access controls, encryption and data-handling requirements come before broad telemetry collection.',
};

// Full-width band: icon tile, title and text on the left, chips on the right.
function band(d, x, y, w, { tone, icon, title, body, chips, flag }) {
  const t = d.tone(tone);
  const textW = 470, chipX = x + 22 + 56 + 18 + textW + 36;
  const bodyFit = d.fit(body, { size: 16, width: textW, lh: 1.35 });
  const h = Math.max(112, 22 + 24 + 8 + bodyFit.height + 22);
  d.rect(x, y, w, h, { r: 18, fill: t.fill, stroke: t.mid, sw: 1.5 });
  d.iconBadge(x + 22 + 28, y + 22 + 28, icon, { size: 56, bg: 'card', fg: t.fg, border: t.mid, r: 15, iconSize: 28 });
  d.label(x + 22 + 56 + 18, y + 22 + 12, title, { size: 21, weight: 800, fill: 'ink' });
  d.paragraph(x + 22 + 56 + 18, y + 22 + 32, body, { size: 16, fill: 'muted', width: textW, lh: 1.35 });
  let px = chipX, py = y + 22;
  const right = x + w - 22;
  for (const c of chips) {
    const cw = d.pill(px, py, c, { h: 36, size: 15.5, weight: 600, padX: 15, fill: 'card', stroke: t.mid, color: t.ink }).width;
    px += cw + 10;
    if (px > right - 110) { px = chipX; py += 46; }
  }
  if (flag) d.chip(right, y + h - 22 - 26, flag, { tone, anchor: 'end' });
  return h;
}

export function draw(d) {
  const W = d.width, M = 44;
  let y = d.header({ eyebrow: 'Security and operations', title: 'Secure and operate the platform itself', subtitle: 'Connectivity, identity, scaling, monitoring and governance decide how well the platform runs after deployment.', width: W - 2 * M - 40 });
  y += 26;

  // ---- top row ---------------------------------------------------------------
  const lw = 322, cw = 388, rw = W - 2 * M - lw - cw - 2 * 48;
  const lx = M, cx = lx + lw + 48, rx = cx + cw + 48;
  const co = { stack: true, titleSize: 20, bodySize: 16, tile: 44, accent: true, shadow: 1 };
  const left = { tone: 'green', icon: 'lock-keyhole', title: 'Private connectivity', body: 'Keep databases, caches and storage services off public endpoints wherever supported. Use private networking between AKS and supporting services.', ...co };
  const right = { tone: 'blue', icon: 'key-round', title: 'Identity and secrets', body: 'Use Microsoft Entra Workload ID and managed identities where supported, with Azure Key Vault for secrets that cannot be replaced by identity-based authentication.', ...co };
  const sideH = Math.max(d.cardHeight(lw, left), d.cardHeight(rw, right));
  const rows = [
    { icon: 'waypoints', tone: 'purple', title: 'LiteLLM', sub: 'Gateway traffic' },
    { icon: 'monitor-cog', tone: 'teal', title: 'Langfuse Web', sub: 'UI activity' },
    { icon: 'cog', tone: 'teal', title: 'Langfuse Workers', sub: 'Asynchronous telemetry processing' },
  ];
  const rowH = 62, aksH = 56 + 3 * rowH + 2 * 10 + 44;
  const topH = Math.max(sideH, aksH);

  d.container(cx, y, cw, topH, { tone: 'blue', label: 'AKS', sub: 'Scale each deployment on its own', icon: 'sliders-horizontal', r: 18 });
  rows.forEach((r, i) => d.row(cx + 18, y + 56 + i * (rowH + 10), cw - 36, rowH, r));
  d.label(cx + cw / 2, y + topH - 20, 'Different load, different scaling', { size: 14.5, weight: 600, fill: 'blueInk', anchor: 'middle' });

  d.card(lx, y + (topH - d.cardHeight(lw, left)) / 2, lw, d.cardHeight(lw, left), left);
  d.card(rx, y + (topH - d.cardHeight(rw, right)) / 2, rw, d.cardHeight(rw, right), right);
  const ay = y + topH / 2;
  d.arrow([[cx - 3, ay], [lx + lw + 3, ay]], { stroke: 'green', sw: 3, head: 'both', headLen: 10, headW: 10 });
  d.arrow([[cx + cw + 3, ay], [rx - 3, ay]], { stroke: 'blue', sw: 3, head: 'both', headLen: 10, headW: 10 });

  // ---- bands --------------------------------------------------------------------
  let by = y + topH + 28;
  by += band(d, M, by, W - 2 * M, {
    tone: 'slate', icon: 'activity', title: 'Observability of the observability platform',
    body: 'Langfuse monitors AI applications, but the platform itself requires operational monitoring. Azure Monitor and container monitoring can track:',
    chips: ['Infrastructure health', 'Resource consumption', 'Availability', 'Failures'],
  }) + 22;
  by += band(d, M, by, W - 2 * M, {
    tone: 'amber', icon: 'scroll-text', title: 'Data governance',
    body: 'AI traces can contain prompts, responses and sensitive business information. Decide the rules before enabling broad telemetry collection.',
    chips: ['Retention policies', 'Access controls', 'Encryption', 'Data-handling requirements'],
  });

  d.height = by + 54;
  d.footer('LiteLLM + Langfuse on Azure  ·  Michal Furmankiewicz');
}
