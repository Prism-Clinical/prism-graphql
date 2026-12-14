#!/usr/bin/env node
/**
 * C3 facilitator dry run. AGENT PREPARATION, NOT A PARTICIPANT RESULT.
 *
 * Extracts every ```bash block from ../participant/INSTRUCTIONS.md, in order and unmodified, and runs
 * them in one bash process from libs/pathway-language, as a participant would. At the two
 * `<!-- dry-run-edit: … -->` markers it applies the edit the instructions describe in prose (a
 * participant makes these by hand). Each block's output is checked against ANSWER-KEY.md values.
 *
 * Usage: node dry-run.js   Writes dry-run-output.txt (temporary paths replaced by $WORK).
 * Exit 0 if every check holds, 1 otherwise.
 */
'use strict';
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const HERE = __dirname;
const LIB = path.resolve(HERE, '../../../../../../../..', 'libs/pathway-language');
const text = fs.readFileSync(path.join(HERE, '../participant/INSTRUCTIONS.md'), 'utf8');

/** The participant edits, described in prose in INSTRUCTIONS.md; applied here exactly as described. */
const EDITS = {
  kind: `node -e 'const f=process.argv[1],fs=require("fs"),j=JSON.parse(fs.readFileSync(f));j.nodes.find(n=>n.id==="q.demo").contract.admissible.assertionKind.in=["ClinicianDocumented"];fs.writeFileSync(f,JSON.stringify(j,null,2))' "$WORK/gerd-kind.ppl.json"`,
  overlap: `node -e 'const f=process.argv[1],fs=require("fs"),j=JSON.parse(fs.readFileSync(f));j.nodes.find(n=>n.id==="q.demo").contract.refutes.eq[1].enum="AssertionValue.Affirmed";fs.writeFileSync(f,JSON.stringify(j,null,2))' "$WORK/gerd-overlap.ppl.json"`,
};

const parts = [];
const re = /```bash\n([\s\S]*?)```|<!-- dry-run-edit: (\w+) -->/g;
let m;
while ((m = re.exec(text))) parts.push(m[1] !== undefined ? { kind: 'block', body: m[1] } : { kind: 'edit', name: m[2] });
const blocks = parts.filter((p) => p.kind === 'block');
let script = 'set -u\n';
let i = 0;
for (const p of parts) {
  if (p.kind === 'block') script += `echo "@@BLOCK ${i++}"\n${p.body}`;
  else script += `echo "@@EDIT ${p.name}"\n${EDITS[p.name]}\n`;
}
script += 'echo "@@END"; rm -rf "$WORK"\n';

const r = spawnSync('bash', ['-c', script], { cwd: LIB, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
const work = (r.stdout.match(/work folder: (\S+)/) || [])[1];
let out = r.stdout + (r.stderr ? `\n@@STDERR\n${r.stderr}` : '');
if (work) out = out.split(work).join('$WORK');
const sections = {};
for (const chunk of out.split(/^@@BLOCK /m).slice(1)) {
  const n = Number(chunk.slice(0, chunk.indexOf('\n')));
  sections[n] = chunk.slice(chunk.indexOf('\n') + 1).split(/^@@(?:EDIT|END)/m)[0];
}

/** Expected per block, in output order. Each entry: [label, regex]. Values: ANSWER-KEY.md. */
const CHECKS = {
  1: [
    ['T1 synthetic: f.demo Unknown(Missing), exit 0', /f\.demo  Unknown\(Missing\)[\s\S]*?exit=0/],
    ['T1 clinical draft, normal mode: compile REFUSED, 3 authoring holes, exit 1', /Compile:  REFUSED, 3 diagnostic\(s\); nothing was executed[\s\S]*UNRESOLVED_AUTHORING_HOLE[\s\S]*?exit=1/],
    ['T1 clinical draft, preview: f.alarm Marker[H-EVIDENCE, H-SCOPE], query reads no record, exit 0', /f\.alarm  Marker\[H-EVIDENCE, H-SCOPE\][\s\S]*whole-contract hole: no stage ran and no record was read[\s\S]*?exit=0/],
  ],
  2: [['T2 request issued: question shown, f.demo Unknown(Missing), exit 0', /Unknown\(Missing\)[\s\S]*affirmed \| denied[\s\S]*?exit=0/]],
  3: [
    ['T2 accepted, recorded assertion Affirmed', /accepted[\s\S]*Affirmed/],
    ['T2 f.demo Unknown(Missing) → False; query Unresolved(Missing) → Known(false); Need → none; exit 0', /f\.demo  Unknown\(Missing\)[\s\S]*?→ f\.demo  False[\s\S]*?Query q\.demo: Unresolved\(Missing\) → Known\(false\)[\s\S]*?evidence Need \[Missing\] → none \(current\)[\s\S]*?exit=0/],
  ],
  4: [['T3 request issued from chart-start.json: f.demo Unknown(InsufficientEvidence), exit 0', /Unknown\(InsufficientEvidence\)[\s\S]*?exit=0/]],
  5: [
    ['T3 accepted, recorded assertion Denied', /accepted[\s\S]*Denied/],
    ['T3 f.demo Unknown(InsufficientEvidence) → Unknown(Conflicting), both candidates kept; Need stays open [Conflicting]; exit 0', /f\.demo  Unknown\(InsufficientEvidence\)[\s\S]*?→ f\.demo  Unknown\(Conflicting\)  candidates: s-assess\/\S+, s1\/chart-r1@1[\s\S]*?evidence Need \[InsufficientEvidence\] → evidence Need \[Conflicting\][\s\S]*?exit=0/],
  ],
  6: [['T4 original: affirmed True, denied False, patient-report True, other-encounter Unknown(Inadmissible)', /== affirmed[\s\S]*?f\.demo  True[\s\S]*?== denied[\s\S]*?f\.demo  False[\s\S]*?== patient-report[\s\S]*?f\.demo  True[\s\S]*?== other-encounter[\s\S]*?f\.demo  Unknown\(Inadmissible\)/]],
  8: [['T4 edited: affirmed True, denied False, patient-report Unknown(Inadmissible), other-encounter Unknown(Inadmissible)', /== affirmed[\s\S]*?f\.demo  True[\s\S]*?== denied[\s\S]*?f\.demo  False[\s\S]*?== patient-report[\s\S]*?f\.demo  Unknown\(Inadmissible\)[\s\S]*?== other-encounter[\s\S]*?f\.demo  Unknown\(Inadmissible\)/]],
  10: [['T5 compile REFUSED: EXCLUSIVE_BRANCH_OVERLAP at /nodes/0/contract/obligations/0, Affirmed satisfies both, exit 1', /REFUSED, 1 diagnostic[\s\S]*EXCLUSIVE_BRANCH_OVERLAP  at \/nodes\/0\/contract\/obligations\/0\s+a record with c\.assertion = Affirmed satisfies both criteria[\s\S]*?exit=1/]],
};
const results = [];
for (const [n, list] of Object.entries(CHECKS)) for (const [label, rx] of list) results.push({ block: Number(n), label, ok: rx.test(sections[n] ?? '') });
results.push({ block: '-', label: `all ${blocks.length} bash blocks ran (bash exit ${r.status})`, ok: Object.keys(sections).length === blocks.length && r.status === 0 });
results.push({ block: '-', label: 'no stray stderr from the shell', ok: !r.stderr });

const header = [
  'C3 FACILITATOR DRY RUN: AGENT PREPARATION, NOT A PARTICIPANT RESULT.',
  `Instructions: participant/INSTRUCTIONS.md, ${blocks.length} bash blocks run verbatim; edits applied at the two dry-run-edit markers.`,
  ...results.map((x) => `${x.ok ? 'PASS' : 'FAIL'}  [block ${x.block}] ${x.label}`),
  '', '--- transcript (npm install output omitted; temporary folder shown as $WORK) ---', '',
];
const transcript = out.replace(/(@@BLOCK 0\n)[\s\S]*?(work folder: )/, '$1[npm install output omitted]\n$2');
fs.writeFileSync(path.join(HERE, 'dry-run-output.txt'), header.join('\n') + transcript);
console.log(header.slice(0, results.length + 2).join('\n'));
process.exit(results.every((x) => x.ok) ? 0 : 1);
