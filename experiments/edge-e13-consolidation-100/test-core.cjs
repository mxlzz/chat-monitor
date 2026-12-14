// Test actual offline candidate worker and profile functions; DOM injection mocked.
async function verify(profiles,engine,worker,previousWorker){
 let n=0;const ok=(v,m)=>{if(!v)throw Error(m);n++};
 const clone=x=>x===undefined?undefined:JSON.parse(JSON.stringify(x)),local={},session={};
 let ctr=0;
 const fakeGlobal={};
 new Function("globalThis","crypto",profiles)(fakeGlobal,{getRandomValues:a=>{a.fill(++ctr);return a;}});
 const CMF4=fakeGlobal.CMF4;
 const lineageGlobal={};new Function('globalThis',worker.slice(0,worker.indexOf('})();')+5))(lineageGlobal);const CMLineageTest=lineageGlobal.CMLineage;
 ok(CMF4.route("https://chatgpt.com/c/synthetic")===null,"real host forbidden");
 ok(CMF4.successorAlias('Investigación de prueba',['Investigación de prueba'])==='Investigación de prueba (2)','first successor human name');
 ok(CMF4.successorAlias('Investigación de prueba (2)',['Investigación de prueba (3)'])==='Investigación de prueba (4)','increment and skip collision');
 ok(CMF4.successorAlias('Fase 2026',[])==='Fase 2026 (2)','natural digits preserved');
 ok(CMF4.successorAlias('Fase (1)',[])==='Fase (1) (2)','ordinary parentheses preserved');

 {
 const a={chat:'A',job:'J1',signature:'SIG',kind:'INTERVENCION',reason:'RESULTADO GUARDADO'},q={chat:'A',job:'J1',signature:'SIG',source:'manual-local',severity:'normal'};
 const f=(entries,records,mode='critical')=>CMF4.notificationEntries(entries,records,mode);
 ok(f([a],[q]).length===0&&f([a],[q],'all').length===1,'only exact normal intervention muted in critical mode');
 ok(f([a],[{...q,archived:true}]).length===1,'archived classification does not hide live alert');
 for(const patch of [{chat:'B'},{job:'J2'},{signature:'OLD'},{severity:'critical'},{severity:'unknown'},{source:'other'}])ok(f([a],[{...q,...patch}]).length===1,'unverified normal classification never mutes');
 ok(f([a],[q,{...q,severity:'critical'}]).length===1,'mixed severity remains notified');
 for(const kind of ['ERROR','BLOCKED','AUDIT_REQUIRED','REVIEW','DISCONNECTED','LIMIT','COMPLETED','RECOVERING'])ok(f([{...a,kind}],[q]).length===1,'operational alert retained '+kind);
 ok(f([{...a,reason:'WAITING_ESCALATED'}],[q]).length===1,'escalated waiting retained');
 ok(f([{...a,kind:'INTERVENCION_CRITICA'}],[q]).length===1,'critical declaration cannot be muted by local normal record');
 ok(f([a],[]).length===1,'normal declaration alone does not suppress alert');
 ok(f([a],[]).length===1&&f([a],[q],'invalid').length===1,'unknown or invalid preference defaults safe');
 }

 ok(CMF4.route("https://fixture.invalid/g/P/c/B").chat==="B","fixture project");
 ok(CMF4.route("https://fixture.invalid.evil/c/A")===null,"wrong origin");
 ok(CMF4.prompt({text:"  Continuá\nAhora  ",challenge:"SYNTH0"})==="  Continuá\nAhora  ","exact text");
 ok(CMF4.prompt({text:"state {{CM_NONCE}}",challenge:"SYNTH0"})==="state SYNTH0","explicit placeholder only");
 const v2=CMF4.withProtocolV2("  Continuá  ");ok(CMF4.protocolVersion(v2)===2&&CMF4.cleanMessage(v2)==="  Continuá  "&&CMF4.withProtocolV2(v2)===v2,"v2 round trip exact");ok(CMF4.cleanMessage(CMF4.withContinuationProtocol("old"))==="old","generated legacy suffix migrates");
 // Historical templates are reproduced from their actual source constants in a separate compatibility fixture.
 ok(CMF4.templateInfo(v2).revision==='compact-self-contained','new revision independent of wire version');
 for(const tag of ['INTERVENCION','INTERVENCION_CRITICA']){
  ok(CMF4.knownState(tag)&&CMF4.v2States.includes(tag)&&CMF4.canonical(tag)===tag,'intervention marker exact '+tag);
  ok(!CMF4.nextPolicy({protocolVersion:2,delayMs:1000},tag).allow,'classification never grants automatic send '+tag);
  const row={registered:true,pending:0,report:{state:tag,match:true,correlated:true,delivery:'MARKER_RECEIVED'}};
  ok(CMF4.presentation(row).key==='attention'&&CMF4.rowActions(row).resolve,'manual resolver retained '+tag);
 }
 ok(CMF4.interventionSeverity('INTERVENCION')==='normal'&&CMF4.interventionSeverity('INTERVENCION_CRITICA')==='critical'&&CMF4.interventionSeverity('UNKNOWN')==='unknown','classification exact');
 ok(v2.includes('INTERVENCION=')&&v2.includes('INTERVENCION_CRITICA=')&&CMF4.v2States.length===5&&!v2.includes('INTERVENCION_NORMAL'),'new full prompt classifies');
 const oldCompact='Continuá'+v2.slice(v2.indexOf('\n\nCM:')).replace('INTERVENCION=consulta rutinaria dentro de delegación vigente; INTERVENCION_CRITICA=decisión humana, nuevo permiso, riesgo, bloqueo o duda; si ya podés continuar, usá CONTINUAR;','INTERVENCION=acción o decisión humana necesaria;');
 ok(CMF4.cleanMessage(oldCompact)==='Continuá'&&CMF4.protocolVersion(oldCompact)===2&&CMF4.matchesReplyProtocol(oldCompact,'Continuá'),'historical compact accepted');

 ok(CMF4.sessionMessage(v2,0)===v2&&CMF4.sessionMessage(v2,1)===v2&&CMF4.sessionMessage(v2,10)===v2,'one self-contained envelope');
 const periodic={every:3,message:'  Auditoría sintética  '},autoPeriodic={delayMs:1234,limit:8,periodic},pp={message:v2,protocolVersion:2,periodic,lastPeriodicAttempt:0};
 ok(CMF4.validAuto(autoPeriodic)&&CMF4.copyAuto(autoPeriodic).periodic.message===periodic.message,'periodic validation and exact text');
 ok(CMF4.periodicFields('','anything')===null&&CMF4.validAuto({...autoPeriodic,periodic:null}),'disabled and backward compatible');
 for(const x of [{every:0,message:'a'},{every:1.5,message:'a'},{every:2,message:' '},{every:2,message:'[[CM:READY:{{CM_NONCE}}]]'}])ok(!CMF4.validAuto({...autoPeriodic,periodic:x}),'invalid periodic rule');
 ok(!CMF4.continuation(pp,'READY',2).periodic&&CMF4.continuation(pp,'READY',3).periodic,'third continuation replaced');
 ok(CMF4.cleanMessage(CMF4.continuation(pp,'READY',3).text)===periodic.message,'exact replacement text');
 ok(!CMF4.continuation(pp,'WAITING',3).periodic&&CMF4.cleanMessage(CMF4.continuation(pp,'WAITING',3).text)==='  Continuá  ','waiting habitual');
 ok(CMF4.continuation(pp,'READY',4).periodic&&!CMF4.continuation({...pp,lastPeriodicAttempt:4},'READY',6).periodic&&CMF4.continuation({...pp,lastPeriodicAttempt:4},'READY',7).periodic,'defer and reset cadence');
 ok(!CMF4.continuation({...pp,periodic:null},'READY',3).periodic,'disabled remains habitual');
 ok(CMF4.projects.inheritedSettings({message:'Continuá',auto:autoPeriodic}).auto.periodic.every===3,'inherit periodic setting');
 const minimal=CMF4.withProtocolV2('Normal','minimal');ok(CMF4.fullV2Template(minimal)&&CMF4.sessionMessage(minimal,1)===minimal&&minimal.length<v2.length,'explicit minimal survives normalization');
 ok(CMF4.matchesReplyProtocol(minimal,'Normal')&&!CMF4.matchesReplyProtocol(minimal,'Other'),'minimal same exact reply proof');
 const multi={delayMs:1234,limit:10,periodic:{every:2,message:'A'},periodicRules:[{every:3,message:'B'}],instructionMode:'minimal'};
 ok(JSON.stringify(CMF4.copyAuto(multi))===JSON.stringify(multi),'multi settings exact copy');
 const multiPlan=CMF4.planSession({text:'Normal',auto:multi});ok(multiPlan.fields.text===minimal&&multiPlan.fields.auto.periodicRules[0].message==='B','planner persists rules and mode');
 const sequence={message:minimal,protocolVersion:2,periodic:multi.periodic,periodicRules:multi.periodicRules,lastPeriodicAttempt:0,lastPeriodicRules:[0]};
 const first=CMF4.continuation(sequence,'READY',2);ok(CMF4.cleanMessage(first.text)==='A'&&first.patch.lastPeriodicAttempt===2&&first.patch.lastPeriodicRules[0]===0,'independent cadence primary');
 const collision=CMF4.continuation({...sequence,lastPeriodicAttempt:4,lastPeriodicRules:[3]},'READY',6);ok(CMF4.cleanMessage(collision.text)==='A\n\nB'&&collision.patch.lastPeriodicAttempt===6&&collision.patch.lastPeriodicRules[0]===6&&CMF4.sessionMessage(collision.text,6)===collision.text,'collision single text and both clocks');
 const waiting=CMF4.continuation(sequence,'WAITING',6);ok(!waiting.periodic&&Object.keys(waiting.patch).length===0,'waiting keeps both clocks');
 let off=false;try{CMF4.planSession({text:'Normal',auto:{...multi,instructionMode:'off'}});}catch{off=true;}ok(off,'off never starts automatic');
 ok(!CMF4.validAuto({...multi,periodicRules:[{every:0,message:'bad'}]}),'invalid additional rule rejected');
 const customWait={delayMs:1234,limit:10,protocolVersion:2,waitDelays:[60000,300000,600000]};
 ok(CMF4.validAuto(customWait)&&JSON.stringify(CMF4.copyAuto(customWait).waitDelays)==='[60000,300000,600000]','custom waiting copied');
 ok(CMF4.nextPolicy({...customWait,waitStreak:2},'WAITING').delayMs===600000&&CMF4.nextPolicy({...customWait,waitStreak:3},'WAITING').reason==='WAITING_ESCALATED','third wait ten minutes then fourth intervention');
 ok(CMF4.nextPolicy({...customWait,waitStreak:3},'READY').streak===0&&!CMF4.nextPolicy({...customWait,waitStreak:0,waitDelays:[]},'WAITING').allow,'custom reset and immediate intervention');
 ok(!CMF4.validAuto({...customWait,waitDelays:[-1]})&&!CMF4.validAuto({...customWait,waitDelays:[NaN]}),'invalid waits rejected');
 const pol=(streak,state,version=2)=>CMF4.nextPolicy({delayMs:1234,waitStreak:streak,protocolVersion:version},state);
 ok(pol(0,"WAITING").delayMs===60000&&pol(0,"WAITING").streak===1,"first waiting");ok(pol(1,"WAITING").delayMs===300000&&pol(1,"WAITING").streak===2,"second waiting");ok(!pol(2,"WAITING").allow&&pol(2,"WAITING").reason==="WAITING_ESCALATED","third intervention");ok(pol(2,"READY").delayMs===1234&&pol(2,"READY").streak===0,"ready restores");ok(!pol(0,"WAITING",1).allow&&!pol(0,"INTERVENCION").allow&&!pol(0,"COMPLETED").allow&&!pol(0,"UNKNOWN").allow,"legacy waiting and non-ready stop");
 ok(CMF4.presentation({registered:true,session:{active:true,temporaryWait:true,waitStreak:1,status:"ESPERA DE 60 S"}}).label==="Espera temporal","waiting projection");
 ok(CMF4.presentation({registered:true,session:{reason:"WAITING_ESCALATED"}}).key==="attention","third visible intervention");
 ok(CMF4.presentation({registered:false,session:{},report:{storedActive:true,observedGeneration:true}}).key==="attention","historical not running after lost registration");
 ok(CMF4.presentation({registered:true,session:{reason:"LIMIT"}}).key==="paused","budget not completed");
 ok(CMF4.connectionLost({status:'PILOTO DETENIDO O SESIÓN PERDIDA'})&&CMF4.presentation({registered:true,session:{reason:'CONTINUATION_OFFLINE'}}).label==='Revisar conexión','historic binding does not mask connection loss');
 ok(CMF4.presentation({registered:true,session:{reason:'RECONNECTED'},report:{state:'WAITING',match:true,correlated:true,delivery:'MARKER_RECEIVED'}}).key==='paused','reconnected temporary waiting requires explicit resume, not approval');
 ok(CMF4.presentation({registered:true,session:{},report:{state:"COMPLETED",match:true,correlated:true,delivery:"MARKER_RECEIVED"}}).key==="finished","completed marker");
 {
 const initialEnvelope=CMF4.sessionMessage(v2,0),shortEnvelope=CMF4.sessionMessage(v2,1),reminderEnvelope=CMF4.sessionMessage(v2,10);
 ok(!initialEnvelope.includes('AGENTS.md')&&initialEnvelope.includes('condición temporal')&&initialEnvelope.includes('decisión humana'),'no unsolicited administration, all states defined');
 ok([initialEnvelope,shortEnvelope,reminderEnvelope].every(x=>CMF4.cleanMessage(x)==="  Continuá  "&&CMF4.protocolVersion(x)===2&&CMF4.fullV2Template(x)),'all envelopes preserve exact message and wire version');
 ok(initialEnvelope===shortEnvelope&&shortEnvelope===reminderEnvelope&&CMF4.sessionMessage(v2,20)===v2,'same instructions at every attempt');
 ok((v2.match(/\{\{CM_NONCE\}\}/g)||[]).length===1,'one nonce');
 const params={text:'  Normal  ',seed:'  Decision  ',auto:{delayMs:1234,limit:5,periodic:{every:2,message:'Audit'}}};
 const plan=CMF4.planSession(params);ok(plan.kind==='pilotStart'&&plan.total===6&&CMF4.cleanMessage(plan.fields.seedText)==='  Decision  '&&CMF4.cleanMessage(plan.fields.text)==='  Normal  ','new session exact seed and recurrence');
 const bal=(remaining)=>({id:'SYNTH_BALANCE',status:'available',remaining});
 for(const n of [1,2,7]){const x=CMF4.planSession({...params,balance:bal(n)});ok(x.total===n&&x.fields.handoffId==='SYNTH_BALANCE'&&x.budget==='balance'&&x.kind===(n===1?'sendTarget':'pilotStart'),'explicit balance count '+n);ok(n===1?CMF4.cleanMessage(x.fields.text)==='  Decision  ':x.fields.auto.limit===n-1&&x.fields.auto.periodic.every===2,'balance payload '+n);}
 ok(CMF4.planSession({...params,balance:bal(3),mode:'new'}).total===6,'explicit independent new budget');
 ok(CMF4.planSession({...params,balance:{...bal(3),status:'reserved'}}).budget==='new','reserved not credit');
 let invalid=false;try{CMF4.planSession({...params,balance:bal(0),mode:'balance'});}catch{invalid=true;}ok(invalid,'zero cannot spend receipt');
 ok(CMF4.prompt({text:shortEnvelope,challenge:'SYNTH0000000000000001'}).includes('[[CM:ESTADO:SYNTH0000000000000001]]')&&!CMF4.prompt({text:shortEnvelope,challenge:'SYNTH0000000000000001'}).includes('{{CM_NONCE}}'),'turn nonce remains explicit');
 ok(CMF4.sessionMessage(CMF4.withContinuationProtocol('legacy'),0)===CMF4.withContinuationProtocol('legacy')&&CMF4.sessionMessage(CMF4.withContinuationProtocol('legacy'),1)===CMF4.withContinuationProtocol('legacy'),'legacy unchanged');
 }
 const calm={scope:true,stop:0,block:0,busy:0};
 ok(CMF4.endCandidate(calm,{match:false},true,true),"finish apparent without marker");
 ok(!CMF4.endCandidate(calm,{match:false},false,false),"idle alone not finish");
 ok(!CMF4.endCandidate({...calm,busy:1},{match:true},true,true),"busy");
 ok(!CMF4.endCandidate({...calm,block:1},{match:true},true,true),"block");
 ok(!CMF4.endCandidate({...calm,stop:1},{match:true},true,true),"stop");
 ok(!CMF4.endCandidate({...calm,scope:false},{match:true},true,true),"missing scope");
 ok(engine.includes("const calm=endCandidate(c,m,seen,disappeared);")&&engine.includes("FIN APARENTE SIN MARCADOR"),"actual engine uses classification");
 ok(engine.includes("terminal:'UNKNOWN',maySend:false"),"terminal remains unknown");
 const tabs=new Map([[1,{id:1,url:"https://fixture.invalid/c/A",active:true,doc:"D1"}],[2,{id:2,url:"https://fixture.invalid/g/P/c/B",active:true,doc:"D2"}],[3,{id:3,url:"https://fixture.invalid/c/C",active:true,doc:"D3"}],[4,{id:4,url:"https://chatgpt.com/c/X",active:true,doc:"D4"}],[5,{id:5,url:"https://fixture.invalid/c/A",active:true,doc:"D5"}]]);
 let failPilotLease=false,failSessionRename=false,failRollback=false,failProjectWrite=false,failDiagnosticWrite=false,localReads=0,sessionReads=0;
 const area=store=>({get:async k=>{if(store===local)localReads++;else sessionReads++;return k===null?clone(store):Array.isArray(k)?Object.fromEntries(k.filter(x=>Object.hasOwn(store,x)).map(x=>[x,clone(store[x])])):({[k]:clone(store[k])});},set:async v=>{
 if(store===session&&failPilotLease&&Object.keys(v).some(k=>k.startsWith('cmF7Session-'))){failPilotLease=false;throw Error('synthetic lease write failure');}
 if(store===session&&failSessionRename&&Object.hasOwn(v,'cmF4Targets')){failSessionRename=false;throw Error('synthetic session write failure');}
 if(store===local&&failDiagnosticWrite&&Object.hasOwn(v,'cmTechnicalLogV1')){failDiagnosticWrite=false;throw Error('synthetic diagnostic write failure');}
 if(store===local&&failRollback&&Object.hasOwn(v,'cmF4Preferences')&&Object.hasOwn(v.cmF4Preferences,'Rollback name')){failRollback=false;throw Error('synthetic rollback failure');}
 if(store===local&&failProjectWrite&&Object.hasOwn(v,'cmF8Projects')&&Object.hasOwn(v,'cmF4Preferences')){failProjectWrite=false;throw Error('synthetic local write failure');}
 Object.assign(store,clone(v));},remove:async k=>{delete store[k];}});
 let listener,permissionRemoved,commandListener,notificationButton,queryFailure=false,contextFailure=false,contexts=[],expireProbe=false,permission=false;const starts=[],running=new Map(),notices=[],focusedTabs=[],focusedWindows=[],createdTabs=[],reviewWindows=[];
 const chrome={commands:{onCommand:{addListener:f=>commandListener=f}},permissions:{contains:async()=>permission,onRemoved:{addListener:f=>permissionRemoved=f}},notifications:{create:async(id,o)=>{notices.push({id,o});},getPermissionLevel:async()=> 'granted',onClicked:{addListener:()=>{}},onButtonClicked:{addListener:f=>notificationButton=f}},storage:{local:area(local),session:area(session)},tabs:{get:async id=>{const t=tabs.get(id);if(!t)throw Error("closed");return clone(t);},query:async()=>{if(queryFailure)throw Error('query failure');return [...tabs.values()].map(clone);},update:async(id,o)=>{focusedTabs.push({id,o});return clone(tabs.get(id));},create:async o=>{createdTabs.push(o);if(o.url==='chrome-extension://fixture/monitor.html?panel=1'){const t={id:1000,url:o.url,windowId:4};tabs.set(t.id,t);return clone(t);}return {id:100};}},windows:{update:async(id,o)=>{focusedWindows.push({id,o});},create:async o=>{reviewWindows.push(o);return {id:100+reviewWindows.length};},get:async id=>({id})},runtime:{getContexts:async()=>{if(contextFailure)throw Error('context failure');return clone(contexts);},getURL:p=>"chrome-extension://fixture/"+p,onMessage:{addListener:f=>listener=f}},scripting:{executeScript:async spec=>{
   const t=tabs.get(spec.target.tabId);if(!t||t.denied||spec.target.documentIds&&!spec.target.documentIds.includes(t.doc))throw Error("stale doc or permission denied");
   if(t.unresponsive)return new Promise(()=>{});if(spec.files)return [{documentId:t.doc,frameId:0}];
   if(spec.args.length===1){if(t.failNextProbe){t.failNextProbe=false;throw Error('synthetic probe failed before reservation');}return [{documentId:t.doc,frameId:0,result:CMF4.sameChat(spec.args[0],t.url)}];}
   const [action,url,j]=spec.args;if(!CMF4.sameChat(url,t.url))throw Error("url");
   let r;if(action==="start"){starts.push({tab:t.id,job:j.id,doc:t.doc,text:j.mode==="send"?CMF4.prompt(j):null});ok(local["cm046-report-"+j.id].delivery===(j.mode==="send"?"RESERVED":"MANUAL"),"durable reservation before injection");r={status:"OBSERVANDO",active:true,delivery:j.mode==="send"?"GENERATION_OBSERVED":"MANUAL",terminal:"UNKNOWN",maySend:false};running.set(j.id,r);local["cm046-report-"+j.id]=clone(r);}
   else if(action==="read"){if(t.readFailure)throw Error("synthetic read failure");r=t.readWrongRoute?{status:"DESTINO NO ADMITIDO",active:false}:running.get(j.id)||{status:"SIN OBSERVACIÓN VIVA",active:false};}
   else if(action==='pilotRead'){if(t.failAfterPilotRead)t.failNextProbe=true;r={valid:true,due:!t.pilotNotDue,report:clone(running.get(j.id))};}
   else if(action==="pilotStop")r={active:false,status:"PILOTO DETENIDO"};
   else if(action==="stop"){if(t.stopFailure)throw Error("synthetic stop failure");if(t.stopWrongRoute)return [{documentId:t.doc,frameId:0,result:{status:"DESTINO NO ADMITIDO",active:false}}];r={...(running.get(j.id)||{}),active:false,status:"DETENIDA POR USUARIO",delivery:"UNCERTAIN",terminal:"UNKNOWN",maySend:false};running.set(j.id,r);local["cm046-report-"+j.id]=clone(r);}
   else throw Error("unexpected action");
   return [{documentId:t.doc,frameId:0,result:clone(r)}];
 }}};
 const boot=(source=worker)=>new Function("chrome","CMF4","importScripts","setTimeout","clearTimeout","crypto",source+"\ndispatch.testNotices=nativeNotices;return dispatch;")(chrome,CMF4,()=>{},fn=>{if(expireProbe)Promise.resolve().then(fn);return 1;},()=>{},require('node:crypto').webcrypto);
 let dispatch=boot();
 const reg=(alias,tabId)=>dispatch({type:"registerTarget",alias,tabId,url:tabs.get(tabId).url,explicit:true});
 const send=(alias,text="Continuá",extra={})=>dispatch({type:"sendTarget",alias,chat:alias,text,explicit:true,...extra});
 const status=alias=>dispatch({type:"statusTarget",alias,chat:alias});
 const finish=(j,delivery,state)=>{const r={active:false,delivery,state,status:state==="UNKNOWN"?"FIN APARENTE SIN MARCADOR":"RESULTADO GUARDADO",terminal:"UNKNOWN",maySend:false};running.set(j.id,r);local["cm046-report-"+j.id]=clone(r);};
 ok((await reg("A",1)).status==="REGISTRADA","register A");
 ok((await reg("B",2)).status==="REGISTRADA","register B");
 ok((await reg("C",3)).status==="REGISTRADA","register C");
 ok((await reg("X",4)).status.includes("SIN IDENTIDAD"),"reject host");
 ok((await reg("D",5)).status==="DESTINO DUPLICADO","duplicate logical chat");
 ok((await reg("A",2)).status==="ALIAS YA ASIGNADO","alias immutable");
 tabs.get(1).active=false;tabs.get(2).active=false;
 ok((await send("A","x",{explicit:false})).status.includes("NO AUTORIZADA"),"explicit user intent");
 ok((await dispatch({type:"send",tabId:1,url:tabs.get(1).url,expected:"READY"})).status==="DESTINO NO REGISTRADO","old direct path closed");
 ok((await send("A"," ")).status.includes("TEXTO VACÍO"),"empty");
 const a=await send("A","  Continuá A  ");ok(a.report.active&&starts.at(-1).text==="  Continuá A  "&&starts.at(-1).tab===1,"exact inactive destination");
 ok((await send("A")).status.includes("OBSERVACIÓN ACTIVA"),"same destination pending");
 const b=await send("B","Continuá B; {{CM_NONCE}}");ok(b.report.active&&starts.at(-1).tab===2&&starts.at(-1).text.endsWith(b.job.challenge),"independent B and template");
 ok((await status("A")).job.id===a.job.id,"isolated status");
 finish(a.job,"UNCERTAIN","UNKNOWN");
 ok((await status("A")).report.archived===true,"archive distinction");
 ok((await send("A")).status.includes("INCIERTA"),"no automatic retry without marker");
 ok((await dispatch({type:"reconcileTarget",alias:"A",chat:"A",humanVerified:false})).status.includes("NO CONFIRMADA"),"human reconciliation required");
 ok((await dispatch({type:"reconcileTarget",alias:"A",chat:"A",humanVerified:true})).status==="ENTREGA CONCILIADA","reconcile only explicit");
 const a2=await send("A","Otro");ok(a2.report.active&&a2.job.id!==a.job.id,"repeat new order");
 finish(b.job,"MARKER_RECEIVED","WAITING");
 ok((await status("B")).report.state==="WAITING","WAITING preserved");
 tabs.get(1).doc="D1new";ok((await send("A")).status.includes("DESTINO CAMBIÓ"),"document replacement blocks");
 tabs.get(1).active=true;ok((await reg("A",1)).status==="REGISTRADA","explicit revalidation");
 ok((await send("A")).status.includes("INCIERTA"),"revalidation not clear pending");
 dispatch=boot();ok((await send("A")).status.includes("INCIERTA"),"worker restart preserves uncertain order");
 ok((await send("B","wrong identity",{chat:"NOT-B"})).status==="DESTINO CAMBIÓ","stale alias blocked");
 const list=await dispatch({type:"listTargets"});ok(list.targets.length===3&&list.targets.every(x=>x.registered),"three stored settings");
 ok((await dispatch({type:"saveTarget",alias:"B",chat:"B",text:"  Nuevo mensaje  ",expected:"WAITING",cfg:{base:"legacy"},explicit:true})).status==="AJUSTES GUARDADOS","settings save");
 let latest=await dispatch({type:"latestTarget",alias:"B",chat:"B"});ok(latest.report.archived&&!latest.report.active&&latest.report.state==="WAITING","archived report from correct chat");
 ok(local["cm046-job-"+a.job.id].text===undefined,"job does not store message");
 for(const k of Object.keys(session))delete session[k];
 ok((await dispatch({type:"listTargets"})).targets.every(x=>!x.registered),"restart clears session bindings only");
 ok((await send("B")).status.includes("NO REGISTRADO"),"reconnect required");
 tabs.get(2).active=true;ok((await reg("B",2)).status==="REGISTRADA","explicit reconnect");
 const saved=(await dispatch({type:"listTargets"})).targets.find(x=>x.alias==="B");ok(saved.message==="  Nuevo mensaje  "&&saved.cfg.base==="legacy"&&saved.expected==="WAITING","settings retained");
 ok((await dispatch({type:"forgetTarget",alias:"B",chat:"B",explicit:true})).status==="ACCESO RETIRADO","remove shortcut");
 ok(!!local["cm046-report-"+b.job.id],"report survives removal");
 tabs.get(3).active=true;ok((await reg("C",3)).status==="REGISTRADA","reconnect C");const c=await send("C","new order");ok(c.report.active,"active C");ok((await dispatch({type:"forgetTarget",alias:"C",chat:"C",explicit:true})).status==="ACCESO RETIRADO","stop before remove");ok(local["cm046-report-"+c.job.id].active===false&&local["cm046-report-"+c.job.id].delivery==="UNCERTAIN","removal stops and preserves uncertainty");
 const t1=tabs.get(1);t1.active=false;ok((await reg("A",1)).status==="REGISTRADA","explicit registration of inactive but authorized exact document");t1.denied=true;ok((await reg("A",1)).status.includes("VERIFICÁ EL ACCESO"),"inactive without browser access rejected");delete t1.denied;t1.active=true;t1.frozen=true;ok((await reg("A",1)).status==="REGISTRADA","frozen hint with responsive authorized document");t1.unresponsive=true;expireProbe=true;ok((await reg("A",1)).status.includes("NO RESPONDE"),"unresponsive frozen document bounded failure");expireProbe=false;delete t1.unresponsive;delete t1.frozen;t1.discarded=true;ok((await reg("A",1)).status.includes("DESCARGADA DE MEMORIA"),"real discarded blocks without forced reload");delete t1.discarded;
 ok((await dispatch({type:"registerTarget",alias:"A",tabId:1,url:"https://fixture.invalid/c/OTHER",explicit:true})).status.includes("DIRECCIÓN"),"changed URL diagnostic");
 const label="Investigación de prueba (2)";
 tabs.set(6,{id:6,url:"https://fixture.invalid/c/F",active:true,doc:"D6"});
 ok((await reg(label,6)).status==="REGISTRADA","unicode alias with spaces and punctuation");
 ok((await dispatch({type:"listTargets"})).targets.some(x=>x.alias===label&&x.chat==="F"),"name preserved exactly");
 ok((await dispatch({type:"saveTarget",alias:label,chat:"F",text:"Mensaje",expected:"READY",cfg:{},explicit:true})).status==="AJUSTES GUARDADOS","settings with spaced alias");
 const named=await send(label,"Mensaje",{chat:"F"});ok(named.report.active&&starts.at(-1).tab===6,"name independent of exact destination identity");
 ok((await reg("Otro nombre",6)).status==="DESTINO DUPLICADO","same chat cannot silently acquire different identity");
 ok((await reg("  ",6)).status==="REGISTRO NO AUTORIZADO","blank name");
 ok((await reg("A\nB",6)).status==="REGISTRO NO AUTORIZADO","control characters");
 const oldAlias='Rollback name',newAlias='Recovered name';
 tabs.set(7,{id:7,url:'https://fixture.invalid/c/G',active:true,doc:'D7'});
 ok((await reg(oldAlias,7)).status==='REGISTRADA','register rename failure fixture');
 const gLine=(await dispatch({type:'listTargets'})).targets.find(x=>x.chat==='G').lineId;
 ok((await dispatch({type:'saveTarget',alias:oldAlias,chat:'G',text:'Exact settings',expected:'READY',cfg:{},auto:{delayMs:4567,limit:9},explicit:true})).status==='AJUSTES GUARDADOS','persist automatic settings');
 const rename=()=>dispatch({type:'renameTarget',alias:oldAlias,chat:'G',name:newAlias,explicit:true});
 failSessionRename=true;
 ok((await rename()).status.includes('NO SE PUDO CONFIRMAR'),'rename session write failure visible');
 ok(Object.hasOwn(local.cmF4Preferences,oldAlias)&&Object.hasOwn(session.cmF4Targets,oldAlias)&&!Object.hasOwn(local.cmF4Preferences,newAlias),'successful rollback preserves identity');
 failSessionRename=true;failRollback=true;
 ok((await rename()).status.includes('NO SE PUDO CONFIRMAR'),'double failure visible');
 ok(Object.hasOwn(local.cmF4Preferences,newAlias)&&Object.hasOwn(session.cmF4Targets,oldAlias),'partial state fixture');
 const beforeRepair=starts.length;
 ok((await send(oldAlias,'Wrong alias',{chat:'G'})).status.includes('DESTINO CAMBIÓ'),'orphan session alias rejected');
 ok((await send(newAlias,'Unbound alias',{chat:'G'})).status.includes('NO REGISTRADO'),'unbound new alias rejected');
 ok(starts.length===beforeRepair,'no send during mismatch');
 ok((await reg(newAlias,7)).status==='REGISTRADA','explicit same-chat repair');
 const repaired=(await dispatch({type:'listTargets'})).targets.find(x=>x.chat==='G');
 ok(repaired.lineId===gLine,'rename recovery preserves line identity');
 const revisionTest=await dispatch({type:'saveTarget',alias:newAlias,chat:'G',text:'Exact settings',expected:'READY',cfg:{},explicit:true,expectedRevision:'stale'});ok(revisionTest.status.includes('AJUSTES CAMBIARON')&&local.cmF4Preferences[newAlias].message==='Exact settings','stale revision does not overwrite');
 ok(typeof repaired.revision==='string'&&CMF4.draftNeedsReview({baseRevision:'stale'},repaired)&&!CMF4.draftNeedsReview({baseRevision:repaired.revision},repaired),'draft revision comparison');
 ok(repaired.alias===newAlias&&repaired.registered&&repaired.message==='Exact settings'&&repaired.auto.delayMs===4567&&repaired.auto.limit===9&&!Object.hasOwn(session.cmF4Targets,oldAlias),'repair retains exact settings and removes orphan');
 ok((await send(newAlias,'Explicit after repair',{chat:'G'})).report.active&&starts.at(-1).tab===7,'only exact reconnected chat admitted');
 const old=starts.length;ok((await dispatch({type:"auto",alias:"C",chat:"C"})).status==="ACCIÓN NO ADMITIDA"&&starts.length===old,"no auto path");
 ok(listener({type:"sendTarget"},{url:"https://fixture.invalid/c/A"},()=>{})===false,"sender rejection");
 const fromPopup=sender=>new Promise(resolve=>{if(!listener({type:"listTargets"},sender,resolve))resolve(null);});
 ok(Array.isArray((await fromPopup({url:"chrome-extension://fixture/monitor.html",tab:{id:9}}))?.targets),"shared popup remains admitted");ok(await fromPopup({url:"chrome-extension://fixture/popup.html",tab:{id:9}})===null,"legacy bookmark cannot dispatch operational commands");
 ok(await fromPopup({url:"https://fixture.invalid/c/A",tab:{id:9}})===null,"web page cannot masquerade as popup");
 ok(listener({type:"pilotDue",token:"x",job:"y"},{url:"chrome-extension://fixture/popup.html"},()=>{})===false,"popup cannot trigger due event");
 tabs.set(8,{id:8,url:'https://fixture.invalid/c/H',active:true,doc:'D8'});
 ok((await reg('H',8)).status==='REGISTRADA','resume fixture registration');
 const recurring=CMF4.withContinuationProtocol('Continuá'),initial=CMF4.withContinuationProtocol('Apruebo la decisión.');
 const request={type:'pilotStart',alias:'H',chat:'H',text:recurring,seedText:initial,explicit:true,supervised:true,auto:{delayMs:15000,limit:5}};
 const beforeSeed=starts.length;
 ok((await dispatch({...request,seedText:'without protocol'})).status.includes('FALTA MARCADOR')&&starts.length===beforeSeed,'seed cannot bypass protocol');
 const seeded=await dispatch(request);
 ok(seeded.report?.active&&starts.at(-1).text===CMF4.prompt({text:initial,challenge:seeded.job.challenge}),'exact separate initial message');
 ok(local['cmF7Pilot-H'].message===recurring&&local['cmF7Pilot-H'].limit===5&&!Object.hasOwn(local['cmF7Pilot-H'],'seedText'),'journal retains recurrence only');
 ok((await dispatch(request)).status.includes('YA HAY UN PILOTO ACTIVO'),'duplicate resume rejected');
 const beforeGroup=starts.length;
 ok((await dispatch({type:'createProject',name:'Proyecto sintético',explicit:false})).status.includes('NO CONFIRMADA'),'project requires intent');
 ok((await dispatch({type:'createProject',name:'Proyecto sintético',explicit:true})).status==='PROYECTO CREADO','create project');
 const ps=(await dispatch({type:'listProjects'})).projects,projectId=ps.projects[0].id;
 ok((await dispatch({type:'attachProject',alias:'H',chat:'wrong',projectId,explicit:true})).status==='DESTINO CAMBIÓ','stale identity rejected');
 ok((await dispatch({type:'attachProject',alias:'H',chat:'H',projectId,explicit:true})).status==='CONVERSACIÓN VINCULADA','link H');
 ok((await dispatch({type:'attachProject',alias:newAlias,chat:'G',projectId,explicit:true})).status==='CONVERSACIÓN VINCULADA','parallel project line');
 ok((await dispatch({type:'attachProject',alias:'H',chat:'H',projectId,explicit:true})).status!=='CONVERSACIÓN VINCULADA','duplicate link rejected');
 ok((await dispatch({type:'renameProject',projectId,name:'Nuevo proyecto',explicit:true})).status==='PROYECTO RENOMBRADO','project rename independent');
 dispatch=boot();ok((await dispatch({type:'listProjects'})).projects.links.length===2,'local grouping survives worker restart');
 const single=await dispatch({type:'targetNews',alias:'H',chat:'H'});ok(single.entries.length>0&&single.entries.every(x=>x.chat==='H'&&x.projectName==='Nuevo proyecto'&&!Object.hasOwn(x,'trace')&&!Object.hasOwn(x,'text')),'individual projection only');
 ok((await dispatch({type:'targetNews',alias:'H',chat:'G'})).status==='DESTINO CAMBIÓ','news identity validation');
 const general=await dispatch({type:'generalNews'});ok(general.entries.some(x=>x.chat==='G'&&x.projectName==='Nuevo proyecto')&&new Set(general.entries.map(x=>x.chat)).size===general.entries.length,'one latest stored event per chat grouped');
 ok(starts.length===beforeGroup,'no host send for project or news');
 // Independent, registered successor; existing project line and archived reports preserved.
 tabs.set(9,{id:9,url:'https://fixture.invalid/c/I',active:true,doc:'D9'});
 ok((await reg('I',9)).status==='REGISTRADA','successor registered');
 const replacement={type:'replaceProjectChat',alias:'H',chat:'H',newAlias:'I',newChat:'I',inherit:true,explicit:true};
 ok((await dispatch({...replacement,explicit:false})).status.includes('NO CONFIRMADO'),'replacement opt-in');
 ok((await dispatch(replacement)).status.includes('PAUSÁ'),'active old session blocked');
 await dispatch({type:'pilotPause',chat:'H',explicit:true});
 ok((await dispatch(replacement)).status.includes('CONCILIÁ'),'pending old report blocked');
 finish(seeded.job,'MARKER_RECEIVED','WAITING');
 const hLine=(await dispatch({type:'listTargets'})).targets.find(x=>x.chat==='H').lineId;
 const hPrefs=local.cmF4Preferences.H;hPrefs.message=recurring;hPrefs.auto={delayMs:3200,limit:8};
 const beforeReplacement=starts.length;const oldReport=local['cm046-report-'+seeded.job.id];
 ok((await dispatch({...replacement,newChat:'wrong'})).status==='DESTINO CAMBIÓ','successor exact identity');
 failProjectWrite=true;
 ok((await dispatch(replacement)).status.includes('RELEVO NO GUARDADO')&&Object.hasOwn(local.cmF4Preferences,'H')&&!local.cmF8Projects.links.find(x=>x.chat==='H').archived&&session.cmF4Targets.H?.chat==='H'&&session.cmF4Targets.I?.chat==='I'&&!local.cmC2Handoff&&!session['cmF7Session-H'],'failed local write leaves original bindings and prefs');
 failSessionRename=true;
 ok((await dispatch(replacement)).status.includes('RELEVO GUARDADO')&&!Object.hasOwn(local.cmF4Preferences,'H')&&local.cmF8Projects.links.find(x=>x.chat==='H').archived&&local.cmC2Handoff&&session.cmF4Targets.H?.chat==='H','local-first durable intent after session failure');
 dispatch=boot();
 ok((await dispatch({type:'sendTarget',alias:'I',chat:'I',text:'never',explicit:true})).status.includes('RELEVO GUARDADO')&&starts.length===beforeReplacement,'pending journal cannot send after restart');
 ok((await dispatch({type:'listTargets'})).targets.find(x=>x.alias==='I').registered===false,'pending journal shown disconnected');
 ok((await dispatch({type:'reconnectTarget',alias:'I',chat:'I',explicit:true})).status==='CONVERSACIÓN REEMPLAZADA'&&!local.cmC2Handoff,'explicit reconnect completes durable handoff');
 ok(!Object.hasOwn(local.cmF4Preferences,'H')&&!Object.hasOwn(session.cmF4Targets,'H')&&local.cmF4Preferences.I.message===recurring&&local.cmF4Preferences.I.auto.limit===8,'old authority removed and settings copied');
 ok(local.cmF8Projects.links.find(x=>x.chat==='H').archived&&local.cmF8Projects.links.find(x=>x.chat==='I').previous==='H'&&local.cmF8Projects.links.find(x=>x.chat==='G').archived===false,'history and parallel line retained');
 ok(local['cm046-report-'+seeded.job.id]===oldReport&&!session['cmF7Session-I']&&starts.length===beforeReplacement,'no report loss, session transfer or send');
 ok(local.cmC2Lineage.lines.find(x=>x.id===hLine).chats.join(',')==='H,I'&&(await dispatch({type:'listTargets'})).targets.find(x=>x.chat==='I').lineId===hLine,'stable identity through interrupted alias-changing handoff');
 const lineNews=await dispatch({type:'targetNews',alias:'I',chat:'I'});ok(lineNews.entries.some(x=>x.chat==='H'&&x.lineCurrent===false&&x.lineId===hLine),'successor news includes historical predecessor');
 const hist=await dispatch({type:'generalNews'});ok(hist.entries.some(x=>x.chat==='H'&&x.alias==='H'),'historical name preserved');
 ok((await send('H','old',{chat:'H'})).status.includes('DESTINO CAMBIÓ'),'old registration cannot send');
 // Assisted same-name succession is opt-in and keeps the verified native project segment.
 tabs.set(91,{id:91,url:'https://fixture.invalid/g/P_NATIVE/c/J91',active:true,doc:'D91'});
 tabs.set(92,{id:92,url:'https://fixture.invalid/g/OTHER/c/J92',active:true,doc:'D92'});
 tabs.set(93,{id:93,url:'https://fixture.invalid/g/P_NATIVE/c/J93',active:true,doc:'D93'});
 ok((await reg('J91',91)).status==='REGISTRADA'&&(await reg('J92',92)).status==='REGISTRADA'&&(await reg('J93',93)).status==='REGISTRADA','handoff pair registration');
 ok((await dispatch({type:'attachProject',alias:'J91',chat:'J91',projectId,explicit:true})).status==='CONVERSACIÓN VINCULADA','handoff grouping');
 const hand={type:'replaceProjectChat',alias:'J91',chat:'J91',newAlias:'J92',newChat:'J92',inherit:true,keepAlias:true,explicit:true};
 ok((await dispatch({...hand,projectConfirmed:true})).status.includes('MISMO PROYECTO NATIVO'),'wrong known native project rejected despite manual attestation');
 ok((await dispatch({...hand,newAlias:'J93',newChat:'J93'})).status==='CONVERSACIÓN REEMPLAZADA','same project handoff');
 ok(local.cmF4Preferences.J91.chat==='J93'&&session.cmF4Targets.J91.chat==='J93'&&!Object.hasOwn(local.cmF4Preferences,'J93')&&!Object.hasOwn(session.cmF4Targets,'J93'),'same alias and successor authority');
 ok(local.cmF8Projects.links.find(x=>x.chat==='J91').archived&&local.cmF8Projects.links.find(x=>x.chat==='J93').previous==='J91'&&starts.length===beforeReplacement,'no extra send and history');
 // Transfer balance from a reconciled prior pilot. The manually sent bootstrap counts once.
 tabs.set(94,{id:94,url:'https://fixture.invalid/g/P_NATIVE/c/J94',active:true,doc:'D94'});
 tabs.set(95,{id:95,url:'https://fixture.invalid/g/P_NATIVE/c/J95',active:true,doc:'D95'});
 ok((await reg('J94',94)).status==='REGISTRADA'&&(await reg('J95',95)).status==='REGISTRADA','budget pair registration');
 ok((await dispatch({type:'attachProject',alias:'J94',chat:'J94',projectId,explicit:true})).status==='CONVERSACIÓN VINCULADA','budget grouping');
 local['cmF7Pilot-J94']={chat:'J94',token:'OLD-SYNTHETIC',limit:5,attempt:2,active:false,job:'BUDGET-OLD'};
 local['cm046-report-BUDGET-OLD']={active:false,delivery:'MARKER_RECEIVED'};
 const bal={type:'replaceProjectChat',alias:'J94',chat:'J94',newAlias:'J95',newChat:'J95',inherit:true,keepAlias:true,transferBalance:true,bootstrapConfirmed:true,checkpointConfirmed:true,explicit:true};
 ok((await dispatch({...bal,bootstrapConfirmed:false})).status.includes('CONFIRMÁ'),'bootstrap explicit');
 ok((await dispatch(bal)).status==='CONVERSACIÓN REEMPLAZADA','balance replacement');
 const receipt=local.cmF4Preferences.J94.handoffBalance;ok(receipt.remaining===2&&receipt.status==='available','remaining 5-2-1');
 ok((await reg('J94',95)).status==='REGISTRADA'&&local.cmF4Preferences.J94.handoffBalance.id===receipt.id,'re-registration preserves transfer receipt');
 const badBalance=await dispatch({type:'pilotStart',alias:'J94',chat:'J95',text:recurring,auto:{delayMs:3200,limit:99},supervised:true,explicit:true,handoffId:'wrong'});
 ok(badBalance.status==='SALDO NO DISPONIBLE'&&local.cmF4Preferences.J94.handoffBalance.status==='available','wrong receipt');
 const beforeBalance=starts.length;
 const resumed=await dispatch({type:'pilotStart',alias:'J94',chat:'J95',text:recurring,auto:{delayMs:3200,limit:99},supervised:true,explicit:true,handoffId:receipt.id});
 ok(resumed.job&&resumed.report.active&&starts.length===beforeBalance+1&&local['cmF7Pilot-J95'].limit===1,'next seed and one continuation only');
 ok(local.cmF4Preferences.J94.handoffBalance.status==='reserved'&&local.cmF4Preferences.J94.handoffBalance.remaining===0&&local.cmF4Preferences.J94.handoffBalance.job===resumed.job.id,'atomic receipt job');
 await dispatch({type:'pilotPause',chat:'J95',explicit:true});finish(resumed.job,'MARKER_RECEIVED','WAITING');
 ok((await dispatch({type:'pilotStart',alias:'J94',chat:'J95',text:recurring,auto:{delayMs:3200,limit:99},supervised:true,explicit:true,handoffId:receipt.id})).status==='SALDO NO DISPONIBLE','no repeated transfer');
 // Explicit proof of no delivery is the only way to recover a reservation.
 const recover={type:'recoverHandoffBalance',alias:'J94',chat:'J95',handoffId:receipt.id,explicit:true};
 ok((await dispatch(recover)).status.includes('NO SE CONFIRMÓ'),'received marker cannot restore');
 finish(resumed.job,'UNCERTAIN','UNKNOWN');ok((await dispatch(recover)).status.includes('NO SE CONFIRMÓ'),'uncertain cannot restore');
 finish(resumed.job,'NOT_SENT','UNKNOWN');
 const independent=await dispatch({type:'pilotStart',alias:'J94',chat:'J95',text:recurring,auto:{delayMs:3200,limit:4},supervised:true,explicit:true});
 ok(independent.job&&local['cmF7Pilot-J95'].limit===4&&local.cmF4Preferences.J94.handoffBalance.seedProof?.job===resumed.job.id,'new pilot preserves exact prior seed evidence');
 await dispatch({type:'pilotPause',chat:'J95',explicit:true});finish(independent.job,'MARKER_RECEIVED','WAITING');
 ok((await dispatch(recover)).status==='SALDO RECUPERADO; NO SE ENVIÓ NADA','confirmed not sent restores exact receipt even after independent pilot');
 ok(local.cmF4Preferences.J94.handoffBalance.remaining===2&&local.cmF4Preferences.J94.handoffBalance.status==='available','restored full two message reservation');
 ok((await dispatch(recover)).status.includes('NO SE CONFIRMÓ'),'restore idempotent');
 tabs.set(101,{id:101,url:'https://fixture.invalid/g/P_NATIVE/c/J101',active:true,doc:'D101'});
 ok((await reg('J101',101)).status==='REGISTRADA','successive handoff registration');
 ok((await dispatch({...bal,chat:'J95',newAlias:'J101',newChat:'J101'})).status==='CONVERSACIÓN REEMPLAZADA','unused receipt transfers to next successor');
 const one=local.cmF4Preferences.J94.handoffBalance;ok(one.remaining===1,'new bootstrap spends one');
 const balanceSingle=await dispatch({type:'sendTarget',alias:'J94',chat:'J101',text:CMF4.withProtocolV2('Synthetic response'),expected:'READY',explicit:true,handoffId:one.id});
 ok(balanceSingle.job&&balanceSingle.report.active&&local.cmF4Preferences.J94.handoffBalance.reservedMessages===1,'one remaining uses a balanceSingle order');
 finish(balanceSingle.job,'NOT_SENT','UNKNOWN');
 ok((await dispatch({type:'recoverHandoffBalance',alias:'J94',chat:'J101',handoffId:one.id,explicit:true})).status.includes('SALDO RECUPERADO'),'balanceSingle not sent recovery');
 tabs.set(102,{id:102,url:'https://fixture.invalid/g/P_NATIVE/c/J102',active:true,doc:'D102'});
 ok((await reg('J102',102)).status==='REGISTRADA'&&(await dispatch({...bal,chat:'J101',newAlias:'J102',newChat:'J102'})).status==='CONVERSACIÓN REEMPLAZADA','second succession');
 const zero=local.cmF4Preferences.J94.handoffBalance;ok(zero.status==='exhausted'&&zero.remaining===0,'zero remaining after manual bootstrap');
 ok((await dispatch({type:'sendTarget',alias:'J94',chat:'J102',text:recurring,expected:'READY',explicit:true,handoffId:zero.id})).status.includes('SALDO CAMBIÓ'),'exhausted receipt cannot send');
 // Restore counts used by unrelated existing tests.
 starts.pop();starts.pop();starts.pop();
 // Same-tab navigation must not be treated as duplicate logical conversation.
 tabs.set(96,{id:96,url:'https://fixture.invalid/g/P_NATIVE/c/J96',active:true,doc:'D96'});
 ok((await reg('J96',96)).status==='REGISTRADA','original same tab registration');
 const oldSettings=local.cmF4Preferences.J96,oldBinding=session.cmF4Targets.J96;
 tabs.set(96,{id:96,url:'https://fixture.invalid/g/P_NATIVE/c/J97',active:true,doc:'D97'});
 ok((await dispatch({type:'reconnectTarget',alias:'J96',chat:'J96',explicit:true})).status.includes('CHAT CAMBIÓ'),'old reconnect reports navigation');
 ok((await reg('J97',96)).status==='REGISTRADA','new chat same tab registered');
 ok(!Object.hasOwn(session.cmF4Targets,'J96')&&session.cmF4Targets.J97.chat==='J97'&&local.cmF4Preferences.J96.chat==='J96'&&local.cmF4Preferences.J96.message===oldSettings.message,'detach only obsolete authority');
 ok((await send('J96','old',{chat:'J96'})).status.includes('NO REGISTRADO'),'no stale send');
 ok((await dispatch({type:'replaceProjectChat',alias:'J96',chat:'J96',newAlias:'J97',newChat:'J97',inherit:true,keepAlias:true,explicit:true})).status==='CONVERSACIÓN REEMPLAZADA','ungrouped same-project handoff');
 ok(local.cmF4Preferences.J96.chat==='J97'&&session.cmF4Targets.J96.chat==='J97'&&!Object.hasOwn(local.cmF4Preferences,'J97'),'stable name and one authority');
 tabs.set(96,{id:96,url:'https://fixture.invalid/g/P_NATIVE/c/J98',active:true,doc:'D97'});
 ok((await reg('J98',96)).status==='REGISTRADA','second reuse same tab');
 tabs.set(97,{id:97,url:'https://fixture.invalid/g/P_NATIVE/c/J98',active:true,doc:'D97X'});
 ok((await reg('J98 duplicate',97)).status==='DESTINO DUPLICADO','still reject same chat twice');
 // Manual project membership attestation only where URL lacks evidence, not when known projects differ.
 tabs.set(103,{id:103,url:'https://fixture.invalid/c/J103',active:true,doc:'D103'});
 tabs.set(104,{id:104,url:'https://fixture.invalid/g/P_NATIVE/c/J104',active:true,doc:'D104'});
 ok((await reg('J103',103)).status==='REGISTRADA'&&(await reg('J104',104)).status==='REGISTRADA','flat path pair');
 delete session.cmF4Targets.J103;
 const flat={type:'replaceProjectChat',alias:'J103',chat:'J103',newAlias:'J104',newChat:'J104',inherit:true,keepAlias:true,explicit:true};
 ok((await dispatch(flat)).status.includes('CONFIRMÁ MANUALMENTE'),'missing project route requires manual attestation');
 ok((await dispatch({...flat,projectConfirmed:true})).status==='CONVERSACIÓN REEMPLAZADA','explicit attestation with disconnected origin');
 ok(local.cmF4Preferences.J103.chat==='J104'&&session.cmF4Targets.J103.chat==='J104','stable alias after lost binding');
 tabs.set(105,{id:105,url:'https://fixture.invalid/g/P_NATIVE/c/J105',active:true,doc:'D105'});tabs.set(106,{id:106,url:'https://fixture.invalid/g/P_NATIVE/c/J106',active:true,doc:'D106'});
 ok((await reg('J105',105)).status==='REGISTRADA'&&(await reg('J106',106)).status==='REGISTRADA','register recovery pair');
 const lineBefore=(await dispatch({type:'listTargets'})).targets.find(x=>x.chat==='J105').lineId;
 failSessionRename=true;
 ok((await dispatch({type:'replaceProjectChat',alias:'J105',chat:'J105',newAlias:'J106',newChat:'J106',inherit:true,keepAlias:true,explicit:true})).status.includes('RELEVO GUARDADO'),'interrupted local-first handoff');
 delete session.cmF4Targets.J105;delete session.cmF4Targets.J106;tabs.get(106).doc='D106new';dispatch=boot();
 ok((await dispatch({type:'reconnectTarget',alias:'J105',chat:'J106',explicit:true})).status.includes('RELEVO GUARDADO'),'old document cannot repair implicitly');
 ok((await reg('J105',106)).status==='REGISTRADA'&&session.cmF4Targets.J105.documentId==='D106new'&&!local.cmC2Handoff,'explicit registration repairs lost bindings with new document');
 ok((await dispatch({type:'listTargets'})).targets.find(x=>x.chat==='J106').lineId===lineBefore&&starts.length===beforeReplacement,'recovery retains line without dispatch');
 const news=await dispatch({type:'targetNews',alias:newAlias,chat:'G'}),item=news.entries[0];
 ok(item&&!item.read,'new stored report unread');
 ok((await dispatch({type:'ackNews',entries:[item],explicit:false})).status.includes('NO CONFIRMADA'),'news acknowledgement explicit');
 ok((await dispatch({type:'ackNews',entries:[item],explicit:true})).count===1&&(await dispatch({type:'targetNews',alias:newAlias,chat:'G'})).entries[0].read,'ack exact version');
 const itemReport=local['cm046-report-'+item.id];itemReport.status='CAMBIO DE ESTADO SINTÉTICO';
 ok((await dispatch({type:'ackNews',entries:[item],explicit:true})).count===0&&!(await dispatch({type:'targetNews',alias:newAlias,chat:'G'})).entries[0].read,'changed report cannot be acknowledged by stale snapshot');
 ok((await dispatch({type:'notificationMode'})).mode==='all','default notification mode all');
 ok(!(await dispatch({type:'saveNotificationMode',mode:'critical'})).mode,'explicit preference required');
 ok((await dispatch({type:'saveNotificationMode',mode:'critical',explicit:true})).mode==='critical'&&local.cmC3NotificationMode==='critical','persist critical mode');
 const alertJob='ALERTJOB';local['cm046-report-'+alertJob]={active:false,match:true,ambiguous:false,state:'WAITING'};
 local['cmF7Pilot-I']={chat:'I',alias:'I',job:alertJob,token:'TESTTOKEN',active:false,phase:'PILOTO DETENIDO',reason:'RESULTADO GUARDADO'};
 let alerts=(await dispatch({type:'listAlerts'})).entries;const alert=alerts.find(x=>x.chat==='I');
 ok(alert?.kind==='WAITING'&&!alert.read,'non-ready stopped alert');
 const inboxIndex=local.cm046Index;local.cm046Index=[...inboxIndex,{id:alertJob,mode:'send',date:'2026-01-01'}];local['cm046-job-'+alertJob]={id:alertJob,chat:'I',mode:'send',date:'2026-01-01'};
 const req={type:'saveInbox',explicit:true,chat:'I',job:alertJob,signature:alert.signature,summary:'Synthetic choice',reply:'Synthetic response',severity:'normal'};
 ok((await dispatch({type:'listInbox'})).candidates.some(x=>x.chat==='I'&&x.job===alertJob),'current local inbox candidate');
 ok((await dispatch({...req,explicit:false})).status.includes('INVÁLIDA'),'no implicit request');
 ok((await dispatch({...req,signature:'old'})).status.includes('DESACTUALIZADA'),'reject stale alert');
 const registeredRequest=await dispatch(req);ok(registeredRequest.id&&local.cmC3LocalInbox.length===1,'local voluntary registration');
 ok((await dispatch(req)).status==='SOLICITUD YA REGISTRADA','identical request deduplicated');
 ok((await dispatch({type:'listInbox'})).entries.find(x=>x.id===registeredRequest.id).current,'current request correlated');

 ok((await dispatch({type:'ackAlerts',entries:[alert],explicit:true})).count===1&&(await dispatch({type:'listAlerts'})).entries.find(x=>x.chat==='I').read,'alert acknowledgment');
 ok((await dispatch({type:'listInbox'})).entries.find(x=>x.id===registeredRequest.id).current,'acknowledgment does not resolve request');
 ok((await dispatch({type:'listAlerts'})).entries.some(x=>x.chat==='I')&&(await dispatch({type:'listInbox'})).entries.some(x=>x.id===registeredRequest.id),'filter never removes alert or request');
 ok((await dispatch({type:'saveNotificationMode',mode:'all',explicit:true})).mode==='all','restore all mode');
 local['cmF7Pilot-I'].reason='LIMIT';alerts=(await dispatch({type:'listAlerts'})).entries;
 ok(alerts.find(x=>x.chat==='I').kind==='LIMIT'&&!alerts.find(x=>x.chat==='I').read,'new stop reason unread');
 ok(!(await dispatch({type:'listInbox'})).entries.find(x=>x.id===registeredRequest.id).current,'changed turn becomes historical, not deleted');
 local.cm046Index=inboxIndex;delete local['cm046-job-'+alertJob];
 local['cmF7Pilot-I'].reason='PAUSED';ok(!(await dispatch({type:'listAlerts'})).entries.some(x=>x.chat==='I'),'manual pause not noisy');
 local['cmF7Pilot-I'].reason=null;local['cmF7Pilot-I'].active=true;local['cmF7Pilot-I'].phase='WATCHING';
 ok((await dispatch({type:'listAlerts'})).entries.find(x=>x.chat==='I').kind==='DISCONNECTED','lost session capability visible');
 ok(starts.length===beforeReplacement,'read and alert operations no sends');
 const beforeReconnect=starts.length,prior=local.cmF4Preferences.I,oldJob=local['cm046-report-'+seeded.job.id];
 const reconnect={type:'reconnectTarget',alias:'I',chat:'I',explicit:true};
 ok((await dispatch({...reconnect,explicit:false})).status==='RECONEXIÓN NO CONFIRMADA','explicit reconnect');
 tabs.get(9).active=false;tabs.get(1).active=true;ok((await dispatch(reconnect)).status==='CONEXIÓN VERIFICADA','same document verified independently of focused tab');
 ok(!local['cmF7Pilot-I'].active&&local['cmF7Pilot-I'].reason==='RECONNECTED'&&starts.length===beforeReconnect,'verified connection retires orphaned capability without sending');
 tabs.get(9).doc='D9new';ok((await dispatch(reconnect)).status.startsWith('RECONECTADO')&&session.cmF4Targets.I.documentId==='D9new','same tab reload recovered');
 ok(local.cmF4Preferences.I===prior&&local['cm046-report-'+seeded.job.id]===oldJob&&starts.length===beforeReconnect,'preferences and history intact, no replay');
 tabs.get(9).discarded=true;ok((await dispatch(reconnect)).status.includes('DESCARGADA'),'discarded no forced wake');delete tabs.get(9).discarded;
 tabs.get(9).url='https://fixture.invalid/c/OTHER';ok((await dispatch(reconnect)).status.includes('CAMBIÓ'),'different chat not attached');tabs.get(9).url='https://fixture.invalid/c/I';
 tabs.get(9).denied=true;ok((await dispatch(reconnect)).status.includes('NO SE PUDO'),'revoked access not bypassed');delete tabs.get(9).denied;
 const batch=await dispatch({type:'reconnectAll',explicit:true});ok(batch.results.some(x=>x.chat==='I'&&x.status==='CONEXIÓN VERIFICADA')&&starts.length===beforeReconnect,'batch no send');
 delete session.cmF4Targets.I;ok((await dispatch(reconnect)).status.includes('ABRÍ EL CHAT ORIGINAL'),'no binding without host grant requires user');
 permission=true;const beforeRecover=starts.length;ok((await dispatch(reconnect)).status.startsWith('RECONECTADO')&&session.cmF4Targets.I.chat==='I'&&starts.length===beforeRecover,'explicit reconnect recovers exact unique accessible chat without sending');delete session.cmF4Targets.I;tabs.set(909,{...tabs.get(9),id:909});ok((await dispatch(reconnect)).status.includes('VARIAS PESTAÑAS')&&!session.cmF4Targets.I,'ambiguous recovery requires selection');tabs.delete(909);permission=false;
 {
 // Establish a synthetic current intervention, then use the real notification callback.
 const old=clone(local['cmF7Pilot-I']),oldNotified=clone(local.cmF8NativeNotified),oldRead=clone(local.cmF8AlertsRead),oldIndex=local.cm046Index;
 local.cm046Index=[...oldIndex,{id:alertJob,mode:'send',date:'2026-01-01'}];local['cm046-job-'+alertJob]={id:alertJob,chat:'I',mode:'send',date:'2026-01-01'};
 local['cmF7Pilot-I']={...old,active:false,reason:'WAITING_ESCALATED'};const live=(await dispatch({type:'listAlerts'})).entries.find(x=>x.chat==='I');
 ok(live?.kind==='INTERVENCION','reviewable current alert');
 const inline=await dispatch({type:'quickReviewPrepare',chat:'I',alias:'I',explicit:true});ok(inline.proof?.chat==='I'&&inline.signature===live.signature&&reviewWindows.length===0,'inline review exact proof without opening window');
 const staleInline={type:'quickReviewRespond',chat:'I',alias:'I',explicit:true,signature:inline.signature,proof:{...inline.proof,report:'stale'},order:{type:'sendTarget',text:'no'}};
 const inlineBefore=starts.length;ok((await dispatch(staleInline)).status.includes('cambiaron')&&starts.length===inlineBefore,'inline stale proof cannot send');permission=true;await dispatch.testNotices([{...live,read:false}]);
 ok(notices.at(-1).o.buttons?.[0]?.title==='Responder','native reply button');
 const before=starts.length;await notificationButton('cm-alert-I',0);
 ok(reviewWindows.length===1&&reviewWindows[0].type==='popup'&&/\\?review=REV[A-F0-9]{16}$/.test(reviewWindows[0].url)&&starts.length===before,'notification opens review only');
 const url=reviewWindows[0].url,request=m=>new Promise((resolve,reject)=>{if(listener(m,{url},resolve)!==true)reject(Error('review rejected'));});
 ok((await request({type:'quickReview'})).chat==='I','review selects exact chat');
 ok((await request({type:'monitorSnapshot'})).rows.every(x=>x.chat==='I'),'review snapshot scoped');
 ok((await request({type:'sendTarget',chat:'A',explicit:true,text:'no'})).status.includes('NO ADMITIDA')&&starts.length===before,'review rejects wrong chat');
 await notificationButton('cm-alert-I',0);ok(reviewWindows.length===1,'reuse live review window');
 const oldReport=clone(local['cm046-report-'+alertJob]);local['cm046-report-'+alertJob].status='CHANGED';ok((await request({type:'quickReview'})).status.includes('cambió'),'changed report invalidates exact review');local['cm046-report-'+alertJob]=oldReport;
 const beforeIndex=local.cm046Index;local.cm046Index=[...beforeIndex,{id:'NEWERREVIEW',mode:'observe',date:'2026-01-02'}];local['cm046-job-NEWERREVIEW']={id:'NEWERREVIEW',chat:'I',mode:'observe'};local['cm046-report-NEWERREVIEW']={active:false};ok((await request({type:'sendTarget',chat:'I',explicit:true,text:'no'})).status.includes('cambió')&&starts.length===before,'newer local job invalidates review even when pilot alert remains');local.cm046Index=beforeIndex;delete local['cm046-job-NEWERREVIEW'];delete local['cm046-report-NEWERREVIEW'];
 local['cmF7Pilot-I'].reason='LIMIT';ok((await request({type:'sendTarget',chat:'I',explicit:true,text:'no'})).status.includes('cambió')&&starts.length===before,'stale intervention cannot send');
 local.cm046Index=oldIndex;delete local['cm046-job-'+alertJob];local['cmF7Pilot-I']=old;if(oldNotified===undefined)delete local.cmF8NativeNotified;else local.cmF8NativeNotified=oldNotified;if(oldRead===undefined)delete local.cmF8AlertsRead;else local.cmF8AlertsRead=oldRead;notices.length=0;permission=false;delete session.cmQuickReviewWindows;
 }
 const syntheticAlert={chat:'I',alias:'Proyecto sintético',kind:'WAITING',signature:'one',read:false};
 await dispatch.testNotices([syntheticAlert]);ok(notices.length===0,'permission absent no toast');permission=true;
 await dispatch.testNotices([syntheticAlert]);await dispatch.testNotices([syntheticAlert]);ok(notices.length===1&&notices[0].o.message==='Requiere intervención','one toast per event');
 dispatch=boot();await dispatch.testNotices([syntheticAlert]);ok(notices.length===1,'dedup survives worker restart');
 await dispatch.testNotices([{...syntheticAlert,signature:'two',kind:'LIMIT'}]);ok(notices.length===2,'new event toast');
 permission=false;await dispatch.testNotices([{...syntheticAlert,signature:'three'}]);ok(notices.length===2,'revocation prevents toast');
 const nSend=starts.length,row=local.cmF4Preferences.I;
 tabs.delete(9);
 tabs.set(30,{id:30,url:row.url,windowId:12,active:false});tabs.set(31,{id:31,url:row.url,windowId:13,active:true});
 const open={type:'openTarget',chat:'I',alias:'I',explicit:true};
 ok((await dispatch({...open,explicit:false})).status==='APERTURA NO CONFIRMADA','no implicit navigation');
 ok((await dispatch({...open,alias:'wrong'})).status==='DESTINO NO DISPONIBLE','stale alias rejected');
 ok((await dispatch(open)).status==='PESTAÑA EXISTENTE ABIERTA'&&focusedTabs.at(-1).id===31&&focusedWindows.at(-1).id===13&&createdTabs.length===0,'find visible existing chat and focus window');
 session.cmF4Targets.I={chat:'I',tabId:30,url:row.url,documentId:'D30'};
 ok((await dispatch(open)).status==='PESTAÑA EXISTENTE ABIERTA'&&focusedTabs.at(-1).id===30,'prefer registered tab over duplicate');
 tabs.get(30).discarded=true;ok((await dispatch(open)).status==='PESTAÑA EXISTENTE ABIERTA'&&focusedTabs.at(-1).id===30,'explicit open may activate discarded tab');
 tabs.get(30).pendingUrl='https://fixture.invalid/c/OTHER';ok((await dispatch(open)).status==='PESTAÑA EXISTENTE ABIERTA'&&focusedTabs.at(-1).id===31,'avoid pending unrelated navigation');
 delete tabs.get(30).pendingUrl;delete tabs.get(30).url;tabs.delete(31);const beforeHiddenFocus=focusedTabs.length;ok((await dispatch(open)).status.includes('NO SE PUDO LOCALIZAR')&&focusedTabs.length===beforeHiddenFocus&&createdTabs.length===0,'unverified tab must not be focused');
 tabs.delete(30);ok((await dispatch(open)).status.includes('NO SE PUDO LOCALIZAR')&&createdTabs.length===0,'no silent duplicate when unavailable');
 const beforeNew=createdTabs.length,openNew={...open,type:'openNewTarget',confirmNew:true};const simultaneous=await Promise.all([dispatch(openNew),dispatch(openNew)]);ok(simultaneous.every(x=>x.status==='CHAT ABIERTO EN PESTAÑA NUEVA')&&createdTabs.length===beforeNew+1&&createdTabs.at(-1).url===row.url,'concurrent identical confirmed opening creates once');ok((await dispatch({...open,type:'openNewTarget',confirmNew:false})).status.includes('NO SE PUDO LOCALIZAR')&&createdTabs.length===beforeNew+1,'unconfirmed request cannot reuse confirmed opening');
 ok(starts.length===nSend&&session.cmF4Targets.I.documentId==='D30','navigation no send or rebind');
 // Saving next-session preferences must not cancel a running session.
 tabs.set(40,{id:40,url:'https://fixture.invalid/c/SAVE',doc:'D40',active:true});
 ok((await reg('SAVE',40)).status==='REGISTRADA','register audit destination');
 const aStart=await dispatch({type:'pilotStart',alias:'SAVE',chat:'SAVE',text:recurring,explicit:true,supervised:true,auto:{delayMs:4000,limit:3}});
 ok(aStart.report?.active,'audit session started');
 const aToken=local['cmF7Pilot-SAVE'].token;
 ok((await dispatch({type:'saveTarget',alias:'SAVE',chat:'SAVE',text:'Next session',expected:'READY',cfg:{},auto:{delayMs:5000,limit:5},explicit:true})).status==='AJUSTES GUARDADOS','save while session running');
 ok((await dispatch({type:'pilotStatus',chat:'SAVE'})).active&&local['cmF7Pilot-SAVE'].token===aToken&&local['cmF7Pilot-SAVE'].message===recurring,'save does not stop or mutate current approved session');
 const overview=await dispatch({type:'monitorSnapshot'});ok(overview.rows.some(x=>x.chat==='SAVE'&&x.session.active&&x.report.storedActive),'dashboard aggregates metadata');
 const snapshot=await dispatch({type:'latestTarget',alias:'SAVE',chat:'SAVE'});
 ok(snapshot.report.storedActive===true&&snapshot.report.archived&&!snapshot.report.active,'stored live flag distinct from live proof');
 local['cm046-report-'+aStart.job.id]={status:'OBSERVACIÓN INTERRUMPIDA',active:false,state:'READY',match:true,delivery:'UNCERTAIN'};
 const ended=await dispatch({type:'pilotStatus',chat:'SAVE'});
 ok(!ended.active&&ended.reason==='OBSERVACIÓN INTERRUMPIDA','orphaned ended session projected as stopped');
 ok((await dispatch({type:'listAlerts'})).entries.some(x=>x.chat==='SAVE'&&x.kind==='REVIEW'),'missing end IPC does not hide alert');
 const beforeEnd=starts.length;
 await dispatch({type:'pilotStart',alias:'SAVE',chat:'SAVE',text:recurring,explicit:true,supervised:true,auto:{delayMs:4000,limit:3}});
 ok(starts.length===beforeEnd,'ended report never bypasses uncertain delivery guard');
 const large={status:'RESULTADO GUARDADO',delivery:'MARKER_RECEIVED',active:false,state:'READY',captured:{closeSignal:{candidate:true}},trace:Array.from({length:300},(_,ms)=>({ms,event:'MUESTRA',scope:true,copyNew:1,closeSignal:{candidate:true}})),controlTrace:Array.from({length:60},(_,ms)=>({ms,scope:true,buttons:Array.from({length:40},()=>({tag:'button',label:'send',visible:true,enabled:true}))}))};
 const small=CMF4.compactReport(large);
 ok(small.delivery===large.delivery&&small.captured===large.captured&&small.trace[0].count===300,'compact preserves terminal evidence and diagnostic counts');
 ok(small.controlTrace.length===1&&!Object.hasOwn(small.controlTrace[0],'buttons'),'compact control inventory');
 ok(JSON.stringify(small).length<JSON.stringify(large).length/10,'synthetic report volume reduced by over 90 percent');
 ok(CMF4.compactReport(small)===small,'compaction idempotent');
 ok(CMF4.sameChat('https://fixture.invalid/c/A?model=one','https://fixture.invalid/g/P/c/A#other')&&!CMF4.sameChat('https://fixture.invalid/c/A','https://fixture.invalid/c/B')&&!CMF4.sameChat('https://fixture.invalid/c/A','https://fixture.invalid.evil/c/A'),'same allowed chat identity only');
 tabs.set(41,{id:41,url:'https://fixture.invalid/c/RECHECK',doc:'D41',active:true});ok((await reg('RECHECK',41)).status==='REGISTRADA','register recheck');
 const chk=await dispatch({type:'pilotStart',alias:'RECHECK',chat:'RECHECK',text:recurring,explicit:true,supervised:true,auto:{delayMs:4000,limit:2}});
 ok(chk.report?.active,'recheck session started');
 const recheck={type:'reconnectTarget',alias:'RECHECK',chat:'RECHECK',explicit:true};
 tabs.get(41).unresponsive=true;expireProbe=true;
 ok((await dispatch(recheck)).status.includes('PENDIENTE')&&(await dispatch({type:'pilotStatus',chat:'RECHECK'})).active,'timeout does not pause healthy journal');
 expireProbe=false;delete tabs.get(41).unresponsive;
 tabs.get(41).url+='?model=changed#fragment';
 ok((await dispatch(recheck)).status==='CONEXIÓN VERIFICADA'&&(await dispatch({type:'pilotStatus',chat:'RECHECK'})).active,'query/hash same chat no pause');
 const checkStatus=await dispatch({type:'statusTarget',alias:'RECHECK',chat:'RECHECK'});ok(checkStatus.report?.active,'same document observation survives route params');
 tabs.get(41).doc='D41NEW';ok((await dispatch(recheck)).status.startsWith('RECONECTADO')&&!(await dispatch({type:'pilotStatus',chat:'RECHECK'})).active,'actual reload stops old lease and rebinds');
 ok(CMF4.validAlias('a'.repeat(500))&&!CMF4.validAlias('a\nb'),'no arbitrary alias cap');
 ok(CMF4.projects.addProject(CMF4.projects.empty(),'L','Proyecto '.repeat(60).trim()).projects[0].name.length>120,'no arbitrary project name cap');
 const reviewBefore=await dispatch({type:'reviewState',alias:'RECHECK',chat:'RECHECK'});ok(reviewBefore.pending>0&&!reviewBefore.sessionActive,'uncertain prior order surfaced after reload');
 const oldLatch=local['cm046-latch-41'];ok(!!oldLatch,'prior latch exists');await dispatch({type:'pilotPause',chat:'RECHECK',explicit:true});delete session.cmF4Targets.RECHECK;delete local.cmF4Preferences.RECHECK;tabs.get(41).url='https://fixture.invalid/c/OTHERCHAT';tabs.get(41).doc='D41OTHER';
 ok((await reg('OTHERCHAT',41)).status==='REGISTRADA','new independent chat in reused tab');const otherSend=await send('OTHERCHAT','Mensaje distinto');ok(otherSend.report?.active&&!!local['cm046-report-'+oldLatch],'old other-chat latch does not block independent send or erase history');
 ok((await dispatch({type:'deleteHistory'})).status==='ACCIÓN NO ADMITIDA','no destructive history route');
 ok(!engine.includes('now-calmSince<8000')&&!engine.includes('d>3||e.childNodes.length>32'),'no arbitrary footer timeout or marker node cap');
 const tpl=CMF4.withContinuationProtocol('Continuá');
 const cases=[{id:20,chat:'PA',auto:{delayMs:3500,limit:3}},{id:21,chat:'PB',auto:{delayMs:12000,limit:5}},{id:22,chat:'PC',auto:{delayMs:3500,limit:3}}];
 for(const c of cases){tabs.set(c.id,{id:c.id,url:'https://fixture.invalid/c/'+c.chat,doc:'D'+c.id,active:true});ok((await reg(c.chat,c.id)).status==='REGISTRADA','register '+c.chat);}
 const start=(c,extra={})=>dispatch({type:'pilotStart',alias:c.chat,chat:c.chat,text:tpl,explicit:true,supervised:true,auto:c.auto,...extra});
 const before=starts.length;
 ok((await start(cases[0],{supervised:false})).status.includes('NO AUTORIZADO'),'supervision opt-in required');
 ok((await start(cases[0],{auto:{delayMs:1000,limit:0}})).status.includes('NO AUTORIZADO'),'finite positive limit required');
 ok((await start(cases[0],{text:'Continuá'})).status.includes('FALTA MARCADOR'),'marker required');
 ok(starts.length===before,'negative starts do not deliver');
 for(const c of cases){const r=await start(c);ok(r.report?.active&&starts.at(-1).tab===c.id,'independent configurable start '+c.chat);const v=await dispatch({type:'pilotStatus',chat:c.chat});ok(v.active&&v.limit===c.auto.limit&&v.delayMs===c.auto.delayMs,'configured budget '+c.chat);}
 ok(starts.length===before+3,'three starts including equal settings');
 ok((await start(cases[0])).status.includes('YA HAY UN PILOTO ACTIVO'),'duplicate session blocked');
 await dispatch({type:'pilotPause',chat:'PA',explicit:true});ok(!(await dispatch({type:'pilotStatus',chat:'PA'})).active&&(await dispatch({type:'pilotStatus',chat:'PB'})).active&&(await dispatch({type:'pilotStatus',chat:'PC'})).active,'individual pause isolated');
 await dispatch({type:'pilotPauseAll',explicit:true});ok(!(await dispatch({type:'pilotStatus'})).sessions.some(x=>x.active),'global pause all');
 {
 const initial=await dispatch({type:'getDefaults'}),prefsBefore=JSON.stringify(local.cmF4Preferences),sessionsBefore=JSON.stringify(session),startsBefore=starts.length;
 ok(initial.message==='Continuá'&&initial.auto.delayMs===10000&&initial.auto.limit===50&&initial.auto.periodic?.every===10&&initial.auto.periodic.message==="Verificá si seguimos alineados con el objetivo central del proyecto o la investigación y si estamos logrando avances sustantivos. Evaluá si estamos sobrefragmentando el trabajo o los experimentos, y si podemos optimizar, agrupar o paralelizar tareas compatibles sin sacrificar calidad ni rigor. Ajustá el enfoque cuando corresponda y continuá con la estrategia más eficiente.",'factory defaults 50 with audit every 10');
 ok(JSON.stringify(local.cmF4Preferences.PA.auto)===JSON.stringify(initial.auto),'fresh registration inherits factory defaults');
 const legacyDefault={message:'Synthetic custom [[CM:READY:{{CM_NONCE}}]]',auto:{delayMs:10000,limit:17}};local.cmF9Defaults=clone(legacyDefault);
 ok(JSON.stringify(await dispatch({type:'getDefaults'}))===JSON.stringify(legacyDefault),'valid stored custom default preserved');
 ok((await dispatch({type:'saveDefaults',explicit:true,...legacyDefault})).status.includes('GUARDADOS'),'custom legacy template explicitly saveable');
 ok(JSON.stringify(await dispatch({type:'getDefaults'}))===JSON.stringify(legacyDefault),'custom legacy template round trip');
 local.cmF9Defaults={message:'invalid',auto:{delayMs:10000,limit:0}};
 ok((await dispatch({type:'getDefaults'})).status.includes('NO SE PUDIERON RECUPERAR')&&local.cmF9Defaults.auto.limit===0,'invalid stored default reported, not silently replaced');
 tabs.set(997,{id:997,url:'https://fixture.invalid/c/INVALIDDEFAULT',doc:'D997',active:true});ok((await reg('INVALIDDEFAULT',997)).status.includes('NO SE PUDIERON RECUPERAR')&&!local.cmF4Preferences.INVALIDDEFAULT,'invalid default not silently assigned to new registration');
 delete local.cmF9Defaults;
 const auto={delayMs:3210,limit:17,periodic:{every:10,message:'Synthetic audit'}},cfg=CMF4.config({base:'component'});const save=await dispatch({type:'saveDefaults',explicit:true,message:'Synthetic continue',auto,cfg,expected:'WAITING',chat:'PRIVATE_CANARY',seed:'PRIVATE_CANARY',handoffBalance:{remaining:9}});
 ok(save.status.includes('GUARDADOS'),'reusable defaults explicit save');
 const d=await dispatch({type:'getDefaults'});ok(d.auto.periodic.every===10&&d.auto.periodic.message==='Synthetic audit'&&d.expected==='WAITING'&&d.cfg.base==='component','reusable defaults all fields');
 ok(!JSON.stringify(d).includes('PRIVATE_CANARY')&&!Object.hasOwn(d,'handoffBalance'),'defaults exclude identity and one shot fields');
 ok(JSON.stringify(local.cmF4Preferences)===prefsBefore&&JSON.stringify(session)===sessionsBefore&&starts.length===startsBefore,'defaults do not mutate registered chats or sessions');
 dispatch=boot();ok(JSON.stringify(await dispatch({type:'getDefaults'}))===JSON.stringify(d),'defaults persist across worker restart');
 ok((await dispatch({type:'saveDefaults',explicit:true,message:'bad',auto:{...auto,periodic:{every:0,message:'X'}}})).status.includes('INVÁLIDOS')&&JSON.stringify(await dispatch({type:'getDefaults'}))===JSON.stringify(d),'invalid periodic leaves defaults intact');
 tabs.set(998,{id:998,url:'https://fixture.invalid/c/PRESETTEST',doc:'D998',active:true});ok((await reg('PRESETTEST',998)).status==='REGISTRADA','register with new reusable defaults');const v=local.cmF4Preferences.PRESETTEST;ok(v.auto.periodic.every===10&&v.cfg.base==='component'&&v.expected==='WAITING','new record inherits full settings');
 await dispatch({type:'saveDefaults',explicit:true,message:'Continuá',auto:{delayMs:10000,limit:2,periodic:null},cfg:{},expected:'READY'});ok(!(await dispatch({type:'getDefaults'})).auto.periodic&&v.auto.periodic.every===10,'disable periodic only in default');
 const request=m=>new Promise((resolve,reject)=>{if(listener(m,{url:'chrome-extension://fixture/monitor.html'},resolve)!==true)reject(Error('fixture request rejected'));});
 const dlog=()=>request({type:'diagnosticExport',explicit:true,hours:0,failures:false});
 const before=starts.length;delete local.cmTechnicalLogV1;
 await request({type:'diagnosticUI',explicit:true,action:'uiBlocked',code:'BLOCKED_CONNECTION',chat:'PRIVATE_CANARY'});
 await request({type:'diagnosticUI',explicit:true,action:'uiBlocked',code:'PRIVATE_CANARY',chat:'PRIVATE_CANARY'});
 const exported=(await dlog()).diagnostic;ok(exported.events.length===1&&exported.events[0].chat==='Chat 1'&&!JSON.stringify(exported).includes('PRIVATE_CANARY'),'runtime UI event export is pseudonymized');
 ok((await request({type:'diagnosticExport',hours:0,failures:false})).status.includes('NO CONFIRMADO'),'explicit export required');
 ok(starts.length===before,'logging never sends');
 failDiagnosticWrite=true;const result=await request({type:'diagnosticUI',explicit:true,action:'uiError',code:'EXCEPTION',chat:'PRIVATE_CANARY'});ok(result.ok===true&&(await dlog()).diagnostic.writeFailures===1,'log write failure nonfatal and counted');
 dispatch=boot();ok((await dlog()).diagnostic.events.length===1,'durable log survives simulated worker restart');
 const missing=await request({type:'pilotStart',chat:'MISSING_SYNTH',explicit:true});ok(!missing.job&&starts.length===before,'rejected startup never sends');const after=(await dlog()).diagnostic;ok(after.events.some(e=>e.action==='pilotStart'&&e.code==='REQUEST')&&after.events.some(e=>e.action==='pilotStart'&&e.code!=='REQUEST'),'startup request and rejection recorded');
 ok(!JSON.stringify(after).includes('MISSING_SYNTH'),'startup identifier stays private');
 }
 {const row={registered:true,pending:1,report:{storedActive:true},session:{active:false}};ok(CMF4.presentation(row).key==='attention','orphan pending report no longer shown running');ok(CMF4.presentation({registered:true,session:{active:true,status:'ESPERANDO FIN DE GENERACIÓN'}}).detail.includes('aún no se confirmó el envío'),'reserved generation not presented as sent');const ev=CMF4.diagnostic.event('sessionStopped','REJECTED','SYNTH',10,0,{status:'NO ENVIADO',trace:[{event:'NO ENVIADO',reason:'TEXTO NO ACEPTADO'}]});ok(ev.reasonCode==='TEXT_NOT_ACCEPTED','specific diagnostic reason');const privateEvent=CMF4.diagnostic.event('sessionStopped','REJECTED','SYNTH',10,0,{reason:'PRIVATE_CANARY'});ok(privateEvent.reasonCode==='OTHER'&&!JSON.stringify(privateEvent).includes('PRIVATE_CANARY'),'unknown reason never exported');const exported=CMF4.diagnostic.exportLog({events:[ev,privateEvent]},{now:20,hours:0});ok(exported.events[0].reasonCode==='TEXT_NOT_ACCEPTED','reason survives safe export');}
 {
 const chat='RECOVERYTEST',tab=997;tabs.set(tab,{id:tab,url:'https://fixture.invalid/c/'+chat,doc:'D997',active:true});ok((await reg(chat,tab)).status==='REGISTRADA','recovery fixture registered');
 const first=await send(chat,'Synthetic recovery');const before=starts.length;ok(first.report.active,'recovery fixture has live observation');
 tabs.get(tab).readFailure=true;const unknown=await status(chat);ok(unknown.report.liveUnknown&&unknown.report.active&&local['cm046-report-'+first.job.id].active,'read failure not terminal and preserves reservation');ok(!(await send(chat)).job&&starts.length===before,'read failure never permits duplicate');
 tabs.get(tab).stopFailure=true;const confirm={type:'reconcileTarget',alias:chat,chat,explicit:true,humanVerified:true};ok((await dispatch(confirm)).status.includes('NO SE PUDO CONFIRMAR')&&local['cm046-report-'+first.job.id].active,'failed stop leaves uncertain job blocked');
 delete tabs.get(tab).readFailure;delete tabs.get(tab).stopFailure;tabs.get(tab).readWrongRoute=true;ok((await status(chat)).report.liveUnknown&&!(await send(chat)).job&&starts.length===before,'route rejection is not proof of terminal observation');delete tabs.get(tab).readWrongRoute;tabs.get(tab).stopWrongRoute=true;ok((await dispatch(confirm)).status.includes('NO SE PUDO CONFIRMAR')&&local['cm046-report-'+first.job.id].active,'stop route rejection cannot clear reservation');delete tabs.get(tab).stopWrongRoute;
 ok((await dispatch(confirm)).status==='ENTREGA CONCILIADA'&&local['cm046-report-'+first.job.id].delivery==='RECONCILED'&&starts.length===before,'explicit reconciliation stops live observer without sending');
 const second=await send(chat,'Synthetic new order');ok(second.job&&starts.length===before+1,'new deliberate order after reconciliation');
 running.delete(second.job.id);const missing=await status(chat);ok(missing.report.archived&&!missing.report.active&&local['cm046-report-'+second.job.id].active,'confirmed missing observer differs from transport failure, pending still durable');
 ok(!(await send(chat)).job&&starts.length===before+1,'missing observer never permits blind retry');
 ok(CMF4.diagnostic.transition({status:'OBSERVANDO',active:true,delivery:'RESERVED'},{status:'ESPERANDO FIN DE GENERACIÓN',active:true,delivery:'RESERVED'})==='WAIT_GENERATION','diagnostic records wait transition');ok(CMF4.diagnostic.transition({status:'ESPERANDO FIN DE GENERACIÓN',active:true,delivery:'RESERVED'},{status:'ESPERANDO FIN DE GENERACIÓN',active:true,delivery:'RESERVED',trace:['CANARY']})===null,'unchanged semantic state does not flood log');
 }
 {
 const chat='DEPARTEDA',next='DEPARTEDB',tab=996;tabs.set(tab,{id:tab,url:'https://fixture.invalid/g/P/c/'+chat,doc:'D996',active:true});ok((await reg(chat,tab)).status==='REGISTRADA','departed recovery origin');const order=await send(chat,'Synthetic pending old order'),before=starts.length;ok(order.report.active,'departed recovery pending');
 const confirm={type:'reconcileTarget',alias:chat,chat,explicit:true,humanVerified:true};
 tabs.get(tab).denied=true;ok((await dispatch(confirm)).status.includes('NO SE PUDO CONFIRMAR LA SALIDA')&&local['cm046-report-'+order.job.id].active,'permission failure on same chat cannot clear delivery');delete tabs.get(tab).denied;
 tabs.get(tab).url='https://fixture.invalid/g/P/c/'+next;
 tabs.get(tab).stopFailure=true;ok((await dispatch(confirm)).status.includes('NO SE PUDO CONFIRMAR LA DETENCIÓN')&&local['cm046-report-'+order.job.id].active,'same document SPA failed stop cannot clear delivery');delete tabs.get(tab).stopFailure;
 tabs.get(tab).doc='D996new';
 const update={type:'updateDestination',alias:chat,chat,name:chat,newChat:next,tabId:tab,url:tabs.get(tab).url,explicit:true};
 ok((await dispatch(update)).status.includes('REVISÁ LA ENTREGA ANTERIOR'),'rebind preserves unresolved delivery');
 ok((await dispatch({...confirm,humanVerified:false})).status.includes('NO CONFIRMADA'),'departure not sufficient without human review');
 tabs.get(tab).pendingUrl='https://fixture.invalid/g/P/c/'+chat;ok((await dispatch(confirm)).status.includes('NO SE PUDO CONFIRMAR LA SALIDA'),'pending navigation not definite departure');delete tabs.get(tab).pendingUrl;
 ok((await dispatch(confirm)).status==='ENTREGA CONCILIADA'&&local['cm046-report-'+order.job.id].delivery==='RECONCILED'&&starts.length===before,'explicit historical reconciliation no send into successor');
 ok((await dispatch(update)).status.startsWith('CHAT ACTUALIZADO')&&local.cmF4Preferences[chat].chat===next&&starts.length===before,'same tab handoff after recovery succeeds without send');
 const newOrder=await send(chat,'Synthetic new chat',{chat:next});ok(newOrder.job?.chat===next&&starts.length===before+1,'new explicit order only after recovered handoff');ok(local['cm046-report-'+order.job.id].delivery==='RECONCILED','old report retained');
 }
 {
 const chat='SPARECON',tab=9949;tabs.set(tab,{id:tab,url:'https://fixture.invalid/g/P/c/'+chat,doc:'SPA-DOC',active:true});ok((await reg(chat,tab)).status==='REGISTRADA','SPA reconciliation target');const order=await send(chat,'Synthetic prior'),before=starts.length;tabs.get(tab).url='https://fixture.invalid/g/P/c/SPANEXT';const confirm={type:'reconcileTarget',alias:chat,chat,explicit:true,humanVerified:true};ok((await dispatch(confirm)).status==='ENTREGA CONCILIADA'&&local['cm046-report-'+order.job.id].delivery==='RECONCILED'&&starts.length===before,'same document exact stop and explicit reconciliation, no send');const update=await dispatch({type:'updateDestination',alias:chat,chat,name:chat,newChat:'SPANEXT',tabId:tab,url:tabs.get(tab).url,explicit:true});ok(update.status.startsWith('CHAT ACTUALIZADO')&&typeof update.revision==='string'&&starts.length===before,'rebind after same document reconciliation returns new revision');
 }
 {
 const chat='ORPHANPILOT',tab=995;tabs.set(tab,{id:tab,url:'https://fixture.invalid/c/'+chat,doc:'D995',active:true});ok((await reg(chat,tab)).status==='REGISTRADA','orphan pilot registration');
 const order={type:'pilotStart',alias:chat,chat,text:CMF4.withProtocolV2('Continuá'),explicit:true,supervised:true,auto:{delayMs:4000,limit:2}},first=await dispatch(order),before=starts.length;ok(first.report.active,'orphan pilot seed');
 const p=local['cmF7Pilot-'+chat],sender={url:tabs.get(tab).url,tab:{id:tab},frameId:0,documentId:'D995'},msg=m=>new Promise(resolve=>{if(!listener(m,sender,resolve))resolve({accepted:false});});
 ok(!(await msg({type:'pilotCaptured',token:p.token,job:p.job})).accepted&&local['cmF7Pilot-'+chat].stage==='GENERATION','premature capture cannot declare countdown');
 tabs.get(tab).readFailure=true;ok((await status(chat)).report.liveUnknown&&(await dispatch({type:'pilotStatus',chat})).active,'temporary read failure does not revoke valid local authority');delete tabs.get(tab).readFailure;
 running.delete(first.job.id);ok((await status(chat)).report.archived&&!(await dispatch({type:'pilotStatus',chat})).active&&local['cmF6PilotCancel-'+p.token]===true,'confirmed missing observer revokes orphan pilot');
 ok(local['cm046-report-'+first.job.id].active&&!(await dispatch(order)).job&&starts.length===before,'orphan recovery retains uncertain delivery');
 ok(!(await msg({type:'pilotCaptured',token:p.token,job:p.job})).accepted&&!(await msg({type:'pilotEnded',token:p.token,job:p.job,reason:'LIMIT'})).accepted,'late events cannot restore orphan authority');
 ok((await dispatch({type:'reconcileTarget',alias:chat,chat,explicit:true,humanVerified:true})).status==='ENTREGA CONCILIADA','orphan reconciles explicitly');
 const next=await dispatch(order);ok(next.job&&starts.length===before+1&&local['cmF7Pilot-'+chat].token!==p.token,'explicit fresh start after orphan recovery');
 ok(!(await msg({type:'pilotEnded',token:p.token,job:p.job,reason:'LIMIT'})).accepted&&(await dispatch({type:'pilotStatus',chat})).active,'old event cannot stop new session');
 }
 {
 const chat='OLDTABRECOVERY',old=994,newTab=993;tabs.set(old,{id:old,url:'https://fixture.invalid/c/'+chat,doc:'D994',active:true});ok((await reg(chat,old)).status==='REGISTRADA','other tab recovery origin');
 const first=await send(chat,'Synthetic old tab'),before=starts.length;ok(first.report.active,'other tab pending');
 delete session.cmF4Targets[chat];tabs.set(newTab,{id:newTab,url:'https://fixture.invalid/c/'+chat,doc:'D993',active:true});ok((await reg(chat,newTab)).status==='REGISTRADA','rebind after lost binding');
 const confirm={type:'reconcileTarget',alias:chat,chat,explicit:true,humanVerified:true};ok((await dispatch(confirm)).status.includes('PUEDE SEGUIR ACTIVA')&&local['cm046-report-'+first.job.id].active,'old live tab cannot be marked reconciled from new tab');
 tabs.delete(old);queryFailure=true;ok((await dispatch(confirm)).status.includes('PUEDE SEGUIR ACTIVA'),'failed tab enumeration does not establish closure');queryFailure=false;
 ok((await dispatch(confirm)).status==='ENTREGA CONCILIADA'&&local['cm046-report-'+first.job.id].delivery==='RECONCILED'&&starts.length===before,'confirmed old tab closure allows explicit reconciliation');
 ok((await send(chat,'Synthetic new tab')).job?.tabId===newTab&&starts.length===before+1,'only explicit new order after old tab recovery');
 }
 const oldDefault=(await dispatch({type:'getDefaults'}));ok(oldDefault.message==='Continuá','initial defaults');ok((await dispatch({type:'saveDefaults',message:'x',auto:{delayMs:20,limit:4}})).status.includes('INVÁLIDOS'),'defaults explicit');ok((await dispatch({type:'saveDefaults',explicit:true,message:'  Siguiente  ',auto:{delayMs:20,limit:4}})).status.includes('GUARDADOS'),'save defaults exact');tabs.set(99,{id:99,url:'https://fixture.invalid/c/NEWDEF',doc:'D99',active:true});ok((await reg('NEWDEF',99)).status==='REGISTRADA'&&local.cmF4Preferences.NEWDEF.message==='  Siguiente  '&&local.cmF4Preferences.NEWDEF.auto.limit===4,'defaults apply only new chat');ok(local.cmF4Preferences.SAVE.message==='Next session','existing settings intact');ok(CMF4.presentation({session:{active:true,temporaryWait:true,waitStreak:1,status:'ESPERA DE 60 S',estimatedDueAt:2000}},3000).detail.includes('comprobación pendiente'),'countdown display not authority');
 {
 const P=CMF4.projects,group=P.addProject(P.empty(),'PRJX','Uno'),two=P.addProject(group,'PRJY','Dos'),attached=P.attach(two,'PRJX','A',['A']),moved=P.move(attached,'A','PRJY',['A']);ok(moved.links[0].projectId==='PRJY'&&attached.links[0].projectId==='PRJX','move project without altering original');ok(P.move(moved,'A',null,['A']).links.length===0,'detach ordinary link');
 const prefs={A:{chat:'A',url:'https://fixture.invalid/c/A',message:'  Exacto  ',expected:'READY',cfg:{},auto:{delayMs:0,limit:90}}},source={B:{...prefs.A,chat:'B',url:'https://fixture.invalid/g/P/c/B'}},data=CMF4.backup.exportConfig(source,P.attach(two,'PRJY','B',['B']));const plan=CMF4.backup.plan(data,prefs,group);
 ok(plan.prefs.A===prefs.A&&plan.prefs.B.message==='  Exacto  '&&plan.prefs.B.auto.limit===90&&plan.prefs.B.auto.delayMs===0,'backup exact settings no clamp');ok(plan.projects.links.some(l=>l.chat==='B'&&l.projectId==='PRJY'),'backup link');
 const advanced={delayMs:1000,limit:9,periodic:{every:3,message:'A'},periodicRules:[{every:5,message:'B'}],instructionMode:'minimal'},newSource={B:{...source.B,auto:advanced}},v2=CMF4.backup.exportConfig(newSource,P.empty());
 ok(data.version===1&&v2.version===2,'backup version only when advanced settings present');
 ok(JSON.stringify(CMF4.backup.plan(v2,{},P.empty()).prefs.B.auto)===JSON.stringify(advanced),'advanced backup round trip');
 const v3=CMF4.backup.exportConfig({B:{...source.B,auto:{...advanced,waitDelays:[60000,300000,600000]}}},P.empty());ok(v3.version===3&&JSON.stringify(CMF4.backup.plan(v3,{},P.empty()).prefs.B.auto.waitDelays)==='[60000,300000,600000]','custom waiting backup round trip');
 ok(JSON.stringify(CMF4.backup.plan({...v2,version:1},{},P.empty()).prefs.B.auto)===JSON.stringify(advanced),'transitional v1 advanced backup remains readable');
 const oldPrefs={B:{...source.B,auto:{delayMs:1,limit:2}}};ok(CMF4.backup.plan(v2,oldPrefs,P.empty()).prefs.B===oldPrefs.B,'advanced import does not overwrite existing');
 let invalidAdvanced=false;try{CMF4.backup.plan({...v2,targets:[{...v2.targets[0],auto:{...advanced,periodicRules:[{every:0,message:'B'}]}}]},{},P.empty());}catch{invalidAdvanced=true;}ok(invalidAdvanced,'invalid advanced backup rejected');
 const advImport={...v2,targets:[{...v2.targets[0],alias:'ADVBACKUP',chat:'ADVBACKUP',url:'https://fixture.invalid/c/ADVBACKUP'}]},beforeAdv=starts.length,sessionAdv=JSON.stringify(session),pre=await dispatch({type:'configPreview',explicit:true,backup:advImport});
 ok(pre.summary.added.includes('ADVBACKUP')&&!local.cmF4Preferences.ADVBACKUP,'advanced preview read only');
 ok((await dispatch({type:'configImport',explicit:true,backup:advImport,signature:pre.signature})).status.includes('IMPORTADO')&&JSON.stringify(local.cmF4Preferences.ADVBACKUP.auto)===JSON.stringify(advanced)&&JSON.stringify(session)===sessionAdv&&starts.length===beforeAdv,'advanced import preserves settings without authority or send');
 const conflict=CMF4.backup.plan(CMF4.backup.exportConfig({A:source.B},P.empty()),prefs,group);ok(conflict.summary.skipped.length===1&&!conflict.prefs.B,'conflict skipped');
 let bad=false;try{CMF4.backup.plan({...data,targets:[{...data.targets[0],chat:'OTHER'}]},prefs,group);}catch{bad=true;}ok(bad,'backup route mismatch rejected');
 const before=JSON.stringify(local.cmF4Preferences);const imported={...data,targets:[{...data.targets[0],alias:'NEWBACKUP',chat:'NEWBACKUP',url:'https://fixture.invalid/c/NEWBACKUP'}],projects:P.empty()};const preview=await dispatch({type:'configPreview',explicit:true,backup:imported});ok(preview.summary.added[0]==='NEWBACKUP'&&JSON.stringify(local.cmF4Preferences)===before,'preview read only');ok((await dispatch({type:'configImport',explicit:true,backup:imported,signature:'stale'})).status.includes('CAMBIARON'),'stale preview rejected');ok((await dispatch({type:'configImport',explicit:true,backup:imported,signature:preview.signature})).status.includes('IMPORTADO')&&local.cmF4Preferences.NEWBACKUP.auto.limit===90&&!session.cmF4Targets.NEWBACKUP,'import no registration or clamp');
 }
 {
 const P=CMF4.projects,initial=P.attach(P.addProject(P.empty(),'PRJARCH','Grupo'),'PRJARCH','A',['A']),archived=P.archiveProject(initial,'PRJARCH',true);ok(archived.projects[0].archived===true&&JSON.stringify(archived.links)===JSON.stringify(initial.links)&&!initial.projects[0].archived,'archive preserves all links');ok(P.archiveProject(archived,'PRJARCH',false).projects[0].archived===false,'restore project');
 const state=await dispatch({type:'listProjects'}),project=state.projects.projects[0];if(project){const original=JSON.stringify(local.cmF8Projects.links);ok((await dispatch({type:'archiveProject',projectId:project.id,archived:true})).status.includes('NO CONFIRMADA'),'archive explicit');ok((await dispatch({type:'archiveProject',projectId:project.id,archived:true,explicit:true})).status==='PROYECTO ARCHIVADO'&&JSON.stringify(local.cmF8Projects.links)===original,'archive worker non destructive');ok((await dispatch({type:'archiveProject',projectId:project.id,archived:false,explicit:true})).status==='PROYECTO RESTAURADO','restore worker');}
 const backup=CMF4.backup.exportConfig({},archived),plan=CMF4.backup.plan(backup,{},P.empty());ok(plan.projects.projects[0].archived===true,'backup archived grouping');
 ok(listener({type:'listTargets'},{url:'chrome-extension://fixture/monitor.html?side=1'},()=>{})===true,'side UI exact sender');ok(listener({type:'listTargets'},{url:'chrome-extension://fixture/monitor.html?side=1&evil=1'},()=>{})===false,'side sender exact only');
 }
 {
 const url='chrome-extension://fixture/monitor.html?panel=1',request={type:'focusPanel',explicit:true},before=createdTabs.length,startsBefore=starts.length;
 tabs.set(700,{id:700,url,windowId:8});ok((await dispatch(request)).ok&&focusedTabs.at(-1).id===700&&focusedWindows.at(-1).id===8&&createdTabs.length===before,'focus existing panel and window');
 await commandListener('focus-monitor-panel');ok(focusedTabs.at(-1).id===700&&createdTabs.length===before,'keyboard command uses same navigation');
 delete tabs.get(700).url;contexts=[{tabId:700,documentUrl:url}];ok((await dispatch(request)).ok&&focusedTabs.at(-1).id===700,'own runtime context identifies hidden URL');
 tabs.get(700).pendingUrl='https://fixture.invalid/c/OTHER';contexts=[];queryFailure=true;ok(!(await dispatch(request)).ok&&createdTabs.length===before,'failed query no implicit duplicate');queryFailure=false;tabs.delete(700);
 await Promise.all([dispatch(request),commandListener('focus-monitor-panel')]);ok(createdTabs.length===before+1&&createdTabs.at(-1).url===url&&focusedTabs.at(-1).id===1000,'concurrent commands create once');
 await commandListener('unrelated');ok(createdTabs.length===before+1&&starts.length===startsBefore,'navigation does not inject or send');
 }
 {
 const chat='INBOXREPLY';tabs.set(901,{id:901,url:'https://fixture.invalid/c/'+chat,doc:'D901',active:true});
 ok((await reg(chat,901)).status==='REGISTRADA','inbox response target registered');
 const seed=await send(chat,'Synthetic initial');finish(seed.job,'MARKER_RECEIVED','WAITING');
 local['cm046-report-'+seed.job.id].match=true;local['cm046-report-'+seed.job.id].ambiguous=false;
 local['cmF7Pilot-'+chat]={chat,alias:chat,job:seed.job.id,token:'INBOXTEST',active:false,phase:'PILOTO DETENIDO',reason:'RESULTADO GUARDADO'};
 const a=(await dispatch({type:'listInbox'})).candidates.find(x=>x.chat===chat);
 ok(!!a,'inbox candidate exact finished job');
 const req=await dispatch({type:'saveInbox',explicit:true,chat,job:a.job,signature:a.signature,summary:'Synthetic request',reply:'  Synthetic exact reply  ',severity:'critical'});
 const order={type:'sendTarget',alias:chat,chat,explicit:true,text:CMF4.withProtocolV2('  Synthetic exact reply  ','minimal'),inboxId:req.id,inboxSignature:a.signature};
 const before=starts.length;
 const ar={type:'archiveInbox',id:req.id,signature:a.signature,archived:true,explicit:true};
 ok(!(await dispatch({...ar,explicit:false})).archived,'archive explicit');
 ok((await dispatch(ar)).archived===true,'archive request');
 ok(!(await dispatch(order)).job&&starts.length===before,'archived request cannot send');
 ok((await dispatch({...ar,archived:false})).archived===false,'restore request without sending');
 ok(!(await dispatch({...order,text:CMF4.withProtocolV2('different')})).job&&starts.length===before,'changed text rejected');
 ok(!(await dispatch({...order,text:'  Synthetic exact reply  '})).job&&starts.length===before,'inbox receipt cannot be resolved without marker');
 ok(!(await dispatch({...order,inboxSignature:'old'})).job&&starts.length===before,'stale signature rejected');
 const out=await dispatch(order);ok(out.job&&starts.length===before+1,'explicit exact response sends once in fixture');
 let view=(await dispatch({type:'listInbox'})).entries.find(x=>x.id===req.id);
 ok(view.responseJob===out.job.id&&view.responseState==='sending','response job durable and visible');
 ok((await dispatch(ar)).status.includes('REVISÁ LA ENTREGA'),'active response cannot archive');
 finish(out.job,'MARKER_RECEIVED','READY');view=(await dispatch({type:'listInbox'})).entries.find(x=>x.id===req.id);
 ok(view.responseState==='delivered'&&!view.current,'correlated response historical');
 ok((await dispatch(ar)).archived===true&&(await dispatch({type:'listInbox'})).entries.find(x=>x.id===req.id).responseState==='delivered','archive completed preserves evidence');
 ok(!(await dispatch(order)).job&&starts.length===before+1,'no duplicate request response');
 ok(!(await dispatch({type:'recoverInbox',explicit:true,id:req.id,signature:a.signature,responseJob:out.job.id})).status.includes('RECUPERADA'),'delivered response never recoverable');
 }
 {
 const chat='INBOXRESUME';tabs.set(902,{id:902,url:'https://fixture.invalid/c/'+chat,doc:'D902',active:true});
 ok((await reg(chat,902)).status==='REGISTRADA','resume target registered');
 const seed=await send(chat,'Synthetic initial');finish(seed.job,'MARKER_RECEIVED','WAITING');
 local['cm046-report-'+seed.job.id].match=true;local['cm046-report-'+seed.job.id].ambiguous=false;
 local['cmF7Pilot-'+chat]={chat,alias:chat,job:seed.job.id,token:'INBOXRESUMETEST',active:false,phase:'PILOTO DETENIDO',reason:'RESULTADO GUARDADO'};
 const a=(await dispatch({type:'listInbox'})).candidates.find(x=>x.chat===chat);
 const req=await dispatch({type:'saveInbox',explicit:true,chat,job:a.job,signature:a.signature,summary:'Synthetic request',reply:'  Resume exactly  ',severity:'normal'});
 const plan=CMF4.planSession({text:'Habitual',seed:'  Resume exactly  ',auto:{delayMs:4000,limit:3,instructionMode:'minimal'},mode:'new'});
 const order={type:plan.kind,alias:chat,chat,explicit:true,...plan.fields,inboxId:req.id,inboxSignature:a.signature};
 const before=starts.length;
 ok(!(await dispatch({...order,inboxSignature:'wrong'})).job&&local['cmF7Pilot-'+chat].job===seed.job.id,'invalid linked resume preserves old pilot');
 const cutToken='PRESEED_TEST';local['cmF7Pilot-'+chat]={chat,alias:chat,token:cutToken,tabId:902,documentId:'D902',url:tabs.get(902).url,job:'',attempt:0,phase:'STARTING',active:true,inboxSource:{job:a.job,signature:a.signature,lineId:a.lineId,kind:a.kind,report:JSON.stringify(local['cm046-report-'+seed.job.id])}};
 session['cmF7Session-'+chat]={chat,tabId:902,documentId:'D902',token:cutToken};await dispatch({type:'pilotPause',chat,explicit:true});
 ok((await dispatch({type:'listInbox'})).entries.find(x=>x.id===req.id).current&&starts.length===before,'pre-seed interruption preserves request; explicit pause no send');
 const out=await dispatch(order);ok(out.job&&starts.length===before+1,'linked resume sends one seed');
 const view=(await dispatch({type:'listInbox'})).entries.find(x=>x.id===req.id),pilot=local['cmF7Pilot-'+chat];
 ok(view.responseJob===out.job.id&&view.responseState==='sending'&&pilot.job===out.job.id&&pilot.attempt===0&&pilot.limit===3&&!pilot.inboxSource,'request and pilot share reservation');
 ok(CMF4.cleanMessage(pilot.message)==='Habitual'&&CMF4.templateInfo(pilot.message).revision==='minimal-explicit','habitual message and minimal envelope preserved');
 const protectedRows=CMF4.history.entries(local).filter(x=>[seed.job.id,out.job.id].includes(x.id));
 ok(protectedRows.length===2&&protectedRows.every(x=>!x.eligible),'source and response protected from cleanup');
 await dispatch({type:'pilotPause',chat,explicit:true});finish(out.job,'UNCERTAIN','UNKNOWN');
 const recover={type:'recoverInbox',explicit:true,id:req.id,signature:a.signature,responseJob:out.job.id};
 ok(!(await dispatch(recover)).status.includes('RECUPERADA'),'uncertain request not recoverable');
 finish(out.job,'NOT_SENT','UNKNOWN');
 ok((await dispatch({type:'listInbox'})).entries.find(x=>x.id===req.id).recoverable,'exact failed request recoverable');
 ok((await dispatch(recover)).status.includes('RECUPERADA')&&starts.length===before+1,'recover request without send');
 const retry=(await dispatch({type:'listInbox'})).entries.find(x=>x.id===req.id);
 ok(retry.current&&!retry.responseJob&&retry.responseHistory[0]===out.job.id,'original request recovered with failure history');
 ok(!(await dispatch(recover)).status.includes('RECUPERADA'),'recovery cannot be repeated');
 const originalSource=clone(local['cm046-report-'+seed.job.id]);local['cm046-report-'+seed.job.id].status='CHANGED';ok(!(await dispatch(order)).job&&starts.length===before+1,'source report mutation invalidates recovery');local['cm046-report-'+seed.job.id]=originalSource;
 const retried=await dispatch(order);ok(retried.job&&starts.length===before+2,'fresh explicit order can use recovered request');
 ok(!CMF4.history.entries(local).find(x=>x.id===out.job.id).eligible,'failed response protected after retry');
 }
 {
 const root='Synthetic research',second=root+' (2)',third=root+' (3)',tab=903;
 tabs.set(tab,{id:tab,url:'https://fixture.invalid/g/P/c/NAMEA',doc:'D903a',active:true});
 ok((await reg(root,tab)).status==='REGISTRADA','numbered origin registered');
 const line=(await dispatch({type:'monitorSnapshot'})).rows.find(x=>x.chat==='NAMEA').lineId;
 tabs.get(tab).url='https://fixture.invalid/g/P/c/NAMEB';tabs.get(tab).doc='D903b';
 ok((await reg(second,tab)).status==='REGISTRADA','numbered successor registered');
 const hand={type:'replaceProjectChat',alias:root,chat:'NAMEA',newAlias:second,newChat:'NAMEB',inherit:true,keepAlias:true,numberedAlias:true,explicit:true};
 const before=starts.length;
 ok((await dispatch(hand)).status==='CONVERSACIÓN REEMPLAZADA','numbered successor handoff');
 let row=(await dispatch({type:'monitorSnapshot'})).rows.find(x=>x.chat==='NAMEB');
 ok(row.alias===second&&row.lineId===line&&!local.cmF4Preferences[root]&&starts.length===before,'numbered final alias, stable logical identity, no send');
 tabs.get(tab).url='https://fixture.invalid/g/P/c/NAMEC';tabs.get(tab).doc='D903c';
 ok((await reg(third,tab)).status==='REGISTRADA','next numbered successor');
 ok((await dispatch({...hand,alias:second,chat:'NAMEB',newAlias:third,newChat:'NAMEC'})).status==='CONVERSACIÓN REEMPLAZADA','successive numbering');
 row=(await dispatch({type:'monitorSnapshot'})).rows.find(x=>x.chat==='NAMEC');
 ok(row.alias===third&&row.lineId===line&&starts.length===before,'same line through second handoff');
 }
 {
 const root='Direct synthetic',name='Direct synthetic renamed',tab=904;
 tabs.set(tab,{id:tab,url:'https://fixture.invalid/g/P/c/DIRECTA',doc:'D904a',active:true});
 ok((await reg(root,tab)).status==='REGISTRADA','direct origin registered');
 const old=(await dispatch({type:'monitorSnapshot'})).rows.find(x=>x.chat==='DIRECTA'),before=starts.length;
 tabs.get(tab).url='https://fixture.invalid/g/P/c/DIRECTB';tabs.get(tab).doc='D904b';
 const update={type:'updateDestination',alias:root,chat:'DIRECTA',name,newChat:'DIRECTB',tabId:tab,url:tabs.get(tab).url,explicit:true};
 ok(!(await dispatch({...update,explicit:false})).status.includes('CHAT ACTUALIZADO'),'direct requires explicit user action');
 ok(!(await dispatch({...update,name:'J96'})).status.includes('CHAT ACTUALIZADO'),'existing name rejected');
 ok((await dispatch(update)).status.startsWith('CHAT ACTUALIZADO'),'direct update one operation');
 let rows=(await dispatch({type:'monitorSnapshot'})).rows,row=rows.find(x=>x.chat==='DIRECTB');
 ok(row.alias===name&&row.lineId===old.lineId&&row.registered&&!rows.some(x=>x.chat==='DIRECTA'),'one row same lineage and new alias');
 ok(row.message===old.message&&JSON.stringify(row.auto)===JSON.stringify(old.auto)&&starts.length===before,'settings unchanged no send');
 tabs.get(tab).url='https://fixture.invalid/g/P/c/DIRECTC';tabs.get(tab).doc='D904c';
 failSessionRename=true;
 const again={...update,alias:name,chat:'DIRECTB',newChat:'DIRECTC',url:tabs.get(tab).url};
 ok((await dispatch(again)).status.includes('RELEVO GUARDADO'),'direct same alias interrupted session write');
 rows=(await dispatch({type:'monitorSnapshot'})).rows;row=rows.find(x=>x.chat==='DIRECTC');
 ok(row.alias===name&&row.lineId===old.lineId&&!row.registered&&!rows.some(x=>x.chat==='DIRECTB'),'direct local commit remains one row');
 ok((await dispatch({type:'reconnectTarget',alias:name,chat:'DIRECTC',explicit:true})).status==='CONVERSACIÓN REEMPLAZADA','direct recovery journal');
 ok(session.cmF4Targets[name].chat==='DIRECTC'&&!local.cmC2Handoff&&starts.length===before,'direct recovered without send');
 }
 {
 const resume={wasEnabled:true,remaining:3,limit:5,attempt:2,protocolVersion:2,delayMs:10000,waitStreak:0};
 const proof={chat:'NEW',lineId:'LINE',documentId:'DOC',source:'manual-verified',turn:'TURN',final:true,latest:true,assistant:true,unambiguous:true,humanChanged:false,blocked:false,draftEmpty:true,explicitState:true,state:'READY',finishedAt:1000};
 const evaluate=(p=proof,r=resume)=>CMLineageTest.manualAdoption({resume:r,proof:p,chat:'NEW',lineId:'LINE',documentId:'DOC',now:2000,policy:CMF4.nextPolicy});
 const pass=evaluate();ok(pass.status==='candidate'&&pass.nextAttempt===3&&pass.remaining===3&&pass.notBefore===11000&&!pass.maySend,'manual proof candidate preserves budget no delivery authority');
 for(const delta of [{chat:'OLD'},{lineId:'OTHER'},{documentId:'OTHER'},{source:'unverified'},{generating:true},{final:false},{latest:false},{assistant:false},{unambiguous:false},{humanChanged:true},{blocked:true},{draftEmpty:false},{explicitState:false},{state:'UNKNOWN'},{state:'COMPLETED'},{state:'INTERVENCION'},{finishedAt:3000}])ok(evaluate({...proof,...delta}).status==='hold','manual adoption rejects '+JSON.stringify(delta));
 ok(evaluate(proof,{...resume,wasEnabled:false}).reason==='PAUSED','paused stays paused');
 ok(evaluate(proof,{...resume,remaining:0,attempt:5}).reason==='LIMIT','exhausted stays stopped');
 ok(evaluate(proof,{...resume,remaining:4}).reason==='BUDGET','no implicit budget reset');
 ok(evaluate({...proof,state:'WAITING'}).notBefore===61000&&evaluate({...proof,state:'WAITING'},{...resume,waitStreak:2}).reason==='WAITING_ESCALATED','waiting policy unchanged');
 }
 {
 const alias='Active synthetic',tab=905,successor=906;
 tabs.set(tab,{id:tab,url:'https://fixture.invalid/g/P/c/ACTIVEA',doc:'D905a',active:true});
 tabs.set(successor,{id:successor,url:'https://fixture.invalid/g/P/c/ACTIVEB',doc:'D906b',active:true});
 ok((await reg(alias,tab)).status==='REGISTRADA','active direct origin registered');
 const seeded=await dispatch({type:'pilotStart',alias,chat:'ACTIVEA',text:recurring,explicit:true,supervised:true,auto:{delayMs:4000,limit:5,periodic:{every:3,message:'Audit'},periodicRules:[{every:2,message:'Second audit'}]}});
 ok(seeded.job&&seeded.report.active,'active origin seed reserved');
 const oldPilot=local['cmF7Pilot-ACTIVEA'],token=oldPilot.token,cancel='cmF6PilotCancel-'+token,before=starts.length;
 // A live, completed correlated response may retain a countdown lease.
 const captured={state:'READY',expectedMatch:true,match:true,ambiguous:false,correlationCandidate:true,continuityUncertain:false,scope:true,stop:0,block:0,busy:0,closeSignal:{candidate:true,variant:'ROLLOUT',owner:true,freshUnit:true,freshTurn:true,lastAnswer:true,freshCopy:true,copyCount:1,ordered:true,footerWhileGenerating:false}};
 const report={status:'RESULTADO GUARDADO',active:false,expectedMatch:true,state:'READY',match:true,delivery:'MARKER_RECEIVED',interrupted:false,storageError:false,ambiguous:false,earlyMarker:false,observedGeneration:true,observedStopDisappearance:true,captured};
 local['cm046-report-'+seeded.job.id]=clone(report);running.set(seeded.job.id,clone(report));
 ok((await dispatch({type:'pilotStatus',chat:'ACTIVEA'})).active,'completed response retains lease');
 const update={type:'updateDestination',alias,chat:'ACTIVEA',name:alias,newChat:'ACTIVEB',tabId:successor,url:tabs.get(successor).url,explicit:true};
 failProjectWrite=true;
 ok(!(await dispatch(update)).status.startsWith('CHAT ACTUALIZADO')&&local.cmF4Preferences[alias].chat==='ACTIVEA'&&!local[cancel]&&session['cmF7Session-ACTIVEA']?.token===token,'failed durable commit preserves original lease and address');
 failSessionRename=true;
 ok((await dispatch(update)).status.includes('RELEVO GUARDADO')&&local[cancel]===true&&local.cmF4Preferences[alias].chat==='ACTIVEB','durable update revokes old lease even if binding fails');
 const snapshot=local.cmF4Preferences[alias].handoffResume;
 ok(snapshot.wasEnabled&&snapshot.remaining===5&&snapshot.limit===5&&snapshot.attempt===0&&snapshot.periodic.every===3&&snapshot.periodicRules[0].every===2&&snapshot.lastPeriodicRules[0]===0&&snapshot.token===token,'active session snapshot exact');
 ok(!(await dispatch({type:'pilotStatus',chat:'ACTIVEA'})).active,'old session cannot continue');
 ok((await dispatch({type:'reconnectTarget',alias,chat:'ACTIVEB',explicit:true})).status==='CONVERSACIÓN REEMPLAZADA','active handoff recovers');
 ok(session.cmF4Targets[alias].chat==='ACTIVEB'&&!(await dispatch({type:'pilotStatus',chat:'ACTIVEB'})).active&&starts.length===before,'no new lease or send fabricated');
 ok((await dispatch({type:'monitorSnapshot'})).rows.find(x=>x.chat==='ACTIVEB').progress.done===0&&(await dispatch({type:'monitorSnapshot'})).rows.find(x=>x.chat==='ACTIVEB').progress.limit===5,'transferred logical progress independent of lease');
 const resume={type:'resumeDestination',alias,chat:'ACTIVEB',resumeId:snapshot.id,expectedRemaining:5,explicit:true};
 ok(!(await dispatch({...resume,expectedRemaining:6})).job,'resume cannot increase budget');
 const out=await dispatch(resume);ok(out.job&&out.report.active&&starts.length===before+1,'explicit resume sends one seed');
 const active=local['cmF7Pilot-ACTIVEB'];ok(active.limit===4&&active.periodicOffset===1&&active.periodic.every===3&&active.periodicRules[0].message==='Second audit'&&active.lastPeriodicRules[0]===0&&local.cmF4Preferences[alias].handoffResume.status==='reserved','old balance consumed once and cadence preserved');
 ok(!(await dispatch(resume)).job&&starts.length===before+1,'same resume credit cannot be reused');
 const logical=(await dispatch({type:'monitorSnapshot'})).rows.find(x=>x.chat==='ACTIVEB').progress;ok(logical.done===1&&logical.limit===5,'confirmed handoff seed counts one without resetting original limit');
 const recovery={type:'recoverResumeCredit',alias,chat:'ACTIVEB',handoffId:snapshot.id,explicit:true};
 ok(!(await dispatch(recovery)).status.includes('RECUPERADO'),'active delivery cannot restore credit');
 await dispatch({type:'pilotPause',chat:'ACTIVEB',explicit:true});finish(out.job,'UNCERTAIN','UNKNOWN');
 ok(!(await dispatch(recovery)).status.includes('RECUPERADO'),'uncertain delivery cannot restore credit');
 finish(out.job,'NOT_SENT','UNKNOWN');
 const history=CMF4.history.entries(local,{});ok(history.find(x=>x.id===out.job.id)?.eligible===false,'resume receipt protects its report');
 ok((await dispatch(recovery)).status.includes('SALDO RECUPERADO')&&local.cmF4Preferences[alias].handoffResume.remaining===5&&starts.length===before+1,'exact NOT_SENT recovery without send');
 ok(!(await dispatch(recovery)).status.includes('RECUPERADO'),'resume credit recovered once');
 const p=local['cmF7Pilot-ACTIVEB'];local['cmF7Pilot-ACTIVEB']={...p,active:true,phase:'STARTING',job:'',attempt:0,resumeId:snapshot.id};
 session['cmF7Session-ACTIVEB']={token:p.token,documentId:p.documentId,tabId:p.tabId,chat:p.chat};delete local['cmF6PilotCancel-'+p.token];
 ok((await dispatch({type:'monitorSnapshot'})).rows.find(x=>x.chat==='ACTIVEB').handoffResume.preSeed,'pre-seed interruption projected');
 ok((await dispatch(recovery)).status.includes('ARRANQUE RECUPERADO')&&starts.length===before+1&&!local['cmF7Pilot-ACTIVEB'].active,'pre-seed recovery revokes old lease without sending');
 ok(local.cmF4Preferences[alias].handoffResume.remaining===5,'pre-seed recovery preserves exact credit');
 const independent=await dispatch({type:'pilotStart',alias,chat:'ACTIVEB',text:recurring,explicit:true,supervised:true,auto:{delayMs:4000,limit:3}});
 ok(independent.job,'independent session starts without using old credit');
 local['cm046-report-'+independent.job.id]=clone(report);running.set(independent.job.id,clone(report));
 tabs.get(successor).url='https://fixture.invalid/g/P/c/ACTIVEC';tabs.get(successor).doc='D906c';
 const next={type:'updateDestination',alias,chat:'ACTIVEB',name:alias,newChat:'ACTIVEC',tabId:successor,url:tabs.get(successor).url,explicit:true};
 ok((await dispatch(next)).status.startsWith('CHAT ACTUALIZADO'),'independent session handoff with older credit');
 const pv=local.cmF4Preferences[alias];ok(pv.handoffResume.remaining===3&&pv.handoffResumeParked?.[0]?.remaining===5,'two distinct credits retained without summing');
 const select={type:'selectResumeCredit',alias,chat:'ACTIVEC',resumeId:snapshot.id,currentId:pv.handoffResume.id,explicit:true};
 const noSend=starts.length;ok((await dispatch(select)).status.includes('SELECCIONADO')&&starts.length===noSend,'explicit selection does not send');
 ok(local.cmF4Preferences[alias].handoffResume.remaining===5&&local.cmF4Preferences[alias].handoffResumeParked[0].remaining===3,'credits swapped rather than added');
 ok(!(await dispatch(select)).status.includes('SELECCIONADO'),'stale selection rejected');
 }
 {
 const alias='Paused synthetic',tab=907;
 tabs.set(tab,{id:tab,url:'https://fixture.invalid/g/P/c/PAUSEA',doc:'D907a',active:true});
 ok((await reg(alias,tab)).status==='REGISTRADA','paused origin registered');
 const seeded=await dispatch({type:'pilotStart',alias,chat:'PAUSEA',text:recurring,explicit:true,supervised:true,auto:{delayMs:4000,limit:3}});
 await dispatch({type:'pilotPause',chat:'PAUSEA',explicit:true});finish(seeded.job,'MARKER_RECEIVED','READY');
 tabs.get(tab).url='https://fixture.invalid/g/P/c/PAUSEB';tabs.get(tab).doc='D907b';
 const before=starts.length;
 ok((await dispatch({type:'updateDestination',alias,chat:'PAUSEA',name:alias,newChat:'PAUSEB',tabId:tab,url:tabs.get(tab).url,explicit:true})).status.startsWith('CHAT ACTUALIZADO'),'paused update');
 ok(local.cmF4Preferences[alias].handoffResume.wasEnabled===false&&local.cmF4Preferences[alias].handoffResume.remaining===3&&starts.length===before,'paused stays paused and retains count');
 const h=local.cmF4Preferences[alias].handoffResume,row=(await dispatch({type:'monitorSnapshot'})).rows.find(x=>x.chat==='PAUSEB');ok(row.handoffResume.resumable&&row.progress.done===0&&row.progress.limit===3,'paused handoff remains visible and explicitly resumable');
 const resumed=await dispatch({type:'resumeDestination',alias,chat:'PAUSEB',resumeId:h.id,expectedRemaining:3,explicit:true});ok(resumed.job&&starts.length===before+1,'paused successor resumes with exactly one message');
 }
 {
 const alias='One click synthetic',tab=908;
 tabs.set(tab,{id:tab,url:'https://fixture.invalid/g/P/c/ONEA',doc:'D908a',active:true});
 ok((await reg(alias,tab)).status==='REGISTRADA','one click source');
 const seeded=await dispatch({type:'pilotStart',alias,chat:'ONEA',text:recurring,explicit:true,supervised:true,auto:{delayMs:4000,limit:2}});
 const captured={state:'READY',expectedMatch:true,match:true,ambiguous:false,correlationCandidate:true,continuityUncertain:false,scope:true,stop:0,block:0,busy:0,closeSignal:{candidate:true,variant:'ROLLOUT',owner:true,freshUnit:true,freshTurn:true,lastAnswer:true,freshCopy:true,copyCount:1,ordered:true,footerWhileGenerating:false}};
 const report={status:'RESULTADO GUARDADO',active:false,expectedMatch:true,state:'READY',match:true,delivery:'MARKER_RECEIVED',interrupted:false,storageError:false,ambiguous:false,earlyMarker:false,observedGeneration:true,observedStopDisappearance:true,captured};
 local['cm046-report-'+seeded.job.id]=clone(report);running.set(seeded.job.id,clone(report));
 tabs.get(tab).url='https://fixture.invalid/g/P/c/ONEB';tabs.get(tab).doc='D908b';const before=starts.length;
 const order={type:'updateDestination',alias,chat:'ONEA',name:alias,newChat:'ONEB',tabId:tab,url:tabs.get(tab).url,explicit:true,resume:true};
 const out=await dispatch(order);ok(out.resume?.job&&starts.length===before+1&&local['cmF7Pilot-ONEB'].limit===1,'one click replacement and supervised seed uses remaining budget');
 ok(!(await dispatch(order)).resume&&starts.length===before+1,'repeat old address cannot duplicate seed');
 }
 {
 const saved=clone(local.cmF4Preferences),entries=Object.entries(saved);const before=starts.length;
 while(entries.length<30){const id='PERF'+entries.length;entries.push(['Synthetic '+id,{...entries[0][1],chat:id,url:'https://fixture.invalid/c/'+id,handoffBalance:undefined,handoffResume:undefined,handoffResumeParked:undefined}]);}
 for(const count of [1,10,30]){
  local.cmF4Preferences=Object.fromEntries(entries.slice(0,count));ok(Object.keys(local.cmF4Preferences).length===count,'projection fixture cardinality '+count);
  const lc=localReads,sc=sessionReads,snap=await dispatch({type:'monitorSnapshot'});
  ok(snap.rows.length===count&&localReads-lc===1&&sessionReads-sc===1,'snapshot reads constant at '+count+' chats');
  for(const row of snap.rows){const dynamic=await dispatch({type:'pilotStatus',chat:row.chat});ok(['status','active','attempt','limit','waitStreak','reason'].every(k=>dynamic[k]===row.session[k]),'snapshot and dynamic pilot projection agree '+row.chat);}
 }
 local.cmF4Preferences=saved;ok(starts.length===before,'projection does not send');
 }
 {
 const ack=new Function(engine.split('// Document-local lease.')[0]+';return confirmCMF6Capture;')();
 let calls=0,delays=[];ok(await ack({request:async()=>{calls++;if(calls===1)throw Error('lost ack');return {accepted:calls===3};},valid:()=>true,wait:async ms=>delays.push(ms)})&&calls===3&&JSON.stringify(delays)==='[500,1000]','capture metadata acknowledgement retries after loss and rejection');
 calls=0;ok(!await ack({request:async()=>{calls++;return {accepted:false};},valid:()=>calls===0,wait:async()=>{}})&&calls===1,'capture acknowledgement stops when hold invalidates');
 calls=0;ok(!await ack({request:async()=>{calls++;throw Error('unavailable');},valid:()=>true,wait:async()=>{}})&&calls===3,'capture acknowledgement bounded; no send retry');
 }
 {
 const chat='WAITTHREE',tab=990;tabs.set(tab,{id:tab,url:'https://fixture.invalid/c/'+chat,doc:'D990',active:true});
 ok((await reg(chat,tab)).status==='REGISTRADA','waiting regression target');
 const order={type:'pilotStart',alias:chat,chat,explicit:true,supervised:true,text:CMF4.withProtocolV2('Continuá'),auto:{delayMs:4000,limit:5,periodic:{every:3,message:'Audit'}}};
 const baseCount=starts.length,seed=await dispatch(order);ok(seed.job,'waiting seed');
 const sender={url:tabs.get(tab).url,tab:{id:tab},frameId:0,documentId:'D990'};
 const event=(m)=>new Promise(resolve=>{if(!listener(m,sender,resolve))resolve({accepted:false});});
 const captured={state:'WAITING',expectedMatch:false,match:true,ambiguous:false,correlationCandidate:true,continuityUncertain:false,scope:true,stop:0,block:0,busy:0,closeSignal:{candidate:true,variant:'ROLLOUT',owner:true,freshUnit:true,freshTurn:true,lastAnswer:true,freshCopy:true,copyCount:1,ordered:true,footerWhileGenerating:false}};
 const report={status:'RESULTADO GUARDADO',active:false,expectedMatch:false,state:'WAITING',match:true,delivery:'MARKER_RECEIVED',interrupted:false,storageError:false,ambiguous:false,earlyMarker:false,observedGeneration:true,observedStopDisappearance:true,protocolVersion:2,captured};
 for(let i=0;i<3;i++){const p=local['cmF7Pilot-'+chat];const saved={...report,countdownDueAt:Date.now()+(i===0?60000:300000)};local['cm046-report-'+p.job]=clone(saved);running.set(p.job,clone(saved));if(i<2){let view=await dispatch({type:'pilotStatus',chat});ok(view.status==='CIERRE GUARDADO; LEASE SIN CONFIRMAR'&&view.estimatedDueAt===saved.countdownDueAt,'waiting capture visible before ack '+i);ok((await event({type:'pilotCaptured',token:p.token,job:p.job})).accepted,'waiting ack '+i);ok((await event({type:'pilotCaptured',token:p.token,job:p.job})).accepted,'duplicate ack idempotent '+i);view=await dispatch({type:'pilotStatus',chat});ok(view.temporaryWait&&view.waitStreak===i+1&&view.estimatedDueAt===saved.countdownDueAt,'waiting countdown confirmed '+i);if(i===1)dispatch=boot();}const action=i<2?'pilotDue':'pilotEnded';const result=await event({type:action,token:p.token,job:p.job,reason:'WAITING_ESCALATED'});ok(result.accepted,'waiting transition '+i);if(i<2)ok(!(await event({type:'pilotDue',token:p.token,job:p.job})).accepted,'stale due cannot duplicate '+i); }
 const ended=await dispatch({type:'pilotStatus',chat});ok(!ended.active&&ended.reason==='WAITING_ESCALATED'&&starts.length===baseCount+3,'third waiting stops without fourth send');
 const resumed=await dispatch(order);ok(resumed.job&&starts.length===baseCount+4&&local['cmF7Pilot-'+chat].waitStreak===0&&local['cmF7Pilot-'+chat].periodic.every===3,'manual reauthorization after third waiting resets streak and preserves config');
 ok(!(await dispatch(order)).job&&starts.length===baseCount+4,'repeat resume cannot duplicate seed');await permissionRemoved({permissions:['notifications']});ok((await dispatch({type:'pilotStatus',chat})).active,'notification revocation does not pause session');await permissionRemoved({origins:['https://chatgpt.com/*']});ok(!(await dispatch({type:'pilotStatus',chat})).active&&starts.length===baseCount+4,'host revocation pauses existing session without replay');
 }
 for(const [closedState,tab] of [['WAITING',991],['READY',993]]){
 const chat=closedState==='WAITING'?'WAITLOSTACK':'READYLOSTACK',doc='D'+tab;tabs.set(tab,{id:tab,url:'https://fixture.invalid/c/'+chat,doc,active:false});
 ok((await reg(chat,tab)).status==='REGISTRADA','lost ack target');const order={type:'pilotStart',alias:chat,chat,explicit:true,supervised:true,text:CMF4.withProtocolV2('Continuá'),auto:{delayMs:4000,limit:2}};
 const before=starts.length,seed=await dispatch(order);ok(seed.job,'lost ack seed');
 const p=local['cmF7Pilot-'+chat],sender={url:tabs.get(tab).url,tab:{id:tab},frameId:0,documentId:doc},event=m=>new Promise(resolve=>{if(!listener(m,sender,resolve))resolve({accepted:false});});
 const captured={state:closedState,expectedMatch:closedState==='READY',match:true,ambiguous:false,correlationCandidate:true,continuityUncertain:false,scope:true,stop:0,block:0,busy:0,closeSignal:{candidate:true,variant:'ROLLOUT',owner:true,freshUnit:true,freshTurn:true,lastAnswer:true,freshCopy:true,copyCount:1,ordered:true,footerWhileGenerating:false}};
 const r={status:'RESULTADO GUARDADO',active:false,expectedMatch:closedState==='READY',state:closedState,match:true,delivery:'MARKER_RECEIVED',interrupted:false,storageError:false,ambiguous:false,earlyMarker:false,observedGeneration:true,observedStopDisappearance:true,protocolVersion:2,captured:{...captured,visibility:'hidden'},countdownDueAt:Date.now()-1};
 local['cm046-report-'+p.job]=clone(r);running.set(p.job,clone(r));
 const pendingView=await dispatch({type:'pilotStatus',chat});ok(pendingView.status==='CONTINUACIÓN VENCIDA SIN CONFIRMAR'&&pendingView.active,'expired missing ack is not silent '+closedState);
 const latest=await dispatch({type:'latestTarget',alias:chat,chat});ok(latest.report.archived===true&&latest.report.state===closedState&&local['cm046-report-'+p.job].archived!==true,'archived flag is report presentation only '+closedState);
 const pendingRow=(await dispatch({type:'monitorSnapshot'})).rows.find(x=>x.chat===chat);ok(CMF4.presentation(pendingRow).label==='Continuación sin confirmar'&&!pendingRow.pending,'closed response not mistaken for pending delivery '+closedState);
 const due=()=>event({type:'pilotDue',token:p.token,job:p.job});
 tabs.get(tab).pilotNotDue=true;
 const early=await due();ok(early.pending&&!early.accepted&&starts.length===before+1,'early due remains pending without reservation');
 const record=()=>local['cmF7Pilot-'+chat];
 ok(record().job===p.job&&record().attempt===p.attempt&&record().active,'early due preserves source and budget');
 const pendingSince=Date.now()-1801000;record().connectionPendingSince=pendingSince;
 tabs.get(tab).pilotNotDue=false;tabs.get(tab).failAfterPilotRead=true;
 for(let i=0;i<3;i++){const retry=await due();ok(retry.pending&&!retry.accepted&&starts.length===before+1,'controller rejects before reservation '+i);ok(record().connectionPendingSince===pendingSince&&record().job===p.job&&record().attempt===p.attempt&&record().active,'recovery epoch, source and budget unchanged '+i);if(i===1)dispatch=boot();}
 ok((await dispatch({type:'listAlerts'})).entries.find(x=>x.chat===chat)?.kind==='RECOVERING','prolonged recovery remains observable rather than resetting clock');
 tabs.get(tab).failAfterPilotRead=false;
 ok((await due()).accepted&&starts.length===before+2,'lost metadata ack and repeated pre-reservation rejection recover exactly once');
 ok(record().connectionPendingSince===undefined&&record().pendingKind===undefined&&record().attempt===p.attempt+1,'recovery cleared only at durable reservation');
 ok(!(await due()).accepted&&starts.length===before+2,'old due never replays after reservation');
 const q=local['cmF7Pilot-'+chat],failed={...r,continuationFailure:'DUE_UNCONFIRMED'};local['cm046-report-'+q.job]=clone(failed);running.set(q.job,clone(failed));dispatch=boot();
 const view=await dispatch({type:'pilotStatus',chat});ok(!view.active&&view.reason==='CONTINUATION_DUE_UNCONFIRMED','durable hold failure survives lost end event and worker restart');
 const row=(await dispatch({type:'monitorSnapshot'})).rows.find(x=>x.chat===chat);ok(CMF4.presentation(row).label==='Continuación detenida'&&!row.pending,'lease failure is not uncertain delivery or agent intervention');
 ok((await dispatch({type:'listAlerts'})).entries.find(x=>x.chat===chat)?.kind==='REVIEW','technical stop after WAITING is not an agent intervention alert');
 ok(!(await event({type:'pilotCaptured',token:q.token,job:q.job})).accepted&&!(await event({type:'pilotDue',token:q.token,job:q.job})).accepted&&starts.length===before+2,'invalidated durable report cannot reserve continuation');
 const resumed=await dispatch(order);ok(resumed.job&&starts.length===before+3,'explicit restart allowed after known closed delivery and hold failure');await dispatch({type:'pilotPause',chat,explicit:true});
 }
 {
 const chat='LOGICALCOUNT',tab=992;tabs.set(tab,{id:tab,url:'https://fixture.invalid/c/'+chat,doc:'D992',active:true});
 ok((await reg(chat,tab)).status==='REGISTRADA','logical counter target');const order={type:'pilotStart',alias:chat,chat,explicit:true,supervised:true,text:CMF4.withProtocolV2('Continuá'),auto:{delayMs:4000,limit:4}};
 const first=await dispatch(order);ok(first.job,'first seed reserved');
 const getProgress=async()=> (await dispatch({type:'monitorSnapshot'})).rows.find(x=>x.chat===chat).progress;
 ok((await getProgress()).done===0&&(await getProgress()).limit===4,'first seed does not count');
 await dispatch({type:'pilotPause',chat,explicit:true});finish(first.job,'MARKER_RECEIVED','INTERVENCION');
 ok((await getProgress()).done===0,'paused count persists');
 const second=await dispatch({...order,logicalResume:true});ok(second.job&&(await getProgress()).done===1&&(await getProgress()).limit===4&&(await getProgress()).remaining===3,'same chat reauthorization counts resumed seed and spends original budget');
 await dispatch({type:'pilotPause',chat,explicit:true});finish(second.job,'NOT_SENT','UNKNOWN');
 ok((await getProgress()).done===0&&(await getProgress()).remaining===4,'definite non-send not counted or spent');
 const third=await dispatch({...order,logicalResume:true});ok(third.job&&(await getProgress()).done===1,'retry after definite failure counts once');
 await dispatch({type:'pilotPause',chat,explicit:true});finish(third.job,'MARKER_RECEIVED','INTERVENCION');
 const fourth=await dispatch({...order,logicalResume:true});ok(fourth.job&&(await getProgress()).done===2,'later reauthorization accumulates');
 await dispatch({type:'pilotPause',chat,explicit:true});finish(fourth.job,'MARKER_RECEIVED','COMPLETED');dispatch=boot();
 ok((await getProgress()).done===2&&(await getProgress()).limit===4,'count survives worker restart and terminal status');
 ok(!(await dispatch({...order,logicalResume:true})).job,'finished session is not silently resumed');
 }
 {
 const chat='FINALCREDIT',tab=993;tabs.set(tab,{id:tab,url:'https://fixture.invalid/c/'+chat,doc:'D993',active:true});
 ok((await reg(chat,tab)).status==='REGISTRADA','final credit target');const order={type:'pilotStart',alias:chat,chat,explicit:true,supervised:true,text:CMF4.withProtocolV2('Continuá'),auto:{delayMs:4000,limit:1}};
 const first=await dispatch(order);ok(first.job,'final credit first seed');await dispatch({type:'pilotPause',chat,explicit:true});finish(first.job,'MARKER_RECEIVED','INTERVENCION');
 const last=await dispatch({...order,logicalResume:true});ok(last.job&&local['cmF7Pilot-'+chat].limit===0,'last continuation is a supervised zero-further-turn seed');let row=(await dispatch({type:'monitorSnapshot'})).rows.find(x=>x.chat===chat);ok(row.progress.done===1&&row.progress.limit===1&&row.progress.remaining===0,'last continuation counted exactly once');
 // Final close can be durable even when the terminal message is lost.
 const endReport={status:'RESULTADO GUARDADO',active:false,state:'READY',expectedMatch:true,match:true,delivery:'MARKER_RECEIVED',interrupted:false,storageError:false,ambiguous:false,earlyMarker:false,observedGeneration:true,observedStopDisappearance:true,protocolVersion:2,captured:{state:'READY',expectedMatch:true,match:true,ambiguous:false,correlationCandidate:true,continuityUncertain:false,scope:true,stop:0,block:0,busy:0,closeSignal:{candidate:true,variant:'ROLLOUT',owner:true,freshUnit:true,freshTurn:true,lastAnswer:true,freshCopy:true,copyCount:1,ordered:true,footerWhileGenerating:false}}};
 local['cm046-report-'+last.job.id]=clone(endReport);running.set(last.job.id,clone(endReport));
 const view=await dispatch({type:'pilotStatus',chat});ok(!view.active&&view.reason==='LIMIT','durable final closure finishes budget even if LIMIT event lost');
 ok(!(await dispatch({...order,logicalResume:true})).job,'exhausted session cannot mint budget');
 }
 {
 const alias='REGISTERED_ORIGIN',chat='REGISTERED_ORIGIN',dest='REGISTERED_SUCCESSOR',tab=994,other=995;
 tabs.set(tab,{id:tab,url:'https://fixture.invalid/g/P_NATIVE/c/'+chat,doc:'D994',active:false});tabs.set(other,{id:other,url:'https://fixture.invalid/g/P_NATIVE/c/'+dest,doc:'D995',active:true});
 ok((await reg(alias,tab)).status==='REGISTRADA'&&(await reg(dest,other)).status==='REGISTRADA','registered successor pair');
 const order={type:'pilotStart',alias,chat,explicit:true,supervised:true,text:CMF4.withProtocolV2('Continuá'),auto:{delayMs:4000,limit:4,periodic:{every:2,message:'Audit'}}};
 const first=await dispatch(order);ok(first.job,'registered predecessor seed');await dispatch({type:'pilotPause',chat,explicit:true});finish(first.job,'MARKER_RECEIVED','READY');
 const second=await dispatch({...order,logicalResume:true});ok(second.job,'registered predecessor resumed');await dispatch({type:'pilotPause',chat,explicit:true});finish(second.job,'MARKER_RECEIVED','READY');
 // Correlated closure, not just a minimal delivery fixture.
 const report={status:'RESULTADO GUARDADO',active:false,state:'READY',expectedMatch:true,match:true,delivery:'MARKER_RECEIVED',interrupted:false,storageError:false,ambiguous:false,earlyMarker:false,observedGeneration:true,observedStopDisappearance:true,protocolVersion:2,captured:{state:'READY',expectedMatch:true,match:true,ambiguous:false,correlationCandidate:true,continuityUncertain:false,scope:true,stop:0,block:0,busy:0,closeSignal:{candidate:true,variant:'ROLLOUT',owner:true,freshUnit:true,freshTurn:true,lastAnswer:true,freshCopy:true,copyCount:1,ordered:true,footerWhileGenerating:false}}};
 local['cm046-report-'+second.job.id]=clone(report);running.set(second.job.id,clone(report));
 const before=starts.length;
 ok((await dispatch({type:'replaceProjectChat',alias,chat,newAlias:dest,newChat:dest,inherit:true,keepAlias:true,explicit:true})).status==='CONVERSACIÓN REEMPLAZADA','registered handoff retains source logical session');
 const h=local.cmF4Preferences[alias].handoffResume,row=(await dispatch({type:'monitorSnapshot'})).rows.find(x=>x.chat===dest);
 ok(row.progress.done===1&&row.progress.limit===4&&row.handoffResume.resumable&&h.remaining===3&&starts.length===before,'registered handoff preserves count, budget and no send');
 const resumed=await dispatch({type:'resumeDestination',alias,chat:dest,resumeId:h.id,expectedRemaining:3,explicit:true});
 ok(resumed.job&&starts.length===before+1,'registered successor explicit resume single send');
 const after=(await dispatch({type:'monitorSnapshot'})).rows.find(x=>x.chat===dest);
 ok(after.progress.done===2&&after.progress.limit===4&&after.progress.remaining===2&&local['cmF7Pilot-'+dest].lastPeriodicAttempt===2,'registered handoff preserves cadence and counts seed exactly once '+JSON.stringify({progress:after.progress,phase:local['cmF7Pilot-'+dest].lastPeriodicAttempt}));
 await dispatch({type:'pilotPause',chat:dest,explicit:true});finish(resumed.job,'MARKER_RECEIVED','READY');
 }
 {
 const alias='CREDIT_ORIGIN',chat='CREDIT_ORIGIN',dest='CREDIT_DEST',tab=996,other=997;
 tabs.set(tab,{id:tab,url:'https://fixture.invalid/g/P_NATIVE/c/'+chat,doc:'D996',active:false});tabs.set(other,{id:other,url:'https://fixture.invalid/g/P_NATIVE/c/'+dest,doc:'D997',active:true});
 ok((await reg(alias,tab)).status==='REGISTRADA'&&(await reg(dest,other)).status==='REGISTRADA','two credit targets');
 const order=(a,c,limit)=>({type:'pilotStart',alias:a,chat:c,explicit:true,supervised:true,text:CMF4.withProtocolV2('Continuá'),auto:{delayMs:4000,limit}});
 const first=await dispatch(order(alias,chat,1));ok(first.job,'last unit origin seed');await dispatch({type:'pilotPause',chat,explicit:true});finish(first.job,'MARKER_RECEIVED','READY');
 const independent=await dispatch(order(dest,dest,3));ok(independent.job,'independent successor seed');await dispatch({type:'pilotPause',chat:dest,explicit:true});finish(independent.job,'MARKER_RECEIVED','READY');
 const replace={type:'replaceProjectChat',alias,chat,newAlias:dest,newChat:dest,inherit:true,keepAlias:true,explicit:true};
 const oldSource=clone(local.cmF4Preferences[alias]),oldDest=clone(local.cmF4Preferences[dest]),before=starts.length;
 local.cmF4Preferences[alias].handoffBalance={id:'LEGACY_A',remaining:2,status:'available'};local.cmF4Preferences[dest].handoffBalance={id:'LEGACY_B',remaining:3,status:'available'};
 ok((await dispatch(replace)).status.includes('SALDOS ANTERIORES DISTINTOS')&&local.cmF4Preferences[alias].handoffBalance.id==='LEGACY_A'&&local.cmF4Preferences[dest].handoffBalance.id==='LEGACY_B'&&starts.length===before,'legacy receipt collision cannot silently discard either budget');
 local.cmF4Preferences[alias]=oldSource;local.cmF4Preferences[dest]=oldDest;
 ok((await dispatch(replace)).status==='CONVERSACIÓN REEMPLAZADA','registered successor with independent paused session');
 const v=()=>local.cmF4Preferences[alias],row=async c=>(await dispatch({type:'monitorSnapshot'})).rows.find(x=>x.chat===c);
 const sourceId=v().handoffResume.id,parkedId=v().handoffResumeParked[0].id;
 ok((await row(dest)).progress.limit===1&&v().handoffResume.remaining===1&&v().handoffResumeParked[0].remaining===3&&starts.length===before,'both budgets retained separately despite canceled destination pilot');
 const select=(id,currentId)=>dispatch({type:'selectResumeCredit',alias,chat:dest,resumeId:id,currentId,explicit:true});
 ok((await select(parkedId,sourceId)).status.includes('SELECCIONADO')&&(await row(dest)).progress.limit===3,'selected parked credit controls projection');
 ok((await select(sourceId,parkedId)).status.includes('SELECCIONADO')&&(await row(dest)).progress.limit===1&&starts.length===before,'switching selected credits never sends');
 const resume={type:'resumeDestination',alias,chat:dest,resumeId:sourceId,expectedRemaining:1,explicit:true};
 const one=await dispatch(resume);ok(one.job&&starts.length===before+1,'last transferred unit one send');
 finish(one.job,'NOT_SENT','UNKNOWN');ok((await row(dest)).progress.done===0&&(await row(dest)).progress.remaining===1,'last unit proved unsent');
 const recover={type:'recoverResumeCredit',alias,chat:dest,handoffId:sourceId,explicit:true};
 ok((await dispatch(recover)).status.includes('SALDO RECUPERADO')&&!(await dispatch(recover)).status.includes('SALDO RECUPERADO'),'recover last unit once without send');
 const last=await dispatch(resume);ok(last.job&&starts.length===before+2,'recovered last unit sent only by explicit order');finish(last.job,'MARKER_RECEIVED','READY');
 ok((await row(dest)).progress.done===1&&(await row(dest)).progress.remaining===0&&!(await dispatch(resume)).job,'consumed last unit cannot replay');
 const next='CREDIT_NEXT';tabs.get(other).url='https://fixture.invalid/g/P_NATIVE/c/'+next;tabs.get(other).doc='D997next';
 ok((await dispatch({type:'updateDestination',alias,chat:dest,name:alias,newChat:next,tabId:other,url:tabs.get(other).url,explicit:true})).status.startsWith('CHAT ACTUALIZADO'),'further direct handoff retains final one-shot receipt');
 const final=await row(next);ok(final.progress.done===1&&final.progress.limit===1&&final.progress.remaining===0&&v().handoffResumeParked[0].id===parkedId&&starts.length===before+2,'finished count and independent credit survive another handoff');
 }
 {
 const chat='MULTIRULE',tab=9878;tabs.set(tab,{id:tab,url:'https://fixture.invalid/c/'+chat,doc:'MULTI-DOC',active:true});
 ok((await reg(chat,tab)).status==='REGISTRADA','multi target');
 const auto={delayMs:4000,limit:9,periodic:{every:2,message:'A'},periodicRules:[{every:3,message:'B'}],instructionMode:'minimal'};
 const plan=CMF4.planSession({text:'Normal',auto}),order={type:'pilotStart',alias:chat,chat,explicit:true,supervised:true,...plan.fields};
 const before=starts.length;ok(!(await dispatch({...order,auto:{...auto,instructionMode:'off'}})).job&&starts.length===before,'worker rejects off even with valid marker');
 ok(!(await dispatch({...order,text:CMF4.withProtocolV2('Normal')})).job&&starts.length===before,'worker rejects mismatched minimal envelope');
 const seed=await dispatch(order);ok(seed.job&&starts.length===before+1,'multi seed exactly one');
 const sender={url:tabs.get(tab).url,tab:{id:tab},frameId:0,documentId:'MULTI-DOC'},event=m=>new Promise(resolve=>{if(!listener(m,sender,resolve))resolve({accepted:false});});
 const captured={state:'READY',expectedMatch:true,match:true,ambiguous:false,correlationCandidate:true,continuityUncertain:false,scope:true,stop:0,block:0,busy:0,closeSignal:{candidate:true,variant:'ROLLOUT',owner:true,freshUnit:true,freshTurn:true,lastAnswer:true,freshCopy:true,copyCount:1,ordered:true,footerWhileGenerating:false}};
 const report={status:'RESULTADO GUARDADO',active:false,expectedMatch:true,state:'READY',match:true,delivery:'MARKER_RECEIVED',interrupted:false,storageError:false,ambiguous:false,earlyMarker:false,observedGeneration:true,observedStopDisappearance:true,protocolVersion:2,captured};
 for(let i=1;i<=7;i++){const p=local['cmF7Pilot-'+chat],state=i===6?'WAITING':'READY',ready=state==='READY',r={...report,state,expectedMatch:ready,captured:{...captured,state,expectedMatch:ready}};local['cm046-report-'+p.job]=clone(r);running.set(p.job,clone(r));if(i===5)dispatch=boot();const e=await event({type:'pilotDue',token:p.token,job:p.job});ok(e.accepted&&starts.length===before+i+1,'multi exact one per due '+i);const text=starts.at(-1).text.split('\n\nCM: protocolo mínimo;')[0];ok(text===['Normal','A','B','A','Normal','Normal','A\n\nB'][i-1],'multi exact text '+i);}
 const last=local['cmF7Pilot-'+chat];ok(last.lastPeriodicAttempt===7&&last.lastPeriodicRules[0]===7&&last.attempt===7,'multi clocks committed together after collision');
 await dispatch({type:'pilotPause',chat,explicit:true});
 const saved=await dispatch({type:'saveDefaults',explicit:true,message:'Normal',auto});ok(saved.status.includes('GUARDADOS')&&JSON.stringify((await dispatch({type:'getDefaults'})).auto)===JSON.stringify(auto),'multi default round trip');
 await dispatch({type:'saveDefaults',explicit:true,message:'Continuá',auto:{delayMs:10000,limit:2}});
 }
 {
 const chat='LEASEFAIL',tab=9877;tabs.set(tab,{id:tab,url:'https://fixture.invalid/c/'+chat,doc:'LEASE-DOC',active:true});
 ok((await reg(chat,tab)).status==='REGISTRADA','register lease failure fixture');
 const before=starts.length,order={type:'pilotStart',alias:chat,chat,text:CMF4.withProtocolV2('Continuá'),explicit:true,supervised:true,auto:{delayMs:4000,limit:2}};
 failPilotLease=true;const failed=await dispatch(order);
 ok(failed.status.includes('NO SE ENVIÓ EL MENSAJE INICIAL')&&starts.length===before,'failed session lease is visible and never dispatches seed');
 ok(!(await dispatch({type:'pilotStatus',chat})).active&&local['cmF7Pilot-'+chat].reason==='STORAGE_ERROR'&&!session['cmF7Session-'+chat],'failed lease deactivated durably');
 const retry=await dispatch(order);ok(retry.job&&retry.report.active&&starts.length===before+1,'new explicit start after definite preseed failure works');
 await dispatch({type:'pilotPause',chat,explicit:true});
 }
 if(previousWorker){
  // The actual 0.18.2 worker writes synthetic records to the shared fake store.
  // Boot the new worker without a session capability, compare projections and rollback.
  dispatch=boot(previousWorker);const chat='UPGRADE0182',tab=9876;tabs.set(tab,{id:tab,url:'https://fixture.invalid/c/'+chat,doc:'OLD-DOC',active:true});
  ok((await reg(chat,tab)).status==='REGISTRADA','0.18.2 writes old registration');
  const v={type:'saveTarget',alias:chat,chat,text:'  Synthetic legacy settings  ',expected:'READY',cfg:{},auto:{delayMs:1234,limit:9,periodic:{every:4,message:'Synthetic audit'}},explicit:true};
  ok((await dispatch(v)).status==='AJUSTES GUARDADOS','0.18.2 writes old settings');
  const oldJob=await send(chat,'Synthetic legacy pending delivery');ok(oldJob.job,'0.18.2 writes old delivery journal');
  finish(oldJob.job,'UNCERTAIN','UNKNOWN');
  const before=JSON.stringify(local),beforeStarts=starts.length;
  for(const k of Object.keys(session))delete session[k];
  const legacy=await dispatch({type:'monitorSnapshot'}),legacyProjects=await dispatch({type:'listProjects'}),legacyReport=await dispatch({type:'latestTarget',alias:chat,chat});
  dispatch=boot();
  const upgraded=await dispatch({type:'monitorSnapshot'}),upgradedProjects=await dispatch({type:'listProjects'}),upgradedReport=await dispatch({type:'latestTarget',alias:chat,chat});
  const legacyShape=rows=>rows.map(({progress,...r})=>({...r,handoffResume:r.handoffResume?Object.fromEntries(Object.entries(r.handoffResume).filter(([key])=>key!=='resumable')):r.handoffResume,handoffResumeParked:r.handoffResumeParked?.map(h=>Object.fromEntries(Object.entries(h).filter(([key])=>key!=='resumable'))),report:r.report?Object.fromEntries(Object.entries(r.report).filter(([key])=>key!=='mode')):null}));ok(JSON.stringify(legacyShape(upgraded.rows))===JSON.stringify(legacy.rows)&&upgraded.rows.find(x=>x.chat===chat).report.mode==='send','new projection preserves old rows plus explicit report mode');
  ok(JSON.stringify(upgradedProjects)===JSON.stringify(legacyProjects)&&JSON.stringify(upgradedReport)===JSON.stringify(legacyReport),'old projects and uncertain report survive upgrade');
  const row=upgraded.rows.find(x=>x.chat===chat);ok(row.message===v.text&&row.auto.limit===9&&row.auto.periodic.every===4&&row.pending>0&&!row.registered&&!row.session.active,'old preferences, uncertainty and inactive authority');
  ok(JSON.stringify(local)===before&&Object.keys(session).length===0&&starts.length===beforeStarts,'upgrade read only; no deleted data, grants, sends or replays');
  dispatch=boot(previousWorker);const rollback=await dispatch({type:'monitorSnapshot'});ok(JSON.stringify(rollback.rows)===JSON.stringify(legacyShape(upgraded.rows))&&JSON.stringify(local)===before&&starts.length===beforeStarts,'rollback reads identical records without mutation');
  dispatch=boot();
 }

 {
  const chat='UPGRADEPREP',tab=9875;tabs.set(tab,{id:tab,url:'https://fixture.invalid/c/'+chat,doc:'UPGRADE-DOC',active:true});
  ok((await reg(chat,tab)).status==='REGISTRADA','upgrade source registered');
  const order={type:'pilotStart',alias:chat,chat,text:CMF4.withProtocolV2('Continuá'),explicit:true,supervised:true,auto:{delayMs:4000,limit:5,periodic:{every:2,message:'Audit'}}};
  const start=await dispatch(order);ok(start.job&&start.report.active,'upgrade source running');
  const p=clone(local['cmF7Pilot-'+chat]),before=starts.length;
  ok((await dispatch({type:'upgradePrepare'})).status.includes('NO CONFIRMADA')&&session['cmF7Session-'+chat],'cancel preparation does not revoke');
  const prep=await dispatch({type:'upgradePrepare',explicit:true});
  const x=local.cmUpgradeCheckpointV1,row=x.rows.find(r=>r.chat===chat);
  ok(x.phase==='SEALED'&&row.wasEnabled&&row.state==='IN_PROGRESS'&&row.job===p.job&&row.progress.remaining===5,'checkpoint keeps in-flight job and remaining credit');
  ok(row.authorityRevoked&&row.stopConfirmed&&!session['cmF7Session-'+chat]&&local['cmF6PilotCancel-'+p.token],'old authority revoked');
  ok(prep.checkpoint.id===x.id&&starts.length===before,'preparation no send');
  ok((await dispatch({type:'upgradePrepare',explicit:true})).checkpoint.id===x.id,'prepare idempotent');
  ok((await dispatch(order)).status.includes('ACTUALIZACIÓN PREPARADA')&&starts.length===before,'prepared source cannot restart');
  for(const k of Object.keys(session))delete session[k];dispatch=boot();
  ok((await dispatch({type:'upgradeStatus'})).checkpoint.id===x.id,'checkpoint survives reload');
  ok((await dispatch(order)).status.includes('ACTUALIZACIÓN PREPARADA')&&starts.length===before,'reload cannot authorize send');
  ok((await dispatch({type:'upgradeRelease',explicit:true,id:'wrong'})).status.includes('NO CONFIRMADO'),'stale release blocked');
  ok((await dispatch({type:'upgradeRelease',explicit:true,id:x.id})).checkpoint.phase==='RELEASED'&&starts.length===before,'release does not send');
  ok(!(await dispatch({type:'pilotStatus',chat})).active&&local['cmF7Pilot-'+chat].job===p.job,'release retains prior job paused');
 }

 {
  const chat='TRANSFER',tab=9874;tabs.set(tab,{id:tab,url:'https://fixture.invalid/c/'+chat,doc:'TRANSFER-DOC',active:true});
  for(const k of Object.keys(local))delete local[k];for(const k of Object.keys(session))delete session[k];dispatch=boot();
  ok((await reg(chat,tab)).status==='REGISTRADA','transfer source registered');
  const customAuto={delayMs:4000,limit:5,waitDelays:[60000,300000,600000]};
  ok((await dispatch({type:'saveTarget',alias:chat,chat,text:'Continuá',expected:'READY',cfg:{},auto:customAuto,explicit:true})).status==='AJUSTES GUARDADOS','custom waiting settings stored before migration');
  const start=await dispatch({type:'pilotStart',alias:chat,chat,text:CMF4.withProtocolV2('Continuá'),explicit:true,supervised:true,auto:customAuto});
  ok(start.job&&start.report.active,'transfer source active');const before=starts.length;
  const x=(await dispatch({type:'upgradePrepare',explicit:true})).checkpoint;ok(x.phase==='SEALED','source sealed');
  const exported=await dispatch({type:'upgradeExport',explicit:true,id:x.id,ui:{'cm-theme':'dark','cm071-draft-TRANSFER':'synthetic draft'}});
  ok(exported.checkpoint.phase==='EXPORTED'&&exported.backup.data.cmF4Preferences[chat].chat===chat&&/^[a-f0-9]{64}$/.test(exported.backup.digest),'complete export locks source and computes SHA-256');
  ok(!Object.keys(exported.backup.data).some(k=>k.startsWith('cm046-tab-')||k.startsWith('cm046-latch-')||k.startsWith('cmF7Session-')),'no live bindings in transfer');
  ok((await dispatch({type:'upgradeRelease',explicit:true,id:x.id})).status.includes('NO CONFIRMADO'),'exported source cannot release');
  ok((await dispatch({type:'upgradePreview',explicit:true,backup:exported.backup})).status.includes('NO VACÍO'),'reject nonempty destination');
  for(const k of Object.keys(local))delete local[k];for(const k of Object.keys(session))delete session[k];dispatch=boot();
  const bad=clone(exported.backup);bad.data['cmF7Session-TRANSFER']={token:'bad'};
  ok((await dispatch({type:'upgradePreview',explicit:true,backup:bad})).status.includes('INVÁLIDA'),'reject imported authority key');
  const altered=clone(exported.backup);altered.ui['cm-theme']='light';ok((await dispatch({type:'upgradePreview',explicit:true,backup:altered})).status.includes('INTEGRIDAD'),'valid-shape tamper rejected by digest');
  const p=await dispatch({type:'upgradePreview',explicit:true,backup:exported.backup});ok(p.summary.chats===1&&p.summary.sessions===1&&Object.keys(local).length===0,'preview is read only');
  ok((await dispatch({type:'upgradeImport',explicit:true,backup:exported.backup})).status.includes('DESACTIVADO'),'require explicit source disabled');
  const r=await dispatch({type:'upgradeImport',explicit:true,backup:exported.backup,sourceDisabled:true});
  ok(r.checkpoint.phase==='SEALED'&&r.ui['cm071-draft-TRANSFER']==='synthetic draft'&&!local['cmF7Pilot-'+chat].active&&Object.keys(session).length===0,'import retains journal and UI without authorization');
  ok((await dispatch({type:'upgradeImport',explicit:true,backup:exported.backup,sourceDisabled:true})).checkpoint.id===r.checkpoint.id,'import idempotent');
  const release=await dispatch({type:'upgradeRelease',explicit:true,id:x.id});
  ok(release.checkpoint.phase==='RELEASED'&&release.results[0].status==='CRÉDITO CONSERVADO; CONCILIAR ENTREGA'&&local.cmF4Preferences[chat].handoffResume.remaining===5&&starts.length===before,'uncertain generation retains credit without a send or refund');
  ok((await dispatch({type:'upgradeImport',explicit:true,backup:exported.backup,sourceDisabled:true})).checkpoint.phase==='RELEASED','reimport does not reopen transfer');
  const h=local.cmF4Preferences[chat].handoffResume;ok(JSON.stringify(h.waitDelays)===JSON.stringify(customAuto.waitDelays)&&JSON.stringify(local.cmF4Preferences[chat].auto.waitDelays)===JSON.stringify(customAuto.waitDelays),'custom waiting saved settings and interrupted receipt survive transfer');ok((await reg(chat,tab)).status==='REGISTRADA','imported chat can reconnect');
  const resume={type:'resumeDestination',alias:chat,chat,resumeId:h.id,expectedRemaining:h.remaining,explicit:true,humanVerified:true};
  ok((await dispatch(resume)).status.includes('PENDIENTE')&&starts.length===before,'pending journal prevents spending migration credit');
  ok((await dispatch({type:'reconcileTarget',alias:chat,chat,humanVerified:true,explicit:true})).status==='ENTREGA CONCILIADA','existing reconciliation unlocks recovered credit');
  ok((await dispatch({...resume,humanVerified:false})).status.includes('REVISÁ EL ÚLTIMO TURNO')&&starts.length===before,'explicit migrated turn review required');
  const resumed=await dispatch(resume);ok(resumed.job&&starts.length===before+1&&local['cmF7Pilot-'+chat].limit===4,'manual continuation spends one retained unit');
  ok(JSON.stringify(local['cmF7Pilot-'+chat].waitDelays)===JSON.stringify(customAuto.waitDelays),'resumed transfer uses original waiting sequence');
  await dispatch({type:'pilotPause',chat,explicit:true});
 }

 {
  for(const k of Object.keys(local))delete local[k];for(const k of Object.keys(session))delete session[k];dispatch=boot();
  const chats=['UPREADY','UPWAIT','UPCHANGED','UPDONE','UPORPHAN'],reportFor=state=>({status:'RESULTADO GUARDADO',active:false,state,expectedMatch:state==='READY',match:true,delivery:'MARKER_RECEIVED',interrupted:false,storageError:false,ambiguous:false,earlyMarker:false,observedGeneration:true,observedStopDisappearance:true,protocolVersion:2,countdownDueAt:Date.now()+60000,captured:{state,expectedMatch:state==='READY',match:true,ambiguous:false,correlationCandidate:true,continuityUncertain:false,scope:true,stop:0,block:0,busy:0,closeSignal:{candidate:true,variant:'ROLLOUT',owner:true,freshUnit:true,freshTurn:true,lastAnswer:true,freshCopy:true,copyCount:1,ordered:true,footerWhileGenerating:false}}});
  for(let i=0;i<chats.length;i++){
   const chat=chats[i],tab=9800+i;tabs.set(tab,{id:tab,url:'https://fixture.invalid/c/'+chat,doc:'UP-DOC-'+i,active:true});
   ok((await reg(chat,tab)).status==='REGISTRADA','upgrade fixture '+chat);
   const start=await dispatch({type:'pilotStart',alias:chat,chat,text:CMF4.withProtocolV2('Continuá'),explicit:true,supervised:true,auto:{delayMs:4000,limit:4,periodic:{every:2,message:'Audit'},...(i===1?{waitDelays:[60000,300000,600000]}:{})}});ok(start.job,'upgrade source '+chat);
   const r=reportFor(i===1?'WAITING':i===3?'COMPLETED':'READY');if(i===1){local['cmF7Pilot-'+chat].waitStreak=2;r.countdownDueAt=Date.now()+600000;}running.set(start.job.id,clone(r));local['cm046-report-'+start.job.id]=clone(r);
   if(i===3)await dispatch({type:'pilotPause',chat,explicit:true});if(i===4)delete session['cmF7Session-'+chat];
  }
  const before=starts.length,x=(await dispatch({type:'upgradePrepare',explicit:true})).checkpoint;
  ok(x.rows.length===4&&x.rows.find(r=>r.chat==='UPWAIT').remainingMs>0,'waiting time and active set retained');
  const modified=local['cmF7Pilot-UPCHANGED'];local['cm046-report-'+modified.job].continuationFailure='HUMAN';
  for(const k of Object.keys(session))delete session[k];dispatch=boot();
  const release=await dispatch({type:'upgradeRelease',explicit:true,id:x.id});
  const p=local.cmF4Preferences.UPREADY.handoffResume;
  ok(release.results.find(r=>r.chat==='UPREADY').status==='CRÉDITO RECUPERADO'&&p.remaining===4&&p.progress.remaining===4&&p.sourceState==='READY'&&p.periodic.every===2,'exact closed ready receipt restored');
  const waiting=local.cmF4Preferences.UPWAIT.handoffResume;ok(waiting?.sourceState==='WAITING'&&waiting.remaining===4&&waiting.migrationNotBefore>Date.now()+590000&&waiting.waitStreak===2&&JSON.stringify(waiting.waitDelays)==='[60000,300000,600000]'&&release.results.find(r=>r.chat==='UPWAIT').status==='CRÉDITO RECUPERADO','waiting retains exact credit and remaining delay');
  ok((await reg('UPWAIT',9801)).status==='REGISTRADA','waiting reconnect');const waitOrder={type:'resumeDestination',alias:'UPWAIT',chat:'UPWAIT',resumeId:waiting.id,expectedRemaining:4,explicit:true,humanVerified:true};ok((await dispatch(waitOrder)).status.includes('ESPERA CONSERVADA')&&starts.length===before,'waiting cannot spend credit before remaining delay');
  ok(!local.cmF4Preferences.UPCHANGED.handoffResume&&release.results.find(r=>r.chat==='UPCHANGED').status==='REVISAR','changed report not converted to credit');
  ok(!local.cmF4Preferences.UPDONE.handoffResume&&starts.length===before,'paused or terminal not resumed');
  const orphan=local.cmF4Preferences.UPORPHAN.handoffResume;ok(orphan?.remaining===4&&orphan.wasEnabled===false&&orphan.resumable===true,'legacy orphan with exact closure retains credit, never authority');
  ok((await dispatch({type:'upgradeRelease',explicit:true,id:x.id})).status.includes('NO CONFIRMADO')&&local.cmF4Preferences.UPREADY.handoffResume.id===p.id,'release cannot mint duplicate credit');
  local.cmF4Preferences.UPWAIT.handoffResume.migrationNotBefore=Date.now()-1;const continued=await dispatch(waitOrder);ok(continued.job&&local['cmF7Pilot-UPWAIT'].waitStreak===3&&JSON.stringify(local['cmF7Pilot-UPWAIT'].waitDelays)==='[60000,300000,600000]'&&starts.length===before+1,'waiting continuation uses remaining credit and preserves streak: '+JSON.stringify({status:continued.status,report:continued.report?.status,streak:local['cmF7Pilot-UPWAIT'].waitStreak}));
 }
 return n;
}
const fs=require('node:fs'),path=require('node:path');const get=n=>fs.readFileSync(path.join(__dirname,n),'utf8');verify(get('profiles.js').replace(" function route(raw){if(typeof raw!=='string')return null;const m=raw.match(/^https:\\/\\/chatgpt\\.com\\/(?:g\\/[A-Za-z0-9_-]+\\/)?c\\/([A-Za-z0-9_-]+)\\/?(?:[?#][^\\s]*)?$/);return m?{chat:m[1]}:null;}"," function route(raw){if(typeof raw!=='string')return null;const m=raw.match(/^https:\\/\\/fixture\\.invalid\\/(?:g\\/[A-Za-z0-9_-]+\\/)?c\\/([A-Za-z0-9_-]+)\\/?(?:[?#][^\\s]*)?$/);return m?{chat:m[1]}:null;}"),get('engine.js'),get('lineage-contract.js')+'\n'+get('lineage-storage.js')+'\n'+get('tab-catalog.js')+'\n'+get('session-authority.js')+'\n'+get('worker.js'),get('lineage-contract.js')+'\n'+get('lineage-storage.js')+'\n'+fs.readFileSync(path.join(__dirname,'../edge-e13-local-release-0182/worker.js'),'utf8')).then(n=>console.log(n+' assertions passed')).catch(e=>{console.error(e);process.exitCode=1;});
