const lib = require('/home/claude/workspace/features/feat-ppl-authoring-validation-workstream/prism-graphql/libs/pathway-language/dist/index.js');
const fs = require('fs');
const P = '/home/claude/workspace/features/feat-ppl-authoring-validation-workstream/prism-graphql/docs/superpowers/records/pathway-language/programs/';
const which = process.argv[2];
function show(label, r) {
  console.log(label, JSON.stringify({outcome: r.outcome, wellFormed: r.wellFormed, diagnostics: r.diagnostics.map(d => ({code: d.code, location: d.location, hole: d.hole, message: d.message})), packageId: r.package && r.package.package && r.package.package.id, packageKind: r.package && r.package.kind}, null, 1));
}
if (which === 'PC-a') { const r = lib.experimentalCompile(JSON.parse(fs.readFileSync(P + 'schematic-demo-finding.ppl.json', 'utf8'))); show('PC-a', r); process.exit(r.outcome === 'Compiled' ? 0 : 1); }
if (which === 'PC-b') { const r = lib.experimentalCompile(JSON.parse(fs.readFileSync(P + 'gerd-progressive-dysphagia.ppl.json', 'utf8'))); show('PC-b', r); process.exit(r.outcome === 'Compiled' ? 0 : 1); }
if (which === 'NC-b') { const s = JSON.parse(fs.readFileSync(P + 'schematic-demo-finding.ppl.json', 'utf8')); s.applicability.expr = {any: []}; fs.writeFileSync('/tmp/claude-1000/s/148073580604/scratchpad/a0/nc-b-program.json', JSON.stringify(s, null, 2)); const r = lib.experimentalCompile(JSON.parse(fs.readFileSync('/tmp/claude-1000/s/148073580604/scratchpad/a0/nc-b-program.json','utf8'))); show('NC-b', r); process.exit(r.outcome === 'Compiled' ? 0 : 1); }
