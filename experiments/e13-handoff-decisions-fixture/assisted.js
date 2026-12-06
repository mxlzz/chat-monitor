"use strict";
// Offline assisted prototype only; no host, network, or actual dispatch.
function assistedRoute(raw){
 if(typeof raw!=="string")return null;
 const m=raw.match(/^https:\/\/chatgpt\.com\/g\/([A-Za-z0-9_-]+)\/c\/([A-Za-z0-9_-]+)\/?(?:[?#][^\s]*)?$/);
 return m?{project:m[1],chat:m[2],url:raw}:null;
}
function initialCard(input){
 const route=assistedRoute(input.url);
 if(!route||typeof input.id!=="string"||!input.id||typeof input.alias!=="string"||!input.alias||!Number.isSafeInteger(input.remaining)||input.remaining<0||typeof input.checkpoint!=="string"||!input.checkpoint.trim()||typeof input.turn!=="string"||!input.turn)throw Error("Invalid fixture");
 return {schema:1,id:input.id,alias:input.alias,...route,remaining:input.remaining,checkpoint:input.checkpoint,turn:input.turn,history:[],requests:[],receipts:[],op:null,paused:false,repo:null,revision:0};
}
function assistedTransition(card,event){
 const e=event,s=JSON.parse(JSON.stringify(card));
 const bad=reason=>({ok:false,reason,card}),yes=()=>({ok:true,card:s});
 const unique=()=>typeof e.id==="string"&&e.id&&!s.receipts.some(r=>r.id===e.id);
 const exact=()=>e.id===s.op?.id;
 const idle=()=>!s.op&&!s.paused;
 const confirmed=()=>e.confirmed===true;
 const live=()=>e.chat===s.chat&&e.turn===s.turn;
 const archiveRequests=()=>{for(const q of s.requests)if(q.status==="pending"&&(q.chat!==s.chat||q.turn!==s.turn))q.status="historical";};
 const finish=(status)=>{s.receipts.push({id:s.op.id,kind:s.op.kind,status});s.op=null;};
 switch(e.type){
 case "repo": {
  // A pasted repository status is informational; no decisions or state transitions derive from it.
  const p=e.snapshot;
  if(!confirmed()||!p||typeof p.repo!=="string"||!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(p.repo)||typeof p.ref!=="string"||!p.ref||typeof p.revision!=="string"||!/^[a-f0-9]{40}$/i.test(p.revision)||typeof p.task!=="string"||typeof p.status!=="string")return bad("Invalid repository snapshot");
  s.repo={repo:p.repo,ref:p.ref,revision:p.revision,task:p.task,status:p.status,change:typeof p.change==="string"?p.change:"",source:"manual"};return yes();
 }
 case "observe-turn":
  if(!confirmed()||s.op||e.chat!==s.chat||typeof e.turn!=="string"||!e.turn||e.turn===s.turn)return bad("Turn not established");
  s.turn=e.turn;archiveRequests();return yes();
 case "request":
  if(!confirmed()||!idle()||!live()||typeof e.id!=="string"||!e.id||s.requests.some(q=>q.chat===s.chat&&q.turn===s.turn&&q.id===e.id)||typeof e.summary!=="string"||!e.summary.trim()||typeof e.reply!=="string"||!e.reply.trim())return bad("Request invalid or stale");
  s.requests.push({id:e.id,chat:s.chat,turn:s.turn,summary:e.summary,reply:e.reply,severity:e.severity==="normal"?"normal":e.severity==="critical"?"critical":"unknown",status:"pending"});return yes();
 case "prepare-handoff":
  if(!confirmed()||!idle()||!unique()||!live()||e.originStopped!==true||e.checkpoint!==s.checkpoint||e.checkpointVerified!==true||e.quota!==false||e.nativeGate!==false||e.deliveryUncertain!==false||typeof e.seed!=="string"||!e.seed.trim()||s.remaining<1)return bad("Reconcile origin and checkpoint");
  s.op={kind:"handoff",id:e.id,phase:"prepared",source:s.chat,turn:s.turn,seed:e.seed};return yes();
 case "mark-handoff-intent":
  if(!confirmed()||!exact()||s.op.kind!=="handoff"||s.op.phase!=="prepared"||s.paused||!live()||e.project!==s.project||e.checkpoint!==s.checkpoint||e.checkpointVerified!==true||e.quota!==false||e.nativeGate!==false||e.deliveryUncertain!==false||s.remaining<1)return bad("Review before manual seed");
  s.op.phase="manual-seed-uncertain";s.remaining--;return yes();
 case "attach-successor":{
  const dest=assistedRoute(e.url);
  if(!confirmed()||!exact()||s.op.kind!=="handoff"||s.op.phase!=="manual-seed-uncertain"||!dest||dest.project!==s.project||dest.chat===s.chat||s.history.some(r=>r.chat===dest.chat)||e.checkpoint!==s.checkpoint||e.checkpointVerified!==true||e.registered!==true||typeof e.newTurn!=="string"||!e.newTurn)return bad("Successor not established");
  // Existing successor, first message already submitted manually and reviewed by the operator.
  if(e.seedDelivered!==true||e.deliveryUncertain!==false)return bad("First delivery not reconciled");
  s.history.push({chat:s.chat,url:s.url,turn:s.turn});
  s.chat=dest.chat;s.url=dest.url;s.turn=e.newTurn;archiveRequests();finish("operator-confirmed");return yes();
 }
 case "prepare-decision":{
  const q=s.requests.find(q=>q.id===e.request&&q.chat===s.chat&&q.turn===s.turn);
  if(!confirmed()||!idle()||!unique()||!live()||!q||q.status!=="pending"||e.preview!==JSON.stringify(q)||!["approve","reply","reject"].includes(e.choice)||typeof e.reply!=="string"||!e.reply.trim()||e.choice==="approve"&&e.reply!==q.reply||s.remaining<1)return bad("Review current request");
  s.op={kind:"decision",id:e.id,phase:"prepared",source:s.chat,turn:s.turn,request:q.id,reply:e.reply,choice:e.choice};return yes();
 }
 case "mark-intent":
  if(!confirmed()||!exact()||s.op.kind!=="decision"||s.op.phase!=="prepared"||!live()||s.paused||e.quota!==false||e.nativeGate!==false||e.deliveryUncertain!==false||e.generating!==false||s.remaining<1)return bad("Dispatch not confirmed");
  s.op.phase="manual-delivery-uncertain";s.remaining--;return yes();
 case "decision-confirmed":{
  if(!confirmed()||!exact()||s.op.kind!=="decision"||s.op.phase!=="manual-delivery-uncertain"||e.chat!==s.op.source||e.reply!==s.op.reply||e.delivered!==true||e.deliveryUncertain!==false)return bad("Review manual delivery");
  const q=s.requests.find(q=>q.id===s.op.request&&q.chat===s.op.source&&q.turn===s.op.turn);
  if(!q||q.status!=="pending")return bad("Missing request");
  q.status="operator-confirmed";finish("operator-confirmed");return yes();
 }
 case "cancel":
  if(!confirmed()||!exact()||s.op.phase!=="prepared"||e.noExternalEffect!==true)return bad("Uncertain effects require reconciliation");
  finish("cancelled");s.paused=true;return yes();
 case "pause":s.paused=true;return yes();
 case "resume":
  if(!confirmed()||s.op)return bad("Review pending operation");s.paused=false;return yes();
 default:return bad("Unknown action");
 }
}
function assistedJournal(adapter,key){
 // adapter serializes read/modify/write across writers. Nothing outside the journal sends a message.
 const clone=v=>JSON.parse(JSON.stringify(v));
 return {
  read:()=>adapter.exclusive(key,async()=>clone(await adapter.read(key))),
  apply:(revision,event)=>adapter.exclusive(key,async()=>{
   const current=await adapter.read(key);
   if(!current||current.schema!==1||current.revision!==revision)return {ok:false,reason:"Stale view; reload",card:current};
   const next=assistedTransition(current,event);
   if(!next.ok)return next;
   if(!Number.isSafeInteger(current.revision+1))throw Error("Invalid revision");
   next.card.revision=current.revision+1;
   await adapter.write(key,clone(next.card));
   const reread=await adapter.read(key);
   if(JSON.stringify(reread)!==JSON.stringify(next.card))throw Error("Write not confirmed; review");
   return next;
  })
 };
}
function assistedView(card){
 const pending=card.requests.filter(q=>q.status==="pending"&&q.chat===card.chat&&q.turn===card.turn);
 return {alias:card.alias,chat:card.chat,remaining:card.remaining,history:card.history.slice(),pending,historyRequests:card.requests.filter(q=>!pending.includes(q)),operation:card.op,paused:card.paused,repository:card.repo,mayPrepare:!card.paused&&!card.op&&card.remaining>0};
}
const CM_ASSISTED={assistedRoute,initialCard,assistedTransition,assistedJournal,assistedView};
if(typeof module!=="undefined")module.exports=CM_ASSISTED;
