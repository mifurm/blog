// Figure 2 — reference architecture (section 2). Replaces the AI-generated raster "Figure 1".
// The application tier is the hub: it calls AI services and owns the data. AI services never write state directly.
import { measure } from '../lib/text.mjs';

export const meta = {
  file: 'fig-02-reference-architecture',
  width: 1200,
  height: 1180,
  title: 'Local AI platform on Azure Local — reference architecture',
  desc: 'Architecture inside a customer-controlled boundary. An application tier (local applications, API gateway, application orchestration) calls AI services (speech and translation containers, local model runtime) and receives untrusted proposals; it also owns and persists state in the local data layer (operational database, documents and objects, audit and telemetry). Everything runs on the Azure Local platform: AKS or virtual machines, a local control plane, and compute, storage and networking. Status chips mark generally available, preview and approval-gated components.',
};

const appRow = {
  tone: 'blue', icon: 'layout-dashboard', name: 'Application tier', sub: 'You build and own this layer',
  cards: [
    { icon: 'users', title: 'Local applications', body: 'User interfaces, line-of-business systems and operational tools.' },
    { icon: 'network', title: 'API gateway', body: 'Security, routing, throttling and access control.' },
    { icon: 'workflow', title: 'Application orchestration', body: 'Workflow, prompt management, validation and policy enforcement.', strong: true, chips: [['Owns policy and state', 'blue', false]] },
  ],
};

const panels = [
  {
    tone: 'purple', icon: 'sparkles', name: 'AI services', sub: 'Replaceable dependencies',
    cards: [
      { icon: 'audio-lines', title: 'Speech containers', body: 'Speech-to-text and text-to-speech in disconnected Foundry Tools containers.', chip: ['Approval required', 'blue'] },
      { icon: 'languages', title: 'Translation container', body: 'Multilingual text translation. Language coverage must be validated offline.', chip: ['Approval required', 'blue'] },
      { icon: 'brain', title: 'Local model runtime', body: 'Generative models through Foundry Local, where supported. Agent service and guardrails: preview.', chip: ['Foundry Local · GA', 'green'] },
    ],
  },
  {
    tone: 'teal', icon: 'database', name: 'Data', sub: 'Local stores owned by the application',
    cards: [
      { icon: 'database', title: 'Operational database', body: 'Application data and transactions, for example SQL Server on Azure Local.', chip: ['SQL Server · GA', 'green'] },
      { icon: 'file-text', title: 'Documents and objects', body: 'Unstructured data and knowledge assets, for example Blob Storage or DocumentDB.', chip: ['Preview', 'amber'] },
      { icon: 'scroll-text', title: 'Audit and telemetry', body: 'Logs, metrics and audit records for monitoring and compliance.' },
    ],
  },
];

const platformRow = {
  tone: 'slate', icon: 'server', name: 'Azure Local platform', sub: 'Infrastructure and local control plane',
  cards: [
    { icon: 'boxes', title: 'AKS or virtual machines', body: 'Host containerized applications, data services and AI containers.', chips: [['AKS · GA', 'green']] },
    { icon: 'server-cog', title: 'Local control plane', body: 'Disconnected operations: local management, identity integration and a defined subset of Azure services.', chips: [['GA', 'green']] },
    { icon: 'cpu', title: 'Compute, storage, networking', body: 'Customer-controlled hardware with optional GPU acceleration.', chips: [['GPU management · Preview', 'amber']] },
  ],
};

const principles = [
  { icon: 'split', title: 'Separate orchestration from inference', body: 'AI services are replaceable components, not deeply embedded dependencies.' },
  { icon: 'gauge', title: 'Scale and version independently', body: 'Independent scaling, versioning, security controls and failure handling.' },
  { icon: 'shield-check', title: 'Enforce policy in the application', body: 'AI output stays an untrusted proposal. The application enforces policy and state; people approve consequential actions.' },
  { icon: 'badge-check', title: 'Verify support per release', body: 'Not every AKS, GPU and AI runtime combination is supported in every disconnected release.' },
];

const chipWidth = (text) => measure(text, { size: 14.5, weight: 700, tracking: 0.02 }) + 24 + 14;

export function draw(d) {
  const W = d.width, M = 44;
  let y = d.header({ eyebrow: 'Reference architecture', title: 'Local AI platform on Azure Local', subtitle: 'Applications, AI services, data and platform all run inside the customer-controlled boundary.\nThe application owns policy and state; AI services stay replaceable.', width: W - 2 * M - 40 });
  y += 24;

  const bx = M, bw = W - 2 * M;
  const rx = bx + 20, rw = bw - 40;
  const labelW = 172, cx0 = rx + 14 + labelW + 16, cEnd = rx + rw - 14, cgap = 26;
  const cw = (cEnd - cx0 - 2 * cgap) / 3;
  const tile = 36, pad = 14;

  // ---- geometry ---------------------------------------------------------
  const boxH = (c) => {
    const tw = cw - 2 * pad - tile - 10;
    const th = d.fit(c.title, { size: 18.5, weight: 700, width: tw, lh: 1.2 }).height;
    const bh = d.fit(c.body, { size: 16, width: cw - 2 * pad, lh: 1.34 }).height;
    return pad + Math.max(tile, th) + 8 + bh + (c.chips ? 12 + 26 : 0) + pad;
  };
  const rowH = (r) => Math.ceil(Math.max(...r.cards.map(boxH)));

  const pw = (rw - 20) / 2, pcw = pw - 28, ptile = 36, ppad = 14;
  const pTextX = ppad + ptile + 12;
  const pcardH = (c) => {
    const chipW = c.chip ? chipWidth(c.chip[0]) + 8 : 0;
    const th = d.fit(c.title, { size: 18.5, weight: 700, width: pcw - pTextX - ppad - chipW, lh: 1.2 }).height;
    const bh = d.fit(c.body, { size: 16, width: pcw - pTextX - ppad, lh: 1.34 }).height;
    return Math.max(ppad + th + 6 + bh + ppad, ppad + ptile + ppad);
  };
  const pcH = Math.ceil(Math.max(...panels.flatMap((p) => p.cards.map(pcardH))));
  const panelH = 56 + 3 * pcH + 2 * 10 + 16;

  const bTop = y, headerH = 56, gapH = 52;
  const aY = bTop + headerH, aH = rowH(appRow);
  const pY = aY + aH + gapH;
  const fY = pY + panelH + gapH, fH = rowH(platformRow);
  const bH = fY + fH + 22 - bTop;

  // ---- boundary -----------------------------------------------------------
  d.rect(bx, bTop, bw, bH, { r: 22, fill: 'transparent', stroke: 'teal', sw: 2.25, dash: '9 8' });
  d.icon('lock-keyhole', bx + 36, bTop + 30, 22, { stroke: 'tealInk', sw: 2.2 });
  const lw = d.label(bx + 56, bTop + 30, 'CUSTOMER-CONTROLLED ENVIRONMENT', { size: 14.5, weight: 700, fill: 'tealInk', tracking: 0.12 }).width;
  d.label(bx + 56 + lw + 16, bTop + 30, 'Everything below runs inside your infrastructure boundary', { size: 16, weight: 500, fill: 'muted' });

  // ---- layer rows (application tier, platform) -------------------------------
  const drawRow = (r, y0, h, arrowsBetween) => {
    const t = d.tone(r.tone);
    d.rect(rx, y0, rw, h, { r: 16, fill: t.fill, stroke: t.mid, sw: 1.25 });
    d.iconBadge(rx + 14 + 19, y0 + 14 + 19, r.icon, { size: 38, bg: 'card', fg: t.fg, border: t.mid, r: 11 });
    const np = d.paragraph(rx + 14, y0 + 14 + 38 + 10, r.name, { size: 19.5, weight: 700, fill: 'ink', width: labelW, lh: 1.2 });
    d.paragraph(rx + 14, np.bottom + 4, r.sub, { size: 16, fill: 'muted', width: labelW, lh: 1.32 });
    r.cards.forEach((c, j) => {
      const x = cx0 + j * (cw + cgap);
      d.rect(x, y0, cw, h, { r: 14, fill: 'card', stroke: c.strong ? t.fg : t.mid, sw: c.strong ? 2.25 : 1.25, shadow: 1 });
      d.iconBadge(x + pad + tile / 2, y0 + pad + tile / 2, c.icon, { size: tile, bg: t.fill, fg: t.fg, border: t.mid, r: 10 });
      const tw = cw - 2 * pad - tile - 10;
      const th = d.fit(c.title, { size: 18.5, weight: 700, width: tw, lh: 1.2 }).height;
      d.paragraph(x + pad + tile + 10, y0 + pad + (Math.max(tile, th) - th) / 2, c.title, { size: 18.5, weight: 700, fill: 'ink', width: tw, lh: 1.2 });
      d.paragraph(x + pad, y0 + pad + Math.max(tile, th) + 8, c.body, { size: 16, fill: 'muted', width: cw - 2 * pad, lh: 1.34 });
      if (c.chips) {
        let cxp = x + pad;
        for (const [txt, tone, dot] of c.chips) cxp += d.chip(cxp, y0 + h - pad - 26, txt, { tone, dot: dot !== false }).width + 8;
      }
      if (arrowsBetween && j < 2) d.arrow([[x + cw + 4, y0 + h / 2], [x + cw + cgap - 4, y0 + h / 2]], { stroke: 'blue', sw: 2.5, headLen: 10, headW: 10 });
    });
  };
  drawRow(appRow, aY, aH, true);
  drawRow(platformRow, fY, fH, false);

  // ---- AI services | Data panels -------------------------------------------------
  panels.forEach((p, i) => {
    const px = rx + i * (pw + 20), t = d.tone(p.tone);
    d.rect(px, pY, pw, panelH, { r: 16, fill: t.fill, stroke: t.mid, sw: 1.25 });
    d.iconBadge(px + 14 + 19, pY + 14 + 19, p.icon, { size: 38, bg: 'card', fg: t.fg, border: t.mid, r: 11 });
    const nw = d.label(px + 14 + 38 + 12, pY + 14 + 19, p.name, { size: 19.5, weight: 700, fill: 'ink' }).width;
    d.label(px + 14 + 38 + 12 + nw + 14, pY + 14 + 19, p.sub, { size: 16, weight: 500, fill: 'muted', maxWidth: pw - 78 - nw });
    p.cards.forEach((c, j) => {
      const x = px + 14, yy = pY + 56 + j * (pcH + 10);
      d.rect(x, yy, pcw, pcH, { r: 13, fill: 'card', stroke: t.mid, sw: 1.25, shadow: 1 });
      d.iconBadge(x + ppad + ptile / 2, yy + ppad + ptile / 2, c.icon, { size: ptile, bg: t.fill, fg: t.fg, border: t.mid, r: 10 });
      let chipW = 0;
      if (c.chip) chipW = d.chip(x + pcw - ppad, yy + ppad - 1, c.chip[0], { tone: c.chip[1], anchor: 'end' }).width + 8;
      const tp = d.paragraph(x + pTextX, yy + ppad, c.title, { size: 18.5, weight: 700, fill: 'ink', width: pcw - pTextX - ppad - chipW, lh: 1.2 });
      d.paragraph(x + pTextX, tp.bottom + 6, c.body, { size: 16, fill: 'muted', width: pcw - pTextX - ppad, lh: 1.34 });
    });
  });

  // ---- relationships --------------------------------------------------------------
  const arrowAt = (x, y1, y2, o) => d.arrow([[x, y1], [x, y2]], { stroke: 'borderStrong', sw: 2.25, headLen: 9, headW: 9, ...o });
  const lcx = rx + pw / 2, rcx = rx + pw + 20 + pw / 2;
  const midGap = (aY + aH + pY) / 2;
  arrowAt(lcx, aY + aH + 3, pY - 3, { head: 'both' });
  d.label(lcx + 16, midGap, 'Calls AI services, receives untrusted proposals', { size: 15.5, weight: 500, fill: 'muted', maxWidth: pw - 40 });
  arrowAt(rcx, aY + aH + 3, pY - 3, { head: 'both' });
  d.label(rcx + 16, midGap, 'Owns, reads and writes state', { size: 15.5, weight: 500, fill: 'muted', maxWidth: pw / 2 - 12 });
  arrowAt(lcx, pY + panelH + 3, fY - 3, { head: 'end' });
  arrowAt(rcx, pY + panelH + 3, fY - 3, { head: 'end' });
  d.label(rx + pw + 10, (pY + panelH + fY) / 2, 'Everything runs on the platform', { size: 15.5, weight: 500, fill: 'muted', anchor: 'middle' });

  // ---- legend -------------------------------------------------------------------
  let ly = bTop + bH + 26;
  let lx = M + 4;
  const legend = [['GA', 'green', 'Generally available'], ['Preview', 'amber', 'Not for production assumptions'], ['Approval required', 'blue', 'Gated by Microsoft approval']];
  for (const [txt, tone, cap] of legend) {
    lx += d.chip(lx, ly - 13, txt, { tone }).width + 8;
    lx += d.label(lx, ly, cap, { size: 15.5, weight: 500, fill: 'muted', maxWidth: W - M - lx }).width + 30;
  }
  d.label(M + 4, ly + 30, 'Status per Microsoft announcements and documentation as of November 2026. Validate against current documentation for your release.', { size: 15.5, weight: 400, fill: 'faint' });
  ly += 62;

  // ---- design principles ------------------------------------------------------------
  const gw = (W - 2 * M - 3 * 16) / 4;
  const po = { titleSize: 18.5, bodySize: 16, stack: true, tile: 38 };
  const ph = Math.max(...principles.map((p) => d.cardHeight(gw, { ...p, ...po })));
  principles.forEach((p, i) => d.card(M + i * (gw + 16), ly, gw, ph, { ...p, ...po, tone: 'blue', shadow: 1 }));

  d.height = ly + ph + 56;
  d.footer();
}
