// Figure 3 — the deterministic boundary between advice and action (112 case study).
export const meta = {
  file: 'fig-03-advice-vs-action',
  width: 1200,
  height: 1180,
  title: 'AI proposes. The operator decides.',
  desc: 'Five bounded AI agents in an advisory zone send typed, untrusted proposals to the orchestration application, the deterministic boundary that enforces policy checks, state transitions and operator approval. Only policy-checked proposals reach the operator, who accepts the incident record and approves dispatch in the existing CAD system. A red dashed path shows that the agents have no direct route to CAD.',
};

const agents = [
  { icon: 'audio-lines', title: 'Call Assist Agent', proposes: 'Transcript, translation and structured caller facts', limit: 'Operator sees uncertainty and can correct every field' },
  { icon: 'clipboard-list', title: 'Triage Guidance Agent', proposes: 'Next question from a versioned, approved protocol', limit: 'Cannot diagnose or overrule a protocol' },
  { icon: 'message-square-text', title: 'Non-Urgent Contact Agent', proposes: 'Pre-authorized, clearly non-emergency scripts', limit: 'Any urgent, uncertain, unsupported or out-of-policy signal escalates to a human' },
  { icon: 'route', title: 'Dispatch Proposal Agent', proposes: 'Resource options with freshness and provenance', limit: 'No permission to commit dispatch commands' },
  { icon: 'file-pen-line', title: 'Incident Record Agent', proposes: 'Draft report with inferred fields marked', limit: 'Stays pending until the operator accepts it' },
];

const controls = ['Policy checks', 'State transitions', 'Typed outputs', 'Freshness and provenance', 'Escalation rules', 'Audit trail'];

export function draw(d) {
  const W = d.width, M = 44;
  const cx = M, cw = 1040, gutter = cx + cw + 28;
  let y = d.header({ eyebrow: 'Case study · fictional European 112 centre', title: 'AI proposes. The operator decides.', subtitle: 'The architecture’s most important control is not an agent guardrail. It is the deterministic boundary between advice and action.', width: W - 2 * M - 40 });
  y += 26;

  // ---------- advisory zone ----------
  const ax = cx + 16, aw = cw - 32, ag = 12;
  const acw = (aw - 4 * ag) / 5, pad = 14, tile = 36, tw = acw - 2 * pad;
  const T = { size: 17.5, weight: 700, width: tw, lh: 1.2 }, B = { size: 16, width: tw, lh: 1.32 };
  const titleH = Math.max(...agents.map((a) => d.fit(a.title, T).height));
  const propH = Math.max(...agents.map((a) => d.fit(a.proposes, B).height));
  const limH = Math.max(...agents.map((a) => d.fit(a.limit, B).height));
  const cardH = Math.ceil(pad + tile + 10 + titleH + 12 + 20 + propH + 12 + 20 + limH + pad);
  const aTop = y, aH = 50 + cardH + 14 + 54 + 16;
  d.container(cx, aTop, cw, aH, { tone: 'purple', label: 'Advisory zone', sub: 'AI outputs are typed, untrusted proposals', icon: 'sparkles' });
  agents.forEach((a, i) => {
    const x = ax + i * (acw + ag), y0 = aTop + 50;
    d.rect(x, y0, acw, cardH, { r: 14, fill: 'card', stroke: 'purpleMid', sw: 1.25, shadow: 1 });
    d.iconBadge(x + pad + tile / 2, y0 + pad + tile / 2, a.icon, { size: tile, bg: 'purpleFill', fg: 'purple', border: 'purpleMid', r: 10 });
    let ty = y0 + pad + tile + 10;
    d.paragraph(x + pad, ty, a.title, { ...T, fill: 'ink' });
    ty += titleH + 12;
    d.label(x + pad, ty + 8, 'PROPOSES', { size: 13.5, weight: 700, fill: 'purpleInk', tracking: 0.1 });
    d.paragraph(x + pad, ty + 20, a.proposes, { ...B, fill: 'ink' });
    ty += 20 + propH + 12;
    d.label(x + pad, ty + 8, 'AUTHORITY LIMIT', { size: 13.5, weight: 700, fill: 'amberInk', tracking: 0.1 });
    d.paragraph(x + pad, ty + 20, a.limit, { ...B, fill: 'muted' });
  });
  // shared local AI services
  const sy = aTop + 50 + cardH + 14;
  d.rect(ax, sy, aw, 54, { r: 12, fill: 'card', stroke: 'purpleMid', sw: 1.25, dash: '5 5' });
  d.label(ax + 18, sy + 27, 'LOCAL AI SERVICES', { size: 13.5, weight: 700, fill: 'purpleInk', tracking: 0.1 });
  d.icon('audio-lines', ax + 214, sy + 27, 22, { stroke: 'purple', sw: 2 });
  d.label(ax + 234, sy + 27, 'Speech-to-text and translation containers', { size: 16, weight: 500, fill: 'ink' });
  d.icon('brain', ax + 624, sy + 27, 22, { stroke: 'purple', sw: 2 });
  d.label(ax + 644, sy + 27, 'Foundry Local model runtime', { size: 16, weight: 500, fill: 'ink' });
  const aBottom = aTop + aH;

  // ---------- gate ----------
  const gTop = aBottom + 62, gH = 132;
  d.arrow([[cx + cw / 2, aBottom + 4], [cx + cw / 2, gTop - 4]], { stroke: 'purple', sw: 3, headLen: 13, headW: 15 });
  d.label(cx + cw / 2 + 22, (aBottom + gTop) / 2, 'Typed, untrusted proposals', { size: 16, weight: 600, fill: 'purpleInk' });
  const gg = d.gradient('f3-gate', cx, gTop, cx + cw, gTop + gH, [[0, '#0a4a86'], [1, '#0f6cbd']]);
  d.rect(cx, gTop, cw, gH, { r: 18, fill: gg, shadow: 2 });
  d.rect(cx + 20, gTop + 20, 52, 52, { r: 14, fill: 'rgba(255,255,255,0.18)' });
  d.icon('shield-check', cx + 46, gTop + 46, 30, { stroke: '#ffffff', sw: 2 });
  d.text(cx + 90, gTop + 42, 'Orchestration application', { size: 25, weight: 800, fill: '#ffffff' });
  d.text(cx + 90, gTop + 68, 'The deterministic boundary between advice and action', { size: 17.5, weight: 500, fill: 'rgba(255,255,255,0.88)' });
  d.label(cx + 22, gTop + 103, 'ENFORCES', { size: 13.5, weight: 700, fill: 'rgba(255,255,255,0.8)', tracking: 0.12 });
  let chx = cx + 112;
  for (const c of controls) {
    const pw = d.pill(chx, gTop + 88, c, { h: 30, size: 15, weight: 600, padX: 11, fill: 'rgba(255,255,255,0.16)', stroke: 'rgba(255,255,255,0.35)', color: '#ffffff' }).width;
    chx += pw + 8;
  }
  if (chx - 8 > cx + cw - 16) d.warn('control pills overflow the gate bar');

  // ---------- authority zone ----------
  const uTop = gTop + gH + 62;
  const uPad = 16, rowTop = uTop + 50;
  const bw3 = 280, midX = cx + cw / 2;
  const auth = {
    op: { tone: 'amber', icon: 'headset', title: 'Operator (call taker)', body: 'Reviews and corrects recommendations, asks the questions and decides.' },
    rec: { tone: 'teal', icon: 'file-check', title: 'Final incident record', body: 'Accepted by the operator after review of the AI draft.' },
    cad: { tone: 'slate', icon: 'siren', title: 'CAD', body: 'Existing computer-aided dispatch. The operator approves dispatch here.' },
  };
  const ao = { titleSize: 19, bodySize: 16, tile: 38 };
  const opH = Math.max(...Object.values(auth).map((c) => d.cardHeight(bw3, { ...c, ...ao })));
  d.container(cx, uTop, cw, 50 + opH + 18 + 78 + 18, { tone: 'amber', label: 'Authority zone', sub: 'Humans decide in existing systems', icon: 'user-check' });
  d.arrow([[cx + cw / 2, gTop + gH + 4], [cx + cw / 2, uTop - 2]], { stroke: 'blue', sw: 3, headLen: 13, headW: 15 });
  d.label(cx + cw / 2 + 22, (gTop + gH + uTop) / 2, 'Only policy-checked proposals reach the operator', { size: 16, weight: 600, fill: 'blueInk' });

  const opX = midX - bw3 / 2, recX = cx + uPad, cadX = cx + cw - uPad - bw3;
  d.card(opX, rowTop, bw3, opH, { ...auth.op, ...ao });
  d.card(recX, rowTop, bw3, opH, { ...auth.rec, ...ao });
  d.card(cadX, rowTop, bw3, opH, { ...auth.cad, ...ao });
  const arY = rowTop + opH / 2;
  d.arrow([[opX - 3, arY], [recX + bw3 + 4, arY]], { stroke: 'amber', sw: 3, headLen: 12, headW: 13 });
  d.arrow([[opX + bw3 + 3, arY], [cadX - 4, arY]], { stroke: 'amber', sw: 3, headLen: 12, headW: 13 });
  d.label((recX + bw3 + opX) / 2, arY - 18, 'Accepts', { size: 15.5, weight: 700, fill: 'amberInk', anchor: 'middle' });
  d.label((opX + bw3 + cadX) / 2, arY - 18, 'Approves', { size: 15.5, weight: 700, fill: 'amberInk', anchor: 'middle' });

  // slim bars: existing systems + audit trail
  const by = rowTop + opH + 18, bhalf = (cw - 2 * uPad - 14) / 2;
  d.rect(cx + uPad, by, bhalf, 78, { r: 12, fill: 'card', stroke: 'slateMid', sw: 1.25 });
  d.iconBadge(cx + uPad + 30, by + 39, 'landmark', { size: 40, bg: 'slateFill', fg: 'slate', border: 'slateMid', r: 11 });
  d.paragraph(cx + uPad + 62, by + 10, 'Existing systems stay authoritative: 112 telephony, location services, CAD and approved protocols.', { size: 15.5, fill: 'ink', width: bhalf - 78, lh: 1.32 });
  d.rect(cx + uPad + bhalf + 14, by, bhalf, 78, { r: 12, fill: 'card', stroke: 'tealMid', sw: 1.25 });
  d.iconBadge(cx + uPad + bhalf + 14 + 30, by + 39, 'scroll-text', { size: 40, bg: 'tealFill', fg: 'teal', border: 'tealMid', r: 11 });
  d.paragraph(cx + uPad + bhalf + 14 + 62, by + 10, 'Local audit trail links recommendations, edits, approvals, model versions and protocol versions.', { size: 15.5, fill: 'ink', width: bhalf - 78, lh: 1.32 });
  const uBottom = by + 78 + 18;

  // ---------- blocked direct path ----------
  const aMid = aTop + aH / 2;
  d.arrow([[cx + cw + 2, aMid], [gutter, aMid], [gutter, arY], [cadX + bw3 + 6, arY]], { stroke: 'red', sw: 3, dash: '9 7', r: 16, headLen: 13, headW: 15 });
  const gy = (aMid + arY) / 2;
  d.circle(gutter, gy, 17, { fill: 'card', stroke: 'red', sw: 2.5 });
  d.icon('x', gutter, gy, 20, { stroke: 'red', sw: 3 });
  d.group({ transform: `translate(${gutter + 36} ${gy}) rotate(-90)` }, () => {
    d.label(0, -9, 'NO DIRECT PATH', { size: 15, weight: 800, fill: 'redInk', anchor: 'middle', tracking: 0.12 });
    d.label(0, 12, 'AI cannot commit dispatch', { size: 15, weight: 500, fill: 'muted', anchor: 'middle' });
  });

  d.height = uBottom + 58;
  d.footer();
}
