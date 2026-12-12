const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const load=(file)=>{const g={};new Function('globalThis','crypto',fs.readFileSync(file,'utf8'))(g,{getRandomValues:a=>a.fill(1)});return g.CMF4;};
const old=load(path.join(__dirname,'../edge-e13-local-candidate-0171/profiles.js')),now=load(path.join(__dirname,'profiles.js'));let n=0;const ok=(v,m)=>{assert.ok(v,m);n++;};
for(const base of ['  Continuá  ','Hacé una auditoría.\nNo modifiques el objetivo.','Approve synthetic action']){
 const legacy=old.withProtocolV2(base);
 for(const attempt of [0,1,9,10,11,20]){
  const prior=old.sessionMessage(legacy,attempt);
  ok(now.cleanMessage(prior)===base,'legacy exact migration');ok(now.protocolVersion(prior)===2,'legacy v2 recognition');
  const normalized=now.withProtocolV2(prior);ok(now.fullV2Template(normalized)&&now.sessionMessage(normalized,attempt)===normalized,'normalized single envelope');
 }
 ok(now.cleanMessage(old.withContinuationProtocol(base))===base,'old v1 migration');
 ok(now.sessionMessage(old.withContinuationProtocol(base),0)===old.withContinuationProtocol(base),'explicit legacy wire stays');
}
for(const v of [1,2])for(const state of ['READY','WAITING','INTERVENCION','COMPLETED','UNKNOWN','ERROR','BLOCKED','AUDIT_REQUIRED'])for(const waitStreak of [0,1,2]){
 const p={protocolVersion:v,delayMs:9876,waitStreak};
 ok(JSON.stringify(now.nextPolicy(p,state))===JSON.stringify(old.nextPolicy(p,state)),'unchanged state policy');
}
// Actual rollback parser, not current profile code with an old worker.
const rollback=load(path.join(__dirname,'../edge-e13-local-release-0182/profiles.js'));
const pref={A:{chat:'A',url:'https://chatgpt.com/c/A',message:'Synthetic',expected:'READY',cfg:{},auto:{delayMs:10,limit:9,periodic:{every:2,message:'A'},periodicRules:[{every:3,message:'B'}],instructionMode:'minimal'}}},empty=now.projects.empty(),backup=now.backup.exportConfig(pref,empty);
ok(backup.version===2,'advanced format distinguished');
let refused=false;try{rollback.backup.plan(backup,{},empty);}catch{refused=true;}ok(refused,'actual old importer refuses advanced format');
const transitional={...backup,version:1},lost=rollback.backup.plan(transitional,{},empty).prefs.A.auto;
ok(!lost.periodicRules&&!lost.instructionMode&&lost.periodic.every===2,'historical silent truncation reproduced');
ok(JSON.stringify(now.backup.plan(transitional,{},empty).prefs.A.auto)===JSON.stringify(pref.A.auto),'new importer recovers transitional format');
const ordinary={A:{...pref.A,auto:{delayMs:10,limit:9,periodic:{every:2,message:'A'}}}},v1=now.backup.exportConfig(ordinary,empty);
ok(v1.version===1&&JSON.stringify(rollback.backup.plan(v1,{},empty).prefs.A.auto)===JSON.stringify(ordinary.A.auto),'legacy compatible ordinary export');
const msg=now.withProtocolV2('Continuá'),legacy=old.withProtocolV2('Continuá');
console.log(n+' consolidation assertions; new chars '+msg.length+' words '+msg.split(/\s+/).length+'; old initial chars '+old.sessionMessage(legacy,0).length);

// Mandatory parity guard in existing CI suite (nonzero exit code on regression).
require('../../audits/fixtures/check-e13-100-parity.cjs');
