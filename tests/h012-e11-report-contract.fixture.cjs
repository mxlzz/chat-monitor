// Only synthetic events. No browser, DOM, GitHub client, or sender.
function runTests(){
  let count=0;
  const check=(b,m)=>{if(!b)throw Error(m);count++};
  const states=new Set(["READY","BLOCKED","WAITING","ERROR","COMPLETED","AUDIT_REQUIRED"]);
  const expected={alias:"A",session:"S1",turn:"T1",challenge:"SYNTH00000001",source:"fixture-repo",baseline:4};
  // A report is evidence of intent, never independently a transport acknowledgement.
  function evaluate(events,now=10){
    let active=false,report=null,terminal=false,invalid=false,last=-1,seenRev=expected.baseline,markerSeen=false;
    for(const e of events){
      if(!Number.isFinite(e.t)||e.t<last||e.t>now){invalid=true;break}
      last=e.t;
      if(e.alias!==expected.alias)continue;
      if(e.session!==expected.session||e.turn!==expected.turn){invalid=true;break}
      if(e.kind==="start"){
        if(active){invalid=true;break} active=true;
      }else if(["cancel","gap","restart","fault","source-failure"].includes(e.kind)){
        invalid=true;break;
      }else if(e.kind==="report"){
        if(!active||e.source!==expected.source||!e.authorized||e.challenge!==expected.challenge||
           !Number.isInteger(e.rev)||e.rev<=seenRev||!states.has(e.state)){invalid=true;break}
        seenRev=e.rev;report={state:e.state,t:e.t};if(e.state!=="READY"){invalid=true;break}
      }else if(e.kind==="marker"){
        // Synthetic control evidence, not a real extraction or a DOM selector.
        if(!active||markerSeen||e.challenge!==expected.challenge||e.count!==1||!e.newControl||
          !e.authorized||!states.has(e.state)){invalid=true;break}
        markerSeen=true;report={state:e.state,t:e.t};if(e.state!=="READY"){invalid=true;break}
      }else if(e.kind==="terminal"){
        if(!active||terminal||e.verified!==true||e.outcome!=="success"){invalid=true;break}
        terminal=true;
      }else if(e.kind==="idle"){
        // Visual idle is not the verified terminal event.
      }else{invalid=true;break}
    }
    const ready=!invalid&&active&&report?.state==="READY"&&now-report.t<=5;
    return {ready:!!ready,eligible:!!(ready&&terminal)};
  }
  const ev=(kind,t,fields={})=>({alias:expected.alias,session:expected.session,turn:expected.turn,kind,t,...fields});
  const start=ev("start",5),marker=ev("marker",8,{challenge:expected.challenge,count:1,newControl:true,authorized:true,state:"READY"}),report=ev("report",8,{challenge:expected.challenge,rev:5,source:expected.source,authorized:true,state:"READY"}),idle=ev("idle",9),terminal=ev("terminal",9,{verified:true,outcome:"success"});
  const cases=[
    ["new marker plus idle", [start,marker,idle],true,false],
    ["new marker and independent success", [start,marker,terminal],true,true],
    ["new report plus idle",[start,report,idle],true,false],
    ["new report and independent success",[start,report,terminal],true,true],
    ["old marker",[start,{...marker,newControl:false},terminal],false,false],
    ["duplicate marker",[start,{...marker,count:2},terminal],false,false],
    ["wrong challenge",[start,{...marker,challenge:"OLD"},terminal],false,false],
    ["old revision",[start,{...report,rev:4},terminal],false,false],
    ["wrong source",[start,{...report,source:"other"},terminal],false,false],
    ["wrong session",[start,{...marker,session:"S0"},terminal],false,false],
    ["wrong turn",[start,{...report,turn:"T0"},terminal],false,false],
    ["other chat",[start,{...marker,alias:"B"},terminal],false,false],
    ["untrusted control",[start,{...marker,authorized:false},terminal],false,false],
    ["blocked",[start,{...marker,state:"BLOCKED"},terminal],false,false],
    ["waiting",[start,{...report,state:"WAITING"},terminal],false,false],
    ["completion no READY",[start,terminal],false,false],
    ["marker before start",[{...marker,t:4},start,terminal],false,false],
    ["cancellation",[start,marker,terminal,ev("cancel",10)],false,false],
    ["failure",[start,marker,ev("fault",9)],false,false],
    ["gap",[start,report,ev("gap",9)],false,false],
    ["restart",[start,report,ev("restart",9)],false,false],
    ["source failure",[start,report,ev("source-failure",9)],false,false],
    ["no confirmed success",[start,marker,{...terminal,verified:false}],false,false],
    ["expired",[start,report,terminal],false,false,14],
    ["replay",[start,marker,{...marker,t:9}],false,false],
    ["later non-ready",[start,report,{...report,t:9,rev:6,state:"ERROR"}],false,false]
  ];
  for(const [name,events,ready,eligible,now] of cases){const a=evaluate(events,now);check(a.ready===ready,name+" readiness");check(a.eligible===eligible,name+" eligibility")}
  return {scenarios:cases.length,assertions:count};
}

if(typeof module!=="undefined"&&require.main===module)console.log(JSON.stringify(runTests()));
