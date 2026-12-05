// Offline-only continuation policy. No automatic transport or real terminal verifier.
function createContinuationPolicy({clock=()=>Date.now(),verifyTerminal=null,verifyPreflight=null}={}){
  // No browser, transport, timer, network, or authority to send. Only reservations in memory.
  // The two verification adapters are intentionally absent in the ChatGPT candidate.
  const rows=new Map(),issued=new Set();
  let globalPause=false,lastNow=-Infinity;
  const time=()=>{const t=clock();if(!Number.isFinite(t)||t<lastNow){for(const r of rows.values())invalidate(r);throw Error("CLOCK_UNCERTAIN");}lastNow=t;return t;};
  const cleanId=x=>typeof x==="string"&&x.length>0;
  const same=(r,e)=>!!r&&cleanId(r.job)&&r.chat===e?.chat&&r.document===e?.document&&r.job===e?.job;
  const invalidate=r=>{r.due=null;r.ready=false;r.terminal=null;r.armed=false;r.invalidated=true;};
  const lookup=a=>rows.get(a);
  function register({alias,chat,document}){
    if(![alias,chat,document].every(cleanId)||rows.has(alias)||[...rows.values()].some(r=>r.chat===chat))return false;
    rows.set(alias,{alias,chat,document,job:null,seen:new Set(),connected:true,armed:false,invalidated:false,remaining:0,cfg:null,ready:false,terminal:null,due:null,pending:null,seq:-1,observedAt:-Infinity,startedAt:null,armedAt:null});return true;
  }
  function begin(e){
    const r=lookup(e?.alias),t=time();
    if(!r||!r.connected||r.chat!==e.chat||r.document!==e.document||!cleanId(e.job)||r.seen.has(e.job)||r.pending)return false;
    r.seen.add(e.job);r.job=e.job;r.invalidated=false;r.startedAt=t;r.ready=false;r.terminal=null;r.due=null;r.seq=-1;r.observedAt=-Infinity;return true;
  }
  function schedule(r,t){
    if(globalPause||r.invalidated||!r.connected||!r.armed||r.remaining<=0||r.pending||!r.ready||!r.terminal||!r.job||issued.has(key(r))){r.due=null;return;}
    if(r.due===null)r.due=Math.max(t,r.terminal.at,r.armedAt)+r.cfg.delayMs;
  }
  const key=r=>JSON.stringify([r.chat,r.document,r.job]);
  function arm(alias,cfg,explicit){
    const r=lookup(alias),t=time();
    if(!r||!r.connected||globalPause||r.pending||explicit!==true||typeof cfg?.message!=="string"||!cfg.message.trim()||!Number.isFinite(cfg.delayMs)||cfg.delayMs<0||!Number.isSafeInteger(cfg.limit)||cfg.limit<=0||!Number.isFinite(cfg.preflightMaxAgeMs)||cfg.preflightMaxAgeMs<0)return false;
    r.cfg={message:cfg.message,delayMs:cfg.delayMs,limit:cfg.limit,preflightMaxAgeMs:cfg.preflightMaxAgeMs};r.armed=true;r.armedAt=t;r.remaining=cfg.limit;r.due=null;schedule(r,t);return true;
  }
  function readySnapshot(p){
    const c=p?.captured;
    return p?.status==="RESULTADO GUARDADO"&&p.active===false&&p.state==="READY"&&p.match===true&&p.ambiguous===false&&p.interrupted===false&&p.gaps===0&&p.storageError===false&&p.observedGeneration===true&&p.observedStopDisappearance===true&&p.earlyMarker===false&&p.archived!==true&&c?.state==="READY"&&c.match===true&&c.ambiguous===false&&c.correlationCandidate===true&&c.continuityUncertain===false&&c.scope===true&&c.stop===0&&c.block===0&&c.busy===0;
  }
  function observe(e){
    const r=lookup(e?.alias),t=time();
    if(!r||!r.connected||!same(r,e)||!Number.isSafeInteger(e.seq)||e.seq<=r.seq||!Number.isFinite(e.at)||e.at<r.observedAt||e.at<r.startedAt||e.at>t)return false;
    r.seq=e.seq;r.observedAt=e.at;
    if(r.invalidated)return true;
    const p=e.report;
    // Archive is display-only. Logical/transport fields cannot assert terminal authority.
    if(e.kind!=="live"||p?.archived===true||p?.interrupted!==false||p?.gaps!==0||p?.storageError!==false||p?.ambiguous!==false){invalidate(r);return true;}
    if(["WAITING","BLOCKED","ERROR","COMPLETED","AUDIT_REQUIRED"].includes(p.state)){invalidate(r);return true;}
    if(p.active===true){if(r.ready||r.terminal)invalidate(r);else r.due=null;return true;}
    if(!readySnapshot(p)){invalidate(r);return true;}
    r.ready=true;schedule(r,t);return true;
  }
  function terminal(e){
    const r=lookup(e?.alias),t=time();
    if(!r||r.invalidated||!r.connected||!same(r,e)||typeof verifyTerminal!=="function"||e.outcome!=="success"||!Number.isFinite(e.at)||e.at<r.startedAt||e.at>t||r.terminal)return false;
    let verified=false;try{verified=verifyTerminal(e)===true;}catch{}
    if(!verified)return false;
    r.terminal={at:e.at};schedule(r,t);return true;
  }
  function reserve(alias,proof){
    const r=lookup(alias),t=time();
    if(!r||globalPause||r.invalidated||!r.connected||!r.armed||r.remaining<=0||!r.ready||!r.terminal||r.due===null||t<r.due||r.pending||issued.has(key(r))||typeof verifyPreflight!=="function")return null;
    const valid=same(r,proof)&&proof.alias===alias&&proof.idle===true&&proof.draftEmpty===true&&proof.blocked===false&&Number.isFinite(proof.at)&&proof.at>=r.due&&proof.at<=t&&t-proof.at<=r.cfg.preflightMaxAgeMs;
    let verified=false;if(valid)try{verified=verifyPreflight(proof)===true;}catch{}
    if(!verified){invalidate(r);return null;}
    const k=key(r);issued.add(k);r.pending=k;r.due=null;r.remaining--;
    // This is an inert reservation for a trusted transport not implemented here.
    return {kind:"RESERVATION_ONLY",key:k,alias:r.alias,chat:r.chat,document:r.document,job:r.job,message:r.cfg.message};
  }
  function settle(alias,k,outcome){
    const r=lookup(alias);if(!r||!r.pending||r.pending!==k)return false;
    if(outcome==="verified"){r.pending=null;r.ready=false;r.terminal=null;r.due=null;return true;}
    if(outcome==="uncertain"){invalidate(r);return true;}return false;
  }
  function reconcile(alias,k,explicit){
    const r=lookup(alias);if(!r||r.pending!==k||explicit!==true)return false;r.pending=null;invalidate(r);return true;
  }
  function human(alias){const r=lookup(alias);if(!r)return false;invalidate(r);return true;}
  function pause(alias){return human(alias);}
  function pauseAll(){globalPause=true;for(const r of rows.values())invalidate(r);}
  function resumeAll(){globalPause=false;}
  function disconnect(alias){const r=lookup(alias);if(!r)return false;r.connected=false;invalidate(r);return true;}
  function rebind(e,explicit){
    const r=lookup(e?.alias);if(!r||r.chat!==e.chat||!cleanId(e.document)||explicit!==true)return false;
    invalidate(r);r.document=e.document;r.connected=true;r.job=null;r.seq=-1;r.observedAt=-Infinity;return true;
  }
  function restart(){for(const r of rows.values()){r.connected=false;invalidate(r);}}
  function view(alias){const r=lookup(alias);if(!r)return null;return {alias:r.alias,job:r.job,armed:r.armed,invalidated:r.invalidated,ready:r.ready,terminal:r.terminal?"VERIFIED":"UNKNOWN",due:r.due,pending:r.pending,remaining:r.remaining,connected:r.connected};}
  return {register,begin,arm,observe,terminal,reserve,settle,reconcile,human,pause,pauseAll,resumeAll,disconnect,rebind,restart,view};
}
module.exports={createContinuationPolicy};
