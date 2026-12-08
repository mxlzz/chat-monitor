(()=>{
// C2 storage transactions shared by runtime and fixtures.
// Caller must serialize mutations and verify the real binding independently.
const K={prefs:'cmF4Preferences',projects:'cmF8Projects',lineage:'cmC2Lineage',journal:'cmC2Handoff',bindings:'cmF4Targets'};
// Chrome storage can return object keys in a different order.
const canonical=v=>Array.isArray(v)?v.map(canonical):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().filter(k=>v[k]!==undefined).map(k=>[k,canonical(v[k])])):v;
const equal=(a,b)=>JSON.stringify(canonical(a??null))===JSON.stringify(canonical(b??null));
const bound=(a,b)=>!!a&&!!b&&a.chat===b.chat&&a.tabId===b.tabId&&a.documentId===b.documentId&&a.url===b.url;
function adapter(C,local,session){
 async function snapshot(){
  const l=await local.get([K.prefs,K.projects,K.lineage,K.journal]),s=await session.get(K.bindings);
  return {prefs:l[K.prefs]||{},projects:l[K.projects]||{version:1,projects:[],links:[]},lineage:l[K.lineage],journal:l[K.journal],bindings:s[K.bindings]||{}};
 }
 async function stage(input,projectNext,verify){
  const s=await snapshot();
  if(s.journal)throw Error('pending handoff');
  if(!projectNext||projectNext.version!==1||!Array.isArray(projectNext.links)||!Array.isArray(projectNext.projects))throw Error('invalid project projection');
  const lineage=C.migrate(s.prefs,s.projects,s.lineage);
  const plan=C.prepare({...input,prefs:s.prefs,lineage,bindings:s.bindings});
  const j={...plan.local.journal,oldBinding:s.bindings[input.oldAlias]??null};
  if(!await verify(j.binding))throw Error('binding not verified');
  if(!equal(s,await snapshot()))throw Error('snapshot changed');
  // Durable prefs, project metadata, lineage and intent are one local write.
  // Never change the session binding before this succeeds.
  await local.set({[K.prefs]:plan.local.prefs,[K.projects]:projectNext,[K.lineage]:plan.local.lineage,[K.journal]:j});
  return finish(verify);
 }
 async function finish(verify){
  const s=await snapshot(),j=s.journal;
  if(!j)return {status:'clean',maySend:false};
  const b=s.bindings[j.oldAlias],n=s.bindings[j.newAlias];
  // Refuse to overwrite a new or unrelated registration.
  if(b&&!bound(b,j.binding)&&!bound(b,j.oldBinding)||n&&!bound(n,j.binding))return {status:'review',maySend:false};
  const plan=C.recover(s,s.bindings);
  if(plan.status==='review')return {status:'review',maySend:false};
  if(plan.status==='complete'){
   if(!bound(b,j.binding))return {status:'review',maySend:false};
   await local.remove(K.journal);return {status:'complete',maySend:false};
  }
  if(!verify||!await verify(j.binding))return {status:'reconnect',maySend:false};
  if(!equal(s,await snapshot()))return {status:'review',maySend:false};
  const repair=C.recover(s,s.bindings,{verified:true});
  if(repair.status!=='repair')return {status:'review',maySend:false};
  await session.set({[K.bindings]:repair.bindings});
  // Re-read the durable intent and the exact session result before clearing.
  const after=await snapshot();
  if(!equal(after.journal,j)||!bound(after.bindings[j.oldAlias],j.binding)||Object.hasOwn(after.bindings,j.newAlias))return {status:'review',maySend:false};
  await local.remove(K.journal);
  return {status:'complete',maySend:false};
 }
 // Preserve both alias choices and the exact existing worker projection.
 async function stageReplacement({before,prefs,projects,bindings,journal},verify){
  const s=await snapshot();if(s.journal)throw Error('pending handoff');
  if(!equal(s.prefs,before.prefs)||!equal(s.projects,before.projects)||!equal(s.bindings,before.bindings))throw Error('snapshot changed');
  const j={...journal,kind:'replacement-v1',oldBinding:s.bindings[journal.oldAlias]??null};
  if(j.oldAlias===j.newAlias||![j.oldAlias,j.newAlias].includes(j.finalAlias)||s.prefs[j.oldAlias]?.chat!==j.oldChat||s.prefs[j.newAlias]?.chat!==j.newChat||!bound(s.bindings[j.newAlias],j.binding)||prefs[j.finalAlias]?.chat!==j.newChat||!bound(bindings[j.finalAlias],j.binding))throw Error('invalid replacement projection');
  const removed=j.finalAlias===j.oldAlias?j.newAlias:j.oldAlias;
  if(Object.hasOwn(prefs,removed)||Object.hasOwn(bindings,removed))throw Error('invalid removed alias');
  if(!await verify(j.binding)||!equal(s,await snapshot()))throw Error('binding or snapshot changed');
  const lineage=C?C.replaceRegistry(C.syncRegistry(s.prefs,s.projects,s.lineage),prefs,j.oldChat,j.newChat,j.finalAlias):null;
  if(lineage)j.lineId=C.membership(lineage,j.newChat).lineId;
  await local.set({[K.prefs]:prefs,[K.projects]:projects,[K.journal]:j,...(lineage?{[K.lineage]:lineage}:{})});
  return finishReplacement(verify);
 }
 // Direct update shares the existing local-first journal and recovery path.
 async function stageDirect({before,prefs,projects,journal},verify){
  const s=await snapshot();if(s.journal)throw Error('pending handoff');
  const j={...journal,kind:'replacement-v1',direct:true,oldBinding:s.bindings[journal.oldAlias]??null};
  if(!equal(s.prefs,before.prefs)||!equal(s.projects,before.projects)||!equal(s.bindings,before.bindings)||s.prefs[j.oldAlias]?.chat!==j.oldChat||j.newAlias!==j.finalAlias||j.binding?.chat!==j.newChat||prefs[j.finalAlias]?.chat!==j.newChat||j.oldAlias!==j.finalAlias&&(Object.hasOwn(s.prefs,j.finalAlias)||Object.hasOwn(s.bindings,j.finalAlias)||Object.hasOwn(prefs,j.oldAlias))||Object.values(s.prefs).some(v=>v.chat===j.newChat)||Object.values(s.bindings).some(v=>v.chat===j.newChat))throw Error('invalid direct replacement');
  const lineage=C.rebindRegistry(C.syncRegistry(s.prefs,s.projects,s.lineage),prefs,j.oldChat,j.newChat,j.finalAlias);
  j.lineId=C.membership(lineage,j.newChat).lineId;
  if(!await verify(j.binding)||!equal(s,await snapshot()))throw Error('binding or snapshot changed');
  await local.set({[K.prefs]:prefs,[K.projects]:projects,[K.lineage]:lineage,[K.journal]:j,...(j.cancelToken?{['cmF6PilotCancel-'+j.cancelToken]:true}:{})});
  return finishReplacement(verify);
 }
 async function finishReplacement(verify,explicitBinding){
  const s=await snapshot(),j=s.journal;
  if(!j)return {status:'clean',maySend:false};
  if(j.kind!=='replacement-v1')return {status:'review',maySend:false};
  const removed=j.direct&&j.oldAlias===j.finalAlias?null:j.finalAlias===j.oldAlias?j.newAlias:j.oldAlias;
  if(s.prefs[j.finalAlias]?.chat!==j.newChat||(removed!==null&&Object.hasOwn(s.prefs,removed))||j.lineId&&(!C||C.membership(s.lineage,j.newChat).lineId!==j.lineId))return {status:'review',maySend:false};
  const b=s.bindings[j.oldAlias],n=s.bindings[j.newAlias],candidate=explicitBinding??j.repairBinding??j.binding;
  const allowed=(x,alias)=>!x||bound(x,j.binding)||bound(x,j.repairBinding)||bound(x,j.repairFrom?.[alias])||alias===j.oldAlias&&bound(x,j.oldBinding);
  if(candidate.chat!==j.newChat||!allowed(b,j.oldAlias)||!allowed(n,j.newAlias))return {status:'review',maySend:false};
  if(!verify||!await verify(candidate))return {status:'reconnect',maySend:false};
  if(!equal(s,await snapshot()))return {status:'review',maySend:false};
  if(bound(s.bindings[j.finalAlias],candidate)&&(removed===null||!Object.hasOwn(s.bindings,removed))){await local.remove(K.journal);return {status:'complete',maySend:false};}
  const next={...s.bindings};delete next[j.oldAlias];delete next[j.newAlias];
  if(Object.values(next).some(x=>x.chat===j.newChat))return {status:'review',maySend:false};
  Object.defineProperty(next,j.finalAlias,{value:candidate,enumerable:true,writable:true,configurable:true});
  // A newly verified document is recorded durably BEFORE changing the session.
  // Keep only the exact preceding bindings of the two affected aliases.
  const intent={...j,repairBinding:candidate,repairFrom:{[j.oldAlias]:b??null,[j.newAlias]:n??null}};
  await local.set({[K.journal]:intent});
  await session.set({[K.bindings]:next});
  const after=await snapshot();
  if(!equal(after.journal,intent)||after.prefs[j.finalAlias]?.chat!==j.newChat||(removed!==null&&Object.hasOwn(after.prefs,removed))||!bound(after.bindings[j.finalAlias],candidate)||(removed!==null&&Object.hasOwn(after.bindings,removed)))return {status:'review',maySend:false};
  await local.remove(K.journal);return {status:'complete',maySend:false};
 }
 return {snapshot,stage,finish,stageReplacement,stageDirect,finishReplacement};
}
const api={adapter,K};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else globalThis.CMLineageStorage=api;

})();
