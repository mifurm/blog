// Figure 5 — graceful degradation (112 case study).
export const meta = {
  file: 'fig-05-graceful-degradation',
  width: 1200,
  height: 800,
  title: 'Graceful degradation, not guaranteed AI',
  desc: 'Three failure scenarios for the 112 centre. When internet connectivity disappears, local inference and management continue. When a GPU or speech container fails, the operator keeps the live call and uses manual procedures. When the orchestration application is unavailable, CAD and core telephony stay usable and non-urgent automation is suspended.',
};

const scenarios = [
  {
    fail: { icon: 'cloud-off', title: 'Internet connectivity disappears', body: 'External cloud routes fail, possibly for weeks.' },
    works: { icon: 'server-cog', title: 'Local inference and management continue', body: 'Provisioned licenses, models and protocols keep working.' },
    plan: { icon: 'calendar-clock', title: 'Plan for it in advance', body: 'No model download or license renewal can be assumed during the outage.' },
  },
  {
    fail: { icon: 'server-crash', title: 'A GPU or speech container fails', body: 'Transcription and translation help is lost for the call.' },
    works: { icon: 'phone-call', title: 'The operator keeps the live call', body: 'The call itself never runs through the AI layer.' },
    plan: { icon: 'hand-helping', title: 'Manual procedures take over', body: 'Manual questioning and approved language-assistance procedures.' },
  },
  {
    fail: { icon: 'workflow', title: 'The orchestration application is unavailable', body: 'Agents cannot run and no proposals reach the operator.' },
    works: { icon: 'siren', title: 'CAD and core telephony stay usable', body: 'They remain independently usable by design.' },
    plan: { icon: 'ban', title: 'Non-urgent automation is suspended', body: 'Whenever safe classification or escalation cannot be guaranteed.' },
  },
];

export function draw(d) {
  const W = d.width, M = 44;
  let y = d.header({ eyebrow: 'Case study · when connectivity or AI fails', title: 'Graceful degradation, not guaranteed AI', subtitle: 'Three failures, three planned responses.\nThe centre keeps answering calls and dispatching resources in every one of them.', width: W - 2 * M - 40 });
  y += 26;

  const arrowGap = 56;
  const cw = (W - 2 * M - 2 * arrowGap) / 3;
  const xs = [M, M + cw + arrowGap, M + 2 * (cw + arrowGap)];
  const tones = ['red', 'green', 'amber'];
  const heads = [['WHAT FAILS', 'red'], ['WHAT KEEPS WORKING', 'green'], ['FALLBACK AND PLANNING', 'amber']];
  heads.forEach(([t, tone], i) => {
    d.label(xs[i] + 4, y + 10, t, { size: 14.5, weight: 700, fill: d.tone(tone).ink, tracking: 0.12 });
  });
  y += 30;

  const o = { titleSize: 19, bodySize: 16.5, tile: 40, shadow: 1 };
  scenarios.forEach((s, r) => {
    const cards = [s.fail, s.works, s.plan];
    const h = Math.max(...cards.map((c) => d.cardHeight(cw, { ...c, ...o })));
    cards.forEach((c, i) => d.card(xs[i], y, cw, h, { ...c, ...o, tone: tones[i] }));
    for (let i = 0; i < 2; i++) d.arrow([[xs[i] + cw + 6, y + h / 2], [xs[i + 1] - 6, y + h / 2]], { stroke: 'borderStrong', sw: 2.75, headLen: 11, headW: 12 });
    d.numBadge(xs[0] - 0, y, r + 1, { r: 15, fill: 'ink', color: 'card', size: 16 });
    y += h + 18;
  });
  y += 8;

  // protected core
  const bh = 132;
  d.rect(M, y, W - 2 * M, bh, { r: 18, fill: 'slateFill', stroke: 'slateMid', sw: 1.5 });
  d.label(M + 28, y + 34, 'THE CORE THAT NEVER DEPENDS ON AI', { size: 14.5, weight: 700, fill: 'slateInk', tracking: 0.12 });
  [['phone-call', '112 telephony'], ['siren', 'CAD'], ['headset', 'Trained operators']].forEach(([icon, label], i) => {
    const px = M + 28 + i * 214;
    d.iconBadge(px + 22, y + 84, icon, { size: 42, bg: 'card', fg: 'slate', border: 'slateMid', r: 11 });
    d.label(px + 54, y + 84, label, { size: 18, weight: 700, fill: 'ink' });
  });
  const note = 'Losing the AI layer must not prevent the centre from answering calls or dispatching resources. This is graceful degradation, not an assurance that every AI function remains available.';
  const nf = { size: 16.5, width: W - 2 * M - 690 - 28, lh: 1.36 };
  d.paragraph(M + 690, y + (bh - d.fit(note, nf).height) / 2, note, { ...nf, fill: 'muted' });

  d.height = y + bh + 58;
  d.footer();
}
