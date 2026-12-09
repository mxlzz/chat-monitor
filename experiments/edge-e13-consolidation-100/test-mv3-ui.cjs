// Actual unpacked candidate manifest on a private browser profile. UI/audio permission fixture.
// CDP is restricted to the extension's own test page. No ChatGPT or other host navigation.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawn}=require('node:child_process'),{generateKeyPairSync,createHash}=require('node:crypto');
const root=path.join(__dirname,'..'),read=(dir,n)=>fs.readFileSync(path.join(root,dir,n),'utf8');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'cm-multi-mv3-')),ext=path.join(dir,'extension'),profile=path.join(dir,'profile');fs.mkdirSync(ext);
const {publicKey}=generateKeyPairSync('rsa',{modulusLength:2048,publicKeyEncoding:{type:'spki',format:'der'},privateKeyEncoding:{type:'pkcs8',format:'pem'}});
const id=createHash('sha256').update(publicKey).digest('hex').slice(0,32).replace(/[0-9a-f]/g,c=>String.fromCharCode(97+parseInt(c,16)));
function put(n,s){fs.writeFileSync(path.join(ext,n),s);}
const candidate=path.join(__dirname);
const manifest=JSON.parse(fs.readFileSync(path.join(candidate,'manifest.json'),'utf8'));manifest.key=publicKey.toString('base64');manifest.name='Chat Monitor owned UI test';put('manifest.json',JSON.stringify(manifest));
for(const n of ['worker.js','alert-audio.js','alert-tone.html','alert-tone.js','popup.html','popup.js','engine.js'])put(n,fs.readFileSync(path.join(candidate,n),'utf8'));
const profiles=fs.readFileSync(path.join(candidate,'profiles.js'),'utf8').replace('chatgpt\\.com','fixture\\.invalid');if(!profiles.includes('fixture\\.invalid')||profiles.includes('chatgpt\\.com'))throw Error('isolation');put('profiles.js',profiles);
fs.cpSync(path.join(candidate,'icons'),path.join(ext,'icons'),{recursive:true});
put('monitor.html','<!doctype html><html><body><button id="run">Run owned fixture</button><script src="ui-test.js"></script></body></html>');
put('ui-test.js',`window.booted=true;window.result=null;window.stage='booted';document.getElementById('run').onclick=async()=>{let n=0;const ok=(v,m)=>{if(!v)throw Error(m);n++;};try{
 window.stage='side options';const commands=await chrome.commands.getAll();ok(commands.some(x=>x.name==='focus-monitor-panel'),'manifest keyboard command');const option=await chrome.sidePanel.getOptions({});ok(option.path==='monitor.html?side=1'&&option.enabled!==false,'manifest side path');
 window.stage='audio status';const before=await chrome.permissions.contains({permissions:['offscreen']});ok(!before,'audio permission absent before choice');const state=await chrome.runtime.sendMessage({type:'audioStatus'});ok(state.available&&!state.enabled,'audio opt-in initially false');
 // The test permission request is invoked independently by the fixture-owned page user gesture.
 window.prepared=true;window.stage='prepared';window.runAudio=async()=>{try{window.stage='permission request';const granted=await chrome.permissions.request({permissions:['offscreen']});ok(granted,'optional offscreen grant');window.stage='enable';const enabled=await chrome.runtime.sendMessage({type:'audioEnable',explicit:true,enabled:true});ok(enabled.enabled,'worker audio enabled');window.stage='play';const result=await chrome.runtime.sendMessage({type:'audioTest',explicit:true});const audioState=await chrome.runtime.sendMessage({type:'audioStatus'});ok(result.played===true&&audioState.enabled===true&&audioState.lastError==='','actual offscreen play promise: '+JSON.stringify({result,audioState}));const contexts=await chrome.runtime.getContexts({contextTypes:['OFFSCREEN_DOCUMENT'],documentUrls:[chrome.runtime.getURL('alert-tone.html')]});ok(contexts.length===1,'one audio context');const disabled=await chrome.runtime.sendMessage({type:'audioEnable',explicit:true,enabled:false});ok(!disabled.enabled,'audio disabled');await chrome.permissions.remove({permissions:['offscreen']});ok(!await chrome.permissions.contains({permissions:['offscreen']}),'permission revoked');window.result={n};}catch(e){window.result={error:e.message};}};
 }catch(e){window.result={error:e.message};}};`);
const browser=process.env.CHROMIUM_BIN||'chromium';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function wait(fn,ms=10000){const end=Date.now()+ms;let error;while(Date.now()<end){try{const v=await fn();if(v)return v;}catch(e){error=e;}await sleep(100);}throw Error('timeout '+(error?.message||''));}
async function call(ws,method,params={}){const number=++seq;return new Promise((res,rej)=>{const timeout=setTimeout(()=>{ws.removeEventListener('message',receive);rej(Error('CDP timeout'));},5000);function receive(e){let data;try{data=JSON.parse(e.data);}catch{return;}if(data.id!==number)return;clearTimeout(timeout);ws.removeEventListener('message',receive);data.error?rej(Error(data.error.message)):res(data.result);}ws.addEventListener('message',receive);ws.send(JSON.stringify({id:number,method,params}));});}
let seq=0;
async function socket(url){const ws=new WebSocket(url);await new Promise((res,rej)=>{ws.addEventListener('open',res,{once:true});ws.addEventListener('error',rej,{once:true});});return ws;}
async function phase(hash){
 const start='chrome-extension://'+id+'/monitor.html?panel=1';
 fs.rmSync(path.join(profile,'DevToolsActivePort'),{force:true});
 const child=spawn(browser,['--headless=new','--no-sandbox','--disable-dev-shm-usage','--disable-background-networking','--no-first-run','--disable-default-apps','--disable-sync','--remote-debugging-address=127.0.0.1','--remote-debugging-port=0','--user-data-dir='+profile,'--disable-extensions-except='+ext,'--load-extension='+ext,'about:blank'],{stdio:['ignore','ignore','pipe']});
 let errors='';child.stderr.on('data',b=>{errors=(errors+b.toString()).slice(-2000);});
 let ws,bs;
 try{
  const port=await wait(()=>{if(child.exitCode!==null)throw Error('browser exited '+child.exitCode);return fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0];},45000);
  const http='http://127.0.0.1:'+port;
  const target=await wait(async()=>{const a=await (await fetch(http+'/json/list')).json();return a.find(t=>t.type==='page'&&t.url==='about:blank');});
  ws=await socket(target.webSocketDebuggerUrl);
  // Browser is initialized before visiting the extension-owned page. No other targets read.
  const nav=await call(ws,'Page.navigate',{url:start});if(nav.errorText)throw Error('owned page navigation: '+nav.errorText);
  const describe=async()=>{const r=await call(ws,'Runtime.evaluate',{expression:'({booted:!!window.booted,ready:document.readyState,owned:location.protocol==="chrome-extension:",prepared:!!window.prepared,stage:window.stage||null,result:window.result||null})',returnByValue:true});return r.result?.value;};
  try{
   await wait(async()=>{const v=await describe();return v?.booted&&v?.owned&&v?.ready==='complete';},35000);
   const click=await call(ws,'Runtime.evaluate',{expression:'document.getElementById("run").click()',userGesture:true});if(click.exceptionDetails)throw Error('fixture click exception');
   await wait(async()=>{const v=await describe();return v?.prepared||v?.result;},35000);
   const before=await describe();if(before.result?.error)throw Error(before.result.error);
   console.log('Owned page ready: side panel manifest, audio absent before opt-in');
   const run=await call(ws,'Runtime.evaluate',{expression:'window.runAudio()',userGesture:true});if(run.exceptionDetails)throw Error('fixture permission gesture exception');
  }catch(e){throw Error(e.message+'; fixture setup '+JSON.stringify(await describe().catch(()=>null)));}
  let result;try{result=await wait(async()=>{const v=await describe();if(v?.ready==='complete'&&!v.booted)throw Error('owned page scripts did not load');return v?.result;},35000);}catch(e){throw Error(e.message+'; owned-page diagnostic '+JSON.stringify(await describe().catch(()=>null)));}
  if(result.error)throw Error(result.error);
  console.log('MV3 '+hash+' '+result.n+' assertions passed');
  const ver=await (await fetch(http+'/json/version')).json();bs=await socket(ver.webSocketDebuggerUrl);
  await call(bs,'Browser.close').catch(()=>{});
  await wait(()=>child.exitCode!==null||child.signalCode!==null,5000);
  return result.n;
 }catch(e){throw Error(e.message+'\n'+errors);}
 finally{ws?.close();bs?.close();if(child.exitCode===null&&child.signalCode===null){child.kill('SIGTERM');await wait(()=>child.exitCode!==null||child.signalCode!==null,5000).catch(()=>{});}}
}
(async()=>{try{const a=await phase('ui');console.log('PASS '+a+' actual side-panel manifest/audio MV3 assertions');}finally{fs.rmSync(dir,{recursive:true,force:true});}})().catch(e=>{console.error(e);process.exitCode=1;});
