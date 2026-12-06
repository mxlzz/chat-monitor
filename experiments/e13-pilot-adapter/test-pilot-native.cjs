// Native DOM / actual worker and engine JS; Chrome extension APIs, URL, time and tab identity simulated.
// Fixture-only cycle with a synthetic success oracle; no manifest or real ChatGPT.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawnSync}=require('node:child_process'),{pathToFileURL}=require('node:url');
async function nativeFixture(src){
 let n=0;const ok=(v,m)=>{if(!v)throw Error(m);n++;};
 const local={},session={},clone=x=>x===undefined?undefined:structuredClone(x);
 const area=store=>({get:async k=>({[k]:clone(store[k])}),set:async v=>Object.assign(store,clone(v)),remove:async k=>{delete store[k];}});
 const db=area(local),tabs=new Map(),trace=[];
 let nextDoc=0;
 function makeTab(id,url){
   const iframe=document.createElement("iframe");iframe.style.cssText="width:450px;height:300px";document.body.append(iframe);
   const w=iframe.contentWindow,d=w.document;
   d.open();d.write('<!doctype html><html><body><main></main><form><textarea id="prompt-textarea"></textarea><button type="submit" aria-label="Send">Send</button></form></body></html>');d.close();
   w.loc={href:url};w.clock=0;w.sent=[];w.chrome={storage:{local:db}};
   // Capture the actual engine's DOM click listener solely to simulate trusted input.
   // No trusted event is forged on any real site; this is a fixture callback test.
   const nativeAdd=d.addEventListener.bind(d),nativeRemove=d.removeEventListener.bind(d);
   d.addEventListener=(type,fn,...rest)=>{if(type==="click")w.fixtureClick=fn;return nativeAdd(type,fn,...rest);};
   d.removeEventListener=(type,fn,...rest)=>{if(type==="click"&&w.fixtureClick===fn)w.fixtureClick=null;return nativeRemove(type,fn,...rest);};
   d.querySelector("form").addEventListener("submit",ev=>{
     ev.preventDefault();const ed=d.querySelector("textarea");w.sent.push(ed.value);ed.value="";
     const stop=d.createElement("button");stop.type="button";stop.setAttribute("aria-label","Stop");stop.id="stop";stop.textContent="Stop";d.querySelector("form").append(stop);
   });
   const tab={id,url,active:true,doc:"DOC"+(++nextDoc),iframe,w};tabs.set(id,tab);return tab;
 }
 const a=makeTab(1,"https://fixture.invalid/c/A"),b=makeTab(2,"https://fixture.invalid/g/P/c/B"),c=makeTab(3,"https://fixture.invalid/c/C");
 let listener;
 const g={};new Function("globalThis","crypto",src.profiles)(g,crypto);const CMF4=g.CMF4;
 const chrome={storage:{local:db,session:area(session)},tabs:{get:async id=>{const t=tabs.get(id);if(!t)throw Error("closed");return {id:t.id,url:t.url,active:t.active};}},runtime:{getURL:p=>"chrome-extension://fixture/"+p,onMessage:{addListener:f=>listener=f}},scripting:{executeScript:async spec=>{
   const t=tabs.get(spec.target.tabId);if(!t||spec.target.documentIds&&!spec.target.documentIds.includes(t.doc))throw Error("stale doc");const w=t.w;
   if(spec.files){new w.Function("location","performance","navigator","setInterval","clearInterval",src.profiles+"\n"+src.engine)(w.loc,{now:()=>w.clock},{onLine:true},()=>1,()=>{});return [{documentId:t.doc,frameId:0}];}
   if(spec.args.length===1)return [{documentId:t.doc,frameId:0,result:w.loc.href===spec.args[0]}];
   const [action,url,job]=spec.args;if(action==="start")trace.push({tab:t.id,job:job.id});
   const result=await w.CMF5Engine.run(action,url,job);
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

 // Fixture-only bridge: never use an archived report as a live observation.
 const m={exports:{}};new Function("module",src.policy)(m);
 const cm={exports:{}};new Function("module",src.controller)(cm);
 const {createFixtureCycle}=cm.exports;
 let now=0,serial=0;const scheduled=new Map(),durable={};let failStore=false,persistHook=null,beforeClick=null;
 const timers={set:(fn,ms)=>{const id=++serial;scheduled.set(id,{fn,due:now+ms});return id;},clear:id=>scheduled.delete(id)};
 const store={get:async k=>(await db.get(k))[k],set:async(k,v)=>{if(failStore)throw Error("storage");await db.set({[k]:v});durable[k]=clone(v);if(persistHook)await persistHook(k,v);}};
 const tracked=new Map();
 const bind=(alias,t,j)=>({alias,chat:alias,document:t.doc,url:t.url,job:j.id});
 function snapshot(b,ownWrite=false){
  const x=tracked.get(b.alias),t=x?.t,doc=t?.w.document;if(!t||!tabs.has(t.id))return {connected:false};
  const held=t.w.fixtureHold;if(held?.job===x.job.id&&!held.lease.check())x.continuous=false;
  const current=x.job;
  const binding=bind(b.alias,t,current);
  // The fixture explicitly records success/failure independently of UI controls.
  const outcome=x.outcome;
  const turn=x.turn,main=doc.querySelector("main");
  const stable=!!turn&&turn.isConnected&&main.lastElementChild===turn&&!!turn.querySelector(".turn-action-controls button")&&turn.querySelector("p")?.textContent==="[[CM:READY:"+current.challenge+"]]";
  return {binding,connected:t.doc===b.document&&t.w.loc.href===b.url,continuous:x.continuous,
    idle:!doc.querySelector("#stop"),blocked:!!doc.querySelector("[data-testid='conversation-turn-error-message']")||x.blocked,
    draftEmpty:ownWrite||doc.querySelector("textarea").value==="",
    revision:stable?x.rev:-1,outcome};
 }
 const io={
  snapshot,
  watch(b,changed){
   const x=tracked.get(b.alias),t=x.t,held=t.w.fixtureHold;
   if(!held||held.job!==b.job||!held.lease.check()){changed();return ()=>{};}
   return held.lease.watch(why=>{if(why!=='CONSUMED')changed();});
  },
  async read(b){const x=tracked.get(b.alias);if(!x)return null;
   const report=await x.t.w.CMF5Engine.run("read",x.t.url,x.job);
   return {...snapshot(b),report};},
  async send(r,guard){
   const x=tracked.get(r.alias),t=x.t;
   // Private synthetic harness hook, called immediately before the native fixture click.
   // This is NOT an exposed worker action, and it does not run on any real site.
   t.w.fixtureBeforeClick=()=>{if(beforeClick)beforeClick();return guard();};
   let out;try{out=await send(r.alias,r.message);}finally{t.w.fixtureBeforeClick=null;}
   if(!out?.job||!out.report?.active)return null;
   x.job=out.job;x.outcome="generating";x.turn=null;x.rev++;
   return {binding:bind(r.alias,t,x.job),report:out.report};
  }
 };
 const makeController=()=>createFixtureCycle({clock:()=>now,timers,store,io,createPolicy:m.exports.createContinuationPolicy});
 let ctl=makeController();
 const cfg={message:"  Continuá {{CM_NONCE}}  ",delayMs:300,limit:2,preflightMaxAgeMs:0};
 async function advance(ms){
  const dest=now+ms;
  for(;;){const entry=[...scheduled].sort((a,b)=>a[1].due-b[1].due)[0];if(!entry||entry[1].due>dest)break;
   now=entry[1].due;scheduled.delete(entry[0]);await entry[1].fn();}
  now=dest;
 }
 let counter=5;
 async function seed(alias){
  const t=makeTab(++counter,"https://fixture.invalid/c/"+alias);ok((await reg(alias,t)).status==="REGISTRADA","register "+alias);
  const out=await send(alias,"seed {{CM_NONCE}}");ok(out.report.active&&out.report.observedGeneration,"initial generation "+alias);
  tracked.set(alias,{t,job:out.job,outcome:"generating",turn:null,rev:0,continuous:true,blocked:false});
  return bind(alias,t,out.job);
 }
 async function finish(alias,outcome="success",state="READY"){
  const x=tracked.get(alias),t=x.t,mark=modern(t,x.job.challenge);mark.p.textContent="[[CM:"+state+":"+x.job.challenge+"]]";
  await tick(t,alias,350);end(t);mark.footer();x.turn=mark.turn;x.outcome=outcome;x.rev++;
  await tick(t,alias,350);const r=await tick(t,alias,2000);
  ok(!r.active&&r.captured?.closeSignal?.candidate===true,"new close signal "+alias);
  return r;
 }
 const first=await seed("F");
 ok(!(await ctl.arm({...first,url:"https://chatgpt.com/c/F"},cfg,true)),"real host refused");
 ok(!(await ctl.arm(first,cfg,false)),"no opt in");
 ok(await ctl.arm(first,cfg,true),"explicit arm");
 await advance(200);ok(tracked.get("F").t.w.sent.length===1,"no send while generating");
 await finish("F");await advance(100);ok(ctl.view("F").due===now+300,"delay starts at confirmed observation");
 await advance(299);ok(tracked.get("F").t.w.sent.length===1,"delay respected");
 await advance(1);ok(tracked.get("F").t.w.sent.length===2,"first continuation");
 ok(durable["cycle-fixture-F"].state==="AWAITING_RECEIPT","durable receipt pending");
 ok(tracked.get("F").t.w.sent.at(-1)==="  Continuá "+tracked.get("F").job.challenge+"  ","exact template");
 await Promise.all([ctl.pump("F"),ctl.pump("F")]);ok(tracked.get("F").t.w.sent.length===2,"concurrent pump no duplicate");
 await finish("F");await advance(100);await advance(300);
 ok(tracked.get("F").t.w.sent.length===3,"second continuation");
 await finish("F");await advance(100);await advance(1000);
 ok(tracked.get("F").t.w.sent.length===3&&ctl.view("F").reason==="LIMIT","finite limit");
 ok(durable["cycle-fixture-F"].state==="SETTLED","receipt settled");
 const cases=[
  ["G","silent-error",async()=>{},"NO_CONFIRMED_READY"],
  ["H","pause",async()=>{},"NO_CONFIRMED_READY"],
  ["I","success",async a=>ctl.human(a),"HUMAN"],
  ["J","success",async a=>ctl.pause(a),"PAUSED"],
  ["K","success",async a=>{tracked.get(a).t.doc="CHANGED";},"CONTEXT_LOST"],
  ["L","success",async a=>{tracked.get(a).t.w.document.querySelector("textarea").value="draft";},"INTERVENTION_DURING_DELAY"],
  ["M","success",async a=>{tracked.get(a).blocked=true;},"NO_CONFIRMED_READY"],
  ["N","success",async a=>{tracked.get(a).turn.querySelector(".turn-action-controls").remove();},"INTERVENTION_DURING_DELAY"],
  ["O","success",async a=>{tracked.get(a).continuous=false;},"CONTEXT_LOST"]
 ];
 for(const [alias,outcome,change,reason] of cases){
  const b=await seed(alias);ok(await ctl.arm(b,cfg,true),"arm "+alias);await finish(alias,outcome);await advance(100);await change(alias);await advance(500);
  ok(tracked.get(alias).t.w.sent.length===1&&ctl.view(alias).invalid&&(ctl.view(alias).reason===reason||["INTERVENTION_DURING_DELAY","CONTEXT_LOST"].includes(ctl.view(alias).reason)),"reject "+alias+" "+ctl.view(alias).reason);
 }
 // Transient DOM change and trusted human input must cancel even when state is restored.
 const trans=await seed("TRANS");ok(await ctl.arm(trans,cfg,true),"arm transient");await finish("TRANS");await advance(100);
 const tx=tracked.get("TRANS"),p0=tx.turn.querySelector("p"),txt=p0.textContent;p0.textContent="changed";p0.textContent=txt;
 await Promise.resolve();await advance(500);
 ok(tx.t.w.sent.length===1&&ctl.view("TRANS").reason==="INTERVENTION_DURING_DELAY","transient mutation cancels");
 ok(!tx.t.w.fixtureHold.lease.view().valid,"held reference invalidated");
 const hm=await seed("INPUT");ok(await ctl.arm(hm,cfg,true),"arm human input");await finish("INPUT");await advance(100);
 const ht=tracked.get("INPUT").t;ht.w.document.querySelector("textarea").dispatchEvent(new ht.w.Event("input",{bubbles:true}));
 ok(!ctl.view("INPUT").invalid,"untrusted input does not cancel");
 ht.w.dispatchEvent(new ht.w.Event("offline"));await advance(500);
 ok(ht.w.sent.length===1&&ctl.view("INPUT").reason==="INTERVENTION_DURING_DELAY","offline invalidates held reference");
 // No gap: mutate and restore after capture but before the first controller pump.
 const gap=await seed("HANDOFF");ok(await ctl.arm(gap,cfg,true),"arm handoff");await finish("HANDOFF");
 const gx=tracked.get("HANDOFF"),gh=gx.t.w.fixtureHold;ok(gh?.job===gx.job.id&&gh.lease.view().valid,"hold created synchronously at capture");
 const pp=gx.turn.querySelector("p"),oldText=pp.textContent;pp.textContent="transient";pp.textContent=oldText;
 await advance(100);await advance(500);
 ok(gx.t.w.sent.length===1&&!gh.lease.view().valid&&ctl.view("HANDOFF").invalid,"capture-to-countdown mutation veto");
 const sleep=await seed("SLEEP");ok(await ctl.arm(sleep,cfg,true),"arm sleep");await finish("SLEEP");await advance(100);
 const sl=tracked.get("SLEEP");sl.t.w.clock+=3000;await advance(500);
 ok(sl.t.w.sent.length===1&&sl.t.w.fixtureHold.lease.view().reason==="GAP","suspension gap veto");
 const wait=await seed("W");ok(await ctl.arm(wait,cfg,true),"arm waiting");await finish("W","success","WAITING");await advance(500);
 ok(tracked.get("W").t.w.sent.length===1,"WAITING never continues");
 const race=await seed("R");ok(await ctl.arm(race,cfg,true),"arm race");await finish("R");await advance(100);
 beforeClick=()=>ctl.human("R");await advance(300);beforeClick=null;
 ok(tracked.get("R").t.w.sent.length===1&&ctl.view("R").reason==="HUMAN","race at actual fixture click cancels");
 ok(durable["cycle-fixture-R"].state==="RESERVED","race reserve persists");
 const ioFail=await seed("S");ok(await ctl.arm(ioFail,cfg,true),"arm storage failure");await finish("S");await advance(100);failStore=true;await advance(300);failStore=false;
 ok(tracked.get("S").t.w.sent.length===1&&ctl.view("S").reason==="ERROR","storage failure no click");
 const p=await seed("P");ok(await ctl.arm(p,cfg,true),"arm pause after persist");await finish("P");await advance(100);
 persistHook=async(k,v)=>{if(k==="cycle-fixture-P"&&v.state==="RESERVED")ctl.pause("P");};await advance(300);persistHook=null;
 ok(tracked.get("P").t.w.sent.length===1&&durable["cycle-fixture-P"].state==="RESERVED","pause during durable reserve no click");
 const restart=await seed("T");ok(await ctl.arm(restart,cfg,true),"arm restart");await finish("T");await advance(400);
 ok(tracked.get("T").t.w.sent.length===2&&durable["cycle-fixture-T"].state==="AWAITING_RECEIPT","in-flight durable");
 ctl.shutdown();ctl=makeController();await advance(1000);
 ok(tracked.get("T").t.w.sent.length===2,"restart no catchup");
 ok(!(await ctl.arm(bind("T",tracked.get("T").t,tracked.get("T").job),cfg,true)),"uncertain restart cannot rearm");
 const rec=durable["cycle-fixture-T"];
 ok(!(await ctl.reconcile("T",rec.key,false)),"no implicit reconciliation");
 ok(!(await ctl.reconcile("T","wrong",true)),"no wrong reservation reconciliation");
 ok(await ctl.reconcile("T",rec.key,true)&&durable["cycle-fixture-T"].state==="RECONCILED","explicit reconciliation preserves record");
 ok(!(await ctl.arm(bind("T",tracked.get("T").t,tracked.get("T").job),cfg,true)),"reconciled next job cannot replay");
 await finish("T");const fresh=await send("T","new explicit {{CM_NONCE}}");ok(fresh.report.active,"new explicit job after review");
 const tr=tracked.get("T");tr.job=fresh.job;tr.outcome="generating";tr.turn=null;tr.rev++;
 ok(await ctl.arm(bind("T",tr.t,tr.job),cfg,true),"new job can arm after reconciliation");ctl.pause("T");
 const stale=await seed("STALE");await finish("STALE");ok(!(await ctl.arm(stale,cfg,true)),"no arm from already closed report");
 const x=await seed("X"),y=await seed("Y");ok(await ctl.arm(x,cfg,true)&&await ctl.arm(y,cfg,true),"two destinations armed");
 await finish("X");await finish("Y");await advance(100);ctl.pauseAll();await advance(500);
 ok(tracked.get("X").t.w.sent.length===1&&tracked.get("Y").t.w.sent.length===1,"global pause");
 ok((await dispatch({type:"auto",alias:"F",chat:"F"})).status==="ACCIÓN NO ADMITIDA","no production message surface");
 return n;
}
const get=n=>fs.readFileSync(path.join(__dirname,'../edge-e13-terminal',n),'utf8');
const actual=get('profiles.js');const isolated=actual.replace(" function route(raw){if(typeof raw!=='string')return null;const m=raw.match(/^https:\\/\\/chatgpt\\.com\\/(?:g\\/[A-Za-z0-9_-]+\\/)?c\\/([A-Za-z0-9_-]+)\\/?(?:[?#][^\\s]*)?$/);return m?{chat:m[1]}:null;}"," function route(raw){if(typeof raw!=='string')return null;const m=raw.match(/^https:\\/\\/fixture\\.invalid\\/(?:g\\/[A-Za-z0-9_-]+\\/)?c\\/([A-Za-z0-9_-]+)\\/?$/);return m?{chat:m[1]}:null;}");if(actual===isolated)throw Error('Fixture isolation failed');const {buildPilotEngine}=require('./build-pilot.cjs');const engine=buildPilotEngine(get('engine.js'),fs.readFileSync(path.join(__dirname,'pilot-hold.js'),'utf8'));const src={profiles:isolated,engine,worker:get('worker.js'),policy:fs.readFileSync(path.join(__dirname,'../e13-functional-core-offline/continuation-policy.cjs'),'utf8'),controller:fs.readFileSync(path.join(__dirname,'../e13-cycle-fixture/cycle-fixture.cjs'),'utf8')};
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'cm-e13-native-'));
try{
 const input=path.join(dir,'fixture.html');
 const script='const src='+JSON.stringify(src).replace(/</g,'\\u003c')+';\n'+nativeFixture.toString()+'\nnativeFixture(src).then(n=>document.getElementById("result").textContent="PASS "+n+" native integration assertions").catch(e=>document.getElementById("result").textContent="FAIL "+(e.stack||e.message));';
 fs.writeFileSync(input,'<!doctype html><meta charset="utf-8"><body><pre id="result">PENDING</pre><script>'+script+'</script></body>');
 const browser=process.env.CHROME_BIN||process.env.CHROMIUM_BIN||'google-chrome';
 const run=spawnSync(browser,['--headless','--no-sandbox','--disable-dev-shm-usage','--disable-background-networking','--no-first-run','--disable-default-apps','--disable-sync','--user-data-dir='+path.join(dir,'profile'),'--dump-dom','--virtual-time-budget=30000',pathToFileURL(input).href],{encoding:'utf8',timeout:30000,maxBuffer:2*1024*1024});
 if(run.error)throw run.error;
 const out=run.stdout.match(/<pre id="result">([\s\S]*?)<\/pre>/);
 if(run.status!==0||!out||!/^PASS \d+ native integration assertions$/.test(out[1])){
   console.error(out?.[1]||'No fixture result',run.stderr?.slice(-2000));process.exitCode=1;
 }else console.log(out[1]);
}finally{fs.rmSync(dir,{recursive:true,force:true});}
