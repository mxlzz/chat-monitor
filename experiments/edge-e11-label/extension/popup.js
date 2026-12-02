// Only the visible labels of structurally matching interactive buttons.
// No conversation text, HTML, handlers, clicks, or network. Diagnostic only.
function checkLabels(expectedUrl){
  const empty=(status)=>({status,READY:{exact:0,visible:0},WAITING:{exact:0,visible:0},state:"UNKNOWN",terminal:"UNKNOWN",maySend:false});
  if(location.href!==expectedUrl||!/^https:\/\/chatgpt\.com\/(?:g\/[^/?#]+\/)?c\/[A-Za-z0-9_-]+\/?$/.test(location.origin+location.pathname))return empty("DESTINO NO ADMITIDO O CAMBIÓ");
  if(document.visibilityState!=="visible")return empty("PESTAÑA NO VISIBLE");
  const labels={"CM-READY-SYNTH00000001":"READY","CM-WAITING-SYNTH00000002":"WAITING"};
  const result=empty("DIAGNÓSTICO");
  const visible=e=>e.isConnected&&e.getClientRects().length>0&&getComputedStyle(e).visibility==="visible"&&!e.closest('[hidden],[inert],[aria-hidden="true"]');
  const candidates=[...document.querySelectorAll('button[type="button"][data-d-component="button"]')];
  if(candidates.length>200)return empty("EXCESO DE CONTROLES");
  for(const button of candidates){
    if(!visible(button)||button.disabled||button.getAttribute("aria-disabled")==="true")continue;
    // Accept only the observed simple button shape. Read just its single visible span label.
    if(button.children.length!==1||button.children[0].tagName!=="SPAN")continue;
    const span=button.children[0];
    if(span.children.length!==0||!visible(span))continue;
    const label=span.innerText;
    if(typeof label!=="string"||label.length>40||!Object.prototype.hasOwnProperty.call(labels,label))continue;
    const key=labels[label];result[key].exact++;result[key].visible++;
  }
  if(location.href!==expectedUrl)return empty("DESTINO CAMBIÓ");
  const total=result.READY.exact+result.WAITING.exact;
  result.state=total===1?(result.READY.exact===1?"READY":"WAITING"):"UNKNOWN";
  result.status=total>1?"MÚLTIPLES MARCADORES":total===0?"SIN MARCADORES":"DIAGNÓSTICO";
  return result;
}

const btn=document.getElementById("check"),out=document.getElementById("result");
btn.addEventListener("click",async()=>{
  if(!confirm("¿Confirmás que esta es una conversación de prueba y autorizás comprobar solamente las etiquetas visibles de sus controles interactivos?"))return;
  btn.disabled=true;
  try{
    const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
    if(!Number.isInteger(tab?.id)||!tab.url){out.textContent="PESTAÑA NO DISPONIBLE";return;}
    const [x]=await chrome.scripting.executeScript({target:{tabId:tab.id},world:"ISOLATED",func:checkLabels,args:[tab.url]});
    if(x?.frameId!==0||!x.documentId){out.textContent="DOCUMENTO NO DISPONIBLE";return;}
    const current=await chrome.tabs.get(tab.id);
    if(current.url!==tab.url){out.textContent="DESTINO CAMBIÓ";return;}
    out.textContent=JSON.stringify(x.result??{status:"UNKNOWN"},null,2);
  }catch{out.textContent="NO DISPONIBLE";}finally{btn.disabled=false;}
});
