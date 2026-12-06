function verify(createPolicy,createMulti,validAlias){
 let n=0,now=0;const ok=(v,m)=>{if(!v)throw Error(m);n++;};
 const p=createPolicy({clock:()=>now,verifyTerminal:e=>e.fixtureToken==='terminal',verifyPreflight:e=>e.fixtureToken==='preflight'});
 const m=createMulti({policy:p,validAlias});
 const a={chat:'SYNTH-A',document:'DOC-A',job:'TURN-A'},b={chat:'SYNTH-B',document:'DOC-B',job:'TURN-B'};
 const ca={message:'  Continuá A  ',delayMs:100,limit:2,preflightMaxAgeMs:10},cb={...ca,message:'Continuá B',delayMs:300,limit:3};
 const good={status:'RESULTADO GUARDADO',active:false,state:'READY',match:true,ambiguous:false,interrupted:false,gaps:0,storageError:false,observedGeneration:true,observedStopDisappearance:true,earlyMarker:false,captured:{state:'READY',match:true,ambiguous:false,correlationCandidate:true,continuityUncertain:false,scope:true,stop:0,block:0,busy:0}};
 const ready=e=>{ok(m.observe({...e,seq:1,at:now,report:good,kind:'live'}),'observe');ok(m.terminal({...e,at:now,outcome:'success',fixtureToken:'terminal'}),'terminal');};
 const proof=e=>({...e,at:now,idle:true,draftEmpty:true,blocked:false,fixtureToken:'preflight'});
 ok(!m.register({...a,alias:'Investigación A',cfg:ca},false),'explicit registration');
 ok(m.register({...a,alias:'Investigación A',cfg:ca},true),'A');
 ok(m.register({...b,alias:'Investigación B',cfg:cb},true),'B');
 ok(!m.register({...a,alias:'Otro',cfg:cb},true),'duplicate identity');
 ok(!m.rename(a.chat,'Investigación B',true),'duplicate alias');
 ok(!m.rename(a.chat,'A\nB',true),'control name');
 ok(!m.configure(a.chat,{...ca,delayMs:Infinity},true),'infinite delay');
 ok(!m.configure(a.chat,{...ca,limit:0},true),'zero limit');
 ok(!m.configure(a.chat,{...ca,limit:1.5},true),'fractional limit');
 ok(!m.configure(a.chat,{...ca,delayMs:2147483648},true),'native timer overflow');
 ok(m.begin(a)&&m.begin(b)&&m.arm(a.chat,true)&&m.arm(b.chat,true),'two sessions');
 ready(a);ready(b);
 ok(m.view(a.chat).due===100&&m.view(b.chat).due===300,'independent settings');
 ok(m.rename(a.chat,'Proyecto A nuevo',true)&&m.view(a.chat).due===100&&m.view(a.chat).cfg.message===ca.message,'rename preserves live session');
 now=100;ok(m.reserve(a.chat,proof({...a,chat:b.chat}))===null,'cross-chat proof rejected');
 // Invalid cross-chat preflight intentionally invalidates A; begin a fresh turn.
 const a2={...a,job:'TURN-A2'};ok(m.begin(a2)&&m.arm(a.chat,true),'explicit new A');ready(a2);
 now=200;const x=m.reserve(a.chat,proof(a2));ok(x?.chat===a.chat&&x.message===ca.message&&x.kind==='RESERVATION_ONLY','A exact reservation');
 ok(m.reserve(a.chat,proof(a2))===null,'dedup');ok(m.reserve(b.chat,proof(b))===null,'B not due');
 ok(m.settle(a.chat,x.key,'verified'),'settle A');
 const a3={...a,job:'TURN-A3'};ok(m.begin(a3),'A next turn');ready(a3);
 ok(m.pause(a.chat),'pause A');now=300;const y=m.reserve(b.chat,proof(b));ok(y?.chat===b.chat&&y.message===cb.message&&m.view(b.chat).remaining===2,'B unaffected');
 ok(m.reserve(a.chat,proof(a3))===null,'paused A');
 ok(m.settle(b.chat,y.key,'uncertain'),'uncertain B');ok(m.rename(b.chat,'Proyecto B nuevo',true)&&m.view(b.chat).pending===y.key,'rename does not erase uncertainty');
 ok(m.configure(b.chat,{...cb,limit:5},true)&&!m.arm(b.chat,true),'edit cannot clear reservation');
 m.restart();ok(!m.view(b.chat).connected&&m.view(b.chat).pending===y.key,'restart preserves latch in policy memory');
 ok(m.rebind({...b,document:'DOC-B2'},true)&&!m.arm(b.chat,true),'rebind no replay');
 ok(m.reconcile(b.chat,y.key,true)&&!m.view(b.chat).armed,'manual reconciliation');
 ok(m.rebind({...a,document:'DOC-A2'},true),'A rebind');
 const a4={...a,document:'DOC-A2',job:'TURN-A4'},b2={...b,document:'DOC-B2',job:'TURN-B2'};
 ok(m.begin(a4)&&m.begin(b2)&&m.arm(a.chat,true)&&m.arm(b.chat,true),'new opt-in');ready(a4);ready(b2);
 m.pauseAll();m.resumeAll();now=700;ok(m.reserve(a.chat,proof(a4))===null&&m.reserve(b.chat,proof(b2))===null,'global pause no replay');
 ok(m.view(b.chat).cfg.limit===5,'settings retained');return n;
}
if(typeof require==='function'&&typeof module!=='undefined'&&require.main===module){
 const {createContinuationPolicy}=require('./continuation-policy.cjs'),{createMultiConfig}=require('./multi-config.cjs');
 const fs=require('node:fs'),path=require('node:path'),g={};
 new Function('globalThis',fs.readFileSync(path.join(__dirname,'../edge-e13-pilot/profiles.js'),'utf8'))(g);
 console.log(verify(createContinuationPolicy,createMultiConfig,g.CMF4.validAlias)+' multi-config assertions passed');
}
