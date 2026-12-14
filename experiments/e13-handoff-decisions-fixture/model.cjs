"use strict";
// Pure synthetic reducer. No browser, network, storage, or dispatch.
function createCard({id,project,chat,remaining,checkpoint,autoReply}) {
 if(!id||!project||!chat||!Number.isSafeInteger(remaining)||remaining<0||!checkpoint)throw Error("invalid card");
 const preference=autoReply??{enabled:false,reply:"Apruebo, continuar"};
 if(typeof preference.enabled!=="boolean"||typeof preference.reply!=="string"||!preference.reply.trim())throw Error("invalid auto reply preference");
 return {id,project,chat,remaining,checkpoint,history:[],op:null,paused:false,requests:{},news:{},autoReply:{enabled:preference.enabled,reply:preference.reply,revision:0}};
}
function reduce(card,event) {
 const s=JSON.parse(JSON.stringify(card)), e=event, reject=reason=>({card,reason}), ok=()=>({card:s,reason:null});
 const same=()=>s.op?.id===e.id;
 const available=()=>!s.paused&&!s.op;
 const safe=()=>e.verified===true&&e.quota!==true&&e.nativeGate!==true&&e.deliveryUncertain!==true&&e.generating!==true;
 switch(e.type){
 case "auto-reply-settings": {
  if(e.explicit!==true||e.chat!==s.chat||typeof e.enabled!=="boolean"||typeof e.reply!=="string"||!e.reply.trim())return reject("invalid auto reply preference");
  const before=s.autoReply??{enabled:false,reply:"Apruebo, continuar",revision:0};
  if(e.expectedRevision!==before.revision)return reject("stale preference");
  if(before.enabled===e.enabled&&before.reply===e.reply)return ok();
  s.autoReply={enabled:e.enabled,reply:e.reply,revision:before.revision+1};
  // A reserved but undispatched delegated decision can be released; never erase uncertain delivery.
  if(s.op?.kind==="decision"&&s.op.mode==="delegated"&&s.op.phase==="decision-reserved")s.op=null;
  return ok();
 }
 case "pause":s.paused=true;return ok();
 case "resume":if(s.op||!safe()||e.explicit!==true)return reject("reconcile first");s.paused=false;return ok();
 case "handoff":
  if(!available()||!safe()||e.source!==s.chat||e.project!==s.project||e.checkpoint!==s.checkpoint||e.originStopped!==true||e.checkpointVerified!==true||e.permission!==true||!e.id||s.remaining<1)return reject("handoff not established");
  if(!(e.trigger==="manual"&&e.explicit===true||["preventive","length"].includes(e.trigger)&&e.optIn===true&&e.signalVerified===true))return reject("trigger not established");
  s.op={kind:"handoff",id:e.id,phase:"reserved",source:s.chat,project:s.project,checkpoint:s.checkpoint};return ok();
 case "creation-intent":
  if(!same()||s.op.kind!=="handoff"||s.op.phase!=="reserved"||s.paused||!safe())return reject("not ready");
  s.op.phase="creation-uncertain";return ok();
 case "draft":
  if(!same()||s.op.kind!=="handoff"||s.op.phase!=="creation-uncertain"||!safe()||e.project!==s.project||e.fresh!==true||!e.document||e.chat)return reject("draft not verified");
  s.op.document=e.document;s.op.phase="draft";return ok();
 case "seed-intent":
  if(!same()||s.op.kind!=="handoff"||s.op.phase!=="draft"||s.paused||!safe()||e.project!==s.project||e.document!==s.op.document||e.permission!==true||!e.nonce||s.remaining<1)return reject("seed not ready");
  s.op.phase="seed-uncertain";s.op.nonce=e.nonce;s.remaining--;return ok();
 case "handoff-ack":
  if(!same()||s.op.kind!=="handoff"||s.op.phase!=="seed-uncertain"||e.verified!==true||e.project!==s.project||e.nonce!==s.op.nonce||e.correlated!==true||e.registered!==true||!e.chat||e.chat===s.chat||s.history.includes(e.chat)||e.checkpoint!==s.checkpoint||e.checkpointVerified!==true)return reject("handoff not reconciled");
  s.history.push(s.chat);s.chat=e.chat;s.op=null;return ok();
 case "cancel":
  if(!same()||!["reserved","draft","decision-reserved"].includes(s.op.phase))return reject("operation may already have been sent");
  s.op=null;s.paused=true;return ok();
 case "request": {
  const p=e.payload;
  if(e.sourceVerified!==true||!p||p.version!==1||p.project!==s.project||p.chat!==s.chat||p.turn!==e.currentTurn||!p.id||!p.action||typeof p.summary!=="string"||typeof p.reply!=="string"||!p.reply.trim())return reject("invalid or stale request");
  const key=JSON.stringify([p.chat,p.turn,p.id]);
  if(Object.hasOwn(s.requests,key))return reject("duplicate request");
  s.requests[key]={payload:JSON.parse(JSON.stringify(p)),status:"pending"};return ok();
 }
 case "decision": {
  const q=s.requests[e.key];
  if(!available()||!safe()||!q||q.status!=="pending"||q.payload.chat!==s.chat||q.payload.turn!==e.currentTurn||q.payload.project!==s.project||e.permission!==true||s.remaining<1||!e.id||!["approve","reject","reply"].includes(e.choice))return reject("decision not established");
  const auto=e.mode==="delegated",p=q.payload,g=e.grant;
  if(auto){
   if(s.autoReply?.enabled!==true||s.autoReply.reply!==e.reply||e.choice!=="approve"||e.grantVerified!==true||!g||typeof g.id!=="string"||!g.id||g.revoked!==false||g.project!==s.project||g.action!==p.action||p.severity!=="normal"||e.operationVerified!==true||e.consequential!==false||e.nativeGate!==false||g.reply!==p.reply||e.reply!==g.reply)return reject("not within delegation");
  }else if(e.explicit!==true||e.preview!==JSON.stringify(p)||typeof e.reply!=="string"||!e.reply.trim()||e.choice==="approve"&&e.reply!==p.reply)return reject("explicit decision not confirmed");
  s.op={kind:"decision",phase:"decision-reserved",id:e.id,key:e.key,turn:p.turn,chat:s.chat,reply:e.reply,mode:e.mode,grantId:auto?g.id:null,...(auto?{preferenceRevision:s.autoReply.revision}:{})};return ok();
 }
 case "decision-intent":
  if(!same()||s.op.kind!=="decision"||s.op.phase!=="decision-reserved"||s.paused||!safe()||e.permission!==true||e.currentTurn!==s.op.turn||s.op.chat!==s.chat||s.remaining<1||s.op.mode==="delegated"&&(s.autoReply?.enabled!==true||s.autoReply.revision!==s.op.preferenceRevision||s.autoReply.reply!==s.op.reply||e.grantStillValid!==true||e.grantId!==s.op.grantId))return reject("decision not ready");
  s.op.phase="decision-uncertain";s.remaining--;s.requests[s.op.key].status="sending";return ok();
 case "decision-ack":
  if(!same()||s.op.kind!=="decision"||s.op.phase!=="decision-uncertain"||e.verified!==true||e.correlated!==true||e.chat!==s.chat||e.reply!==s.op.reply)return reject("decision not reconciled");
  s.requests[s.op.key].status="delivered";s.op=null;return ok();
 case "news":
  if(e.sourceVerified!==true||e.project!==s.project||e.chat!==s.chat||!e.id||typeof e.summary!=="string")return reject("invalid news");
  if(Object.hasOwn(s.news,e.id))return reject("duplicate news");
  s.news[e.id]={summary:e.summary,chat:e.chat};return ok();
 default:return reject("unknown event");
 }
}
module.exports={createCard,reduce};
