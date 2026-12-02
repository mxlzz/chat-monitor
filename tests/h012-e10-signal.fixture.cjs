// Synthetic observations only. No browser API, network, conversation data, or transport.
function runFixture(){
  const binding={alias:"A",session:"fixture-session",document:"doc-A",turn:"turn-1"};
  // Test units, not proposed production timing.
  const MAX_GAP=2, MAX_AGE=6, STABLE=1;
  const allowedReport=new Set(["READY","WAITING","BLOCKED","ERROR","COMPLETED","AUDIT_REQUIRED"]);
  const event=(kind,t,fields={})=>({...binding,kind,t,...fields});
  const start=(t=0)=>event("sample",t,{ui:"generating"});
  const idle=t=>event("sample",t,{ui:"idle"});
  const ready=(t=1,revision=11,fields={})=>event("report",t,{state:"READY",revision,authorized:true,...fields});
  const terminal=(t=2,fields={})=>event("terminal",t,{outcome:"success",verified:true,...fields});
  const fault=(kind,t)=>event(kind,t);
  function evaluate(events,now){
    let last=-1,lastSample=null,started=false,broken=false,ui="unknown",idleSince=null,
      report=null,revision=10,finish=null;
    for(const e of events){
      if(!Number.isFinite(e.t)||e.t<last||e.t>now){broken=true;break}
      last=e.t;
      if(e.alias!==binding.alias)continue; // other destinations cannot supply evidence
      if(e.session!==binding.session||e.document!==binding.document||e.turn!==binding.turn){broken=true;break}
      if(["disconnect","reload","source-error","restart","intervention","gap"].includes(e.kind)){broken=true;break}
      if(e.kind==="sample"){
        if(lastSample!==null&&e.t-lastSample>MAX_GAP){broken=true;break}
        lastSample=e.t;
        if(e.ui==="generating"){
          if(idleSince!==null||finish!==null){broken=true;break} // reopened/ambiguous generation
          started=true;idleSince=null;
        }else if(e.ui==="idle"){
          if(!started){broken=true;break}
          if(idleSince===null)idleSince=e.t;
        }else{broken=true;break} // pause/error/quota/etc
        ui=e.ui;
      }else if(e.kind==="report"){
        if(!started||e.authorized!==true||!Number.isInteger(e.revision)||!allowedReport.has(e.state)){
          broken=true;break;
        }
        if(e.revision<=revision){
          // Exact replay of latest observation is harmless, never refreshes age.
          if(report&&e.revision===revision&&e.state===report.state)continue;
          broken=true;break;
        }
        revision=e.revision;
        report={state:e.state,at:e.t};
        if(e.state!=="READY"){broken=true;break}
      }else if(e.kind==="terminal"){
        // Independently supplied by fixture truth source, not inferred from idle.
        if(!started||e.verified!==true||e.outcome!=="success"||finish!==null||
          lastSample===null||e.t-lastSample>MAX_GAP){broken=true;break}
        finish=e.t;
      }else{broken=true;break}
    }
    const candidate=!broken&&started&&ui==="idle"&&lastSample!==null&&now-lastSample<=MAX_GAP&&
      idleSince!==null&&lastSample-idleSince>=STABLE&&report?.state==="READY"&&now-report.at<=MAX_AGE;
    return {heuristic:!!candidate,strict:!!(candidate&&finish!==null&&now-finish<=MAX_AGE)};
  }
  const good=[start(),ready(),idle(2),terminal(),idle(3)];
  const cases=[
    ["READY before confirmed finish",good,3,true,true],
    ["finish before READY",[start(),idle(1),terminal(1),idle(2),ready(3)],3,true,true],
    ["READY early, still generating",[start(),ready(),start(2)],2,false,false],
    ["finish without READY",[start(),idle(1),terminal(1),idle(2)],2,false,false],
    ["READY without start",[ready(0),idle(1),terminal(1),idle(2)],2,false,false],
    ["stale revision",[start(),ready(1,10),idle(2),terminal(),idle(3)],3,false,false],
    ["other turn report",[start(),ready(1,11,{turn:"turn-old"}),idle(2),terminal(),idle(3)],3,false,false],
    ["other alias report",[start(),ready(1,11,{alias:"B"}),idle(2),terminal(),idle(3)],3,false,false],
    ["unauthorized report",[start(),ready(1,11,{authorized:false}),idle(2),terminal(),idle(3)],3,false,false],
    ["explicit tool pause",[start(),ready(),event("sample",2,{ui:"tool-pause"}),idle(3),idle(4)],4,false,false],
    ["explicit error",[start(),ready(),event("sample",2,{ui:"error"}),idle(3),idle(4)],4,false,false],
    ["quota",[start(),ready(),event("sample",2,{ui:"quota"}),idle(3),idle(4)],4,false,false],
    ["approval",[start(),ready(),event("sample",2,{ui:"approval"}),idle(3),idle(4)],4,false,false],
    ["cancelled terminal",[start(),ready(),idle(2),terminal(2,{outcome:"cancelled"}),idle(3)],3,false,false],
    ["unverified terminal",[start(),ready(),idle(2),terminal(2,{verified:false}),idle(3)],3,false,false],
    ["wrong document",[start(),ready(),event("sample",2,{ui:"idle",document:"doc-new"}),idle(3)],3,false,false],
    ["wrong session",[start(),ready(1,11,{session:"other"}),idle(2),terminal(),idle(3)],3,false,false],
    ["observation gap",[start(),ready(),idle(4),terminal(4),idle(5)],5,false,false],
    ["disconnect",[...good,fault("disconnect",4)],4,false,false],
    ["reload",[...good,fault("reload",4)],4,false,false],
    ["restart",[...good,fault("restart",4)],4,false,false],
    ["report source error",[...good,fault("source-error",4)],4,false,false],
    ["manual intervention",[...good,fault("intervention",4)],4,false,false],
    ["generation reopens",[...good,start(4)],4,false,false],
    ["new WAITING report",[...good,ready(4,12,{state:"WAITING"})],4,false,false],
    ["new COMPLETED report",[...good,ready(4,12,{state:"COMPLETED"})],4,false,false],
    ["out of order clock",[...good,idle(2)],3,false,false],
    ["expired observation",good,6,false,false],
    ["duplicate READY no age refresh",[...good,idle(4),idle(5),idle(6),ready(7),idle(7),idle(8)],8,false,false],
    ["same revision conflicting state",[...good,ready(4,11,{state:"ERROR"})],4,false,false],
    ["duplicate terminal ambiguous",[...good,terminal(4)],4,false,false],
    ["other destination isolated",[...good,event("report",4,{alias:"B",state:"ERROR",revision:99})],4,true,true],
    ["no stable idle sample",[start(),ready(),idle(2),terminal()],2,false,false],
    ["terminal from other turn",[start(),ready(),idle(2),terminal(2,{turn:"turn-old"}),idle(3)],3,false,false],
    ["real finish not independently observed",[start(),ready(),idle(2),idle(3)],3,true,false],
    ["hidden tool pause mimics idle",[start(),ready(),idle(2),idle(3)],3,false,false],
    ["silent failure mimics idle",[start(),ready(),idle(2),idle(3)],3,false,false],
    ["cancelled generation mimics idle",[start(),ready(),idle(2),idle(3)],3,false,false],
  ];
  const stats={heuristic:{tp:0,fp:0,tn:0,fn:0},strict:{tp:0,fp:0,tn:0,fn:0}};
  const results=[];
  for(const [name,events,now,truth,expectedStrict] of cases){
    const result=evaluate(events,now);
    if(result.strict!==expectedStrict)throw Error("strict regression: "+name);
    if(result.strict&&!truth)throw Error("strict false positive: "+name);
    for(const method of ["heuristic","strict"]){
      const k=result[method]?(truth?"tp":"fp"):(truth?"fn":"tn");
      stats[method][k]++;
    }
    results.push({name,truth,...result});
  }
  const indistinguishable=cases.slice(-4).map(c=>JSON.stringify(c[1]));
  if(!indistinguishable.every(x=>x===indistinguishable[0]))throw Error("ambiguous traces not identical");
  if(stats.heuristic.fp!==3||stats.strict.fp!==0||stats.strict.fn!==1)throw Error("unexpected confusion matrix");
  return {cases:cases.length,stats,results};
}

if(typeof module!=="undefined"&&require.main===module){console.log(JSON.stringify(runFixture(),null,2));}
