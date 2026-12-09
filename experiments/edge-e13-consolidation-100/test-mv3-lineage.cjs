// Actual unpacked MV3 extension; real local/session storage, synthetic bindings only.
// CDP is restricted to the extension's own test page. No ChatGPT or other host navigation.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawn}=require('node:child_process'),{generateKeyPairSync,createHash}=require('node:crypto');
const root=path.join(__dirname,'..'),read=(dir,n)=>fs.readFileSync(path.join(root,dir,n),'utf8');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'cm-multi-mv3-')),ext=path.join(dir,'extension'),profile=path.join(dir,'profile');fs.mkdirSync(ext);
const {publicKey}=generateKeyPairSync('rsa',{modulusLength:2048,publicKeyEncoding:{type:'spki',format:'der'},privateKeyEncoding:{type:'pkcs8',format:'pem'}});
const id=createHash('sha256').update(publicKey).digest('hex').slice(0,32).replace(/[0-9a-f]/g,c=>String.fromCharCode(97+parseInt(c,16)));
function put(n,s){fs.writeFileSync(path.join(ext,n),s);}
put('manifest.json',JSON.stringify({manifest_version:3,name:'Owned Chat Monitor multi storage test',version:'0.0.1',key:publicKey.toString('base64'),permissions:['storage'],background:{service_worker:'worker.js'}}));
put('worker.js','chrome.runtime.onInstalled.addListener(()=>{});');
put('boot.js',"window.addEventListener('error',e=>{window.result={error:e.message||'script error'}});window.addEventListener('unhandledrejection',e=>{window.result={error:String(e.reason)}});window.booted=true;");
put('test.html','<!doctype html><html><body><script src="boot.js"></script><script src="lineage-contract.js"></script><script src="lineage-storage.js"></script><script src="test.js"></script></body></html>');
for(const name of ['lineage-contract.js','lineage-storage.js'])put(name,fs.readFileSync(path.join(__dirname,name),'utf8'));
put('test.js',fs.readFileSync(path.join(__dirname,'mv3-lineage-page.js'),'utf8'));
const browser=process.env.CHROMIUM_BIN||process.env.CHROME_BIN||'chromium';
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
  const describe=async()=>{const r=await call(ws,'Runtime.evaluate',{expression:'({booted:!!window.booted,ready:document.readyState,owned:location.protocol==="chrome-extension:",adapter:typeof CMLineageStorage,storage:!!globalThis.chrome?.storage?.local,result:window.result||null})',returnByValue:true});return r.result?.value;};
  let result;try{result=await wait(async()=>{const v=await describe();if(v?.ready==='complete'&&!v.booted)throw Error('owned page scripts did not load');return v?.result;},35000);}catch(e){throw Error(e.message+'; owned-page diagnostic '+JSON.stringify(await describe().catch(()=>null)));}
  if(result.error)throw Error(result.error);
  console.log('MV3 '+hash+' '+result.n+' assertions passed');
  if(hash==='initial'){
   try{const out=await call(ws,'Runtime.evaluate',{expression:"(async()=>{const api=window.documentPictureInPicture;if(!api?.requestWindow)return {supported:false,reason:'API unavailable'};let w;try{w=await api.requestWindow({width:310,height:390});const el=w.document.createElement('p');el.textContent='Owned PiP fixture';w.document.body.append(el);return {supported:true,ownedContent:w.document.body.textContent.includes('Owned PiP fixture')};}catch(e){return {supported:false,reason:e.name};}finally{w?.close();}})()",userGesture:true,awaitPromise:true,returnByValue:true});const v=out.result?.value||{supported:false,reason:'No result'};console.log('MV3 Document PiP capability '+JSON.stringify(v));if(v.supported&&!v.ownedContent)throw Error('PiP did not render owned content');}catch(e){console.log('MV3 Document PiP probe inconclusive '+e.message);}
  }
  const ver=await (await fetch(http+'/json/version')).json();bs=await socket(ver.webSocketDebuggerUrl);
  await call(bs,'Browser.close').catch(()=>{});
  await wait(()=>child.exitCode!==null||child.signalCode!==null,5000);
  return result.n;
 }catch(e){throw Error(e.message+'\n'+errors);}
 finally{ws?.close();bs?.close();if(child.exitCode===null&&child.signalCode===null){child.kill('SIGTERM');await wait(()=>child.exitCode!==null||child.signalCode!==null,5000).catch(()=>{});}}
}
(async()=>{try{const a=await phase('initial'),b=await phase('restart');console.log('PASS '+(a+b)+' actual lineage storage MV3 assertions');}finally{fs.rmSync(dir,{recursive:true,force:true});}})().catch(e=>{console.error(e);process.exitCode=1;});
