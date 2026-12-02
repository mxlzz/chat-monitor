// E11: a read-only, single-final-paragraph diagnostic. Not a sender.
function checkMarker(expectedUrl,challenge){
  const result=(status,state="UNKNOWN",match=false)=>({status,state,match,terminal:"UNKNOWN",maySend:false});
  if(!["SYNTH00000003","SYNTH00000004"].includes(challenge))return result("PRUEBA NO ADMITIDA");
  if(location.href!==expectedUrl||!/^https:\/\/chatgpt\.com\/(?:g\/[^/?#]+\/)?c\/[A-Za-z0-9_-]+\/?$/.test(location.origin+location.pathname))return result("DESTINO NO ADMITIDO");
  if(document.visibilityState!=="visible")return result("PESTAÑA NO VISIBLE");
  // Read only structural role attributes; no text of historical turns.
  const roles=document.querySelectorAll("[data-message-author-role]");
  const last=roles[roles.length-1];
  if(!last||last.getAttribute("data-message-author-role")!=="assistant")return result("ÚLTIMO TURNO NO ES DEL AGENTE");
  const visible=e=>e.isConnected&&e.getClientRects().length>0&&getComputedStyle(e).visibility==="visible"&&!e.closest('[hidden],[inert],[aria-hidden="true"]');
  if(!visible(last))return result("TURNO NO VISIBLE");
  const blocks=last.querySelectorAll(".markdown");
  if(blocks.length!==1)return result("BLOQUE DE RESPUESTA AUSENTE O AMBIGUO");
  const block=blocks[0];
  if(block.closest("[data-message-author-role]")!==last||!visible(block))return result("ÁMBITO NO VÁLIDO");
  const p=block.lastElementChild;
  if(!p||p.tagName!=="P"||!visible(p)||p.closest("blockquote,pre,code,li,table"))return result("PÁRRAFO FINAL NO ADMITIDO");
  // Match only a single plain text node with an allowed marker length.
  const n=p.firstChild;
  const states=["READY","WAITING","AUDIT_REQUIRED","BLOCKED","ERROR","COMPLETED"];
  const expected=states.map(s=>["[[CM:"+s+":"+challenge+"]]",s]);
  if(p.childNodes.length!==1||!n||n.nodeType!==3||!expected.some(([v])=>v.length===n.length))return result("FORMA FINAL NO COINCIDE");
  const hit=expected.find(([v])=>v===n.data);
  if(location.href!==expectedUrl||document.querySelectorAll("[data-message-author-role]").item(roles.length-1)!==last)return result("CONTEXTO CAMBIÓ");
  return hit?result("MARCADOR DETECTADO",hit[1],true):result("MARCADOR NO COINCIDE");
}

const btn=document.getElementById("check"),out=document.getElementById("result"),which=document.getElementById("challenge");
btn.addEventListener("click",async()=>{
  if(!confirm("Confirmá que es el chat descartable de prueba y que la respuesta terminó."))return;
  btn.disabled=true;
  try{
    const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
    if(!Number.isInteger(tab?.id)||!tab.url){out.textContent="PESTAÑA NO DISPONIBLE";return;}
    const [x]=await chrome.scripting.executeScript({target:{tabId:tab.id},world:"ISOLATED",func:checkMarker,args:[tab.url,which.value]});
    if(x?.frameId!==0||!x.documentId){out.textContent="DOCUMENTO NO DISPONIBLE";return;}
    const current=await chrome.tabs.get(tab.id);
    if(current.url!==tab.url){out.textContent="DESTINO CAMBIÓ";return;}
    out.textContent=JSON.stringify(x.result??{status:"UNKNOWN"},null,2);
  }catch{out.textContent="NO DISPONIBLE";}finally{btn.disabled=false;}
});
