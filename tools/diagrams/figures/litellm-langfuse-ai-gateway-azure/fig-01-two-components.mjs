// Figure 1 — two components with complementary responsibilities (section 1).
export const meta = {
  file: 'fig-01-two-components',
  width: 1200,
  height: 780,
  title: 'Two components, two questions',
  desc: 'LiteLLM is the AI gateway between applications and model providers: centralized provider access, API key management, routing and fallbacks, usage tracking and budgets, and one consistent API. Langfuse is the AI observability layer: tracing, token, latency and cost monitoring, evaluation, prompt management, and analysis of complex workflows. LiteLLM sends telemetry to Langfuse, and the integration is configured explicitly.',
};

const litellm = [
  ['blocks', 'Centralized access to multiple LLM providers, including Azure-hosted models'],
  ['key-round', 'API key management and access controls'],
  ['route', 'Request routing, load balancing, and fallback mechanisms'],
  ['gauge', 'Usage tracking, rate limiting, and budget controls'],
  ['plug', 'A consistent API interface for applications and AI agents'],
];
const langfuse = [
  ['list-tree', 'Distributed tracing of LLM and agent interactions'],
  ['coins', 'Monitoring token consumption, latency, and costs'],
  ['badge-check', 'Evaluation and quality measurement'],
  ['flask-conical', 'Prompt management and experimentation'],
  ['chart-spline', 'Analysis of application behavior across complex AI workflows'],
];

const ROW = { size: 16.5, lh: 1.32 };

function rowsHeight(d, items, w) {
  return items.reduce((s, [, text]) => s + Math.max(46, d.fit(text, { size: ROW.size, width: w, lh: ROW.lh }).height + 22) + 10, 0) - 10;
}

function panel(d, x, y, w, h, o) {
  const t = d.tone(o.tone);
  d.rect(x, y, w, h, { r: 20, fill: t.fill, stroke: t.mid, sw: 1.5 });
  d.iconBadge(x + 22 + 26, y + 24 + 26, o.icon, { size: 52, bg: 'card', fg: t.fg, border: t.mid, r: 14, iconSize: 28 });
  d.label(x + 92, y + 24 + 14, o.name, { size: 28, weight: 800, fill: 'ink' });
  d.chip(x + 92, y + 24 + 32, o.role, { tone: o.tone });
  const q = d.paragraph(x + 22, y + 100, o.question, { size: 18.5, weight: 600, fill: t.ink, width: w - 44, lh: 1.3 });
  let ry = q.bottom + 18;
  d.line(x + 22, ry - 9, x + w - 22, ry - 9, { stroke: t.mid, sw: 1.25 });
  const tw = w - 44 - 14 - 44 - 12;
  for (const [icon, text] of o.items) {
    const p = d.fit(text, { size: ROW.size, width: tw, lh: ROW.lh });
    const rh = Math.max(46, p.height + 22);
    d.rect(x + 22, ry, w - 44, rh, { r: 12, fill: 'card', stroke: t.mid, sw: 1.25, shadow: 1 });
    d.iconBadge(x + 22 + 14 + 16, ry + rh / 2, icon, { size: 32, bg: t.fill, fg: t.fg, border: t.mid, r: 9, iconSize: 18, sw: 2.2 });
    d.paragraph(x + 22 + 14 + 44, ry + (rh - p.height) / 2, text, { size: ROW.size, weight: 500, fill: 'ink', width: tw, lh: ROW.lh });
    ry += rh + 10;
  }
  return ry - 10;
}

export function draw(d) {
  const W = d.width, M = 44;
  let y = d.header({ eyebrow: 'Complementary responsibilities', title: 'Two components, two questions', subtitle: 'LiteLLM governs how applications reach AI models. Langfuse shows what those applications are actually doing.', width: W - 2 * M - 40 });
  y += 26;

  const ax = M, aw = 210;
  const bx = 292, bw = 372;
  const cx = 770, cw = W - M - cx;
  const qLite = 'How do applications securely and consistently access AI models?';
  const qLang = 'How do we understand, evaluate, and improve what those applications are doing?';
  const hB = 100 + d.fit(qLite, { size: 18.5, weight: 600, width: bw - 44, lh: 1.3 }).height + 18 + rowsHeight(d, litellm, bw - 44 - 14 - 44 - 12) + 24;
  const hC = 100 + d.fit(qLang, { size: 18.5, weight: 600, width: cw - 44, lh: 1.3 }).height + 18 + rowsHeight(d, langfuse, cw - 44 - 14 - 44 - 12) + 24;
  const ph = Math.max(hB, hC);

  panel(d, bx, y, bw, ph, { tone: 'purple', icon: 'waypoints', name: 'LiteLLM', role: 'The AI gateway', question: qLite, items: litellm });
  panel(d, cx, y, cw, ph, { tone: 'teal', icon: 'scan-eye', name: 'Langfuse', role: 'The AI observability layer', question: qLang, items: langfuse });

  // left column: callers and providers
  const co = { stack: true, titleSize: 18, bodySize: 15.5, tile: 38 };
  const c1 = { tone: 'slate', icon: 'bot', title: 'AI applications and agents', body: 'Call LiteLLM instead of integrating with each provider.', ...co };
  const c2 = { tone: 'slate', icon: 'cloud', title: 'AI model providers', body: 'Including Azure-hosted models.', ...co };
  const ch = Math.max(d.cardHeight(aw, c1), d.cardHeight(aw, c2));
  const topY = y + 34, botY = y + ph - 34 - ch;
  d.card(ax, topY, aw, ch, c1);
  d.card(ax, botY, aw, ch, c2);
  d.arrow([[ax + aw + 4, topY + ch / 2], [bx - 4, topY + ch / 2]], { stroke: 'slate', sw: 2.75 });
  d.arrow([[bx - 4, botY + ch / 2], [ax + aw + 4, botY + ch / 2]], { stroke: 'slate', sw: 2.75 });

  // telemetry link
  const ty = y + 184, gx = bx + bw, gw = cx - gx;
  d.arrow([[gx + 3, ty], [cx - 3, ty]], { stroke: 'teal', sw: 3 });
  d.pill(gx + gw / 2, ty - 42, 'Telemetry', { h: 28, size: 14, weight: 700, padX: 12, fill: 'tealFill', stroke: 'tealMid', color: 'tealInk', anchor: 'middle' });
  d.paragraph(gx + gw / 2, ty + 12, 'Configured explicitly', { size: 13.5, weight: 500, fill: 'muted', width: gw - 8, lh: 1.25, anchor: 'middle' });

  // closing band
  const by = y + ph + 26;
  d.rect(M, by, W - 2 * M, 60, { r: 16, fill: 'card', stroke: 'border', sw: 1.5, shadow: 1 });
  d.iconBadge(M + 18 + 20, by + 30, 'split', { size: 40, bg: 'blueFill', fg: 'blue', border: 'blueMid', r: 11, iconSize: 22 });
  d.label(M + 78, by + 30, 'Separate responsibilities let the gateway and the observability layer evolve independently.', { size: 18, weight: 600, fill: 'ink', maxWidth: W - 2 * M - 100 });

  d.height = by + 60 + 54;
  d.footer('LiteLLM + Langfuse on Azure  ·  Michal Furmankiewicz');
}
