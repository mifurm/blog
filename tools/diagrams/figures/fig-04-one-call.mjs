// Figure 4 — following one call through the architecture (112 case study).
import { measure } from '../lib/text.mjs';

export const meta = {
  file: 'fig-04-one-call',
  width: 1200,
  height: 1000,
  title: 'One call, six steps, two kinds of authority',
  desc: 'A six-step timeline of a 112 call: receive, understand, verify, guide, propose, approve and record. For each step the left lane shows what local AI assistance does and the right lane shows what the operator decides. An audit trail links recommendations, edits, approvals, model versions and protocol versions to the call.',
};

const steps = [
  { name: 'Receive', ai: ['LOCAL SPEECH CONTAINERS', 'An isolated audio stream goes to local speech containers.'], human: ['OPERATOR · 112 TELEPHONY', 'Takes the live call on the existing telephony platform. No cloud endpoint is on the critical call path.'] },
  { name: 'Understand', ai: ['CALL ASSIST AGENT', 'Presents a partial transcript and, if supported and validated, a translation.'], human: ['OPERATOR', 'Confirms what the caller actually said. Detection and translation are aids, not authority.'] },
  { name: 'Verify', ai: ['APPLICATION AND LOCATION INTERFACES', 'Combines caller-provided information with approved location interfaces.'], human: ['OPERATOR · LOCATION SERVICES', 'Verifies the location. Conflicting or stale signals stay visible.'] },
  { name: 'Guide', ai: ['TRIAGE GUIDANCE AGENT', 'Proposes the next question from an approved local protocol.'], human: ['OPERATOR', 'Decides what to ask and how to interpret the answer.'] },
  { name: 'Propose', ai: ['DISPATCH PROPOSAL AGENT', 'Queries a freshness-checked local view of resources and explains the basis for its options.'], human: ['OPERATOR', 'Reviews the options. The agent has no permission to commit dispatch commands.'] },
  { name: 'Approve and record', ai: ['INCIDENT RECORD AGENT', 'Drafts the incident report and marks inferred or uncertain fields.'], human: ['OPERATOR · CAD', 'Makes the dispatch decision in CAD and accepts the final record.'] },
];

export function draw(d) {
  const W = d.width, M = 44;
  let y = d.header({ eyebrow: 'Case study · following one call', title: 'One call, six steps, two kinds of authority', subtitle: 'At every step the AI assists and the operator decides.\nThe application links each recommendation, edit and approval to the call.', width: W - 2 * M - 60 });
  y += 24;

  const rail = 132, lw = (W - 2 * M - rail) / 2;
  const lx = M, rx = M + lw + rail, cx = M + lw + rail / 2;
  const pad = 16, tw = lw - 2 * pad - 6;

  // lane headers
  d.rect(lx, y, lw, 62, { r: 16, fill: 'purpleFill', stroke: 'purpleMid', sw: 1.5 });
  d.iconBadge(lx + 36, y + 31, 'sparkles', { size: 40, bg: 'card', fg: 'purple', border: 'purpleMid', r: 11 });
  d.text(lx + 68, y + 28, 'AI assistance', { size: 20, weight: 700, fill: 'ink' });
  d.label(lx + 68, y + 46, 'Local, advisory and replaceable', { size: 15.5, weight: 500, fill: 'muted' });
  d.rect(rx, y, lw, 62, { r: 16, fill: 'amberFill', stroke: 'amberMid', sw: 1.5 });
  d.iconBadge(rx + 36, y + 31, 'user-check', { size: 40, bg: 'card', fg: 'amber', border: 'amberMid', r: 11 });
  d.text(rx + 68, y + 28, 'Operator and existing systems', { size: 20, weight: 700, fill: 'ink' });
  d.label(rx + 68, y + 46, 'Authoritative and accountable', { size: 15.5, weight: 500, fill: 'muted' });
  d.label(cx, y + 31, 'STEP', { size: 13.5, weight: 700, fill: 'faint', anchor: 'middle', tracking: 0.14 });
  y += 62 + 18;

  const body = { size: 16.5, width: tw, lh: 1.36 };
  const heights = steps.map((s) => Math.ceil(Math.max(
    pad + 18 + 6 + d.fit(s.ai[1], body).height + pad,
    pad + 18 + 6 + d.fit(s.human[1], body).height + pad,
    92,
  )));
  const railTop = y + heights[0] / 2, railBottom = y + heights.reduce((a, b) => a + b, 0) + 14 * (steps.length - 1) - heights[heights.length - 1] / 2;
  d.line(cx, railTop, cx, railBottom, { stroke: 'borderStrong', sw: 3 });

  steps.forEach((s, i) => {
    const h = heights[i], my = y + h / 2;
    for (const [side, x, tone, lab] of [['ai', lx, 'purple', s.ai], ['human', rx, 'amber', s.human]]) {
      const t = d.tone(tone);
      d.rect(x, y, lw, h, { r: 14, fill: 'card', stroke: t.mid, sw: 1.25, shadow: 1 });
      d.roundRect(x, y, 6, h, [14, 0, 0, 14], { fill: t.fg });
      d.label(x + pad + 6, y + pad + 8, lab[0], { size: 13.5, weight: 700, fill: t.ink, tracking: 0.1 });
      d.paragraph(x + pad + 6, y + pad + 18 + 6, lab[1], { ...body, fill: side === 'ai' ? 'ink' : 'ink' });
    }
    d.arrow([[lx + lw + 3, my], [cx - 24, my]], { stroke: 'borderStrong', sw: 2.5, headLen: 9, headW: 9 });
    d.arrow([[cx + 18, my], [rx - 3, my]], { stroke: 'borderStrong', sw: 2.5, headLen: 9, headW: 9 });
    d.numBadge(cx, my - 10, i + 1, { r: 18, fill: 'blue', size: 18 });
    const nf = d.fit(s.name, { size: 15.5, weight: 700, width: rail - 10, lh: 1.2 });
    const nw = Math.max(...nf.lines.map((l) => measure(l, { size: 15.5, weight: 700 })));
    d.rect(cx - nw / 2 - 6, my + 12, nw + 12, nf.height + 4, { r: 6, fill: 'frame' });
    d.paragraph(cx, my + 14, s.name, { size: 15.5, weight: 700, fill: 'ink', width: rail - 10, lh: 1.2, anchor: 'middle' });
    y += h + 14;
  });
  y -= 14;

  // audit trail band
  y += 22;
  d.rect(M, y, W - 2 * M, 70, { r: 16, fill: 'tealFill', stroke: 'tealMid', sw: 1.5 });
  d.iconBadge(M + 40, y + 35, 'scroll-text', { size: 44, bg: 'card', fg: 'teal', border: 'tealMid', r: 12 });
  d.text(M + 78, y + 31, 'Local audit trail', { size: 19.5, weight: 700, fill: 'ink' });
  d.label(M + 78, y + 51, 'Recommendations, edits, approvals, model versions and protocol versions are linked to the call.', { size: 16.5, weight: 400, fill: 'muted', maxWidth: W - 2 * M - 100 });
  d.height = y + 70 + 58;
  d.footer();
}
