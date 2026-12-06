// Personal explicit-order candidate. No auto-send or network calls.
importScripts('profiles.js');
// All mutations enter through an explicit popup action. Durable intent precedes injection.
const db=chrome.storage.local,locks=new Set(),indexKey='cm046Index',tabKey=id=>'cm046-tab-'+id,reportKey=id=>'cm046-report-'+id,jobKey=id=>'cm046-job-'+id;
const get=async k=>(await db.get(k))[k];let indexQueue=Promise.resolve();const indexTxn=fn=>{const p=indexQueue.catch(()=>{}).then(fn);indexQueue=p;return p;};
const err=status=>({status,active:false,author:'UNKNOWN',terminal:'UNKNOWN',maySend:false});
async function inject(tab,job,action,args=job){
 const current=await chrome.tabs.get(tab.id);if(current.url!==tab.url||!CMF4.route(tab.url))throw Error('DESTINO CAMBIÓ');
 let doc=job?.documentId;if(!doc){const [x]=await chrome.scripting.executeScript({target:{tabId:tab.id},files:['profiles.js','engine.js'],world:'ISOLATED'});if(x?.frameId!==0||!x.documentId)throw Error('DOCUMENTO NO DISPONIBLE');doc=x.documentId;if(job?.id){job.documentId=doc;await db.set({[jobKey(job.id)]:job});}}
 const [x]=await chrome.scripting.executeScript({target:{tabId:tab.id,documentIds:[doc]},world:'ISOLATED',func:(a,u,t)=>globalThis.CMF5Engine.run(a,u,t),args:[action,tab.url,args]});if(x?.frameId!==0||x.documentId!==doc||!x.result)throw Error('DOCUMENTO CAMBIÓ');return x.result;
}
async function currentJob(id){const j=await get(tabKey(id));return j?await get(jobKey(j)):null;}
async function archive(j,r){if(!j)return;await db.set({[reportKey(j.id)]:r});}
async function status(tab,j){if(!j)return err('SIN PRUEBA');const saved=await get(reportKey(j.id));if(!saved?.active)return saved||err('SIN RESULTADO');try{const r=await inject(tab,j,'read');if(r.status!=='SIN OBSERVACIÓN VIVA'){const c=CMF4.route(tab.url);if(!j.chat&&c?.chat&&r.trace?.some(e=>e.event==='CHAT NUEVO ASOCIADO')){j.chat=c.chat;await db.set({[jobKey(j.id)]:j});}return r;}}catch{}return {...saved,active:false,archived:true,status:'OBSERVACIÓN INTERRUMPIDA; INFORME GUARDADO',delivery:uncertain.includes(saved.delivery)?'UNCERTAIN':saved.delivery};}

const targetKey='cmF4Targets';
const uncertain=['RESERVED','ATTEMPTED','UNCERTAIN','GENERATION_OBSERVED'];
const aliases=()=>chrome.storage.session.get(targetKey).then(v=>v[targetKey]||{});
function validAlias(a){return typeof a==='string'&&/^[A-Za-z0-9_-]{1,40}$/.test(a);}
async function verifyTarget(t){
 if(!t)return null;
 try{const tab=await chrome.tabs.get(t.tabId);if(tab.url!==t.url||CMF4.route(tab.url)?.chat!==t.chat||tab.discarded||tab.frozen)return null;
 const [res]=await chrome.scripting.executeScript({target:{tabId:t.tabId,documentIds:[t.documentId]},world:'ISOLATED',func:u=>location.href===u,args:[t.url]});
 return res?.documentId===t.documentId&&res.frameId===0&&res.result===true?tab:null;}catch{return null;}
}
const prefsKey='cmF4Preferences';
async function listTargets(){const targets=await aliases(),prefs=await get(prefsKey)||{};return {targets:Object.entries(prefs).map(([alias,p])=>({alias,chat:p.chat,url:p.url,message:p.message,expected:p.expected,cfg:p.cfg,registered:!!(Object.hasOwn(targets,alias)&&targets[alias].chat===p.chat)}))};}
async function latestTarget(m){
 if(!validAlias(m.alias))return err('DESTINO NO ADMITIDO');
 const prefs=await get(prefsKey)||{};if(!Object.hasOwn(prefs,m.alias)||prefs[m.alias].chat!==m.chat)return err('DESTINO NO REGISTRADO O CAMBIÓ');
 const idx=await get(indexKey)||[];
 for(const item of idx.slice().reverse()){const j=await get(jobKey(item.id));if(j?.chat!==prefs[m.alias].chat)continue;const r=await get(reportKey(item.id));if(r)return {job:{id:j.id,challenge:j.challenge},report:{...r,active:false,archived:true}};}
 return err('SIN INFORME GUARDADO');
}
async function saveTarget(m){
 if(!validAlias(m.alias)||m.explicit!==true||typeof m.text!=='string'||!m.text.trim()||!CMF4.states.includes(m.expected))return err('AJUSTES INVÁLIDOS');
 const cfg=CMF4.config(m.cfg||{});
 return indexTxn(async()=>{const prefs=await get(prefsKey)||{};if(!Object.hasOwn(prefs,m.alias)||prefs[m.alias].chat!==m.chat)return err('DESTINO NO REGISTRADO O CAMBIÓ');await db.set({[prefsKey]:{...prefs,[m.alias]:{...prefs[m.alias],message:m.text,expected:m.expected,cfg}}});return err('AJUSTES GUARDADOS');});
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
 if(!route?.chat||tab.url!==m.url||!tab.active||tab.discarded||tab.frozen||locks.has(tab.id))return err('DESTINO NO DISPONIBLE');
 locks.add(tab.id);
 try{
 const [res]=await chrome.scripting.executeScript({target:{tabId:tab.id},files:['profiles.js','engine.js'],world:'ISOLATED'});
 if(res?.frameId!==0||!res.documentId)return err('DOCUMENTO NO DISPONIBLE');
 const entry={tabId:tab.id,documentId:res.documentId,url:tab.url,chat:route.chat};
 if(!await verifyTarget(entry))return err('DESTINO CAMBIÓ');
 return await indexTxn(async()=>{const targets=await aliases(),prefs=await get(prefsKey)||{};const prior=Object.hasOwn(targets,m.alias)?targets[m.alias]:null,existing=Object.hasOwn(prefs,m.alias)?prefs[m.alias]:null;
 if((prior&&prior.chat!==entry.chat)||(existing&&existing.chat!==entry.chat))return err('ALIAS YA ASIGNADO');
 if(prior&&prior.tabId!==entry.tabId&&await verifyTarget(prior))return err('DESTINO YA REGISTRADO EN OTRA PESTAÑA');
 if(Object.entries(targets).some(([a,t])=>a!==m.alias&&(t.chat===entry.chat||t.tabId===entry.tabId))||Object.entries(prefs).some(([a,t])=>a!==m.alias&&t.chat===entry.chat))return err('DESTINO DUPLICADO');
 const again=await chrome.tabs.get(tab.id);if(!again.active||!await verifyTarget(entry))return err('DESTINO CAMBIÓ');
 // Revalidation never deletes a previous delivery latch; only settings persist on disk.
 await db.set({[prefsKey]:{...prefs,[m.alias]:{chat:entry.chat,url:entry.url,message:existing?.message||'Continuá',expected:existing?.expected||'READY',cfg:existing?.cfg||CMF4.config(await get('cm046Config')||{})}}});
 await chrome.storage.session.set({[targetKey]:{...targets,[m.alias]:entry}});return {status:'REGISTRADA',alias:m.alias};});
 }finally{locks.delete(tab.id);}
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
async function dispatch(m){
 if(!m||typeof m.type!=='string')return err('ACCIÓN NO ADMITIDA');
 if(m.type==='listTargets')return listTargets();
 if(m.type==='latestTarget')return latestTarget(m);
 if(m.type==='saveTarget')return saveTarget(m);
 if(m.type==='forgetTarget')return forgetTarget(m);
 if(m.type==='registerTarget')return registerTarget(m);
 let registered=null;
 if(['sendTarget','observeTarget','statusTarget','stopTarget','reconcileTarget'].includes(m.type)){
  if(!validAlias(m.alias))return err('DESTINO NO ADMITIDO');
  const targets=await aliases();registered=Object.hasOwn(targets,m.alias)?targets[m.alias]:null;
  if(registered&&registered.chat!==m.chat)return err('DESTINO CAMBIÓ');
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
  const currentTargets=await aliases(),current=Object.hasOwn(currentTargets,m.alias)?currentTargets[m.alias]:null;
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
  const initial={...err('PREPARADA'),active:m.type!=='manual',delivery:m.type==='send'?'RESERVED':'MANUAL'};const reserved=await indexTxn(async()=>{const idx=await get(indexKey)||[];if(m.type==='send'&&j.chat){for(const item of idx){if(item.mode!=='send')continue;const prior=await get(jobKey(item.id));if(prior?.chat!==j.chat)continue;const pr=await get(reportKey(item.id));if(!pr||pr.active||uncertain.includes(pr.delivery))return false;}}await db.set({[tabKey(tab.id)]:j.id,[jobKey(j.id)]:j,[reportKey(j.id)]:initial,[indexKey]:[...idx,{id:j.id,date:j.date,expected:j.expected,mode:j.mode}],...(m.type==='send'?{['cm046-latch-'+tab.id]:j.id}:{})});return true;});if(!reserved)return err('ESTE CHAT YA TIENE UNA PRUEBA ACTIVA O INCIERTA; REVISÁ SU INFORME');
  if(m.type==='manual')return {job:j,report:initial};
  try{const out=await inject(tab,j,'start',{...j,text:m.type==='send'?m.text:undefined});if(!out.active){const saved=await get(reportKey(j.id));if(!saved||saved.active)await archive(j,{...out,delivery:out.delivery||'NOT_SENT'});}return {job:j,report:out};}catch{const saved=await get(reportKey(j.id));return {job:j,report:{...saved,status:'NO SE PUDO CONFIRMAR EL ARRANQUE; CONSULTÁ RESULTADO',active:false}};}
 }finally{locks.delete(tab.id);}
}
chrome.runtime.onMessage.addListener((m,s,reply)=>{if(s.url!==chrome.runtime.getURL('popup.html'))return false;dispatch(m).then(reply,()=>reply(err('ERROR DE OPERACIÓN; REVISÁ EL RESULTADO')));return true;});
