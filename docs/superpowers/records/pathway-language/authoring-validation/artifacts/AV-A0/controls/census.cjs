const lib = require('/home/claude/workspace/features/feat-ppl-authoring-validation-workstream/prism-graphql/libs/pathway-language/dist/index.js');
const fs = require('fs');
const files = fs.readFileSync('/tmp/claude-1000/s/148073580604/scratchpad/a0/ppl-files.txt','utf8').trim().split('\n');
const out = [];
function holes(v){let n=0;(function w(x){if(x&&typeof x==='object'){if(!Array.isArray(x)&&'hole' in x)n++;for(const k in x)w(x[k]);}})(v);return n;}
for (const f of files) {
  let src; try { src = JSON.parse(fs.readFileSync('/home/claude/workspace/features/feat-ppl-authoring-validation-workstream/prism-graphql/'+f,'utf8')); } catch(e) { out.push({f, error:'not JSON: '+e.message}); continue; }
  const n = lib.experimentalCompile(src), p = lib.experimentalCompilePreview(src);
  const kinds = [...new Set([src.applicability&&src.applicability.kind, ...(src.nodes||[]).map(x=>x.kind), ...(src.references||[]).map(x=>x.kind)].filter(Boolean))];
  out.push({f, pkg: src.package&&src.package.id, state: src.package&&src.package.state, nonclinical: src.package&&src.package.nonclinical, kinds, nodes:(src.nodes||[]).length, refs:(src.references||[]).length, holes: holes(src),
    normal: n.outcome+(n.diagnostics.length?' ['+[...new Set(n.diagnostics.map(d=>d.code))].join(',')+' ×'+n.diagnostics.length+']':''),
    preview: p.outcome+(p.diagnostics.length?' ['+[...new Set(p.diagnostics.map(d=>d.code))].join(',')+' ×'+p.diagnostics.length+']':'')+(p.package?' markers='+p.package.markers.length+' publication='+p.package.publication:''),
    status: (src.ppl&&src.ppl.sourceStatus||'').slice(0,140)});
}
fs.writeFileSync('/tmp/claude-1000/s/148073580604/scratchpad/a0/census.json', JSON.stringify(out,null,1));
for (const o of out) console.log([o.f.replace('docs/superpowers/records/pathway-language/','…/'),o.pkg,o.kinds.join('+'),'holes='+o.holes,o.normal,o.preview].join(' | '));
