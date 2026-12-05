// Pure offline fixture; no transport, host, DOM, storage, or network.
function createRegistry(){
  const rows=new Map(),seenOrders=new Set(),states=new Set(["READY","WAITING","BLOCKED","ERROR","COMPLETED","AUDIT_REQUIRED"]),alerts=new Set();
  const ident=(r,x)=>r&&r.chat===x.chat&&r.tab===x.tab&&r.document===x.document;
  const valid=x=>x&&[x.alias,x.chat,x.tab,x.document].every(v=>typeof v==="string"&&v.length>0);
  const bad=r=>r.interrupted!==false||r.gaps!==0||r.storageError!==false||r.ambiguous!==false||r.archived===true;
  const blocked=new Set(["WAITING","BLOCKED","ERROR","COMPLETED","AUDIT_REQUIRED"]);
  function bind(x){
    if(!valid(x)||rows.has(x.alias)||[...rows.values()].some(r=>r.chat===x.chat||r.tab===x.tab))return false;
    rows.set(x.alias,{...x,job:null,seenJobs:new Set(),last:null,historical:null,seq:-1,time:-1,pending:null,connected:true});return true;
  }
  function replace(x){
    const r=rows.get(x.alias);
    if(!valid(x)||!r||r.chat!==x.chat||r.tab!==x.tab||r.document===x.document)return false;
    r.document=x.document;r.job=null;r.last=null;r.seq=-1;r.time=-1;r.connected=true;
    return true;
  }
  function start(x){
    const r=rows.get(x.alias);
    if(!ident(r,x)||!r.connected||typeof x.job!=="string"||!x.job||r.seenJobs.has(x.job))return false;
    r.seenJobs.add(x.job);r.job=x.job;r.last=null;r.seq=-1;r.time=-1;return true;
  }
  function ingest(x,now){
    const r=rows.get(x.alias),p=x.report;
    if(!ident(r,x)||!r.connected||!r.job||r.job!==x.job||!p||!Number.isSafeInteger(x.seq)||x.seq<=r.seq||!Number.isFinite(x.time)||x.time<r.time||x.time>now||!Number.isFinite(now))return false;
    const marker=p.match===true&&p.ambiguous===false&&states.has(p.state)?p.state:"UNKNOWN";
    const cap=p.captured;
    const calm=p.active===false&&p.status==="RESULTADO GUARDADO"&&!bad(p)&&cap?.correlationCandidate===true&&cap.continuityUncertain===false&&cap.scope===true&&cap.stop===0&&cap.busy===0&&cap.block===0&&cap.match===true&&cap.ambiguous===false&&cap.state===marker&&p.observedGeneration===true&&p.observedStopDisappearance===true&&marker!=="UNKNOWN";
    const live=x.kind==="live"&&p.active===true&&!bad(p);
    const running=live&&p.observedGeneration===true&&p.observedStopDisappearance===false;
    const status=p.status==="SIN CONEXIÓN"?"DISCONNECTED":running?"GENERATING":calm?"FIN_APARENTE":live?"OBSERVING":"UNKNOWN";
    const receipt=p.receipt==="MARKER_RECEIVED"?"MARKER_RECEIVED":"UNKNOWN";
    const item={job:x.job,time:x.time,marker,status,receipt,terminal:"UNKNOWN",author:"UNKNOWN",autoEligible:false,live};
    r.seq=x.seq;r.time=x.time;r.last=item;
    if(calm)r.historical={...item};
    if(blocked.has(marker)&&marker!=="COMPLETED"&&!bad(p)&&(calm||live)){
      const key=JSON.stringify([x.alias,x.job,marker]);alerts.add(key);
    }
    return true;
  }
  function view(alias,now,maxAge){
    const r=rows.get(alias);if(!r)return null;
    const l=r.last,age=l&&Number.isFinite(now)&&now>=l.time?now-l.time:null;
    const fresh=age!==null&&Number.isFinite(maxAge)&&maxAge>=0&&age<=maxAge;
    return {alias,job:r.job,status:!r.connected?"DISCONNECTED":fresh?l.status:"UNKNOWN",marker:fresh&&r.connected?l.marker:"UNKNOWN",age,receipt:l?.receipt||"UNKNOWN",terminal:"UNKNOWN",autoEligible:false,historical:r.historical?{...r.historical}:null,pending:r.pending};
  }
  function disconnect(alias){const r=rows.get(alias);if(!r)return false;r.connected=false;r.last=null;r.job=null;return true;}
  // Inert simulation only: the caller supplies a fresh synthetic preflight.
  // No transport, command payload, clock, browser or host integration exists.
  function reserveManual(x){
    const r=rows.get(x.alias);
    if(!ident(r,x)||!r.connected||r.pending||typeof x.order!=="string"||!x.order||seenOrders.has(x.order)||x.explicit!==true||x.preflight!==true)return false;
    r.pending=x.order;seenOrders.add(x.order);return true;
  }
  function reconcile(x){
    const r=rows.get(x.alias);
    if(!ident(r,x)||!r.pending||r.pending!==x.order||x.humanVerified!==true)return false;
    r.pending=null;return true;
  }
  return {bind,replace,start,ingest,view,disconnect,reserveManual,reconcile,alerts:()=>[...alerts]};
}
function runTests(createRegistry){
  let n=0;const check=(x,m)=>{if(!x)throw Error(m);n++;};
  const a={alias:"A",chat:"CHAT-A",tab:"TAB-A",document:"DOC-A"},b={alias:"B",chat:"CHAT-B",tab:"TAB-B",document:"DOC-B"},c={alias:"C",chat:"CHAT-C",tab:"TAB-C",document:"DOC-C"};
  const safe={active:false,status:"RESULTADO GUARDADO",state:"READY",match:true,ambiguous:false,interrupted:false,gaps:0,storageError:false,observedGeneration:true,observedStopDisappearance:true,receipt:"MARKER_RECEIVED",author:"UNKNOWN",terminal:"UNKNOWN",maySend:false,captured:{state:"READY",match:true,ambiguous:false,scope:true,stop:0,busy:0,block:0,correlationCandidate:true,continuityUncertain:false}};
  const event=(x,job,seq,time,report,kind="live")=>({...x,job,seq,time,report,kind});
  const r=createRegistry();
  check(r.bind(a)&&r.bind(b)&&r.bind(c),"three targets");
  check(!r.bind({...b,alias:"D"}),"duplicate chat and tab");
  check(!r.bind({...c,alias:"D",chat:"OTHER"}),"duplicate tab");
  check(!r.bind({...c,alias:"D",tab:"OTHER"}),"duplicate chat");
  check(!r.bind({...a,chat:"OTHER",tab:"OTHER"}),"alias no overwrite");
  check(r.start({...a,job:"JA"})&&r.start({...b,job:"JB"})&&r.start({...c,job:"JC"}),"jobs");
  const gen={...safe,active:true,status:"OBSERVANDO",observedStopDisappearance:false,captured:null};
  check(r.ingest(event(a,"JA",1,1,gen),1),"generation ingest");
  check(r.view("A",1,10).status==="GENERATING","generation");
  check(r.view("B",1,10).status==="UNKNOWN","isolation");
  check(!r.ingest(event(a,"JB",2,2,safe),2),"wrong job");
  check(!r.ingest(event({...a,document:b.document},"JA",2,2,safe),2),"wrong document");
  check(!r.ingest(event({...a,chat:b.chat},"JA",2,2,safe),2),"wrong chat");
  check(!r.ingest(event(a,"JA",1,2,safe),2),"replay sequence");
  check(!r.ingest(event(a,"JA",2,3,safe),2),"future sample");
  check(r.ingest(event(a,"JA",2,2,safe),2),"capture");
  let v=r.view("A",2,10);check(v.status==="FIN_APARENTE"&&v.marker==="READY"&&v.receipt==="MARKER_RECEIVED","separate fields");
  check(v.terminal==="UNKNOWN"&&!v.autoEligible,"no autonomous eligibility");
  check(r.view("A",20,10).status==="UNKNOWN"&&r.view("A",20,10).historical.marker==="READY","stale live vs archive");
  check(r.view("A",0,10).status==="UNKNOWN","clock reversal");
  for(const [i,state] of ["WAITING","BLOCKED","ERROR","COMPLETED","AUDIT_REQUIRED"].entries()){
    const p={...safe,state,expectedMatch:false,captured:{...safe.captured,state}};
    check(r.ingest(event(b,"JB",i+1,i+2,p),i+2),"state "+state);
    check(r.view("B",i+2,10).marker===state&&!r.view("B",i+2,10).autoEligible,"preserve "+state);
  }
  check(r.alerts().length===4,"four intervention classes");
  check(r.ingest(event(b,"JB",6,7,{...safe,state:"WAITING",captured:{...safe.captured,state:"WAITING"}}),7),"repeat waiting");
  check(r.alerts().length===4,"dedup alerts");
  for(const [i,patch] of [{archived:true},{interrupted:true},{gaps:1},{storageError:true},{ambiguous:true},{captured:{...safe.captured,continuityUncertain:true}},{captured:{...safe.captured,state:"WAITING"}},{status:"DOCUMENTO O CHAT CAMBIÓ"},{captured:null},{author:"VERIFIED",terminal:"SUCCESS",maySend:true}].entries()){
    check(r.ingest(event(c,"JC",i+1,i+1,{...safe,...patch}),i+1),"variant ingest");
    const v=r.view("C",i+1,10);check(!v.autoEligible&&v.terminal==="UNKNOWN","no forged terminal");
    if(i<9)check(v.status!=="FIN_APARENTE","unsafe apparent finish");
  }
  check(r.ingest(event(c,"JC",11,11,{...gen,archived:true},"archive"),11),"archived active ingest");
  check(r.view("C",11,10).status==="UNKNOWN","archive not live");
  check(!r.reserveManual({...a,order:"O1",explicit:false,preflight:true}),"not implicit");
  check(!r.reserveManual({...a,order:"O1",explicit:true,preflight:false}),"no preflight");
  check(r.reserveManual({...a,order:"O1",explicit:true,preflight:true}),"explicit synthetic reservation independent of UNKNOWN terminal");
  check(!r.reserveManual({...a,order:"O2",explicit:true,preflight:true}),"pending");
  check(r.reserveManual({...b,order:"O2",explicit:true,preflight:true}),"independent destination");
  check(!r.reconcile({...a,order:"O1",humanVerified:false}),"no blind reconcile");
  const a2={...a,document:"DOC-A2"};check(r.replace(a2),"document replacement");
  check(r.view("A",12,10).status==="UNKNOWN"&&r.view("A",12,10).pending==="O1","preserve latch and archive");
  check(!r.ingest(event(a,"JA",3,12,safe),12),"old document");
  check(!r.start({...a2,job:"JA"}),"old job");
  check(!r.reconcile({...a,order:"O1",humanVerified:true}),"wrong document reconcile");
  check(r.reconcile({...a2,order:"O1",humanVerified:true}),"human reconciliation");
  check(!r.reserveManual({...a2,order:"O1",explicit:true,preflight:true}),"never replay order");
  check(r.start({...a2,job:"JA2"}),"new job");
  check(r.disconnect("B")&&r.view("B",12,10).status==="DISCONNECTED"&&r.view("B",12,10).pending==="O2","disconnect latch");
  check(!r.ingest(event(b,"JB",7,12,safe),12),"disconnected report");
  check(!r.reserveManual({...b,order:"O3",explicit:true,preflight:true}),"disconnected reservation");
  check(r.view("A",12,10).historical.status==="FIN_APARENTE","historical retained");
  return n;
}
console.log(runTests(createRegistry)+' assertions passed');
