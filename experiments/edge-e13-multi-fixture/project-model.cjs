// F6 pure local project metadata model. No I/O, no browser access, no send authority.
'use strict';
const clone=x=>JSON.parse(JSON.stringify(x));
const fail=m=>{throw Error(m);};
const validId=x=>typeof x==='string'&&/^[A-Za-z0-9_-]+$/.test(x);
const validName=x=>typeof x==='string'&&x.trim()===x&&x.length>0&&x.length<=120&&!/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u.test(x);
const empty=()=>({version:1,projects:[],links:[]});
function project(state,id){return state.projects.find(x=>x.id===id)||fail('Proyecto inexistente');}
function linked(state,chat){return state.links.find(x=>x.chat===chat);}
function addProject(state,id,name){if(!validId(id)||!validName(name)||state.projects.some(p=>p.id===id))fail('Proyecto inválido o duplicado');const next=clone(state);next.projects.push({id,name});return next;}
function renameProject(state,id,name){project(state,id);if(!validName(name))fail('Nombre inválido');const next=clone(state);next.projects.find(x=>x.id===id).name=name;return next;}
function attach(state,projectId,chat,registered){project(state,projectId);if(!validId(chat)||!registered.includes(chat)||linked(state,chat))fail('Chat no registrado o ya vinculado');const next=clone(state);next.links.push({projectId,chat,previous:null,archived:false});return next;}
function replace(state,oldChat,newChat,registered,confirmed,oldStopped){
 const previous=linked(state,oldChat);if(confirmed!==true||oldStopped!==true||!previous||previous.archived||oldChat===newChat||!validId(newChat)||!registered.includes(newChat)||linked(state,newChat))fail('Reemplazo no confirmado, activo o inválido');
 const next=clone(state);next.links.find(x=>x.chat===oldChat).archived=true;next.links.push({projectId:previous.projectId,chat:newChat,previous:oldChat,archived:false});return next;
}
function inheritedSettings(old){
 if(!old||typeof old.message!=='string'||!old.message.trim()||!old.auto||!Number.isSafeInteger(old.auto.delayMs)||old.auto.delayMs<0||old.auto.delayMs>2147483647||!Number.isSafeInteger(old.auto.limit)||old.auto.limit<1)fail('Ajustes inválidos');
 return {message:old.message,auto:{delayMs:old.auto.delayMs,limit:old.auto.limit}};
}
function groups(state,rows){
 const byChat=new Map(rows.map(x=>[x.chat,x]));
 const projects=state.projects.map(p=>({...p,active:[],historical:[]}));
 for(const link of state.links){const p=projects.find(x=>x.id===link.projectId);if(!p)continue;const info={chat:link.chat,previous:link.previous,registered:byChat.has(link.chat),row:byChat.get(link.chat)||null};(link.archived||!info.registered?p.historical:p.active).push(info);}
 return {projects,ungrouped:rows.filter(x=>!linked(state,x.chat))};
}
module.exports={empty,addProject,renameProject,attach,replace,inheritedSettings,groups};
