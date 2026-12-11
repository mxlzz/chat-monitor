// Read-only differential audit. Run with Node from any directory.
// Exit 1 while known regressions remain. Not part of existing green CI.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..'),old='experiments/edge-e13-local-release-0182',cur='experiments/edge-e13-consolidation-100';
const read=(d,n)=>fs.readFileSync(path.join(root,d,n),'utf8');
const load=d=>{const context=vm.createContext({});vm.runInContext(read(d,'profiles.js'),context);return context.CMF4;};
const base=load(old),next=load(cur);
const rows=[
 ['registered idle',{registered:true}],
 ['explicit manual observation active',{registered:true,report:{storedActive:true,observedGeneration:true,delivery:'MANUAL'}}],
 ['manual observation finished',{registered:true,report:{storedActive:false,match:true,correlated:true,state:'READY',delivery:'MANUAL'}}],
 ['single send active',{registered:true,pending:1,report:{storedActive:true,observedGeneration:true,delivery:'GENERATION_OBSERVED'}}],
 ['completed after limit',{registered:true,session:{reason:'LIMIT'},report:{storedActive:false,match:true,correlated:true,state:'COMPLETED',delivery:'MARKER_RECEIVED'}}],
 ['resolved escalated WAITING',{registered:true,session:{reason:'WAITING_ESCALATED'},report:{storedActive:false,match:true,correlated:true,state:'READY',delivery:'MARKER_RECEIVED'}}]
];
const findings=[];function check(name,condition){findings.push({name,pass:!!condition});}
async function run(){
 const matrix=rows.map(([name,row])=>({name,baseline:base.presentation(row),candidate:next.presentation(row),actions:next.rowActions(row)}));console.log(JSON.stringify(matrix,null,2));
 check('manual observation independent of continuation action',matrix[1].actions.action!=='resume');
 check('terminal response after previous limit',matrix[4].candidate.key==='finished');
 check('resolved WAITING offers resume',matrix[5].actions.action==='resume');
 const fixture={message:'Synthetic custom [[CM:READY:{{CM_NONCE}}]]',auto:{delayMs:10000,limit:17}};
 const defaults=async(d,CMF4)=>{const source=read(d,'worker.js').split('\n').find(x=>x.startsWith('async function readDefaults()'));assert.ok(source);return new Function('get','defaultsKey','CMF4',source+';return readDefaults();')(async()=>fixture,'synthetic',CMF4);};
 const before=await defaults(old,base),after=await defaults(cur,next);
 assert.equal(before.auto.limit,17);assert.equal(next.planSession({text:fixture.message,auto:fixture.auto,allowCustomLegacy:true}).version,1);
 check('valid stored legacy defaults retained rather than silently replaced',after.message===fixture.message&&after.auto.limit===17);
 check('mini monitor control present in source',read(cur,'monitor.html').includes('id="floatOpen"')&&read(cur,'monitor.js').includes("$('floatOpen').onclick=openFloating"));
 console.table(findings);if(findings.some(x=>!x.pass))process.exitCode=1;
}
run().catch(e=>{console.error(e);process.exitCode=1;});
