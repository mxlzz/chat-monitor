// Personal explicit-order candidate. No auto-send or network calls.
importScripts('profiles.js');
// All mutations enter through an explicit popup action. Durable intent precedes injection.
const db=chrome.storage.local,locks=new Set(),indexKey='cm046Index',tabKey=id=>'cm046-tab-'+id,reportKey=id=>'cm046-report-'+id,jobKey=id=>'cm046-job-'+id;
const get=async k=>(await db.get(k))[k];let indexQueue=Promise.resolve();const indexTxn=fn=>{const p=indexQueue.catch(()=>{}).then(fn);indexQueue=p;return p;};
const err=status=>({status,active:false,author:'UNKNOWN',terminal:'UNKNOWN',maySend:false});
async function inject(tab,job,action,args=job){
 const current=await chrome.tabs.get(tab.id);if(current.url!==tab.url||!CMF4.route(tab.url))throw Error('DESTINO CAMBIÓ');
 let doc=job?.documentId;if(!doc){const [x]=await chrome.scripting.executeScript({target:{tabId:tab.id},files:['profiles.js','engine.js'],world:'ISOLATED'});if(x?.frameId!==0||!x.documentId)throw Error('DOCUMENTO NO DISPONIBLE');doc=x.documentId;if(job?.id){job.documentId=doc;await db.set({[jobKey(job.id)]:job});}}
 const [x]=await chrome.scripting.executeScript({target:{tabId:tab.id,documentIds:[doc]},world:'ISOLATED',func:(a,u,t)=>globalThis.CMF6Engine.run(a,u,t),args:[action,tab.url,args]});if(x?.frameId!==0||x.documentId!==doc||!x.result)throw Error('DOCUMENTO CAMBIÓ');return x.result;
}
async function currentJob(id){const j=await get(tabKey(id));return j?await get(jobKey(j)):null;}
async function archive(j,r){if(!j)return;await db.set({[reportKey(j.id)]:r});}
async function status(tab,j){if(!j)return err('SIN PRUEBA');const saved=await get(reportKey(j.id));if(!saved?.active)return saved||err('SIN RESULTADO');try{const r=await inject(tab,j,'read');if(r.status!=='SIN OBSERVACIÓN VIVA'){const c=CMF4.route(tab.url);if(!j.chat&&c?.chat&&r.trace?.some(e=>e.event==='CHAT NUEVO ASOCIADO')){j.chat=c.chat;await db.set({[jobKey(j.id)]:j});}return r;}}catch{}return {...saved,active:false,archived:true,status:'OBSERVACIÓN INTERRUMPIDA; INFORME GUARDADO',delivery:uncertain.includes(saved.delivery)?'UNCERTAIN':saved.delivery};}

const targetKey='cmF4Targets';
const uncertain=['RESERVED','ATTEMPTED','UNCERTAIN','GENERATION_OBSERVED'];
const aliases=()=>chrome.storage.session.get(targetKey).then(v=>v[targetKey]||{});
function validAlias(a){return CMF4.validAlias(a);}
// A passive, bounded read-only probe. No activation, reload, wake or permission change.
// A late response cannot authorize an order or modify the registered target.
async function boundedProbe(promise){let timer;try{return await Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('DOCUMENT_TIMEOUT')),2500);})]);}finally{clearTimeout(timer);}}
async function probeDocument(tab,doc){
 const [res]=await boundedProbe(chrome.scripting.executeScript({target:{tabId:tab.id,...(doc?{documentIds:[doc]}:{})},world:'ISOLATED',func:u=>location.href===u,args:[tab.url]}));
 return res?.frameId===0&&res.result===true&&typeof res.documentId==='string'&&res.documentId&&(!doc||res.documentId===doc)?res.documentId:null;
}
async function verifyTarget(t){
 if(!t)return null;
 try{const tab=await chrome.tabs.get(t.tabId);if(tab.url!==t.url||CMF4.route(tab.url)?.chat!==t.chat)return null;
 // Do not send into a genuinely suspended tab. Browser state and direct response
 // are independent: a successful probe demonstrates execution, not continuity.
 if(tab.discarded===true)return null;
 return await probeDocument(tab,t.documentId)?tab:null;}catch{return null;}
}
const prefsKey='cmF4Preferences',projectsKey='cmF8Projects',newsReadKey='cmF8NewsRead',alertsReadKey='cmF8AlertsRead';
async function projectsState(){const v=await get(projectsKey);if(v===undefined||v===null)return CMF4.projects.empty();if(v.version!==1||!Array.isArray(v.projects)||!Array.isArray(v.links))throw Error('PROYECTOS NO DISPONIBLES');return v;}
// The successor is independently registered. Only preferences and project metadata move.
async function replaceProjectChat(m){
 if(m.explicit!==true||!validAlias(m.alias)||!validAlias(m.newAlias)||!validChat(m.chat)||!validChat(m.newChat)||m.chat===m.newChat)return err('REEMPLAZO NO CONFIRMADO');
 return indexTxn(async()=>{
  const prefs=await get(prefsKey)||{},ts=await aliases(),state=await projectsState();
  if(!Object.hasOwn(prefs,m.alias)||prefs[m.alias].chat!==m.chat||!Object.hasOwn(prefs,m.newAlias)||prefs[m.newAlias].chat!==m.newChat)return err('DESTINO CAMBIÓ');
  const old=Object.hasOwn(ts,m.alias)?ts[m.alias]:null,next=Object.hasOwn(ts,m.newAlias)?ts[m.newAlias]:null;
  if(!next||next.chat!==m.newChat||old&&old.chat!==m.chat)return err('RECONECTÁ LOS DESTINOS');
  const ids=[...new Set([old?.tabId,next.tabId].filter(Number.isInteger))];
  if(ids.some(id=>locks.has(id))||[m.chat,m.newChat].some(c=>pilotQueues.has(c)))return err('OPERACIÓN EN CURSO');
  ids.forEach(id=>locks.add(id));
  try{
   for(const c of [m.chat,m.newChat])if(await enabledPilot(await currentPilot(c)))return err('PAUSÁ AMBAS SESIONES ANTES DE REEMPLAZAR');
   for(const item of await get(indexKey)||[]){const j=await get(jobKey(item.id));if(![m.chat,m.newChat].includes(j?.chat))continue;const r=await get(reportKey(item.id));if(r?.active||j.mode==='send'&&(!r||uncertain.includes(r.delivery)))return err('REVISÁ Y CONCILIÁ LAS ÓRDENES PENDIENTES ANTES DE REEMPLAZAR');}
   if(!await verifyTarget(next))return err('RECONECTÁ LA CONVERSACIÓN NUEVA');
   let projectNext,settings;try{projectNext=CMF4.projects.replace(state,m.chat,m.newChat,Object.values(prefs).map(x=>x.chat),true,true);settings=m.inherit===true?CMF4.projects.inheritedSettings(prefs[m.alias]):{};}catch(ex){return err(ex.message);}
   projectNext.links.find(x=>x.chat===m.chat).label=m.alias;
   if([m.chat,m.newChat].some(c=>pilotQueues.has(c)))return err('OPERACIÓN EN CURSO');
   // Remove the old authority first. If local commit fails, reconnect the old registration;
   // project and preferences remain consistent. Never revive a lease or erase a latch.
   const nextTs={...ts},nextPrefs={...prefs,[m.newAlias]:{...prefs[m.newAlias],...settings}};delete nextTs[m.alias];delete nextPrefs[m.alias];
   await chrome.storage.session.set({[targetKey]:nextTs});
   try{await db.set({[prefsKey]:nextPrefs,[projectsKey]:projectNext});}catch{return err('REEMPLAZO NO CONFIRMADO; RECONECTÁ EL CHAT ANTERIOR Y REVISÁ LOS AJUSTES');}
   return err('CONVERSACIÓN REEMPLAZADA');
  }finally{ids.forEach(id=>locks.delete(id));}
 });
}
async function projectAction(m){
 if(m.type==='listProjects')return {projects:await projectsState()};
 if(m.type==='replaceProjectChat')return replaceProjectChat(m);
 if(m.explicit!==true)return err('ACCIÓN DE PROYECTO NO CONFIRMADA');
 return indexTxn(async()=>{
  const state=await projectsState(),prefs=await get(prefsKey)||{};
  let next,status;
  try{
   if(m.type==='createProject'){next=CMF4.projects.addProject(state,CMF4.id('PRJ'),m.name);status='PROYECTO CREADO';}
   else if(m.type==='renameProject'){next=CMF4.projects.renameProject(state,m.projectId,m.name);status='PROYECTO RENOMBRADO';}
   else if(m.type==='attachProject'){
    if(!validAlias(m.alias)||!Object.hasOwn(prefs,m.alias)||prefs[m.alias].chat!==m.chat)return err('DESTINO CAMBIÓ');
    next=CMF4.projects.attach(state,m.projectId,m.chat,Object.values(prefs).map(x=>x.chat));status='CONVERSACIÓN VINCULADA';
   }else return err('ACCIÓN NO ADMITIDA');
  }catch(ex){return err(ex.message);}
  await db.set({[projectsKey]:next});return err(status);
 });
}
// Read-only projection from the already stored operation reports. No document injection.
async function operationalNews(m){
 const prefs=await get(prefsKey)||{},state=await projectsState();
 const registered=Object.entries(prefs).map(([alias,v])=>({chat:v.chat,alias}));
 if(m.type==='targetNews'&&(!validAlias(m.alias)||!Object.hasOwn(prefs,m.alias)||prefs[m.alias].chat!==m.chat))return err('DESTINO CAMBIÓ');
 const scope=m.type==='targetNews'?new Set([m.chat]):new Set([...registered.map(x=>x.chat),...state.links.map(x=>x.chat)]);
 const idx=await get(indexKey)||[],entries=[],read=await get(newsReadKey)||{};
 for(const item of idx.slice().reverse()){
  const j=await get(jobKey(item.id));if(!j||!scope.has(j.chat))continue;
  const r=await get(reportKey(item.id));if(!r)continue;
  const marker=CMF4.states.includes(r.state)&&r.match===true&&!r.ambiguous?r.state:'UNKNOWN';
  const row=registered.find(x=>x.chat===j.chat),link=state.links.find(x=>x.chat===j.chat),project=state.projects.find(x=>x.id===link?.projectId);
  const signature=JSON.stringify([marker,r.status||'SIN RESULTADO',r.delivery||'UNKNOWN',r.active===true]);
  entries.push({id:j.id,signature,read:Object.hasOwn(read,j.id)&&read[j.id]===signature,chat:j.chat,alias:row?.alias||link?.label||'Conversación histórica',projectId:project?.id||null,projectName:project?.name||'Sin proyecto',date:j.date,marker,status:r.status||'SIN RESULTADO',delivery:r.delivery||'UNKNOWN',storedActive:r.active===true});
 }
 if(m.type==='targetNews'||m.allVersions===true)return {entries};
 const groups=new Map();for(const x of entries){if(!groups.has(x.chat))groups.set(x.chat,[]);groups.get(x.chat).push(x);}
 return {entries:[...groups.values()].map(xs=>({...xs.find(x=>!x.read)||xs[0],unreadCount:xs.filter(x=>!x.read).length}))};
}

async function acknowledgeNews(m){
 if(m.explicit!==true||!Array.isArray(m.entries))return err('LECTURA NO CONFIRMADA');
 return indexTxn(async()=>{
  const current=(await operationalNews({type:'generalNews',allVersions:true})).entries,byId=new Map(current.map(x=>[x.id,x])),read={...await get(newsReadKey)||{}};
  let count=0;for(const x of m.entries){const actual=byId.get(x?.id);if(actual&&actual.signature===x.signature){Object.defineProperty(read,actual.id,{value:actual.signature,enumerable:true,writable:true,configurable:true});count++;}}
  await db.set({[newsReadKey]:read});return {...err('NOVEDADES REVISADAS'),count};
 });
}
async function alertList(){
 const prefs=await get(prefsKey)||{},read=await get(alertsReadKey)||{},entries=[];
 for(const [alias,row] of Object.entries(prefs)){
  const p=await currentPilot(row.chat);if(!p||!p.job||p.phase==='STARTING'||await enabledPilot(p))continue;
  const canceled=await get(cancelKey(p.token));
  if(p.active&&canceled)continue;
  if(!p.active&&['PAUSED','PAUSE_DURING_START','PILOTO PAUSADO','CANCELADA POR USUARIO','CANCELADA POR INTERVENCIÓN','HUMAN','STOP'].includes(p.reason))continue;
  const r=await get(reportKey(p.job));
  const marker=!r?.active&&r?.match===true&&!r.ambiguous&&CMF4.states.includes(r.state)?r.state:'UNKNOWN';
  const reason=p.active?'SESSION_LOST':p.reason||'UNKNOWN';
  const kind=reason==='LIMIT'?'LIMIT':p.active?'DISCONNECTED':['WAITING','AUDIT_REQUIRED','BLOCKED','ERROR','COMPLETED'].includes(marker)?marker:['PAGEHIDE','OFFLINE','FREEZE','DESTINATION_LOST','SIN CONEXIÓN','SUSPENSIÓN','DOCUMENTO O CHAT CAMBIÓ'].includes(reason)?'DISCONNECTED':'REVIEW';
  const signature=JSON.stringify([p.job,reason,kind]);
  entries.push({chat:row.chat,alias,kind,reason,signature,read:Object.hasOwn(read,row.chat)&&read[row.chat]===signature});
 }
 return {entries};
}
async function acknowledgeAlerts(m){
 if(m.explicit!==true||!Array.isArray(m.entries))return err('LECTURA NO CONFIRMADA');
 return indexTxn(async()=>{const actual=(await alertList()).entries,read={...await get(alertsReadKey)||{}};let count=0;
  for(const x of m.entries){const a=actual.find(y=>y.chat===x?.chat&&y.signature===x.signature);if(a){Object.defineProperty(read,a.chat,{value:a.signature,enumerable:true,writable:true,configurable:true});count++;}}
  await db.set({[alertsReadKey]:read});return {...err('AVISOS REVISADOS'),count};
 });
}
const notifiedKey='cmF8NativeNotified';
const noticeLabels={WAITING:'Requiere intervención',AUDIT_REQUIRED:'Auditoría pendiente',BLOCKED:'Bloqueado',ERROR:'Error',COMPLETED:'Trabajo completado',LIMIT:'Límite alcanzado',DISCONNECTED:'Sesión perdida; reconectar',REVIEW:'Revisar detención'};
async function nativeNotices(entries){
 if(!chrome.permissions?.contains||!chrome.notifications?.create||!await chrome.permissions.contains({permissions:['notifications']}))return;
 if(chrome.notifications.getPermissionLevel&&await chrome.notifications.getPermissionLevel()!=='granted')return;
 const sent={...await get(notifiedKey)||{}};
 for(const x of entries){
  if(x.read||sent[x.chat]===x.signature)continue;
  Object.defineProperty(sent,x.chat,{value:x.signature,enumerable:true,writable:true,configurable:true});
  await db.set({[notifiedKey]:sent});
  try{await chrome.notifications.create('cm-alert-'+x.chat,{type:'basic',iconUrl:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAIAAAD8GO2jAAAMK0lEQVR4AQEgDN/zABdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvgAXY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74AF2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+ABdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvgAXY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74AF2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+ABdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvgAXY74XY74XY74XY74XY74XY77///////////////////////////////////////////////////////////////////////////////8XY74XY74XY74XY74XY74XY74AF2O+F2O+F2O+F2O+F2O+F2O+////////////////////////////////////////////////////////////////////////////////F2O+F2O+F2O+F2O+F2O+F2O+ABdjvhdjvhdjvhdjvhdjvhdjvv///////xdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvv///////xdjvhdjvhdjvhdjvhdjvhdjvgAXY74XY74XY74XY74XY74XY77///////8XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY77///////8XY74XY74XY74XY74XY74XY74AF2O+F2O+F2O+F2O+F2O+F2O+////////F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+////////F2O+F2O+F2O+F2O+F2O+F2O+ABdjvhdjvhdjvhdjvhdjvhdjvv///////xdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvv///////xdjvhdjvhdjvhdjvhdjvhdjvgAXY74XY74XY74XY74XY74XY77///////8XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY77///////8XY74XY74XY74XY74XY74XY74AF2O+F2O+F2O+F2O+F2O+F2O+////////F2O+F2O+////////////////////////////////////////////////F2O+F2O+////////F2O+F2O+F2O+F2O+F2O+F2O+ABdjvhdjvhdjvhdjvhdjvhdjvv///////xdjvhdjvv///////////////////////////////////////////////xdjvhdjvv///////xdjvhdjvhdjvhdjvhdjvhdjvgAXY74XY74XY74XY74XY74XY77///////8XY74XY77///////////////////////////////////////////////8XY74XY77///////8XY74XY74XY74XY74XY74XY74AF2O+F2O+F2O+F2O+F2O+F2O+////////F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+////////F2O+F2O+F2O+F2O+F2O+F2O+ABdjvhdjvhdjvhdjvhdjvhdjvv///////xdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvv///////xdjvhdjvhdjvhdjvhdjvhdjvgAXY74XY74XY74XY74XY74XY77///////8XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY77///////8XY74XY74XY74XY74XY74XY74AF2O+F2O+F2O+F2O+F2O+F2O+////////F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+////////F2O+F2O+F2O+F2O+F2O+F2O+ABdjvhdjvhdjvhdjvhdjvhdjvv///////xdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvv///////xdjvhdjvhdjvhdjvhdjvhdjvgAXY74XY74XY74XY74XY74XY77///////8XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY77///////8XY74XY74XY74XY74XY74XY74AF2O+F2O+F2O+F2O+F2O+F2O+////////////////////////////////////////////////////////////////////////////////F2O+F2O+F2O+F2O+F2O+F2O+ABdjvhdjvhdjvhdjvhdjvhdjvv///////////////////////////////////////////////////////////////////////////////xdjvhdjvhdjvhdjvhdjvhdjvgAXY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74AF2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+ABdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvgAXY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74AF2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+F2O+ABdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvhdjvgAXY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY74XY75HzxC34UX8tgAAAABJRU5ErkJggg==',title:'Chat Monitor · '+x.alias,message:noticeLabels[x.kind]||'Revisar sesión'});}catch{}
 }
}
let clickNoticeRegistered=false;
function registerNoticeClick(){if(clickNoticeRegistered||!chrome.notifications?.onClicked)return;chrome.notifications.onClicked.addListener(async id=>{
 if(!id.startsWith('cm-alert-'))return;
 const chat=id.slice('cm-alert-'.length),prefs=await get(prefsKey)||{},row=Object.values(prefs).find(r=>r.chat===chat);
 if(row&&CMF4.route(row.url)?.chat===chat)await chrome.tabs.create({url:row.url});
});clickNoticeRegistered=true;}
registerNoticeClick();
chrome.permissions?.onAdded?.addListener(p=>{if(p.permissions?.includes('notifications')){registerNoticeClick();refreshBadge();}});
let badgeQueue=Promise.resolve();
function refreshBadge(){
 if(!chrome.action?.setBadgeText)return;
 badgeQueue=badgeQueue.catch(()=>{}).then(async()=>{const entries=(await alertList()).entries,n=entries.filter(x=>!x.read).length;await chrome.action.setBadgeText({text:n?String(Math.min(n,999)):''});await nativeNotices(entries);}).catch(()=>{});
}
chrome.storage.onChanged?.addListener((changes,area)=>{
 if(!['local','session'].includes(area))return;
 if(Object.keys(changes).some(k=>k===prefsKey||k===alertsReadKey||k.startsWith('cmF7Pilot-')||k.startsWith('cmF7Session-')||k.startsWith('cmF6PilotCancel-')||k.startsWith('cm046-report-')))refreshBadge();
});
chrome.runtime.onStartup?.addListener(()=>refreshBadge());
chrome.runtime.onInstalled?.addListener(()=>refreshBadge());
// Reconnect only the already selected logical chat in its original tab, with existing browser access.
async function reconnectTarget(m){
 if(m.explicit!==true||!validAlias(m.alias)||!validChat(m.chat))return err('RECONEXIÓN NO CONFIRMADA');
 const prefs=await get(prefsKey)||{},ts=await aliases(),old=Object.hasOwn(ts,m.alias)?ts[m.alias]:null;
 if(!Object.hasOwn(prefs,m.alias)||prefs[m.alias].chat!==m.chat)return err('DESTINO CAMBIÓ');
 if(!old||old.chat!==m.chat)return err('ABRÍ EL CHAT ORIGINAL Y PULSÁ REGISTRAR / RECONECTAR');
 if(await verifyTarget(old))return err('CONEXIÓN VERIFICADA');
 await pausePilot({explicit:true,chat:m.chat});
 return indexTxn(async()=>{
  const current=await get(prefsKey)||{},targets=await aliases(),t=Object.hasOwn(targets,m.alias)?targets[m.alias]:null;
  if(!Object.hasOwn(current,m.alias)||current[m.alias].chat!==m.chat||!t||t.chat!==m.chat||t.tabId!==old.tabId||t.documentId!==old.documentId)return err('DESTINO CAMBIÓ');
  if(locks.has(t.tabId)||pilotQueues.has(m.chat))return err('OPERACIÓN EN CURSO; VOLVÉ A COMPROBAR');
  locks.add(t.tabId);
  try{
   let tab;try{tab=await chrome.tabs.get(t.tabId);}catch{return err('PESTAÑA CERRADA; ABRÍ EL CHAT ORIGINAL Y RECONECTÁ');}
   if(tab.discarded===true)return err('PESTAÑA DESCARGADA; ABRILA Y ESPERÁ QUE CARGUE');
   if(tab.url!==t.url||CMF4.route(tab.url)?.chat!==m.chat)return err('CHAT CAMBIÓ O ACCESO REVOCADO; ABRÍ EL CHAT ORIGINAL');
   const doc=await probeDocument(tab);if(!doc)return err('DOCUMENTO NO DISPONIBLE');
   const [res]=await boundedProbe(chrome.scripting.executeScript({target:{tabId:tab.id,documentIds:[doc]},files:['profiles.js','engine.js'],world:'ISOLATED'}));
   const entry={...t,documentId:doc};if(res?.frameId!==0||res.documentId!==doc||!await verifyTarget(entry))return err('DOCUMENTO CAMBIÓ');
   await chrome.storage.session.set({[targetKey]:{...targets,[m.alias]:entry}});
   return err('RECONECTADO; REVISÁ EL CHAT ANTES DE REANUDAR');
  }catch{return err('NO SE PUDO RECONECTAR; ABRÍ EL CHAT ORIGINAL Y RECONECTÁ');}finally{locks.delete(t.tabId);}
 });
}
async function reconnectAll(m){
 if(m.explicit!==true)return err('RECONEXIÓN NO CONFIRMADA');
 const rows=(await listTargets()).targets,results=[];
 for(const row of rows){try{const r=await reconnectTarget({alias:row.alias,chat:row.chat,explicit:true});results.push({alias:row.alias,chat:row.chat,status:r.status});}catch{results.push({alias:row.alias,chat:row.chat,status:'NO SE PUDO CONFIRMAR'});}}
 return {results};
}
async function listTargets(){const targets=await aliases(),prefs=await get(prefsKey)||{};return {targets:Object.entries(prefs).map(([alias,p])=>({alias,chat:p.chat,url:p.url,message:p.message,expected:p.expected,cfg:p.cfg,auto:p.auto||{delayMs:10000,limit:2},registered:!!(Object.hasOwn(targets,alias)&&targets[alias].chat===p.chat)}))};}
async function latestTarget(m){
 if(!validAlias(m.alias))return err('DESTINO NO ADMITIDO');
 const prefs=await get(prefsKey)||{};if(!Object.hasOwn(prefs,m.alias)||prefs[m.alias].chat!==m.chat)return err('DESTINO NO REGISTRADO O CAMBIÓ');
 const idx=await get(indexKey)||[];
 for(const item of idx.slice().reverse()){const j=await get(jobKey(item.id));if(j?.chat!==prefs[m.alias].chat)continue;const r=await get(reportKey(item.id));if(r)return {job:{id:j.id,challenge:j.challenge,date:j.date},report:{...r,active:false,archived:true}};}
 return err('SIN INFORME GUARDADO');
}
async function saveTarget(m){
 if(!validAlias(m.alias)||m.explicit!==true||typeof m.text!=='string'||!m.text.trim()||!CMF4.states.includes(m.expected))return err('AJUSTES INVÁLIDOS');
 const cfg=CMF4.config(m.cfg||{});if(m.auto!==undefined&&!CMF4.validAuto(m.auto))return err('AJUSTES AUTOMÁTICOS INVÁLIDOS');
 return indexTxn(async()=>{const prefs=await get(prefsKey)||{};if(!Object.hasOwn(prefs,m.alias)||prefs[m.alias].chat!==m.chat)return err('DESTINO NO REGISTRADO O CAMBIÓ');await db.set({[prefsKey]:{...prefs,[m.alias]:{...prefs[m.alias],message:m.text,expected:m.expected,cfg,...(m.auto?{auto:{delayMs:m.auto.delayMs,limit:m.auto.limit}}:{})}}});return err('AJUSTES GUARDADOS');});
}
async function renameTarget(m){
 if(m.explicit!==true||!validAlias(m.alias)||!validAlias(m.name))return err('NOMBRE NO ADMITIDO');
 return indexTxn(async()=>{const prefs=await get(prefsKey)||{},ts=await aliases();
 if(!Object.hasOwn(prefs,m.alias)||prefs[m.alias].chat!==m.chat)return err('DESTINO CAMBIÓ');
 if(m.name===m.alias)return err('NOMBRE ACTUALIZADO');
 if(Object.hasOwn(prefs,m.name)||Object.hasOwn(ts,m.name))return err('ALIAS YA ASIGNADO');
 const t=Object.hasOwn(ts,m.alias)?ts[m.alias]:null;
 if(t&&locks.has(t.tabId))return err('OPERACIÓN EN CURSO');
 const nextPrefs={...prefs,[m.name]:prefs[m.alias]},nextTs={...ts};delete nextPrefs[m.alias];
 if(t){Object.defineProperty(nextTs,m.name,{value:t,enumerable:true,configurable:true,writable:true});delete nextTs[m.alias];}
 await db.set({[prefsKey]:nextPrefs});try{await chrome.storage.session.set({[targetKey]:nextTs});}catch{try{await db.set({[prefsKey]:prefs});}catch{}return err('NO SE PUDO CONFIRMAR EL RENOMBRADO; RECONECTÁ EL CHAT');}
 return err('NOMBRE ACTUALIZADO');});
}
async function forgetTarget(m){
 if(!validAlias(m.alias)||m.explicit!==true)return err('ACCIÓN NO CONFIRMADA');
 return indexTxn(async()=>{const targets=await aliases(),prefs=await get(prefsKey)||{};if(!Object.hasOwn(prefs,m.alias)||prefs[m.alias].chat!==m.chat)return err('DESTINO NO REGISTRADO O CAMBIÓ');const t=Object.hasOwn(targets,m.alias)?targets[m.alias]:null;
 if(t&&locks.has(t.tabId))return err('OPERACIÓN EN CURSO');
 if(t)locks.add(t.tabId);
 try{
 // A live observer must stop before its access is removed. Never clear a delivery latch.
 const idx=await get(indexKey)||[];
 for(const item of idx){const j=await get(jobKey(item.id));if(j?.chat!==m.chat)continue;const r=await get(reportKey(item.id));if(!r?.active)continue;
 if(!t||t.tabId!==j.tabId||t.documentId!==j.documentId)return err('OBSERVACIÓN ANTERIOR SIN CONFIRMAR; RECONECTÁ Y DETENELA');
 const tab=await verifyTarget(t);if(!tab)return err('NO SE PUDO CONFIRMAR LA DETENCIÓN');
 const out=await inject(tab,j,'stop');if(out.active||out.status==='SIN OBSERVACIÓN VIVA')return err('NO SE PUDO CONFIRMAR LA DETENCIÓN');}
 delete targets[m.alias];delete prefs[m.alias];await chrome.storage.session.set({[targetKey]:targets});await db.set({[prefsKey]:prefs});return err('ACCESO RETIRADO');
 }finally{if(t)locks.delete(t.tabId);}});
}
async function registerTarget(m){
 if(m.explicit!==true||!validAlias(m.alias)||!Number.isInteger(m.tabId))return err('REGISTRO NO AUTORIZADO');
 const tab=await chrome.tabs.get(m.tabId);const route=CMF4.route(tab.url);
 if(!route?.chat)return err('CHAT SIN IDENTIDAD O SIN ACCESO; ABRÍ UNA CONVERSACIÓN EXISTENTE');
 if(tab.url!==m.url)return err('LA DIRECCIÓN DEL CHAT CAMBIÓ; VOLVÉ A ABRIR EL POPUP');
 if(tab.discarded===true)return err('PESTAÑA DESCARGADA DE MEMORIA POR EL NAVEGADOR; ABRILA PARA CARGARLA');
 if(locks.has(tab.id))return err('OPERACIÓN EN CURSO EN ESTA PESTAÑA');
 locks.add(tab.id);
 try{
 const doc=await probeDocument(tab);
 if(!doc)return err('DOCUMENTO NO DISPONIBLE');
 const [res]=await boundedProbe(chrome.scripting.executeScript({target:{tabId:tab.id,documentIds:[doc]},files:['profiles.js','engine.js'],world:'ISOLATED'}));
 if(res?.frameId!==0||res.documentId!==doc)return err('DOCUMENTO CAMBIÓ');
 const entry={tabId:tab.id,documentId:doc,url:tab.url,chat:route.chat};
 if(!await verifyTarget(entry))return err('DESTINO CAMBIÓ');
 return await indexTxn(async()=>{const targets=await aliases(),prefs=await get(prefsKey)||{};const prior=Object.hasOwn(targets,m.alias)?targets[m.alias]:null,existing=Object.hasOwn(prefs,m.alias)?prefs[m.alias]:null;
 if((prior&&prior.chat!==entry.chat)||(existing&&existing.chat!==entry.chat))return err('ALIAS YA ASIGNADO');
 if(prior&&prior.tabId!==entry.tabId&&await verifyTarget(prior))return err('DESTINO YA REGISTRADO EN OTRA PESTAÑA');
 if(Object.entries(targets).some(([a,t])=>a!==m.alias&&(t.chat===entry.chat||t.tabId===entry.tabId)&&!(t.chat===entry.chat&&!Object.hasOwn(prefs,a)&&existing?.chat===entry.chat))||Object.entries(prefs).some(([a,t])=>a!==m.alias&&t.chat===entry.chat))return err('DESTINO DUPLICADO');
 if(!await verifyTarget(entry))return err('DESTINO CAMBIÓ O ACCESO REVOCADO');
 // Revalidation never deletes a previous delivery latch; only settings persist on disk.
 await db.set({[prefsKey]:{...prefs,[m.alias]:{chat:entry.chat,url:entry.url,message:existing?.message||'Continuá',expected:existing?.expected||'READY',cfg:existing?.cfg||CMF4.config(await get('cm046Config')||{}),auto:existing?.auto||{delayMs:10000,limit:2}}}});
 const next={...targets,[m.alias]:entry};for(const [a,t] of Object.entries(targets))if(a!==m.alias&&t.chat===entry.chat&&!Object.hasOwn(prefs,a)&&existing?.chat===entry.chat)delete next[a];await chrome.storage.session.set({[targetKey]:next});return {status:'REGISTRADA',alias:m.alias};});
 }catch(e){return err(e?.message==='DOCUMENT_TIMEOUT'?'EL DOCUMENTO NO RESPONDE; POSIBLE SUSPENSIÓN REAL DEL NAVEGADOR':'NO SE PUDO REGISTRAR: VERIFICÁ EL ACCESO DE LA EXTENSIÓN A ESTE CHAT');}finally{locks.delete(tab.id);}
}
async function reconcileTarget(m,t,tab){
 if(m.humanVerified!==true||locks.has(tab.id))return err('CONCILIACIÓN NO CONFIRMADA');
 locks.add(tab.id);
 try{const ts=await aliases(),current=Object.hasOwn(ts,m.alias)?ts[m.alias]:null;if(!current||current.chat!==t.chat||current.tabId!==t.tabId||current.documentId!==t.documentId)return err('DESTINO CAMBIÓ');const j=await currentJob(tab.id);const r=j?await status(tab,j):null;if(r?.active)return err('OBSERVACIÓN ACTIVA');
 const idx=await get(indexKey)||[];for(const item of idx){if(item.mode!=='send')continue;const prior=await get(jobKey(item.id));if(prior?.chat!==t.chat)continue;const saved=await get(reportKey(item.id));if(!saved||saved.active||uncertain.includes(saved.delivery)){
 // A stale document is not proof of delivery. Only a new explicit human verification clears uncertainty.
 await db.set({['cm046-cancel-'+item.id]:true});
 if(prior.documentId===t.documentId){try{const out=await inject(tab,prior,'stop');if(out.active)return err('OBSERVACIÓN ACTIVA');}catch{return err('NO SE PUDO CONFIRMAR LA DETENCIÓN');}}
 await db.set({[reportKey(item.id)]:{...(await get(reportKey(item.id))||saved||{}),active:false,delivery:'RECONCILED',status:'REVISADA MANUALMENTE'}});
 }}
 await db.remove('cm046-latch-'+tab.id);return err('ENTREGA CONCILIADA');
 }finally{locks.delete(tab.id);}
}
async function dispatch(m,pilot=null){
 if(!m||typeof m.type!=='string')return err('ACCIÓN NO ADMITIDA');
 if(!pilot){
  if(m.type==='pilotStart'){if(!validChat(m.chat))return err('DESTINO NO ADMITIDO');const e=epoch(m.chat);return pilotTxn(m.chat,()=>startPilot(m,e));}
  if(m.type==='pilotStatus')return validChat(m.chat)?pilotView(m.chat):{sessions:await Promise.all((await knownChats()).map(pilotView))};
  if(m.type==='pilotPause')return pausePilot(m);
  if(m.type==='pilotPauseAll')return pauseAll(m);
  if(m.type==='renameTarget')return renameTarget(m);
  if(['sendTarget','observeTarget','stopTarget','forgetTarget','registerTarget','reconcileTarget','saveTarget'].includes(m.type)){
   const chat=m.type==='registerTarget'?CMF4.route(m.url)?.chat:m.chat;
   const running=await currentPilot(chat);
   if(pilotQueues.has(chat)||running?.active&&await enabledPilot(running)){
    await pausePilot({explicit:true,chat,token:running?.token});
    return err('PILOTO PAUSADO; REPETÍ LA ACCIÓN MANUAL SI CORRESPONDE');
   }
  }
 }
 if(['listProjects','createProject','renameProject','attachProject','replaceProjectChat'].includes(m.type))return projectAction(m);
 if(['targetNews','generalNews'].includes(m.type))return operationalNews({...m,allVersions:false});
 if(m.type==='ackNews')return acknowledgeNews(m);
 if(m.type==='listAlerts'){refreshBadge();return alertList();}
 if(m.type==='ackAlerts')return acknowledgeAlerts(m);
 if(m.type==='reconnectTarget')return reconnectTarget(m);
 if(m.type==='reconnectAll')return reconnectAll(m);
 if(m.type==='listTargets')return listTargets();
 if(m.type==='latestTarget')return latestTarget(m);
 if(m.type==='saveTarget')return saveTarget(m);
 if(m.type==='forgetTarget')return forgetTarget(m);
 if(m.type==='registerTarget')return registerTarget(m);
 let registered=null;
 if(['sendTarget','observeTarget','statusTarget','stopTarget','reconcileTarget'].includes(m.type)){
  if(!validAlias(m.alias))return err('DESTINO NO ADMITIDO');
  const targets=await aliases(),prefs=await get(prefsKey)||{};registered=Object.hasOwn(targets,m.alias)?targets[m.alias]:null;
  if(registered&&registered.chat!==m.chat)return err('DESTINO CAMBIÓ');
  if(!Object.hasOwn(prefs,m.alias)||prefs[m.alias].chat!==m.chat)return err('DESTINO CAMBIÓ');
  const tab=await verifyTarget(registered);if(!tab)return err('DESTINO CAMBIÓ O NO REGISTRADO');
  if(m.type==='reconcileTarget')return reconcileTarget(m,registered,tab);
  if(m.type==='sendTarget'&&(m.explicit!==true||typeof m.text!=='string'||!m.text.trim()))return err('ORDEN NO AUTORIZADA O TEXTO VACÍO');
  if(m.type==='observeTarget'&&m.explicit!==true)return err('OBSERVACIÓN NO AUTORIZADA');
  m={...m,type:{sendTarget:'send',observeTarget:'observe',statusTarget:'status',stopTarget:'stop'}[m.type],tabId:tab.id,url:tab.url,expected:m.expected||'READY'};
 }
 if(['send','observe','status','stop'].includes(m.type)&&!registered)return err('DESTINO NO REGISTRADO');
 // Do not expose the old generic send/check/calibration or cleanup surface in the offline core.
 if(!['send','observe','status','stop','history','report'].includes(m.type))return err('ACCIÓN NO ADMITIDA');
 if(m.type==='history'){const idx=await get(indexKey)||[];return {index:idx,oldManual:await get('cm044History')||[],oldObservers:await get('cm045History')||[]};}
 if(m.type==='report')return await get(reportKey(m.id))||err('SIN RESULTADO');
 if(m.type==='deleteHistory')return indexTxn(async()=>{const idx=await get(indexKey)||[];const remove=[];for(const j of idx){const r=await get(reportKey(j.id));if(!r?.active&&!['UNCERTAIN','RESERVED','ATTEMPTED'].includes(r?.delivery)){remove.push(jobKey(j.id),reportKey(j.id));}}await db.remove(remove);const deleted=new Set(remove);await db.set({[indexKey]:idx.filter(j=>!deleted.has(jobKey(j.id)))});return err('HISTORIAL ARCHIVADO BORRADO');});
 const tab=await chrome.tabs.get(m.tabId);if(!CMF4.route(tab.url)||tab.url!==m.url)return err('DESTINO CAMBIÓ O NO ADMITIDO');
 if(locks.has(tab.id)){if(m.type==='stop')return err('OPERACIÓN EN CURSO; DETENÉ LA GENERACIÓN DESDE EL CHAT SI ES NECESARIO');return err('OPERACIÓN EN CURSO');}locks.add(tab.id);
 try{
  const currentTargets=await aliases(),currentPrefs=await get(prefsKey)||{},current=Object.hasOwn(currentTargets,m.alias)?currentTargets[m.alias]:null;
  if(!Object.hasOwn(currentPrefs,m.alias)||currentPrefs[m.alias].chat!==m.chat)return err('DESTINO CAMBIÓ O NO REGISTRADO');
  if(!current||current.chat!==registered.chat||current.tabId!==registered.tabId||current.documentId!==registered.documentId||current.url!==registered.url)return err('DESTINO CAMBIÓ O NO REGISTRADO');
  let j=await currentJob(tab.id);if(j&&(j.chat!==registered.chat||j.documentId!==registered.documentId))j=null;let r=j?await status(tab,j):null;
  if(m.type==='status')return {job:j,report:r?(r.active?r:{...r,archived:true}):err('SIN PRUEBA')};
  if(m.type==='calibrate'&&!['editorId','composerId','sendTestId','sendLabel','stopTestId','stopLabel','paragraphComponent'].includes(m.kind))return err('TIPO NO ADMITIDO');if(m.type==='calibrate')await db.remove('cm046Calibration');if(m.type==='scan'||m.type==='calibrate'||m.type==='cancelCalibration')return await inject(tab,null,m.type,{cfg:CMF4.config(m.cfg||{}),kind:m.kind});
  if(m.type==='stop'){if(!j)return err('SIN PRUEBA');if(!r?.active)return r;const out=await inject(tab,j,'stop');return out;}
    if(m.type==='check'){if(!j)return err('PREPARÁ UNA PRUEBA');const route=CMF4.route(tab.url);if(j.chat&&j.chat!==route.chat)return err('PREPARÁ UNA PRUEBA EN ESTE CHAT');const out=await inject(tab,{...j,documentId:null},'check',j);if(!j.chat&&route.chat&&out.match){j.chat=route.chat;await db.set({[jobKey(j.id)]:j});}if(j.mode==='manual')await archive(j,{...out,delivery:'MANUAL'});else if(!r?.active){const prev=await get(reportKey(j.id));await archive(j,{...prev,manualCheck:out});}return out;}
  if(!['send','observe','manual'].includes(m.type)||!CMF4.states.includes(m.expected))return err('ACCIÓN NO ADMITIDA');
  if(r?.active){if(m.type==='send')return err('HAY UNA OBSERVACIÓN ACTIVA; DETENELA O ESPERÁ SU RESULTADO');try{r=await inject(tab,j,'stop');if(r.active)return err('NO SE PUDO REEMPLAZAR LA OBSERVACIÓN');}catch{return err('NO SE PUDO DETENER LA OBSERVACIÓN ANTERIOR');}}
  if(j&&uncertain.includes(r?.delivery)){if(m.type==='send')return err('ENTREGA ANTERIOR INCIERTA; REVISÁ EL CHAT Y PULSÁ CONCILIAR');}
  // Manual observation remains available, but must not erase a pending send latch.
  if(m.type==='send'){if(!registered||m.explicit!==true)return err('ORDEN NO AUTORIZADA');const latch=await get('cm046-latch-'+tab.id);if(latch){const lr=await get(reportKey(latch));if(!lr||uncertain.includes(lr.delivery))return err('ENTREGA ANTERIOR INCIERTA; REVISÁ Y CONCILIÁ');}}
  j={tabId:tab.id,id:CMF4.id('OBS'),challenge:CMF4.id('SYNTH'),expected:m.expected,cfg:CMF4.config(m.cfg||{}),mode:m.type,chat:CMF4.route(tab.url).chat,date:new Date().toISOString(),documentId:registered?.documentId||null};
  const initial={...err('PREPARADA'),active:m.type!=='manual',delivery:m.type==='send'?'RESERVED':'MANUAL'};const reserved=await indexTxn(async()=>{const idx=await get(indexKey)||[];if(m.type==='send'&&j.chat){for(const item of idx){if(item.mode!=='send')continue;const prior=await get(jobKey(item.id));if(prior?.chat!==j.chat)continue;const pr=await get(reportKey(item.id));if(!pr||pr.active||uncertain.includes(pr.delivery))return false;}}let pilotWrite={};if(pilot){const rec=await pilotReservation(pilot,j,registered);if(!rec)return false;pilotWrite={[pilotKey(j.chat)]:rec};pilot={...pilot,limit:rec.limit,delayMs:rec.delayMs};}await db.set({...pilotWrite,[tabKey(tab.id)]:j.id,[jobKey(j.id)]:j,[reportKey(j.id)]:initial,[indexKey]:[...idx,{id:j.id,date:j.date,expected:j.expected,mode:j.mode}],...(m.type==='send'?{['cm046-latch-'+tab.id]:j.id}:{})});return true;});if(!reserved)return err('ESTE CHAT YA TIENE UNA PRUEBA ACTIVA O INCIERTA; REVISÁ SU INFORME');
  if(m.type==='manual')return {job:j,report:initial};
  try{const out=await inject(tab,j,'start',{...j,text:m.type==='send'?m.text:undefined,...(pilot?{pilot:{token:pilot.token,attempt:pilot.attempt,source:pilot.source,limit:pilot.limit,delayMs:pilot.delayMs}}:{})});if(!out.active){const saved=await get(reportKey(j.id));if(!saved||saved.active)await archive(j,{...out,delivery:out.delivery||'NOT_SENT'});}return {job:j,report:out};}catch{const saved=await get(reportKey(j.id));return {job:j,report:{...saved,status:'NO SE PUDO CONFIRMAR EL ARRANQUE; CONSULTÁ RESULTADO',active:false}};}
 }finally{locks.delete(tab.id);}
}

// Single supervised pilot; no background keepalive or catch-up. Local durable journal,
// session capability cleared by browser restart; only a live document can request a due send.
const pilotKey=c=>'cmF7Pilot-'+c,pilotSession=c=>'cmF7Session-'+c,cancelKey=t=>'cmF6PilotCancel-'+t;
const pilotQueues=new Map(),epochs=new Map(),pausing=new Map();let globalEpoch=0,globalPausing=0;
const validChat=c=>typeof c==='string'&&/^[A-Za-z0-9_-]+$/.test(c);
const epoch=c=>[globalEpoch,epochs.get(c)||0];
const unchanged=(c,e)=>!globalPausing&&!pausing.get(c)&&e[0]===globalEpoch&&e[1]===(epochs.get(c)||0);
const pilotTxn=(c,fn)=>{const p=(pilotQueues.get(c)||Promise.resolve()).catch(()=>{}).then(fn);pilotQueues.set(c,p);p.finally(()=>{if(pilotQueues.get(c)===p)pilotQueues.delete(c);}).catch(()=>{});return p;};
const currentPilot=c=>validChat(c)?get(pilotKey(c)):null;
const aliasFor=async chat=>Object.entries(await aliases()).find(([,t])=>t.chat===chat)?.[0]||null;
const knownChats=async()=>[...new Set(Object.values(await get(prefsKey)||{}).map(t=>t.chat).filter(validChat))];
async function sessionMatches(p){if(!p)return false;const k=pilotSession(p.chat),s=(await chrome.storage.session.get(k))[k];return !!p&&s?.token===p.token&&s?.documentId===p.documentId&&s?.tabId===p.tabId&&s?.chat===p.chat;}
async function enabledPilot(p){return !!p?.active&&!globalPausing&&!pausing.get(p.chat)&&await sessionMatches(p)&&!await get(cancelKey(p.token));}
const bindMatches=(p,t)=>!!t&&p.chat===t.chat&&p.tabId===t.tabId&&p.documentId===t.documentId&&p.url===t.url;
async function pilotView(chat){const p=await currentPilot(chat);if(!p)return {status:'PILOTO DESACTIVADO',active:false,attempt:0};const enabled=await enabledPilot(p);return {status:enabled?(p.stage==='COUNTDOWN'?'ESPERA DE '+(p.delayMs/1000)+' S':p.phase):p.active?'PILOTO DETENIDO O SESIÓN PERDIDA':p.phase,active:enabled,attempt:p.attempt,limit:p.limit,delayMs:p.delayMs,chat:p.chat,alias:await aliasFor(p.chat)||p.alias,reason:p.reason||null};}
async function cancelCurrent(chat,token){
 const p=await currentPilot(chat);if(!p?.active||token&&token!==p.token)return pilotView(chat);
 await db.set({[cancelKey(p.token)]:true});await chrome.storage.session.remove(pilotSession(chat));
 try{const t={tabId:p.tabId,documentId:p.documentId,url:p.url,chat:p.chat};const tab=await verifyTarget(t);if(tab)await inject(tab,{id:p.job,documentId:p.documentId},'pilotStop',{token:p.token});}catch{}
 return {status:'PILOTO PAUSADO; REVISÁ SI HABÍA UN ENVÍO EN CURSO',active:false,attempt:p.attempt,alias:p.alias,chat};
}
async function pausePilot(m){
 if(m.explicit!==true||!validChat(m.chat))return err('PAUSA NO CONFIRMADA');
 const c=m.chat;epochs.set(c,(epochs.get(c)||0)+1);pausing.set(c,(pausing.get(c)||0)+1);
 try{return await cancelCurrent(c,m.token);}finally{const n=pausing.get(c)-1;if(n)pausing.set(c,n);else pausing.delete(c);}
}
async function pauseAll(m){
 if(m.explicit!==true)return err('PAUSA NO CONFIRMADA');
 globalEpoch++;globalPausing++;
 try{const chats=await knownChats();await Promise.all(chats.map(c=>pausePilot({explicit:true,chat:c})));return err('TODOS LOS PILOTOS PAUSADOS');}finally{globalPausing--;}
}
function validTemplate(text){return typeof text==='string'&&text.trim()&&text.includes('[[CM:READY:{{CM_NONCE}}]]');}
async function startPilot(m,epoch){
 if(!unchanged(m.chat,epoch))return err('PILOTO PAUSADO');
 if(m.explicit!==true||m.supervised!==true||!validAlias(m.alias)||!validTemplate(m.text)||(m.seedText!==undefined&&!validTemplate(m.seedText))||!CMF4.validAuto(m.auto))return err('PILOTO NO AUTORIZADO O FALTA MARCADOR');
 const old=await currentPilot(m.chat);if(old&&await enabledPilot(old))return err('YA HAY UN PILOTO ACTIVO');
 const ts=await aliases(),t=Object.hasOwn(ts,m.alias)?ts[m.alias]:null;if(!t||t.chat!==m.chat||!await verifyTarget(t)||!unchanged(m.chat,epoch))return err('DESTINO CAMBIÓ O NO REGISTRADO');
 const token=CMF4.id('PILOT'),p={...t,alias:m.alias,token,active:true,phase:'STARTING',attempt:0,source:'',job:'',cfg:CMF4.config(m.cfg||{}),message:m.text,limit:m.auto.limit,delayMs:m.auto.delayMs};
 await db.set({[pilotKey(p.chat)]:p});await chrome.storage.session.set({[pilotSession(p.chat)]:{token,tabId:t.tabId,documentId:t.documentId,chat:t.chat}});
 if(!unchanged(p.chat,epoch)||!await enabledPilot(p)){await stopPilotRecord(p.chat,token,'PAUSE_DURING_START');return err('PILOTO PAUSADO');}
 const r=await dispatch({type:'sendTarget',alias:p.alias,chat:p.chat,text:m.seedText??p.message,expected:'READY',cfg:p.cfg,explicit:true},{token,attempt:0,source:''});
 if(!r?.job||!r.report?.active){await stopPilotRecord(p.chat,token,r?.report?.status==='PILOTO INVÁLIDO'?'SEED_INVALID_PROTOCOL':'SEED_NOT_CONFIRMED');return r;}
 return r;
}
async function stopPilotRecord(chat,token,reason){
 const p=await currentPilot(chat);if(p?.token!==token)return;
 if(await get(cancelKey(token))&&reason==='LIMIT')reason='PAUSED';
 await db.set({[cancelKey(token)]:true,[pilotKey(chat)]:{...p,active:false,phase:reason==='LIMIT'?'PILOTO COMPLETADO':'PILOTO DETENIDO',reason}});
 await chrome.storage.session.remove(pilotSession(chat));
}
async function pilotReservation(ctx,j,t){
 const p=await currentPilot(j.chat);if(!await enabledPilot(p)||p.token!==ctx.token||!bindMatches(p,t))return null;
 if(ctx.attempt===0){if(p.phase!=='STARTING'||p.job!==''||ctx.source!=='')return null;}
 else if(p.phase!=='WATCHING'||p.job!==ctx.source||ctx.attempt!==p.attempt+1||ctx.attempt>p.limit)return null;
 return {...p,phase:'WATCHING',stage:'GENERATION',attempt:ctx.attempt,source:ctx.source,job:j.id};
}
function goodPilotReport(r){
 const c=r?.captured,s=c?.closeSignal;return r?.status==='RESULTADO GUARDADO'&&r.active===false&&r.archived!==true&&r.state==='READY'&&r.expectedMatch===true&&r.match===true&&r.delivery==='MARKER_RECEIVED'&&r.interrupted===false&&r.gaps===0&&r.storageError===false&&r.ambiguous===false&&r.earlyMarker===false&&r.observedGeneration===true&&r.observedStopDisappearance===true&&c?.state==='READY'&&c.expectedMatch===true&&c.match===true&&c.ambiguous===false&&c.correlationCandidate===true&&c.continuityUncertain===false&&c.scope===true&&c.stop===0&&c.block===0&&c.busy===0&&s?.candidate===true&&s.variant==='ROLLOUT'&&s.owner===true&&s.freshUnit===true&&s.freshTurn===true&&s.lastAnswer===true&&s.freshCopy===true&&s.copyCount===1&&s.ordered===true&&s.footerWhileGenerating===false;
}
async function pilotEvent(m,s){
 const chat=CMF4.route(s.url)?.chat,p=await currentPilot(chat);
 if(!await enabledPilot(p)||p.token!==m.token||p.job!==m.job||s.tab?.id!==p.tabId||s.documentId!==p.documentId||s.frameId!==0||s.url!==p.url)return {accepted:false};
 if(m.type==='pilotCaptured'){await db.set({[pilotKey(p.chat)]:{...p,stage:'COUNTDOWN'}});return {accepted:true};}
 if(m.type==='pilotEnded'){
  const reasons=new Set(['HUMAN','PAGEHIDE','OFFLINE','FREEZE','DOM_CHANGED','MARKER_CHANGED','CONTROL_CHANGED','STRUCTURE_CHANGED','GAP','PREFLIGHT','STOP','CANCELADA POR USUARIO','CANCELADA POR INTERVENCIÓN','BLOQUEO VISIBLE','OBSERVACIÓN INTERRUMPIDA','DOCUMENTO O CHAT CAMBIÓ','SIN CONEXIÓN','SUSPENSIÓN','ERROR DE OBSERVACIÓN','FIN APARENTE SIN MARCADOR','RESULTADO GUARDADO','NO ENVIADO','ENTREGA INCIERTA','STORAGE_ERROR','PILOTO PAUSADO']);
  let reason=reasons.has(m.reason)?m.reason:'DOCUMENT_STOP';
  if(p.attempt===p.limit&&m.reason==='LIMIT'){const t={tabId:p.tabId,documentId:p.documentId,url:p.url,chat:p.chat};const tab=await verifyTarget(t);const j=tab&&await currentJob(tab.id);if(j?.id===p.job){try{if(goodPilotReport(await inject(tab,j,'read')))reason='LIMIT';}catch{}}}
  await stopPilotRecord(p.chat,p.token,reason);return {accepted:true};
 }
 if(m.type!=='pilotDue'||p.attempt>=p.limit||p.phase!=='WATCHING')return {accepted:false};
 const targets=await aliases(),alias=Object.keys(targets).find(a=>targets[a].chat===p.chat),t=alias?targets[alias]:null;const tab=bindMatches(p,t)?await verifyTarget(t):null;
 if(!tab){await stopPilotRecord(p.chat,p.token,'DESTINATION_LOST');return {accepted:false};}
 const j=await currentJob(tab.id);if(!j||j.id!==p.job||j.documentId!==p.documentId){await stopPilotRecord(p.chat,p.token,'JOB_CHANGED');return {accepted:false};}
 let live;try{live=await inject(tab,j,'pilotRead',{id:j.id,token:p.token});}catch{}
 if(!live?.valid||!live.due||!goodPilotReport(live.report)||!await enabledPilot(p)){await stopPilotRecord(p.chat,p.token,'PREFLIGHT');return {accepted:false};}
 const r=await dispatch({type:'sendTarget',alias,chat:p.chat,text:p.message,expected:'READY',cfg:p.cfg,explicit:true},{token:p.token,attempt:p.attempt+1,source:p.job});
 if(!r?.job||!r.report?.active){await stopPilotRecord(p.chat,p.token,'CONTINUATION_NOT_CONFIRMED');return {accepted:false};}
 return {accepted:true};
}

chrome.runtime.onMessage.addListener((m,s,reply)=>{
 if(['pilotDue','pilotEnded','pilotCaptured'].includes(m?.type)&&s.tab&&s.frameId===0&&s.documentId){pilotTxn(CMF4.route(s.url)?.chat,()=>pilotEvent(m,s)).then(reply,()=>reply({accepted:false}));return true;}
 if(s.url!==chrome.runtime.getURL('popup.html')||(s.id&&chrome.runtime.id&&s.id!==chrome.runtime.id))return false;
 if(['pilotDue','pilotEnded','pilotCaptured'].includes(m?.type))return false;
 dispatch(m).then(reply,()=>reply(err('ERROR DE OPERACIÓN; REVISÁ EL RESULTADO')));return true;
});
