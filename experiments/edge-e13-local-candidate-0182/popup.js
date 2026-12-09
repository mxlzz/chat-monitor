const $=id=>document.getElementById(id),db=chrome.storage.local;
let draftBase=null;let rows=[],busy=false,chosen='',overviewRevision=0,overviewTimer=null;let projectData=CMF4.projects.empty(),newsSnapshot=[],newsRow=null,alertSnapshot=[];const cardNames=new Map(),cardExpanded=new Set();
const draftKey=chat=>'cm071-draft-'+chat, selectionKey='cm071-selected-chat';
function localRead(key){try{return localStorage.getItem(key);}catch{return null;}}
function localWrite(key,value){try{localStorage.setItem(key,value);return true;}catch{return false;}}
function localRemove(key){try{localStorage.removeItem(key);}catch{}}
const tell=s=>$('notice').textContent=s||'';
const call=async(type,extra={})=>{const r=await chrome.runtime.sendMessage({type,...(extra.alias&&type!=='registerTarget'?{chat:rows.find(r=>r.alias===extra.alias)?.chat}:{}),...extra});if(!r||typeof r!=='object')throw Error('La extensión no respondió. Cerrá y volvé a abrir el popup.');return r;};
const selected=()=>rows.find(r=>r.alias===chosen);
function renderReport(x){const r=x?.report||x;if(!r)return;$('report').value=JSON.stringify(r,null,2);if(x?.job?.challenge)$('challenge').value=x.job.challenge;const c=r.captured||r;const hist=r.archived?'Informe histórico · ':'';$('summary').textContent=hist+(r.status||'SIN RESULTADO')+'\nGeneración: '+(r.active?(r.observedGeneration?'observada':'observando'):'no certificada en vivo')+'\nMarcador: '+(c.state||'UNKNOWN')+'\nEntrega: '+(r.delivery||'—')+((r.trace||[]).findLast(x=>x.event==='NO ENVIADO'&&x.reason)?.reason?'\nMotivo: '+r.trace.findLast(x=>x.event==='NO ENVIADO'&&x.reason).reason:'')+'\nFinalización: no certificada'+(c.closeSignal?'\nControl de cierre nuevo: '+(c.closeSignal.candidate?'CANDIDATO':'no confirmado'):'');tell(r.status);}
function keep(){const r=selected();if(r&&!localWrite(draftKey(r.chat),JSON.stringify({baseRevision:draftBase,message:$('message').value,expected:$('expected').value,cfg:$('cfg').value,delay:$('delay').value,limit:$('limit').value,seedMessage:$('seedMessage').value,periodEvery:$('periodEvery').value,periodMessage:$('periodMessage').value})))tell('No se pudo guardar el borrador local.');}
function draftFor(chat){try{return JSON.parse(localRead(draftKey(chat))||'null');}catch{return null;}}
function choose(alias){if(chosen!==alias)$('budgetMode').value='auto';chosen=alias;const r=selected(),d=r?draftFor(r.chat):null;draftBase=d?d.baseRevision??null:r?.revision??null;if(r)localWrite(selectionKey,r.chat);$('target').value=alias;$('message').value=d?.message??r?.message??'Continuá';$('expected').value=d?.expected??r?.expected??'READY';$('cfg').value=d?.cfg??JSON.stringify(r?.cfg||CMF4.defaults,null,2);$('delay').value=d?.delay??String((r?.auto?.delayMs??10000)/1000);$('limit').value=d?.limit??String(r?.auto?.limit??2);$('renameName').value='';$('seedMessage').value=d?.seedMessage??'';$('periodEvery').value=d?.periodEvery??String(r?.auto?.periodic?.every??'');$('periodMessage').value=d?.periodMessage??r?.auto?.periodic?.message??'';$('challenge').value='';$('report').value='';$('summary').textContent=r?(r.registered?'Destino registrado en esta sesión; actualizá para verificar.':'Reconectá desde la pestaña original.'):'Sin destino seleccionado.';if(CMF4.draftNeedsReview(d,r))tell('Borrador de ajustes anteriores: revisalo antes de guardar.');}
async function load(preferred=chosen){const r=await call('listTargets');rows=r.targets||[];$('target').replaceChildren();for(const row of rows){const o=document.createElement('option');o.value=row.alias;o.textContent=row.alias+(row.registered?'':' · reconectar');$('target').append(o);}choose(rows.some(r=>r.alias===preferred)?preferred:rows.find(r=>r.chat===localRead(selectionKey))?.alias||rows[0]?.alias||'');}
function lock(fn){return async()=>{if(busy)return;busy=true;const changed=[];for(const b of document.querySelectorAll('button'))if(!['pilotPause','pilotPauseAll','ackNews','ackAlerts'].includes(b.id)&&b.className!=='overview-pause'&&!b.disabled){changed.push(b);b.disabled=true;}$('target').disabled=true;try{await fn();}catch(e){tell(e.message||'Operación no disponible');}finally{busy=false;for(const b of changed)b.disabled=false;$('target').disabled=false;}};}
function settings(){return {alias:chosen,text:$('message').value,expected:$('expected').value,cfg:CMF4.config(JSON.parse($('cfg').value)),explicit:true};}
async function saveSettings(v){
 const r=selected();if(!r)return {status:'DESTINO NO REGISTRADO'};
 if(CMF4.draftNeedsReview({baseRevision:draftBase},r)&&!confirm('El borrador corresponde a ajustes anteriores. ¿Usar los valores visibles en lugar de los ajustes guardados? Si cancelás, se conserva el borrador.'))return {status:'BORRADOR CONSERVADO; NO SE GUARDÓ NI ENVIÓ'};
 const out=await call('saveTarget',{...v,...(typeof r.revision==='string'?{expectedRevision:r.revision}:{})});
 if(out.status==='AJUSTES GUARDADOS'&&typeof out.revision==='string'){draftBase=out.revision;r.revision=out.revision;keep();}
 return out;
}
function automaticSettings(){const d=$('delay').value.trim(),l=$('limit').value.trim();const auto={delayMs:Math.round(Number(d)*1000),limit:Number(l),periodic:CMF4.periodicFields($('periodEvery').value,$('periodMessage').value)};if(!d||!l||!CMF4.validAuto(auto)||Number(d)<0)throw Error('Revisá demora, cantidad de continuaciones y mensaje periódico.');return auto;}
$('seedMessage').oninput=keep;$('delay').oninput=keep;$('limit').oninput=keep;$('periodEvery').oninput=keep;$('periodMessage').oninput=keep;$('message').oninput=keep;$('expected').onchange=keep;$('cfg').oninput=keep;
function requireTarget(){if(!selected())throw Error('Seleccioná un destino.');return chosen;}
$('target').onchange=lock(async()=>{keep();choose($('target').value);if(chosen)renderReport(await call('statusTarget',{alias:chosen}));await refreshPilot();});
$('openPanel').onclick=lock(async()=>{const r=await call('focusPanel',{explicit:true});tell(r.status);});
$('addProtocol').onclick=lock(async()=>{const previous=$('message').value;const next=CMF4.withProtocolV2(previous);$('message').value=next;keep();tell(next===previous?'El mensaje ya tiene protocolo v2.':'Protocolo añadido al mensaje. Revisalo antes de iniciar.');});
async function renameRow(row,name){
 if(!CMF4.validAlias(name))throw Error('Ingresá un nombre válido.');
 keep();const current=selected()?.chat===row.chat;
 const r=await call('renameTarget',{alias:row.alias,chat:row.chat,name,explicit:true});
 if(r.status==='NOMBRE ACTUALIZADO'){cardNames.delete(row.chat);await load(current?name:chosen);await refreshPilot();}
 tell(r.status);
}
async function removeRow(row){
 if(!confirm('¿Quitar «'+row.alias+'» del monitor? No elimina el chat de ChatGPT. Los informes y entregas inciertas se conservan.'))return;
 keep();const r=await call('forgetTarget',{alias:row.alias,chat:row.chat,explicit:true});
 if(r.status==='ACCESO RETIRADO'){cardNames.delete(row.chat);cardExpanded.delete(row.chat);if(localRead(selectionKey)===row.chat)localRemove(selectionKey);await load('');await refreshPilot();}
 tell(r.status);
}
function resumeAdvice(state,session){
 if(session?.active)return 'La sesión ya está habilitada.';
 const tips={WAITING:'Revisá qué decisión solicita el chat y escribí tu respuesta inicial.',AUDIT_REQUIRED:'Revisá la auditoría y respondé con tu decisión.',BLOCKED:'Resolvé el impedimento antes de continuar.',ERROR:'Revisá la causa del error antes de iniciar otra sesión.',COMPLETED:'El trabajo terminó. Iniciá otra sesión solo si elegís una nueva tarea.',UNKNOWN:'Revisá el chat original y conciliá cualquier entrega incierta.'};
 if(session?.reason==='LIMIT')return 'Se alcanzó el límite. Podés elegir otro presupuesto finito.';
 return tips[state]||'Revisá el chat original y confirmá una nueva sesión.';
}
async function prepareResume(row,state,session){
 keep();await load(row.alias);
 if(selected()?.chat!==row.chat)throw Error('El destino cambió; actualizá el panel.');
 tell(resumeAdvice(state,session)+' Preparación únicamente: todavía no se envió nada.');
 $('seedMessage').focus();
}
function formatNews(entries,general){
 if(!entries.length)return 'Todavía no hay novedades operativas guardadas.';
 const sections=new Map();
 for(const x of entries){const key=general?(x.projectId||'ungrouped'):'chat';if(!sections.has(key))sections.set(key,{name:general?x.projectName:x.alias,items:[]});
 const date=x.date&&Number.isFinite(Date.parse(x.date))?new Date(x.date).toLocaleString():'Fecha desconocida';
 const state=(x.read?'Revisado · ':'Nuevo · ')+(general&&x.unreadCount!==undefined?'('+x.unreadCount+' sin revisar) · ':'')+'Marcador '+x.marker+' · '+x.status+(x.storedActive?' · registro en curso, no confirmado en vivo':'');
 sections.get(key).items.push((general?x.alias+' — ':'')+date+' — '+state+(general?'':' · entrega '+x.delivery));}
 return [...sections.values()].map(x=>x.name+'\n'+x.items.join('\n')).join('\n\n');
}
async function showNews(row=null){
 const r=await call(row?'targetNews':'generalNews',row?{alias:row.alias,chat:row.chat}:{});
 $('newsTitle').textContent=row?'Novedades operativas · '+row.alias:'Novedades generales operativas';
 newsRow=row;newsSnapshot=Array.isArray(r.entries)?r.entries:[];
 $('newsReport').value=Array.isArray(r.entries)?formatNews(r.entries,!row):'No se pudo recuperar el informe: '+(r.status||'estado desconocido');
 $('ackNews').disabled=!newsSnapshot.some(x=>!x.read);
 $('newsReport').focus();
}
$('generalNews').onclick=lock(()=>showNews());
 $('ackNews').onclick=lock(async()=>{const result=await call('ackNews',{explicit:true,entries:newsSnapshot.filter(x=>!x.read).map(x=>({id:x.id,signature:x.signature}))});await showNews(newsRow);tell(result.status);});
 const alertLabels={INTERVENCION:'Requiere tu intervención',WAITING:'Requiere tu intervención',AUDIT_REQUIRED:'Auditoría pendiente',BLOCKED:'Bloqueado',ERROR:'Error',COMPLETED:'Trabajo completado',LIMIT:'Límite alcanzado',DISCONNECTED:'Sesión perdida o desconexión observada',REVIEW:'Revisar detención'};
 async function showAlerts(){
  const r=await call('listAlerts');if(!Array.isArray(r.entries))throw Error('No se pudieron comprobar los avisos.');
  alertSnapshot=r.entries.filter(x=>!x.read);
  $('alertsCount').textContent=alertSnapshot.length+' avisos sin revisar';
  const list=$('alertsList');list.replaceChildren();
  for(const x of alertSnapshot){const row=overviewNode('div',x.alias+' · '+(alertLabels[x.kind]||'Revisar sesión')+' ('+x.reason+')','alert-item');const open=overviewNode('button','Abrir chat');open.onclick=lock(async()=>{const current=(await call('listTargets')).targets.find(t=>t.chat===x.chat);if(!current||!CMF4.route(current.url))throw Error('Destino no disponible.');await openExisting(current);});row.append(open);list.append(row);}
  $('ackAlerts').disabled=!alertSnapshot.length;
 }
 $('ackAlerts').onclick=lock(async()=>{const result=await call('ackAlerts',{explicit:true,entries:alertSnapshot.map(x=>({chat:x.chat,signature:x.signature}))});await showAlerts();tell(result.status);});
$('createProject').onclick=lock(async()=>{const name=$('projectName').value.trim();if(!CMF4.validAlias(name))throw Error('Ingresá un nombre de proyecto válido.');const r=await call('createProject',{name,explicit:true});if(r.status==='PROYECTO CREADO'){$('projectName').value='';await refreshOverview();}tell(r.status);});
const connectionResults=new Map();
async function reconnectOne(row){
 const r=await call('reconnectTarget',{alias:row.alias,chat:row.chat,explicit:true});connectionResults.set(row.chat,r.status);await refreshOverview();tell(r.status);
}
$('reconnectAll').onclick=lock(async()=>{const r=await call('reconnectAll',{explicit:true});for(const x of r.results||[])connectionResults.set(x.chat,x.status);await refreshOverview();tell((r.results||[]).map(x=>x.alias+': '+x.status).join(' · ')||'Sin destinos');});
$('enableNotifications').onclick=async()=>{try{if(!chrome.permissions?.request)throw Error('Notificaciones no disponibles en esta versión.');const granted=await chrome.permissions.request({permissions:['notifications']});tell(granted?'Notificaciones de Windows habilitadas.':'Permiso no concedido. Los avisos del panel siguen disponibles.');await showAlerts();}catch(e){tell(e.message||'No se pudo solicitar permiso.');}};
$('disableNotifications').onclick=async()=>{try{const removed=await chrome.permissions.remove({permissions:['notifications']});tell(removed?'Permiso de notificaciones retirado.':'No se confirmó la retirada del permiso.');}catch{tell('No se pudo retirar el permiso.');}};
async function refreshReview(){
 const row=selected();if(!row){$('reconcile').hidden=true;return;}
 try{const r=await call('reviewState',{alias:row.alias,chat:row.chat});if(selected()?.chat!==row.chat)return;$('reconcile').hidden=!(r.pending>0&&!r.sessionActive);}catch{$('reconcile').hidden=true;}
}
async function refreshStorage(){
 try{if(typeof db.getBytesInUse!=='function')return;const bytes=await db.getBytesInUse(null),quota=db.QUOTA_BYTES;
  const fmt=x=>(x/1048576).toLocaleString(undefined,{maximumFractionDigits:2})+' MiB';
  $('storageUsage').textContent='Almacenamiento local: '+fmt(bytes)+(Number.isFinite(quota)&&quota>0?' de '+fmt(quota)+' ('+Math.round(bytes/quota*100)+'%)':'');
 }catch{$('storageUsage').textContent='Almacenamiento local: no confirmado';}
}
function overviewNode(tag,text,cls){const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(cls)el.className=cls;return el;}
async function refreshOverview(){
 const rev=++overviewRevision;
 try{
  const list=await call('listTargets'),items=list.targets||[],r=await call('pilotStatus'),projects=await call('listProjects'),byChat=new Map((r.sessions||[]).filter(x=>x.chat).map(x=>[x.chat,x]));
  const snapshots=await Promise.all(items.map(async row=>{try{return await call('latestTarget',{alias:row.alias,chat:row.chat});}catch{return null;}}));
  if(rev!==overviewRevision)return;
  projectData=projects.projects||CMF4.projects.empty();
  const cards=$('overviewCards');cards.replaceChildren();
  $('overviewCount').textContent=items.length+' destinos · '+items.filter(x=>byChat.get(x.chat)?.active).length+' sesiones habilitadas';
  for(let i=0;i<items.length;i++){
   const row=items[i],session=byChat.get(row.chat),snap=snapshots[i],report=snap?.report,card=overviewNode('article',undefined,'overview-card');
   card.append(overviewNode('strong',row.alias));
   const link=projectData.links.find(x=>x.chat===row.chat),project=projectData.projects.find(x=>x.id===link?.projectId);
   card.append(overviewNode('small',project?'Proyecto: '+project.name:'Sin proyecto','muted'));
   card.append(overviewNode('p',connectionResults.has(row.chat)?'Última comprobación: '+connectionResults.get(row.chat):(row.registered?'Registro de sesión · acceso no verificado ahora':'Reconectar desde chat original'),'muted'));
   card.append(overviewNode('p',session?.active?(session.status==='WATCHING'?'Observando respuesta':session.status)+' · '+(session.attempt||0)+'/'+session.limit+' continuaciones':(session?.status||'Sin sesión automática')+(session?.reason?' · '+session.reason:'')));
   card.append(overviewNode('p',report?(report.storedActive?'Último registro: observación en curso, no confirmada en vivo · ':'Último informe final: ')+(report.status||'UNKNOWN')+' · marcador '+(report.state||'UNKNOWN'):'Sin informe guardado','muted'));
   const date=snap?.job?.date;card.append(overviewNode('small',date&&Number.isFinite(Date.parse(date))?'Inicio de la última orden: '+new Date(date).toLocaleString():'Sin fecha de orden'));
   const actions=overviewNode('div',undefined,'row');
   const select=overviewNode('button','Seleccionar');select.onclick=lock(async()=>{keep();await load(row.alias);if(selected()?.chat!==row.chat){tell('El destino cambió; actualizá el panel.');return;}renderReport(await call('statusTarget',{alias:chosen}));await refreshPilot();});
   actions.append(select);
   const pause=overviewNode('button','Pausar','overview-pause');pause.disabled=!session?.active;pause.onclick=async()=>{try{const result=await call('pilotPause',{chat:row.chat,explicit:true});tell(result.status);await refreshPilot();}catch{tell('No se confirmó la pausa; revisá el chat.');}};
   actions.append(pause);
   const resume=overviewNode('button','Preparar reanudación');resume.disabled=!!session?.active;resume.onclick=lock(()=>prepareResume(row,report?.state||'UNKNOWN',session));actions.append(resume);
   const news=overviewNode('button','Novedades');news.onclick=lock(()=>showNews(row));actions.append(news);
   const reconnect=overviewNode('button','Reconectar');reconnect.onclick=lock(()=>reconnectOne(row));actions.append(reconnect);
   const management=overviewNode('details',undefined,'card-management');
   management.open=cardExpanded.has(row.chat);management.ontoggle=()=>{if(management.open)cardExpanded.add(row.chat);else cardExpanded.delete(row.chat);};
   management.append(overviewNode('summary','Administrar'));
   const name=overviewNode('input');name.value=cardNames.get(row.chat)??row.alias;name.oninput=()=>cardNames.set(row.chat,name.value);name.setAttribute?.('aria-label','Nuevo nombre de '+row.alias);
   const rename=overviewNode('button','Renombrar');rename.onclick=lock(()=>renameRow(row,name.value.trim()));
   const remove=overviewNode('button','Quitar del monitor');remove.onclick=lock(()=>removeRow(row));
   management.append(name);management.append(rename);management.append(remove);
   if(link&&!link.archived){
    const candidates=items.filter(x=>x.chat!==row.chat&&x.registered&&!projectData.links.some(l=>l.chat===x.chat));
    if(candidates.length){
     const successor=overviewNode('select'),opt=overviewNode('option','Elegí conversación nueva');opt.value='';successor.append(opt);
     for(const candidate of candidates){const o=overviewNode('option',candidate.alias);o.value=candidate.chat;successor.append(o);}
     const replace=overviewNode('button','Reemplazar y conservar ajustes');
     replace.onclick=lock(async()=>{const next=candidates.find(x=>x.chat===successor.value);if(!next)throw Error('Elegí la conversación nueva.');
      if(!confirm('¿Reemplazar «'+row.alias+'» por «'+next.alias+'»? Se conservará el historial anterior y se copiarán mensaje, demora y límite guardados. No se iniciará ninguna sesión.'))return;
      keep();const r=await call('replaceProjectChat',{alias:row.alias,chat:row.chat,newAlias:next.alias,newChat:next.chat,inherit:true,explicit:true});
      if(r.status==='CONVERSACIÓN REEMPLAZADA'){cardNames.delete(row.chat);cardExpanded.delete(row.chat);await load(next.alias);await refreshPilot();}
      tell(r.status);
     });
     management.append(successor);management.append(replace);
    }
   }
   if(!link&&projectData.projects.length){const pick=overviewNode('select');const placeholder=overviewNode('option','Elegí proyecto');placeholder.value='';pick.append(placeholder);for(const p of projectData.projects){const o=overviewNode('option',p.name);o.value=p.id;pick.append(o);}const attach=overviewNode('button','Vincular a proyecto');attach.onclick=lock(async()=>{if(!pick.value)throw Error('Elegí un proyecto.');const result=await call('attachProject',{alias:row.alias,chat:row.chat,projectId:pick.value,explicit:true});if(result.status==='CONVERSACIÓN VINCULADA')await refreshOverview();tell(result.status);});management.append(pick);management.append(attach);}
   card.append(management);card.append(actions);cards.append(card);
  }
  if(!items.length)cards.append(overviewNode('p','Todavía no hay destinos registrados.','muted'));
  const historical=projectData.links.filter(l=>l.archived||!items.some(r=>r.chat===l.chat));
  await showAlerts();await Promise.all([refreshReview(),refreshStorage()]);
  $('projectHistory').textContent=historical.length?historical.map(l=>(projectData.projects.find(p=>p.id===l.projectId)?.name||'Proyecto')+' · '+(l.label||'Conversación histórica')+(l.archived?' · reemplazada':' · retirada')).join('\n'):'Sin conversaciones históricas.';
 }catch{if(rev===overviewRevision){$('overviewCards').replaceChildren();$('overviewCount').textContent='No se pudo actualizar el resumen; estado desconocido.';}}
}
$('overviewRefresh').onclick=()=>refreshOverview();
chrome.storage.onChanged?.addListener((changes,area)=>{if(!['local','session'].includes(area)||!Object.keys(changes).some(k=>k==='cmF4Targets'||k==='cmF4Preferences'||k==='cmF8Projects'||k==='cmF8AlertsRead'||k==='cmF8NewsRead'||k.startsWith('cmF7Pilot-')||k.startsWith('cmF7Session-')||k.startsWith('cmF6PilotCancel-')||k.startsWith('cm046-report-')))return;if(overviewTimer!==null)return;overviewTimer=setTimeout(()=>{overviewTimer=null;if(!busy&&!document.activeElement?.closest?.('.card-management'))refreshOverview();},750);});
$('register').onclick=lock(async()=>{tell('Registrando chat…');keep();const [tab]=await chrome.tabs.query({active:true,currentWindow:true});const route=CMF4.route(tab?.url);if(!route)throw Error('Abrí un chat existente de ChatGPT.');const prior=rows.find(r=>r.chat===route.chat);const alias=$('alias').value.trim()||prior?.alias||'';if(!CMF4.validAlias(alias))throw Error('Ingresá un nombre sin saltos de línea ni caracteres de control.');if(prior&&prior.alias!==alias)throw Error('Este chat ya tiene el alias '+prior.alias+'. Usá ese nombre para reconectarlo.');$('alias').value=alias;const r=await call('registerTarget',{alias,tabId:tab.id,url:tab.url,explicit:true});tell(r.status||'No se confirmó el registro.');if(r.status==='REGISTRADA'){await load(alias);tell('Destino registrado: '+alias);await refreshOverview();}});
$('rename').onclick=lock(async()=>{requireTarget();await renameRow(selected(),$('renameName').value.trim());});
$('send').onclick=lock(async()=>{requireTarget();keep();const v=settings();const saved=await saveSettings(v);if(saved.status!=='AJUSTES GUARDADOS')return renderReport(saved);renderReport(await call('sendTarget',v));});
async function refreshPilot(){const r=await call('pilotStatus');const sessions=(r.sessions||[]).filter(p=>p.alias||p.chat);$('pilotStatus').textContent=sessions.length?sessions.map(p=>(p.alias||p.chat)+' · '+p.status+' · '+(p.attempt||0)+'/'+(p.limit||'—')+(p.reason?' · '+p.reason:'')).join('\n'):'Sin sesiones';await refreshOverview();}
$('seedProtocol').onclick=lock(async()=>{const initial=$('seedMessage').value;$('seedMessage').value=CMF4.withProtocolV2(initial);keep();tell('Protocolo añadido a la respuesta inicial. Revisala antes de iniciar.');});
$('pilotStart').onclick=lock(async()=>{
 requireTarget();keep();const v={...settings(),auto:automaticSettings()},rawSeed=$('seedMessage').value,row=selected();
 const plan=CMF4.planSession({text:v.text,seed:rawSeed,auto:v.auto,balance:row?.handoffBalance,mode:$('budgetMode').value||'auto',allowCustomLegacy:true});
 const summary=plan.budget==='balance'?'Saldo transferido: '+plan.total+' mensajes.':'Nuevo envío inicial + '+plan.fields.auto.limit+' continuaciones.'+(row?.handoffBalance?.status==='available'?' El saldo transferido se conserva sin utilizar.':'');
 if(!confirm('Confirmá que revisaste el chat y resolviste cualquier intervención pendiente. '+summary+' Primer mensaje: '+CMF4.cleanMessage(plan.first)+(plan.fields.auto?.periodic?' Mensaje alternativo cada '+plan.fields.auto.periodic.every+' continuaciones: '+plan.fields.auto.periodic.message:'')+(plan.version===2?' WAITING: reconsulta tras 1 y 5 min; al tercero pide intervención.':' Protocolo personalizado legado: WAITING detiene la sesión.')))return;
 $('message').value=plan.recurring;keep();
 const saved=await saveSettings({...v,text:plan.recurring});if(saved.status!=='AJUSTES GUARDADOS')return renderReport(saved);
 const result=await call(plan.kind,{...v,...plan.fields});renderReport(result);
 if(result.job&&result.report?.active){$('seedMessage').value='';keep();}
 await refreshPilot();
});
$('pilotPause').onclick=async()=>{try{const alias=requireTarget();const r=await call('pilotPause',{alias,explicit:true});tell(r.status);await refreshPilot();}catch(e){tell('No se confirmó pausa; revisá el chat original.');}};
$('pilotPauseAll').onclick=async()=>{try{const r=await call('pilotPauseAll',{explicit:true});tell(r.status);await refreshPilot();}catch(e){tell('No se confirmó la pausa global.');}};
$('observe').onclick=lock(async()=>{requireTarget();keep();const v=settings();renderReport(await call('observeTarget',{alias:chosen,expected:v.expected,cfg:v.cfg,explicit:true}));});
$('refresh').onclick=lock(async()=>{requireTarget();keep();await load(chosen);requireTarget();renderReport(await call('statusTarget',{alias:chosen}));await refreshPilot();});
$('stop').onclick=lock(async()=>{requireTarget();renderReport(await call('stopTarget',{alias:chosen}));});
$('reconcile').onclick=lock(async()=>{requireTarget();if(confirm('Confirmá que revisaste el chat original y que no hay un envío en curso. Esto no reenvía nada.')){renderReport(await call('reconcileTarget',{alias:chosen,humanVerified:true}));await refreshReview();}});
$('restoreSaved').onclick=lock(async()=>{
 const r=selected();if(!r)return;
 if(!confirm('¿Recuperar los ajustes guardados? Se conservará una copia local del borrador actual.'))return;
 keep();const draft=localRead(draftKey(r.chat));
 if(draft&&!localWrite(draftKey(r.chat)+'-previous',draft))throw Error('No se pudo conservar el borrador anterior');
 const latest=await call('listTargets'),fresh=latest.targets?.find(x=>x.chat===r.chat&&x.alias===r.alias);if(!fresh)throw Error('DESTINO CAMBIÓ');
 localRemove(draftKey(r.chat));await load(r.alias);keep();tell('Ajustes guardados recuperados; borrador anterior conservado localmente.');
});
$('save').onclick=lock(async()=>{requireTarget();keep();const r=await saveSettings({...settings(),auto:automaticSettings()});tell(r.status);await refreshPilot();});
$('forget').onclick=lock(async()=>{requireTarget();await removeRow(selected());});
async function openExisting(row){if(!row||!CMF4.route(row.url))throw Error('Sin enlace válido.');const fields={alias:row.alias,chat:row.chat,explicit:true},out=await call('openTarget',fields);tell(out.status);if(/NO SE PUDO LOCALIZAR/.test(out.status||'')&&confirm('No se pudo identificar una pestaña existente de «'+row.alias+'». ¿Abrir el chat original en una nueva? Si ya está abierto sin acceso, podría duplicarse.'))tell((await call('openNewTarget',{...fields,confirmNew:true})).status);}
$('open').onclick=lock(()=>openExisting(selected()));
$('latest').onclick=lock(async()=>{requireTarget();renderReport(await call('latestTarget',{alias:chosen}));});
$('copy').onclick=lock(async()=>{const v=$('report');v.focus();v.select();try{await navigator.clipboard.writeText(v.value);tell('Informe copiado.');}catch{tell('Texto seleccionado: Ctrl+C.');}});
(async()=>{try{await load();if(chosen)renderReport(await call('statusTarget',{alias:chosen}));else tell('Abrí un chat existente e ingresá un alias.');await refreshPilot();}catch(e){if(!busy)tell(e.message||'Error al iniciar la extensión.');}})();

if($('historyPreview')){
 let historyEntries=[],historyChecks=new Map(),historyScope=null;
 function historyFilters(){return {chat:$('historyChat').value||null,project:$('historyProject').value||null,before:$('historyBefore').value?new Date($('historyBefore').value+'T00:00:00').toISOString():null};}
 function fillFilter(id,options){const el=$(id),prev=el.value;el.replaceChildren();for(const [value,label] of [['','Todos'],...options]){const o=document.createElement('option');o.value=value;o.textContent=label;el.append(o);}el.value=options.some(x=>x[0]===prev)?prev:'';}
 async function showHistory(){
  const all=await call('historyPreview',{explicit:true});if(!Array.isArray(all.entries))throw Error(all.status||'Historial no disponible');
  fillFilter('historyChat',[...new Map(all.entries.filter(x=>x.chat).map(x=>[x.chat,x.alias])).entries()]);
  fillFilter('historyProject',[...new Map(all.entries.filter(x=>x.project).map(x=>[x.project,x.projectName])).entries()]);
  const scope=historyFilters(),r=await call('historyPreview',{...scope,explicit:true});if(!Array.isArray(r.entries))throw Error(r.status||'Historial no disponible');
  historyScope=JSON.stringify(scope);historyEntries=r.entries;historyChecks=new Map();$('historyRows').replaceChildren();
  for(const x of historyEntries){const label=document.createElement('label'),check=document.createElement('input');check.type='checkbox';check.disabled=!x.eligible;historyChecks.set(x.id,check);label.append(check);label.append(document.createTextNode(' '+x.alias+' · '+x.projectName+' · '+(x.date||'Sin fecha')+' · '+x.delivery+' · '+Math.ceil(x.bytes/1024)+' KB'+(x.reason?' · '+x.reason:'')));$('historyRows').append(label);}
  $('historySummary').textContent=historyEntries.length+' informes · '+historyEntries.filter(x=>x.eligible).length+' eliminables · '+Math.ceil(historyEntries.reduce((s,x)=>s+x.bytes,0)/1024)+' KB estimados';
  $('historyFinish').hidden=!r.pending;
  $('historyAuto').checked=r.policy?.enabled===true;$('historyKeep').value=r.policy?.keepPerChat==null?'':String(r.policy.keepPerChat);
  if(r.policy?.enabled)$('historySummary').textContent+=' · '+(r.retentionCandidates||0)+' candidatos para próxima limpieza automática';
 }
 $('historyPreview').onclick=lock(showHistory);
 $('historyExport').onclick=lock(async()=>{const r=await call('historyExport',{...historyFilters(),explicit:true});if(!r.export)throw Error(r.status||'Exportación no disponible');const url=URL.createObjectURL(new Blob([JSON.stringify(r.export,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='chat-monitor-historial.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);tell('Exportación local iniciada.');});
 $('historyDelete').onclick=lock(async()=>{if(historyScope!==JSON.stringify(historyFilters()))throw Error('Actualizá la vista previa después de cambiar filtros.');const items=historyEntries.filter(x=>x.eligible&&historyChecks.get(x.id)?.checked).map(x=>({id:x.id,signature:x.signature}));if(!items.length)throw Error('Marcá informes eliminables.');if(!confirm('Eliminar '+items.length+' informes del monitor? No se borra ningún chat de ChatGPT. Exportá antes si querés conservarlos.'))return;const r=await call('historyDelete',{items,explicit:true});await showHistory();await refreshStorage();tell(r.status);});
 $('historySavePolicy').onclick=lock(async()=>{const enabled=$('historyAuto').checked===true,keep=Number($('historyKeep').value);if(enabled&&(!Number.isSafeInteger(keep)||keep<1))throw Error('Elegí una cantidad entera positiva.');if(enabled&&!confirm('Activar retención automática? Se conservarán los últimos '+keep+' informes por chat y los protegidos. Los anteriores elegibles se eliminarán después de una observación terminada o reinicio. Exportá primero lo que quieras conservar.'))return;const r=await call('historySavePolicy',{explicit:true,enabled,keepPerChat:keep});await showHistory();tell(r.status);});
 $('historyFinish').onclick=lock(async()=>{if(!confirm('Finalizar la eliminación previamente confirmada?'))return;const r=await call('historyFinishCleanup',{explicit:true});await showHistory();await refreshStorage();tell(r.status);});
}
