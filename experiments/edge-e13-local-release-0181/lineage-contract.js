(()=>{
// Pure local identity and transaction contract; no authority to send.
// Local line metadata is not authority to send and never leaves the browser.
const clone=x=>JSON.parse(JSON.stringify(x));
const id=x=>typeof x==='string'&&/^[A-Za-z0-9_-]+$/.test(x);
function assert(v,m){if(!v)throw Error(m);}
function validate(lines,prefs){
 assert(lines?.version===1&&Array.isArray(lines.lines),'invalid lineage');
 const used=new Set(),ids=new Set(),current=new Map();
 for(const l of lines.lines){
  assert(id(l.id)&&!ids.has(l.id)&&Array.isArray(l.chats)&&l.chats.length&&l.current===l.chats.at(-1),'invalid line');ids.add(l.id);
  for(const c of l.chats){assert(id(c)&&!used.has(c),'duplicate history identity');used.add(c);}
  current.set(l.current,l);
 }
 for(const [alias,v] of Object.entries(prefs))assert(current.has(v.chat)&&current.get(v.chat).alias===alias,'active chat missing or alias mismatch');
 return lines;
}
function migrate(prefs,projectState,existing){
 if(existing)return clone(validate(existing,prefs));
 const links=projectState?.links??[],byChat=new Map(),children=new Map(),used=new Set();
 for(const l of links){assert(id(l.chat)&&!byChat.has(l.chat),'ambiguous legacy link');byChat.set(l.chat,l);if(l.previous){assert(id(l.previous),'invalid previous');children.set(l.previous,(children.get(l.previous)||0)+1);}}
 for(const [c,count] of children)assert(count===1,'forked legacy lineage: explicit review');
 const result={version:1,lines:[]};
 for(const [alias,v] of Object.entries(prefs)){
  assert(id(v.chat),'invalid chat');const chain=[v.chat],seen=new Set(chain);let current=v.chat;
  while(byChat.get(current)?.previous){current=byChat.get(current).previous;assert(!seen.has(current),'cycle');seen.add(current);chain.unshift(current);}
  for(const c of chain){assert(!used.has(c),'overlapping legacy lineage');used.add(c);}
  // Deterministic migration; never infer historic ungrouped associations not stored in old data.
  result.lines.push({id:'LINE_'+chain[0],alias,current:v.chat,chats:chain});
 }
 return validate(result,prefs);
}
function prepare({prefs,lineage,bindings,oldAlias,newAlias,oldChat,newChat,transaction,confirmed,stopped,pending,projectCompatible,settings}){
 assert(confirmed===true&&stopped===true&&pending===false&&projectCompatible===true,'handoff not confirmed');
 assert(id(transaction)&&oldAlias!==newAlias&&oldChat!==newChat,'invalid handoff');
 validate(lineage,prefs);
 const old=prefs[oldAlias],next=prefs[newAlias];
 assert(old?.chat===oldChat&&next?.chat===newChat&&bindings[newAlias]?.chat===newChat,'destination changed');
 const origin=lineage.lines.find(l=>l.current===oldChat),successor=lineage.lines.find(l=>l.current===newChat);
 assert(origin&&successor&&successor.chats.length===1,'successor has its own history; do not merge implicitly');
 const local=clone(prefs),lines=clone(lineage);
 const merged=lines.lines.find(l=>l.id===origin.id);merged.chats.push(newChat);merged.current=newChat;
 lines.lines=lines.lines.filter(l=>l.id!==successor.id);
 // Only whitelisted inherited settings, receipt policy supplied by existing budget contract.
 const inherit={message:old.message,auto:clone(old.auto),cfg:clone(old.cfg??{}),expected:old.expected};
 local[oldAlias]={...next,...inherit,...(settings?.handoffBalance?{handoffBalance:clone(settings.handoffBalance)}:{})};delete local[newAlias];
 validate(lines,local);
 const nextBindings=clone(bindings);delete nextBindings[oldAlias];delete nextBindings[newAlias];nextBindings[oldAlias]=clone(bindings[newAlias]);
 const journal={id:transaction,phase:'LOCAL_COMMITTED',lineId:origin.id,oldAlias,newAlias,oldChat,newChat,binding:clone(bindings[newAlias])};
 return {local:{prefs:local,lineage:lines,journal},session:{bindings:nextBindings}};
}
function recover(local,bindings,{verified=false}={}){
 const j=local.journal;if(!j)return {status:'clean'};
 if(local.prefs[j.oldAlias]?.chat!==j.newChat||local.lineage.lines.find(x=>x.id===j.lineId)?.current!==j.newChat)return {status:'review'};
 const b=bindings[j.oldAlias];
 if(b?.chat===j.newChat&&b.tabId===j.binding.tabId&&b.documentId===j.binding.documentId&&!Object.hasOwn(bindings,j.newAlias))return {status:'complete',clearJournal:true};
 // No inference of authority after worker restart. Reconnect explicitly, then resolve.
 if(!verified)return {status:'reconnect',chat:j.newChat,maySend:false};
 const current=bindings[j.newAlias]??b;
 if(current?.chat!==j.newChat||current.tabId!==j.binding.tabId||current.documentId!==j.binding.documentId)return {status:'review',maySend:false};
 const next=clone(bindings);delete next[j.oldAlias];delete next[j.newAlias];next[j.oldAlias]=clone(current);
 return {status:'repair',bindings:next,maySend:false};
}
function draftDisposition(draft,storedRevision){if(!draft)return 'none';return draft.baseRevision===storedRevision?'use':'review';}
// Active registration and historical membership are separate. A removed or
// re-registered historical conversation never erases or silently advances a line.
function syncRegistry(prefs,projectState,existing){
 const result=existing?clone(validate(existing,{})):{version:1,lines:[]};
 const pending=Object.entries(prefs).filter(([a,v])=>!result.lines.some(l=>l.chats.includes(v.chat)));
 const plans=pending.map(([alias,v])=>{
  assert(id(v.chat),'invalid chat');
  try{return {alias,v,line:migrate({[alias]:v},projectState).lines[0]};}
  catch{return {alias,v,line:{id:'LINE_'+v.chat,alias,current:v.chat,chats:[v.chat],review:true}};}
 }).sort((a,b)=>b.line.chats.length-a.line.chats.length);
 for(const {alias,v,line} of plans){
  if(result.lines.some(l=>l.chats.includes(v.chat)))continue;
  const overlap=result.lines.some(l=>l.id===line.id||line.chats.some(c=>l.chats.includes(c)));
  result.lines.push(overlap?{id:'LINE_'+v.chat,alias,current:v.chat,chats:[v.chat],review:true}:line);
 }
 for(const [alias,v] of Object.entries(prefs)){const l=result.lines.find(x=>x.current===v.chat);if(l)l.alias=alias;}
 return validate(result,{});
}
function replaceRegistry(registry,prefs,oldChat,newChat,finalAlias){
 const result=clone(validate(registry,{})),origin=result.lines.find(l=>l.current===oldChat),next=result.lines.find(l=>l.current===newChat);
 assert(origin&&next&&origin!==next&&next.chats.length===1,'EL SUCESOR TIENE HISTORIA PROPIA O EL ORIGEN ES HISTÓRICO; REVISÁ EL RELEVO');
 assert(prefs[finalAlias]?.chat===newChat,'invalid final alias');
 origin.chats.push(newChat);origin.current=newChat;origin.alias=finalAlias;
 result.lines=result.lines.filter(l=>l.id!==next.id);
 return validate(result,{});
}
function rebindRegistry(registry,prefs,oldChat,newChat,finalAlias){
 const result=clone(validate(registry,{})),origin=result.lines.find(x=>x.current===oldChat);
 assert(origin&&!result.lines.some(x=>x.chats.includes(newChat))&&id(newChat),'EL CHAT YA TIENE IDENTIDAD O HISTORIA PROPIA');
 assert(prefs[finalAlias]?.chat===newChat,'invalid final alias');
 origin.chats.push(newChat);origin.current=newChat;origin.alias=finalAlias;
 return validate(result,{});
}
// Synthetic decision contract only. A manual-turn proof is not a delivery
// receipt, and no producer for this proof on the real host is established.
function manualAdoption({resume,proof,chat,lineId,documentId,now,policy}){
 const hold=reason=>({status:'hold',reason,maySend:false});
 if(!resume?.wasEnabled)return hold('PAUSED');
 if(!Number.isSafeInteger(resume.remaining)||resume.remaining<=0)return hold('LIMIT');
 if(!Number.isSafeInteger(resume.limit)||!Number.isSafeInteger(resume.attempt)||resume.attempt<0||resume.limit-resume.attempt!==resume.remaining)return hold('BUDGET');
 if(!proof||proof.chat!==chat||proof.lineId!==lineId||proof.documentId!==documentId||proof.source!=='manual-verified')return hold('UNBOUND_TURN');
 if(proof.generating===true)return hold('GENERATING');
 if(proof.final!==true||proof.latest!==true||proof.assistant!==true||proof.unambiguous!==true||proof.humanChanged!==false||proof.blocked!==false||proof.draftEmpty!==true||proof.explicitState!==true||typeof proof.turn!=='string'||!proof.turn||!Number.isFinite(proof.finishedAt)||!Number.isFinite(now)||proof.finishedAt>now)return hold('UNVERIFIED_COMPLETION');
 if(!['READY','WAITING'].includes(proof.state))return hold('TERMINAL_OR_INTERVENTION');
 const decision=policy(resume,proof.state);
 if(!decision.allow)return hold(decision.reason||'INTERVENTION');
 if(!Number.isSafeInteger(decision.delayMs)||decision.delayMs<0)return hold('INVALID_DELAY');
 return {status:'candidate',source:'manual-verified',turn:proof.turn,state:proof.state,remaining:resume.remaining,nextAttempt:resume.attempt+1,waitStreak:decision.streak,notBefore:Math.max(now,proof.finishedAt+decision.delayMs),maySend:false};
}
function membership(registry,chat){const l=registry?.lines?.find(x=>x.chats.includes(chat));return l?{lineId:l.id,lineCurrent:l.current===chat,lineReview:l.review===true}:{};}
function mergeBackup(registry,incoming,prefs,added,projects){
 const result=clone(validate(registry,{})),skipped=[];
 if(incoming!==undefined){
  validate(incoming,{});
  for(const alias of added){
   const chat=prefs[alias]?.chat,l=incoming.lines.find(x=>x.current===chat);
   if(!l)continue;
   if(result.lines.some(x=>x.id===l.id||l.chats.some(c=>x.chats.includes(c)))){skipped.push(alias);continue;}
   result.lines.push({...clone(l),alias});
  }
 }
 return {registry:syncRegistry(prefs,projects,result),skipped};
}
const api={migrate,prepare,recover,draftDisposition,syncRegistry,replaceRegistry,rebindRegistry,manualAdoption,membership,mergeBackup};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else globalThis.CMLineage=api;

})();
