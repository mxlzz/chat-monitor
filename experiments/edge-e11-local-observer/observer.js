// Observation-only adapter; reuses 0.4.4 marker matcher with a fresh-target filter.
function observe045(action,url,trial,profile,id){
function markerProbe(expectedUrl,trial,profile,fresh){
  const stats={component:0,legacy:0,profilesChecked:[]};
  const result=(status,extra={})=>({status,state:'UNKNOWN',match:false,author:'UNKNOWN',terminal:'UNKNOWN',maySend:false,diagnostic:stats,...extra});
  if(location.href!==expectedUrl||location.origin!=='https://chatgpt.com')return result('DESTINO CAMBIÓ');
  if(!/^SYNTH[A-F0-9]{16}$/.test(trial.challenge)||!['READY','WAITING'].includes(trial.expectedState))return result('PRUEBA NO VÁLIDA');
  const shown=e=>e.isConnected&&e.getClientRects().length>0&&getComputedStyle(e).visibility==='visible'&&!e.closest('[hidden],[inert],[aria-hidden="true"]');
  const permitted=p=>shown(p)&&!p.closest('blockquote,pre,code,li,table,nav,header,footer,aside,button,[contenteditable="true"],[data-message-author-role="user"],[data-turn="user"]');
  const roots=[...document.querySelectorAll('main')].filter(shown);
  const component=[...document.querySelectorAll('main p[data-d-component]')].filter(p=>roots.some(r=>r.contains(p))&&permitted(p));
  stats.component=component.length;
  const turns=[...document.querySelectorAll('article[data-turn="assistant"],section[data-turn="assistant"],[data-message-author-role="assistant"]')].filter(shown);
  const last=turns.at(-1);const legacy=last?[...last.querySelectorAll('p')].filter(permitted):[];
  stats.legacy=legacy.length;
  const targets=new Map();
  if(profile!=='legacy'&&component.length)targets.set(component.at(-1),'component');
  if(profile!=='component'&&legacy.length&&!targets.has(legacy.at(-1)))targets.set(legacy.at(-1),'legacy');
  if(!targets.size)return result('SIN PÁRRAFO CANDIDATO');
  const expected=['READY','WAITING','AUDIT_REQUIRED','BLOCKED','ERROR','COMPLETED'].map(s=>['[[CM:'+s+':'+trial.challenge+']]',s]);
  const hits=[];
  for(const [p,kind] of targets){
    if(!fresh.has(p))continue;
    stats.profilesChecked.push(kind);
    const nodes=[];let invalid=false;
    function visit(e,depth){if(depth>3||e.childNodes.length>32){invalid=true;return;}for(const n of e.childNodes){if(n.nodeType===3)nodes.push(n);else if(n.nodeType===1&&n.tagName==='SPAN'&&shown(n))visit(n,depth+1);else invalid=true;}}
    visit(p,0);if(invalid||!nodes.length)continue;
    const len=nodes.reduce((n,t)=>n+t.length,0);
    if(!expected.some(([v])=>v.length===len))continue;
    const value=nodes.map(n=>n.data).join('');const hit=expected.find(([v])=>v===value);
    if(hit)hits.push({state:hit[1],profile:kind});
  }
  if(hits.length>1)return result('MARCADORES AMBIGUOS');
  if(!hits.length)return result('MARCADOR NO ENCONTRADO');
  const hit=hits[0];if(hit.state!==trial.expectedState)return result('ESTADO DISTINTO AL SOLICITADO',{observedState:hit.state,profile:hit.profile});
  return result('MARCADOR DETECTADO',{state:hit.state,match:true,profile:hit.profile});
}
  const key='__cm045Observation';
  const fail=status=>({status,active:false,terminal:'UNKNOWN',author:'UNKNOWN',maySend:false});
  if(location.href!==url||location.origin!=='https://chatgpt.com'||!['start','read','stop'].includes(action))return fail('DESTINO CAMBIÓ');
  const previous=globalThis[key];
  if(action!=='start'){
    if(!previous||previous.id!==id||previous.url!==url)return fail('SIN OBSERVACIÓN VIVA');
    if(action==='stop')previous.stop('DETENIDA POR USUARIO');else previous.sample();
    return previous.report();
  }
  if(!/^OBS[A-F0-9]{16}$/.test(id)||!trial||!/^SYNTH[A-F0-9]{16}$/.test(trial.challenge)||!['READY','WAITING'].includes(trial.expectedState)||!['auto','component','legacy'].includes(profile))return fail('PRUEBA NO VÁLIDA');
  if(previous?.active)previous.stop('REEMPLAZADA POR NUEVA PRUEBA');
  const shown=e=>e.isConnected&&e.getClientRects().length>0&&getComputedStyle(e).visibility==='visible'&&!e.closest('[hidden],[inert],[aria-hidden="true"]');
  const all=(s,r=document)=>[...r.querySelectorAll(s)].filter(shown);
  const permitted=p=>shown(p)&&!p.closest('blockquote,pre,code,li,table,nav,header,footer,aside,button,[contenteditable="true"],[data-message-author-role="user"],[data-turn="user"]');
  const roleSel='article[data-turn="assistant"],section[data-turn="assistant"],[data-message-author-role="assistant"]';
  const editorSel='#prompt-textarea,textarea[data-testid="prompt-textarea"],#mobile-composer-prompt,textarea.wm-composer-textarea,[data-composer-markdown][contenteditable="true"][role="textbox"],[contenteditable="true"][role="textbox"]';
  const stopSel='button[data-testid="stop-button"],button[data-testid="composer-stop-button"],button[aria-label="Detener" i],button[aria-label="Stop generating" i],button[aria-label="Stop streaming" i],button[aria-label="Detener generación" i],button[aria-label="Detener respuesta" i],button[aria-label="Parar geração" i]';
  const sendSel='button#composer-submit-button,button[data-testid="send-button"],button[data-testid="composer-send-button"],button[data-testid="composer-submit-button"],button[data-composer-submit],button[type="submit"][aria-label="Enviar" i],button[type="submit"][aria-label="Send" i],button[aria-label="Send prompt" i],button[aria-label="Enviar mensaje" i]';
  const blockSel='[data-testid="pause-button"],[data-testid="tool-approval"],[data-testid="approve-tool-call"],[data-testid="tool-call-approval"],[data-testid="conversation-turn-error-message"],[data-testid="composer-follow-up"],[data-logged-out],button[data-testid="continue-generating-button"],button[aria-label="Continue generating" i],button[aria-label="Continuar generando" i]';
  const copySel='button[data-testid="copy-turn-action-button"]';
  const enabled=e=>!e.disabled&&!e.matches(':disabled')&&e.getAttribute('aria-disabled')!=='true';
  function composer(){const ed=all(editorSel);if(ed.length!==1)return null;const r=ed[0].closest('form,[data-testid="composer"],[data-testid="composer-container"],[data-testid="chat-input"],#composer');return r&&shown(r)&&!r.closest('article,[data-message-author-role]')&&!r.querySelector('article,[data-message-author-role]')?r:null;}
  function targets(){const roots=all('main');const a=[...document.querySelectorAll('main p[data-d-component]')].filter(p=>roots.some(r=>r.contains(p))&&permitted(p));const turn=all(roleSel).at(-1);const b=turn?[...turn.querySelectorAll('p')].filter(permitted):[];const m=new Map();if(profile!=='legacy'&&a.length)m.set(a.at(-1),'component');if(profile!=='component'&&b.length&&!m.has(b.at(-1)))m.set(b.at(-1),'legacy');return m;}
  // Store only structural references in memory; do not read previous response text.
  const baseline=new Set(targets().keys()), baselineCopies=new Set(all(copySel));
  let trace=[],dropped=0,seenGenerating=false,seenEnd=false,invalidated=false,gaps=0,reason='OBSERVANDO',last=performance.now(),since=null,stable=false,marker='UNKNOWN',lastMatch=false,storageError=false,lastSig='',timer=null,ended=false;
  const started=performance.now(),wall=Date.now();let queue=Promise.resolve();
  const session={id,url,active:true,report,stop,sample};globalThis[key]=session;
  function report(){return {status:reason,active:session.active,observedGeneration:seenGenerating,observedStopDisappearance:seenEnd,marker,stableMarkerWithoutStop:stable,invalidated,gaps,dropped,storageError,author:'UNKNOWN',terminal:'UNKNOWN',maySend:false,trace:trace.slice()};}
  function persist(){const snapshot=report();queue=queue.catch(()=>{}).then(()=>chrome.storage.local.set({['cm045-report-'+id]:snapshot})).catch(()=>{storageError=true;});}
  function add(event,detail={}){if(trace.length>=300){trace.shift();dropped++;}trace.push({ms:Math.max(0,Math.round(performance.now()-started)),event,...detail});persist();}
  function invalidate(event){invalidated=true;stable=false;since=null;add(event);}
  function sample(){if(ended)return;if(location.href!==url)return stop('DESTINO CAMBIÓ');if(!navigator.onLine)return stop('SIN CONEXIÓN');const now=performance.now();if(now-last>2500||Math.abs((Date.now()-wall)-(now-started))>2500){gaps++;invalidate('GAP');}last=now;
    try{
      const r=composer(), globalStops=all(stopSel), stops=r?all(stopSel,r):[], stopEnabled=stops.filter(enabled).length, blocks=all(blockSel).length;
      const c={scope:!!r,editor:all(editorSel).length,stop:stops.length,stopEnabled,globalStop:globalStops.length,send:r?all(sendSel,r).length:0,block:blocks,busy:r?all('[aria-busy="true"]',r).length:0,copyNew:all(copySel).filter(e=>!baselineCopies.has(e)).length,copySameTurn:0,visibility:document.visibilityState};
      const generating=!!r&&c.stop===1&&stopEnabled===1&&globalStops.length===1;
      if(generating){if(seenEnd&&!invalidated)invalidate('GENERACIÓN REABIERTA');seenGenerating=true;}
      if(seenGenerating&&r&&globalStops.length===0)seenEnd=true;
      if((blocks||globalStops.length>1||(seenGenerating&&!r))&&!invalidated)invalidate('BLOQUEO O ÁMBITO AMBIGUO');
      const fresh=new Set([...targets().keys()].filter(p=>!baseline.has(p)));
      // Inspect only a fresh final candidate following observed generation. No old candidate text.
      const m=seenGenerating&&fresh.size?markerProbe(url,trial,profile,fresh):null;
      const matched=m?.match===true;marker=matched?m.state:'UNKNOWN';
      if(matched){for(const [p,kind] of targets()){if(!fresh.has(p)||kind!==m.profile)continue;const owner=p.closest(roleSel);if(owner&&all(copySel,owner).some(e=>!baselineCopies.has(e)))c.copySameTurn++;}}
      if(lastMatch&&!matched&&!invalidated)invalidate('MARCADOR CAMBIÓ O DESAPARECIÓ');lastMatch=matched;
      const calm=seenEnd&&matched&&!!r&&globalStops.length===0&&!blocks&&!c.busy&&!invalidated;
      if(calm){since??=now;stable=now-since>=2000;}else{since=null;stable=false;}
      const info={...c,marker,freshCandidates:fresh.size,seenGenerating,seenEnd,stable,invalidated};const sig=JSON.stringify(info);
      if(sig!==lastSig){lastSig=sig;add('MUESTRA',info);}
    }catch{stop('ERROR DE OBSERVACIÓN');}
  }
  function onClick(e){if(!e.isTrusted||ended)return;const target=e.target?.closest?.('button,[role="button"]'),r=composer();if(target&&r?.contains(target)&&target.matches(stopSel))invalidate('DETENER MANUAL');else if(seenGenerating&&target&&r?.contains(target))invalidate('CONTROL MANUAL');}
  function onInput(e){if(e.isTrusted&&seenGenerating&&composer()?.contains(e.target))invalidate('EDICIÓN MANUAL');}
  const onVisibility=()=>sample(),onOffline=()=>stop('SIN CONEXIÓN'),onHide=()=>stop('DOCUMENTO ABANDONADO'),onFreeze=()=>stop('SUSPENSIÓN');
  function stop(why){if(ended)return;ended=true;session.active=false;reason=why;if(why!=='DETENIDA POR USUARIO')invalidated=true;stable=stable&&!invalidated;clearInterval(timer);document.removeEventListener('click',onClick,true);document.removeEventListener('input',onInput,true);document.removeEventListener('visibilitychange',onVisibility);document.removeEventListener('freeze',onFreeze);window.removeEventListener('pagehide',onHide);window.removeEventListener('offline',onOffline);add('FIN OBSERVADOR',{reason:why});}
  document.addEventListener('click',onClick,true);document.addEventListener('input',onInput,true);document.addEventListener('visibilitychange',onVisibility);document.addEventListener('freeze',onFreeze);window.addEventListener('pagehide',onHide);window.addEventListener('offline',onOffline);
  add('INICIO');timer=setInterval(sample,350);sample();return report();
}
