// Actual browser storage, synthetic records only; no tab access or ChatGPT.
(async()=>{
 const db=chrome.storage.local,session=chrome.storage.session,H=CMF4.history;
 let n=0;const ok=(v,m)=>{if(!v)throw Error(m);n++;};
 let failRemove=false;
 const local={get:k=>db.get(k),set:v=>db.set(v),remove:async k=>{if(failRemove){failRemove=false;throw Error('synthetic interruption');}return db.remove(k);}};
 const mock={storage:{local,session},runtime:{getURL:p=>'chrome-extension://fixture/'+p,onMessage:{addListener(){}}}};
 const dispatch=fixtureBoot(mock),call=(type,extra={})=>dispatch({type,explicit:true,...extra});
 const get=async k=>(await db.get(k))[k];
 if(location.hash==='#restart'){
  const preview=await call('historyPreview');ok(preview.pending,'pending journal survived restart');
  ok(await get('cm046-report-OBS01'),'not silently removed');
  ok((await call('historyFinishCleanup')).count===1,'explicit finish');
  ok(!await get(H.journal)&&!await get('cm046-report-OBS01'),'journal and payload removed');
  ok((await get('cm046Index')).map(x=>x.id).join()==='OBS02,OBS03,OBS04','other index intact');
  ok((await get('cm046-report-OBS02')).delivery==='UNCERTAIN','uncertainty intact');
  ok(await get('cm046-latch-2')==='OBS03','latch intact');
  ok((await get('cmF7Pilot-B')).job==='OBS04','pilot intact');
  ok((await call('historyPreview')).policy.enabled===false,'policy opt-in remains off');
  window.result={n};return;
 }
 await db.clear();
 const data={cm046Index:[]};
 for(const [id,chat,delivery] of [['OBS01','A','MARKER_RECEIVED'],['OBS02','A','UNCERTAIN'],['OBS03','B','MARKER_RECEIVED'],['OBS04','B','MANUAL']]){
  const date='2026-01-01T00:00:00.000Z';data.cm046Index.push({id,date,mode:'send'});data['cm046-job-'+id]={id,chat,date};data['cm046-report-'+id]={active:false,delivery,status:'TEST'};
 }
 data['cm046-latch-2']='OBS03';data['cmF7Pilot-B']={job:'OBS04'};
 await db.set(data);
 const preview=await call('historyPreview');ok(preview.entries.length===4,'actual local preview');
 ok(preview.entries.filter(x=>x.eligible).map(x=>x.id).join()==='OBS01','only safe record eligible');
 ok((await call('historyExport',{chat:'A'})).export.records.length===2,'local export');
 ok(!preview.policy.enabled,'policy off by default');
 const candidate=preview.entries.find(x=>x.id==='OBS01');
 failRemove=true;ok((await call('historyDelete',{items:[candidate]})).status.includes('PENDIENTE'),'interrupted second phase');
 ok(!!await get(H.journal),'journal stored natively');
 ok((await get('cm046Index')).length===3,'first phase durable');
 ok(!!await get('cm046-report-OBS01'),'payload retained after failure');
 window.result={n};
})().catch(e=>{window.result={error:e.stack||String(e)};});
