"use strict";
// Synthetic contract: no transport, permission acquisition, or dispatch.
function handoffBudget(pilot,{bootstrapCount,sourceReconciled,successorReady,checkpointVerified,quota,nativeGate}={}){
 if(sourceReconciled!==true||successorReady!==true||checkpointVerified!==true||quota!==false||nativeGate!==false)return {status:"review",reason:"Source or successor not reconciled"};
 if(!pilot||typeof pilot.token!=="string"||!pilot.token||!Number.isSafeInteger(pilot.limit)||!Number.isSafeInteger(pilot.attempt)||pilot.limit<0||pilot.attempt<0||pilot.attempt>pilot.limit||pilot.enabled!==false||!Number.isSafeInteger(bootstrapCount)||bootstrapCount<0||bootstrapCount>1)return {status:"review",reason:"Invalid prior session or bootstrap"};
 // The old initial seed is not counted in limit. Every message sent after handoff is.
 const oldRemaining=pilot.limit-pilot.attempt;
 if(bootstrapCount>oldRemaining)return {status:"exhausted",remaining:0,oldRemaining,bootstrapCount,overrun:true};
 const remaining=oldRemaining-bootstrapCount;
 return {status:remaining?"available":"exhausted",remaining,oldRemaining,bootstrapCount,overrun:false,mode:remaining===0?"none":remaining===1?"single":"pilot",continuations:Math.max(0,remaining-1),originToken:pilot.token};
}
function reserveBudget(receipt,event){
 if(!receipt||receipt.status!=="available"||!Number.isSafeInteger(receipt.remaining)||receipt.remaining<1||event.explicit!==true||event.id!==receipt.id||event.chat!==receipt.chat||event.checkpoint!==receipt.checkpoint||event.currentTurn!==receipt.turn||event.verified!==true||event.ready!==true||event.quota!==false||event.nativeGate!==false||event.uncertain!==false||event.generation!==false)return null;
 const mode=receipt.remaining===1?"single":"pilot";
 if(event.mode!==mode||event.continuations!==receipt.remaining-1||typeof event.nextMessage!=="string"||!event.nextMessage.trim()||event.isBootstrapReplay!==false)return null;
 return {...receipt,status:"reserved",reservation:{mode,continuations:receipt.remaining-1,messages:receipt.remaining,nextMessage:event.nextMessage},remaining:0};
}
function resolveBudget(receipt,event){
 if(!receipt||receipt.status!=="reserved"||event.id!==receipt.id||event.chat!==receipt.chat||event.verified!==true||event.correlated!==true)return null;
 if(event.outcome==="not-dispatched"&&event.provenNoEffect===true)return {...receipt,status:"available",remaining:receipt.reservation.messages,reservation:null};
 if(event.outcome==="pilot-established"&&receipt.reservation.mode==="pilot"&&typeof event.newToken==="string"&&event.newToken&&event.newToken!==receipt.originToken&&event.limit===receipt.reservation.continuations&&event.attempt===0)return {...receipt,status:"transferred",successorToken:event.newToken};
 if(event.outcome==="single-delivered"&&receipt.reservation.mode==="single"&&event.deliveryConfirmed===true)return {...receipt,status:"consumed"};
 return null;
}
function projectEnvelope(binding,transport,payload,previous=[]){
 // Trusted transport and source identity must be established outside the parser.
 if(!binding||binding.enabled!==true||typeof binding.channel!=="string"||!binding.channel||typeof binding.project!=="string"||typeof binding.line!=="string"||!binding.line||typeof binding.chat!=="string"||typeof binding.turn!=="string"||typeof binding.checkpoint!=="string")return {status:"unconfigured"};
 if(!transport||transport.verified!==true||transport.private!==true||transport.authorized!==true||transport.channel!==binding.channel||transport.writer!==binding.writer||typeof binding.writer!=="string"||!binding.writer)return {status:"unverified-source"};
 if(!payload||payload.version!==1||payload.project!==binding.project||payload.line!==binding.line||payload.chat!==binding.chat||payload.turn!==binding.turn||payload.checkpoint!==binding.checkpoint||typeof payload.id!=="string"||!payload.id||typeof payload.action!=="string"||!payload.action||typeof payload.summary!=="string"||!payload.summary.trim()||typeof payload.reply!=="string"||!payload.reply.trim())return {status:"invalid-or-stale"};
 const key=JSON.stringify([binding.channel,binding.project,binding.line,binding.chat,binding.turn,payload.id]);
 if(previous.includes(key))return {status:"duplicate"};
 return {status:"received",key,request:{id:payload.id,project:payload.project,line:payload.line,chat:payload.chat,turn:payload.turn,checkpoint:payload.checkpoint,action:payload.action,summary:payload.summary,reply:payload.reply,severity:payload.severity==="normal"?"normal":payload.severity==="critical"?"critical":"unknown"},automaticApproval:false};
}
function delegationDecision(request,grant,context){
 // A previously approved rule is authoritative only if its source and actual operation were verified.
 if(!request||!grant||!context||context.policyVerified!==true||context.operationVerified!==true||context.nativeGate!==false||context.consequential!==false||context.revoked!==false||grant.enabled!==true||grant.project!==request.project||grant.line!==request.line||grant.action!==request.action||grant.reply!==request.reply||request.severity!=="normal")return {status:"human-review"};
 if(typeof grant.id!=="string"||!grant.id||typeof grant.policyRevision!=="string"||!grant.policyRevision||grant.policyRevision!==context.currentPolicyRevision)return {status:"human-review"};
 return {status:"already-delegated",grantId:grant.id,policyRevision:grant.policyRevision,reply:grant.reply,automaticDispatch:false};
}
module.exports={handoffBudget,reserveBudget,resolveBudget,projectEnvelope,delegationDecision};
