// Independent policy checks; no browser, host or transport.
function verifyPolicy(create){
 let n=0;const ok=(v,m)=>{if(!v)throw Error(m);n++;};
 let now=0;
 const A={alias:"A",chat:"SYNTH-A",document:"DOC-A",job:"TURN-A"},B={alias:"B",chat:"SYNTH-B",document:"DOC-B",job:"TURN-B"};
 const cfg={message:"  Continuá\n",delayMs:100,limit:2,preflightMaxAgeMs:10};
 const good={status:"RESULTADO GUARDADO",active:false,state:"READY",match:true,ambiguous:false,interrupted:false,gaps:0,storageError:false,observedGeneration:true,observedStopDisappearance:true,earlyMarker:false,terminal:"UNKNOWN",maySend:false,captured:{state:"READY",match:true,ambiguous:false,correlationCandidate:true,continuityUncertain:false,scope:true,stop:0,block:0,busy:0}};
 const snap=(e,seq=1,report=good,kind="live")=>({...e,seq,at:now,report,kind});
 const term=e=>({...e,at:now,outcome:"success",fixtureToken:"terminal"});
 const proof=e=>({...e,at:now,idle:true,draftEmpty:true,blocked:false,fixtureToken:"preflight"});
 const make=()=>create({clock:()=>now,verifyTerminal:e=>e.fixtureToken==="terminal",verifyPreflight:e=>e.fixtureToken==="preflight"});
 const setup=(p,e=A)=>{ok(p.register(e),"register");ok(p.begin(e),"begin");ok(p.arm(e.alias,cfg,true),"arm");};
 let p=create({clock:()=>now});setup(p);ok(p.observe(snap(A)),"real 0.4.8-compatible report");
 ok(!p.terminal({...term(A),verified:true}),"no terminal adapter by default");
 now=500;ok(p.reserve("A",proof(A))===null&&p.view("A").terminal==="UNKNOWN","no default automatic authority");
 now=0;p=make();setup(p,A);setup(p,B);
 ok(p.observe(snap(A,1,{...good,terminal:"SUCCESS",maySend:true})),"report accepted");
 ok(p.view("A").due===null&&p.view("A").terminal==="UNKNOWN","forged report terminal ignored");
 ok(!p.terminal({...term(A),fixtureToken:"untrusted"}),"terminal verifier");
 ok(p.terminal(term(A))&&p.view("A").due===100,"delay from both signals");
 now=99;ok(p.reserve("A",proof(A))===null,"delay");
 now=100;const first=p.reserve("A",proof(A));ok(first?.kind==="RESERVATION_ONLY"&&first.message===cfg.message&&first.alias==="A","exact reservation");
 ok(p.reserve("A",proof(A))===null&&p.reserve("B",proof(B))===null,"dedup and isolation");
 ok(p.settle("A",first.key,"verified"),"verified synthetic delivery");
 const a2={...A,job:"TURN-A2"};ok(p.begin(a2)&&p.view("A").remaining===1,"next turn budget retained");
 ok(!p.observe(snap(A,2)),"old turn rejected");ok(p.terminal(term(a2)),"terminal first");
 ok(p.observe(snap(a2))&&p.view("A").due===200,"order independent");
 now=200;const second=p.reserve("A",proof(a2));ok(second&&p.view("A").remaining===0,"second reservation");
 ok(p.settle("A",second.key,"uncertain"),"uncertain holds latch");ok(!p.begin({...A,job:"TURN-A3"})&&!p.arm("A",cfg,true),"no retry or new arm while uncertain");
 p.restart();ok(p.view("A").pending===second.key&&!p.view("A").connected,"restart invalidates and preserves in-memory latch");
 ok(p.rebind({...A,document:"DOC-A2"},true)&&p.view("A").pending===second.key,"document rebind does not clear latch");
 ok(!p.reconcile("A",second.key,false)&&p.reconcile("A",second.key,true)&&!p.view("A").armed,"human reconciliation no rearm");
 for(const [label,patch,kind] of [["waiting",{state:"WAITING"},"live"],["blocked",{state:"BLOCKED"},"live"],["gap",{gaps:1},"live"],["archive",{},"archive"],["interrupted",{interrupted:true},"live"],["reopened",{active:true},"live"],["missing marker",{match:false,state:"UNKNOWN"},"live"]]){
   now=0;const x=make();setup(x);ok(x.observe(snap(A))&&x.terminal(term(A)),"positive baseline "+label);now=50;ok(x.observe(snap(A,2,{...good,...patch},kind)),"invalidate "+label);now=200;ok(x.reserve("A",proof(A))===null&&!x.view("A").armed,"no reservation "+label);
 }
 now=0;p=make();setup(p);p.observe(snap(A));p.terminal(term(A));now=100;
 ok(p.reserve("A",{...proof(A),draftEmpty:false})===null&&!p.view("A").armed,"preflight draft");
 now=0;p=make();setup(p);p.observe(snap(A));p.terminal(term(A));now=100;
 ok(p.human("A")&&p.reserve("A",proof(A))===null,"human at deadline");
 ok(p.arm("A",cfg,true)&&p.view("A").invalidated,"rearm only future turn");
 ok(p.observe(snap(A,2))&&!p.terminal(term(A)),"cannot revive canceled turn with fresh sequence");
 now=300;ok(p.reserve("A",proof(A))===null,"no canceled turn replay");
 const a3={...A,job:"AFTER-HUMAN"};ok(p.begin(a3)&&!p.view("A").invalidated,"new turn clears invalidation");
 ok(p.observe(snap(a3))&&p.terminal(term(a3)),"new turn accepts evidence");
 now=400;ok(p.reserve("A",proof(a3))?.job==="AFTER-HUMAN","new turn only");
 now=0;p=make();setup(p,A);setup(p,B);p.observe(snap(A));p.terminal(term(A));p.observe(snap(B));p.terminal(term(B));p.pause("A");now=100;
 ok(p.reserve("A",proof(A))===null&&p.reserve("B",proof(B))?.alias==="B","per chat pause");
 now=0;p=make();setup(p);p.observe(snap(A));p.terminal(term(A));p.pauseAll();p.resumeAll();now=100;
 ok(p.reserve("A",proof(A))===null&&!p.view("A").armed,"global pause no rearm");
 now=0;p=make();setup(p);p.observe(snap(A));p.terminal(term(A));now=111;
 ok(p.reserve("A",{...proof(A),at:100})===null,"preflight stale");
 now=0;p=make();setup(p);p.observe(snap(A));p.terminal(term(A));p.disconnect("A");now=100;ok(p.reserve("A",proof(A))===null,"disconnect");
 return n;
}
const {createContinuationPolicy}=require('./continuation-policy.cjs');console.log(verifyPolicy(createContinuationPolicy)+' continuation policy assertions passed');
