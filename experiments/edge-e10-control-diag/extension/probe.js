// Passive diagnostic. No response content, no inputs, no click dispatch, no network.
function observe(action,expectedUrl){
  const key="__chatMonitorE10ControlDiag";
  const allowed=/^https:\/\/chatgpt\.com\/(?:g\/[^/?#]+\/)?c\/[A-Za-z0-9_-]+\/?(?:[?#].*)?$/;
  const localFixture=expectedUrl==="http://127.0.0.1:18761/A";
  if((!allowed.test(expectedUrl)&&!localFixture)||location.href!==expectedUrl)return {error:"DESTINO CAMBIÓ O NO ADMITIDO"};
  const previous=globalThis[key];
  if(action==="read"||action==="stop"){
    if(!previous||previous.url!==expectedUrl)return {error:"SIN OBSERVACIÓN EN ESTE DOCUMENTO"};
    if(action==="stop")previous.stop("DETENIDA POR USUARIO");
    else previous.sample();
    return previous.report();
  }
  if(action!=="start"||document.visibilityState!=="visible"||!navigator.onLine||document.prerendering)return {error:"NO INICIADA"};
  if(previous?.active)return {error:"OBSERVACIÓN YA ACTIVA"};
  const selectors={
    stop:'button[data-testid="stop-button"],button[aria-label="Stop generating" i],button[aria-label="Stop streaming" i],button[aria-label="Detener generación" i],button[aria-label="Detener respuesta" i],button[aria-label="Parar geração" i],button[type="button"][aria-label="Detener" i]',
    send:'button#composer-submit-button,button[data-testid="send-button"],button[data-testid="composer-submit-button"],button[data-testid="composer-send-button"],button[data-composer-submit],button[aria-label="Send prompt" i],button[aria-label="Send message" i],button[type="submit"][aria-label="Send" i],button[type="submit"][aria-label="Enviar" i],button[aria-label="Enviar mensaje" i],button[aria-label="Enviar mensagem" i]',
    editor:'#prompt-textarea,textarea[data-testid="prompt-textarea"],#mobile-composer-prompt,textarea.wm-composer-textarea,[data-composer-markdown][contenteditable="true"][role="textbox"]',
    pause:'[data-testid="pause-button"],button[aria-label="Pause generating" i],button[aria-label="Pausar generación" i]',
    approval:'[data-testid="tool-approval"],[data-testid="approve-tool-call"],[data-testid="tool-call-approval"]',
    error:'[data-testid="conversation-turn-error-message"]',
    followup:'[data-testid="composer-follow-up"]',
    busy:'[aria-busy="true"]',
    loggedout:'[data-logged-out]',
    resume:'button[data-testid="continue-generating-button"],button[aria-label="Continue generating" i],button[aria-label="Continuar generando" i]'
  };
  const visible=el=>el.isConnected&&el.getClientRects().length>0&&getComputedStyle(el).visibility==="visible"&&!el.closest('[inert],[hidden],[aria-hidden="true"]');
  const matches=s=>[...document.querySelectorAll(s)].filter(visible);
  const enabled=el=>!el.disabled&&!el.matches(":disabled")&&el.getAttribute("aria-disabled")!=="true";

  // Enumerate ONLY the nearest visible editor's own composer form or a named composer container.
  // Never fall back to document/body/main or to message nodes. Export only known UI labels or safe technical tokens.
  const allowedLabels=new Set(["enviar","send","send prompt","send message","enviar mensaje","enviar mensagem",
    "detener","detener generación","detener respuesta","detener la generación","detener la respuesta",
    "stop","stop generating","stop streaming","stop response","parar","parar geração","interrumpir",
    "pausar","pause","pause generating","pausar generación","continuar generando","continue generating",
    "voice mode","modo de voz","dictar","dictate","adjuntar","attach","add files","agregar archivos","tools","herramientas",
    "cancelar","cancel","stop generating response","detener generación de respuesta"]);
  // Permit conventional control names only, not arbitrary user/content strings or opaque identifiers.
  const controlWords=new Set("composer prompt send submit stop pause resume voice dictate dictation speech attach upload tool tools button control generate generating generation cancel audio mic microphone input mode add file files chat message response streaming toggle action primary secondary open close plus menu".split(" "));
  const safeToken=v=>v==null?null:/^[a-z-]{2,90}$/i.test(v)&&v.toLowerCase().split("-").every(w=>controlWords.has(w))?v.toLowerCase():"[otro]";
  const safeLabel=v=>v==null?null:allowedLabels.has(v.trim().toLowerCase())?v.trim().toLowerCase():"[otro]";
  const safeType=v=>["button","submit","reset"].includes(v)?v:null;
  function composerScope(){
    const editors=matches(selectors.editor);
    if(editors.length!==1)return null;
    const editor=editors[0];
    const root=editor.closest('form,[data-testid="composer"],[data-testid="composer-container"],[data-testid="chat-input"],#composer');
    if(!root||!visible(root)||["BODY","HTML","MAIN"].includes(root.tagName)||
       root.closest('[data-message-author-role],article,[data-testid^="conversation-turn"]'))return null;
    // Reject forms containing message containers; no text or content extraction.
    if(root.querySelector('[data-message-author-role],article,[data-testid^="conversation-turn"]'))return null;
    return root;
  }
  function describe(el){
    return {tag:el.tagName==="BUTTON"?"button":"role-button",
      id:safeToken(el.getAttribute("id")),testid:safeToken(el.getAttribute("data-testid")),
      label:safeLabel(el.getAttribute("aria-label")),type:safeType(el.getAttribute("type")),
      enabled:enabled(el),visible:visible(el)};
  }
  function inventory(){
    const root=composerScope();
    if(!root)return {scope:"NO_ACOTADO",buttons:[]};
    const controls=[...root.querySelectorAll('button,[role="button"]')];
    // Limit the work and output. Excess signals an unsuitable scope, never broaden.
    if(controls.length>40)return {scope:"EXCESO_DE_CONTROLES",buttons:[]};
    const buttons=controls.filter(visible).map(describe);
    return {scope:"COMPOSITOR",buttons};
  }

  const started=Date.now(), mono=performance.now(), limit=180000, trace=[];
  let timer=null, last=mono,lastSignature="", gaps=0, reason="", ended=false, invalidated=false, seenGenerating=false, previousStop=false, transitionObserved=false;
  const session={url:expectedUrl,active:true,stop,sample,report};
  globalThis[key]=session;
  function add(kind,detail){
    if(trace.length>=160){stop("LÍMITE DE REGISTRO");return;}
    trace.push({ms:Math.max(0,Math.round(performance.now()-mono)),kind,...detail});
  }
  function readControls(){
    const c={};
    for(const [name,selector] of Object.entries(selectors)){
      const root=name==="stop"?composerScope():null;
      const els=name==="stop"?(root?[...root.querySelectorAll(selector)].filter(visible):[]):matches(selector);
      c[name]=Math.min(els.length,9);
      if(name==="stop")c.stopEnabled=Math.min(els.filter(enabled).length,9);
      if(name==="send")c.sendEnabled=Math.min(els.filter(enabled).length,9);
    }
    c.visibility=document.visibilityState==="hidden"?"OCULTA":"VISIBLE";
    // This is a description of control evidence, never an assertion of completion.
    c.observation=c.loggedout||c.error||c.pause||c.approval||c.followup||c.resume?"BLOQUEO_VISIBLE":
      c.stop===1&&c.stopEnabled===1&&c.editor===1?"GENERACIÓN_APARENTE":
      c.stop>0||c.editor!==1||c.send>1||c.busy?"INDETERMINADO":
      "SIN_DETENER";
    return c;
  }
  function sample(){
    if(ended)return;
    const now=performance.now(),wall=Date.now();
    if(location.href!==expectedUrl)return stop("IDENTIDAD CAMBIÓ");
    if(!navigator.onLine)return stop("SIN CONEXIÓN");
    if(wall-started>=limit||now-mono>=limit)return stop("PLAZO TERMINADO");
    if(now-last>2500||Math.abs((wall-started)-(now-mono))>2500){
      gaps++;add("GAP",{msGap:Math.round(now-last)});
      if(ended)return;
      invalidated=true;
    }
    last=now;
    try{
      const c={...readControls(),...inventory()};
      if(c.scope!=="COMPOSITOR"||c.stop>1||c.observation==="BLOQUEO_VISIBLE"||c.editor!==1)invalidated=true;
      if(c.observation==="GENERACIÓN_APARENTE"){if(transitionObserved)invalidated=true;seenGenerating=true;}
      if(previousStop&&c.stop===0&&seenGenerating&&c.scope==="COMPOSITOR")transitionObserved=true;
      previousStop=c.stop>0;
      c.turnInvalidated=invalidated;c.transitionObserved=transitionObserved;
      const sig=JSON.stringify(c);
      if(sig!==lastSignature){lastSignature=sig;add("CONTROLES",c);}
    }catch{stop("ERROR DE OBSERVACIÓN");}
  }
  function onClick(e){
    if(ended||!e.isTrusted||location.href!==expectedUrl)return;
    // Record only explicit interaction with recognized controls or scoped composer buttons.
    // No keyboard, message, DOM target or event payload is retained.
    const target=e.target;
    const root=composerScope(),control=target?.closest?.('button,[role="button"]');
    if(!ended&&root&&control&&root.contains(control)&&visible(control)){
      if(control.matches(selectors.stop)){invalidated=true;add("DETENER_MANUAL",{});}
      else if(control.matches(selectors.resume)){invalidated=true;add("REANUDAR_MANUAL",{});}
      else if(seenGenerating||transitionObserved)invalidated=true;
      if(!ended)add("CONTROL_MANUAL",{control:describe(control)});
    }
  }
  function onVisibility(){sample();}
  function onPageHide(){stop("DOCUMENTO ABANDONADO");}
  function onFreeze(){stop("SUSPENSIÓN");}
  function onOffline(){stop("SIN CONEXIÓN");}
  function stop(why){
    if(ended)return;
    ended=true;session.active=false;reason=why;clearInterval(timer);
    if(why!=="DETENIDA POR USUARIO")invalidated=true;
    document.removeEventListener("click",onClick,true);
    document.removeEventListener("visibilitychange",onVisibility);
    document.removeEventListener("freeze",onFreeze);
    window.removeEventListener("pagehide",onPageHide);
    window.removeEventListener("offline",onOffline);
  }
  function report(){
    return {active:session.active,reason:reason||"OBSERVANDO",gaps,
      conclusion:"FIN NO CERTIFICADO / UNKNOWN",invalidated,transitionObserved,trace:trace.slice()};
  }
  document.addEventListener("click",onClick,true);
  document.addEventListener("visibilitychange",onVisibility);
  document.addEventListener("freeze",onFreeze);
  window.addEventListener("pagehide",onPageHide);
  window.addEventListener("offline",onOffline);
  timer=setInterval(sample,200);
  sample();
  return report();
}
