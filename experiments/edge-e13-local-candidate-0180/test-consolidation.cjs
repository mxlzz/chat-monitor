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
const msg=now.withProtocolV2('Continuá'),legacy=old.withProtocolV2('Continuá');
console.log(n+' consolidation assertions; new chars '+msg.length+' words '+msg.split(/\s+/).length+'; old initial chars '+old.sessionMessage(legacy,0).length);
