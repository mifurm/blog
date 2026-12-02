// Figure 3 — request flow and telemetry path (section 2).
export const meta = {
  file: 'fig-03-request-flow',
  width: 1200,
  height: 860,
  title: 'From model request to insight',
  desc: 'Five steps. One: AI applications and agents send model requests to LiteLLM. Two: LiteLLM authenticates and routes them to the appropriate AI model endpoints. Three: model interactions generate telemetry that is sent to Langfuse, either through LiteLLM\'s Langfuse integration or application-level instrumentation. Four: Langfuse Web writes events to Blob Storage and queues a reference in Redis. Langfuse Workers read the events and store traces and observations in ClickHouse and transactional data in PostgreSQL. Five: platform teams analyze performance, quality and costs in Langfuse.',
};

export function draw(d) {
  const W = d.width, M = 44;
  let y0 = d.header({ eyebrow: 'Request flow', title: 'From model request to insight', subtitle: 'LiteLLM sits on the request path. Telemetry leaves it and lands in Langfuse, where it becomes traces, metrics and evaluation data.', width: W - 2 * M - 40 });
  y0 += 30;

  // ---- row 1: the request path ------------------------------------------------
  const opts = { titleSize: 19, bodySize: 15.5, tile: 40 };
  const a = { tone: 'slate', icon: 'bot', title: 'AI applications and agents', body: 'Send model requests to LiteLLM', ...opts };
  const g = { tone: 'purple', icon: 'waypoints', title: 'LiteLLM', body: 'Authenticates requests and routes them', ...opts };
  const m = { tone: 'slate', icon: 'brain-circuit', title: 'AI model endpoints', body: 'Azure-hosted models and other providers', ...opts };
  const ax = M, aw = 250, gx = 398, gw = 300, mx = 836, mw = W - M - mx;
  const h1 = Math.max(...[[a, aw], [g, gw], [m, mw]].map(([o, w]) => d.cardHeight(w, o)));
  d.card(ax, y0, aw, h1, a);
  d.card(gx, y0, gw, h1, { ...g, shadow: 2 });
  d.card(mx, y0, mw, h1, m);

  const ay = y0 + h1 / 2;
  d.arrow([[ax + aw + 4, ay], [gx - 4, ay]], { stroke: 'slate', sw: 3 });
  d.numBadge((ax + aw + gx) / 2, ay - 28, 1, { fill: 'slate' });
  d.paragraph((ax + aw + gx) / 2, ay + 10, 'Model request', { size: 13.5, weight: 600, fill: 'muted', width: 84, lh: 1.2, anchor: 'middle' });
  d.arrow([[gx + gw + 4, ay], [mx - 4, ay]], { stroke: 'purple', sw: 3 });
  d.numBadge((gx + gw + mx) / 2, ay - 28, 2, { fill: 'purple' });
  d.paragraph((gx + gw + mx) / 2, ay + 10, 'Authenticate and route', { size: 13.5, weight: 600, fill: 'muted', width: 100, lh: 1.2, anchor: 'middle' });

  // ---- Langfuse ------------------------------------------------------------
  const cy1 = y0 + h1 + 96;
  const rowH = 94, rowGap = 14;
  const innerTop = cy1 + 60;
  const cH = 60 + 2 * rowH + rowGap + 24;
  d.container(M, cy1, W - 2 * M, cH, { tone: 'teal', label: 'Langfuse', sub: 'v4 · Web, Workers and data stores', icon: 'scan-eye' });
  const stepX = W - M - 22;
  d.numBadge(stepX - 8, cy1 + 28, 4, { fill: 'teal' });
  d.label(stepX - 34, cy1 + 28, 'Processes and stores traces, metrics and evaluation data', { size: 15.5, weight: 600, fill: 'tealInk', anchor: 'end' });

  const c1x = M + 22, c1w = 190;
  const c2x = c1x + c1w + 80, c2w = 236;
  const c3x = c2x + c2w + 80, c3w = 188;
  const c4x = c3x + c3w + 80, c4w = W - M - 22 - c4x;
  const r1 = innerTop, r2 = innerTop + rowH + rowGap;
  const span = 2 * rowH + rowGap;

  d.row(c1x, r1, c1w, span, { icon: 'monitor-cog', tone: 'teal', title: 'Langfuse Web', sub: 'Receives telemetry, serves the UI and APIs', tile: 38 });
  d.row(c2x, r1, c2w, rowH, { icon: 'hard-drive', tone: 'blue', title: 'Blob Storage', sub: 'Events are persisted first' });
  d.row(c2x, r2, c2w, rowH, { icon: 'zap', tone: 'blue', title: 'Redis', sub: 'Queue holds a reference; also caches' });
  d.row(c3x, r1, c3w, span, { icon: 'cog', tone: 'teal', title: 'Langfuse Workers', sub: 'Process events asynchronously', tile: 38 });
  d.row(c4x, r1, c4w, rowH, { icon: 'chart-column', tone: 'blue', title: 'ClickHouse', sub: 'Traces and observations' });
  d.row(c4x, r2, c4w, rowH, { icon: 'database', tone: 'blue', title: 'PostgreSQL', sub: 'Transactional data and configuration' });

  const flow = (x1, x2, y, label, o = {}) => {
    d.arrow([[x1 + 3, y], [x2 - 3, y]], { stroke: 'teal', sw: 2.5, headLen: 10, headW: 10, ...o });
    d.paragraph((x1 + x2) / 2, y - 24, label, { size: 13, weight: 600, fill: 'tealInk', width: 78, lh: 1.15, anchor: 'middle', maxLines: 1 });
  };
  flow(c1x + c1w, c2x, r1 + rowH / 2, 'write events');
  flow(c1x + c1w, c2x, r2 + rowH / 2, 'enqueue');
  flow(c2x + c2w, c3x, r1 + rowH / 2, 'read events', { head: 'start' });
  flow(c2x + c2w, c3x, r2 + rowH / 2, 'dequeue', { head: 'start' });
  flow(c3x + c3w, c4x, r1 + rowH / 2, 'insert');
  flow(c3x + c3w, c4x, r2 + rowH / 2, 'update');

  // ---- telemetry arrows into Langfuse ------------------------------------------
  const tx = gx + gw / 2;
  d.arrow([[tx, y0 + h1 + 4], [tx, cy1 - 4]], { stroke: 'teal', sw: 3.25 });
  d.numBadge(tx - 28, y0 + h1 + 48, 3, { fill: 'teal' });
  d.paragraph(tx + 16, y0 + h1 + 28, 'Telemetry through the Langfuse integration in LiteLLM', { size: 14.5, weight: 600, fill: 'tealInk', width: 300, lh: 1.25 });
  const ax2 = ax + aw / 2;
  d.arrow([[ax2, y0 + h1 + 4], [ax2, cy1 - 4]], { stroke: 'teal', sw: 2.5, dash: '7 6' });
  d.paragraph(ax2 + 16, y0 + h1 + 28, 'or application-level instrumentation', { size: 14.5, weight: 600, fill: 'tealInk', width: 220, lh: 1.25 });

  // ---- platform teams -------------------------------------------------------------
  const py = cy1 + cH + 52, ph = 92;
  d.arrow([[c1x + c1w / 2, cy1 + cH + 3], [c1x + c1w / 2, py - 4]], { stroke: 'amber', sw: 3, head: 'both' });
  d.row(M, py, 420, ph, { icon: 'users', tone: 'amber', title: 'Platform teams', sub: 'Use Langfuse to analyze performance, quality and costs', tile: 44 });
  d.numBadge(M + 420 - 26, py + 26, 5, { fill: 'amber' });
  let px = M + 420 + 30;
  for (const [icon, label] of [['gauge', 'Performance'], ['badge-check', 'Quality'], ['coins', 'Costs']]) {
    px += d.pill(px, py + ph / 2 - 19, label, { h: 38, size: 16, weight: 600, padX: 18, fill: 'amberFill', stroke: 'amberMid', color: 'amberInk', icon }).width + 12;
  }

  d.height = py + ph + 56;
  d.footer('LiteLLM + Langfuse on Azure  ·  Michal Furmankiewicz');
}
