#!/bin/bash
# M4 §8 provider-assessment loop replay. EXPERIMENTAL, NONCLINICAL. Disposable state only.
# usage: loop.sh <built candidate root> <node bin dir> <state root>
C=$1; export PATH=$2:/usr/bin:/bin; ST=$3; P=$C/libs/pathway-language
A=../../docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts
UTI=$A/A1/uti-synthetic.ppl.json; G=try/gerd/synthetic.ppl.json
cd "$P" || exit 9
h() { (cd "$1" && find . -type f | sort | xargs sha256sum | sha256sum | cut -c1-12); }
setj() { node -e "const f=process.argv[1],fs=require('fs'),j=JSON.parse(fs.readFileSync(f,'utf8'));const p=JSON.parse(process.argv[2]);for(const k in p){if(p[k]===null)delete j[k];else j[k]=p[k]}fs.writeFileSync(f,JSON.stringify(j,null,2))" "$1" "$2"; }
setb() { node -e "const f=process.argv[1],fs=require('fs'),j=JSON.parse(fs.readFileSync(f,'utf8'));Object.assign(j.binding.needKey,JSON.parse(process.argv[2]));fs.writeFileSync(f,JSON.stringify(j,null,2))" "$1" "$2"; }
req() { npm run -s try:ppl -- request --program "$1" --scenario "$2" --query q.demo --request-id req-1 --state "$3" > "$3.req" 2>&1; echo "  request exit=$? | $(grep -E '^\s+f\.demo' "$3.req" | head -1 | sed 's/^ *//') | $(grep -E '^Need' "$3.req" | head -1)"; }
resp() { # prog state chart label
  local b; b=$(h "$2"); npm run -s try:ppl -- respond --program "$1" --state "$2" --response "$2/response.json" --actor try/assess/actor.json --next-snapshot snap-2 --chart-statements "try/assess/$3" > "$2.$4.out" 2>&1; local e=$?
  echo "  $4: exit=$e | $(grep -m1 -E '^(Outcome|Result)|accepted|rejected|malformed|duplicate' "$2.$4.out" | sed 's/^ *//' | cut -c1-110) | f.demo: $(grep -m1 -E '→ f\.demo' "$2.$4.out" | sed 's/^ *//' | cut -c1-90) | $(grep -m1 '^Need' "$2.$4.out" | cut -c1-70) | state $b -> $(h "$2") | files: $(cd "$2" && ls snapshots | tr '\n' ' ')"
}
rec() { node -e "const j=JSON.parse(require('fs').readFileSync(process.argv[1],'utf8'));const r=(j.records||j.content?.records||[]).filter(r=>r.key.source==='s-assess');console.log('  new record:',JSON.stringify(r).slice(0,700))" "$1/snapshots/snap-2.json"; }

for prog in G UTI; do for ans in affirmed denied; do
  S=$ST/$prog-$ans; PR=$G; [ $prog = UTI ] && PR=$UTI
  echo "=== L1-L4,L7,L12 $prog $ans"; req "$PR" try/assess/start.json "$S"
  s1=$(sha256sum "$S/snapshots/snap-1.json" | cut -c1-12)
  setj "$S/response.json" "{\"answer\":\"$ans\"}"; resp "$PR" "$S" chart-snap-2.json respond
  rec "$S"; echo "  snap-1 before $s1 after $(sha256sum "$S/snapshots/snap-1.json" | cut -c1-12)"
  resp "$PR" "$S" chart-snap-2.json retry
done; done
S=$ST/nochart; echo "=== L5 no chart coverage"; req $G try/assess/start.json $S; setj $S/response.json '{"answer":"affirmed"}'; resp $G $S no-chart-snap-2.json respond
S=$ST/w5; echo "=== L6 W5 chart Affirmed + denied"; req $G $A/C1/w5-snap-1.json $S; setj $S/response.json '{"answer":"denied"}'; resp $G $S chart-snap-2.json respond
echo "=== L8 binding: other subject / other query"
S=$ST/b1; req $G try/assess/start.json $S >/dev/null; setj $S/response.json '{"answer":"affirmed"}'; setb $S/response.json '{"subject":"P2"}'; resp $G $S chart-snap-2.json subject-P2
S=$ST/b2; req $G try/assess/start.json $S >/dev/null; setj $S/response.json '{"answer":"affirmed"}'; setb $S/response.json '{"query":{"package":"trial.gerd.synthetic-assessment","id":"q.other"}}'; resp $G $S chart-snap-2.json query-q.other
echo "=== L9 stale contract (respond under C2 sources edit)"
S=$ST/sc; req $G try/assess/start.json $S >/dev/null; setj $S/response.json '{"answer":"affirmed"}'; resp $A/C2/gerd-sources-edit.ppl.json $S chart-snap-2.json edited-contract
echo "=== L10 stale descriptor (prompt edited only)"
S=$ST/sd; req $G try/assess/start.json $S >/dev/null; node -e "const fs=require('fs');const j=JSON.parse(fs.readFileSync('$G','utf8'));j.nodes.find(n=>n.id==='q.demo').assessment.prompt+=' (edited)';fs.writeFileSync('$ST/edited-prompt.ppl.json',JSON.stringify(j,null,2))"
setj $S/response.json '{"answer":"affirmed"}'; resp $ST/edited-prompt.ppl.json $S chart-snap-2.json edited-prompt
echo "=== L11 malformed / not in descriptor"
S=$ST/m1; req $G try/assess/start.json $S >/dev/null; setj $S/response.json '{"answer":"affirmed","note":"x"}'; resp $G $S chart-snap-2.json extra-member
S=$ST/m2; req $G try/assess/start.json $S >/dev/null; setj $S/response.json '{"answer":"maybe"}'; resp $G $S chart-snap-2.json maybe
echo "=== L13 failed write (state made read-only)"
S=$ST/ro; req $G try/assess/start.json $S >/dev/null; setj $S/response.json '{"answer":"affirmed"}'; chmod -R a-w $S; resp $G $S chart-snap-2.json read-only; tail -3 $S.read-only.out | cut -c1-200; chmod -R u+w $S
echo "=== D5 holed source program cannot request"; S=$ST/hole; npm run -s try:ppl -- request --program try/gerd/source-preview.ppl.json --scenario try/assess/start.json --query q.demo --request-id req-1 --state $S > $S.req 2>&1; echo "  exit=$? | $(grep -m1 -E 'UNRESOLVED|hole|refus' $S.req | cut -c1-140) | state exists: $([ -e $S ] && echo yes || echo no)"
echo "=== L13b failed registry write after the snapshot was created (state root read-only, snapshots/ writable)"
S=$ST/ro2; req $G try/assess/start.json $S >/dev/null; setj $S/response.json '{"answer":"affirmed"}'; chmod a-w $S; resp $G $S chart-snap-2.json registry-ro; head -1 $S.registry-ro.out; chmod u+w $S
