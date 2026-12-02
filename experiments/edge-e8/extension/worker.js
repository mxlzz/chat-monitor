importScripts("probe.js");
// Explicit manual orders only. No extraction, no remote transport or loops.
const aliases=["A","B"], lockKey="e8Pending";
let busy=false;
function conversationId(raw){
  try{
    const u=new URL(raw);
    if(u.origin!=="https://chatgpt.com"||u.username||u.password)return null;
    const m=/^(?:\/g\/[^/]+)?\/c\/([A-Za-z0-9_-]+)\/?$/.exec(u.pathname);
    return m?m[1]:null;
  }catch{return null}
}
function inspectRegistration(expected){
  return location.href===expected&&document.visibilityState==="visible"&&!document.prerendering;
}
async function current(){return (await chrome.tabs.query({active:true,currentWindow:true}))[0]}
async function record(a){return (await chrome.storage.session.get("e8-"+a))["e8-"+a]}
async function pending(){return (await chrome.storage.local.get(lockKey))[lockKey]}
async function status(){
  const rows=[];
  for(const a of aliases)rows.push(a+": "+((await record(a))?"REGISTRADA":"SIN REGISTRAR"));
  const p=await pending();
  return rows.join("\n")+"\n"+(p?"Orden pendiente: "+p.alias+". Conciliar antes de enviar.":"Sin orden pendiente.");
}
async function register(a){
  if(!aliases.includes(a))return "Destino inválido.";
  if(await pending())return "CONCILIACIÓN PENDIENTE";
  const tab=await current(),id=conversationId(tab?.url);
  if(!id||!Number.isInteger(tab.id))return "NO REGISTRADA: abrí un chat existente normal o de proyecto (ruta /c/).";
  const other=await record(a==="A"?"B":"A");
  if(other&&(other.tabId===tab.id||other.chatId===id))return "NO REGISTRADA: conversación o pestaña duplicada.";
  const existing=await record(a);
  if(existing&&existing.chatId!==id)return "NO REGISTRADA: alias ya asignado a otra conversación.";
  const [res]=await chrome.scripting.executeScript({target:{tabId:tab.id},func:inspectRegistration,args:[tab.url]});
  if(!res?.documentId||res.result!==true||res.frameId!==0)return "NO REGISTRADA: identidad no confirmada.";
  const after=await current();
  if(after?.id!==tab.id||after?.url!==tab.url)return "NO REGISTRADA: cambió la pestaña.";
  await chrome.storage.session.set({["e8-"+a]:{tabId:tab.id,documentId:res.documentId,url:tab.url,chatId:id}});
  return a+": REGISTRADA";
}
async function send(a,text,confirmed){
  if(!aliases.includes(a)||confirmed!==true||typeof text!=="string"||!text.trim()||text.length>2000)return "Orden inválida.";
  if(await pending())return "CONCILIACIÓN PENDIENTE";
  const row=await record(a),before=await current();
  if(!row)return a+": NO REGISTRADA";
  const other=await record(a==="A"?"B":"A");
  if(!other)return "Registrá ambos destinos antes del ensayo.";
  if(!Number.isInteger(before?.id)||before.id===row.tabId||before.id===other.tabId)return "Usá una tercera pestaña.";
  let tab;
  try{tab=await chrome.tabs.get(row.tabId)}catch{return a+": PESTAÑA CERRADA"}
  if(tab.url!==row.url||conversationId(tab.url)!==row.chatId||tab.active||tab.discarded||tab.frozen)
    return a+": DESTINO CAMBIÓ O NO DISPONIBLE";
  const deadline=Date.now()+7500;
  // Durable uncertainty, without storing any conversation content/URL on disk.
  await chrome.storage.local.set({[lockKey]:{alias:a,notBefore:deadline+2500}});
  let result="INCIERTO; conciliá manualmente";
  try{
    const [res]=await chrome.scripting.executeScript({target:{tabId:row.tabId,documentIds:[row.documentId]},
      world:"ISOLATED",func:armProbe,args:[row.url,5000,text,deadline]});
    if(res?.documentId===row.documentId&&res.frameId===0&&typeof res.result==="string"){
      result=res.result;
      if(result.startsWith("NO ARMADO:"))await chrome.storage.local.remove(lockKey);
    }
  }catch{}
  const after=await current();
  return a+": "+result+" | Foco: "+(after?.id===before.id?"CONSERVADO":"CAMBIÓ");
}
async function reconcile(a,confirmed){
  const p=await pending();
  if(confirmed!==true||!aliases.includes(a)||!p||p.alias!==a)return "No hay conciliación confirmada para ese destino.";
  if(!Number.isFinite(p.notBefore)||Date.now()<p.notBefore)return "Todavía puede haber una orden activa. No conciliar.";
  await chrome.storage.local.remove(lockKey);
  return a+": conciliado. No se reintenta ninguna orden.";
}
async function dispatch(m){
  if(busy)return "OPERACIÓN EN CURSO";
  busy=true;
  try{
    if(m.type==="status")return await status();
    if(m.type==="register")return await register(m.alias);
    if(m.type==="send")return await send(m.alias,m.text,m.confirmed);
    if(m.type==="reconcile")return await reconcile(m.alias,m.confirmed);
    return "Operación no admitida.";
  }catch{return "ERROR; comprobar manualmente antes de repetir."}
  finally{busy=false}
}
chrome.runtime.onMessage.addListener((m,s,reply)=>{
  if(s.url!==chrome.runtime.getURL("popup.html")||!m)return false;
  dispatch(m).then(reply);return true;
});
