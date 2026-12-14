const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const ctx={};vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(__dirname,'profiles.js'),'utf8'),ctx);let checks=0;
function behavior(CMF4,ok){
 const report=(state,extra={})=>({match:true,ambiguous:false,storedActive:false,correlated:true,delivery:'MARKER_RECEIVED',state,...extra});
 const base={registered:true,pending:0,session:{reason:'WAITING_ESCALATED'},report:report('WAITING')};
 const vectors=[
 ['third waiting',base,'attention','resume',true,false],
 ['pending resolution',{...base,pending:1,report:{storedActive:true}},'attention','resume',false,true],
 ['pending despite READY',{...base,pending:1,report:report('READY')},'attention','resume',false,true],
 ['ready resolution',{...base,report:report('READY')},'paused','resume',false,false],
 ['finalized resolution',{...base,report:report('COMPLETED')},'finished',null,false,false],
 ['repeated intervention',{...base,report:report('INTERVENCION')},'attention','resume',true,false],
 ['normal intervention',{...base,session:{},report:report('INTERVENCION_NORMAL')},'attention','resume',true,false],
 ['critical intervention',{...base,session:{},report:report('INTERVENCION_CRITICA')},'attention','resume',true,false],
 ['ambiguous ready',{...base,report:report('READY',{ambiguous:true})},'attention','resume',true,false],
 ['uncorrelated ready',{...base,report:report('READY',{correlated:false})},'attention','resume',true,false],
 ['uncertain delivery',{...base,pending:1,report:report('READY',{delivery:'UNCERTAIN'})},'attention','resume',false,true],
 ['disconnected',{...base,registered:false,report:report('READY')},'attention','resume',false,true],
 ['active prior generation',{...base,pending:1,session:{active:true,status:'ESPERANDO FIN DE GENERACIÓN'}},'running','pause',false,false],
 ['active generation',{...base,pending:1,session:{active:true},report:{storedActive:true,observedGeneration:true}},'running','pause',false,false],
 ['temporary wait 1',{...base,session:{active:true,temporaryWait:true,waitStreak:1}},'running','pause',false,false],
 ['temporary wait 2',{...base,session:{active:true,temporaryWait:true,waitStreak:2}},'running','pause',false,false],
 ['manual pause',{...base,session:{reason:'PAUSED'},report:report('READY')},'paused','resume',false,false],
 ['limit',{...base,session:{reason:'LIMIT'},report:report('READY')},'paused','resume',false,false],
 ['manual observation stored',{registered:true,session:{},pending:0,report:{mode:'observe',storedActive:true,delivery:'MANUAL'}},'running',null,false,false],
 ['manual observation legacy delivery',{registered:true,session:{},pending:0,report:{storedActive:true,delivery:'MANUAL'}},'running',null,false,false],
 ['manual observation disconnected',{registered:false,session:{},pending:0,report:{mode:'observe',storedActive:true,delivery:'MANUAL'}},'attention','resume',false,true],
 ['manual observation with pending send',{registered:true,session:{},pending:1,report:{mode:'observe',storedActive:true,delivery:'MANUAL'}},'attention','resume',false,true],
 ['manual observation old wait',{...base,report:{mode:'observe',storedActive:true,delivery:'MANUAL'}},'attention',null,false,false],
 ['new idle',{registered:true,session:{},pending:0},'idle',null,false,false],
 ['idle after send',{registered:true,session:{},pending:0,report:report('READY')},'idle','resume',false,false],
 ['completed with old limit',{...base,session:{reason:'LIMIT'},report:report('COMPLETED')},'finished',null,false,false],
 ['pending without registration',{registered:false,session:{},pending:1},'attention','resume',false,true],
 ];
 for(const [name,row,key,action,resolve,block] of vectors){const actual=CMF4.rowActions(row);ok(CMF4.presentation(row).key===key,name+' projection');ok(actual.action===action,name+' action');ok(actual.resolve===resolve,name+' resolve');ok(!!actual.block===block,name+' block');}
 for(const registered of [false,true])for(const pending of [0,1,2])for(const active of [false,true])for(const state of ['READY','WAITING','INTERVENCION','INTERVENCION_NORMAL','INTERVENCION_CRITICA','COMPLETED','ERROR'])for(const ambiguous of [false,true]){
  const row={registered,pending,session:{active,reason:'WAITING_ESCALATED'},report:report(state,{ambiguous})},a=CMF4.rowActions(row);
  ok(!active||a.action==='pause'&&!a.resolve,'active may always pause; never resolve');
  ok(!pending||!a.resolve,'pending never resolve');
  ok(registered||!a.resolve,'disconnected never resolve');
  ok(a.action!=='resume'||(!pending&&registered)||!!a.block,'unsafe resume blocked');
  ok(active||pending||ambiguous||state!=='COMPLETED'||a.action===null,'terminal no resume');
 }
}
behavior(ctx.CMF4,(v,m)=>{assert.ok(v,m);checks++;});console.log(checks+' action projection assertions passed');
