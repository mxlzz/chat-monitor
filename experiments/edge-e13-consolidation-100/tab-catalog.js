'use strict';
// Local browser navigation metadata only. No DOM, storage mutation or message dispatch.
globalThis.CMTabCatalog=(()=>{
 const pattern='https://chatgpt.com/*';
 function candidate(tab,route,origin){
  if(!Number.isInteger(tab?.id)||tab.id<0||typeof tab.url!=='string'||!tab.url.startsWith(origin+'/'))return null;
  const r=route(tab.url);if(!r)return null;
  if(tab.pendingUrl){const next=route(tab.pendingUrl);if(!next||next.chat!==r.chat)return null;}
  return {chat:r.chat,tabId:tab.id,windowId:Number.isInteger(tab.windowId)?tab.windowId:null,url:tab.url,active:tab.active===true,discarded:tab.discarded===true,title:typeof tab.title==='string'?tab.title:''};
 }
 function collect(tabs,rows,route,origin='https://chatgpt.com'){
  const saved=new Map((rows||[]).map(r=>[r.chat,r])),groups=new Map();
  for(const t of tabs||[]){const x=candidate(t,route,origin);if(!x)continue;const a=groups.get(x.chat)||[];a.push(x);groups.set(x.chat,a);}
  return [...groups].map(([chat,choices])=>{
   const known=saved.get(chat);
   choices.sort((a,b)=>Number(b.tabId===known?.bindingTabId)-Number(a.tabId===known?.bindingTabId)||Number(b.active)-Number(a.active)||Number(a.discarded)-Number(b.discarded)||a.tabId-b.tabId);
   const first=choices[0],project=first.url.slice(origin.length).match(/^\/g\/([A-Za-z0-9_-]+)\/c\//)?.[1]??null;
   return {chat,tabId:first.tabId,alias:known?.alias??null,registered:!!known,active:first.active,discarded:first.discarded,title:first.title,project,copies:choices.length};
  }).sort((a,b)=>Number(b.active)-Number(a.active)||Number(a.registered)-Number(b.registered)||a.tabId-b.tabId);
 }
 function create(chrome,route,{origin='https://chatgpt.com',hostPattern=pattern}={}){
  const allowed=async()=>{try{return await chrome.permissions.contains({origins:[hostPattern]})===true;}catch{return false;}};
  async function list(rows){
   if(!await allowed())return {access:false,entries:[]};
   try{const tabs=await chrome.tabs.query({url:hostPattern});if(!await allowed())return {access:false,entries:[]};return {access:true,entries:collect(tabs,rows,route,origin)};}catch{return {access:true,entries:[],error:'NO SE PUDO CONSULTAR LAS PESTAÑAS'};}
  }
  async function open(m){
   if(m?.explicit!==true||!Number.isInteger(m.tabId)||typeof m.chat!=='string')return {status:'APERTURA NO CONFIRMADA'};
   if(!await allowed())return {status:'ACCESO AL CATÁLOGO NO CONCEDIDO'};
   try{
    const before=candidate(await chrome.tabs.get(m.tabId),route,origin);
    if(!before||before.chat!==m.chat)return {status:'LA PESTAÑA CAMBIÓ O SE CERRÓ'};
    if(!await allowed())return {status:'ACCESO AL CATÁLOGO REVOCADO'};
    const after=candidate(await chrome.tabs.update(m.tabId,{active:true}),route,origin);
    if(!after||after.chat!==m.chat)return {status:'LA PESTAÑA CAMBIÓ'};
    if(after.windowId!==null)await chrome.windows.update(after.windowId,{focused:true});
    return {status:'PESTAÑA EXISTENTE ABIERTA'};
   }catch{return {status:'NO SE PUDO ABRIR LA PESTAÑA'};}
  }
  return {list,open};
 }
 return {pattern,collect,candidate,create};
})();
