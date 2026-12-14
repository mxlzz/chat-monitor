// Personal explicit-order candidate. No auto-send or network calls.
importScripts('profiles.js','alert-audio.js','lineage-contract.js','lineage-storage.js','tab-catalog.js','session-authority.js');
const tabCatalog=CMTabCatalog.create(chrome,CMF4.route);
// All mutations enter through an explicit popup action. Durable intent precedes injection.
const db=chrome.storage.local,locks=new Set(),indexKey='cm046Index',tabKey=id=>'cm046-tab-'+id,reportKey=id=>'cm046-report-'+id,jobKey=id=>'cm046-job-'+id;
const get=async k=>(await db.get(k))[k];let indexQueue=Promise.resolve();const indexTxn=fn=>{const p=indexQueue.catch(()=>{}).then(fn);indexQueue=p;return p;};
const err=status=>({status,active:false,author:'UNKNOWN',terminal:'UNKNOWN',maySend:false});
const diagnosticKey='cmTechnicalLogV1';let diagnosticQueue=Promise.resolve(),diagnosticWriteFailures=0;
function recordDiagnostic(action,code,chat,elapsed,report){
 const e=CMF4.diagnostic.event(action,code,chat,Date.now(),elapsed,report);if(!e)return;
 diagnosticQueue=diagnosticQueue.catch(()=>{}).then(async()=>{try{const old=await get(diagnosticKey);await db.set({[diagnosticKey]:CMF4.diagnostic.append(old,e)});}catch{diagnosticWriteFailures++;}});return diagnosticQueue;
}
async function exportDiagnostic(m){if(m.explicit!==true||![0,1,24,168].includes(m.hours)||typeof m.failures!=='boolean')return err('DIAGNÓSTICO NO CONFIRMADO');await diagnosticQueue;const ua=typeof navigator!=='undefined'?navigator.userAgent||'':'',edge=ua.match(/Edg\/(\d+)/),chromeVersion=ua.match(/Chrome\/(\d+)/);return {diagnostic:CMF4.diagnostic.exportLog(await get(diagnosticKey),{now:Date.now(),hours:m.hours,failures:m.failures,version:chrome.runtime.getManifest?.().version||'',browser:edge?'Edge '+edge[1]:chromeVersion?'Chrome '+chromeVersion[1]:'',writeFailures:diagnosticWriteFailures})};}

async function inject(tab,job,action,args=job){
 const current=await chrome.tabs.get(tab.id);if(!CMF4.sameChat(current.url,tab.url))throw Error('DESTINO CAMBIÓ');
 let doc=job?.documentId;if(!doc){const [x]=await chrome.scripting.executeScript({target:{tabId:tab.id},files:['profiles.js','engine.js'],world:'ISOLATED'});if(x?.frameId!==0||!x.documentId)throw Error('DOCUMENTO NO DISPONIBLE');doc=x.documentId;if(job?.id){job.documentId=doc;await db.set({[jobKey(job.id)]:job});}}
 const [x]=await chrome.scripting.executeScript({target:{tabId:tab.id,documentIds:[doc]},world:'ISOLATED',func:(a,u,t)=>globalThis.CMF6Engine.run(a,u,t),args:[action,tab.url,args]});if(x?.frameId!==0||x.documentId!==doc||!x.result)throw Error('DOCUMENTO CAMBIÓ');return x.result;
}
async function currentJob(id){const j=await get(tabKey(id));return j?await get(jobKey(j)):null;}
async function archive(j,r){if(!j)return;await db.set({[reportKey(j.id)]:CMF4.compactReport(r)});}
async function status(tab,j){
 if(!j)return err('SIN PRUEBA');const saved=await get(reportKey(j.id));if(!saved?.active)return saved||err('SIN RESULTADO');
 try{const r=await boundedProbe(inject(tab,j,'read'));if(r.status==='DESTINO NO ADMITIDO'||r.status==='DOCUMENTO CAMBIÓ')return {...saved,active:true,storedActive:true,liveUnknown:true,status:'OBSERVACIÓN NO CONFIRMADA; COMPROBÁ CONEXIÓN',maySend:false};if(r.status!=='SIN OBSERVACIÓN VIVA'){const c=CMF4.route(tab.url);if(!j.chat&&c?.chat&&r.trace?.some(e=>e.event==='CHAT NUEVO ASOCIADO')){j.chat=c.chat;await db.set({[jobKey(j.id)]:j});}return r;}
  return {...saved,active:false,archived:true,status:'OBSERVACIÓN INTERRUMPIDA; INFORME GUARDADO',delivery:uncertain.includes(saved.delivery)?'UNCERTAIN':saved.delivery};
 }catch{return {...saved,active:true,storedActive:true,liveUnknown:true,status:'OBSERVACIÓN NO CONFIRMADA; COMPROBÁ CONEXIÓN',maySend:false};}
}

const targetKey='cmF4Targets';
const uncertain=['RESERVED','ATTEMPTED','UNCERTAIN','GENERATION_OBSERVED'];
const aliases=()=>chrome.storage.session.get(targetKey).then(v=>v[targetKey]||{});
function validAlias(a){return CMF4.validAlias(a);}
// A passive, bounded read-only probe. No activation, reload, wake or permission change.
// A late response cannot authorize an order or modify the registered target.
async function boundedProbe(promise){let timer;try{return await Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('DOCUMENT_TIMEOUT')),2500);})]);}finally{clearTimeout(timer);}}
async function probeDocument(tab,doc,bounded=true){
 const pending=chrome.scripting.executeScript({target:{tabId:tab.id,...(doc?{documentIds:[doc]}:{})},world:'ISOLATED',func:u=>{const a=new URL(location.href),b=new URL(u),id=x=>x.pathname.match(/^(?:\/g\/[A-Za-z0-9_-]+)?\/c\/([A-Za-z0-9_-]+)\/?$/)?.[1];return a.origin===b.origin&&!!id(a)&&id(a)===id(b);},args:[tab.url]});const [res]=await (bounded?boundedProbe(pending):pending);
 return res?.frameId===0&&res.result===true&&typeof res.documentId==='string'&&res.documentId&&(!doc||res.documentId===doc)?res.documentId:null;
}
async function dueProbe(t){if(!t)return {lost:true};try{const tab=await chrome.tabs.get(t.tabId);if(tab.url&&!CMF4.sameChat(tab.url,t.url)||tab.pendingUrl&&!CMF4.sameChat(tab.pendingUrl,t.url))return {lost:true};if(tab.discarded===true||!tab.url)return {pending:true};return await probeDocument(tab,t.documentId,true)?{tab}:{pending:true};}catch{return {pending:true};}}
async function verifyTarget(t,bounded=true){
 if(!t)return null;
 try{const tab=await chrome.tabs.get(t.tabId);if(!CMF4.sameChat(tab.url,t.url)||CMF4.route(tab.url)?.chat!==t.chat)return null;
 // Do not send into a genuinely suspended tab. Browser state and direct response
 // are independent: a successful probe demonstrates execution, not continuity.
 if(tab.discarded===true)return null;
 return await probeDocument(tab,t.documentId,bounded)?tab:null;}catch{return null;}
}
const defaultsKey='cmF9Defaults';
async function readDefaults(){const saved=await get(defaultsKey);return saved===undefined?{message:'Continuá',auto:{delayMs:10000,limit:50,periodic:{every:10,message:"Verificá si seguimos alineados con el objetivo central del proyecto o la investigación y si estamos logrando avances sustantivos. Evaluá si estamos sobrefragmentando el trabajo o los experimentos, y si podemos optimizar, agrupar o paralelizar tareas compatibles sin sacrificar calidad ni rigor. Ajustá el enfoque cuando corresponda y continuá con la estrategia más eficiente."}}}:CMF4.reusableDefaults(saved);}
async function saveDefaults(m){if(m.explicit!==true||typeof m.message!=='string'||!CMF4.validAuto(m.auto))return err('VALORES INICIALES INVÁLIDOS');try{await indexTxn(async()=>{const raw=await get(defaultsKey);let previous={};try{previous=CMF4.reusableDefaults(raw);}catch{}await db.set({[defaultsKey]:CMF4.reusableDefaults({message:m.message,auto:m.auto,cfg:m.cfg??previous.cfg,expected:m.expected??previous.expected})});});return err('VALORES INICIALES GUARDADOS');}catch{return err('VALORES INICIALES INVÁLIDOS');}}
const prefsKey='cmF4Preferences',projectsKey='cmF8Projects',newsReadKey='cmF8NewsRead',alertsReadKey='cmF8AlertsRead';
const handoffKey='cmC2Handoff';
const lineageKey='cmC2Lineage';
const handoffStore=()=>CMLineageStorage.adapter(CMLineage,db,chrome.storage.session);
const registry=(prefs,projects,existing)=>CMLineage.syncRegistry(prefs,projects,existing);
async function registryFor(prefs,projects){return registry(prefs,projects,await get(lineageKey));}
async function registryWrite(prefs,nextPrefs,projects){const state=projects??await projectsState();return registry(nextPrefs,state,await registryFor(prefs,state));}
const snapshotRegistries=new WeakMap();
function rowIdentity(data,prefs,chat){try{let lines=snapshotRegistries.get(data);if(!lines){lines=registry(prefs,data[projectsKey]||CMF4.projects.empty(),data[lineageKey]);snapshotRegistries.set(data,lines);}return CMLineage.membership(lines,chat);}catch{return {lineReview:true};}}
function rowRevision(data,prefs,v){return CMF4.settingsRevision({...v,...rowIdentity(data,prefs,v.chat)});}
const affected=(j,alias,chat)=>!!j&&([j.oldAlias,j.newAlias].includes(alias)||[j.oldChat,j.newChat].includes(chat));
const pendingHandoff=async(alias,chat)=>affected(await get(handoffKey),alias,chat);
const handoffPending=()=>err('RELEVO GUARDADO; RECONECTÁ LA CONVERSACIÓN SUCESORA PARA FINALIZAR');
async function projectsState(){const v=await get(projectsKey);if(v===undefined||v===null)return CMF4.projects.empty();if(v.version!==1||!Array.isArray(v.projects)||!Array.isArray(v.links))throw Error('PROYECTOS NO DISPONIBLES');return v;}
// The successor is independently registered. Only preferences and project metadata move.
function nativeProjectRoute(raw){if(typeof raw!=='string')return null;const r=CMF4.route(raw),m=raw.match(/^https:\/\/[^/]+\/g\/([A-Za-z0-9_-]+)\/c\/([A-Za-z0-9_-]+)\/?(?:[?#][^\s]*)?$/);return r&&m&&r.chat===m[2]?{project:m[1],chat:m[2]}:null;}
function transferableBalance(p){return p&&typeof p.token==='string'&&p.token&&Number.isSafeInteger(p.limit)&&Number.isSafeInteger(p.attempt)&&p.limit>=p.attempt&&p.attempt>=0?p.limit-p.attempt:null;}
// Logical progress is independent of the current document's lease and local attempt.
function logicalProgress(p,r){
 if(!Number.isSafeInteger(p?.attempt)||p.attempt<0||!Number.isSafeInteger(p.limit)||p.limit<p.attempt)return null;
 const seed=p.logicalSeed===true||p.logicalSeed===undefined&&!!p.resumeId,base=Number.isSafeInteger(p.logicalBase)&&p.logicalBase>=0?p.logicalBase:Math.max(0,(Number.isSafeInteger(p.periodicOffset)?p.periodicOffset:0)-(seed?1:0));
 const at=p.attempt+(seed?1:0),confirmed=!!p.job&&['GENERATION_OBSERVED','MARKER_RECEIVED'].includes(r?.delivery),done=base+Math.max(0,at-(at&&!confirmed?1:0));
 return {done,limit:Number.isSafeInteger(p.logicalLimit)?p.logicalLimit:base+p.limit+(seed?1:0),pending:!!(at&&!confirmed&&p.job&&!verifiedNotSent(r)),remaining:p.limit-p.attempt+(at&&verifiedNotSent(r)?1:0)+(seed&&!p.job?1:0)};
}
function savedResumeProgress(h){
 if(h?.progress&&Number.isSafeInteger(h.progress.done)&&Number.isSafeInteger(h.progress.limit))return h.progress;
 if(!Number.isSafeInteger(h?.attempt)||!Number.isSafeInteger(h.limit))return null;
 const offset=Number.isSafeInteger(h.periodicOffset)?h.periodicOffset:0;
 return {done:offset+h.attempt,limit:offset+h.limit,pending:false,remaining:h.remaining,legacy:true};
}
function rowProgress(v,data){
 const p=data[pilotKey(v.chat)],h=v.handoffResume;
 const lastSend=(data[indexKey]||[]).filter(i=>i.mode==='send'&&data[jobKey(i.id)]?.chat===v.chat).at(-1)?.id,oneLatest=h?.status==='reserved'&&!h.pilotToken&&h.reservedMessages===1&&h.job===lastSend;
 if(h&&(!p||p.resumeId===h.id&&h.status!=='reserved'||h.priorDestinationToken&&h.priorDestinationToken===p.token||oneLatest)&&savedResumeProgress(h)){
  const prior=savedResumeProgress(h),r=h.job?data[reportKey(h.job)]:null,one=h.status==='reserved'&&!h.pilotToken&&h.reservedMessages===1;
  return {...prior,done:prior.done+(one&&['GENERATION_OBSERVED','MARKER_RECEIVED'].includes(r?.delivery)?1:0),pending:one?!verifiedNotSent(r)&&!['GENERATION_OBSERVED','MARKER_RECEIVED'].includes(r?.delivery):h.migrationReview===true&&data[reportKey(h.migrationJob)]?.delivery==='RECONCILED'?false:prior.pending,remaining:one?(verifiedNotSent(r)?1:0):prior.remaining};
 }
 return p?logicalProgress(p,p.job?data[reportKey(p.job)]:null):null;
}
const resumableCredit=h=>!!h&&['available','paused'].includes(h.status)&&(h.wasEnabled===true||h.resumable===true)&&Number.isSafeInteger(h.remaining)&&h.remaining>0;
function resumeSeed(h){
 const state=h.sourceState==='READY'?'READY':'WAITING',at=savedResumeProgress(h)?.done??((h.periodicOffset??0)+h.attempt),choice=CMF4.continuation({...h,periodicOffset:0},state,at+1);
 return {text:choice.text,last:h.lastPeriodicAttempt??0,...(choice.patch.lastPeriodicAttempt!==undefined?{last:choice.patch.lastPeriodicAttempt}:{}),lastRules:choice.patch.lastPeriodicRules??h.lastPeriodicRules,waitStreak:(h.wasEnabled||h.migrationReview===true)&&h.sourceState==='WAITING'&&CMF4.nextPolicy(h,'WAITING').allow?CMF4.nextPolicy(h,'WAITING').streak:0};
}
const verifiedNotSent=r=>r?.active===false&&r.delivery==='NOT_SENT'&&r.archived!==true&&r.storageError!==true&&r.observedGeneration!==true&&r.ambiguous!==true;
function balanceRecovery(v,data,key='handoffBalance'){
 const h=v?.[key];if(h?.status!=='reserved'||!h.job)return null;
 const j=data[jobKey(h.job)],r=data[reportKey(h.job)],current=data[pilotKey(v.chat)],p=current?.token===h.pilotToken?current:h.seedProof;
 // Old receipts lack reservedMessages; recover their size only from the exact seed journal.
 if(j?.chat!==(h.receiptChat??v.chat)||j.mode!=='send'||!verifiedNotSent(r))return null;
 const amount=h.pilotToken?(p?.token===h.pilotToken&&p.job===h.job&&p.attempt===0&&Number.isSafeInteger(p.limit)&&p.limit>0?p.limit+1:null):1;
 if(!Number.isSafeInteger(amount)||h.reservedMessages!==undefined&&h.reservedMessages!==amount)return null;
 return amount;
}
function balanceView(v,data,key='handoffBalance'){const h=v?.[key];if(!h||typeof h.id!=='string'||!Number.isSafeInteger(h.remaining)||h.remaining<0)return null;
 const r=h.job?data[reportKey(h.job)]:null,restore=balanceRecovery(v,data,key);
 return {id:h.id,remaining:h.remaining,status:h.status==='reserved'&&r?.active===false&&r.delivery==='MARKER_RECEIVED'?'used':h.status,sourceChat:h.sourceChat,recoverable:restore!==null,recoverAmount:restore};
}
function parkedResumeView(v,data){return (v?.handoffResumeParked||[]).map(h=>resumeView({...v,handoffResume:h},data)).filter(Boolean);}
function resumeView(v,data){const h=v?.handoffResume,b=balanceView(v,data,'handoffResume'),p=data[pilotKey(v.chat)];if(!b)return null;return {...b,wasEnabled:h.wasEnabled===true,resumable:resumableCredit(h),...(h.migrationReview===true?{migrationReview:true,migrationNotBefore:h.migrationNotBefore}:{}),preSeed:resumableCredit(h)&&p?.resumeId===h.id&&p.phase==='STARTING'&&p.attempt===0&&p.job===''&&p.active===true};}
async function recoverHandoffBalance(m,key='handoffBalance'){
 if(m.explicit!==true||!validAlias(m.alias)||!validChat(m.chat))return err('RECUPERACIÓN NO CONFIRMADA');
 return indexTxn(async()=>{const data=await db.get(null),prefs=data[prefsKey]||{},v=prefs[m.alias],h=v?.[key],p=data[pilotKey(m.chat)];
  if(v?.chat!==m.chat||h?.id!==m.handoffId||affected(data[handoffKey],m.alias,m.chat)||authority.busy(m.chat))return err('SALDO CAMBIÓ O SESIÓN ACTIVA');
  const preSeed=key==='handoffResume'&&resumableCredit(h)&&p?.resumeId===h.id&&p.phase==='STARTING'&&p.attempt===0&&p.job===''&&p.active===true;
  if(!preSeed&&await enabledPilot(p))return err('SALDO CAMBIÓ O SESIÓN ACTIVA');
  const t=(await aliases())[m.alias];if(t&&locks.has(t.tabId))return err('OPERACIÓN EN CURSO');
  if(authority.busy(m.chat))return err('OPERACIÓN EN CURSO');
  if(preSeed){
   if((data[indexKey]||[]).some(i=>{const j=data[jobKey(i.id)],r=data[reportKey(i.id)];return j?.chat===m.chat&&i.mode==='send'&&(!r||r.active||uncertain.includes(r.delivery));}))return err('REVISÁ LA ENTREGA ANTERIOR');
   await db.set({[cancelKey(p.token)]:true,[pilotKey(m.chat)]:{...p,active:false,phase:'PILOTO DETENIDO',reason:'PRE_SEED_RECOVERED'}});
   try{await chrome.storage.session.remove(pilotSession(m.chat));}catch{}
   return err('ARRANQUE RECUPERADO; NO SE ENVIÓ NADA');
  }
  const amount=balanceRecovery(v,data,key);if(amount===null)return err('NO SE CONFIRMÓ QUE EL ENVÍO NO OCURRIÓ');
  const {job,pilotToken,reservedMessages,seedProof,receiptChat,...rest}=h;
  await db.set({[prefsKey]:{...prefs,[m.alias]:{...v,[key]:{...rest,status:'available',remaining:amount}}}});
  return err('SALDO RECUPERADO; NO SE ENVIÓ NADA');
 });
}
async function selectResumeCredit(m){
 if(m.explicit!==true||!validAlias(m.alias)||!validChat(m.chat)||typeof m.resumeId!=='string')return err('SELECCIÓN NO CONFIRMADA');
 return indexTxn(async()=>{
  const data=await db.get(null),prefs=data[prefsKey]||{},v=prefs[m.alias],parked=v?.handoffResumeParked||[],h=parked.find(x=>x.id===m.resumeId);
  if(v?.chat!==m.chat||v.handoffResume?.id!==m.currentId||!h||authority.busy(m.chat)||affected(data[handoffKey],m.alias,m.chat)||await enabledPilot(await currentPilot(m.chat)))return err('CRÉDITO CAMBIÓ O SESIÓN ACTIVA');
  const t=(await aliases())[m.alias];if(t&&locks.has(t.tabId)||authority.busy(m.chat))return err('OPERACIÓN EN CURSO');
  if((data[indexKey]||[]).some(i=>{const j=data[jobKey(i.id)],r=data[reportKey(i.id)];return j?.chat===m.chat&&i.mode==='send'&&(!r||r.active||uncertain.includes(r.delivery));}))return err('REVISÁ LA ENTREGA ANTERIOR');
  const snapshot=await handoffSnapshot(v,m.chat,data),current=snapshot.resume,other=snapshot.parked.filter(x=>x.id!==h.id);
  if(current&&current.id!==h.id&&(resumableCredit(current)||balanceRecovery({...v,handoffResume:current},data,'handoffResume')!==null))other.push(current);
  const chosen={...h,...(snapshot.pilot?{priorDestinationToken:snapshot.pilot.token}:{})};
  await db.set({[prefsKey]:{...prefs,[m.alias]:{...v,handoffResume:chosen,handoffResumeParked:[...new Map(other.map(x=>[x.id,x])).values()]}}});
  return err('CRÉDITO SELECCIONADO; NO SE ENVIÓ NADA');
 });
}
// One logical handoff snapshot for both registration paths.
async function handoffSnapshot(v,chat,data){
   const pilot=await currentPilot(chat),leaseEnabled=await enabledPilot(pilot),ended=leaseEnabled?await endedReport(pilot):null,sourceReport=pilot?.job?data[reportKey(pilot.job)]:null,progress=logicalProgress(pilot,sourceReport),remaining=progress?.remaining??transferableBalance(pilot),enabled=leaseEnabled&&!ended&&remaining>0;
   // Preserve an existing receipt and the prior session separately. Neither
   // becomes a new send or a second spendable budget by rebinding.
   let receipt=v.handoffBalance;
   if(receipt?.status==='reserved'&&!receipt.receiptChat){
    receipt={...receipt,receiptChat:chat};
    if(balanceRecovery(v,data)!==null&&pilot?.token===receipt.pilotToken)receipt.seedProof={token:pilot.token,job:pilot.job,attempt:pilot.attempt,limit:pilot.limit};
   }
   const sourceState=sourceReport?.match===true&&sourceReport?.delivery==='MARKER_RECEIVED'?sourceReport.state:null;
   let resume=pilot?{id:CMF4.id('RESUME'),status:enabled?'available':'paused',resumable:remaining>0&&!!pilot.job&&sourceReport?.active===false&&!uncertain.includes(sourceReport.delivery)&&sourceState!=='COMPLETED'&&pilot.reason!=='LIMIT',progress,sourceState,priorDueAt:sourceReport?.countdownDueAt??null,sourceChat:chat,token:pilot.token,remaining,wasEnabled:enabled,reason:ended??pilot.reason??null,message:pilot.message,delayMs:pilot.delayMs,periodic:pilot.periodic??null,lastPeriodicAttempt:pilot.lastPeriodicAttempt??0,...(pilot.periodicRules?.length?{periodicRules:pilot.periodicRules,lastPeriodicRules:pilot.lastPeriodicRules}:{}),periodicOffset:pilot.periodicOffset??0,attempt:pilot.attempt,limit:pilot.limit,protocolVersion:pilot.protocolVersion??1,cfg:pilot.cfg??{},waitStreak:pilot.waitStreak??0,...(pilot.waitDelays!==undefined?{waitDelays:[...pilot.waitDelays]}:{})}:v.handoffResume;
   const priorResume=v.handoffResume,priorRecoverable=balanceRecovery(v,data,'handoffResume')!==null;
   // A selected credit belongs to the logical investigation, not to an
   // unrelated (possibly canceled) destination pilot.
   const selected=priorResume&&(!pilot||priorResume.priorDestinationToken===pilot.token||pilot.resumeId===priorResume.id&&(priorResume.status!=='reserved'||priorRecoverable));
   function carry(h){
    if(!h||h.status!=='reserved')return h;
    const copy={...h,receiptChat:h.receiptChat??chat};
    if(balanceRecovery({...v,handoffResume:h},data,'handoffResume')!==null&&pilot?.token===h.pilotToken)copy.seedProof={token:pilot.token,job:pilot.job,attempt:0,limit:pilot.limit};
    return copy;
   }
   if(selected)resume=carry(priorResume);
   const parked=(v.handoffResumeParked||[]).map(carry);
   if(!selected&&priorResume&&(resumableCredit(priorResume)||priorRecoverable)&&!parked.some(x=>x.id===priorResume.id))parked.push(carry(priorResume));
   return {pilot,receipt,resume,parked};
}
// Explicit destination update, without registering a second monitored row.
async function updateDestination(m){
 if(m.explicit!==true||!validAlias(m.alias)||!validAlias(m.name)||!validChat(m.chat)||!validChat(m.newChat)||m.chat===m.newChat||!Number.isInteger(m.tabId))return err('ACTUALIZACIÓN NO CONFIRMADA');
 const sourceEpoch=epoch(m.chat),targetEpoch=epoch(m.newChat);
 return indexTxn(async()=>{
  if(await get(handoffKey))return handoffPending();
  const data=await db.get(null),prefs=data[prefsKey]||{},ts=await aliases(),state=await projectsState(),v=prefs[m.alias],old=ts[m.alias];
  if(!Object.hasOwn(prefs,m.alias)||v.chat!==m.chat||old&&old.chat!==m.chat)return err('DESTINO CAMBIÓ');
  if(m.name!==m.alias&&(Object.hasOwn(prefs,m.name)||Object.hasOwn(ts,m.name))||Object.values(prefs).some(x=>x.chat===m.newChat)||Object.values(ts).some(x=>x.chat===m.newChat))return err('EL NUEVO CHAT O NOMBRE YA ESTÁ REGISTRADO');
  const lines=registry(prefs,state,data[lineageKey]);
  if(lines.lines.some(x=>x.chats.includes(m.newChat)))return err('EL CHAT YA TIENE HISTORIA PROPIA');
  if(Object.entries(ts).some(([alias,t])=>alias!==m.alias&&t.tabId===m.tabId))return err('LA PESTAÑA ESTÁ ASIGNADA A OTRA INVESTIGACIÓN');
  const ids=[...new Set([old?.tabId,m.tabId].filter(Number.isInteger))];
  if(ids.some(id=>locks.has(id))||[m.chat,m.newChat].some(c=>authority.busy(c)))return err('OPERACIÓN EN CURSO');
  ids.forEach(id=>locks.add(id));
  try{
   const tab=await chrome.tabs.get(m.tabId);
   if(CMF4.route(tab.url)?.chat!==m.newChat||!CMF4.sameChat(tab.url,m.url))return err('LA DIRECCIÓN DEL CHAT CAMBIÓ');
   const priorProject=nativeProjectRoute(v.url),nextProject=nativeProjectRoute(tab.url);
   if(priorProject&&nextProject&&priorProject.project!==nextProject.project)return err('LOS CHATS NO CORRESPONDEN AL MISMO PROYECTO NATIVO');
   if((!priorProject||!nextProject)&&m.projectConfirmed!==true)return err('CONFIRMÁ QUE ES LA MISMA INVESTIGACIÓN');
   for(const item of data[indexKey]||[]){const j=data[jobKey(item.id)];if(![m.chat,m.newChat].includes(j?.chat))continue;const r=data[reportKey(item.id)];if(r?.active||j.mode==='send'&&(!r||uncertain.includes(r.delivery)))return err('REVISÁ LA ENTREGA ANTERIOR ANTES DE ACTUALIZAR');}
   if(await enabledPilot(await currentPilot(m.newChat)))return err('EL NUEVO CHAT TIENE UNA SESIÓN ACTIVA');
   const doc=await probeDocument(tab);if(!doc)return err('DOCUMENTO NO DISPONIBLE');
   const [res]=await boundedProbe(chrome.scripting.executeScript({target:{tabId:tab.id,documentIds:[doc]},files:['profiles.js','engine.js'],world:'ISOLATED'}));
   const binding={tabId:tab.id,documentId:doc,url:tab.url,chat:m.newChat};
   if(res?.frameId!==0||res.documentId!==doc||!await verifyTarget(binding))return err('DESTINO CAMBIÓ');
   let projectNext=state;
   if(state.links.some(x=>x.chat===m.chat)){
    projectNext=CMF4.projects.replace(state,m.chat,m.newChat,[m.newChat],true,true);
    projectNext.links.find(x=>x.chat===m.chat).label=m.alias;
   }else if(state.links.some(x=>x.chat===m.newChat))return err('EL NUEVO CHAT YA TIENE PROYECTO LOCAL');
   const {pilot,receipt,resume,parked}=await handoffSnapshot(v,m.chat,data);
   // Revoke the old lease in the SAME durable write as the new destination.
   // Failed local commits must leave the old authorization intact.
   if([m.chat,m.newChat].some(c=>authority.busy(c))||!unchanged(m.chat,sourceEpoch)||!unchanged(m.newChat,targetEpoch))return err('OPERACIÓN EN CURSO');
   const latest=await db.get(null);
   for(const item of latest[indexKey]||[]){const j=latest[jobKey(item.id)];if(![m.chat,m.newChat].includes(j?.chat))continue;const r=latest[reportKey(item.id)];if(r?.active||j.mode==='send'&&(!r||uncertain.includes(r.delivery)))return err('REVISÁ LA ENTREGA ANTERIOR ANTES DE ACTUALIZAR');}
   const nextPrefs={...prefs};delete nextPrefs[m.alias];Object.defineProperty(nextPrefs,m.name,{value:{...v,chat:m.newChat,url:tab.url,...(receipt?{handoffBalance:receipt}:{}),...(resume?{handoffResume:resume}:{}),...(parked.length?{handoffResumeParked:parked}:{})},enumerable:true,writable:true,configurable:true});
   const result=await handoffStore().stageDirect({before:{prefs,projects:state,bindings:ts},prefs:nextPrefs,projects:projectNext,journal:{id:CMF4.id('REPLACE'),oldAlias:m.alias,newAlias:m.name,finalAlias:m.name,oldChat:m.chat,newChat:m.newChat,binding,...(pilot?.active?{cancelToken:pilot.token}:{})}},async t=>!!await verifyTarget(t)&&unchanged(m.chat,sourceEpoch)&&unchanged(m.newChat,targetEpoch)&&JSON.stringify(await currentPilot(m.chat))===JSON.stringify(pilot)&&!authority.busy(m.chat)&&!authority.busy(m.newChat));
   if(result.status==='complete'&&pilot?.active)try{await cancelCurrent(m.chat,pilot.token);}catch{}
   if(result.status!=='complete')return handoffPending();const committed=await db.get(null),savedPrefs=committed[prefsKey]||{};return {...err('CHAT ACTUALIZADO; SIN ENVÍO DUPLICADO'),revision:rowRevision(committed,savedPrefs,savedPrefs[m.name])};
  }catch(e){return await get(handoffKey)?handoffPending():err(e?.message||'NO SE PUDO ACTUALIZAR EL CHAT');}
  finally{ids.forEach(id=>locks.delete(id));}
 });
}
async function replaceProjectChat(m){
 if(m.explicit!==true||!validAlias(m.alias)||!validAlias(m.newAlias)||!validChat(m.chat)||!validChat(m.newChat)||m.chat===m.newChat)return err('REEMPLAZO NO CONFIRMADO');
 return indexTxn(async()=>{
  if(await get(handoffKey))return handoffPending();
   const prefs=await get(prefsKey)||{},ts=await aliases(),state=await projectsState();
  if(!Object.hasOwn(prefs,m.alias)||prefs[m.alias].chat!==m.chat||!Object.hasOwn(prefs,m.newAlias)||prefs[m.newAlias].chat!==m.newChat)return err('DESTINO CAMBIÓ');
  const old=Object.hasOwn(ts,m.alias)?ts[m.alias]:null,next=Object.hasOwn(ts,m.newAlias)?ts[m.newAlias]:null;
  if(m.numberedAlias===true&&(m.keepAlias!==true||m.newAlias!==CMF4.successorAlias(m.alias,Object.keys(prefs).filter(a=>a!==m.newAlias))))return err('NOMBRE DEL SUCESOR CAMBIÓ; ACTUALIZÁ EL PANEL');
  const finalAlias=m.keepAlias===true&&m.numberedAlias!==true?m.alias:m.newAlias;
  if(!next||next.chat!==m.newChat||old&&old.chat!==m.chat)return err('RECONECTÁ LOS DESTINOS');
  const ids=[...new Set([old?.tabId,next.tabId].filter(Number.isInteger))];
  if(ids.some(id=>locks.has(id))||[m.chat,m.newChat].some(c=>authority.busy(c)))return err('OPERACIÓN EN CURSO');
  ids.forEach(id=>locks.add(id));
  try{
   for(const c of [m.chat,m.newChat])if(await enabledPilot(await currentPilot(c)))return err('PAUSÁ AMBAS SESIONES ANTES DE REEMPLAZAR');
   for(const item of await get(indexKey)||[]){const j=await get(jobKey(item.id));if(![m.chat,m.newChat].includes(j?.chat))continue;const r=await get(reportKey(item.id));if(r?.active||j.mode==='send'&&(!r||uncertain.includes(r.delivery)))return err('REVISÁ Y CONCILIÁ LAS ÓRDENES PENDIENTES ANTES DE REEMPLAZAR');}
   if(!await verifyTarget(next))return err('RECONECTÁ LA CONVERSACIÓN NUEVA');
   if(m.keepAlias===true){const a=nativeProjectRoute(prefs[m.alias].url),b=nativeProjectRoute(next.url);
    if(a&&a.chat!==m.chat||b&&b.chat!==m.newChat||a&&b&&a.project!==b.project)return err('LOS CHATS NO CORRESPONDEN AL MISMO PROYECTO NATIVO');
    if((!a||!b)&&m.projectConfirmed!==true)return err('CONFIRMÁ MANUALMENTE QUE AMBOS CHATS PERTENECEN AL MISMO PROYECTO');
   }
   let handoffBalance=null;
   if(m.transferBalance===true){
    if(m.keepAlias!==true||m.inherit!==true||m.bootstrapConfirmed!==true||m.checkpointConfirmed!==true)return err('CONFIRMÁ EL ARRANQUE Y EL ESTADO GUARDADO');
    const p=await currentPilot(m.chat),other=await currentPilot(m.newChat),previous=prefs[m.alias].handoffBalance;
    if(other||prefs[m.newAlias].handoffBalance)return err('NO HAY UN SALDO DE SESIÓN TRANSFERIBLE');
    let oldRemaining=null,originToken=null;
    if(previous?.status==='available'||previous?.status==='exhausted'){oldRemaining=previous.remaining;originToken=previous.originToken;}
    else{
     if(previous&&previous.pilotToken!==p?.token)return err('NO HAY UN SALDO DE SESIÓN TRANSFERIBLE');
     oldRemaining=transferableBalance(p);originToken=p?.token;
     if(oldRemaining===null||!p?.job||await enabledPilot(p))return err('NO HAY UN SALDO DE SESIÓN TRANSFERIBLE');
     const report=await get(reportKey(p.job));if(!report||report.active!==false||uncertain.includes(report.delivery))return err('REVISÁ EL ÚLTIMO ENVÍO DEL ORIGEN');
     if(previous&&p.attempt===0&&report.delivery==='NOT_SENT')return err('RECUPERÁ EL SALDO ANTES DE RELEVAR');
    }
    if(!Number.isSafeInteger(oldRemaining)||oldRemaining<0||typeof originToken!=='string'||!originToken)return err('NO HAY UN SALDO DE SESIÓN TRANSFERIBLE');
    const remaining=Math.max(0,oldRemaining-1);
    handoffBalance={id:CMF4.id('HANDOFF'),sourceChat:m.chat,originToken,remaining,status:remaining?'available':'exhausted',bootstrapCount:1};
   }
   let projectNext,settings;try{
    const oldLink=state.links.find(x=>x.chat===m.chat),newLink=state.links.find(x=>x.chat===m.newChat);
    // An ungrouped native-project chat may retain its alias without inventing a local project.
    if(m.keepAlias===true&&!oldLink&&!newLink)projectNext=state;
    else{projectNext=CMF4.projects.replace(state,m.chat,m.newChat,Object.values(prefs).map(x=>x.chat),true,true);projectNext.links.find(x=>x.chat===m.chat).label=m.alias;}
    settings=m.inherit===true?{...CMF4.projects.inheritedSettings(prefs[m.alias]),cfg:prefs[m.alias].cfg,expected:prefs[m.alias].expected}:{};
   }catch(ex){return err(ex.message);}
   if([m.chat,m.newChat].some(c=>authority.busy(c)))return err('OPERACIÓN EN CURSO');
   // Commit durable preferences and intent before switching the session binding.
   const nextTs={...ts},nextPrefs={...prefs,[m.newAlias]:{...prefs[m.newAlias],...settings}};delete nextTs[m.alias];delete nextPrefs[m.alias];
   if(finalAlias===m.alias){Object.defineProperty(nextTs,m.alias,{value:next,enumerable:true,configurable:true,writable:true});Object.defineProperty(nextPrefs,m.alias,{value:nextPrefs[m.newAlias],enumerable:true,configurable:true,writable:true});delete nextTs[m.newAlias];delete nextPrefs[m.newAlias];}
   if(handoffBalance)nextPrefs[finalAlias]={...nextPrefs[finalAlias],handoffBalance};
   if(m.keepAlias===true&&m.inherit===true&&m.transferBalance!==true){
    const data=await db.get(null),source=await handoffSnapshot(prefs[m.alias],m.chat,data),destination=await handoffSnapshot(prefs[m.newAlias],m.newChat,data);
    // Preserve independent credits without summing or authorizing sends.
    if(source.resume){
     const chosen={...source.resume,...(destination.pilot?{priorDestinationToken:destination.pilot.token}:{})},parked=[...source.parked,...destination.parked];
     if(destination.resume&&(resumableCredit(destination.resume)||balanceRecovery(prefs[m.newAlias],data,'handoffResume')!==null))parked.push(destination.resume);
     const unique=[...new Map(parked.filter(x=>x?.id&&x.id!==chosen.id).map(x=>[x.id,x])).values()];
     nextPrefs[finalAlias]={...nextPrefs[finalAlias],handoffResume:chosen,handoffResumeParked:unique};
    }
    const sourceLive=source.receipt?.status==='available'&&source.receipt.remaining>0||balanceRecovery(prefs[m.alias],data)!==null,destinationLive=destination.receipt?.status==='available'&&destination.receipt.remaining>0||balanceRecovery(prefs[m.newAlias],data)!==null;
    // Historical balance-only receipts cannot be safely converted into sessions.
    if(sourceLive&&destinationLive&&source.receipt.id!==destination.receipt.id)return err('AMBOS CHATS TIENEN SALDOS ANTERIORES DISTINTOS; CONSERVÁ AMBOS HASTA RESOLVERLOS');
    if(source.receipt&&(!destination.receipt||sourceLive&&!destinationLive))nextPrefs[finalAlias]={...nextPrefs[finalAlias],handoffBalance:source.receipt};
   }
   try{
     const oldRegistry=await registryFor(prefs,state);
     try{CMLineage.replaceRegistry(oldRegistry,nextPrefs,m.chat,m.newChat,finalAlias);}catch(e){return err(e.message);}
     const result=await handoffStore().stageReplacement({before:{prefs,projects:state,bindings:ts},prefs:nextPrefs,projects:projectNext,bindings:nextTs,journal:{id:CMF4.id('REPLACE'),oldAlias:m.alias,newAlias:m.newAlias,finalAlias,oldChat:m.chat,newChat:m.newChat,binding:next}},verifyTarget);
     if(result.status!=='complete')return handoffPending();
    }catch{
     if(await get(handoffKey))return handoffPending();
     const stored=await get(prefsKey)||{};
     if(stored[m.alias]?.chat===m.chat&&stored[m.newAlias]?.chat===m.newChat)return err('RELEVO NO GUARDADO; AMBOS CHATS CONSERVAN SUS AJUSTES, VOLVÉ A INTENTAR');
     return err('REEMPLAZO NO CONFIRMADO; ACTUALIZÁ EL PANEL ANTES DE REPETIR');
    }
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
   else if(m.type==='archiveProject'){next=CMF4.projects.archiveProject(state,m.projectId,m.archived);status=m.archived?'PROYECTO ARCHIVADO':'PROYECTO RESTAURADO';}
   else if(m.type==='attachProject'){
    if(!validAlias(m.alias)||!Object.hasOwn(prefs,m.alias)||prefs[m.alias].chat!==m.chat)return err('DESTINO CAMBIÓ');
    next=CMF4.projects.attach(state,m.projectId,m.chat,Object.values(prefs).map(x=>x.chat));status='CONVERSACIÓN VINCULADA';
   }else if(m.type==='moveProjectChat'){if(!validAlias(m.alias)||!Object.hasOwn(prefs,m.alias)||prefs[m.alias].chat!==m.chat)return err('DESTINO CAMBIÓ');next=CMF4.projects.move(state,m.chat,m.projectId??null,Object.values(prefs).map(x=>x.chat));status=m.projectId?'CONVERSACIÓN MOVIDA':'CONVERSACIÓN DESVINCULADA';}else return err('ACCIÓN NO ADMITIDA');
  }catch(ex){return err(ex.message);}
  await db.set({[projectsKey]:next,[lineageKey]:await registryFor(prefs,state)});return err(status);
 });
}
// Read-only projection from the already stored operation reports. No document injection.
async function operationalNews(m){
 const data=await db.get(null),prefs=data[prefsKey]||{},state=data[projectsKey]||CMF4.projects.empty();if(state.version!==1||!Array.isArray(state.projects)||!Array.isArray(state.links))return err('PROYECTOS NO DISPONIBLES');
 const registered=Object.entries(prefs).map(([alias,v])=>({chat:v.chat,alias}));
 if(m.type==='targetNews'&&(!validAlias(m.alias)||!Object.hasOwn(prefs,m.alias)||prefs[m.alias].chat!==m.chat))return err('DESTINO CAMBIÓ');
 let lines=[];try{lines=registry(prefs,state,data[lineageKey]).lines;}catch{}
 const byLineChat=new Map();for(const l of lines)for(const c of l.chats)byLineChat.set(c,l);
 const scope=m.type==='targetNews'?new Set(byLineChat.get(m.chat)?.chats??[m.chat]):new Set([...registered.map(x=>x.chat),...state.links.map(x=>x.chat),...byLineChat.keys()]);
 const idx=data[indexKey]||[],entries=[],read=data[newsReadKey]||{};
 for(const item of idx.slice().reverse()){
  const j=data[jobKey(item.id)];if(!j||!scope.has(j.chat))continue;
  const r=data[reportKey(item.id)];if(!r)continue;
  const marker=CMF4.knownState(r.state)&&r.match===true&&!r.ambiguous?r.state:'UNKNOWN';
  const row=registered.find(x=>x.chat===j.chat),link=state.links.find(x=>x.chat===j.chat),line=byLineChat.get(j.chat),current=registered.find(x=>x.chat===line?.current),currentLink=state.links.find(x=>x.chat===line?.current),project=state.projects.find(x=>x.id===(link?.projectId??currentLink?.projectId));
  const signature=JSON.stringify([marker,r.status||'SIN RESULTADO',r.delivery||'UNKNOWN',r.active===true]);
  entries.push({id:j.id,signature,read:Object.hasOwn(read,j.id)&&read[j.id]===signature,chat:j.chat,lineId:line?.id??null,lineAlias:current?.alias??line?.alias??null,lineCurrent:line?line.current===j.chat:null,alias:row?.alias||link?.label||line?.alias||'Conversación histórica',projectId:project?.id||null,projectName:project?.name||'Sin proyecto',date:j.date,marker,status:r.status||'SIN RESULTADO',delivery:r.delivery||'UNKNOWN',storedActive:r.active===true});
 }
 if(m.type==='targetNews'||m.allVersions===true)return {entries};
 const groups=new Map();for(const x of entries){const key=x.lineId??x.chat;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(x);}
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
  const p=await currentPilot(row.chat);if(!p||!p.job||p.phase==='STARTING')continue;
  const enabled=await enabledPilot(p),ended=enabled?await endedReport(p):null;if(enabled&&!ended){const r=p.job?await get(reportKey(p.job)):null,due=goodPilotReport(r,p)&&p.attempt<p.limit&&Number.isFinite(r.countdownDueAt)?r.countdownDueAt:null,since=Number.isFinite(p.connectionPendingSince)?p.connectionPendingSince:due;if(Number.isFinite(since)&&Date.now()-since>=1800000){const signature=JSON.stringify([p.job,'CONTINUITY_PENDING',since]);entries.push({chat:row.chat,alias,kind:'RECOVERING',reason:p.pendingKind==='CONTROL'?'CONTROL_PENDING':p.connectionPendingSince!==undefined?'CONNECTION_PENDING':'DUE_PENDING',signature,read:Object.hasOwn(read,row.chat)&&read[row.chat]===signature});}continue;}
  const canceled=await get(cancelKey(p.token));
  if(p.active&&canceled)continue;
  if(!p.active&&['PAUSED','PAUSE_DURING_START','PILOTO PAUSADO','CANCELADA POR USUARIO','CANCELADA POR INTERVENCIÓN','HUMAN','STOP'].includes(p.reason))continue;
  const r=await get(reportKey(p.job));
  const marker=!r?.active&&r?.match===true&&!r.ambiguous&&CMF4.knownState(r.state)?r.state:'UNKNOWN';
  if(p.reason==='RECONNECTED'&&![...CMF4.interventionStates,'AUDIT_REQUIRED','BLOCKED','ERROR','COMPLETED'].includes(marker))continue;
  const reason=ended||(p.active?'SESSION_LOST':p.reason||'UNKNOWN');
  if(['HUMAN','STOP','PAUSED','PILOTO PAUSADO'].includes(reason))continue;
  const kind=reason==='WAITING_ESCALATED'?'INTERVENCION':reason==='LIMIT'?'LIMIT':p.active&&!ended?'DISCONNECTED':reason.startsWith('CONTINUATION_')||['DUE_UNCONFIRMED','CONTROL_CHANGED','STRUCTURE_CHANGED','MARKER_CHANGED','PREFLIGHT','GAP','STORAGE_ERROR'].includes(reason)?'REVIEW':['WAITING',...CMF4.interventionStates,'AUDIT_REQUIRED','BLOCKED','ERROR','COMPLETED'].includes(marker)?marker:['PAGEHIDE','OFFLINE','FREEZE','DESTINATION_LOST','SIN CONEXIÓN','SUSPENSIÓN','DOCUMENTO O CHAT CAMBIÓ'].includes(reason)?'DISCONNECTED':'REVIEW';
  const signature=JSON.stringify([p.job,reason,kind]);
  entries.push({chat:row.chat,alias,job:p.job,kind,reason,signature,read:Object.hasOwn(read,row.chat)&&read[row.chat]===signature});
 }
 return {entries};
}
// Voluntary, local-only request inbox. Operational alerts are not authorization.
const inboxKey='cmC3LocalInbox',notificationModeKey='cmC3NotificationMode';
async function notificationMode(){return CMF4.notificationMode(await get(notificationModeKey));}
async function notificationEntries(entries){const records=await get(inboxKey);return CMF4.notificationEntries(entries,Array.isArray(records)?records:[],await notificationMode());}
async function inboxView(){
 const alerts=(await alertList()).entries,data=await db.get(null),prefs=data[prefsKey]||{},latest=new Map();
 for(const item of data[indexKey]||[]){const j=data[jobKey(item.id)];if(j?.chat)latest.set(j.chat,j.id);}
 const candidates=alerts.filter(a=>[...CMF4.interventionStates,'WAITING','AUDIT_REQUIRED','BLOCKED','ERROR','REVIEW'].includes(a.kind)&&a.job&&latest.get(a.chat)===a.job&&data[reportKey(a.job)]?.active===false).map(a=>({...a,...rowIdentity(data,prefs,a.chat)}));
 // A linked session replaces the old pilot before seed reservation. Preserve only
 // the exact source proof while there is no newer monitor job.
 for(const [alias,v] of Object.entries(prefs)){
  const p=data[pilotKey(v.chat)],s=p?.inboxSource;
  if(!s||p.job||latest.get(v.chat)!==s.job||JSON.stringify(data[reportKey(s.job)])!==s.report||candidates.some(a=>a.chat===v.chat))continue;
  const identity=rowIdentity(data,prefs,v.chat);
  if(identity.lineId===s.lineId)candidates.push({chat:v.chat,alias,job:s.job,signature:s.signature,kind:s.kind,...identity});
 }
 const records=Array.isArray(data[inboxKey])?data[inboxKey]:[];
 for(const q of records){const a=q.retryAnchor,identity=rowIdentity(data,prefs,q.chat);if(q.responseJob||q.archived||!a||latest.get(q.chat)!==a.job||!verifiedNotSent(data[reportKey(a.job)])||JSON.stringify(data[reportKey(a.job)])!==a.report||JSON.stringify(data[reportKey(q.job)])!==q.responseSource||identity.lineId!==q.lineId)continue;const alias=Object.keys(prefs).find(k=>prefs[k].chat===q.chat);if(alias)candidates.push({chat:q.chat,alias,job:q.job,signature:q.signature,kind:q.responseKind,retryId:q.id,...identity});}
 return {candidates,entries:records.map(r=>{
  const report=r.responseJob?data[reportKey(r.responseJob)]:null;
  const responseState=!r.responseJob?'pending':!report?'uncertain':report.active?'sending':report.delivery==='MARKER_RECEIVED'?'delivered':report.delivery==='NOT_SENT'?'not-sent':report.delivery==='RECONCILED'?'reconciled':'uncertain';
  const current=candidates.some(a=>a.chat===r.chat&&a.job===r.job&&a.signature===r.signature&&a.lineId===r.lineId&&(!a.retryId||a.retryId===r.id));
  const recoverable=!!r.responseJob&&!r.archived&&latest.get(r.chat)===r.responseJob&&data[jobKey(r.responseJob)]?.chat===r.chat&&data[jobKey(r.responseJob)]?.mode==='send'&&verifiedNotSent(report)&&typeof r.responseSource==='string'&&JSON.stringify(data[reportKey(r.job)])===r.responseSource&&rowIdentity(data,prefs,r.chat).lineId===r.lineId;
  return {...r,current,responseState,recoverable,alias:Object.entries(prefs).find(([,v])=>v.chat===r.chat)?.[0]??r.alias};
 })};
}
async function saveInbox(m){
 if(m.explicit!==true||!validChat(m.chat)||typeof m.signature!=='string'||typeof m.job!=='string'||typeof m.summary!=='string'||!m.summary.trim()||typeof m.reply!=='string'||!m.reply.trim()||!['normal','critical','unknown'].includes(m.severity))return err('SOLICITUD LOCAL INVÁLIDA');
 return indexTxn(async()=>{
  const view=await inboxView(),a=view.candidates.find(x=>!x.retryId&&x.chat===m.chat&&x.job===m.job&&x.signature===m.signature);
  if(!a||!a.lineId)return err('SOLICITUD DESACTUALIZADA; REVISÁ EL TURNO ACTUAL');
  if(view.entries.some(x=>x.chat===a.chat&&x.job===a.job&&x.signature===a.signature&&x.summary===m.summary&&x.reply===m.reply&&x.severity===m.severity))return err('SOLICITUD YA REGISTRADA');
  const records=await get(inboxKey)||[];
  const record={id:CMF4.id('REQUEST'),chat:a.chat,lineId:a.lineId,alias:a.alias,job:a.job,signature:a.signature,summary:m.summary,reply:m.reply,severity:m.severity,source:'manual-local',date:new Date().toISOString()};
  await db.set({[inboxKey]:[...records,record]});return {...err('SOLICITUD GUARDADA LOCALMENTE; NO SE ENVIÓ NADA'),id:record.id};
 });
}
async function recoverInbox(m){
 if(m.explicit!==true||typeof m.id!=='string'||typeof m.responseJob!=='string')return err('RECUPERACIÓN NO CONFIRMADA');
 return indexTxn(async()=>{
  const view=await inboxView(),q=view.entries.find(x=>x.id===m.id);
  if(!q?.recoverable||q.signature!==m.signature||q.responseJob!==m.responseJob||authority.busy(q.chat)||await enabledPilot(await currentPilot(q.chat)))return err('RESPUESTA CAMBIÓ O NO SE CONFIRMÓ QUE NO FUE ENVIADA');
  const t=(await aliases())[q.alias];if(t&&locks.has(t.tabId)||authority.busy(q.chat)||await pendingHandoff(q.alias,q.chat))return err('OPERACIÓN EN CURSO');
  const data=await db.get(null),records=data[inboxKey]||[],r=data[reportKey(q.responseJob)],source=data[reportKey(q.job)];
  const latest=(data[indexKey]||[]).filter(i=>data[jobKey(i.id)]?.chat===q.chat).at(-1)?.id;
  if(latest!==q.responseJob||!verifiedNotSent(r)||JSON.stringify(source)!==q.responseSource||!records.some(x=>x.id===q.id&&x.responseJob===q.responseJob))return err('RESPUESTA CAMBIÓ');
  await db.set({[inboxKey]:records.map(x=>{if(x.id!==q.id)return x;const {responseJob,responseDate,...rest}=x;return {...rest,responseHistory:[...(x.responseHistory||[]),responseJob],retryAnchor:{job:responseJob,report:JSON.stringify(r)}};})});
  return err('SOLICITUD RECUPERADA; NO SE ENVIÓ NADA');
 });
}
async function archiveInbox(m){
 if(m.explicit!==true||typeof m.id!=='string'||typeof m.archived!=='boolean')return err('CAMBIO DE SOLICITUD NO CONFIRMADO');
 return indexTxn(async()=>{
  const view=await inboxView(),q=view.entries.find(x=>x.id===m.id);
  if(!q||q.signature!==m.signature)return err('SOLICITUD CAMBIÓ; ACTUALIZÁ');
  if(m.archived&&(q.responseState==='sending'||q.responseState==='uncertain'))return err('REVISÁ LA ENTREGA ANTES DE ARCHIVAR');
  const records=await get(inboxKey)||[];
  await db.set({[inboxKey]:records.map(x=>x.id===q.id?{...x,archived:m.archived}:x)});
  return {status:m.archived?'SOLICITUD ARCHIVADA; HISTORIAL CONSERVADO':'SOLICITUD RESTAURADA',archived:m.archived};
 });
}
async function acknowledgeAlerts(m){
 if(m.explicit!==true||!Array.isArray(m.entries))return err('LECTURA NO CONFIRMADA');
 return indexTxn(async()=>{const actual=(await alertList()).entries,read={...await get(alertsReadKey)||{}};let count=0;
  for(const x of m.entries){const a=actual.find(y=>y.chat===x?.chat&&y.signature===x.signature);if(a){Object.defineProperty(read,a.chat,{value:a.signature,enumerable:true,writable:true,configurable:true});count++;}}
  await db.set({[alertsReadKey]:read});return {...err('AVISOS REVISADOS'),count};
 });
}
const audio=globalThis.CMAlertAudio?.create({chrome,get,set:v=>db.set(v),alerts:alertList,clients:globalThis.clients});
const notifiedKey='cmF8NativeNotified';
const quickReviewKey='cmQuickReviewWindows';
const reviewKinds=new Set([...CMF4.interventionStates,'WAITING','AUDIT_REQUIRED']);
let reviewQueue=Promise.resolve();
function quickReviewToken(url){const prefix=chrome.runtime.getURL('monitor.html')+'?review=';if(typeof url!=='string'||!url.startsWith(prefix))return null;const token=url.slice(prefix.length);return /^REV[A-F0-9]{16}$/.test(token)?token:null;}
function reviewProofMatches(proof,data){if(!proof||!validChat(proof.chat)||typeof proof.job!=='string')return false;const latest=(data[indexKey]||[]).filter(x=>data[jobKey(x.id)]?.chat===proof.chat).at(-1);const report=data[reportKey(proof.job)];return latest?.id===proof.job&&report?.active===false&&JSON.stringify(report)===proof.report;}
async function currentReviewAlert(chat,signature){const alert=(await alertList()).entries.find(x=>x.chat===chat&&x.signature===signature&&reviewKinds.has(x.kind));if(!alert?.job)return null;const data=await db.get(null),proof={chat,job:alert.job,report:JSON.stringify(data[reportKey(alert.job)])};return reviewProofMatches(proof,data)?{...alert,proof}:null;}
async function quickReviewRecord(token){const records=(await chrome.storage.session.get(quickReviewKey))[quickReviewKey]||{};const row=Object.values(records).find(x=>x?.token===token);if(!row)return null;const alert=await currentReviewAlert(row.chat,row.signature);return alert&&row.source===alert.proof.report?{...row,kind:alert.kind,reason:alert.reason,proof:alert.proof}:null;}
function openQuickReview(alert){const task=reviewQueue.catch(()=>{}).then(async()=>{
 if(!alert||!reviewKinds.has(alert.kind)||!chrome.windows?.create)return {ok:false};
 const live=await currentReviewAlert(alert.chat,alert.signature);if(!live)return {ok:false};
 const records=(await chrome.storage.session.get(quickReviewKey))[quickReviewKey]||{},old=records[live.chat];
 if(old?.signature===live.signature&&old.source===live.proof.report&&Number.isInteger(old.windowId)&&chrome.windows?.get){try{const win=await chrome.windows.get(old.windowId);if(win){await chrome.windows.update(old.windowId,{focused:true});return {ok:true};}}catch{}}
 const registered=new Set(Object.values(await get(prefsKey)||{}).map(x=>x.chat)),next=Object.fromEntries(Object.entries(records).filter(([chat])=>registered.has(chat))),token=CMF4.id('REV');
 Object.defineProperty(next,live.chat,{value:{chat:live.chat,signature:live.signature,source:live.proof.report,token},enumerable:true,configurable:true,writable:true});
 await chrome.storage.session.set({[quickReviewKey]:next});
 try{const win=await chrome.windows.create({url:chrome.runtime.getURL('monitor.html')+'?review='+token,type:'popup',width:480,height:690,focused:true});if(Number.isInteger(win?.id)){next[live.chat]={...next[live.chat],windowId:win.id};await chrome.storage.session.set({[quickReviewKey]:next});}return {ok:true};}catch{delete next[live.chat];await chrome.storage.session.set({[quickReviewKey]:next});return {ok:false};}
 });reviewQueue=task;return task;}
async function noticeButton(id,index){if(typeof id!=='string'||!id.startsWith('cm-alert-')||![0,1].includes(index))return;const chat=id.slice('cm-alert-'.length),notified=await get(notifiedKey)||{},live=(await alertList()).entries.find(x=>x.chat===chat&&x.signature===notified[chat]&&reviewKinds.has(x.kind));if(!live)return;if(index===0)return openQuickReview(live);return openTarget({chat,explicit:true});}
async function reviewDispatch(token,m){const r=await quickReviewRecord(token);if(!r)return err('La intervención cambió o ya no está disponible. Revisá el monitor antes de responder.');
 if(m?.type==='quickReview')return {chat:r.chat,kind:r.kind,reason:r.reason};
 if(m?.type==='monitorSnapshot'){const snap=await monitorSnapshot();return {...snap,rows:snap.rows.filter(x=>x.chat===r.chat),projects:[]};}
 if(m?.chat!==r.chat||m.explicit!==true||!['saveTarget','sendTarget','pilotStart','openTarget','openNewTarget','diagnosticUI'].includes(m.type))return err('ACCIÓN NO ADMITIDA EN REVISIÓN');
 const tracked=CMF4.diagnostic.tracked(m.type),started=Date.now();if(tracked)recordDiagnostic(m.type,'REQUEST',r.chat);try{const out=await dispatch(m,null,['sendTarget','pilotStart'].includes(m.type)?r.proof:null);if(tracked)recordDiagnostic(m.type,CMF4.diagnostic.result(out),r.chat,Math.max(0,Date.now()-started),out?.report||out);return out;}catch(e){if(tracked)recordDiagnostic(m.type,'EXCEPTION',r.chat,Math.max(0,Date.now()-started));throw e;}
}
const noticeLabels={RECOVERING:'Continuidad sin confirmar durante 30 minutos; se sigue comprobando',INTERVENCION:'Requiere intervención',INTERVENCION_NORMAL:'Intervención normal',INTERVENCION_CRITICA:'Intervención crítica',WAITING:'Requiere intervención',AUDIT_REQUIRED:'Auditoría pendiente',BLOCKED:'Bloqueado',ERROR:'Error',COMPLETED:'Trabajo completado',LIMIT:'Límite alcanzado',DISCONNECTED:'Sesión perdida; reconectar',REVIEW:'Revisar detención'};
async function nativeNotices(entries){
 if(!chrome.permissions?.contains||!chrome.notifications?.create||!await chrome.permissions.contains({permissions:['notifications']}))return;
 if(chrome.notifications.getPermissionLevel&&await chrome.notifications.getPermissionLevel()!=='granted')return;
 const sent={...await get(notifiedKey)||{}};
 for(const x of entries){
  if(x.read||sent[x.chat]===x.signature)continue;
  Object.defineProperty(sent,x.chat,{value:x.signature,enumerable:true,writable:true,configurable:true});
  await db.set({[notifiedKey]:sent});
  try{await chrome.notifications.create('cm-alert-'+x.chat,{type:'basic',iconUrl:chrome.runtime.getURL('icons/icon32.png'),title:'Chat Monitor · '+x.alias,message:noticeLabels[x.kind]||'Revisar sesión',...(reviewKinds.has(x.kind)&&chrome.notifications.onButtonClicked&&chrome.windows?.create?{buttons:[{title:'Responder'},{title:'Abrir chat'}]}:{})});}catch{}
 }
}
let clickNoticeRegistered=false;
function registerNoticeClick(){if(clickNoticeRegistered||!chrome.notifications?.onClicked)return;chrome.notifications.onClicked.addListener(async id=>{
 if(!id.startsWith('cm-alert-'))return;
 const chat=id.slice('cm-alert-'.length),prefs=await get(prefsKey)||{},row=Object.values(prefs).find(r=>r.chat===chat);
 if(row&&CMF4.route(row.url)?.chat===chat)await openTarget({chat,explicit:true});
});chrome.notifications.onButtonClicked?.addListener((id,index)=>noticeButton(id,index).catch(()=>{}));clickNoticeRegistered=true;}
registerNoticeClick();
chrome.permissions?.onAdded?.addListener(p=>{if(p.permissions?.includes('notifications')){registerNoticeClick();refreshBadge();}});
// Explicit revocation of the expanded host grant stops existing leases; other optional permissions do not affect sessions.
chrome.permissions?.onRemoved?.addListener(p=>{if(p.origins?.includes(CMTabCatalog.pattern))return pauseAll({explicit:true}).catch(()=>{});});
let badgeRunning=false,badgeDirty=false;
function refreshBadge(){
 if(!chrome.action?.setBadgeText)return;
 badgeDirty=true;if(badgeRunning)return;badgeRunning=true;
 (async()=>{try{while(badgeDirty){badgeDirty=false;const entries=(await alertList()).entries,n=entries.filter(x=>!x.read).length;await chrome.action.setBadgeText({text:n?String(n):''});const visible=await notificationEntries(entries);try{await nativeNotices(visible);}catch{}try{await audio?.notify(visible);}catch{}}}catch{}finally{badgeRunning=false;if(badgeDirty)refreshBadge();}})();
}
chrome.storage.onChanged?.addListener((changes,area)=>{
 if(!['local','session'].includes(area))return;
 if(area==='local'){
  for(const [k,v] of Object.entries(changes)){if(!k.startsWith('cm046-report-'))continue;const code=CMF4.diagnostic.transition(v.oldValue,v.newValue);if(code)get(jobKey(k.slice('cm046-report-'.length))).then(j=>{if(j?.chat)recordDiagnostic('reportTransition',code,j.chat,undefined,v.newValue);}).catch(()=>{});}
  if(Object.entries(changes).some(([k,v])=>k.startsWith('cm046-report-')&&v.newValue?.active===false&&v.oldValue?.active!==false))scheduleHistoryRetention();
 }
 if(Object.keys(changes).some(k=>k===prefsKey||k===alertsReadKey||k===inboxKey||k===notificationModeKey||k.startsWith('cmF7Pilot-')||k.startsWith('cmF7Session-')||k.startsWith('cmF6PilotCancel-')||k.startsWith('cm046-report-')))refreshBadge();
});
chrome.runtime.onStartup?.addListener(()=>{refreshBadge();scheduleHistoryRetention();});
chrome.runtime.onInstalled?.addListener(()=>refreshBadge());
// Reconnect only the already selected logical chat in its original tab, with existing browser access.
async function recoverKnownBinding(m,pref,fallback){
 if(!chrome.permissions?.contains||!await chrome.permissions.contains({origins:[CMTabCatalog.pattern]}))return err(fallback);
 let candidates;try{candidates=(await chrome.tabs.query({url:CMTabCatalog.pattern})).filter(t=>Number.isInteger(t.id)&&CMF4.route(t.url)?.chat===m.chat&&(!t.pendingUrl||CMF4.route(t.pendingUrl)?.chat===m.chat));}catch{return err(fallback);}
 if(candidates.length!==1)return err(candidates.length>1?'HAY VARIAS PESTAÑAS DEL MISMO CHAT; ELEGÍ LA ORIGINAL DESDE EL CATÁLOGO':fallback);
 const tab=candidates[0];if(tab.discarded===true)return err('PESTAÑA DESCARGADA; ABRILA Y ESPERÁ QUE CARGUE');
 if(!await chrome.permissions.contains({origins:[CMTabCatalog.pattern]}))return err('ACCESO AL CATÁLOGO REVOCADO');
 const out=await registerTarget({type:'registerTarget',alias:m.alias,tabId:tab.id,url:pref.url,explicit:true});
 if(out.status==='REGISTRADA'){await acknowledgeReconnection(m.chat);return err('RECONECTADO; REVISÁ EL CHAT ANTES DE REANUDAR');}return out;
}
// Revalidation retires only an orphaned or connection-stopped pilot. It never
// grants a new session capability or reconciles an uncertain delivery.
async function acknowledgeReconnection(chat){
 return indexTxn(async()=>{const p=await currentPilot(chat);if(!p||authority.busy(chat)||await enabledPilot(p))return;
  const canceled=!!await get(cancelKey(p.token));
  const lost=p.active&&!canceled&&!await sessionMatches(p)||CMF4.connectionLost({active:false,reason:p.reason});
  if(!lost)return;
  const r=p.job?await get(reportKey(p.job)):null;
  const ended=endedReportFrom(p,r);
  await stopPilotRecord(chat,p.token,ended==='WAITING_ESCALATED'||ended==='LIMIT'?ended:'RECONNECTED');
 });
}
async function reconnectTarget(m){
 if(m.explicit!==true||!validAlias(m.alias)||!validChat(m.chat))return err('RECONEXIÓN NO CONFIRMADA');
 const journal=await get(handoffKey);
 if(affected(journal,m.alias,m.chat))return indexTxn(async()=>{
  const j=await get(handoffKey);
  if(!j||j.finalAlias!==m.alias||j.newChat!==m.chat)return err('DESTINO CAMBIÓ; ACTUALIZÁ EL PANEL');
  if(locks.has(j.binding.tabId)||authority.busy(m.chat))return err('OPERACIÓN EN CURSO');
  locks.add(j.binding.tabId);
  try{const out=await handoffStore().finishReplacement(verifyTarget);return out.status==='complete'?err('CONVERSACIÓN REEMPLAZADA'):handoffPending();}
  catch{return handoffPending();}finally{locks.delete(j.binding.tabId);}
 });
 const prefs=await get(prefsKey)||{},ts=await aliases(),old=Object.hasOwn(ts,m.alias)?ts[m.alias]:null;
 if(!Object.hasOwn(prefs,m.alias)||prefs[m.alias].chat!==m.chat)return err('DESTINO CAMBIÓ');
 if(!old||old.chat!==m.chat)return recoverKnownBinding(m,prefs[m.alias],'ABRÍ EL CHAT ORIGINAL Y PULSÁ REGISTRAR / RECONECTAR');
 let tab;try{tab=await chrome.tabs.get(old.tabId);}catch{return recoverKnownBinding(m,prefs[m.alias],'PESTAÑA NO LOCALIZADA; ABRÍ EL CHAT ORIGINAL Y RECONECTÁ');}
 if(tab.discarded===true){return err('PESTAÑA DESCARGADA; ABRILA Y ESPERÁ QUE CARGUE');}
 if(!tab.url)return err('ACCESO NO CONFIRMADO; ABRÍ EL CHAT ORIGINAL Y RECONECTÁ');
 if(!CMF4.sameChat(tab.url,old.url)){await pausePilot({explicit:true,chat:m.chat});return recoverKnownBinding(m,prefs[m.alias],'CHAT CAMBIÓ; ABRÍ EL ICONO DEL MONITOR EN LA PESTAÑA ACTUAL PARA REGISTRAR O RELEVAR');}
 let doc;try{doc=await probeDocument(tab);}catch(ex){return err(ex?.message==='DOCUMENT_TIMEOUT'?'COMPROBACIÓN PENDIENTE; EL DOCUMENTO NO RESPONDIÓ A TIEMPO, SESIÓN SIN CAMBIOS':'NO SE PUDO CONFIRMAR EL ACCESO; ABRÍ EL CHAT ORIGINAL');}
 if(!doc)return err('DOCUMENTO NO CONFIRMADO; SESIÓN SIN CAMBIOS');
 if(doc===old.documentId){await acknowledgeReconnection(m.chat);return err('CONEXIÓN VERIFICADA');}
 // A positive observation of a different document, not a timeout, justifies canceling the old lease.
 await pausePilot({explicit:true,chat:m.chat});
 const result=await indexTxn(async()=>{
  const current=await get(prefsKey)||{},targets=await aliases(),t=Object.hasOwn(targets,m.alias)?targets[m.alias]:null;
  if(!Object.hasOwn(current,m.alias)||current[m.alias].chat!==m.chat||!t||t.chat!==m.chat||t.tabId!==old.tabId||t.documentId!==old.documentId)return err('DESTINO CAMBIÓ');
  if(locks.has(t.tabId)||authority.busy(m.chat))return err('OPERACIÓN EN CURSO; VOLVÉ A COMPROBAR');
  locks.add(t.tabId);
  try{
   const entry={...t,url:tab.url,documentId:doc};
   if(!await verifyTarget(entry))return err('DOCUMENTO NO CONFIRMADO; VOLVÉ A COMPROBAR');
   const [res]=await boundedProbe(chrome.scripting.executeScript({target:{tabId:tab.id,documentIds:[doc]},files:['profiles.js','engine.js'],world:'ISOLATED'}));
   if(res?.frameId!==0||res.documentId!==doc||!await verifyTarget(entry))return err('DOCUMENTO CAMBIÓ');
   await chrome.storage.session.set({[targetKey]:{...targets,[m.alias]:entry}});
   return err('RECONECTADO; REVISÁ EL CHAT ANTES DE REANUDAR');
  }catch{return err('NO SE PUDO RECONECTAR; ABRÍ EL CHAT ORIGINAL Y RECONECTÁ');}finally{locks.delete(t.tabId);}
 });
 if(result.status.startsWith('RECONECTADO'))await acknowledgeReconnection(m.chat);
 return result;
}
async function reconnectAll(m){
 if(m.explicit!==true)return err('RECONEXIÓN NO CONFIRMADA');
 const rows=(await listTargets()).targets,results=[];
 for(const row of rows){try{const r=await reconnectTarget({alias:row.alias,chat:row.chat,explicit:true});results.push({alias:row.alias,chat:row.chat,status:r.status});}catch{results.push({alias:row.alias,chat:row.chat,status:'NO SE PUDO CONFIRMAR'});}}
 return {results};
}
// Explicit navigation only; never grants access or changes session state.
const openRequests=new Map();
function openTarget(m){
 if(m.explicit!==true||!validChat(m.chat))return Promise.resolve(err('APERTURA NO CONFIRMADA'));
 const key=JSON.stringify([m.chat,m.alias??null,m.type==='openNewTarget'&&m.confirmNew===true]);
 if(openRequests.has(key))return openRequests.get(key);
 const task=openRegistered(m).finally(()=>{if(openRequests.get(key)===task)openRequests.delete(key);});
 openRequests.set(key,task);return task;
}
async function openRegistered(m){
 const prefs=await get(prefsKey)||{},pair=Object.entries(prefs).find(([alias,p])=>p.chat===m.chat&&(m.alias===undefined||alias===m.alias));
 if(!pair||CMF4.route(pair[1].url)?.chat!==m.chat)return err('DESTINO NO DISPONIBLE');
 const [alias,pref]=pair,ts=await aliases(),binding=Object.hasOwn(ts,alias)?ts[alias]:null;
 return err((await CMTabCatalog.registered(chrome,CMF4.route,{chat:m.chat,url:pref.url,binding,confirmNew:m.type==='openNewTarget'&&m.confirmNew===true})).status);
}
async function listTargets(){const targets=await aliases(),data=await db.get(null),prefs=data[prefsKey]||{};return {targets:Object.entries(prefs).map(([alias,p])=>({alias,chat:p.chat,...rowIdentity(data,prefs,p.chat),revision:rowRevision(data,prefs,p),url:p.url,message:p.message,expected:p.expected,cfg:p.cfg,auto:p.auto||{delayMs:10000,limit:2},handoffBalance:balanceView(p,data),handoffResume:resumeView(p,data),handoffResumeParked:parkedResumeView(p,data),registered:!affected(data[handoffKey],alias,p.chat)&&!!(Object.hasOwn(targets,alias)&&targets[alias].chat===p.chat)}))};}
// Dashboard projection from existing local metadata, one index traversal.
// One serialized navigation path for popup, side panel and keyboard command.
// No host or tabs permission; only exact extension-owned panel URL is eligible.
let panelQueue=Promise.resolve();
function focusPanel(){const p=panelQueue.catch(()=>{}).then(async()=>{
 const url=chrome.runtime.getURL('monitor.html')+'?panel=1';
 let ids=new Set(),queried=false,contextsKnown=false;
 if(chrome.runtime.getContexts)try{const contexts=await chrome.runtime.getContexts({contextTypes:['TAB'],documentUrls:[url]});for(const x of contexts)if(x.documentUrl===url&&Number.isInteger(x.tabId)&&x.tabId>=0)ids.add(x.tabId);contextsKnown=true;}catch{}
 let tabs=[];try{tabs=await chrome.tabs.query({});queried=true;for(const t of tabs)if(t.url===url&&Number.isInteger(t.id))ids.add(t.id);}catch{}
 for(const id of ids){let t;try{t=await chrome.tabs.get(id);}catch{continue;}if(t.pendingUrl&&t.pendingUrl!==url||t.url&&t.url!==url)continue;
  try{const updated=await chrome.tabs.update(id,{active:true});if(Number.isInteger(updated?.windowId??t.windowId))await chrome.windows.update(updated?.windowId??t.windowId,{focused:true});return {ok:true,status:'PANEL EXISTENTE ABIERTO'};}catch{return {ok:false,status:'NO SE PUDO ENFOCAR EL PANEL'};}}
 if(!queried||chrome.runtime.getContexts&&!contextsKnown)return {ok:false,status:'NO SE PUDO COMPROBAR SI EL PANEL ESTÁ ABIERTO'};
 try{await chrome.tabs.create({url});return {ok:true,status:'PANEL ABIERTO'};}catch{return {ok:false,status:'NO SE PUDO ABRIR EL PANEL'};}
 });panelQueue=p;return p;}
chrome.commands?.onCommand?.addListener(command=>{if(command==='focus-monitor-panel')return focusPanel().catch(()=>{});if(command==='grant-active-tab')return chrome.runtime.sendMessage?.({type:'activeTabGranted'}).catch(()=>{});});
async function monitorSnapshot(){
 const [data,session]=await Promise.all([db.get(null),chrome.storage.session.get(null)]),ts=session[targetKey]||{},prefs=data[prefsKey]||{},project=data[projectsKey]||CMF4.projects.empty(),idx=data[indexKey]||[],byChat=new Map(),pending=new Map();
 for(const item of idx){const j=data[jobKey(item.id)];if(!j?.chat)continue;const r=data[reportKey(item.id)];if(item.mode==='send'&&(!r||r.active||uncertain.includes(r.delivery)))pending.set(j.chat,(pending.get(j.chat)||0)+1);if(r)byChat.set(j.chat,{mode:j.mode??item.mode,date:j.date,state:r.state,match:r.match===true,ambiguous:r.ambiguous===true,storedActive:r.active===true,observedGeneration:r.observedGeneration===true,delivery:r.delivery,status:r.status,correlated:r.captured?.correlationCandidate===true,protocolVersion:r.protocolVersion??1});}
 const rows=Object.entries(prefs).map(([alias,v])=>{const link=project.links.find(x=>x.chat===v.chat&&!x.archived),group=project.projects.find(x=>x.id===link?.projectId);return {alias,chat:v.chat,...rowIdentity(data,prefs,v.chat),revision:rowRevision(data,prefs,v),url:v.url,message:v.message,expected:v.expected,cfg:v.cfg,auto:v.auto||{delayMs:10000,limit:2},registered:!affected(data[handoffKey],alias,v.chat)&&Object.hasOwn(ts,alias)&&ts[alias]?.chat===v.chat,projectId:group?.id||null,projectArchived:group?.archived===true,projectName:group?group.name+(group.archived?' (archivado)':''):'Sin proyecto',bindingTabId:Object.hasOwn(ts,alias)&&ts[alias]?.chat===v.chat?ts[alias].tabId:null,handoffBalance:balanceView(v,data),handoffResume:resumeView(v,data),handoffResumeParked:parkedResumeView(v,data),session:pilotSnapshotView(v.chat,alias,data,session),progress:rowProgress(v,data),report:byChat.get(v.chat)||null,pending:pending.get(v.chat)||0};});
 return {rows,projects:project.projects,checkedAt:new Date().toISOString()};
}
async function reviewState(m){
 if(!validAlias(m.alias))return err('DESTINO NO ADMITIDO');
 const prefs=await get(prefsKey)||{};if(!Object.hasOwn(prefs,m.alias)||prefs[m.alias].chat!==m.chat)return err('DESTINO NO REGISTRADO O CAMBIÓ');
 const session=await pilotView(m.chat),idx=await get(indexKey)||[];let pending=0;
 for(const item of idx){if(item.mode!=='send')continue;const j=await get(jobKey(item.id));if(j?.chat!==m.chat)continue;const r=await get(reportKey(item.id));if(!r||r.active||uncertain.includes(r.delivery))pending++;}
 return {pending,sessionActive:session.active};
}
async function latestTarget(m){
 if(!validAlias(m.alias))return err('DESTINO NO ADMITIDO');
 const prefs=await get(prefsKey)||{};if(!Object.hasOwn(prefs,m.alias)||prefs[m.alias].chat!==m.chat)return err('DESTINO NO REGISTRADO O CAMBIÓ');
 const idx=await get(indexKey)||[];
 for(const item of idx.slice().reverse()){const j=await get(jobKey(item.id));if(j?.chat!==prefs[m.alias].chat)continue;const r=await get(reportKey(item.id));if(r)return {job:{id:j.id,challenge:j.challenge,date:j.date},report:{...r,storedActive:r.active===true,active:false,archived:true}};}
 return err('SIN INFORME GUARDADO');
}
async function saveTarget(m){
 if(!validAlias(m.alias)||m.explicit!==true||typeof m.text!=='string'||!m.text.trim()||!CMF4.states.includes(m.expected))return err('AJUSTES INVÁLIDOS');
 const cfg=CMF4.config(m.cfg||{});if(m.auto!==undefined&&!CMF4.validAuto(m.auto))return err('AJUSTES AUTOMÁTICOS INVÁLIDOS');
 return indexTxn(async()=>{
  const data=await db.get(null),prefs=data[prefsKey]||{};
  if(!Object.hasOwn(prefs,m.alias)||prefs[m.alias].chat!==m.chat)return err('DESTINO NO REGISTRADO O CAMBIÓ');
  if(m.expectedRevision!==undefined&&m.expectedRevision!==rowRevision(data,prefs,prefs[m.alias]))return err('AJUSTES CAMBIARON; ACTUALIZÁ Y REVISÁ EL BORRADOR');
  const v={...prefs[m.alias],message:m.text,expected:m.expected,cfg,...(m.auto?{auto:CMF4.copyAuto(m.auto)}:{})},next={...prefs,[m.alias]:v};
  await db.set({[prefsKey]:next});return {...err('AJUSTES GUARDADOS'),revision:rowRevision(data,next,v)};
 });
}
async function renameTarget(m){
 if(m.explicit!==true||!validAlias(m.alias)||!validAlias(m.name))return err('NOMBRE NO ADMITIDO');
 return indexTxn(async()=>{if(await pendingHandoff(m.alias,m.chat)||await pendingHandoff(m.name))return handoffPending();const prefs=await get(prefsKey)||{},ts=await aliases();
 if(!Object.hasOwn(prefs,m.alias)||prefs[m.alias].chat!==m.chat)return err('DESTINO CAMBIÓ');
 if(m.name===m.alias)return err('NOMBRE ACTUALIZADO');
 if(Object.hasOwn(prefs,m.name)||Object.hasOwn(ts,m.name))return err('ALIAS YA ASIGNADO');
 const t=Object.hasOwn(ts,m.alias)?ts[m.alias]:null;
 if(t&&locks.has(t.tabId))return err('OPERACIÓN EN CURSO');
 const nextPrefs={...prefs,[m.name]:prefs[m.alias]},nextTs={...ts};delete nextPrefs[m.alias];
 if(t){Object.defineProperty(nextTs,m.name,{value:t,enumerable:true,configurable:true,writable:true});delete nextTs[m.alias];}
 const oldRegistry=await registryFor(prefs,await projectsState()),nextRegistry=registry(nextPrefs,await projectsState(),oldRegistry);
 await db.set({[prefsKey]:nextPrefs,[lineageKey]:nextRegistry});try{await chrome.storage.session.set({[targetKey]:nextTs});}catch{try{await db.set({[prefsKey]:prefs,[lineageKey]:oldRegistry});}catch{}return err('NO SE PUDO CONFIRMAR EL RENOMBRADO; RECONECTÁ EL CHAT');}
 return err('NOMBRE ACTUALIZADO');});
}
async function forgetTarget(m){
 if(!validAlias(m.alias)||m.explicit!==true)return err('ACCIÓN NO CONFIRMADA');
 return indexTxn(async()=>{if(await pendingHandoff(m.alias,m.chat))return handoffPending();const targets=await aliases(),prefs=await get(prefsKey)||{};if(!Object.hasOwn(prefs,m.alias)||prefs[m.alias].chat!==m.chat)return err('DESTINO NO REGISTRADO O CAMBIÓ');const t=Object.hasOwn(targets,m.alias)?targets[m.alias]:null;
 if(t&&locks.has(t.tabId))return err('OPERACIÓN EN CURSO');
 if(t)locks.add(t.tabId);
 try{
 // A live observer must stop before its access is removed. Never clear a delivery latch.
 const idx=await get(indexKey)||[];
 for(const item of idx){const j=await get(jobKey(item.id));if(j?.chat!==m.chat)continue;const r=await get(reportKey(item.id));if(!r?.active)continue;
 if(!t||t.tabId!==j.tabId||t.documentId!==j.documentId)return err('OBSERVACIÓN ANTERIOR SIN CONFIRMAR; RECONECTÁ Y DETENELA');
 const tab=await verifyTarget(t);if(!tab)return err('NO SE PUDO CONFIRMAR LA DETENCIÓN');
 const out=await inject(tab,j,'stop');if(out.active||out.status==='SIN OBSERVACIÓN VIVA')return err('NO SE PUDO CONFIRMAR LA DETENCIÓN');}
 const nextPrefs={...prefs};delete targets[m.alias];delete nextPrefs[m.alias];const lineage=await registryWrite(prefs,nextPrefs);await chrome.storage.session.set({[targetKey]:targets});await db.set({[prefsKey]:nextPrefs,[lineageKey]:lineage});return err('ACCESO RETIRADO');
 }finally{if(t)locks.delete(t.tabId);}});
}
async function registerTarget(m){
 if(m.explicit!==true||!validAlias(m.alias)||!Number.isInteger(m.tabId))return err('REGISTRO NO AUTORIZADO');
 const tab=await chrome.tabs.get(m.tabId);const route=CMF4.route(tab.url);
 if(!route?.chat)return err('CHAT SIN IDENTIDAD O SIN ACCESO; ABRÍ UNA CONVERSACIÓN EXISTENTE');
 if(!CMF4.sameChat(tab.url,m.url))return err('LA DIRECCIÓN DEL CHAT CAMBIÓ; VOLVÉ A ABRIR EL POPUP');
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
 return await indexTxn(async()=>{
 const journal=await get(handoffKey);
 if(affected(journal,m.alias,entry.chat)){
  if(journal.finalAlias!==m.alias||journal.newChat!==entry.chat)return handoffPending();
  try{const out=await handoffStore().finishReplacement(verifyTarget,entry);return out.status==='complete'?{status:'REGISTRADA',alias:m.alias}:handoffPending();}catch{return handoffPending();}
 }
 const targets=await aliases(),prefs=await get(prefsKey)||{};const prior=Object.hasOwn(targets,m.alias)?targets[m.alias]:null,existing=Object.hasOwn(prefs,m.alias)?prefs[m.alias]:null;
 if((prior&&prior.chat!==entry.chat)||(existing&&existing.chat!==entry.chat))return err('ALIAS YA ASIGNADO');
 if(prior&&prior.tabId!==entry.tabId&&await verifyTarget(prior))return err('DESTINO YA REGISTRADO EN OTRA PESTAÑA');
 if(Object.entries(targets).some(([a,t])=>a!==m.alias&&t.chat===entry.chat&&!( !Object.hasOwn(prefs,a)&&existing?.chat===entry.chat))||Object.entries(prefs).some(([a,t])=>a!==m.alias&&t.chat===entry.chat))return err('DESTINO DUPLICADO');
 let initial={};if(!existing?.message||!existing?.auto){try{initial=await readDefaults();}catch{return err('NO SE PUDIERON RECUPERAR LOS VALORES INICIALES GUARDADOS; REVISÁ CONFIGURACIÓN');}}
 // A positively verified new conversation in the same tab supersedes only its old
 // transient binding. Preferences, job history and uncertainty remain attached to the old chat.
 const stale=Object.entries(targets).filter(([a,t])=>a!==m.alias&&t.tabId===entry.tabId&&t.chat!==entry.chat);
 for(const [,t] of stale)await pausePilot({explicit:true,chat:t.chat});
 const priorPilot=await currentPilot(entry.chat);
 if(prior&&prior.chat===entry.chat&&(prior.documentId!==entry.documentId||prior.tabId!==entry.tabId)||priorPilot?.active&&!bindMatches(priorPilot,entry))await pausePilot({explicit:true,chat:entry.chat});

 if(!await verifyTarget(entry))return err('DESTINO CAMBIÓ O ACCESO REVOCADO');
 // Revalidation never deletes a previous delivery latch; only settings persist on disk.
 const nextPrefs={...prefs,[m.alias]:{...existing,chat:entry.chat,url:entry.url,message:existing?.message||initial.message,expected:existing?.expected||initial.expected||'READY',cfg:existing?.cfg||initial.cfg||CMF4.config(await get('cm046Config')||{}),auto:existing?.auto||initial.auto}};
 await db.set({[prefsKey]:nextPrefs,[lineageKey]:await registryWrite(prefs,nextPrefs)});
 const next={...targets,[m.alias]:entry};for(const [a] of stale)delete next[a];for(const [a,t] of Object.entries(targets))if(a!==m.alias&&t.chat===entry.chat&&!Object.hasOwn(prefs,a)&&existing?.chat===entry.chat)delete next[a];await chrome.storage.session.set({[targetKey]:next});return {status:'REGISTRADA',alias:m.alias};});
 }catch(e){return err(e?.message==='DOCUMENT_TIMEOUT'?'EL DOCUMENTO NO RESPONDE; POSIBLE SUSPENSIÓN REAL DEL NAVEGADOR':'NO SE PUDO REGISTRAR: VERIFICÁ EL ACCESO DE LA EXTENSIÓN A ESTE CHAT');}finally{locks.delete(tab.id);}
}
// Explicit recovery of historical local records after a positive navigation away.
// No injection into a different chat, no automatic inference of delivery.
// A failed lookup is not proof of closure. Check only tab IDs in a successful
// browser enumeration; no URL/title collection or new host permission.
async function closedTab(id){try{const tabs=await chrome.tabs.query({});return Array.isArray(tabs)&&tabs.every(t=>Number.isInteger(t.id))&&!tabs.some(t=>t.id===id);}catch{return false;}}
function stopConfirmed(r){return r?.active===false&&typeof r.status==='string'&&!['DESTINO NO ADMITIDO','DOCUMENTO CAMBIÓ','ACCIÓN NO ADMITIDA','PRUEBA INVÁLIDA'].includes(r.status);}
async function priorDocumentGone(prior,t){
 if(prior.tabId===t.tabId)return !!prior.documentId&&prior.documentId!==t.documentId;
 if(!Number.isInteger(prior.tabId)||!prior.documentId)return false;
 let old;try{old=await chrome.tabs.get(prior.tabId);}catch{return closedTab(prior.tabId);}
 if(!CMF4.route(old.url)?.chat||old.discarded===true||old.pendingUrl&&!CMF4.sameChat(old.url,old.pendingUrl))return false;
 try{const doc=await probeDocument(old);return !!doc&&doc!==prior.documentId;}catch{return false;}
}
async function reconcileDeparted(m){
 if(m.explicit!==true||m.humanVerified!==true)return err('CONCILIACIÓN NO CONFIRMADA');
 return indexTxn(async()=>{
  const data=await db.get(null),prefs=data[prefsKey]||{},v=prefs[m.alias];if(!Object.hasOwn(prefs,m.alias)||v.chat!==m.chat||affected(data[handoffKey],m.alias,m.chat))return err('DESTINO CAMBIÓ');
  if(authority.busy(m.chat)||await enabledPilot(await currentPilot(m.chat)))return err('PAUSÁ LA SESIÓN ANTES DE CONCILIAR');
  const pending=d=>(d[indexKey]||[]).filter(i=>i.mode==='send').map(i=>({id:i.id,j:d[jobKey(i.id)],r:d[reportKey(i.id)]})).filter(x=>x.j?.chat===m.chat&&(!x.r||x.r.active||uncertain.includes(x.r.delivery)));
  const jobs=pending(data);if(!jobs.length)return err('SIN ENTREGA PENDIENTE');
  const ids=[...new Set(jobs.map(x=>x.j.tabId))];if(ids.some(id=>!Number.isInteger(id)||locks.has(id)))return err('OPERACIÓN EN CURSO; REVISÁ EL CHAT ORIGINAL');
  ids.forEach(id=>locks.add(id));
  try{
   // A route change alone is not proof of departure. For same-document SPA navigation,
   // explicitly stop the exact old observer by job ID, without touching the new chat's composer.
   const stopped=new Set();
   for(const id of ids){let tab,doc;try{tab=await chrome.tabs.get(id);}catch{if(await closedTab(id))continue;return err('NO SE PUDO CONFIRMAR LA SALIDA DEL CHAT ORIGINAL; ABRILO Y RECONECTÁ');}try{const route=CMF4.route(tab.url);if(!route||route.chat===m.chat||tab.discarded===true||tab.pendingUrl&&CMF4.route(tab.pendingUrl)?.chat!==route.chat)return err('NO SE PUDO CONFIRMAR LA SALIDA DEL CHAT ORIGINAL; ABRILO Y RECONECTÁ');doc=await probeDocument(tab);}catch{return err('NO SE PUDO CONFIRMAR LA SALIDA DEL CHAT ORIGINAL; ABRILO Y RECONECTÁ');}
    if(!doc||jobs.some(x=>x.j.tabId===id&&!x.j.documentId))return err('EL DOCUMENTO ANTERIOR PUEDE SEGUIR ACTIVO; ABRÍ EL CHAT ORIGINAL Y CONCILIÁ');
    for(const item of jobs.filter(x=>x.j.tabId===id&&x.j.documentId===doc)){try{const out=await boundedProbe(inject(tab,item.j,'stop'));if(!stopConfirmed(out))return err('NO SE PUDO CONFIRMAR LA DETENCIÓN DEL MONITOR ANTERIOR');stopped.add(item.id);}catch{return err('NO SE PUDO CONFIRMAR LA DETENCIÓN DEL MONITOR ANTERIOR');}}
   }
   const latest=await db.get(null),remaining=pending(latest);if(remaining.some(x=>{const old=jobs.find(y=>y.id===x.id);return !old||JSON.stringify(old.j)!==JSON.stringify(x.j)||!stopped.has(x.id)&&JSON.stringify(old.r)!==JSON.stringify(x.r);})||authority.busy(m.chat)||await enabledPilot(await currentPilot(m.chat)))return err('EL INFORME CAMBIÓ; REVISÁ Y VOLVÉ A CONCILIAR');
   const write={};for(const {id,r} of remaining){write['cm046-cancel-'+id]=true;write[reportKey(id)]={...(r||{}),active:false,delivery:'RECONCILED',status:'REVISADA MANUALMENTE'};}
   if(Object.keys(write).length)await db.set(write);
   // Preserve tab latch of successor; historical latch is already non-pending.
   return err('ENTREGA CONCILIADA');
  }finally{ids.forEach(id=>locks.delete(id));}
 });
}
async function reconcileTarget(m,t,tab){
 if(m.humanVerified!==true||locks.has(tab.id))return err('CONCILIACIÓN NO CONFIRMADA');
 locks.add(tab.id);
 try{const ts=await aliases(),current=Object.hasOwn(ts,m.alias)?ts[m.alias]:null;if(!current||current.chat!==t.chat||current.tabId!==t.tabId||current.documentId!==t.documentId)return err('DESTINO CAMBIÓ');const j=await currentJob(tab.id);const r=j?.chat===t.chat&&j.documentId===t.documentId?await status(tab,j):null;
 // The confirmation covers stopping the monitor, not stopping generation or asserting delivery.
 // A failed read is not evidence that the observer disappeared.
 if(r?.active&&j.mode!=='send'){try{const stopped=await boundedProbe(inject(tab,j,'stop'));if(!stopConfirmed(stopped))return err('NO SE PUDO CONFIRMAR LA DETENCIÓN');}catch{return err('NO SE PUDO CONFIRMAR LA DETENCIÓN');}}
 const idx=await get(indexKey)||[];for(const item of idx){if(item.mode!=='send')continue;const prior=await get(jobKey(item.id));if(prior?.chat!==t.chat)continue;const saved=await get(reportKey(item.id));if(!saved||saved.active||uncertain.includes(saved.delivery)){
 // A stale document is not proof of delivery. Only a new explicit human verification clears uncertainty.
 const same=prior.tabId===t.tabId&&prior.documentId===t.documentId;
 if(!same&&!await priorDocumentGone(prior,t))return err('LA OBSERVACIÓN ANTERIOR PUEDE SEGUIR ACTIVA EN OTRA PESTAÑA; REVISÁ EL DESTINO ORIGINAL');
 await db.set({['cm046-cancel-'+item.id]:true});
 if(same){try{const out=await boundedProbe(inject(tab,prior,'stop'));if(out.active)return err('OBSERVACIÓN ACTIVA');if(!stopConfirmed(out))return err('NO SE PUDO CONFIRMAR LA DETENCIÓN');}catch{return err('NO SE PUDO CONFIRMAR LA DETENCIÓN');}}
 await db.set({[reportKey(item.id)]:{...(await get(reportKey(item.id))||saved||{}),active:false,delivery:'RECONCILED',status:'REVISADA MANUALMENTE'}});
 }}
 const latch=await get('cm046-latch-'+tab.id),lj=latch?await get(jobKey(latch)):null;if(lj?.chat===t.chat)await db.remove('cm046-latch-'+tab.id);return err('ENTREGA CONCILIADA');
 }finally{locks.delete(tab.id);}
}

let historyScheduled=false,historyDirty=false;
function scheduleHistoryRetention(){
 historyDirty=true;if(historyScheduled)return;historyScheduled=true;
 (async()=>{try{while(historyDirty){historyDirty=false;await runHistoryRetention();}}catch{}finally{historyScheduled=false;if(historyDirty)scheduleHistoryRetention();}})();
}
async function runHistoryRetention(){
 return indexTxn(async()=>{
  if(upgradeBusy||upgradeLocked(await get(upgradeKey)))return {count:0};
  const H=CMF4.history,policy=await get(H.policyKey);
  if(policy?.enabled!==true)return {count:0};
  const data=await db.get(null),items=H.retention(data);
  if(!items.length)return {count:0};
  await db.set(H.plan(data,items).write);
  const keys=H.cleanup(await db.get(null));
  try{await db.remove(keys);await db.remove(H.journal);}catch{return err('LIMPIEZA PENDIENTE; REVISÁ HISTORIAL');}
  refreshBadge();return {count:items.length};
 });
}
async function historyAction(m){
 if(m.explicit!==true)return err('ACCIÓN DE HISTORIAL NO CONFIRMADA');
 const scope={chat:typeof m.chat==='string'?m.chat:null,project:typeof m.project==='string'?m.project:null,before:typeof m.before==='string'?m.before:null};
 if(scope.before&&!Number.isFinite(Date.parse(scope.before)))return err('FECHA INVÁLIDA');
 return indexTxn(async()=>{
  try{
   const data=await db.get(null),H=CMF4.history;
   if(m.type==='historyPreview')return {entries:H.entries(data,scope),pending:!!data[H.journal],policy:H.policy(data),retentionCandidates:H.retention(data).length};
   if(m.type==='historySavePolicy'){
    if(typeof m.enabled!=='boolean'||(m.enabled&&(!Number.isSafeInteger(m.keepPerChat)||m.keepPerChat<1)))return err('POLÍTICA INVÁLIDA');
    await db.set({[H.policyKey]:{enabled:m.enabled,keepPerChat:m.enabled?m.keepPerChat:H.policy(data).keepPerChat}});
    return err(m.enabled?'RETENCIÓN AUTOMÁTICA HABILITADA':'RETENCIÓN AUTOMÁTICA DESACTIVADA');
   }
   if(m.type==='historyExport')return {export:H.exportEntries(data,scope)};
   if(m.type==='historyDelete'){const plan=H.plan(data,m.items);await db.set(plan.write);}
   else if(m.type!=='historyFinishCleanup')return err('ACCIÓN NO ADMITIDA');
   const pending=await db.get(null),keys=H.cleanup(pending);
   try{await db.remove(keys);await db.remove(H.journal);}catch{return err('LIMPIEZA PENDIENTE; REINTENTÁ FINALIZAR DESDE HISTORIAL');}
   refreshBadge();return {...err('HISTORIAL ELIMINADO'),count:keys.length/3};
  }catch(e){return err(e.message||'HISTORIAL NO DISPONIBLE');}
 });
}


 // Explicit same-installation upgrade preparation. The checkpoint is data,
 // never a replacement session capability. No new observation or send path.
 const upgradeKey='cmUpgradeCheckpointV1';
 let upgradeBusy=false,upgradeOrders=0,upgradeEvents=0;
 const upgradeReads=new Set(['monitorSnapshot','listTargets','listProjects','listAlerts','listInbox','history','report','latestTarget','pilotStatus','getDefaults','notificationMode','audioStatus','reviewState','configExport','exportDiagnostic']);
 const upgradeLocked=x=>x&&x.phase!=='RELEASED';
 const upgradeView=x=>({status:!x?'SIN ACTUALIZACIÓN PREPARADA':x.phase==='EXPORTED'?'INSTALACIÓN TRANSFERIDA; ENVÍOS BLOQUEADOS':x.phase==='SEALED'?'ACTUALIZACIÓN PREPARADA; SESIONES PAUSADAS':x.phase==='RELEASED'?'PREPARACIÓN CERRADA; SIN REANUDACIÓN AUTOMÁTICA':'PREPARACIÓN PENDIENTE; ENVÍOS BLOQUEADOS',...(x?.importedUI?{ui:x.importedUI}:{}),...(x?.results?{results:x.results}:{}),checkpoint:x?{id:x.id,phase:x.phase,at:x.at,rows:x.rows.map(({chat,alias,wasEnabled,progress,state,remainingMs,stopConfirmed,authorityRevoked})=>({chat,alias,wasEnabled,progress,state,remainingMs,stopConfirmed,authorityRevoked}))}:null});
 async function prepareUpgrade(m){
  if(m.explicit!==true)return err('PREPARACIÓN NO CONFIRMADA');
  await indexQueue.catch(()=>{});
  let x=await get(upgradeKey);
  if(['SEALED','EXPORTED'].includes(x?.phase))return upgradeView(x);
  if(!upgradeLocked(x)){
   const data=await db.get(null),session=await chrome.storage.session.get(null),prefs=data[prefsKey]||{},at=Date.now(),rows=[],revoked={};
   if(data[handoffKey]||data[CMF4.history.journal])return err('FINALIZÁ EL RELEVO O LA LIMPIEZA DE HISTORIAL ANTES DE PREPARAR');
   for(const [alias,v] of Object.entries(prefs)){
    const p=data[pilotKey(v.chat)],r=p?.job?data[reportKey(p.job)]:null;
    if(!p?.active||data[cancelKey(p.token)])continue;
    const wasEnabled=CMSessionAuthority.leaseMatches(p,session[pilotSession(v.chat)])&&!endedReportFrom(p,r);
    const closed=goodPilotReport(r,p),state=closed?r.state:r?.active?'IN_PROGRESS':r?.state||'UNKNOWN';
    rows.push({chat:v.chat,alias,token:p.token,job:p.job,wasEnabled,progress:logicalProgress(p,r),state,remainingMs:closed&&Number.isFinite(r.countdownDueAt)?Math.max(0,r.countdownDueAt-at):null,report:r??null,waitStreak:p.waitStreak??0,periodicOffset:p.periodicOffset??0,lastPeriodicAttempt:p.lastPeriodicAttempt??0,lastPeriodicRules:p.lastPeriodicRules??[],stopConfirmed:false,authorityRevoked:false});
    revoked[cancelKey(p.token)]=true;
   }
   // Refuse orphan active records rather than silently leave a sender alive.
   if(Object.entries(data).some(([k,p])=>k.startsWith('cmF7Pilot-')&&p?.active&&!data[cancelKey(p.token)]&&!rows.some(row=>row.chat===p.chat&&row.token===p.token)))return err('HAY UNA SESIÓN SIN REGISTRO; REVISÁ ANTES DE PREPARAR');
   x={version:1,id:CMF4.id('UPGRADE'),at,phase:'PREPARING',rows};
   // One storage write fences every previously active token and preserves the
   // exact pre-pause evidence. If it fails, do not claim preparation.
   await db.set({[upgradeKey]:x,...revoked});
  }
  if(x.phase!=='PREPARING'||!Array.isArray(x.rows))return err('PUNTO DE RESTAURACIÓN NO VÁLIDO');
  const rows=[];
  for(const row of x.rows){
   const p=await currentPilot(row.chat);
   if(p?.token!==row.token||!await get(cancelKey(row.token)))return err('SESIÓN CAMBIÓ; PREPARACIÓN PENDIENTE');
   const out=await cancelCurrent(row.chat,row.token);
   const revoked=!!await get(cancelKey(row.token))&&!await sessionMatches(p);
   rows.push({...row,authorityRevoked:revoked,stopConfirmed:row.stopConfirmed===true||out.status?.startsWith('PILOTO PAUSADO;')===true});
  }
  // Stop confirmation can be unknown; authority revocation is mandatory.
  // Preserve uncertainty and never present unknown delivery as a new seed.
  x={...x,rows,phase:rows.every(r=>r.authorityRevoked)?'SEALED':'PREPARING'};
  await db.set({[upgradeKey]:x});
  return upgradeView(x);
 }
 async function releaseUpgrade(m){
  const x=await get(upgradeKey);
  if(m.explicit!==true||x?.phase!=='SEALED'||m.id!==x.id)return err('CIERRE DE PREPARACIÓN NO CONFIRMADO');
  for(const row of x.rows){const p=await currentPilot(row.chat);if(p?.token!==row.token||!await get(cancelKey(row.token))||await sessionMatches(p))return err('AUTORIDAD ANTERIOR NO REVOCADA');}
  const data=await db.get(null),prefs={...(data[prefsKey]||{})},results=[];
  for(const row of x.rows){
   const v=prefs[row.alias],p=data[pilotKey(row.chat)],r=row.job?data[reportKey(row.job)]:null;
   const exact=!!row.job&&data[jobKey(row.job)]?.chat===row.chat&&p?.job===row.job&&p.token===row.token;
   const terminal=r?.state==='COMPLETED'&&r?.match===true&&r?.delivery==='MARKER_RECEIVED';
   const escalated=r?.state==='WAITING'&&r?.delivery==='MARKER_RECEIVED'&&CMF4.nextPolicy(p,'WAITING').reason==='WAITING_ESCALATED';
   // The intentional revocation of a closed countdown writes STOP and a
   // diagnostic event. This is not a new turn or evidence of delivery.
   const comparableReport=value=>{if(!value)return null;const {continuationFailure,trace,controlTrace,diagnosticEvents,diagnosticControlSamples,dropped,controlDropped,gaps,...semantic}=value;return semantic;};
   const stoppedForUpgrade=exact&&row.stopConfirmed===true&&r?.continuationFailure==='STOP'&&goodPilotReport(row.report,p)&&JSON.stringify(comparableReport(r))===JSON.stringify(comparableReport(row.report));
   const closed=exact&&(goodPilotReport(r,p)||stoppedForUpgrade);
   // A late, correlated closure of the exact in-flight job is useful.
   // A change to an already closed report is not a new authorization.
   const sameClosure=!['READY','WAITING'].includes(row.state)||JSON.stringify(r)===JSON.stringify(row.report)||stoppedForUpgrade;
   const pending=exact&&(!r||r.active||uncertain.includes(r.delivery));
   const notSent=exact&&verifiedNotSent(r);
   if(v?.chat!==row.chat||!exact||terminal||escalated||!row.progress||r?.continuationFailure&&!pending&&!stoppedForUpgrade||!sameClosure||(!closed&&!pending&&!notSent)){results.push({chat:row.chat,status:'REVISAR'});continue;}
   const h=await handoffSnapshot(v,row.chat,data),progress=logicalProgress(p,r);
   if(!progress||progress.remaining<=0||progress.limit!==row.progress.limit||progress.remaining>row.progress.remaining+(notSent?1:0)||h.resume?.token!==row.token||h.resume.remaining!==progress.remaining||h.resume.id===v.handoffResume?.id){results.push({chat:row.chat,status:'CRÉDITO ANTERIOR CONSERVADO; REVISAR'});continue;}
   // Preserve reserved/uncertain expenditure: no refund without NOT_SENT.
   // The existing pending-delivery checks still fence both manual and pilot
   // dispatch until the existing reconciliation procedure succeeds.
   const saved={...progress,done:Math.max(row.progress.done,progress.done)};
   const remainingMs=closed&&Number.isFinite(row.remainingMs)?Math.max(0,row.remainingMs):closed&&Number.isFinite(r.countdownDueAt)?Math.max(0,r.countdownDueAt-Date.now()):0;
   const receipt={...h.resume,progress:saved,sourceState:closed?r.state:null,wasEnabled:row.wasEnabled===true,resumable:true,status:'available',priorDestinationToken:row.token,migrationReview:true,migrationJob:row.job,migrationNotBefore:Date.now()+remainingMs};
   Object.defineProperty(prefs,row.alias,{value:{...v,...(h.receipt?{handoffBalance:h.receipt}:{}),handoffResume:receipt,handoffResumeParked:h.parked},enumerable:true,writable:true,configurable:true});
   results.push({chat:row.chat,status:pending?'CRÉDITO CONSERVADO; CONCILIAR ENTREGA':'CRÉDITO RECUPERADO'});
  }
  const next={...x,phase:'RELEASED',results};await db.set({[upgradeKey]:next,[prefsKey]:prefs});return {...upgradeView(next),results};
 }

 // Local installation transfer: persistent data only, never browser authority.
 const upgradeDurable=new Set(['cmF4Preferences','cmF8Projects','cmC2Lineage','cmF9Defaults','cmF8NewsRead','cmF8AlertsRead','cmC3LocalInbox','cmC3NotificationMode','cmF8NativeNotified','cmF8HistoryPolicy','cm046Index','cm044History','cm045History','cm046Config','cmTechnicalLogV1','cmF10Audio','cmF10AudioPlayed']);
 const upgradeRecord=/^(?:cm046-job-|cm046-report-|cm046-cancel-|cmF7Pilot-|cmF6PilotCancel-)[A-Za-z0-9_-]+$/;
 const upgradeTransient=/^(?:cm046-tab-|cm046-latch-|cmF7Session-)[A-Za-z0-9_-]+$/;
 const upgradeUIKey=k=>['cm-theme','cmFloatingPrefsV1','cm071-selected-chat'].includes(k)||/^cm071-draft-[A-Za-z0-9_-]+$/.test(k);
 const upgradeObject=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
 function validUpgradeUI(ui){return upgradeObject(ui)&&Object.entries(ui).every(([k,v])=>upgradeUIKey(k)&&typeof v==='string');}
 function validateTransfer(b){
  if(!upgradeObject(b)||b.format!=='chat-monitor-installation'||b.version!==1||!upgradeObject(b.data)||!validUpgradeUI(b.ui)||!upgradeObject(b.checkpoint))throw Error('ARCHIVO DE MIGRACIÓN NO COMPATIBLE');
  const x=b.checkpoint,data=b.data,prefs=data[prefsKey]||{},projects=data[projectsKey]||CMF4.projects.empty();
  if(x.version!==1||typeof x.id!=='string'||!/^UPGRADE[A-F0-9]+$/.test(x.id)||!Number.isFinite(x.at)||x.phase!=='EXPORTED'||!Array.isArray(x.rows)||Object.keys(data).some(k=>!upgradeDurable.has(k)&&!upgradeRecord.test(k)))throw Error('ESTRUCTURA DE MIGRACIÓN INVÁLIDA');
  if(JSON.stringify(b).length>12*1024*1024)throw Error('ARCHIVO DEMASIADO GRANDE PARA IMPORTACIÓN LOCAL');
  if(!upgradeObject(prefs))throw Error('REGISTROS INVÁLIDOS');
  CMF4.backup.plan(CMF4.backup.exportConfig(prefs,projects),{},CMF4.projects.empty());
  const idx=data[indexKey]||[];
  if(!Array.isArray(idx)||idx.some(i=>!i||typeof i.id!=='string'||data[jobKey(i.id)]?.id!==i.id)||new Set(idx.map(i=>i.id)).size!==idx.length)throw Error('HISTORIAL INCONSISTENTE');
  const chats=new Set();
  for(const row of x.rows){
   const p=data[pilotKey(row.chat)];
   if(!validChat(row.chat)||!validAlias(row.alias)||chats.has(row.chat)||prefs[row.alias]?.chat!==row.chat||p?.token!==row.token||p.job!==row.job||!row.authorityRevoked||data[cancelKey(row.token)]!==true)throw Error('SESIÓN DE ORIGEN NO REVOCADA O INCONSISTENTE');
   chats.add(row.chat);
  }
  for(const [k,p] of Object.entries(data))if(k.startsWith('cmF7Pilot-')&&(!upgradeObject(p)||k!==pilotKey(p.chat)||!validChat(p.chat)||typeof p.token!=='string'||p.active&&!data[cancelKey(p.token)]))throw Error('SESIÓN SIN REVOCACIÓN');
  return {chats:Object.keys(prefs).length,sessions:x.rows.length,reports:idx.length};
 }
 async function transferDigest(b){const bytes=new TextEncoder().encode(JSON.stringify([b.format,b.version,b.checkpoint,b.data,b.ui]));const hash=await crypto.subtle.digest('SHA-256',bytes);return Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('');}
 async function exportUpgrade(m){
  if(m.explicit!==true||!validUpgradeUI(m.ui))return err('EXPORTACIÓN NO CONFIRMADA O AJUSTES INVÁLIDOS');
  const x=await get(upgradeKey);if(!['SEALED','EXPORTED'].includes(x?.phase)||m.id!==x.id)return err('PREPARÁ LA ACTUALIZACIÓN ANTES DE EXPORTAR');
  const data=await db.get(null),saved={};
  for(const [k,v] of Object.entries(data)){
   if(k===upgradeKey||upgradeTransient.test(k))continue;
   if(!upgradeDurable.has(k)&&!upgradeRecord.test(k))return err('EXISTEN DATOS NO CONTEMPLADOS; NO SE EXPORTÓ UNA COPIA INCOMPLETA');
   Object.defineProperty(saved,k,{value:v,enumerable:true,writable:true,configurable:true});
  }
  for(const row of x.rows){const p=await currentPilot(row.chat);if(p?.token!==row.token||await sessionMatches(p)||saved[cancelKey(row.token)]!==true)return err('AUTORIDAD ANTERIOR NO REVOCADA');}
  const sealed={...x,phase:'EXPORTED'},backup={format:'chat-monitor-installation',version:1,checkpoint:sealed,data:saved,ui:m.ui};
  try{validateTransfer(backup);backup.digest=await transferDigest(backup);}catch(e){return err(e.message);}
  await db.set({[upgradeKey]:sealed});return {...upgradeView(sealed),backup};
 }
 async function importUpgrade(m,preview=false){
  if(m.explicit!==true)return err('IMPORTACIÓN NO CONFIRMADA');
  let summary;try{summary=validateTransfer(m.backup);if(typeof m.backup.digest!=='string'||m.backup.digest!==await transferDigest(m.backup))throw Error('INTEGRIDAD DEL ARCHIVO NO CONFIRMADA');}catch(e){return err(e.message);}
  const b=m.backup,data=await db.get(null),current=data[upgradeKey];
  if(current?.importedFrom===b.checkpoint.id)return current.importedDigest===b.digest?{...upgradeView(current),summary,ui:current.importedUI}:err('EL ARCHIVO NO COINCIDE CON LA MIGRACIÓN YA IMPORTADA');
  if(Object.keys(data).some(k=>!['cmTechnicalLogV1','cmF8NativeNotified','cmF10AudioPlayed'].includes(k))||Object.keys(await chrome.storage.session.get(null)).length)return err('DESTINO NO VACÍO; USÁ UNA INSTALACIÓN NUEVA');
  if(preview)return {summary,status:'ARCHIVO COMPATIBLE; SIN CAMBIOS'};
  if(m.sourceDisabled!==true)return err('CONFIRMÁ QUE EL ORIGEN ESTÁ DESACTIVADO Y QUE ESTE ES EL ÚNICO DESTINO');
  const x={...b.checkpoint,phase:'SEALED',importedFrom:b.checkpoint.id,importedDigest:b.digest,importedUI:b.ui},write={...b.data,[upgradeKey]:x};
  for(const [k,p] of Object.entries(write))if(k.startsWith('cmF7Pilot-')){if(p.active)write[k]={...p,active:false,phase:'PILOTO DETENIDO',reason:p.reason||'MIGRATION'};write[cancelKey(p.token)]=true;}
  await db.set(write);return {...upgradeView(x),summary,ui:b.ui};
 }

 async function dispatch(m,pilot=null,reviewProof=null){
  if(!m||typeof m.type!=='string')return err('ACCIÓN NO ADMITIDA');
  if(m.type==='upgradeStatus')return upgradeView(await get(upgradeKey));
  if(['upgradePrepare','upgradeRelease','upgradeExport','upgradePreview','upgradeImport'].includes(m.type)){
   if(upgradeBusy||upgradeOrders||upgradeEvents)return err('OPERACIÓN EN CURSO; VOLVÉ A PREPARAR');
   upgradeBusy=true;
   try{return await (m.type==='upgradePrepare'?prepareUpgrade(m):m.type==='upgradeRelease'?releaseUpgrade(m):m.type==='upgradeExport'?exportUpgrade(m):importUpgrade(m,m.type==='upgradePreview'));}finally{upgradeBusy=false;}
  }
  if(upgradeReads.has(m.type))return dispatchCore(m,pilot,reviewProof);
  // Claim synchronously before storage reads so preparation cannot race
  // an already admitted order. Explicit pause controls remain available.
  if(upgradeBusy)return err('PREPARANDO ACTUALIZACIÓN; ENVÍOS BLOQUEADOS');
  upgradeOrders++;
  try{
   if(upgradeLocked(await get(upgradeKey))&&!['pilotPause','pilotPauseAll'].includes(m.type))return err('ACTUALIZACIÓN PREPARADA; CERRÁ LA PREPARACIÓN ANTES DE MODIFICAR');
   return await dispatchCore(m,pilot,reviewProof);
  }finally{upgradeOrders--;}
 }

 async function dispatchCore(m,pilot=null,reviewProof=null){
 if(!m||typeof m.type!=='string')return err('ACCIÓN NO ADMITIDA');
 if(!pilot){
  if(m.type==='pilotStart'){if(await pendingHandoff(m.alias,m.chat))return handoffPending();if(!validChat(m.chat))return err('DESTINO NO ADMITIDO');const e=epoch(m.chat);return pilotTxn(m.chat,()=>startPilot(m,e,reviewProof));}
  if(m.type==='pilotStatus')return validChat(m.chat)?pilotView(m.chat):{sessions:await Promise.all((await knownChats()).map(pilotView))};
  if(m.type==='pilotPause')return pausePilot(m);
  if(m.type==='pilotPauseAll')return pauseAll(m);
  if(m.type==='renameTarget')return renameTarget(m);
  if(m.type==='updateDestination'){
   const before=epoch(m.newChat),out=await updateDestination(m);
   if(m.resume!==true||out.status!=='CHAT ACTUALIZADO; SIN ENVÍO DUPLICADO'||!unchanged(m.newChat,before))return out;
   const v=(await get(prefsKey)||{})[m.name],h=v?.handoffResume;
   if(!h?.wasEnabled||h.status!=='available'||h.remaining<1)return out;
   const r=await resumeDestination({alias:m.name,chat:m.newChat,resumeId:h.id,expectedRemaining:h.remaining,explicit:m.explicit});
   return {...out,resume:r, status:r?.job?'CHAT ACTUALIZADO; '+(r.report?.status||'ARRANQUE REGISTRADO'):'CHAT ACTUALIZADO; '+(r.status||'REVISÁ EL ARRANQUE')};
  }
  if(m.type==='resumeDestination')return resumeDestination(m);
  if(m.type==='recoverHandoffBalance')return recoverHandoffBalance(m);
  if(m.type==='recoverResumeCredit')return recoverHandoffBalance(m,'handoffResume');
  if(m.type==='selectResumeCredit')return selectResumeCredit(m);
  if(['sendTarget','observeTarget','stopTarget','forgetTarget','registerTarget','reconcileTarget'].includes(m.type)){
   const chat=m.type==='registerTarget'?CMF4.route(m.url)?.chat:m.chat;
   const running=await currentPilot(chat);
   if(authority.busy(chat)||running?.active&&await enabledPilot(running)){
    await pausePilot({explicit:true,chat,token:running?.token});
    return err('PILOTO PAUSADO; REPETÍ LA ACCIÓN MANUAL SI CORRESPONDE');
   }
  }
 }
 if(['historyPreview','historyExport','historyDelete','historyFinishCleanup','historySavePolicy'].includes(m.type))return historyAction(m);
 if(['listProjects','createProject','renameProject','archiveProject','attachProject','moveProjectChat','replaceProjectChat'].includes(m.type))return projectAction(m);
 if(['targetNews','generalNews'].includes(m.type))return operationalNews({...m,allVersions:false});
 if(m.type==='activityFeed')return operationalNews({...m,type:'generalNews',allVersions:true});
 if(m.type==='monitorSnapshot')return monitorSnapshot();
 if(m.type==='diagnosticExport')return exportDiagnostic(m);
 if(m.type==='diagnosticUI'&&m.explicit===true&&({uiStart:['REQUEST'],uiBlocked:['BLOCKED_CONNECTION','BLOCKED_PENDING','ACTIVE'],uiCancel:['CANCELED'],uiError:['EXCEPTION']}[m.action]||[]).includes(m.code)){await recordDiagnostic(m.action,m.code,m.chat);return {ok:true};}
 if(m.type==='listOpenChats'&&m.explicit===true){const [p,s]=await Promise.all([get(prefsKey),aliases()]);return tabCatalog.list(Object.entries(p||{}).map(([alias,r])=>({chat:r.chat,alias,bindingTabId:s[alias]?.chat===r.chat?s[alias].tabId:null})));}
 if(m.type==='openCatalogTab')return tabCatalog.open(m);
 if(m.type==='inspectCatalogTab')return tabCatalog.inspect(m);
 if(m.type==='focusPanel'&&m.explicit===true)return focusPanel();
 if(m.type==='quickReviewPrepare'&&m.explicit===true&&validChat(m.chat)){
  const a=(await alertList()).entries.find(x=>x.chat===m.chat&&reviewKinds.has(x.kind)),live=a&&await currentReviewAlert(m.chat,a.signature);
  return live?{kind:live.kind,reason:live.reason,signature:live.signature,proof:live.proof}:err('La intervención cambió o no está disponible.');
 }
 if(m.type==='quickReviewRespond'&&m.explicit===true&&validChat(m.chat)){
  const live=await currentReviewAlert(m.chat,m.signature),data=await db.get(null),prefs=data[prefsKey]||{},v=prefs[m.alias];
  if(!live||JSON.stringify(live.proof)!==JSON.stringify(m.proof)||v?.chat!==m.chat||rowRevision(data,prefs,v)!==m.revision||!['pilotStart','sendTarget'].includes(m.order?.type))return err('La intervención o sus ajustes cambiaron; no se envió.');
  return dispatch({...m.order,chat:m.chat,alias:m.alias,explicit:true},null,live.proof);
 }
 if(m.type==='quickReviewOpen'&&m.explicit===true&&validChat(m.chat)){const live=(await alertList()).entries.find(x=>x.chat===m.chat&&reviewKinds.has(x.kind));const out=await openQuickReview(live);return {...out,status:out.ok?'Revisión abierta':'No hay una intervención vigente; revisá el panel.'};}
 if(m.type==='audioStatus')return audio?audio.status():{available:false,enabled:false};
 if(m.type==='audioEnable'&&m.explicit===true&&typeof m.enabled==='boolean')return audio?audio.enable(m.enabled):err('AUDIO NO DISPONIBLE');
 if(m.type==='audioTest'&&m.explicit===true)return audio?audio.test():err('AUDIO NO DISPONIBLE');
 if(m.type==='configExport'&&m.explicit===true)return indexTxn(async()=>{const prefs=await get(prefsKey)||{},projects=await projectsState();return {backup:{...CMF4.backup.exportConfig(prefs,projects),lineage:await registryFor(prefs,projects)}};});
 if(['configPreview','configImport'].includes(m.type)&&m.explicit===true)return indexTxn(async()=>{try{
 const prefs=await get(prefsKey)||{},projects=await projectsState(),lineage=await registryFor(prefs,projects),plan=CMF4.backup.plan(m.backup,prefs,projects);
 const merged=CMLineage.mergeBackup(lineage,m.backup.lineage,plan.prefs,plan.summary.added,plan.projects);
 const summary={...plan.summary,skipped:[...plan.summary.skipped,...merged.skipped.map(x=>'Identidad histórica: '+x)]},signature=JSON.stringify([plan.signature,lineage]);
 if(m.type==='configPreview')return {summary,signature};
 if(m.signature!==signature)return err('AJUSTES CAMBIARON; VOLVÉ A PREVISUALIZAR');
 if(await get(handoffKey))return handoffPending();
 await db.set({[prefsKey]:plan.prefs,[projectsKey]:plan.projects,[lineageKey]:merged.registry});
 return {...err('RESPALDO IMPORTADO; RECONECTÁ LOS NUEVOS CHATS'),summary};
 }catch(ex){return err(ex.message);}});
 if(m.type==='getDefaults'){try{return await readDefaults();}catch{return err('NO SE PUDIERON RECUPERAR LOS VALORES INICIALES GUARDADOS; REVISÁ CONFIGURACIÓN');}}
 if(m.type==='saveDefaults')return saveDefaults(m);
 if(m.type==='ackNews')return acknowledgeNews(m);
 if(m.type==='listAlerts'){refreshBadge();return alertList();}
 if(m.type==='ackAlerts')return acknowledgeAlerts(m);
 if(m.type==='listInbox')return inboxView();
 if(m.type==='notificationMode')return {mode:await notificationMode()};
 if(m.type==='saveNotificationMode'){if(m.explicit!==true||!['all','critical'].includes(m.mode))return err('PREFERENCIA NO CONFIRMADA');await db.set({[notificationModeKey]:m.mode});refreshBadge();return {mode:m.mode,status:'PREFERENCIA DE AVISOS GUARDADA'};}
 if(m.type==='saveInbox')return saveInbox(m);
 if(m.type==='archiveInbox')return archiveInbox(m);
 if(m.type==='recoverInbox')return recoverInbox(m);
 if(m.type==='reconnectTarget')return reconnectTarget(m);
 if(m.type==='reconnectAll')return reconnectAll(m);
 if(['openTarget','openNewTarget'].includes(m.type))return openTarget(m);
 if(m.type==='listTargets')return listTargets();
 if(m.type==='latestTarget')return latestTarget(m);
 if(m.type==='reviewState')return reviewState(m);
 if(m.type==='saveTarget')return saveTarget(m);
 if(m.type==='forgetTarget')return forgetTarget(m);
 if(m.type==='registerTarget')return registerTarget(m);
 let registered=null;
 if(['sendTarget','observeTarget','statusTarget','stopTarget','reconcileTarget'].includes(m.type)){
  if(['sendTarget','observeTarget'].includes(m.type)&&await pendingHandoff(m.alias,m.chat))return handoffPending();
  if(!validAlias(m.alias))return err('DESTINO NO ADMITIDO');
  const targets=await aliases(),prefs=await get(prefsKey)||{};registered=Object.hasOwn(targets,m.alias)?targets[m.alias]:null;
  if(registered&&registered.chat!==m.chat)return err('DESTINO CAMBIÓ');
  if(!Object.hasOwn(prefs,m.alias)||prefs[m.alias].chat!==m.chat)return err('DESTINO CAMBIÓ');
  const tab=await verifyTarget(registered,!pilot);if(!tab)return m.type==='reconcileTarget'?reconcileDeparted(m):err('DESTINO CAMBIÓ O NO REGISTRADO');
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
 const tab=await chrome.tabs.get(m.tabId);if(!CMF4.sameChat(tab.url,m.url))return err('DESTINO CAMBIÓ O NO ADMITIDO');
 if(locks.has(tab.id)){if(m.type==='stop')return err('OPERACIÓN EN CURSO; DETENÉ LA GENERACIÓN DESDE EL CHAT SI ES NECESARIO');return err('OPERACIÓN EN CURSO');}locks.add(tab.id);
 try{
  const currentTargets=await aliases(),currentPrefs=await get(prefsKey)||{},current=Object.hasOwn(currentTargets,m.alias)?currentTargets[m.alias]:null;
  if(!Object.hasOwn(currentPrefs,m.alias)||currentPrefs[m.alias].chat!==m.chat)return err('DESTINO CAMBIÓ O NO REGISTRADO');
  if(!current||current.chat!==registered.chat||current.tabId!==registered.tabId||current.documentId!==registered.documentId||!CMF4.sameChat(current.url,registered.url))return err('DESTINO CAMBIÓ O NO REGISTRADO');
  let j=await currentJob(tab.id);if(j&&(j.chat!==registered.chat||j.documentId!==registered.documentId))j=null;let r=j?await status(tab,j):null;
  if(m.type==='status'){
   if(j&&r?.archived===true&&r.status==='OBSERVACIÓN INTERRUMPIDA; INFORME GUARDADO'){
    const p=await currentPilot(j.chat);if(p?.active&&p.job===j.id&&bindMatches(p,registered)&&await enabledPilot(p))await pausePilot({explicit:true,chat:j.chat,token:p.token});
   }
   return {job:j,report:r?(r.active?r:{...r,archived:true}):err('SIN PRUEBA')};
  }
  if(m.type==='stop'){if(!j)return err('SIN PRUEBA');if(!r?.active)return r;try{return await boundedProbe(inject(tab,j,'stop'));}catch{return err('NO SE PUDO CONFIRMAR LA DETENCIÓN');}}
  if(!['send','observe'].includes(m.type)||!CMF4.states.includes(m.expected))return err('ACCIÓN NO ADMITIDA');
  if(r?.active){if(m.type==='send')return err('HAY UNA OBSERVACIÓN ACTIVA; DETENELA O ESPERÁ SU RESULTADO');try{r=await inject(tab,j,'stop');if(r.active)return err('NO SE PUDO REEMPLAZAR LA OBSERVACIÓN');}catch{return err('NO SE PUDO DETENER LA OBSERVACIÓN ANTERIOR');}}
  if(j&&uncertain.includes(r?.delivery)){if(m.type==='send')return err('ENTREGA ANTERIOR INCIERTA; REVISÁ EL CHAT Y PULSÁ CONCILIAR');}
  // Manual observation remains available, but must not erase a pending send latch.
  if(m.type==='send'){if(!registered||m.explicit!==true)return err('ORDEN NO AUTORIZADA');const latch=await get('cm046-latch-'+tab.id);if(latch){const lj=await get(jobKey(latch));if(!lj||lj.chat===registered.chat){const lr=await get(reportKey(latch));if(!lr||lr.active||uncertain.includes(lr.delivery))return err('ENTREGA ANTERIOR INCIERTA; REVISÁ Y CONCILIÁ');}}}
  j={tabId:tab.id,id:CMF4.id('OBS'),challenge:CMF4.id('SYNTH'),protocolVersion:CMF4.protocolVersion(m.text),expected:m.expected,cfg:CMF4.config(m.cfg||{}),mode:m.type,chat:CMF4.route(tab.url).chat,date:new Date().toISOString(),documentId:registered?.documentId||null};
  let balanceFailure=false,inboxFailure=false,reviewFailure=false;
  const initial={...err('PREPARADA'),active:true,delivery:m.type==='send'?'RESERVED':'MANUAL'};const reserved=await indexTxn(async()=>{const idx=await get(indexKey)||[];if(reviewProof&&(reviewProof.chat!==j.chat||!reviewProofMatches(reviewProof,await db.get(null)))){reviewFailure=true;return false;}if(m.type==='send'&&j.chat){for(const item of idx){if(item.mode!=='send')continue;const prior=await get(jobKey(item.id));if(prior?.chat!==j.chat)continue;const pr=await get(reportKey(item.id));if(!pr||pr.active||uncertain.includes(pr.delivery))return false;}}let inboxWrite={};if(m.inboxId!==undefined){
   const view=await inboxView(),q=view.entries.find(x=>x.id===m.inboxId);
   if(m.type!=='send'||(pilot&&pilot.attempt!==0)||m.explicit!==true||!q||!q.current||q.archived===true||q.responseJob||q.chat!==j.chat||q.alias!==m.alias||!CMF4.matchesReplyProtocol(m.text,q.reply)||m.inboxSignature!==q.signature){inboxFailure=true;return false;}
   const records=await get(inboxKey)||[],a=view.candidates.find(x=>x.chat===q.chat&&x.job===q.job&&x.signature===q.signature&&(!x.retryId||x.retryId===q.id));
   if(!a){inboxFailure=true;return false;}
   const source=await get(reportKey(q.job));
   inboxWrite={[inboxKey]:records.map(x=>x.id===q.id?{...x,responseJob:j.id,responseDate:j.date,responseSource:JSON.stringify(source),responseKind:a.kind}:x)};
  }
  let balanceWrite={};if(m.handoffId!==undefined){
   const key=m.resumeCredit===true?'handoffResume':'handoffBalance';
   const prefs=await get(prefsKey)||{},v=prefs[m.alias],h=v?.[key];
   if(m.type!=='send'||v?.chat!==j.chat||h?.id!==m.handoffId||(m.resumeCredit===true?!resumableCredit(h):h.status!=='available')||!Number.isSafeInteger(h.remaining)||h.remaining<1||(m.expectedRemaining!==undefined&&m.expectedRemaining!==h.remaining)||(!pilot&&h.remaining!==1)||(pilot&&(pilot.attempt!==0||h.remaining<2))){balanceFailure=true;return false;}
   if(m.resumeCredit===true&&(!resumableCredit(h)||m.text!==resumeSeed(h).text||h.migrationReview===true&&(m.humanVerified!==true||Date.now()<h.migrationNotBefore))){balanceFailure=true;return false;}
   if(pilot){const p=await currentPilot(j.chat);if(p?.token!==pilot.token||p.limit!==h.remaining-1||(m.resumeCredit===true&&p.message!==h.message)){balanceFailure=true;return false;}}
   // The receipt and reserved job share a single durable storage transaction.
   balanceWrite={[prefsKey]:{...prefs,[m.alias]:{...v,[key]:{...h,status:'reserved',remaining:0,reservedMessages:h.remaining,job:j.id,...(pilot?{pilotToken:pilot.token}:{})}}}};
  }
  let pilotWrite={};if(pilot){const rec=await pilotReservation(pilot,j,registered);if(!rec)return false;pilotWrite={[pilotKey(j.chat)]:rec};pilot={...pilot,limit:rec.limit,delayMs:rec.delayMs,protocolVersion:rec.protocolVersion??1,waitStreak:rec.waitStreak??0,...(rec.waitDelays!==undefined?{waitDelays:rec.waitDelays}:{})};}await db.set({...inboxWrite,...balanceWrite,...pilotWrite,[tabKey(tab.id)]:j.id,[jobKey(j.id)]:j,[reportKey(j.id)]:initial,[indexKey]:[...idx,{id:j.id,date:j.date,expected:j.expected,mode:j.mode}],...(m.type==='send'?{['cm046-latch-'+tab.id]:j.id}:{})});return true;});if(!reserved)return err(reviewFailure?'LA INTERVENCIÓN CAMBIÓ; NO SE ENVIÓ':inboxFailure?'SOLICITUD CAMBIÓ O YA TIENE UNA RESPUESTA REGISTRADA':balanceFailure?'SALDO CAMBIÓ O YA FUE RESERVADO':'ESTE CHAT YA TIENE UNA PRUEBA ACTIVA O INCIERTA; REVISÁ SU INFORME');
  try{const out=await inject(tab,j,'start',{...j,text:m.type==='send'?m.text:undefined,...(pilot?{pilot:{token:pilot.token,attempt:pilot.attempt,source:pilot.source,limit:pilot.limit,delayMs:pilot.delayMs,protocolVersion:pilot.protocolVersion,waitStreak:pilot.waitStreak,...(pilot.waitDelays!==undefined?{waitDelays:pilot.waitDelays}:{})}}:{})});if(!out.active){const saved=await get(reportKey(j.id));if(!saved||saved.active)await archive(j,{...out,delivery:out.delivery||'UNCERTAIN'});}return {job:j,report:out};}catch{const saved=await get(reportKey(j.id));return {job:j,report:{...saved,status:'NO SE PUDO CONFIRMAR EL ARRANQUE; CONSULTÁ RESULTADO',active:false}};}
 }finally{locks.delete(tab.id);}
}

// Single supervised pilot; no background keepalive or catch-up. Local durable journal,
// session capability cleared by browser restart; only a live document can request a due send.
const pilotKey=c=>'cmF7Pilot-'+c,pilotSession=c=>'cmF7Session-'+c,cancelKey=t=>'cmF6PilotCancel-'+t;
const authority=CMSessionAuthority.create(),epoch=authority.epoch,unchanged=authority.unchanged,pilotTxn=authority.txn;
const validChat=c=>typeof c==='string'&&/^[A-Za-z0-9_-]+$/.test(c);
const currentPilot=c=>validChat(c)?get(pilotKey(c)):null;
const aliasFor=async chat=>Object.entries(await aliases()).find(([,t])=>t.chat===chat)?.[0]||null;
const knownChats=async()=>[...new Set(Object.values(await get(prefsKey)||{}).map(t=>t.chat).filter(validChat))];
async function sessionMatches(p){if(!p)return false;const k=pilotSession(p.chat),s=(await chrome.storage.session.get(k))[k];return CMSessionAuthority.leaseMatches(p,s);}
async function enabledPilot(p){if(!p?.active)return false;const start=epoch(p.chat);return !authority.blocked(p.chat)&&await sessionMatches(p)&&!await get(cancelKey(p.token))&&unchanged(p.chat,start);}
const bindMatches=(p,t)=>!!t&&p.chat===t.chat&&p.tabId===t.tabId&&p.documentId===t.documentId&&CMF4.sameChat(p.url,t.url);
async function endedReport(p){return p?.phase==='WATCHING'&&p.job?endedReportFrom(p,await get(reportKey(p.job))):null;}
function endedReportFrom(p,r){
 if(p?.phase!=='WATCHING'||!p.job)return null;
 // A durable lease failure survives a lost pilotEnded message. It is not a delivery failure.
 if(r?.active===false&&r.continuationFailure)return ['HUMAN','STOP'].includes(r.continuationFailure)?r.continuationFailure:'CONTINUATION_'+r.continuationFailure;
 // A complete READY/WAITING report may legitimately retain a live countdown lease.
 if(r?.active!==false)return null;
 if(goodPilotReport(r,p))return p.attempt===p.limit?'LIMIT':null;
 if(goodPilotReport(r,p,true)&&CMF4.nextPolicy(p,r.state).reason==='WAITING_ESCALATED')return 'WAITING_ESCALATED';
 return typeof r.status==='string'?r.status:'OBSERVACIÓN TERMINADA';
}
async function pilotView(chat){const p=await currentPilot(chat);if(!p)return {status:'PILOTO DESACTIVADO',active:false,attempt:0};
 const enabled=await enabledPilot(p),stored=p.job?await get(reportKey(p.job)):null,canceled=p.active&&await get(cancelKey(p.token));return pilotProjection(p,enabled,canceled,stored,await aliasFor(p.chat)||p.alias);}
function pilotSnapshotView(chat,alias,data,session){const p=data[pilotKey(chat)];if(!p)return {status:'PILOTO DESACTIVADO',active:false,attempt:0};const s=session[pilotSession(chat)],canceled=p.active&&data[cancelKey(p.token)],enabled=!!p.active&&!authority.blocked(chat)&&CMSessionAuthority.leaseMatches(p,s)&&!canceled;return pilotProjection(p,enabled,canceled,p.job?data[reportKey(p.job)]:null,alias);}
function pilotProjection(p,enabled,canceled,stored,alias){const ended=enabled?endedReportFrom(p,stored):null,policy=CMF4.nextPolicy(p,stored?.state),awaitingLease=p.phase==='WATCHING'&&p.stage!=='COUNTDOWN'&&p.attempt<p.limit&&goodPilotReport(stored,p),overdue=awaitingLease&&Number.isFinite(stored?.countdownDueAt)&&stored.countdownDueAt<=Date.now(),pending=stored?.active&&['ESPERANDO CONTROL DE CIERRE','ESPERANDO MARCADOR O CIERRE','ESPERANDO FIN DE GENERACIÓN','ESPERANDO BOTÓN ENVIAR'].includes(stored.status)?stored.status:null;
 return {status:ended?'OBSERVACIÓN TERMINADA · '+ended:enabled?(Number.isFinite(p.connectionPendingSince)?(p.pendingKind==='CONTROL'?'VERIFICANDO CONTINUIDAD':'RECUPERANDO CONEXIÓN'):p.stage==='COUNTDOWN'?'ESPERA DE '+((policy.allow?policy.delayMs:p.delayMs)/1000)+' S':awaitingLease?(overdue?'CONTINUACIÓN VENCIDA SIN CONFIRMAR':'CIERRE GUARDADO; LEASE SIN CONFIRMAR'):pending||p.phase):canceled?'PILOTO PAUSADO':p.active?'PILOTO DETENIDO O SESIÓN PERDIDA':p.phase,active:enabled&&!ended,connectionPendingSince:enabled?p.connectionPendingSince??null:null,attempt:p.attempt,limit:p.limit,delayMs:p.delayMs,waitStreak:policy.streak??p.waitStreak??0,...(p.waitDelays!==undefined?{waitTotal:CMF4.waitDelays(p).length+1}:{}),temporaryWait:enabled&&!ended&&p.stage==='COUNTDOWN'&&stored?.state==='WAITING'&&p.protocolVersion===2&&goodPilotReport(stored,p),estimatedDueAt:enabled&&!ended&&(p.stage==='COUNTDOWN'||awaitingLease)&&Number.isFinite(stored?.countdownDueAt)&&goodPilotReport(stored,p)?stored.countdownDueAt:null,chat:p.chat,alias,reason:ended||p.reason||null};}
async function cancelCurrent(chat,token){
 const p=await currentPilot(chat);if(!p?.active||token&&token!==p.token)return pilotView(chat);
 await db.set({[cancelKey(p.token)]:true});await chrome.storage.session.remove(pilotSession(chat));
 let confirmed=false;try{const t={tabId:p.tabId,documentId:p.documentId,url:p.url,chat:p.chat};const tab=await verifyTarget(t);if(tab){const out=await boundedProbe(inject(tab,{id:p.job,documentId:p.documentId},'pilotStop',{token:p.token}));confirmed=stopConfirmed(out);}}catch{}
 return {status:confirmed?'PILOTO PAUSADO; REVISÁ SI HABÍA UN ENVÍO EN CURSO':'AUTORIZACIÓN DE ENVÍO REVOCADA; DETENCIÓN DEL MONITOR NO CONFIRMADA',active:false,attempt:p.attempt,alias:p.alias,chat};
}
async function pausePilot(m){
 if(m.explicit!==true||!validChat(m.chat))return err('PAUSA NO CONFIRMADA');
 const c=m.chat,done=authority.pause(c);
 try{return await cancelCurrent(c,m.token);}finally{done();}
}
async function pauseAll(m){
 if(m.explicit!==true)return err('PAUSA NO CONFIRMADA');
 const done=authority.pauseAll();
 try{const chats=await knownChats();await Promise.all(chats.map(c=>pausePilot({explicit:true,chat:c})));return err('TODOS LOS PILOTOS PAUSADOS');}finally{done();}
}
function validTemplate(text){return typeof text==='string'&&text.trim()&&(CMF4.fullV2Template(text)||text.includes('[[CM:READY:{{CM_NONCE}}]]'));}
// The user explicitly chooses to send a new seed, rather than adopt a
// message already sent manually. Uses the existing supervised send path.
async function resumeDestination(m){
 if(m.explicit!==true||!validAlias(m.alias)||!validChat(m.chat)||typeof m.resumeId!=='string')return err('REANUDACIÓN NO CONFIRMADA');
 const prefs=await get(prefsKey)||{},v=prefs[m.alias],h=v?.handoffResume;
 if(v?.chat!==m.chat||h?.id!==m.resumeId||!resumableCredit(h)||h.remaining!==m.expectedRemaining||!Number.isSafeInteger(h.remaining)||h.remaining<1||!validTemplate(h.message))return err('SALDO DE SESIÓN NO DISPONIBLE');
 if(h.migrationReview===true&&m.humanVerified!==true)return err('REVISÁ EL ÚLTIMO TURNO ANTES DE REANUDAR');
 if(h.migrationReview===true&&Number.isFinite(h.migrationNotBefore)&&Date.now()<h.migrationNotBefore)return err('ESPERA CONSERVADA; FALTAN '+Math.ceil((h.migrationNotBefore-Date.now())/1000)+' S');
 const seed=resumeSeed(h),common={alias:m.alias,chat:m.chat,text:h.message,expected:'READY',cfg:h.cfg||{},explicit:true,handoffId:h.id,expectedRemaining:h.remaining,resumeCredit:true,...(h.migrationReview===true?{humanVerified:true}:{})};
 if(h.remaining===1)return dispatch({...common,text:seed.text,type:'sendTarget'});
 return dispatch({...common,type:'pilotStart',seedText:seed.text,supervised:true,auto:{delayMs:h.delayMs,limit:h.remaining-1,periodic:h.periodic,periodicRules:h.periodicRules,...(h.waitDelays!==undefined?{waitDelays:h.waitDelays}:{})},resumeOffset:(savedResumeProgress(h)?.done??((h.periodicOffset??0)+h.attempt))+1,resumeLastPeriodic:seed.last,resumeLastPeriodicRules:seed.lastRules,resumeWaitStreak:seed.waitStreak});
}
async function startPilot(m,epoch,reviewProof=null){
 if(m.handoffId!==undefined){const prefs=await get(prefsKey)||{},v=prefs[m.alias],h=v?.[m.resumeCredit===true?'handoffResume':'handoffBalance'];if(v?.chat!==m.chat||h?.id!==m.handoffId||(m.resumeCredit===true?!resumableCredit(h):h.status!=='available')||!Number.isSafeInteger(h.remaining)||h.remaining<2||(m.expectedRemaining!==undefined&&m.expectedRemaining!==h.remaining))return err('SALDO NO DISPONIBLE');m={...m,auto:{...m.auto,delayMs:m.auto?.delayMs,limit:h.remaining-1}};}
 if(!unchanged(m.chat,epoch))return err('PILOTO PAUSADO');
 if(m.explicit!==true||m.supervised!==true||!validAlias(m.alias)||!validTemplate(m.text)||(m.seedText!==undefined&&(!validTemplate(m.seedText)||CMF4.protocolVersion(m.seedText)!==CMF4.protocolVersion(m.text)))||!CMF4.validAuto(m.auto)||m.auto.instructionMode==='off'||m.auto.instructionMode==='minimal'&&CMF4.templateInfo(m.text).revision!=='minimal-explicit')return err('PILOTO NO AUTORIZADO O FALTA MARCADOR');
 const old=await currentPilot(m.chat);if(old&&await enabledPilot(old)){const ended=await endedReport(old);if(!ended)return err('YA HAY UN PILOTO ACTIVO');await stopPilotRecord(m.chat,old.token,ended);}
 const ts=await aliases(),t=Object.hasOwn(ts,m.alias)?ts[m.alias]:null;if(!t||t.chat!==m.chat||!await verifyTarget(t)||!unchanged(m.chat,epoch))return err('DESTINO CAMBIÓ O NO REGISTRADO');
 if(await pendingHandoff(m.alias,m.chat)||locks.has(t.tabId))return err('OPERACIÓN EN CURSO; REVISÁ EL DESTINO');
 const token=CMF4.id('PILOT'),p={...t,alias:m.alias,token,active:true,phase:'STARTING',attempt:0,source:'',job:'',cfg:CMF4.config(m.cfg||{}),message:m.text,limit:m.auto.limit,delayMs:m.auto.delayMs,protocolVersion:CMF4.protocolVersion(m.text),waitStreak:0,...(m.auto.waitDelays!==undefined?{waitDelays:[...m.auto.waitDelays]}:{}),periodic:m.auto.periodic?{...m.auto.periodic}:null,lastPeriodicAttempt:0,...(m.auto.periodicRules?.length?{periodicRules:CMF4.copyAuto(m.auto).periodicRules,lastPeriodicRules:m.resumeCredit===true?m.resumeLastPeriodicRules:m.auto.periodicRules.map(()=>0)}:{}),...(m.resumeCredit===true?{periodicOffset:m.resumeOffset,lastPeriodicAttempt:m.resumeLastPeriodic,resumeId:m.handoffId}: {})};
 const prepared=await indexTxn(async()=>{
  const data=await db.get(null),prefs=data[prefsKey]||{},v=prefs[m.alias],h=v?.[m.resumeCredit===true?'handoffResume':'handoffBalance'],previous=data[pilotKey(p.chat)];
  if(v?.chat!==p.chat||affected(data[handoffKey],m.alias,p.chat)||!unchanged(p.chat,epoch)||reviewProof&&(reviewProof.chat!==p.chat||!reviewProofMatches(reviewProof,data)))return false;
  for(const item of data[indexKey]||[]){const job=data[jobKey(item.id)],report=data[reportKey(item.id)];if(item.mode==='send'&&job?.chat===p.chat&&(!report||report.active||uncertain.includes(report.delivery)))return false;}
  if(m.handoffId!==undefined&&(h?.id!==m.handoffId||(m.resumeCredit===true?!resumableCredit(h):h.status!=='available')||h.remaining!==p.limit+1))return false;
  if(m.resumeCredit===true&&(!resumableCredit(h)||h.migrationReview===true&&(m.humanVerified!==true||Date.now()<h.migrationNotBefore)||h.message!==p.message||m.seedText!==resumeSeed(h).text||p.periodicOffset!==(savedResumeProgress(h)?.done??((h.periodicOffset??0)+h.attempt))+1||p.lastPeriodicAttempt!==resumeSeed(h).last||m.resumeWaitStreak!==resumeSeed(h).waitStreak||JSON.stringify(p.periodic??null)!==JSON.stringify(h.periodic??null)||p.delayMs!==h.delayMs||JSON.stringify(CMF4.waitDelays(p))!==JSON.stringify(CMF4.waitDelays(h))||JSON.stringify(p.periodicRules??[])!==JSON.stringify(h.periodicRules??[])||JSON.stringify(p.lastPeriodicRules??[])!==JSON.stringify(resumeSeed(h).lastRules??[])||p.periodicRules?.length&&(!Array.isArray(p.lastPeriodicRules)||p.lastPeriodicRules.length!==p.periodicRules.length||p.lastPeriodicRules.some(v=>!Number.isSafeInteger(v)||v<0))))return false;
  // Count a confirmed resumption seed once; transport attempt still starts at zero.
  if(m.resumeCredit===true){const progress=savedResumeProgress(h);p.logicalBase=progress?.done??0;p.logicalLimit=progress?.limit??p.logicalBase+h.remaining;p.logicalSeed=true;p.waitStreak=resumeSeed(h).waitStreak;}
  else if(m.logicalResume===true&&previous){
   const oldReport=previous.job?data[reportKey(previous.job)]:null,progress=logicalProgress(previous,oldReport);
   // Resume spends one remaining unit, not a new initial seed. A new budget
   // is an explicit new-session choice; uncertain previous sends never restore credit.
   if(!progress||progress.remaining<1||oldReport?.state==='COMPLETED'&&oldReport?.delivery==='MARKER_RECEIVED'||m.handoffId!==undefined)return false;
   p.logicalBase=progress.done;p.logicalLimit=progress.limit;p.logicalSeed=true;p.limit=progress.remaining-1;
   if(JSON.stringify(previous.periodic??null)===JSON.stringify(p.periodic??null)&&JSON.stringify(previous.periodicRules??[])===JSON.stringify(p.periodicRules??[])){
    const at=progress.done+1,oldPhase={...previous,message:p.message,periodicOffset:0,lastPeriodicAttempt:previous.lastPeriodicAttempt??0,lastPeriodicRules:previous.lastPeriodicRules};
    p.periodicOffset=at;p.lastPeriodicAttempt=oldPhase.lastPeriodicAttempt;
    if(p.periodicRules?.length)p.lastPeriodicRules=oldPhase.lastPeriodicRules??p.periodicRules.map(()=>0);
    if(m.seedText===undefined&&oldReport?.state==='READY'&&oldReport?.delivery==='MARKER_RECEIVED'){
     const choice=CMF4.continuation(oldPhase,'READY',at);m={...m,seedText:choice.text};Object.assign(p,choice.patch);
    }
   }
  }
  if(m.inboxId!==undefined){
   const view=await inboxView(),q=view.entries.find(x=>x.id===m.inboxId),a=view.candidates.find(x=>x.chat===p.chat&&x.job===q?.job&&x.signature===q?.signature&&(!x.retryId||x.retryId===q?.id));
   if(!q?.current||q.archived===true||q.responseJob||q.chat!==p.chat||q.alias!==m.alias||q.signature!==m.inboxSignature||!CMF4.matchesReplyProtocol(CMF4.sessionMessage(m.seedText??m.text,0),q.reply)||!a)return false;
   p.inboxSource={job:q.job,signature:q.signature,lineId:q.lineId,kind:a.kind,report:JSON.stringify(data[reportKey(q.job)])};
  }
  let preserve={};
  for(const key of ['handoffBalance','handoffResume']){
   const receipt=v?.[key];
   if(receipt?.status==='reserved'&&receipt.pilotToken&&previous?.token===receipt.pilotToken&&previous.job===receipt.job&&previous.attempt===0&&balanceRecovery(v,data,key)!==null){
    const next=preserve[prefsKey]||prefs;preserve={[prefsKey]:{...next,[m.alias]:{...next[m.alias],[key]:{...receipt,seedProof:{token:previous.token,job:previous.job,attempt:0,limit:previous.limit}}}}};
   }
  }
  await db.set({...preserve,[pilotKey(p.chat)]:p});return true;
 });
 if(!prepared)return err(reviewProof?'LA INTERVENCIÓN CAMBIÓ O HAY UNA ORDEN PENDIENTE; REVISÁ EL INFORME':'ESTE CHAT TIENE UNA ORDEN PENDIENTE O CAMBIÓ EL SALDO; REVISÁ EL INFORME');
 try{await chrome.storage.session.set({[pilotSession(p.chat)]:{token,tabId:t.tabId,documentId:t.documentId,chat:t.chat}});}catch{try{await stopPilotRecord(p.chat,token,'STORAGE_ERROR');}catch{}return err('NO SE PUDO GUARDAR LA AUTORIZACIÓN DE SESIÓN; NO SE ENVIÓ EL MENSAJE INICIAL');}
 if(!unchanged(p.chat,epoch)||!await enabledPilot(p)){await stopPilotRecord(p.chat,token,'PAUSE_DURING_START');return err('PILOTO PAUSADO');}
 const r=await dispatch({type:'sendTarget',alias:p.alias,chat:p.chat,text:CMF4.sessionMessage(m.seedText??p.message,0),expected:'READY',cfg:p.cfg,explicit:true,...(m.handoffId!==undefined?{handoffId:m.handoffId,expectedRemaining:m.expectedRemaining,resumeCredit:m.resumeCredit===true,...(m.humanVerified===true?{humanVerified:true}:{})}:{}),...(m.inboxId!==undefined?{inboxId:m.inboxId,inboxSignature:m.inboxSignature}:{})},{token,attempt:0,source:''},reviewProof);
 if(!r?.job||!r.report?.active){await stopPilotRecord(p.chat,token,r?.report?.status==='PILOTO INVÁLIDO'?'SEED_INVALID_PROTOCOL':'SEED_NOT_CONFIRMED');return r;}
 return r;
}
async function stopPilotRecord(chat,token,reason){
 const p=await currentPilot(chat);if(p?.token!==token)return;
 if(await get(cancelKey(token))&&reason==='LIMIT')reason='PAUSED';
 await db.set({[cancelKey(token)]:true,[pilotKey(chat)]:{...p,active:false,phase:reason==='LIMIT'?'PILOTO COMPLETADO':'PILOTO DETENIDO',reason}});
 await chrome.storage.session.remove(pilotSession(chat));
 recordDiagnostic('sessionStopped',reason==='WAITING_ESCALATED'?'WAITING_ESCALATED':reason==='LIMIT'?'ACCEPTED':reason==='DESTINATION_LOST'||reason==='JOB_CHANGED'?'CONNECTION':reason==='PAUSED'?'PAUSED':'REJECTED',chat,undefined,{...(p.job?await get(reportKey(p.job)):{}),reason});
}
async function pilotReservation(ctx,j,t){
 const p=await currentPilot(j.chat);if(!await enabledPilot(p)||p.token!==ctx.token||!bindMatches(p,t))return null;
 if(ctx.attempt===0){if(p.phase!=='STARTING'||p.job!==''||ctx.source!=='')return null;}
 else if(p.phase!=='WATCHING'||p.job!==ctx.source||ctx.attempt!==p.attempt+1||ctx.attempt>p.limit)return null;
 if(ctx.attempt>0){const prior=await get(reportKey(ctx.source)),policy=CMF4.nextPolicy(p,prior?.state);if(!goodPilotReport(prior,p)||!policy.allow)return null;const choice=CMF4.continuation(p,prior.state,ctx.attempt);if(choice.periodic!==(ctx.periodic===true))return null;const {connectionPendingSince,pendingKind,...rest}=p;return {...rest,waitStreak:policy.streak,phase:'WATCHING',stage:'GENERATION',attempt:ctx.attempt,source:ctx.source,job:j.id,...choice.patch};}
 const {inboxSource,...rest}=p;return {...rest,phase:'WATCHING',stage:'GENERATION',attempt:ctx.attempt,source:ctx.source,job:j.id};
}
function goodPilotReport(r,p={},allowTerminalWait=false){
 const c=r?.captured,s=c?.closeSignal,policy=CMF4.nextPolicy({...p,delayMs:p.delayMs??0},r?.state),ready=r?.state==='READY',waiting=r?.state==='WAITING'&&p.protocolVersion===2&&r.protocolVersion===2;return r?.status==='RESULTADO GUARDADO'&&r.active===false&&r.archived!==true&&!r.continuationFailure&&(ready&&r.expectedMatch===true||waiting&&(policy.allow||allowTerminalWait&&policy.reason==='WAITING_ESCALATED'))&&r.match===true&&r.delivery==='MARKER_RECEIVED'&&r.interrupted===false&&r.storageError===false&&r.ambiguous===false&&r.earlyMarker===false&&r.observedGeneration===true&&r.observedStopDisappearance===true&&c?.state===r.state&&(ready?c.expectedMatch===true:waiting)&&c.match===true&&c.ambiguous===false&&c.correlationCandidate===true&&c.continuityUncertain===false&&c.scope===true&&c.stop===0&&c.block===0&&c.busy===0&&s?.candidate===true&&s.variant==='ROLLOUT'&&s.owner===true&&s.freshUnit===true&&s.freshTurn===true&&s.lastAnswer===true&&s.freshCopy===true&&s.copyCount===1&&s.ordered===true&&s.footerWhileGenerating===false;
}
async function pilotEvent(m,s){
 if(upgradeBusy)return {accepted:false,pending:true};
 upgradeEvents++;
 try{if(upgradeLocked(await get(upgradeKey)))return {accepted:false};return await pilotEventCore(m,s);}finally{upgradeEvents--;}
}
async function pilotEventCore(m,s){
 const chat=CMF4.route(s.url)?.chat,p=await currentPilot(chat);
 if(!await enabledPilot(p)||p.token!==m.token||p.job!==m.job||s.tab?.id!==p.tabId||s.documentId!==p.documentId||s.frameId!==0||!CMF4.sameChat(s.url,p.url))return {accepted:false};
 if(m.type==='pilotCaptured'){
  const saved=await get(reportKey(p.job));if(p.phase!=='WATCHING'||p.attempt>=p.limit||!goodPilotReport(saved,p)||!Number.isFinite(saved.countdownDueAt)||!await enabledPilot(p))return {accepted:false};
  if(p.stage!=='COUNTDOWN')await db.set({[pilotKey(p.chat)]:{...p,stage:'COUNTDOWN'}});return {accepted:true};
 }
 if(m.type==='pilotEnded'){
  const reasons=new Set(['HUMAN','PAGEHIDE','OFFLINE','FREEZE','DOM_CHANGED','MARKER_CHANGED','CONTROL_CHANGED','STRUCTURE_CHANGED','GAP','PREFLIGHT','STOP','CANCELADA POR USUARIO','CANCELADA POR INTERVENCIÓN','BLOQUEO VISIBLE','OBSERVACIÓN INTERRUMPIDA','DOCUMENTO O CHAT CAMBIÓ','SIN CONEXIÓN','SUSPENSIÓN','ERROR DE OBSERVACIÓN','FIN APARENTE SIN MARCADOR','RESULTADO GUARDADO','NO ENVIADO','ENTREGA INCIERTA','STORAGE_ERROR','PILOTO PAUSADO','DUE_UNCONFIRMED']);
  let reason=reasons.has(m.reason)?m.reason:'DOCUMENT_STOP';
  if(p.attempt===p.limit&&m.reason==='LIMIT'){const t={tabId:p.tabId,documentId:p.documentId,url:p.url,chat:p.chat};const tab=await verifyTarget(t);const j=tab&&await currentJob(tab.id);if(j?.id===p.job){try{if(goodPilotReport(await inject(tab,j,'read'),p))reason='LIMIT';}catch{}}}
  if(m.reason==='WAITING_ESCALATED'){const r=await get(reportKey(p.job));if(goodPilotReport(r,p,true)&&CMF4.nextPolicy(p,r.state).reason==='WAITING_ESCALATED')reason='WAITING_ESCALATED';}
  await stopPilotRecord(p.chat,p.token,reason);return {accepted:true};
 }
 if(m.type!=='pilotDue'||p.attempt>=p.limit||p.phase!=='WATCHING')return {accepted:false};
 const targets=await aliases(),alias=Object.keys(targets).find(a=>targets[a].chat===p.chat),t=alias?targets[alias]:null;const probe=bindMatches(p,t)?await dueProbe(t):{lost:true};
 const retry=async(kind='CONNECTION')=>{if(!await enabledPilot(p))return {accepted:false};const current=await currentPilot(p.chat);if(current?.token!==p.token||current.job!==p.job)return {accepted:false};const since=Number.isFinite(current.connectionPendingSince)?current.connectionPendingSince:Date.now();if(current.connectionPendingSince!==since||current.pendingKind!==kind)await db.set({[pilotKey(p.chat)]:{...current,connectionPendingSince:since,pendingKind:kind}});refreshBadge();return {accepted:false,pending:true};};
 if(probe.pending)return retry();const tab=probe.tab;if(!tab){await stopPilotRecord(p.chat,p.token,'DESTINATION_LOST');return {accepted:false};}
 const j=await currentJob(tab.id);if(!j||j.id!==p.job||j.documentId!==p.documentId){await stopPilotRecord(p.chat,p.token,'JOB_CHANGED');return {accepted:false};}
 let live;try{live=await boundedProbe(inject(tab,j,'pilotRead',{id:j.id,token:p.token}));}catch{return retry();}
 if(live?.valid&&(live.pending||!live.due||!goodPilotReport(live.report,p)))return retry('CONTROL');
 if(!live?.valid||!await enabledPilot(p)){await stopPilotRecord(p.chat,p.token,'PREFLIGHT');return {accepted:false};}
 // Preserve the recovery epoch until the next job is durably reserved.
 const choice=CMF4.continuation(p,live.report.state,p.attempt+1);
 await dispatch({type:'sendTarget',alias,chat:p.chat,text:choice.text,expected:'READY',cfg:p.cfg,explicit:true},{token:p.token,attempt:p.attempt+1,source:p.job,periodic:choice.periodic});
 // No reservation: retry the same closed source, not the send. If the job
 // advanced, its durable journal owns the result (including uncertain delivery).
 const advanced=await currentPilot(p.chat);
 if(advanced?.token===p.token&&advanced.job!==p.job)return {accepted:true};
 if(advanced?.token===p.token&&advanced.job===p.job&&await enabledPilot(advanced))return retry('CONTROL');
 return {accepted:false};
}

chrome.runtime.onMessage.addListener((m,s,reply)=>{
 if(['pilotDue','pilotEnded','pilotCaptured'].includes(m?.type)&&s.tab&&s.frameId===0&&s.documentId){const chat=CMF4.route(s.url)?.chat,started=Date.now();pilotTxn(chat,()=>pilotEvent(m,s)).then(out=>{recordDiagnostic(m.type,out?.accepted===true?'ACCEPTED':out?.pending?'PENDING':'REJECTED',chat,Math.max(0,Date.now()-started),{reason:m.reason});reply(out);},()=>{recordDiagnostic(m.type,'EXCEPTION',chat,Math.max(0,Date.now()-started));reply(m.type==='pilotDue'?{accepted:false,pending:true}:{accepted:false});});return true;}
 const reviewToken=quickReviewToken(s.url);if(reviewToken){if(s.id&&chrome.runtime.id&&s.id!==chrome.runtime.id)return false;reviewDispatch(reviewToken,m).then(reply,()=>reply(err('NO SE PUDO REVISAR LA INTERVENCIÓN')));return true;}
 if(![chrome.runtime.getURL('popup.html'),chrome.runtime.getURL('monitor.html'),chrome.runtime.getURL('monitor.html')+'?panel=1',chrome.runtime.getURL('monitor.html')+'?side=1'].includes(s.url)||(s.id&&chrome.runtime.id&&s.id!==chrome.runtime.id))return false;
 if(['pilotDue','pilotEnded','pilotCaptured'].includes(m?.type))return false;
 if(s.url===chrome.runtime.getURL('popup.html')&&m?.type!=='focusPanel')return false;
 const tracked=CMF4.diagnostic.tracked(m?.type),started=Date.now(),chat=m?.chat??m?.newChat;if(tracked)recordDiagnostic(m.type,'REQUEST',chat);dispatch(m).then(out=>{if(tracked)recordDiagnostic(m.type,CMF4.diagnostic.result(out),chat,Math.max(0,Date.now()-started),out?.report||out);reply(out);},()=>{if(tracked)recordDiagnostic(m.type,'EXCEPTION',chat,Math.max(0,Date.now()-started));reply(err('ERROR DE OPERACIÓN; REVISÁ EL RESULTADO'));});return true;
});
