const fs=require('fs');// Build libs/pathway-language first, or point PPL_DIST at a built dist folder.
const R=(process.env.PPL_DIST||require('path').resolve(__dirname,'../../../../../../libs/pathway-language/dist'))+'/';const ppl=require(R+'index.js');const {scenarioInput}=require(R+'try/try-ppl.js');
const E=JSON.parse(fs.readFileSync(__dirname+'/expected.json'));
const scen=p=>{let k=0;const recs=[];const r=(c,a,s='s1')=>recs.push({key:{source:s,localId:c+'-'+ ++k},revision:'1',recordType:'demo-model/DemoAssessment@0.1',subject:'P1',episode:'E1',encounter:'N1',concept:{system:'gap-cs',code:c},assertion:a?'Affirmed':'Denied',assertionKind:'ClinicianDocumented',author:{actor:'u1',permissions:[]},provenance:{acquisition:'a0',sourceRecordRef:c}});
 r('pregnant',1);r('infection',p.infection!==false);const gas=p.ga===null?[]:[].concat(p.ga);
 gas.forEach((g,i)=>{const s='s'+(i+1);r('t1',g<14,s);r('t2',g>=14&&g<28,s);r('t3early',g>=28&&g<38,s);r('term',g>=38,s);});
 if(p.g6pd==='conflict'){r('g6pd',1);r('g6pd',0,'s2');}else if(p.g6pd)r('g6pd',p.g6pd==='yes');
 r('noalt',p.noalt);if(p.fosfo!==null)r('fosfo',p.fosfo);
 return {snapshot:'snap-1',context:{subject:'P1',episode:{known:'E1'},encounter:{known:'N1'}},records:recs,retractions:[],coverage:[{id:'c',appliesTo:{snapshot:'snap-1'},recordType:'demo-model/DemoAssessment@0.1',subject:'P1',sources:['s1','s2'],status:'Complete',attestedBy:'x'}],failures:[],rejectedItems:[]};};
const OF={cephalexin:['ceph'],amoxclav:['amox'],fosfomycin:['fosfo'],nitro:['nitro-t1','nitro-t2','nitro-t2-alt','nitro-t3'],tmpsmx:['tmp-t1','tmp-t2','tmp-t3']};const AV={nitro:['avoid-nitro-term','avoid-nitro-g6pd'],tmpsmx:['avoid-tmp-term']};
const show=v=>v===undefined?'ABSENT':v.marker?'Marker':v.value==='Unknown'?`Unknown(${v.causes})`:v.value;
function run(src){ // src: object or text
 const obj=typeof src==='string'?JSON.parse(src):src;const c=ppl.experimentalCompile(obj);let mode='normal',pkg=c.package;
 if(c.outcome!=='Compiled'){const hard=c.diagnostics.filter(d=>d.code!=='UNRESOLVED_AUTHORING_HOLE');if(hard.length)return {rejected:hard.map(d=>d.code+' '+d.location+' '+d.message)};const pv=ppl.experimentalCompilePreview(obj);if(!pv.package)return{rejected:(pv.diagnostics||[]).map(d=>d.code+' '+d.location+' '+d.message)};mode='preview';pkg=pv.package;}
 const out={mode,patients:{}};
 for(const p of E.patients){let r;try{r=(mode==='normal'?ppl.experimentalExecuteFromRawRecords:ppl.experimentalExecutePreviewFromRawRecords)(pkg,scenarioInput(scen(p)).input);}catch(e){out.patients[p.id]={error:String(e)};continue;}
  const o={};for(const [k,v] of Object.entries(r.outputs))if(k.startsWith('f.'))o[k.slice(2)]=show(v.status??v.decision??v);
  const d={};for(const [drug,ids] of Object.entries(OF)){const av=(AV[drug]||[]).some(i=>o[i]==='True');const vs=ids.map(i=>o[i]??'ABSENT');d[drug]=(vs.includes('True')?(av?'OFFER+AVOID':'OFFER'):av?'NO':vs.some(v=>v==='Marker'||v.startsWith('Unknown'))?'UNDECIDED':vs.every(v=>v==='ABSENT')?'ABSENT':'NO');}
  out.patients[p.id]={drugs:d,findings:o};}
 return out;}
module.exports={run,E,ppl,scen};
if(require.main===module){const r=run(fs.readFileSync(process.argv[2]||__dirname+'/uti.ppl.json','utf8'));if(r.rejected)console.log(r);else{console.log(r.mode);let ok=0,n=0;for(const p of E.patients){const g=r.patients[p.id];const x=Object.entries(p.exp).map(([d,w])=>{n++;const y=g.drugs[d];if(y===w)ok++;return `${d}:${y}${y===w?'':' (exp '+w+')'}`});console.log(p.id,x.join('  '));}console.log(ok+'/'+n);console.log(r.patients.P01.findings,r.patients.P11.findings,r.patients.P12.findings);}}
