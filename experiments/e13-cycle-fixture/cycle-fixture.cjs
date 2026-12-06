// Only for an owned fixture. No manifest, browser APIs, real host, or host terminal authority.
// Policy is reused without alteration. The fixture supplies its independent success oracle.
function createFixtureCycle({clock,timers,store,io,createPolicy}){
 const rows=new Map(),reconciling=new Set(),terminalProofs=new WeakSet(),preflightProofs=new WeakSet();
 const policy=createPolicy({clock,verifyTerminal:e=>terminalProofs.has(e),verifyPreflight:e=>preflightProofs.has(e)});
 let stopped=false,globalPause=false,last=clock();
 const fixture=b=>!!b&&typeof b.chat==="string"&&typeof b.document==="string"&&typeof b.alias==="string"&&typeof b.job==="string"&&/^https:\/\/fixture\.invalid\/(?:g\/[A-Za-z0-9_-]+\/)?c\/[A-Za-z0-9_-]+$/.test(b.url);
 const same=(a,b)=>fixture(a)&&fixture(b)&&["alias","chat","document","job","url"].every(k=>a[k]===b[k]);
 const key=chat=>"cycle-fixture-"+chat;
 const good=p=>p?.status==="RESULTADO GUARDADO"&&p.active===false&&p.archived!==true&&p.interrupted===false&&p.gaps===0&&p.storageError===false&&p.delivery==="MARKER_RECEIVED"&&p.captured?.closeSignal?.candidate===true;
 const clean=(r,x)=>same(r.binding,x?.binding)&&x.connected===true&&x.continuous===true&&x.idle===true&&x.blocked===false&&x.draftEmpty===true&&x.revision===r.revision&&x.outcome==="success";
 function stopWatch(r){const stop=r.unwatch;r.unwatch=null;if(stop)stop();}
 function invalidate(r,reason){
  if(!r||r.invalid)return;
  r.invalid=true;r.reason=reason;r.epoch++;policy.human(r.alias);stopWatch(r);
  if(r.timer!==null)timers.clear(r.timer);r.timer=null;
 }
 function pause(alias){invalidate(rows.get(alias),"PAUSED");}
 function pauseAll(){globalPause=true;policy.pauseAll();for(const r of rows.values())invalidate(r,"GLOBAL_PAUSE");}
 function shutdown(){stopped=true;policy.restart();for(const r of rows.values())invalidate(r,"RESTART");}
 function tickLater(r){
  if(stopped||globalPause||r.invalid||r.timer!==null)return;
  r.timer=timers.set(()=>{r.timer=null;return pump(r.alias);},100);
 }
 async function arm(binding,cfg,explicit){
  const available=()=>!stopped&&!globalPause&&explicit===true&&fixture(binding)&&!reconciling.has(binding.chat)&&!rows.has(binding.alias)&&![...rows.values()].some(r=>r.binding.chat===binding.chat);
  if(!available())return false;
  // Even a settled previous session may not replay the same source job. An uncertain
  // durable reservation never re-arms automatically or on a mere opt-in.
  const old=await store.get(key(binding.chat));
  if(old&&(!["SETTLED","RECONCILED"].includes(old.state)||old.source===binding.job||old.next===binding.job))return false;
  const start=await io.read(binding);
  if(!available()||!same(binding,start?.binding)||!start.connected||!start.continuous||start.report?.archived===true||start.report?.active!==true||start.report?.interrupted!==false||start.report?.gaps!==0||start.report?.storageError!==false)return false;
  if(!policy.register(binding)||!policy.begin(binding)||!policy.arm(binding.alias,cfg,true))return false;
  const r={alias:binding.alias,binding:{...binding},revision:null,epoch:0,seq:0,timer:null,running:false,invalid:false,reason:"WATCHING",pending:null,closed:false,unwatch:null};
  rows.set(r.alias,r);tickLater(r);return true;
 }
 // Explicit human reconciliation never sends, never restores a previous timer, and
 // never removes the source/next job identities from the durable record.
 async function reconcile(chat,reservationKey,humanVerified){
  if(humanVerified!==true||typeof chat!=="string"||typeof reservationKey!=="string"||reconciling.has(chat))return false;
  if([...rows.values()].some(r=>r.binding.chat===chat&&(!r.invalid||r.running)))return false;
  reconciling.add(chat);
  try{const old=await store.get(key(chat));if(!old||old.key!==reservationKey||!["RESERVED","AWAITING_RECEIPT"].includes(old.state))return false;
   await store.set(key(chat),{...old,state:"RECONCILED"});return true;
  }catch{return false;}finally{reconciling.delete(chat);}
 }
 async function pump(alias){
  const r=rows.get(alias);if(!r||r.running||r.invalid||stopped||globalPause)return;
  r.running=true;const epoch=r.epoch;
  const valid=()=>!r.invalid&&!stopped&&!globalPause&&r.epoch===epoch;
  try{
   const now=clock();if(!Number.isFinite(now)||now<last){shutdown();return;}last=now;
   const x=await io.read(r.binding);if(!valid())return;
   if(!same(r.binding,x?.binding)||!x.connected||!x.continuous){invalidate(r,"CONTEXT_LOST");return;}
   const p=x.report;
   // A pending send remains durable until a fresh, correlated reply is received.
   if(r.pending){
    if(p?.active===true&&p.interrupted===false&&p.gaps===0&&!p.storageError&&!p.ambiguous)return;
    if(!good(p)||x.outcome!=="success"){policy.settle(alias,r.pending.key,"uncertain");invalidate(r,"UNCERTAIN_DELIVERY");return;}
    const saved={...r.pending,state:"SETTLED",next:r.binding.job};
    await store.set(key(r.binding.chat),saved);if(!valid())return;
    if(!policy.settle(alias,r.pending.key,"verified")||!policy.begin(r.binding)){invalidate(r,"SETTLE_FAILED");return;}
    r.pending=null;r.revision=null;r.closed=false;r.seq=0;
   }
   if(!p||p.archived===true||p.interrupted!==false||p.gaps!==0||p.storageError!==false||p.ambiguous!==false){invalidate(r,"UNSAFE_REPORT");return;}
   if(p.active===true){
    if(r.closed){invalidate(r,"REOPENED");return;}
    policy.observe({...r.binding,kind:"live",at:clock(),seq:++r.seq,report:p});
    if(policy.view(alias).invalidated)invalidate(r,"NON_READY");
    return;
   }
   if(!good(p)||p.state!=="READY"||x.outcome!=="success"||!x.idle||x.blocked||!x.draftEmpty){invalidate(r,"NO_CONFIRMED_READY");return;}
   if(!r.closed){
    r.revision=x.revision;r.closed=true;
    policy.observe({...r.binding,kind:"live",at:clock(),seq:++r.seq,report:p});
    // The oracle is supplied by the fixture itself; closeSignal alone NEVER mints proof.
    const proof={...r.binding,outcome:"success",at:clock()};terminalProofs.add(proof);
    if(!policy.terminal(proof)){invalidate(r,"TERMINAL_REJECTED");return;}
    r.unwatch=io.watch(r.binding,()=>invalidate(r,"INTERVENTION_DURING_DELAY"));
    if(!valid()||!clean(r,io.snapshot(r.binding))){invalidate(r,"WATCH_START_CHANGED");return;}
   }else if(!clean(r,x)){invalidate(r,"CHANGED_DURING_DELAY");return;}
   const v=policy.view(alias);
   if(v.remaining===0){invalidate(r,"LIMIT");return;}
   if(v.due===null||clock()<v.due)return;
   const fresh=io.snapshot(r.binding);if(!clean(r,fresh)){invalidate(r,"PREFLIGHT");return;}
   const proof={...r.binding,idle:true,draftEmpty:true,blocked:false,at:clock()};preflightProofs.add(proof);
   const reservation=policy.reserve(alias,proof);if(!reservation){invalidate(r,"RESERVE_FAILED");return;}
   const record={key:reservation.key,chat:r.binding.chat,source:r.binding.job,state:"RESERVED"};
   // Persist intent before any side effect. The same source cannot be replayed.
   await store.set(key(r.binding.chat),record);r.pending=record;
   if(!valid()){return;}
   if(!clean(r,io.snapshot(r.binding))){invalidate(r,"PRE_SEND_CHANGED");return;}
   // The transport must call guard synchronously immediately before its actual click.
   // Its own draft is expected at that point; it still validates exact text itself.
   let called=false,granted=false;
   const guard=()=>{
    if(called)return false;called=true;
    const y=io.snapshot(r.binding,true);
    granted=valid()&&same(r.binding,y?.binding)&&y.connected&&y.continuous&&y.idle&&!y.blocked&&y.revision===r.revision&&y.outcome==="success";
    if(granted)stopWatch(r); // Same synchronous task as the fixture click.
    return granted;
   };
   const next=await io.send(reservation,guard);
   if(!valid())return;
   if(!called||!granted||!next||!fixture(next.binding)||next.binding.chat!==r.binding.chat||next.binding.document!==r.binding.document||next.binding.alias!==alias||next.binding.url!==r.binding.url||next.binding.job===r.binding.job||next.report?.active!==true||next.report?.observedGeneration!==true){policy.settle(alias,reservation.key,"uncertain");invalidate(r,"UNCERTAIN_SEND");return;}
   r.binding={...next.binding};r.reason="AWAITING_RECEIPT";r.closed=false;r.revision=null;
   await store.set(key(record.chat),{...record,state:"AWAITING_RECEIPT",next:r.binding.job});
  }catch{invalidate(r,"ERROR");}
  finally{r.running=false;tickLater(r);}
 }
 function view(alias){const r=rows.get(alias);if(!r)return null;return {...policy.view(alias),reason:r.reason,invalid:r.invalid,binding:{...r.binding},pending:r.pending?.key||null};}
 return {arm,pump,pause,pauseAll,shutdown,reconcile,human:alias=>invalidate(rows.get(alias),"HUMAN"),view};
}
module.exports={createFixtureCycle};
