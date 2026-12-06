// Document-local lease. No transport or terminal authority.
// Attach synchronously at stable capture, before disconnecting the generation observer.
function createCMF6Hold({doc,win,scope,root,turn,marker,editor,criticalSelector,inspect,now=()=>performance.now(),wall=()=>Date.now(),gapMs=2500,onInvalid=()=>{}}){
 let valid=true,reason='LIVE',writing=false,last=now(),lastWall=wall();
 const subscribers=new Set();
 const invalidate=why=>{if(!valid)return;valid=false;reason=why;observer.disconnect();clearInterval(timer);for(const e of events)doc.removeEventListener(e,human,true);win.removeEventListener('pagehide',leave);win.removeEventListener('offline',offline);doc.removeEventListener('freeze',freeze);onInvalid(why);for(const fn of [...subscribers])fn(why);subscribers.clear();};
 const human=e=>{if(e.isTrusted)invalidate('HUMAN');};
 const leave=()=>invalidate('PAGEHIDE'),offline=()=>invalidate('OFFLINE'),freeze=()=>invalidate('FREEZE');
 const events=['click','input','keydown','submit','pointerdown'];
 // Observe material changes, not animations, layout, tooltips or old-turn repaint.
 const touches=(n,target)=>n===target||target.contains(n)||n.nodeType===1&&n.contains(target);
 const structural='[data-turn-key],[data-content-search-unit-key],[data-chatgpt-search-unit-key],[data-markdown-text-style="assistant-message"],[data-user-message-bubble]';
 const identity=new Set(['data-turn-key','data-content-search-unit-key','data-chatgpt-search-unit-key','data-markdown-text-style','data-conversation-role','data-user-message-bubble','data-message-author-role','data-turn','contenteditable','id']);
 const safety=new Set(['disabled','aria-disabled','aria-busy','hidden','inert','aria-hidden','data-testid','aria-label','role','type']);
 const matchesTree=(n,s)=>n.nodeType===1&&(n.matches(s)||!!n.querySelector(s));
 const after=n=>n.nodeType===1&&n.isConnected&&!!(turn.compareDocumentPosition(n)&4)&&!turn.contains(n);
 function mutations(records){
  if(!valid)return;
  for(const r of records){
   const target=r.target.nodeType===1?r.target:r.target.parentElement;
   if(r.type==='characterData'&&marker.contains(r.target)){invalidate('MARKER_CHANGED');return;}
   if(r.type==='attributes'){
    const a=r.attributeName;
    if((identity.has(a)&&target&&(turn.contains(target)||target.contains(turn)||scope.contains(target)))||
       (safety.has(a)&&target&&(marker.contains(target)||target.contains(marker)||(!writing&&scope.contains(target)&&target.matches('textarea,[contenteditable="true"],button,[role="button"]'))||target.matches(criticalSelector)))||
       (a==='aria-busy'&&(r.oldValue==='true'||target?.getAttribute(a)==='true')&&scope.contains(target))){
      invalidate('CONTROL_CHANGED');return;
    }
    continue;
   }
   if(r.type!=='childList')continue;
   const added=[...r.addedNodes],removed=[...r.removedNodes],nodes=[...added,...removed];
   if(marker.contains(r.target)||(!writing&&editor.contains(r.target))||
      removed.some(n=>touches(n,marker)||touches(n,editor)||n===turn||n.nodeType===1&&n.contains(turn)||n===scope||n.nodeType===1&&n.contains(scope)||n===root||n.nodeType===1&&n.contains(root))||
      nodes.some(n=>matchesTree(n,criticalSelector))||
      nodes.some(n=>matchesTree(n,structural)&&(turn.contains(r.target)||r.target===root||after(r.target)||after(n)))){
    invalidate('STRUCTURE_CHANGED');return;
   }
  }
  // Each batch also checks current semantic state. Cosmetic changes are allowed
  // only while the same marker, owner, footer, composer and idle state remain valid.
  try{if(!root.isConnected||!scope.isConnected||!inspect(writing))invalidate('PREFLIGHT');}catch{invalidate('PREFLIGHT');}
 }
 const observer=new win.MutationObserver(mutations);
 observer.observe(doc.documentElement,{subtree:true,childList:true,attributes:true,attributeOldValue:true,characterData:true});
 for(const e of events)doc.addEventListener(e,human,true);
 win.addEventListener('pagehide',leave);win.addEventListener('offline',offline);doc.addEventListener('freeze',freeze);
 function check(){if(!valid)return false;const t=now(),w=wall();if(!Number.isFinite(t)||!Number.isFinite(w)||t<last||w<lastWall||t-last>gapMs||w-lastWall>gapMs){invalidate('GAP');return false;}last=t;lastWall=w;mutations(observer.takeRecords());if(!valid)return false;try{if(!root.isConnected||!scope.isConnected||!inspect(writing)){invalidate('PREFLIGHT');return false;}}catch{invalidate('PREFLIGHT');return false;}return true;}
 const timer=setInterval(check,250);
 function beginWrite(){if(writing||!check())return false;writing=true;return true;}
 function consume(){if(!writing||!check())return false;invalidate('CONSUMED');return true;}
 function watch(fn){if(!valid){fn(reason);return ()=>{};}subscribers.add(fn);return ()=>subscribers.delete(fn);}
 return {check,beginWrite,consume,watch,stop:()=>invalidate('STOP'),view:()=>({valid,reason,writing})};
}

// Explicit user-order candidate; no autonomous transport.
// Injected in the isolated world. One explicit test order, no continuation loop.
if(!globalThis.CMF6Engine)globalThis.CMF6Engine=(()=>{
 const {states,route,selectors,prompt,endCandidate}=CMF4;let live=null,picker=null,pilotHold=null; const pilotKey='cmF6Pilot',cancelKey=token=>'cmF6PilotCancel-'+token;
 const visible=e=>!!e&&e.isConnected&&e.getClientRects().length>0&&getComputedStyle(e).visibility==='visible'&&!e.closest('[hidden],[inert],[aria-hidden="true"]');
 const all=(s,r=document)=>[...r.querySelectorAll(s)].filter(visible);
 const enabled=e=>!e.disabled&&!e.matches(':disabled')&&e.getAttribute('aria-disabled')!=='true';
 const permitted=p=>visible(p)&&!p.closest('blockquote,pre,code,li,table,nav,header,footer,aside,button,[contenteditable="true"],[data-message-author-role="user"],[data-turn="user"]');
 function candidates(cfg,S){const roots=all('main'),a=all(S.component).filter(p=>roots.some(r=>r.contains(p))&&permitted(p)),owner=all(S.role).at(-1),b=owner?all('p',owner).filter(permitted):[];const m=new Map();if(cfg.base!=='legacy'&&a.length)m.set(a.at(-1),'component');if(cfg.base!=='component'&&b.length&&!m.has(b.at(-1)))m.set(b.at(-1),'legacy');return {m,component:a.length,legacy:b.length};}
 function detect(t,S,eligible=()=>true){const {m,component,legacy}=candidates(t.cfg,S),hits=[];const expected=states.map(s=>['[[CM:'+s+':'+t.challenge+']]',s]);for(const [p,profile] of m){if(!eligible(p))continue;const nodes=[];let bad=false;function visit(e,d){if(d>3||e.childNodes.length>32){bad=true;return;}for(const n of e.childNodes){if(n.nodeType===3)nodes.push(n);else if(n.nodeType===1&&n.tagName==='SPAN'&&visible(n))visit(n,d+1);else bad=true;}}visit(p,0);if(bad||!nodes.length||!expected.some(([v])=>v.length===nodes.reduce((z,n)=>z+n.length,0)))continue;const value=nodes.map(n=>n.data).join(''),hit=expected.find(([v])=>v===value);if(hit)hits.push({state:hit[1],profile,node:p});}const hit=hits.length===1?hits[0]:null;return {state:hit?.state||'UNKNOWN',match:!!hit,expectedMatch:hit?.state===t.expected,profile:hit?.profile||null,ambiguous:hits.length>1,component,legacy,node:hit?.node||null};}
 function controls(S){const ed=all(S.editor).filter(e=>e instanceof HTMLTextAreaElement||e.isContentEditable),editor=ed.length===1?ed[0]:null,root=editor?.closest(S.root);const scope=root&&visible(root)&&!['MAIN','HTML','BODY'].includes(root.tagName)&&!root.closest('article,[data-message-author-role]')&&!root.querySelector('article,[data-message-author-role]')?root:null;const stops=all(S.stop).filter(e=>e.matches('button,[role="button"]')),sends=scope?all(S.send,scope).filter(e=>e.matches('button,[role="button"]')):[],scoped=scope?stops.filter(e=>scope.contains(e)):[];return {editor,scope,send:sends.length===1?sends[0]:null,stop:stops.length,stopEnabled:scoped.filter(enabled).length,sendCount:sends.length,editors:ed.length,block:all(S.block).length,busy:scope?all('[aria-busy="true"]',scope).length:0};}
 // Fixed vocabulary for diagnostic metadata; unknown values are redacted, never used as automatic rules.
 const controlWords=new Set('composer prompt send submit stop pause resume voice dictate dictation speech attach upload tool tools button control generate generating generation cancel audio mic microphone input mode add file files chat message response streaming toggle action primary secondary open close plus menu square text speech microphone more options interrupt interrupted turn toolbar recording record processing pending'.split(' '));
 const controlLabels=new Set(['enviar','send','send prompt','send message','enviar mensaje','enviar mensagem','detener','detener generación','detener respuesta','detener la generación','detener la respuesta','detener generación de respuesta','stop','stop generating','stop streaming','stop response','stop responding','stop generating response','stop generation','parar','parar geração','interrumpir','pausar','pause','pause generating','pausar generación','continuar generando','continue generating','voice mode','modo de voz','dictar','dictate','adjuntar','attach','add files','agregar archivos','tools','herramientas','cancel','cancelar','envoyer','senden','invia','arrêter','arrêter la génération','stopp','abbrechen','stoppen','ferma']);
 const safeToken=v=>v==null?null:/^[a-z_-]{2,90}$/i.test(v)&&v.toLowerCase().split(/[-_]/).every(w=>controlWords.has(w))?v:'other';
 const safeLabel=v=>v==null?null:controlLabels.has(v.trim().toLowerCase())?v.trim():'other';
 const safeEnum=(v,allowed)=>v==null?null:allowed.includes(v)?v:'other';
 const buttonQuery='button,[role="button"],input[type="button"],input[type="submit"]';
 function inventory(S,c){const raw=[...document.querySelectorAll(S.stop)].filter(e=>e.matches(buttonQuery)),shown=raw.filter(visible),scoped=c.scope?shown.filter(e=>c.scope.contains(e)):[];const buttons=c.scope?[...c.scope.querySelectorAll(buttonQuery)]:[];
  return {scope:!!c.scope,editor:c.editors,stopTotal:raw.length,stopVisible:shown.length,stopHidden:raw.length-shown.length,stopOutside:shown.length-scoped.length,stopScoped:scoped.length,stopScopedEnabled:scoped.filter(enabled).length,buttonCount:buttons.length,truncated:buttons.length>40,buttons:buttons.slice(0,40).map(e=>({tag:e.tagName.toLowerCase(),role:safeEnum(e.getAttribute('role'),['button']),type:safeEnum(e.getAttribute('type'),['button','submit','reset']),id:safeToken(e.getAttribute('id')),testid:safeToken(e.getAttribute('data-testid')),label:safeLabel(e.getAttribute('aria-label')),title:safeLabel(e.getAttribute('title')),component:safeEnum(e.getAttribute('data-d-component'),['button','icon-button','icon','control']),dataState:safeEnum(e.getAttribute('data-state'),['open','closed','active','inactive','on','off','loading','disabled']),pressed:safeEnum(e.getAttribute('aria-pressed'),['true','false','mixed']),busy:e.getAttribute('aria-busy')==='true',svg:e.querySelector('svg')!==null,square:e.querySelector('svg rect')!==null,visible:visible(e),enabled:enabled(e),knownStop:e.matches(S.stop),knownSend:e.matches(S.send)}))};}
 const sendSemantics=b=>b&&((b.getAttribute('type')||'').toLowerCase()==='submit'||/send|submit|enviar|envoyer|senden|invia/i.test([b.id,b.getAttribute('data-testid'),b.getAttribute('aria-label')].filter(Boolean).join(' '))||b.hasAttribute('data-composer-submit'));
 const draft=e=>e instanceof HTMLTextAreaElement?e.value:e.innerText;
 const empty=e=>draft(e).replace(/\n/g,'')===''&&!e.querySelector('img,video,audio,iframe,[contenteditable="false"]');
 const safeReport=(status,extra={})=>({status,active:false,state:'UNKNOWN',match:false,author:'UNKNOWN',terminal:'UNKNOWN',maySend:false,...extra});
 function scan(t){const S=selectors(t.cfg),c=controls(S),m=candidates(t.cfg,S);return safeReport('DIAGNÓSTICO',{mainVisible:all('main').length,mainTotal:document.querySelectorAll('main').length,frames:document.querySelectorAll('iframe').length,component:m.component,legacy:m.legacy,editor:c.editors,scope:!!c.scope,send:c.sendCount,stop:c.stop,copy:all(S.copy).length,roleAssistant:all('[data-message-author-role="assistant"]').length,roleUser:all('[data-message-author-role="user"]').length,turnAssistant:all('article[data-turn="assistant"],section[data-turn="assistant"]').length,turnUser:all('article[data-turn="user"],section[data-turn="user"]').length,interactive:all('button[data-d-component="button"]').length,globalSend:all(S.send).length,controlInventory:inventory(S,c)});}

 // Structural ownership only: the outer turn can include BOTH prompt and answer.
 const unitSelector='[data-content-search-unit-key],[data-chatgpt-search-unit-key]';
 const answerSelector='[data-markdown-text-style="assistant-message"]';
 const actionSelector='.turn-action-controls button,.turn-action-controls [role="button"],button[data-testid="copy-turn-action-button"]';
 const copyLabels=new Set(['copy','copy response','copy answer','copiar','copiar respuesta','copiar resposta','复制','copier','kopieren','copia']);
 function metadata(node,baselineUnits,baselineActions,baselineTurns){
  const out={variant:'UNKNOWN',owner:false,freshUnit:false,freshTurn:false,lastAnswer:false,footerCount:0,copyCount:0,freshCopy:false,ordered:false,eligible:false};
  if(!node||!visible(node))return out;
  const main=node.closest('main'),answer=node.closest(answerSelector),unit=answer?.closest(unitSelector),turn=unit?.closest('[data-turn-key]');
  if(!main||!answer||!unit||!turn||!main.contains(turn)||!visible(answer)||!visible(unit)||!visible(turn))return out;
  out.variant='ROLLOUT';
  const heads=[...unit.children].filter(e=>e.matches('[data-conversation-role]'));
  out.owner=heads.length===1&&heads[0].getAttribute('data-conversation-role')==='assistant'&&!unit.querySelector('[data-user-message-bubble]');
  out.freshUnit=!baselineUnits.has(unit);out.freshTurn=!baselineTurns.has(turn);
  if(!out.owner)return out;
  const later=(a,b)=>!!(a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING);
  const ps=all('p',answer).filter(permitted),answers=all(answerSelector,main);
  const newerUnit=all(unitSelector,main).some(u=>u!==unit&&!u.contains(unit)&&!unit.contains(u)&&later(unit,u));
  out.lastAnswer=ps.at(-1)===node&&answers.at(-1)===answer&&!newerUnit;
  const actions=all(actionSelector,turn).filter(b=>!answer.contains(b)&&!b.closest('[data-user-message-bubble]')&&later(answer,b));
  out.footerCount=actions.length;
  const copies=actions.filter(b=>enabled(b)&&(b.getAttribute('data-testid')==='copy-turn-action-button'||copyLabels.has((b.getAttribute('aria-label')||'').trim().toLowerCase())));
  out.copyCount=copies.length;out.ordered=actions.length>0;
  out.freshCopy=copies.length===1&&!baselineActions.has(copies[0]);
  out.eligible=out.owner&&out.freshUnit&&out.freshTurn&&out.lastAnswer&&out.ordered&&out.freshCopy;
  return out;
 }

 // Pilot authority is a one-use document lease plus a durable reservation from the worker.
 const validPilot=p=>p&&/^PILOT[A-F0-9]{16}$/.test(p.token)&&Number.isInteger(p.attempt)&&p.attempt>=0&&p.attempt<=2&&(p.attempt===0?p.source==='':typeof p.source==='string'&&/^OBS[A-F0-9]{16}$/.test(p.source));
 const event=(p,job,type,reason)=>{try{Promise.resolve(chrome.runtime.sendMessage({type,token:p.token,job,reason})).catch(()=>{});}catch{}};
 async function authorized(t){if(!validPilot(t.pilot))return false;const p=t.pilot;
  const a=await chrome.storage.local.get(pilotKey),b=await chrome.storage.local.get(cancelKey(p.token));const r=a[pilotKey];
  return !b[cancelKey(p.token)]&&r?.token===p.token&&r.active===true&&r.phase==='WATCHING'&&r.job===t.id&&r.attempt===p.attempt&&r.source===p.source;
 }
 function pilotState(t){
  const p=pilotHold;
  if(!p||p.job!==t.id||p.token!==t.token)return {status:'SIN LEASE',valid:false,due:false};
  const valid=p.lease.check(),late=performance.now()-p.due;
  return {status:valid?'LEASE VIVO':'LEASE INVALIDADO',valid,due:valid&&late>=0&&late<=2500,report:live?.id===p.job?live.report():null};
 }
 function begin(t,url,doSend){
  if(live?.active)return safeReport('OBSERVACIÓN YA ACTIVA');
  if(t.pilot&&!validPilot(t.pilot))return safeReport('PILOTO INVÁLIDO',{delivery:'NOT_SENT'});
  const p=t.pilot||null,source=p?.source?pilotHold:null;
  if(p?.source&&(!source||source.job!==p.source||source.token!==p.token||source.attempt+1!==p.attempt||!source.lease.check()||performance.now()<source.due||performance.now()-source.due>2500))return safeReport('LEASE PILOTO NO VIGENTE',{delivery:'NOT_SENT'});
  if(!source&&pilotHold){pilotHold.lease.stop();pilotHold=null;}
  const S=selectors(t.cfg),initial=route(url);let bound=initial.chat,lastUrl=url,active=true,ended=false,observer,timer,wakeTimer,queued=false,writing=false,attempted=false,clickReturned=false,seen=false,disappeared=false,early=false,gaps=0,interrupted=false,stableSince=null,calmSince=null,last=performance.now(),start=last,signature='',captured=null,delivery=doSend?'RESERVED':'MANUAL',trace=[],dropped=0,controlTrace=[],controlDropped=0,lastControlSig='',receipt='UNKNOWN',storageError=false,latest=safeReport('PREPARADA'),reason='OBSERVANDO',writes=Promise.resolve();const oldCopies=new Set(all(S.copy)),baseline=new Set(candidates(t.cfg,S).m.keys()),dirty=new WeakSet();const baselineUnits=new Set(document.querySelectorAll(unitSelector)),baselineActions=new Set(document.querySelectorAll(actionSelector)),baselineTurns=new Set(document.querySelectorAll('[data-turn-key]'));let footerWhileGenerating=false,pilotCaptured=false,pilotCancelled=false;function markChanges(records){for(const p of baseline)if(records.some(r=>(r.type==='childList'||r.type==='characterData')&&p.contains(r.target)))dirty.add(p);}
  function report(){return {...latest,status:reason,active,delivery,observedGeneration:seen,observedStopDisappearance:disappeared,earlyMarker:early,gaps,interrupted,captured,receipt,trace:trace.slice(),dropped,controlTrace:controlTrace.slice(),controlDropped,storageError,author:'UNKNOWN',terminal:'UNKNOWN',maySend:false};}
  function persist(){const snap=report();writes=writes.catch(()=>{}).then(()=>chrome.storage.local.set({['cm046-report-'+t.id]:snap})).catch(e=>{storageError=true;throw e;});return writes;}
  function record(event,extra={}){if(trace.length>=300){trace.shift();dropped++;}trace.push({ms:Math.round(performance.now()-start),event,...extra});persist().catch(()=>{});}
  function controlSample(c){const inv=inventory(S,c),sig=JSON.stringify(inv);if(sig===lastControlSig)return false;lastControlSig=sig;if(controlTrace.length>=60){controlTrace.shift();controlDropped++;}controlTrace.push({ms:Math.round(performance.now()-start),afterClick:clickReturned,...inv});persist().catch(()=>{});return true;}
  function context(){if(location.href===lastUrl)return true;const next=route(location.href);if(!bound&&next?.chat&&(attempted||!doSend)){bound=next.chat;lastUrl=location.href;record('CHAT NUEVO ASOCIADO');return true;}return false;}
  function finish(why){if(ended)return;ended=true;active=false;live.active=false;reason=why;if(delivery!=='MARKER_RECEIVED'&&(attempted||delivery==='ATTEMPTED'||delivery==='GENERATION_OBSERVED'))delivery=attempted?'UNCERTAIN':'NOT_SENT';if(delivery==='RESERVED')delivery='NOT_SENT';observer?.disconnect();clearInterval(timer);clearTimeout(wakeTimer);document.removeEventListener('click',click,true);document.removeEventListener('input',input,true);window.removeEventListener('pagehide',leave);window.removeEventListener('offline',offline);document.removeEventListener('freeze',freeze);if(p&&chrome.storage.onChanged)chrome.storage.onChanged.removeListener(cancelChange);record('FIN',{reason:why});if(p&&!pilotCaptured){if(!attempted&&source)source.lease.stop();event(p,t.id,'pilotEnded',why);}else if(p?.attempt===2){writes.then(()=>event(p,t.id,'pilotEnded','LIMIT'),()=>event(p,t.id,'pilotEnded','STORAGE_ERROR'));}}
  function sample(final=false){if(ended||writing)return;const now=performance.now();if(!context())return finish('DOCUMENTO O CHAT CAMBIÓ');if(!navigator.onLine)return finish('SIN CONEXIÓN');if(now-last>2500){gaps++;if(seen)interrupted=true;record('GAP',{msGap:Math.round(now-last)});}last=now;try{const c=controls(S),generating=!!c.scope&&c.stop===1&&c.stopEnabled===1;controlSample(c);if(observer)markChanges(observer.takeRecords());const m=detect(t,S,p=>!baseline.has(p)||dirty.has(p));const {node,...safe}=m;latest=safeReport('MUESTRA',safe);if(m.match&&!seen&&!generating)early=true;if(m.match&&clickReturned){receipt='MARKER_RECEIVED';}if(generating){if(disappeared)interrupted=true;seen=true;if(delivery==='ATTEMPTED')delivery='GENERATION_OBSERVED';}if(seen&&c.scope&&c.stop===0)disappeared=true;if(c.block||c.stop>1||(seen&&!c.scope))interrupted=true;const copySame=!!node&&!!node.closest(S.role)&&all(S.copy,node.closest(S.role)).some(e=>!oldCopies.has(e));const probe=metadata(node,baselineUnits,baselineActions,baselineTurns);if(probe.copyCount>0&&c.stop>0)footerWhileGenerating=true;const closeSignal={...probe,footerWhileGenerating,candidate:probe.eligible&&seen&&disappeared&&m.match&&!early&&!interrupted&&gaps===0&&c.stop===0&&c.block===0&&c.busy===0&&!footerWhileGenerating};const info={...safe,scope:!!c.scope,stop:c.stop,stopEnabled:c.stopEnabled,send:c.sendCount,block:c.block,busy:c.busy,copyNew:all(S.copy).filter(e=>!oldCopies.has(e)).length,copySameTurn:copySame,visibility:document.visibilityState,closeSignal};const sig=JSON.stringify(info);if(sig!==signature){signature=sig;stableSince=null;record('MUESTRA',info);}const calm=endCandidate(c,m,seen,disappeared);if(calm&&interrupted)return finish('OBSERVACIÓN INTERRUMPIDA');if(calm){calmSince??=now;stableSince??=now;const waitForNewFooter=m.match&&probe.variant==='ROLLOUT'&&!closeSignal.candidate&&now-calmSince<8000;if(!waitForNewFooter&&now-stableSince>=2000&&!captured){captured={...info,observedGeneration:seen,observedStopDisappearance:disappeared,correlationCandidate:!!c.scope&&seen&&disappeared&&m.match&&!early&&!interrupted,continuityUncertain:interrupted||gaps>0};if(clickReturned&&m.match&&!m.ambiguous&&c.scope&&seen&&disappeared&&!early&&!interrupted&&gaps===0){delivery='MARKER_RECEIVED';captured.receipt=receipt;}if(p&&captured.closeSignal?.candidate===true&&captured.state==='READY'&&delivery==='MARKER_RECEIVED'&&!storageError&&!pilotCancelled&&node&&c.scope&&c.editor){
    if(p.attempt===2){pilotCaptured=true;}
    else{
     const scope=c.scope,editor=c.editor,root=node.closest('main'),fixed=node,turn=node.closest('[data-turn-key]'),due=performance.now()+10000;
     let timerId=null,lease=null;
     const cancelHeld=(changes,area)=>{if(area==='local'&&changes[cancelKey(p.token)]?.newValue===true)lease?.stop();};
     lease=createCMF6Hold({doc:document,win:window,scope,root,turn,marker:fixed,editor,criticalSelector:S.stop+','+S.block+', [aria-busy="true"]',now:()=>performance.now(),
      onInvalid:why=>{clearTimeout(timerId);chrome.storage.onChanged?.removeListener(cancelHeld);if(why!=='CONSUMED')event(p,t.id,'pilotEnded',why);},
      inspect:ownWrite=>{const c2=controls(S),m2=detect(t,S,q=>!baseline.has(q)||dirty.has(q));return location.href===url&&navigator.onLine&&c2.scope===scope&&c2.editor===editor&&(!ownWrite?empty(editor):true)&&c2.stop===0&&c2.block===0&&c2.busy===0&&m2.node===fixed&&!m2.ambiguous&&m2.state==='READY'&&fixed.closest('[data-turn-key]')===turn&&metadata(fixed,baselineUnits,baselineActions,baselineTurns).eligible;}});
     pilotHold={job:t.id,token:p.token,attempt:p.attempt,lease,due};pilotCaptured=true;
     chrome.storage.onChanged?.addListener(cancelHeld);
     timerId=setTimeout(async()=>{try{await writes;if(storageError||!lease.check()||performance.now()-due>2500||!await authorized(t)||!lease.check()){lease.stop();return;}const out=await chrome.runtime.sendMessage({type:'pilotDue',token:p.token,job:t.id});if(!out?.accepted)lease.stop();}catch{lease.stop();}},10000);
     event(p,t.id,'pilotCaptured','COUNTDOWN');
    }
   }record('CAPTURA ESTABLE');return finish(m.match?'RESULTADO GUARDADO':'FIN APARENTE SIN MARCADOR');}}else {stableSince=null;calmSince=null;}if(c.block)return finish('BLOQUEO VISIBLE');if(final)record('MUESTRA FINAL');}catch{finish('ERROR DE OBSERVACIÓN');}}
  function controlMutation(records){return records.some(r=>{const el=r.target.nodeType===1?r.target:r.target.parentElement;if(el?.closest(S.root)&&!el.closest('[data-message-author-role],article'))return r.type!=='characterData';if(r.type==='attributes'&&el?.matches(S.stop))return true;if(r.type!=='childList')return false;return [...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&(n.matches(S.editor)||n.matches(S.stop)||n.querySelector(S.editor)||n.querySelector(S.stop)));});}
  function wake(){if(queued||ended)return;queued=true;wakeTimer=setTimeout(()=>{queued=false;sample();},80);}
  function click(e){if(!e.isTrusted||ended)return;if(writing){interrupted=true;finish('CANCELADA POR INTERVENCIÓN');return;}const c=controls(S),b=e.target?.closest?.('button,[role="button"]');if(b&&c.scope?.contains(b)&&b.matches(S.stop)){interrupted=true;record('DETENER MANUAL');finish('CANCELADA POR USUARIO');}else if((seen||attempted)&&b&&c.scope?.contains(b)){interrupted=true;record('CONTROL MANUAL');}}
  function input(e){if(e.isTrusted&&writing){interrupted=true;finish('CANCELADA POR INTERVENCIÓN');return;}if(e.isTrusted&&(seen||attempted)&&controls(S).scope?.contains(e.target)){interrupted=true;record('EDICIÓN MANUAL');}}
  const cancelChange=(changes,area)=>{if(p&&area==='local'&&changes[cancelKey(p.token)]?.newValue===true){pilotCancelled=true;source?.lease.stop();if(!ended)finish('PILOTO PAUSADO');}};
  const leave=()=>finish('DOCUMENTO ABANDONADO'),offline=()=>finish('SIN CONEXIÓN'),freeze=()=>finish('SUSPENSIÓN');
  live={id:t.id,pilotToken:p?.token,active,report,sample,stop:async()=>{sample(true);finish('DETENIDA POR USUARIO');await writes.catch(()=>{});return report();}};
  if(p)chrome.storage.onChanged?.addListener(cancelChange);document.addEventListener('click',click,true);document.addEventListener('input',input,true);window.addEventListener('pagehide',leave);window.addEventListener('offline',offline);document.addEventListener('freeze',freeze);observer=new MutationObserver(records=>{markChanges(records);if(!ended&&controlMutation(records)){try{if(controlSample(controls(S))&&!writing){sample();return;}}catch{}}wake();});observer.observe(document.documentElement,{subtree:true,childList:true,attributes:true,characterData:true});timer=setInterval(sample,350);record('INICIO');sample();
  async function send(){let e=null,owned=false,text=prompt(t);try{if(ended)return report();if((await chrome.storage.local.get('cm046-cancel-'+t.id))['cm046-cancel-'+t.id]){finish('CANCELADA');return report();}if(p&&!await authorized(t))throw Error('PILOTO NO AUTORIZADO');if(!context()||!navigator.onLine)throw Error('DESTINO NO DISPONIBLE');let c=controls(S);e=c.editor;if(!e||!c.scope||!enabled(e)||e.readOnly||!empty(e)||c.stop||c.block||c.busy||c.sendCount>1)throw Error('COMPOSITOR OCUPADO, BORRADOR O ÁMBITO AMBIGUO');if(source&&!source.lease.beginWrite())throw Error('LEASE PILOTO NO VIGENTE');writing=true;if(e instanceof HTMLTextAreaElement)e.value=text;else e.innerText=text;owned=true;e.dispatchEvent(new Event('input',{bubbles:true}));if(draft(e)!==text)throw Error('TEXTO NO ACEPTADO');const until=performance.now()+8000;while(!ended){c=controls(S);if(location.href!==url||!navigator.onLine||c.editor!==e||draft(e)!==text||c.stop||c.block||c.busy||c.sendCount>1)throw Error('DESTINO, BORRADOR O CONTROL CAMBIÓ');if(c.send&&sendSemantics(c.send)&&enabled(c.send)&&enabled(e)&&!e.readOnly)break;if(performance.now()>=until)throw Error('BOTÓN ENVIAR NO DISPONIBLE');await new Promise(r=>setTimeout(r,80));}if(ended)return report();delivery='ATTEMPTED';await persist();if((await chrome.storage.local.get('cm046-cancel-'+t.id))['cm046-cancel-'+t.id]){finish('CANCELADA');return report();}if(p&&!await authorized(t))throw Error('PILOTO NO AUTORIZADO');c=controls(S);if(ended||location.href!==url||!navigator.onLine||c.editor!==e||draft(e)!==text||c.stop||c.block||c.busy||!c.send||!sendSemantics(c.send)||!enabled(c.send)||!enabled(e)||e.readOnly)throw Error('CONTROL CAMBIÓ ANTES DEL CLIC');const beforeClick=detect(t,S);if(beforeClick.match||beforeClick.ambiguous)throw Error('MARCADOR YA PRESENTE ANTES DEL CLIC');observer?.takeRecords();baseline.clear();for(const p of candidates(t.cfg,S).m.keys())baseline.add(p);for(const p of baseline)dirty.delete(p);baselineUnits.clear();for(const u of document.querySelectorAll(unitSelector))baselineUnits.add(u);baselineActions.clear();for(const b of document.querySelectorAll(actionSelector))baselineActions.add(b);baselineTurns.clear();for(const t of document.querySelectorAll('[data-turn-key]'))baselineTurns.add(t);if(pilotCancelled||source&&(!source.lease.check()||performance.now()-source.due>2500||!source.lease.consume()))throw Error('LEASE PILOTO NO VIGENTE');attempted=true;c.send.click();clickReturned=true;record('CLIC ENVIAR');writing=false;sample();return report();}catch(err){writing=false;if(ended)return report();if(!attempted){delivery='NOT_SENT';record('NO ENVIADO',{reason:err.message});}else{delivery='UNCERTAIN';record('ENTREGA INCIERTA');}finish(attempted?'ENTREGA INCIERTA':'NO ENVIADO');return report();}finally{if(!attempted&&source)source.lease.stop();if(!attempted&&owned&&!interrupted&&location.href===url&&e?.isConnected&&controls(S).editor===e&&draft(e)===text){try{if(e instanceof HTMLTextAreaElement)e.value='';else e.innerText='';e.dispatchEvent(new Event('input',{bubbles:true}));record('BORRADOR DE PRUEBA RETIRADO');}catch{record('REVISAR BORRADOR');}}}}
  if(doSend)return send();delivery='MANUAL';persist().catch(()=>{});return report();
 }
 function calibrate(kind,cfg){if(picker)picker();const origin=location.href;let target=null;const move=e=>{target=e.target?.nodeType===1?e.target:null;};const key=e=>{if(location.href!==origin){picker?.();return;}if(!e.isTrusted||e.code!=='KeyK'||!e.altKey||!e.shiftKey||!target)return;e.preventDefault();e.stopImmediatePropagation();const el=kind==='paragraphComponent'?target.closest('p'):kind==='editorId'?target.closest('textarea,[contenteditable="true"]'):kind==='composerId'?target.closest('form,[id]'):target.closest('button,[role="button"]');const attr=kind==='paragraphComponent'?'data-d-component':kind==='editorId'||kind==='composerId'?'id':kind.endsWith('Label')?'aria-label':'data-testid';let value=el?.getAttribute(attr)||'';try{CMF4.config({[kind]:value});if(value&&!(kind.endsWith('Label')?/^(?:send|send prompt|send message|enviar|enviar mensaje|detener|detener generación|stop|stop generating|stop streaming|envoyer|senden|invia|parar geração)$/i:/^(?:[a-z]+[-_])*(?:composer|prompt|textarea|editor|send|submit|stop|button|control|paragraph|text|message|markdown|prose|response|input)(?:[-_][a-z]+)*$/i).test(value))value='';}catch{value='';}const ancestors=[];for(let n=target;n&&ancestors.length<12;n=n.parentElement){const v=k=>['assistant','user','tool','system'].includes(n.getAttribute(k))?n.getAttribute(k):null;ancestors.push({tag:n.tagName.toLowerCase(),role:v('data-message-author-role'),turn:v('data-turn'),component:n.hasAttribute('data-d-component'),testid:n.hasAttribute('data-testid'),label:n.hasAttribute('aria-label'),markdown:n.classList.contains('markdown'),prose:n.classList.contains('prose'),visible:visible(n)});}chrome.storage.local.set({cm046Calibration:{kind,value,found:!!el,known:!!(el&&visible(el)),inMain:!!el?.closest('main'),root:target.getRootNode()===document?'document':'other',ancestors}}).catch(()=>{});picker();};const leave=()=>picker?.();picker=()=>{document.removeEventListener('pointermove',move,true);document.removeEventListener('keydown',key,true);window.removeEventListener('pagehide',leave);picker=null;};window.addEventListener('pagehide',leave);document.addEventListener('pointermove',move,true);document.addEventListener('keydown',key,true);return safeReport('SELECCIÓN ACTIVADA');}
 async function run(action,url,t){if(location.href!==url||!route(url))return safeReport('DESTINO NO ADMITIDO');if(action==='pilotRead')return pilotState(t);if(action==='pilotStop'){if(pilotHold?.token===t.token)pilotHold.lease.stop();if(live?.pilotToken===t.token&&live.active)return live.stop();return safeReport('PILOTO DETENIDO');}if(action==='scan')return scan(t);if(action==='calibrate')return calibrate(t.kind,t.cfg);if(action==='cancelCalibration'){picker?.();return safeReport('CANCELADA');}if(action==='read'||action==='stop'){if(live?.id!==t.id)return safeReport('SIN OBSERVACIÓN VIVA');if(action==='stop')return live.stop();live.sample();return live.report();}if(!t||!states.includes(t.expected)||!/^SYNTH[A-F0-9]{16}$/.test(t.challenge))return safeReport('PRUEBA INVÁLIDA');if(action==='check'){const {node,...m}=detect(t,selectors(t.cfg));return safeReport(m.match?'MARCADOR DETECTADO':'MARCADOR NO ENCONTRADO',m);}if(action==='start')return begin(t,url,t.mode==='send');return safeReport('ACCIÓN NO ADMITIDA');}
 return {run};
})();
