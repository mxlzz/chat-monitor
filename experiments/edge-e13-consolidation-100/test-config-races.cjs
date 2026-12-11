const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
async function testConfig(source,ok){
 const block=source.slice(source.indexOf("let configCandidate=null"),source.indexOf("function setTheme()"));
 const inputs={configFile:{files:[]},configImport:{disabled:true},configPreview:{},configExport:{},configSummary:{}};
 let messages=[],notices=[],resolvePreview,holdPreview=false,confirm=async()=>true;
 const api=new Function("$","run","send","set","notice","confirmAction",block+"\nreturn {preview:()=>$('configPreview').onclick(),change:()=>$('configFile').onchange(),importIt:()=>$('configImport').onclick()};")(id=>inputs[id],async(_,f)=>{try{return await f();}catch(e){notices.push(e.message);}},async(type,extra)=>{messages.push({type,...extra});if(type==="configPreview"){if(holdPreview)await new Promise(r=>resolvePreview=r);return {summary:{added:[],addedProjects:[],skipped:[]},signature:"synthetic"};}return {status:"RESPALDO IMPORTADO"};},(id,v)=>inputs[id].text=v,v=>notices.push(v),(...a)=>confirm(...a));
 const file=n=>({text:async()=>JSON.stringify({name:n})});
 inputs.configFile.files=[file("A")];api.change();holdPreview=true;const pending=api.preview();while(!resolvePreview)await Promise.resolve();inputs.configFile.files=[file("B")];api.change();resolvePreview();await pending;
 ok(inputs.configImport.disabled,"stale preview cannot re-enable import");
 holdPreview=false;await api.preview();ok(!inputs.configImport.disabled,"fresh preview enables import");
 confirm=async()=>{inputs.configFile.files=[file("C")];api.change();return true;};await api.importIt();ok(!messages.some(x=>x.type==="configImport"),"changed file during confirmation cannot import");
 await api.preview();confirm=async()=>false;await api.importIt();ok(!messages.some(x=>x.type==="configImport"),"cancel no import");
 confirm=async()=>true;await api.importIt();ok(messages.filter(x=>x.type==="configImport").length===1&&messages.at(-1).backup.name==="C","confirmed preview imports exact current file");ok(inputs.configImport.disabled,"successful import consumes preview");
}
(async()=>{let n=0;await testConfig(fs.readFileSync(path.join(__dirname,'monitor.js'),'utf8'),(v,m)=>{assert.ok(v,m);n++;});console.log(n+' configuration race assertions passed');})().catch(e=>{console.error(e);process.exitCode=1;});
