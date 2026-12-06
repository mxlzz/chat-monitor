"use strict";
function projectSnapshot(binding,observed,previous) {
 // Informational only. All network and user authorization belong to a separate adapter.
 if(!binding||typeof binding.card!=="string"||!binding.card||typeof binding.repo!=="string"||!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(binding.repo)||typeof binding.ref!=="string"||!binding.ref||binding.optIn!==true)return {status:"UNCONFIGURED",snapshot:null};
 const cached=previous&&previous.card===binding.card&&previous.repo===binding.repo&&previous.ref===binding.ref?previous:null;
 if(!observed||observed.repo!==binding.repo||observed.ref!==binding.ref||observed.path!=="STATE.json")return {status:"SOURCE_MISMATCH",snapshot:cached};
 if(observed.http===304)return previous&&previous.repo===binding.repo&&previous.ref===binding.ref&&previous.card===binding.card?{status:"UNCHANGED",snapshot:previous}:{status:"UNVERIFIED",snapshot:null};
 if(observed.http===429||observed.http===403)return {status:"SOURCE_UNAVAILABLE",snapshot:cached};
 if(observed.http!==200||observed.public!==true||typeof observed.sha!=="string"||!/^[a-f0-9]{40}$/i.test(observed.sha))return {status:"UNVERIFIED",snapshot:cached};
 const v=observed.data;
 if(!v||typeof v!=="object"||Array.isArray(v)||typeof v.status!=="string"||typeof v.task!=="string")return {status:"UNSUPPORTED",snapshot:cached};
 const snapshot={card:binding.card,repo:binding.repo,ref:binding.ref,revision:observed.sha,task:v.task,repositoryStatus:v.status,description:typeof v.next_action?.description==="string"?v.next_action.description:null,change:typeof v.last_change==="string"?v.last_change:null};
 const identical=previous&&previous.card===snapshot.card&&previous.repo===snapshot.repo&&previous.ref===snapshot.ref&&previous.revision===snapshot.revision;
 return {status:identical?"UNCHANGED":"OBSERVED",snapshot:identical?previous:snapshot};
}
function requestView(card,currentTurn) {
 return Object.entries(card.requests||{}).map(([key,r])=>({key,payload:r.payload,status:r.status==="pending"&&(r.payload.chat!==card.chat||r.payload.turn!==currentTurn)?"historical-review":r.status,actionable:r.status==="pending"&&r.payload.chat===card.chat&&r.payload.turn===currentTurn&&!card.op&&!card.paused}));
}
module.exports={projectSnapshot,requestView};
