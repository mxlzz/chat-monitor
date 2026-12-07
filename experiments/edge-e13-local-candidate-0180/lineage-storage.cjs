// Isolated C2 storage adapter. Not loaded by the extension yet.
// Caller must serialize mutations and verify the real binding independently.
const K={prefs:'cmF4Preferences',projects:'cmF8Projects',lineage:'cmC2Lineage',journal:'cmC2Handoff',bindings:'cmF4Targets'};
const equal=(a,b)=>JSON.stringify(a??null)===JSON.stringify(b??null);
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
 return {snapshot,stage,finish};
}
module.exports={adapter,K};
