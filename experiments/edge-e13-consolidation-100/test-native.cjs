// Native DOM / actual worker and engine JS; Chrome extension APIs, URL, time and tab identity simulated.
// No manifest, real ChatGPT, network access or autonomous sending.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawnSync}=require('node:child_process'),{pathToFileURL}=require('node:url');
async function nativeFixture(src){
 let n=0;const ok=(v,m)=>{if(!v)throw Error(m);n++;};
 const local={},session={},clone=x=>x===undefined?undefined:structuredClone(x);
 const storageListeners=new Set();let onWrite=null,beforeWrite=null;
 const area=store=>({get:async k=>k===null?clone(store):Array.isArray(k)?Object.fromEntries(k.filter(x=>Object.hasOwn(store,x)).map(x=>[x,clone(store[x])])):({[k]:clone(store[k])}),set:async v=>{const changes={};for(const [k,x] of Object.entries(v))changes[k]={oldValue:clone(store[k]),newValue:clone(x)};if(store===local&&beforeWrite)await beforeWrite(v);Object.assign(store,clone(v));if(store===local){for(const fn of [...storageListeners])Promise.resolve().then(()=>fn(changes,"local"));if(onWrite)await onWrite(v);}},remove:async k=>{delete store[k];}});
 const pending=new Set();
 function message(t,m,sender={}){const s={url:t.url,tab:{id:t.id},documentId:t.doc,frameId:0,...sender};const p=new Promise(resolve=>{if(!listener(m,s,resolve))resolve(null);});pending.add(p);p.finally(()=>pending.delete(p));return p;}
 async function drain(){for(let i=0;i<8;i++){await Promise.resolve();if(pending.size)await Promise.all([...pending]);}}
 const db=area(local),tabs=new Map(),trace=[];
 let nextDoc=0;
 function makeTab(id,url){
   const iframe=document.createElement("iframe");iframe.style.cssText="width:450px;height:300px";document.body.append(iframe);
   const w=iframe.contentWindow,d=w.document;
   d.open();d.write('<!doctype html><html><body><main></main><form><textarea id="prompt-textarea"></textarea><button type="submit" aria-label="Send">Send</button></form></body></html>');d.close();
   w.loc={href:url};w.clock=0;w.sent=[];w.pilotTimers=new Map();w.fixtureDelays=new Set([10000,4000,7000,60000,300000,600000,5000]);let counter=0;
   w.fixtureSetTimeout=(fn,ms)=>{if(!w.fixtureDelays?.has(ms))return w.setTimeout(fn,ms);const id=1000000+(++counter);w.pilotTimers.set(id,{fn,due:w.clock+ms});return id;};
   w.fixtureClearTimeout=id=>{if(id>=1000000)w.pilotTimers.delete(id);else w.clearTimeout(id);};
   w.chrome={storage:{local:db,onChanged:{addListener:f=>storageListeners.add(f),removeListener:f=>storageListeners.delete(f)}},runtime:{sendMessage:m=>message(tabs.get(id),m)}};
   // Capture the actual engine's DOM click listener solely to simulate trusted input.
   // No trusted event is forged on any real site; this is a fixture callback test.
   const nativeAdd=d.addEventListener.bind(d),nativeRemove=d.removeEventListener.bind(d);
   d.addEventListener=(type,fn,...rest)=>{if(type==="click")w.fixtureClick=fn;return nativeAdd(type,fn,...rest);};
   d.removeEventListener=(type,fn,...rest)=>{if(type==="click"&&w.fixtureClick===fn)w.fixtureClick=null;return nativeRemove(type,fn,...rest);};
   d.querySelector("form").addEventListener("submit",ev=>{
     ev.preventDefault();const ed=d.querySelector("textarea")||d.querySelector('[contenteditable="true"]');if(ed instanceof w.HTMLTextAreaElement){w.sent.push(ed.value);Object.getOwnPropertyDescriptor(w.HTMLTextAreaElement.prototype,'value').set.call(ed,'');}else{w.sent.push(ed.innerText);ed.innerText='';}
     const stop=d.createElement("button");stop.type="button";stop.setAttribute("aria-label","Stop");stop.id="stop";stop.textContent="Stop";d.querySelector("form").append(stop);
   });
   const tab={id,url,active:true,doc:"DOC"+(++nextDoc),iframe,w};tabs.set(id,tab);return tab;
 }
 const a=makeTab(1,"https://fixture.invalid/c/A"),b=makeTab(2,"https://fixture.invalid/g/P/c/B"),c=makeTab(3,"https://fixture.invalid/c/C");
 let listener;
 const g={};new Function("globalThis","crypto",src.profiles)(g,crypto);const CMF4=g.CMF4;
 const chrome={storage:{local:db,session:area(session)},tabs:{get:async id=>{const t=tabs.get(id);if(!t)throw Error("closed");return {id:t.id,url:t.url,active:t.active};}},runtime:{getURL:p=>"chrome-extension://fixture/"+p,onMessage:{addListener:f=>listener=f}},scripting:{executeScript:async spec=>{
   const t=tabs.get(spec.target.tabId);if(!t||spec.target.documentIds&&!spec.target.documentIds.includes(t.doc))throw Error("stale doc");const w=t.w;
   if(spec.files){new w.Function("location","performance","navigator","setInterval","clearInterval","setTimeout","clearTimeout",src.profiles+"\n"+src.engine)(w.loc,{now:()=>w.clock},{onLine:true},()=>1,()=>{},w.fixtureSetTimeout,w.fixtureClearTimeout);return [{documentId:t.doc,frameId:0}];}
   if(spec.args.length===1){if(t.failProbe)throw Error('synthetic temporary probe failure');return [{documentId:t.doc,frameId:0,result:CMF4.sameChat(w.loc.href,spec.args[0])}];}
   const wire=JSON.parse(JSON.stringify(spec.args,(_k,v)=>v===null?undefined:v));const [action,url,job]=wire;if(action==="start")trace.push({tab:t.id,job:job.id});
   const result=await w.CMF6Engine.run(action,url,job);
   await Promise.resolve();await Promise.resolve();
   return [{documentId:t.doc,frameId:0,result:clone(result)}];
 }}};
 const boot=()=>new Function("chrome","CMF4","importScripts",src.worker+"\nreturn dispatch;")(chrome,CMF4,()=>{});
 let dispatch=boot();
 const reg=(alias,t)=>dispatch({type:"registerTarget",alias,tabId:t.id,url:t.url,explicit:true});
 const send=(alias,text,extra={})=>dispatch({type:"sendTarget",alias,chat:alias,text,explicit:true,...extra});
 const status=alias=>dispatch({type:"statusTarget",alias,chat:alias});
 const tick=async(t,alias,ms)=>{t.w.clock+=ms;return (await status(alias)).report;};
 const end=t=>t.w.document.querySelector("#stop")?.remove();
 function marker(t,state,nonce){
   const p=t.w.document.createElement("p"),span=t.w.document.createElement("span");p.setAttribute("data-d-component","paragraph");span.textContent="[[CM:"+state+":"+nonce+"]]";p.append(span);t.w.document.querySelector("main").append(p);
 }
 ok(CMF4.route("https://chatgpt.com/c/X")===null,"real host rejected");
 for(const [alias,t] of [["A",a],["B",b],["C",c]])ok((await reg(alias,t)).status==="REGISTRADA","register "+alias);
 ok((await reg("D",a)).status==="DESTINO DUPLICADO","duplicate");
 a.active=false;b.active=false;
 ok((await send("A","no",{explicit:false})).status.includes("NO AUTORIZADA")&&a.w.sent.length===0,"no implicit send");
 const ar=await send("A","  Continuá A\nexacto  ");
 ok(ar.report.active&&ar.report.observedGeneration===true,"generation A");
 ok(a.w.sent.length===1&&a.w.sent[0]==="  Continuá A\nexacto  ","exact native submit");
 ok(b.w.sent.length===0&&c.w.sent.length===0,"isolation A");
 ok((await send("A","duplicado")).status.includes("OBSERVACIÓN ACTIVA")&&a.w.sent.length===1,"duplicate while generating");
 const br=await send("B","Continuá B; marcador {{CM_NONCE}}");
 ok(br.report.active&&b.w.sent.length===1&&b.w.sent[0]==="Continuá B; marcador "+br.job.challenge,"second destination exact template");
 ok((await status("A")).job.id===ar.job.id,"A status isolated");
 marker(b,"WAITING",br.job.challenge);
 let r=await tick(b,"B",350);ok(r.state==="WAITING"&&r.match===true&&r.active===true,"marker during generation");
 end(b);await tick(b,"B",350);r=await tick(b,"B",2000);
 ok(r.active===false&&r.state==="WAITING"&&r.captured?.state==="WAITING","WAITING preserved");
 ok(r.delivery==="MARKER_RECEIVED"&&r.terminal==="UNKNOWN"&&r.maySend===false,"receipt not terminal");
 end(a);await tick(a,"A",350);r=await tick(a,"A",2000);
 ok(r.active===false&&r.status==="FIN APARENTE SIN MARCADOR"&&r.state==="UNKNOWN","no marker ends apparent observation");
 ok(r.delivery==="UNCERTAIN"&&r.terminal==="UNKNOWN"&&r.maySend===false,"unknown delivery not promoted");
 ok((await send("A","no retry")).status.includes("INCIERTA")&&a.w.sent.length===1,"no retry");
 ok((await dispatch({type:"reconcileTarget",alias:"A",chat:"A",humanVerified:false})).status.includes("NO CONFIRMADA"),"require manual reconciliation");
 ok((await dispatch({type:"reconcileTarget",alias:"A",chat:"A",humanVerified:true})).status==="ENTREGA CONCILIADA","explicit reconciliation");
 const ar2=await send("A","Otro");
 ok(ar2.report.active&&ar2.job.id!==ar.job.id&&a.w.sent.length===2,"repeat explicit order");
 r=await dispatch({type:"stopTarget",alias:"A",chat:"A"});ok(r.active===false&&r.terminal==="UNKNOWN"&&r.maySend===false,"stop observer");
 ok(a.w.sent.length===2&&a.w.document.querySelector("#stop")!==null,"observer stop does not stop host or send");
 c.w.document.querySelector("textarea").value="borrador humano";
 const cr=await send("C","no overwrite");
 ok(cr.report.delivery==="NOT_SENT"&&c.w.sent.length===0&&c.w.document.querySelector("textarea").value==="borrador humano","draft protected");
 const old=a.doc;a.doc="REPLACED";
 ok((await send("A","wrong document")).status.includes("DESTINO CAMBIÓ")&&a.w.sent.length===2,"document mismatch");
 a.doc=old;
 dispatch=boot();
 ok((await send("A","no restart retry")).status.includes("INCIERTA")&&a.w.sent.length===2,"restart uncertain latch");
 // Explicit cancellation after a fresh marker: exercise the actual engine handler.
 c.w.document.querySelector("textarea").value="";
 const cancel=await send("C","cancel fixture {{CM_NONCE}}");
 ok(cancel.report.active&&cancel.report.observedGeneration,"cancel case generation");
 marker(c,"READY",cancel.job.challenge);
 r=await tick(c,"C",350);ok(r.match&&r.active,"ready before cancel");
 const stop=c.w.document.querySelector("#stop");
 stop.click(); // synthetic DOM event: must not be treated as trusted intervention
 r=(await status("C")).report;ok(r.active&&!r.interrupted,"untrusted click ignored");
 const cancelHandler=c.w.fixtureClick;ok(typeof cancelHandler==="function","actual click listener installed");
 cancelHandler({isTrusted:true,target:stop}); // synthetic callback input only
 end(c);await Promise.resolve();await Promise.resolve();
 r=(await status("C")).report;
 ok(!r.active&&r.status==="CANCELADA POR USUARIO"&&r.interrupted,"cancel closes observer");
 ok(r.trace.some(x=>x.event==="DETENER MANUAL")&&r.trace.some(x=>x.event==="FIN"),"cancel event and closure");
 ok(r.terminal==="UNKNOWN"&&r.maySend===false&&r.delivery==="UNCERTAIN"&&!r.captured,"no success from READY before cancellation");
 ok(c.w.fixtureClick===null,"listener removed");
 ok((await send("C","retry")).status.includes("INCIERTA")&&c.w.sent.length===1,"canceled order not retried");
 // Reconcile explicitly, then verify canceled observation without a marker.
 ok((await dispatch({type:"reconcileTarget",alias:"C",chat:"C",humanVerified:true})).status==="ENTREGA CONCILIADA","explicit reconciliation C");
 const c2=await send("C","without marker");
 ok(c2.report.active&&c2.report.observedGeneration,"second case generation");
 c.w.fixtureClick({isTrusted:true,target:c.w.document.querySelector("#stop")});end(c);
 await Promise.resolve();await Promise.resolve();
 r=(await status("C")).report;
 ok(!r.active&&r.interrupted&&r.status==="CANCELADA POR USUARIO"&&!r.match&&r.maySend===false,"cancel without marker closes");
 // New rollout layout. Synthetic native DOM only.
 const d=makeTab(4,"https://fixture.invalid/c/D");
 ok((await reg("D",d)).status==="REGISTRADA","register rollout D");
 function modern(t,nonce,role="assistant"){
  const doc=t.w.document,turn=doc.createElement("div");turn.setAttribute("data-turn-key","synthetic");
  const unit=doc.createElement("div");unit.setAttribute("data-content-search-unit-key","synthetic");
  const h=doc.createElement("h4");h.setAttribute("data-conversation-role",role);h.textContent="Role";
  const root=doc.createElement("div");root.setAttribute("data-markdown-text-style","assistant-message");
  const p=doc.createElement("p");p.setAttribute("data-d-component","paragraph");p.textContent="[[CM:READY:"+nonce+"]]";
  root.append(p);unit.append(h,root);turn.append(unit);doc.querySelector("main").append(turn);
  const footer=()=>{const bar=doc.createElement("div");bar.className="turn-action-controls";const b=doc.createElement("button");b.type="button";b.setAttribute("aria-label","Copy");b.textContent="Copy";bar.append(b);turn.append(bar);return b;};
  return {turn,unit,root,p,footer};
 }
 const d1=await send("D","modern {{CM_NONCE}}");const dmark=modern(d,d1.job.challenge);
 r=await tick(d,"D",350);ok(r.active&&r.match,"modern marker during generation");
 end(d);await tick(d,"D",350);r=await tick(d,"D",2000);ok(r.active&&r.status==="ESPERANDO CONTROL DE CIERRE","pending fresh footer");
 dmark.footer();await tick(d,"D",350);r=await tick(d,"D",2000);
 ok(!r.active&&r.captured?.closeSignal?.candidate===true,"fresh owned footer after stop");
 const compact=local['cm046-report-'+d1.job.id];ok(compact.diagnosticFormat===2&&compact.captured.closeSignal.candidate&&compact.controlTrace.every(x=>!Object.hasOwn(x,'buttons')),'persisted compact evidence');
 ok(r.captured.closeSignal.owner&&r.captured.closeSignal.freshTurn&&r.captured.closeSignal.freshCopy&&r.captured.closeSignal.lastAnswer,"structural ownership");
 ok(r.terminal==="UNKNOWN"&&r.maySend===false,"candidate not authority");
 const d2=await send("D","early footer {{CM_NONCE}}");const early=modern(d,d2.job.challenge);early.footer();await tick(d,"D",350);end(d);await tick(d,"D",350);
 for(let i=0;i<5;i++)r=await tick(d,"D",2000);
 ok(!r.active&&r.captured.closeSignal.footerWhileGenerating&&!r.captured.closeSignal.candidate,"early footer rejected");
 const d3=await send("D","user imitation {{CM_NONCE}}");const fake=modern(d,d3.job.challenge,"user");end(d);fake.footer();await tick(d,"D",350);
 for(let i=0;i<5;i++)r=await tick(d,"D",2000);
 ok(!r.active&&r.captured?.closeSignal?.owner===false&&!r.captured.closeSignal.candidate,"user-owned marker rejected");
 const ee=makeTab(5,"https://fixture.invalid/c/E");ok((await reg("E",ee)).status==="REGISTRADA","register E");
 const prior=modern(ee,"SYNTH0000000000000000");prior.footer();
 const e1=await send("E","no footer {{CM_NONCE}}");modern(ee,e1.job.challenge);end(ee);await tick(ee,"E",350);for(let i=0;i<5;i++)r=await tick(ee,"E",2000);
 ok(r.active&&r.status==="ESPERANDO CONTROL DE CIERRE","previous footer ignored; pending remains");await dispatch({type:"stopTarget",alias:"E",chat:"E"});
 // Actual candidate coordinator and document lease, synthetic host and timer.
 let nextTab=10;
 const template="Three sentences. [[CM:READY:{{CM_NONCE}}]]";
 let selectedPilot='';const seed=async (alias,auto={delayMs:10000,limit:2},text=template)=>{const t=makeTab(++nextTab,"https://fixture.invalid/c/"+alias);
   ok((await reg(alias,t)).status==="REGISTRADA","register pilot "+alias);
   const out=await dispatch({type:"pilotStart",alias,chat:alias,text,explicit:true,supervised:true,auto});selectedPilot=alias;
   ok(out.report?.active&&out.report.observedGeneration&&t.w.sent.length===1,"explicit pilot seed "+alias);return t;};
 const journal=(chat=selectedPilot)=>local['cmF7Pilot-'+chat];
 const job=(chat=selectedPilot)=>local['cm046-job-'+journal(chat).job];
 const pilotStatus=(chat=selectedPilot)=>dispatch({type:'pilotStatus',chat});
 const finishPilot=async(t,alias,state="READY",withFooter=true)=>{
   const j=job(CMF4.route(t.url).chat),m=modern(t,j.challenge);m.p.textContent="[[CM:"+state+":"+j.challenge+"]]";
   await tick(t,alias,350);end(t);if(withFooter)m.footer();await tick(t,alias,350);
   let r=await tick(t,alias,2000);if(r.active)for(let i=0;i<4&&r.active;i++)r=await tick(t,alias,2000);
   await drain();return {r,m,j};};
 const leaseTick=async(t,ms)=>{
   const end=t.w.clock+ms;
   while(t.w.clock<end){t.w.clock=Math.min(end,t.w.clock+500);const p=journal(CMF4.route(t.url).chat);
    if(p?.job)await t.w.CMF6Engine.run("pilotRead",t.url,{id:p.job,token:p.token});
    for(const [id,o] of [...t.w.pilotTimers])if(o.due<=t.w.clock){t.w.pilotTimers.delete(id);await o.fn();}
    await drain();}
 };
 ok((await dispatch({type:"pilotStart",alias:"D",chat:"D",text:template,explicit:false,supervised:true,auto:{delayMs:10000,limit:2}})).status.includes("NO AUTORIZADO"),"no implicit pilot");
 ok((await db.get(null)).cmF4Preferences.A.chat==='A','full storage read matches chrome.storage.get(null)');
 const prebusy=async alias=>{const t=makeTab(++nextTab,'https://fixture.invalid/c/'+alias);ok((await reg(alias,t)).status==='REGISTRADA','register busy');const stop=t.w.document.createElement('button');stop.id='stop';stop.type='button';stop.setAttribute('aria-label','Stop');t.w.document.querySelector('form').append(stop);const out=await dispatch({type:'pilotStart',alias,chat:alias,text:CMF4.withProtocolV2('Continuá'),explicit:true,supervised:true,auto:{delayMs:4000,limit:2}});ok(out.report?.active&&out.report.status==='ESPERANDO FIN DE GENERACIÓN'&&t.w.sent.length===0,'initial waiting not error');return t;};
 const occupied=await prebusy('BUSYFIRST');await tick(occupied,'BUSYFIRST',1900000);ok(occupied.w.sent.length===0&&(await pilotStatus('BUSYFIRST')).active,'generation wait over 30 min');end(occupied);await tick(occupied,'BUSYFIRST',350);for(let i=0;i<30&&!occupied.w.sent.length;i++)await new Promise(r=>setTimeout(r,0));ok(occupied.w.sent.length===1,'initial sends once after idle');await finishPilot(occupied,'BUSYFIRST','FINALIZADO');
 const pausedBusy=await prebusy('BUSYPAUSE');await dispatch({type:'pilotPause',chat:'BUSYPAUSE',explicit:true});end(pausedBusy);await tick(pausedBusy,'BUSYPAUSE',350);ok(pausedBusy.w.sent.length===0,'pause before initial send');
 const recover=await seed('RECOVER',{delayMs:4000,limit:1});await finishPilot(recover,'RECOVER');recover.failProbe=true;await leaseTick(recover,4000);ok(recover.w.sent.length===1&&(await pilotStatus('RECOVER')).status==='RECUPERANDO CONEXIÓN','transient probe keeps lease');local['cmF7Pilot-RECOVER'].connectionPendingSince=Date.now()-1800000;const alerts=await dispatch({type:'listAlerts'});ok(alerts.entries.some(x=>x.chat==='RECOVER'&&x.kind==='RECOVERING')&&(await pilotStatus('RECOVER')).active,'30min alert not cancellation');recover.failProbe=false;await leaseTick(recover,5000);ok(recover.w.sent.length===2,'recover same lease exactly once');await finishPilot(recover,'RECOVER');
 const delayedControl=makeTab(++nextTab,'https://fixture.invalid/c/DELAYCONTROL');ok((await reg('DELAYCONTROL',delayedControl)).status==='REGISTRADA','register delayed control');const dc=delayedControl.w.document.querySelector('button[type=submit]');dc.disabled=true;const dcStart=await dispatch({type:'pilotStart',alias:'DELAYCONTROL',chat:'DELAYCONTROL',text:CMF4.withProtocolV2('Continuá'),explicit:true,supervised:true,auto:{delayMs:4000,limit:2}});ok(dcStart.report?.active&&dcStart.report.status==='ESPERANDO BOTÓN ENVIAR'&&delayedControl.w.sent.length===0,'pending control returns without worker wait');dc.disabled=false;for(let i=0;i<30&&!delayedControl.w.sent.length;i++)await new Promise(r=>setTimeout(r,10));ok(delayedControl.w.sent.length===1,'control becomes available once');await finishPilot(delayedControl,'DELAYCONTROL','FINALIZADO');
 // Stop at the exact stable-capture boundary, without sampling or preparing a new lease.
 const stopEdge=await seed('STOPEDGE',{delayMs:4000,limit:2});const seJob=job('STOPEDGE'),se=modern(stopEdge,seJob.challenge);se.p.textContent='[[CM:READY:'+seJob.challenge+']]';
 await tick(stopEdge,'STOPEDGE',350);end(stopEdge);se.footer();await tick(stopEdge,'STOPEDGE',350);stopEdge.w.clock+=2000;
 const seStop=await stopEdge.w.CMF6Engine.run('stop',stopEdge.url,seJob);await drain();ok(!seStop.active&&seStop.status==='DETENIDA POR USUARIO'&&!seStop.captured&&stopEdge.w.pilotTimers.size===0,'explicit stop at stable boundary never captures or arms lease');await leaseTick(stopEdge,10000);ok(stopEdge.w.sent.length===1,'no continuation after stop boundary');
 // A terminal read must not acknowledge the final report before the queued storage write resolves.
 const persistEdge=await seed('PERSISTEDGE',{delayMs:4000,limit:2});const peJob=job('PERSISTEDGE'),pe=modern(persistEdge,peJob.challenge);pe.p.textContent='[[CM:READY:'+peJob.challenge+']]';await tick(persistEdge,'PERSISTEDGE',350);end(persistEdge);pe.footer();await tick(persistEdge,'PERSISTEDGE',350);
 let releaseWrite,writeReached=false,readFinished=false;const gate=new Promise(r=>releaseWrite=r);onWrite=async value=>{if(value['cm046-report-'+peJob.id]?.active===false){writeReached=true;await gate;}};
 persistEdge.w.clock+=2000;const terminalRead=persistEdge.w.CMF6Engine.run('read',persistEdge.url,peJob).then(r=>{readFinished=true;return r;});for(let i=0;i<30&&!writeReached;i++)await Promise.resolve();ok(writeReached&&!readFinished,'terminal read waits for durable write acknowledgement');ok(journal('PERSISTEDGE').stage==='GENERATION','capture event not published before storage acknowledgement');releaseWrite();const peReport=await terminalRead;onWrite=null;await drain();ok(!peReport.active&&local['cm046-report-'+peJob.id].status===peReport.status,'terminal read matches durable report');ok(journal('PERSISTEDGE').stage==='COUNTDOWN','capture event follows durable report');await dispatch({type:'pilotPause',chat:'PERSISTEDGE',explicit:true});await leaseTick(persistEdge,10000);ok(persistEdge.w.sent.length===1,'pause after durable terminal read cancels continuation');
 // A failed intermediate report write must remain visible in later persisted snapshots.
 const storageEdge=await seed('STORAGEEDGE',{delayMs:4000,limit:2});const storageJob=job('STORAGEEDGE');let failedWrite=false;
 beforeWrite=async value=>{if(!failedWrite&&value['cm046-report-'+storageJob.id]?.active===true){failedWrite=true;throw Error('synthetic report storage failure');}};
 const storageDone=await finishPilot(storageEdge,'STORAGEEDGE');beforeWrite=null;await drain();
 ok(failedWrite&&storageDone.r.storageError===true&&local['cm046-report-'+storageJob.id].storageError===true,'intermediate write error persists in terminal report');await leaseTick(storageEdge,10000);ok(storageEdge.w.sent.length===1&&!(await pilotStatus('STORAGEEDGE')).active,'storage error stops session without replay');
 const t=await seed("PILOT");
 const p0={...journal()};ok(p0.attempt===0&&p0.job===job().id&&p0.source==="","seed reservation survives null stripping");
 ok((await message(t,{type:"pilotDue",token:p0.token,job:p0.job},{documentId:"WRONG"})).accepted===false,"wrong document rejected");
 ok(listener({type:"pilotDue",token:p0.token,job:p0.job},{url:"chrome-extension://fixture/popup.html"},()=>{})===false,"popup cannot request auto send");
 const initialDone=await finishPilot(t,"PILOT");ok((await pilotStatus()).status==="ESPERA DE 10 S","countdown visible");
 const chromeNoise=t.w.document.createElement("div");chromeNoise.className="scroll-decoration";t.w.document.querySelector("main").append(chromeNoise);
 initialDone.m.turn.classList.add("animated");initialDone.m.root.style.opacity="1";
 initialDone.m.footer;const icon=t.w.document.createElement("span");icon.textContent="icon";initialDone.m.turn.querySelector(".turn-action-controls button").append(icon);
 t.w.document.querySelector("form").classList.add("idle");chromeNoise.remove();await Promise.resolve();await drain();
 ok((await pilotStatus()).active,"cosmetic main, answer, footer and composer mutations do not cancel");
 await leaseTick(t,9999);ok(t.w.sent.length===1,"10 seconds not elapsed");
 dispatch=boot(); // MV3 service worker is recreated; storage.session persists.
 await leaseTick(t,1);ok(t.w.sent.length===2&&journal().attempt===1,"due after worker restart");
 ok(t.w.sent.at(-1)===template.replace("{{CM_NONCE}}",job().challenge),"exact fresh challenge");
 ok((await message(t,{type:"pilotDue",token:p0.token,job:p0.job})).accepted===false,"replay rejected");
 await finishPilot(t,"PILOT");await leaseTick(t,10000);
 ok(t.w.sent.length===3&&journal().attempt===2,"second continuation");
 await finishPilot(t,"PILOT");await leaseTick(t,20000);
 ok(t.w.sent.length===3&&(await pilotStatus()).status==="PILOTO COMPLETADO","finite limit and confirmed final observation");
 const v2Template=CMF4.withProtocolV2("Continuá");
 const backoff=await seed("BACKOFF",{delayMs:10000,limit:6},v2Template);
 ok(!backoff.w.sent[0].includes('AGENTS.md')&&backoff.w.sent[0].includes('condición temporal'),'self-contained protocol transmitted');
 const first=await finishPilot(backoff,"BACKOFF","WAITING");ok(first.r.protocolVersion===2&&first.r.state==="WAITING"&&(await pilotStatus("BACKOFF")).temporaryWait,"v2 first WAITING recognized");
 await leaseTick(backoff,59999);ok(backoff.w.sent.length===1,"first waiting not before 60s");
 await leaseTick(backoff,1);ok(backoff.w.sent.length===2&&journal("BACKOFF").waitStreak===1&&backoff.w.sent[1].startsWith('Continuá\n\n'),"first waiting continuation exact base message");ok(backoff.w.sent[1].includes('[[CM:ESTADO:'+job('BACKOFF').challenge+']]')&&!backoff.w.sent[1].includes('AGENTS.md')&&backoff.w.sent[1].length===backoff.w.sent[0].length,'compact retry fresh nonce');
 await finishPilot(backoff,"BACKOFF","WAITING");ok((await pilotStatus("BACKOFF")).status==="ESPERA DE 300 S","second delay");
 await leaseTick(backoff,299999);ok(backoff.w.sent.length===2,"second waiting not before 300s");
 await leaseTick(backoff,1);ok(backoff.w.sent.length===3&&journal("BACKOFF").waitStreak===2&&backoff.w.sent[2].startsWith('Continuá\n\n'),"second waiting continuation exact base message");
 await finishPilot(backoff,"BACKOFF","WAITING");await leaseTick(backoff,600000);ok(backoff.w.sent.length===3&&journal("BACKOFF").reason==="WAITING_ESCALATED"&&!(await pilotStatus("BACKOFF")).active,"third waiting escalates, no send");
 const custom=await seed("BACKCUSTOM",{delayMs:10000,limit:6,waitDelays:[60000,300000,600000]},v2Template);
 for(const [i,delay] of [60000,300000,600000].entries()){
  await finishPilot(custom,"BACKCUSTOM","WAITING");const view=await pilotStatus("BACKCUSTOM");
  ok(view.active&&view.waitStreak===i+1&&view.waitTotal===4&&view.status==="ESPERA DE "+delay/1000+" S","custom waiting exact phase "+i);
  await leaseTick(custom,delay-1);ok(custom.w.sent.length===i+1,"custom no early send "+i);
  if(i===2)dispatch=boot();
  await leaseTick(custom,1);ok(custom.w.sent.length===i+2&&journal("BACKCUSTOM").waitStreak===i+1,"custom waiting sends once "+i);
 }
 await finishPilot(custom,"BACKCUSTOM","WAITING");await leaseTick(custom,600000);
 ok(custom.w.sent.length===4&&journal("BACKCUSTOM").reason==="WAITING_ESCALATED"&&!(await pilotStatus("BACKCUSTOM")).active,"fourth custom waiting escalates, no extra send");
 const immediate=await seed("BACKNONE",{delayMs:10000,limit:3,waitDelays:[]},v2Template);
 await finishPilot(immediate,"BACKNONE","WAITING");await leaseTick(immediate,600000);
 ok(immediate.w.sent.length===1&&journal("BACKNONE").reason==="WAITING_ESCALATED"&&!(await pilotStatus("BACKNONE")).active,"empty sequence immediate intervention");
 const reset=await seed("BACKRESET",{delayMs:10000,limit:5},v2Template);await finishPilot(reset,"BACKRESET","WAITING");await leaseTick(reset,60000);await finishPilot(reset,"BACKRESET","CONTINUAR");ok((await pilotStatus("BACKRESET")).status==="ESPERA DE 10 S","ready restores configured delay");
 await leaseTick(reset,10000);ok(journal("BACKRESET").waitStreak===0&&reset.w.sent.length===3,"ready resets streak");
 await finishPilot(reset,"BACKRESET","WAITING");ok((await pilotStatus("BACKRESET")).status==="ESPERA DE 60 S","next waiting starts from first");
 await dispatch({type:'pilotPause',chat:'BACKRESET',explicit:true});await leaseTick(reset,60000);ok(reset.w.sent.length===3,"pause during temporary wait");
 const needs=await seed("NEEDS",{delayMs:10000,limit:3},v2Template);await finishPilot(needs,"NEEDS","INTERVENCION");await leaseTick(needs,600000);ok(needs.w.sent.length===1&&!(await pilotStatus("NEEDS")).active,"intervention immediate");
 for(const [alias,tag] of [['NEEDNORMAL','INTERVENCION_NORMAL'],['NEEDCRITICA','INTERVENCION_CRITICA']]){
  const t=await seed(alias,{delayMs:10000,limit:3},v2Template);
  const f=await finishPilot(t,alias,tag);
  ok(f.r.state===tag&&f.r.match===true,'classified marker recognized '+tag);
  await leaseTick(t,600000);
  ok(t.w.sent.length===1&&!(await pilotStatus(alias)).active,'classified intervention stops without dispatch '+tag);
 }
 const final=await seed("FINALV2",{delayMs:10000,limit:3},v2Template);const finalDone=await finishPilot(final,"FINALV2","FINALIZADO");ok(finalDone.r.state==="COMPLETED"&&!(await pilotStatus("FINALV2")).active,"new finalized mapped without continuing");
 const periodicRun=await seed('PERIODIC',{delayMs:4000,limit:7,periodic:{every:2,message:'  Audit fixture  '}},v2Template);
 const expectedPeriodic=['Continuá','  Audit fixture  ','Continuá','Continuá','  Audit fixture  ','Continuá','  Audit fixture  '];
 const priorStates=['CONTINUAR','CONTINUAR','CONTINUAR','WAITING','CONTINUAR','CONTINUAR','CONTINUAR'];
 for(let i=1;i<=7;i++){
  await finishPilot(periodicRun,'PERIODIC',priorStates[i-1]);await leaseTick(periodicRun,priorStates[i-1]==='WAITING'?60000:4000);
  ok(periodicRun.w.sent.length===i+1,'periodic replacement never adds a send '+i);
  ok(periodicRun.w.sent.at(-1).startsWith(expectedPeriodic[i-1]+'\n\n'),'periodic exact text '+i);
 }
 ok(journal('PERIODIC').lastPeriodicAttempt===7,'durable cadence');
 await finishPilot(periodicRun,'PERIODIC','FINALIZADO');ok(!(await pilotStatus('PERIODIC')).active,'periodic respects limit');
 // Extended deterministic soak: single explicit start, 48 continuations,
 // transient missing controls, service-worker restarts and lost transport ACKs.
 const compactRun=await seed('COMPACT',{delayMs:4000,limit:48},v2Template);
 const seenChallenges=new Set([job('COMPACT').challenge]);let lostBefore=0,lostAfter=0,rejected=0;
 const transport=compactRun.w.chrome.runtime.sendMessage;
 let loss='';
 compactRun.w.chrome.runtime.sendMessage=async msg=>{
  if(msg.type==='pilotDue'&&loss==='reject'){loss='';rejected++;return {accepted:false};}
  if(msg.type==='pilotDue'&&loss==='before'){loss='';lostBefore++;throw Error('synthetic request lost before receiver');}
  if(msg.type==='pilotDue'&&loss==='after'){loss='';const result=await transport(msg);if(result?.accepted){lostAfter++;throw Error('synthetic acknowledgement lost after reservation');}return result;}
  return transport(msg);
 };
 let waitingCount=0,waitStreak=0;
 for(let i=1;i<=48;i++){
  const state=[6,7,9,18,19,27,28,42,43].includes(i)?'WAITING':'CONTINUAR';
  waitStreak=state==='WAITING'?waitStreak+1:0;
  const delay=state==='WAITING'?(waitStreak===1?60000:300000):4000;
  const {m:closed}=await finishPilot(compactRun,'COMPACT',state);
  if(state==='WAITING'){
   waitingCount++;const view=await pilotStatus('COMPACT');
   ok(view.active&&view.temporaryWait&&view.waitStreak===waitStreak&&view.status==='ESPERA DE '+delay/1000+' S','soak WAITING correct delay and streak '+i);
   compactRun.w.clock+=delay-1;await leaseTick(compactRun,0);
   ok(compactRun.w.sent.length===i,'soak no premature WAITING send '+i);
  }
  if(i%4===0){const button=compactRun.w.document.querySelector('form button[type=submit]');button.setAttribute('aria-label',i%8===0?'Send':'Enviar');button.disabled=true;button.disabled=false;}
  const toDue=state==='WAITING'?1:delay;
  if(i%6===0){const copy=closed.turn.querySelector('.turn-action-controls button'),parent=copy.parentElement;copy.remove();await leaseTick(compactRun,toDue);ok(compactRun.w.sent.length===i&&(await pilotStatus('COMPACT')).active,'soak control loss waits '+i);parent.append(copy);await leaseTick(compactRun,5000);}
  else if(i%9===0||i%11===0){loss=i%9===0?'before':'reject';await leaseTick(compactRun,toDue);ok(compactRun.w.sent.length===i&&(await pilotStatus('COMPACT')).active,'soak lost request keeps source '+i);await leaseTick(compactRun,5000);}
  else{if(i%7===0)loss='after';if(i%5===0)dispatch=boot();await leaseTick(compactRun,toDue);}
  ok(compactRun.w.sent.length===i+1,'soak exactly one continuation '+i);
  ok((await pilotStatus('COMPACT')).active&&!(await dispatch({type:'listAlerts'})).entries.some(x=>x.chat==='COMPACT'),'soak no intervention '+i);
  const challenge=job('COMPACT').challenge;ok(!seenChallenges.has(challenge),'soak unique challenge '+i);seenChallenges.add(challenge);
  const expected=CMF4.prompt({text:CMF4.sessionMessage(v2Template,i),challenge});ok(compactRun.w.sent.at(-1)===expected,'soak exact envelope '+i);
 }
 ok(lostBefore>0&&lostAfter>0&&rejected>0&&waitingCount===9,'both lost transport branches and nine WAITING exercised');
 await finishPilot(compactRun,'COMPACT','FINALIZADO');await leaseTick(compactRun,10000);ok(!(await pilotStatus('COMPACT')).active&&compactRun.w.sent.length===49,'soak finite completion no replay');
 const soakRow=(await dispatch({type:'monitorSnapshot'})).rows.find(x=>x.chat==='COMPACT');ok(soakRow.progress.done===48&&soakRow.progress.limit===48,'soak persistent final count');
 const lateTab=await seed('LATE',{delayMs:4000,limit:1});await finishPilot(lateTab,'LATE');
 // Remove the timer from the scheduler but keep lease checks running. A delayed callback must not expire solely because it is late.
 const lateTimer=[...lateTab.w.pilotTimers.entries()][0];ok(!!lateTimer,'late timer scheduled');lateTab.w.pilotTimers.delete(lateTimer[0]);
 await leaseTick(lateTab,12000);ok(lateTab.w.sent.length===1&&(await pilotStatus('LATE')).active,'valid lease survives late callback');
 await lateTimer[1].fn();await drain();ok(lateTab.w.sent.length===2,'late callback delivers only one authorized continuation');
 await finishPilot(lateTab,'LATE');ok((await pilotStatus('LATE')).status==='PILOTO COMPLETADO','late continuation retains finite budget');
 for(const ms of [3000,60000,180000]){
  const name='GAP'+ms,t=await seed(name,{delayMs:4000,limit:1});
  await tick(t,name,ms);const done=await finishPilot(t,name);
  ok(done.r.gaps>0&&!done.r.interrupted&&done.r.captured.closeSignal.candidate,'scheduler delay during generation '+ms);
  const pending=[...t.w.pilotTimers.entries()][0];ok(!!pending,'countdown scheduled '+ms);t.w.pilotTimers.delete(pending[0]);
  t.w.clock+=ms+4000;await pending[1].fn();await drain();
  ok(t.w.sent.length===2,'late countdown after scheduler gap '+ms);
  await finishPilot(t,name);ok((await pilotStatus(name)).status==='PILOTO COMPLETADO','finite limit after delay '+ms);
 }
 const frozen=await seed('FREEZEG',{delayMs:4000,limit:1});await finishPilot(frozen,'FREEZEG');
 frozen.w.document.dispatchEvent(new frozen.w.Event('freeze'));await drain();await leaseTick(frozen,60000);
 ok(frozen.w.sent.length===1&&!(await pilotStatus('FREEZEG')).active,'actual freeze still vetoes');
 const routeTab=await seed('QUERY',{delayMs:4000,limit:1});
 routeTab.url+='?model=changed#fragment';routeTab.w.loc.href=routeTab.url;
 const routeDone=await finishPilot(routeTab,'QUERY');ok(routeDone.r.captured?.closeSignal?.candidate,'query change during generation');
 routeTab.url='https://fixture.invalid/g/PROJECT/c/QUERY?model=other';routeTab.w.loc.href=routeTab.url;
 await leaseTick(routeTab,4000);ok(routeTab.w.sent.length===2,'same chat project route change during countdown');
 await finishPilot(routeTab,'QUERY');
 const editorTab=makeTab(++nextTab,'https://fixture.invalid/c/EDITOR');const ed=editorTab.w.document.querySelector('textarea');
 const valueDesc=Object.getOwnPropertyDescriptor(editorTab.w.HTMLTextAreaElement.prototype,'value');
 let ownSetter=0,inputs=0;Object.defineProperty(ed,'value',{configurable:true,get(){return valueDesc.get.call(ed);},set(){ownSetter++;}});
 ed.addEventListener('input',()=>inputs++);
 ok((await reg('EDITOR',editorTab)).status==='REGISTRADA','native controlled editor registered');
 const editorText='  Primera línea\nSegunda línea\n\nFinal  ';
 const editorResult=await send('EDITOR',editorText);ok(editorResult.report?.active&&editorTab.w.sent[0]===editorText&&ownSetter===0&&inputs===1,'native setter exact multiline controlled textarea');
 await dispatch({type:'stopTarget',alias:'EDITOR',chat:'EDITOR'});
 const ce=makeTab(++nextTab,'https://fixture.invalid/c/EDITCE'),ced=ce.w.document.createElement('div');ced.id='prompt-textarea';ced.contentEditable='true';ced.setAttribute('role','textbox');ced.style.minHeight='25px';ce.w.document.querySelector('textarea').replaceWith(ced);
 ok((await reg('EDITCE',ce)).status==='REGISTRADA','contenteditable fixture registered');
 const ceResult=await send('EDITCE','Línea uno\n\nLínea dos');ok(ceResult.report?.active&&ce.w.sent[0]==='Línea uno\n\nLínea dos','native contenteditable exact multiline');await dispatch({type:'stopTarget',alias:'EDITCE',chat:'EDITCE'});
 const rich=makeTab(++nextTab,'https://fixture.invalid/c/RICH'),red=rich.w.document.createElement('div');red.id='prompt-textarea';red.contentEditable='true';red.setAttribute('role','textbox');red.style.minHeight='25px';red.style.whiteSpace='pre-wrap';rich.w.document.querySelector('textarea').replaceWith(red);
 let pastes=0;red.addEventListener('input',()=>{red.innerText='';});red.addEventListener('paste',ev=>{pastes++;ev.preventDefault();red.innerText=ev.clipboardData.getData('text/plain');});
 ok((await reg('RICH',rich)).status==='REGISTRADA','rich fixture registered');
 const exact='  Código\n    indentado\n\nFinal  ';const richResult=await send('RICH',exact);ok(richResult.report?.active&&pastes===1&&rich.w.sent[0]===exact,'rich fallback exact text: '+JSON.stringify({pastes,sent:rich.w.sent,actual:red.innerText,status:richResult.report?.status,delivery:richResult.report?.delivery,trace:richResult.report?.trace}));await dispatch({type:'stopTarget',alias:'RICH',chat:'RICH'});
 const collapsed=makeTab(++nextTab,'https://fixture.invalid/c/COLLAPSED'),cled=collapsed.w.document.createElement('div');cled.id='prompt-textarea';cled.contentEditable='true';cled.setAttribute('role','textbox');cled.style.minHeight='25px';cled.style.whiteSpace='normal';collapsed.w.document.querySelector('textarea').replaceWith(cled);
 cled.addEventListener('input',()=>{cled.innerText='';});cled.addEventListener('paste',ev=>{ev.preventDefault();cled.innerText=ev.clipboardData.getData('text/plain');});
 ok((await reg('COLLAPSED',collapsed)).status==='REGISTRADA','whitespace-normal editor registered');
 const collapseResult=await send('COLLAPSED',exact);ok(collapseResult.report?.delivery==='NOT_SENT'&&collapsed.w.sent.length===0,'whitespace-altering editor must not send');
 const partial=makeTab(++nextTab,'https://fixture.invalid/c/PARTIAL'),ped=partial.w.document.createElement('div');ped.id='prompt-textarea';ped.contentEditable='true';ped.setAttribute('role','textbox');ped.style.minHeight='25px';partial.w.document.querySelector('textarea').replaceWith(ped);let unexpectedPaste=0;ped.addEventListener('input',()=>{ped.innerText='partial';});ped.addEventListener('paste',()=>unexpectedPaste++);
 ok((await reg('PARTIAL',partial)).status==='REGISTRADA','partial fixture registered');const partialResult=await send('PARTIAL','message');ok(partialResult.report?.delivery==='NOT_SENT'&&unexpectedPaste===0&&partial.w.sent.length===0&&ped.innerText==='partial','partial draft preserved, no fallback or send');
 const readTab=await seed('READONLY',{delayMs:4000,limit:1});const readDone=await finishPilot(readTab,'READONLY');const readHandler=readTab.w.fixtureClick;
 ok(typeof readHandler==='function','lease trusted-click listener installed');readHandler({isTrusted:true,type:'click',target:readDone.m.root});readHandler({isTrusted:true,type:'click',target:readDone.m.turn.querySelector('.turn-action-controls button')});
 await leaseTick(readTab,4000);ok(readTab.w.sent.length===2,'read and copy do not veto same turn');await finishPilot(readTab,'READONLY');
 const manualTab=await seed('MANUALCONTROL',{delayMs:4000,limit:1});await finishPilot(manualTab,'MANUALCONTROL');
 manualTab.w.fixtureClick({isTrusted:true,type:'click',target:manualTab.w.document.querySelector('form button[type="submit"]')});await drain();await leaseTick(manualTab,4000);ok(manualTab.w.sent.length===1&&!(await pilotStatus('MANUALCONTROL')).active,'manual submit control still vetoes');
 const frag=await seed('FRAGMENTED',{delayMs:4000,limit:1}),fm=modern(frag,job('FRAGMENTED').challenge),value=fm.p.textContent;fm.p.replaceChildren();
 let parent=fm.p;for(let i=0;i<6;i++){const span=frag.w.document.createElement('span');parent.append(span);parent=span;}
 for(const c of value){const span=frag.w.document.createElement('span');span.textContent=c;parent.append(span);}
 await tick(frag,'FRAGMENTED',350);end(frag);fm.footer();await tick(frag,'FRAGMENTED',350);let fr=await tick(frag,'FRAGMENTED',2000);ok(fr.captured?.closeSignal?.candidate,'exact marker fragmented into many nested spans');
 await drain();await leaseTick(frag,4000);ok(frag.w.sent.length===2,'fragmented marker authorizes single next order');await finishPilot(frag,'FRAGMENTED');
 const phase=await seed('PHASE',{delayMs:4000,limit:1});end(phase);await tick(phase,'PHASE',60000);await tick(phase,'PHASE',2000);
 ok((await pilotStatus('PHASE')).status==='ESPERANDO MARCADOR O CIERRE'&&phase.w.sent.length===1,'idle interphase does not infer completion');
 const stopPhase=phase.w.document.createElement('button');stopPhase.id='stop';stopPhase.type='button';stopPhase.setAttribute('aria-label','Stop');phase.w.document.querySelector('form').append(stopPhase);await tick(phase,'PHASE',350);
 await finishPilot(phase,'PHASE');await leaseTick(phase,4000);ok(phase.w.sent.length===2,'observed generation phase transition with fresh final evidence');await finishPilot(phase,'PHASE');
 const paused=await seed("PAUSE");await finishPilot(paused,"PAUSE");await leaseTick(paused,5000);
 await dispatch({type:"pilotPause",chat:selectedPilot,explicit:true});await leaseTick(paused,10000);
 ok(paused.w.sent.length===1&&!(await pilotStatus()).active,"pause before due");
 const changed=await seed("CHANGE");const cr2=await finishPilot(changed,"CHANGE");
 cr2.m.p.textContent="transient";cr2.m.p.textContent="[[CM:READY:"+cr2.j.challenge+"]]";
 await Promise.resolve();await leaseTick(changed,10000);ok(changed.w.sent.length===1&&!(await pilotStatus()).active,"transient mutation veto");
 const structural=await seed("STRUCT");await finishPilot(structural,"STRUCT");const tmp=modern(structural,"SYNTH0000000000000000");tmp.turn.remove();await Promise.resolve();await leaseTick(structural,10000);ok(structural.w.sent.length===1&&!(await pilotStatus()).active,"transient new turn veto");
 const block=await seed("BLOCK");await finishPilot(block,"BLOCK");const bnode=block.w.document.createElement("div");bnode.setAttribute("data-testid","conversation-turn-error-message");block.w.document.body.append(bnode);bnode.remove();await Promise.resolve();await leaseTick(block,10000);ok(block.w.sent.length===1&&!(await pilotStatus()).active,"transient block veto");
 const stopAgain=await seed("STOPAGAIN");await finishPilot(stopAgain,"STOPAGAIN");const stp=stopAgain.w.document.createElement("button");stp.setAttribute("aria-label","Stop");stopAgain.w.document.querySelector("form").append(stp);stp.remove();await Promise.resolve();await leaseTick(stopAgain,10000);ok(stopAgain.w.sent.length===1&&!(await pilotStatus()).active,"transient stop veto");
 {
 const footerGone=await seed("FOOTGONE");const fg=await finishPilot(footerGone,"FOOTGONE"),copy=fg.m.turn.querySelector(".turn-action-controls button"),footerParent=copy.parentElement;copy.remove();await Promise.resolve();await leaseTick(footerGone,10000);ok(footerGone.w.sent.length===1&&(await pilotStatus()).status==='VERIFICANDO CONTINUIDAD',"temporary footer loss defers, does not send or cancel");
 ok(!(await dispatch({type:'listAlerts'})).entries.some(x=>x.chat==='FOOTGONE'),'temporary missing control not an intervention');
 footerParent.append(copy);await leaseTick(footerGone,5000);ok(footerGone.w.sent.length===2,'restored footer resumes exactly once');await finishPilot(footerGone,'FOOTGONE');await dispatch({type:'pilotPause',chat:'FOOTGONE',explicit:true});
 const cosmetic=await seed('CONTROLNOISE',{delayMs:4000,limit:1});const cn=await finishPilot(cosmetic,'CONTROLNOISE'),form=cosmetic.w.document.querySelector('form'),button=form.querySelector('button[type=submit]'),oldEditor=form.querySelector('textarea');
 button.setAttribute('aria-label','Enviar mensaje');button.disabled=true;button.disabled=false;oldEditor.setAttribute('aria-label','Nuevo nombre');oldEditor.id='temporary-editor';oldEditor.id='prompt-textarea';
 const tool=cosmetic.w.document.createElement('button');tool.type='button';tool.setAttribute('aria-label','Tools');form.append(tool);cosmetic.w.fixtureClick({isTrusted:true,type:'click',target:tool});
 const newEditor=oldEditor.cloneNode();oldEditor.replaceWith(newEditor);
 cn.m.turn.querySelector('.turn-action-controls button').setAttribute('title','Copy answer');await Promise.resolve();await drain();ok((await pilotStatus()).active,'harmless control attributes, non-send click and empty composer repaint do not cancel');await leaseTick(cosmetic,4000);ok(cosmetic.w.sent.length===2,'same confirmed turn continues after harmless control repaint');await finishPilot(cosmetic,'CONTROLNOISE');
 const busyHold=await seed('BUSYHOLD',{delayMs:4000,limit:1});await finishPilot(busyHold,'BUSYHOLD');const busy=busyHold.w.document.createElement('span');busy.setAttribute('aria-busy','true');busyHold.w.document.querySelector('form').append(busy);await leaseTick(busyHold,4000);ok(busyHold.w.sent.length===1&&(await pilotStatus()).status==='VERIFICANDO CONTINUIDAD','temporary busy control waits without sending');busy.remove();await leaseTick(busyHold,5000);ok(busyHold.w.sent.length===2,'idle restoration continues once');await finishPilot(busyHold,'BUSYHOLD');
 }
 const wait=await seed("WAIT");await finishPilot(wait,"WAIT","WAITING");
 await leaseTick(wait,10000);ok(wait.w.sent.length===1&&!(await pilotStatus()).active,"WAITING veto");
 // A stopped WAITING run can only restart with a new explicit, one-off seed.
 const prevToken=journal('WAIT').token;
 const intervention=CMF4.withContinuationProtocol('Apruebo la propuesta.');
 const continuation=await dispatch({type:'pilotStart',alias:'WAIT',chat:'WAIT',text:template,seedText:intervention,explicit:true,supervised:true,auto:{delayMs:4000,limit:1}});
 ok(continuation.report?.active&&journal('WAIT').token!==prevToken,'explicit restart after WAITING creates fresh session');
 ok(wait.w.sent.length===2&&wait.w.sent.at(-1)===CMF4.prompt({text:intervention,challenge:continuation.job.challenge}),'approval sent once');
 await finishPilot(wait,'WAIT');await leaseTick(wait,4000);
 ok(wait.w.sent.length===3&&wait.w.sent.at(-1)===CMF4.prompt({text:template,challenge:job('WAIT').challenge}),'next continuation returns to recurring message');
 await finishPilot(wait,'WAIT');ok((await pilotStatus('WAIT')).status==='PILOTO COMPLETADO','resumed session respects finite limit');
 const nofooter=await seed("NOFOOTER");const lateFooter=await finishPilot(nofooter,"NOFOOTER","READY",false);
 await leaseTick(nofooter,180000);ok(nofooter.w.sent.length===1&&(await pilotStatus()).status==="ESPERANDO CONTROL DE CIERRE","no footer no send even after 3 minutes");
 lateFooter.m.footer();await tick(nofooter,"NOFOOTER",350);await tick(nofooter,"NOFOOTER",2000);await drain();await leaseTick(nofooter,10000);ok(nofooter.w.sent.length===2,"late genuine footer enables only the scheduled continuation");await finishPilot(nofooter,"NOFOOTER");await dispatch({type:"pilotPause",chat:"NOFOOTER",explicit:true});
 const q=makeTab(++nextTab,"https://fixture.invalid/c/QUEUED");ok((await reg("QUEUED",q)).status==="REGISTRADA","register queued");
 const queued=dispatch({type:"pilotStart",alias:"QUEUED",chat:"QUEUED",text:template,explicit:true,supervised:true,auto:{delayMs:10000,limit:2}});selectedPilot="QUEUED";
 const stopQueued=dispatch({type:"pilotPause",chat:selectedPilot,explicit:true});
 await Promise.all([queued,stopQueued]);ok(q.w.sent.length===0&&!(await pilotStatus()).active,"pause vetoes queued start");
 const reserveRace=await seed("RESERVEP");await finishPilot(reserveRace,"RESERVEP");
 onWrite=async value=>{if(value['cmF7Pilot-RESERVEP']?.alias==="RESERVEP"&&value['cmF7Pilot-RESERVEP'].attempt===1){onWrite=null;await dispatch({type:"pilotPause",chat:selectedPilot,explicit:true});}};
 await leaseTick(reserveRace,10000);onWrite=null;
 ok(reserveRace.w.sent.length===1&&!(await pilotStatus()).active,"pause after reservation before injection");
 ok(journal().attempt===1&&local["cmF6PilotCancel-"+journal().token]===true,"reserved attempt cannot replay");
 const lost=await seed("LOST");await finishPilot(lost,"LOST");
 delete session['cmF7Session-LOST'];dispatch=boot();await leaseTick(lost,10000);
 ok(lost.w.sent.length===1&&!(await pilotStatus()).active,"browser session loss no continuation");
 const ma=await seed('MULTIA',{delayMs:4000,limit:1}),mb=await seed('MULTIB',{delayMs:7000,limit:2});
 await finishPilot(ma,'MULTIA');await finishPilot(mb,'MULTIB');
 ok((await pilotStatus('MULTIA')).active&&(await pilotStatus('MULTIB')).active,'two live sessions');
 await leaseTick(ma,3999);await leaseTick(mb,3999);ok(ma.w.sent.length===1&&mb.w.sent.length===1,'independent delays before A');
 await leaseTick(ma,1);ok(ma.w.sent.length===2&&mb.w.sent.length===1,'A only due');
 await finishPilot(ma,'MULTIA');ok((await pilotStatus('MULTIA')).status==='PILOTO COMPLETADO','A finite one continuation');
 await leaseTick(mb,3001);ok(mb.w.sent.length===2&&journal('MULTIB').attempt===1,'B due independently');
 await finishPilot(mb,'MULTIB');await dispatch({type:'pilotPauseAll',explicit:true});await leaseTick(mb,7000);
 ok(mb.w.sent.length===2&&!(await pilotStatus('MULTIB')).active,'global pause cancels B');
 const rc=await seed('RENAMED',{delayMs:4000,limit:1});await finishPilot(rc,'RENAMED');
 ok((await dispatch({type:'renameTarget',chat:'RENAMED',alias:'RENAMED',name:'Renamed chat',explicit:true})).status==='NOMBRE ACTUALIZADO','rename during countdown');
 await leaseTick(rc,4000);ok(rc.w.sent.length===2,'rename retains continuation association');
 await dispatch({type:'pilotPause',chat:'RENAMED',explicit:true});
 const pa=await seed('PAUSEA',{delayMs:4000,limit:1}),pb=await seed('PAUSEB',{delayMs:4000,limit:1});
 await finishPilot(pa,'PAUSEA');await finishPilot(pb,'PAUSEB');
 await dispatch({type:'pilotPause',chat:'PAUSEA',explicit:true});
 await leaseTick(pa,4000);await leaseTick(pb,4000);
 ok(pa.w.sent.length===1&&pb.w.sent.length===2,'individual pause isolates other live session');
 await finishPilot(pb,'PAUSEB');
 const ga=makeTab(++nextTab,'https://fixture.invalid/c/GLOBALA'),gb=makeTab(++nextTab,'https://fixture.invalid/c/GLOBALB');
 ok((await reg('GLOBALA',ga)).status==='REGISTRADA'&&(await reg('GLOBALB',gb)).status==='REGISTRADA','register two queued starts');
 const startGlobal=alias=>dispatch({type:'pilotStart',alias,chat:alias,text:template,explicit:true,supervised:true,auto:{delayMs:4000,limit:1}});
 await Promise.all([startGlobal('GLOBALA'),startGlobal('GLOBALB'),dispatch({type:'pilotPauseAll',explicit:true})]);
 ok(ga.w.sent.length===0&&gb.w.sent.length===0&&!(await pilotStatus('GLOBALA')).active&&!(await pilotStatus('GLOBALB')).active,'global pause vetoes two queued starts');
 const gr=await seed('GLOBALRES',{delayMs:4000,limit:2}),other=await seed('GLOBALOTHER',{delayMs:7000,limit:2});
 await finishPilot(gr,'GLOBALRES');await finishPilot(other,'GLOBALOTHER');
 onWrite=async value=>{if(value['cmF7Pilot-GLOBALRES']?.attempt===1){onWrite=null;await dispatch({type:'pilotPauseAll',explicit:true});}};
 await leaseTick(gr,4000);onWrite=null;await leaseTick(other,7000);
 ok(gr.w.sent.length===1&&other.w.sent.length===1,'global pause after reservation prevents both continuations');
 ok(!(await pilotStatus('GLOBALRES')).active&&!(await pilotStatus('GLOBALOTHER')).active,'global pause durable status');
 const da=await seed('DISCA',{delayMs:4000,limit:1}),db2=await seed('DISCB',{delayMs:4000,limit:1});
 await finishPilot(da,'DISCA');await finishPilot(db2,'DISCB');
 delete session['cmF7Session-DISCA'];dispatch=boot();
 await leaseTick(da,4000);await leaseTick(db2,4000);
 ok(da.w.sent.length===1&&db2.w.sent.length===2,'lost session capability does not cancel unrelated destination');
 await finishPilot(db2,'DISCB');
 const count=trace.length;ok((await dispatch({type:"auto",alias:"B",chat:"B"})).status==="ACCIÓN NO ADMITIDA"&&trace.length===count,"no generic autonomous path");
 ok(listener({type:"sendTarget"},{url:"https://fixture.invalid/c/B"},()=>{})===false,"sender check");
 // Actual native observer: migration revokes the held lease, which writes
 // STOP to the durable report. The already proven closure still carries its
 // original budget but never gains fresh send authority.
 const migrate=await seed("MIGRATIONSTOP",{delayMs:10000,limit:5,waitDelays:[60000,300000,600000]},CMF4.withProtocolV2('Continuá'));
 await finishPilot(migrate,"MIGRATIONSTOP","WAITING");await drain();
 const oldPilot=journal("MIGRATIONSTOP"),beforeMigration=migrate.w.sent.length;
 const checkpoint=await dispatch({type:"upgradePrepare",explicit:true});await drain();
 ok(checkpoint.checkpoint?.phase==="SEALED"&&checkpoint.checkpoint.rows.some(r=>r.chat==="MIGRATIONSTOP"&&r.state==="WAITING"&&r.stopConfirmed),"native migration captures closed waiting");
 ok(local["cm046-report-"+oldPilot.job].continuationFailure==="STOP"&&local["cmF6PilotCancel-"+oldPilot.token]===true,"native stop writes expected diagnostic and revokes authority");
 const recovered=await dispatch({type:"upgradeRelease",id:checkpoint.checkpoint.id,explicit:true});
 const credit=local.cmF4Preferences.MIGRATIONSTOP.handoffResume;
 ok(recovered.results?.some(r=>r.chat==="MIGRATIONSTOP"&&r.status==="CRÉDITO RECUPERADO")&&credit?.remaining===5&&credit.sourceState==="WAITING"&&credit.migrationReview===true,"intentional native stop preserves credit and requires current review");
 await leaseTick(migrate,600000);ok(migrate.w.sent.length===beforeMigration,"revoked native countdown cannot send after release");
 return n;
}
const get=n=>fs.readFileSync(path.join(__dirname,n),'utf8');
const src={profiles:get('profiles.js').replace('chatgpt\\.com','fixture\\.invalid'),engine:get('engine.js'),worker:get('lineage-contract.js')+'\n'+get('lineage-storage.js')+'\n'+get('tab-catalog.js')+'\n'+get('session-authority.js')+'\n'+get('worker.js')};
if(src.profiles.includes('chatgpt\\.com')||!src.profiles.includes('fixture\\.invalid'))throw Error('fixture isolation missing');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'cm-e13-native-'));
try{
 const input=path.join(dir,'fixture.html');
 const script='const src='+JSON.stringify(src).replace(/</g,'\\u003c')+';\n'+nativeFixture.toString()+'\nnativeFixture(src).then(n=>document.getElementById("result").textContent="PASS "+n+" native integration assertions").catch(e=>document.getElementById("result").textContent="FAIL "+(e.stack||e.message));';
 fs.writeFileSync(input,'<!doctype html><meta charset="utf-8"><body><pre id="result">PENDING</pre><script>'+script+'</script></body>');
 const browser=process.env.CHROME_BIN||process.env.CHROMIUM_BIN||'google-chrome';
 const run=spawnSync(browser,['--headless','--no-sandbox','--disable-dev-shm-usage','--disable-background-networking','--no-first-run','--disable-default-apps','--disable-sync','--user-data-dir='+path.join(dir,'profile'),'--dump-dom','--virtual-time-budget=30000',pathToFileURL(input).href],{encoding:'utf8',timeout:90000,maxBuffer:2*1024*1024});
 if(run.error)throw run.error;
 const out=run.stdout.match(/<pre id="result">([\s\S]*?)<\/pre>/);
 if(run.status!==0||!out||!/^PASS \d+ native integration assertions$/.test(out[1])){
   console.error(out?.[1]||'No fixture result',run.stderr?.slice(-2000));process.exitCode=1;
 }else console.log(out[1]);
}finally{fs.rmSync(dir,{recursive:true,force:true});}
