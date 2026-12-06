// Actual unpacked MV3 extension on a private browser profile, storage permission only.
// CDP is restricted to the extension's own test page. No ChatGPT or other host navigation.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawn}=require('node:child_process'),{generateKeyPairSync,createHash}=require('node:crypto');
const {buildPilotEngine}=require('./build-pilot.cjs');
const root=path.join(__dirname,'..'),read=(dir,n)=>fs.readFileSync(path.join(root,dir,n),'utf8');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'cm-pilot-mv3-')),ext=path.join(dir,'extension'),profile=path.join(dir,'profile');fs.mkdirSync(ext);
const {publicKey}=generateKeyPairSync('rsa',{modulusLength:2048,publicKeyEncoding:{type:'spki',format:'der'},privateKeyEncoding:{type:'pkcs8',format:'pem'}});
const id=createHash('sha256').update(publicKey).digest('hex').slice(0,32).replace(/[0-9a-f]/g,c=>String.fromCharCode(97+parseInt(c,16)));
function put(n,s){fs.writeFileSync(path.join(ext,n),s);}
put('manifest.json',JSON.stringify({manifest_version:3,name:'Owned Chat Monitor pilot test',version:'0.0.1',key:publicKey.toString('base64'),permissions:['storage'],background:{service_worker:'worker.js'}}));
put('worker.js','chrome.runtime.onInstalled.addListener(()=>{});');
put('boot.js',"window.addEventListener('error',e=>{window.result={error:e.message||'script error'}});window.addEventListener('unhandledrejection',e=>{window.result={error:String(e.reason)}});window.booted=true;");
put('test.html','<!doctype html><html><body><main></main><form><textarea id="prompt-textarea"></textarea><button type="submit" aria-label="Send">Send</button></form><script src="boot.js"></script><script src="engine.js"></script><script src="policy.js"></script><script src="controller.js"></script><script src="test.js"></script></body></html>');
let profiles=read('edge-e13-terminal','profiles.js');
const oldRoute=profiles.split('\n').find(x=>x.trim().startsWith('function route('));if(!oldRoute)throw Error('missing route');
profiles=profiles.replace(oldRoute,` function route(raw){return raw==='https://fixture.invalid/c/A'?{chat:'A'}:null;}`);
const engine=buildPilotEngine(read('edge-e13-terminal','engine.js'),read('e13-pilot-adapter','pilot-hold.js'));
put('engine.js',profiles+'\n(function(location){\n'+engine+'\n})(Object.freeze({href:"https://fixture.invalid/c/A"}));');
function wrap(source,name){return 'globalThis.'+name+'=(()=>{const module={exports:{}};\n'+source+'\nreturn module.exports.'+name+';})();';}
put('policy.js',wrap(read('e13-functional-core-offline','continuation-policy.cjs'),'createContinuationPolicy'));
put('controller.js',wrap(read('e13-cycle-fixture','cycle-fixture.cjs'),'createFixtureCycle'));
put('test.js',read('e13-pilot-adapter','mv3-page.js'));
const browser=process.env.CHROMIUM_BIN||'chromium';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function wait(fn,ms=10000){const end=Date.now()+ms;let error;while(Date.now()<end){try{const v=await fn();if(v)return v;}catch(e){error=e;}await sleep(100);}throw Error('timeout '+(error?.message||''));}
async function call(ws,method,params={}){const number=++seq;return new Promise((res,rej)=>{const timeout=setTimeout(()=>{ws.removeEventListener('message',receive);rej(Error('CDP timeout'));},5000);function receive(e){let data;try{data=JSON.parse(e.data);}catch{return;}if(data.id!==number)return;clearTimeout(timeout);ws.removeEventListener('message',receive);data.error?rej(Error(data.error.message)):res(data.result);}ws.addEventListener('message',receive);ws.send(JSON.stringify({id:number,method,params}));});}
let seq=0;
async function socket(url){const ws=new WebSocket(url);await new Promise((res,rej)=>{ws.addEventListener('open',res,{once:true});ws.addEventListener('error',rej,{once:true});});return ws;}
async function phase(hash){
 const start='chrome-extension://'+id+'/test.html#'+hash;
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
  const describe=async()=>{const r=await call(ws,'Runtime.evaluate',{expression:'({booted:!!window.booted,ready:document.readyState,owned:location.protocol==="chrome-extension:",engine:typeof CMF5Engine,controller:typeof createFixtureCycle,storage:!!globalThis.chrome?.storage?.local,result:window.result||null})',returnByValue:true});return r.result?.value;};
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
(async()=>{try{const a=await phase('initial'),b=await phase('restart');console.log('PASS '+(a+b)+' actual MV3 assertions');}finally{fs.rmSync(dir,{recursive:true,force:true});}})().catch(e=>{console.error(e);process.exitCode=1;});
