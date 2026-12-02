// E7 only: no ChatGPT adapter, no network, no tab activation.
const BASE="http://127.0.0.1:18761";
const aliases=["A","B"];
let busy=false;
const key=a=>"e7-"+a;
function setupFixture(expected,alias){
  if(location.href!==expected || expected!=="http://127.0.0.1:18761/"+alias ||
    !["A","B"].includes(alias)||document.body?.dataset.fixture!==alias||
    document.visibilityState!=="visible") return {ok:false};
  const existing=document.getElementById("e7-form");
  if(existing)return {ok:existing.dataset.live==="yes",alias,url:location.href};
  const form=document.createElement("form");
  form.id="e7-form";form.method="dialog";form.dataset.live="yes";
  const field=document.createElement("textarea");field.id="e7-text";
  const button=document.createElement("button");button.type="submit";button.textContent="Enviar prueba local";
  const receipt=document.createElement("output");receipt.id="e7-receipt";receipt.dataset.count="0";receipt.textContent="Entregas: 0";
  form.append(field,button,receipt);document.body.append(form);
  window.addEventListener("pagehide",()=>{form.dataset.live="no"},{once:true});
  form.addEventListener("submit",event=>{
    event.preventDefault();
    if(form.dataset.live!=="yes"||!field.value.trim())return;
    receipt.dataset.count=String(Number(receipt.dataset.count)+1);
    receipt.textContent="Entregas: "+receipt.dataset.count+" | "+field.value;
    field.value="";
  });
  return {ok:true,alias,url:location.href};
}
function deliverFixture(expected,alias,text,deadline){
  const reject=reason=>({status:"REJECTED",reason});
  const identity=()=>location.href===expected&&expected==="http://127.0.0.1:18761/"+alias&&
    ["A","B"].includes(alias)&&document.body?.dataset.fixture===alias&&
    document.visibilityState==="hidden"&&Date.now()<=deadline;
  if(!identity())return reject("identidad, visibilidad o plazo");
  const form=document.getElementById("e7-form");
  const field=document.getElementById("e7-text"),receipt=document.getElementById("e7-receipt");
  const button=form?.querySelector('button[type="submit"]');
  if(!form||form.method!=="dialog"||form.dataset.live!=="yes"||!field||!receipt||!button||
    field.form!==form||button.form!==form||button.disabled||field.disabled||field.readOnly||
    field.value!==""||typeof text!=="string"||!text.trim())return reject("formulario no disponible o borrador");
  const count=Number(receipt.dataset.count);
  if(!Number.isSafeInteger(count)||count<0)return reject("acuse inválido");
  if(!identity())return reject("identidad cambió");
  field.value=text;
  field.dispatchEvent(new Event("input",{bubbles:true}));
  if(!identity()||form.dataset.live!=="yes"||!form.isConnected||!field.isConnected||
    !button.isConnected||field.value!==text||button.disabled||button.form!==form||form.method!=="dialog")
    return {status:"UNCERTAIN",reason:"cambió después de escribir"};
  // Exactly one click on our own fixture; never retry or submit elsewhere.
  button.click();
  return Number(receipt.dataset.count)===count+1&&field.value===""?
    {status:"LOCAL_RECEIPT",count:count+1,visibility:document.visibilityState}:
    {status:"UNCERTAIN",reason:"acuse ausente"};
}
async function current(){return (await chrome.tabs.query({active:true,currentWindow:true}))[0]}
async function record(a){return (await chrome.storage.session.get(key(a)))[key(a)]}
async function save(a,x){await chrome.storage.session.set({[key(a)]:x})}
async function register(){
  const tab=await current(),a=aliases.find(a=>tab?.url===BASE+"/"+a);
  if(!a||!Number.isInteger(tab.id))return "Abrí A o B.";
  const old=await record(a);
  if(old?.pending)return "Conciliá la orden anterior antes de registrar.";
  const [result]=await chrome.scripting.executeScript({target:{tabId:tab.id},func:setupFixture,args:[tab.url,a]});
  if(!result?.documentId||!result.result?.ok||result.result.url!==tab.url||result.result.alias!==a)return "Registro rechazado.";
  await save(a,{tabId:tab.id,documentId:result.documentId,url:tab.url,pending:false});
  return "Registrada "+a;
}
async function send(a,text){
  if(!aliases.includes(a)||typeof text!=="string"||!text.trim()||text.length>200)return "Orden inválida.";
  const before=await current();
  if(before?.url!==BASE+"/C")return "Abrí C.";
  const row=await record(a);
  if(!row)return a+": NO REGISTRADA";
  if(row.pending)return a+": CONCILIACIÓN PENDIENTE";
  let tab;try{tab=await chrome.tabs.get(row.tabId)}catch{return a+": PESTAÑA CERRADA"};
  if(tab.url!==row.url||tab.active||tab.discarded||tab.frozen)return a+": DESTINO CAMBIÓ O NO DISPONIBLE";
  // Reservation saved before mutation; expiry never clears uncertainty.
  const deadline=Date.now()+5000;
  await save(a,{...row,pending:true});
  let output;
  try{
    const [res]=await chrome.scripting.executeScript({target:{tabId:row.tabId,documentIds:[row.documentId]},
      func:deliverFixture,args:[row.url,a,text,deadline]});
    const x=res?.result;
    if(res?.documentId!==row.documentId||!x)output="INCIERTO";
    else if(x.status==="REJECTED"){await save(a,{...row,pending:false});output="RECHAZADO: "+x.reason}
    else if(x.status==="LOCAL_RECEIPT")output="ACUSE LOCAL "+x.count+" / "+(x.visibility==="hidden"?"OCULTA":x.visibility.toUpperCase())+"; conciliá";
    else output="INCIERTO; conciliá";
  }catch{output="INCIERTO; conciliá"};
  const after=await current();
  return a+": "+output+" | Foco: "+(after?.id===before.id&&after?.url===before.url?"C CONSERVADO":"CAMBIÓ");
}
async function reconcile(a){
  if(!aliases.includes(a))return "Destino inválido.";
  const row=await record(a);
  if(!row?.pending)return "No hay orden pendiente.";
  // Explicit human reconciliation only, no automatic retries.
  await save(a,{...row,pending:false});
  return a+": conciliado. Una nueva orden requiere otra acción.";
}
async function dispatch(m){
  if(busy)return "OPERACIÓN EN CURSO";
  busy=true;
  try{
    if(m.type==="register")return await register();
    if(m.type==="send")return await send(m.alias,m.text);
    if(m.type==="reconcile"&&m.confirmed===true)return await reconcile(m.alias);
    return "Operación no admitida.";
  }catch{return "ERROR; no reintentar sin comprobar."}
  finally{busy=false}
}
chrome.runtime.onMessage.addListener((m,s,reply)=>{
  if(s.url!==chrome.runtime.getURL("popup.html")||!m)return false;
  dispatch(m).then(reply);return true;
});
