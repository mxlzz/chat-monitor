
async function verifyHistory(profiles,worker,Encoder){
 const g={};new Function("globalThis","TextEncoder",profiles)(g,Encoder);const H=g.CMF4.history;
 const data={cm046Index:[],cmF4Preferences:{'Chat A':{chat:'A'},'Chat B':{chat:'B'}},cmF8Projects:{projects:[{id:'P',name:'Project'}],links:[{chat:'A',projectId:'P'}]}};
 function add(id,chat,delivery,active=false){const date='2026-01-01T00:00:00.000Z';data.cm046Index.push({id,date,mode:'send'});data['cm046-job-'+id]={id,chat,date};data['cm046-report-'+id]={active,delivery,status:'TEST'};}
 add('OBS01','A','MARKER_RECEIVED');add('OBS02','A','UNCERTAIN');add('OBS03','B','NOT_SENT');add('OBS04','A','MANUAL',true);add('OBS05','A','RECONCILED');add('OBS06','B','NOT_SENT');add('OBS07','B','MARKER_RECEIVED');data['cm046-tab-1']='OBS03';data['cm046-latch-1']='OBS05';data['cmF7Pilot-A']={job:'OBS07',source:'OBS06'};data.cmF8NewsRead={OBS01:'old',OBS02:'keep'};
 let n=0;const ok=(x,m)=>{if(!x)throw Error(m);n++;};const rejects=(fn,m)=>{let failed=false;try{fn();}catch{failed=true;}ok(failed,m);};
 const es=H.entries(data),selected=es.find(x=>x.id==='OBS01');ok(es.length===7,'all');ok(es.filter(x=>x.eligible).map(x=>x.id).join()==='OBS01','only safe');ok(H.entries(data,{chat:'A'}).length===4,'chat filter');ok(H.entries(data,{project:'P'}).length===4,'project filter');ok(H.entries(data,{before:'2025-01-01'}).length===0,'date filter');ok(H.exportEntries(data,{chat:'A'}).records.length===4,'export');ok(data.cm046Index.length===7,'export no mutation');
 rejects(()=>H.plan(data,[es.find(x=>x.id==='OBS02')]),'uncertain protected');rejects(()=>H.plan(data,[{id:'OBS01',signature:'stale'}]),'stale rejected');rejects(()=>H.plan(data,[selected,selected]),'duplicates rejected');
 const plan=H.plan(data,[selected]);ok(plan.write.cm046Index.length===6,'index filtered');ok(plan.write.cmF8NewsRead.OBS02==='keep'&&!plan.write.cmF8NewsRead.OBS01,'cursor only selected');ok(data.cm046Index.length===7,'pure plan');const pending={...data,...plan.write};ok(H.cleanup(pending).length===3,'cleanup keys');rejects(()=>H.plan(pending,[selected]),'pending blocked');rejects(()=>H.cleanup({...pending,'cm046-tab-9':'OBS01'}),'new ref protected');rejects(()=>H.cleanup({...pending,'cm046-report-OBS01':{active:true,delivery:'MANUAL'}}),'active protected');ok(H.cleanup({...pending,'cm046-job-OBS01':undefined,'cm046-report-OBS01':undefined}).length===3,'partial cleanup repeat');
 const clone=x=>x===undefined?undefined:JSON.parse(JSON.stringify(x));let failRemove=false,failSet=false;const db={get:async k=>k===null?clone(data):{[k]:clone(data[k])},set:async v=>{if(failSet){failSet=false;throw Error('fixture quota');}Object.assign(data,clone(v));},remove:async k=>{if(failRemove){failRemove=false;throw Error('fixture remove');}for(const key of Array.isArray(k)?k:[k])delete data[key];}};
 const chrome={storage:{local:db,session:{get:async()=>({})}},runtime:{getURL:p=>'chrome-extension://fixture/'+p,onMessage:{addListener(){}}}};
 const {dispatch,runHistoryRetention}=new Function("chrome","CMF4","importScripts","setTimeout","clearTimeout",worker+"\nreturn {dispatch,runHistoryRetention};")(chrome,g.CMF4,()=>{},()=>0,()=>{});
 const call=(type,extra={})=>dispatch({type,explicit:true,...extra});
 ok((await dispatch({type:'historyDelete',items:[selected]})).status.includes('NO CONFIRMADA'),'explicit required');
 ok((await call('historyPreview')).entries.length===7,'preview worker');
 ok((await call('historyExport',{chat:'A'})).export.records.length===4,'export worker');
 failSet=true;ok((await call('historyDelete',{items:[selected]})).status==='fixture quota'&&data.cm046Index.length===7&&!data[H.journal],'quota failure preserves index');
 failRemove=true;ok((await call('historyDelete',{items:[selected]})).status.includes('PENDIENTE')&&data[H.journal]&&data['cm046-report-OBS01'],'interrupted cleanup');
 ok((await call('historyPreview')).pending,'pending visible');
 ok((await call('historyFinishCleanup')).count===1&&!data[H.journal]&&!data['cm046-report-OBS01']&&!data['cm046-job-OBS01'],'resume cleanup');
 ok(data['cm046-report-OBS02']&&data['cm046-tab-1']==='OBS03'&&data['cm046-latch-1']==='OBS05'&&data['cmF7Pilot-A'].job==='OBS07','protected unchanged');

 add('OBS08','A','MARKER_RECEIVED');add('OBS09','A','MARKER_RECEIVED');add('OBS0A','A','MARKER_RECEIVED');
 ok((await runHistoryRetention()).count===0&&data['cm046-report-OBS08'],'disabled default');
 ok((await call('historySavePolicy',{enabled:true,keepPerChat:0})).status==='POLÍTICA INVÁLIDA','invalid count');
 ok((await call('historySavePolicy',{enabled:true,keepPerChat:250})).status.includes('HABILITADA'),'no fixed upper count');
 ok((await runHistoryRetention()).count===0,'user 250 retained');
 await call('historySavePolicy',{enabled:true,keepPerChat:2});
 ok(data['cm046-report-OBS08'],'save alone not delete');
 ok((await runHistoryRetention()).count===1&&!data['cm046-report-OBS08']&&data['cm046-report-OBS09']&&data['cm046-report-OBS0A'],'retention keeps two most recent');
 ok(data['cm046-report-OBS02']&&data['cm046-report-OBS04']&&data['cm046-report-OBS05'],'retention protects active uncertainty and latch');
 await call('historySavePolicy',{enabled:false});add('OBS0B','A','MARKER_RECEIVED');ok((await runHistoryRetention()).count===0&&data['cm046-report-OBS09'],'revocation');
 const candidate=H.entries(data).find(x=>x.id==='OBS09');const parallel=await Promise.all([call('historyDelete',{items:[candidate]}),call('historyDelete',{items:[candidate]})]);ok(parallel.filter(x=>x.count===1).length===1&&parallel.filter(x=>x.status.includes('CAMBIÓ')).length===1,'serialized competing deletions');
 return n;
}

const fs=require('node:fs'),path=require('node:path');const get=n=>fs.readFileSync(path.join(__dirname,n),'utf8');verifyHistory(get('profiles.js'),get('lineage-contract.js')+'\n'+get('lineage-storage.js')+'\n'+get('tab-catalog.js')+'\n'+get('session-authority.js')+'\n'+get('worker.js'),TextEncoder).then(n=>console.log(n+' history assertions passed')).catch(e=>{console.error(e);process.exitCode=1;});
