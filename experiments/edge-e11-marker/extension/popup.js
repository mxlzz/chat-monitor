// A one-shot exact attribute check for two deliberately emitted synthetic controls.
function checkMarkers(){
  if(!/^https:\/\/chatgpt\.com\/(?:g\/[^/?#]+\/)?c\/[A-Za-z0-9_-]+\/?$/.test(location.origin+location.pathname))return {status:"DESTINO NO ADMITIDO"};
  if(document.visibilityState!=="visible")return {status:"PESTAÑA NO VISIBLE"};
  const labels={READY:"CM-READY-SYNTH00000001",WAITING:"CM-WAITING-SYNTH00000002"};
  const result={status:"DIAGNÓSTICO",terminal:"UNKNOWN"};
  for(const [key,label] of Object.entries(labels)){
    const nodes=[...document.querySelectorAll('button[aria-label="'+label+'"],[role="button"][aria-label="'+label+'"]')];
    result[key]={exact:nodes.length,visible:nodes.filter(n=>n.isConnected&&n.getClientRects().length>0&&getComputedStyle(n).visibility==="visible"&&!n.closest('[hidden],[inert],[aria-hidden="true"]')).length};
  }
  return result;
}
const btn=document.getElementById("check"),out=document.getElementById("result");
btn.addEventListener("click",async()=>{
  btn.disabled=true;
  try{
    const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
    if(!Number.isInteger(tab?.id)){out.textContent="PESTAÑA NO DISPONIBLE";return;}
    const [x]=await chrome.scripting.executeScript({target:{tabId:tab.id},world:"ISOLATED",func:checkMarkers});
    out.textContent=JSON.stringify(x?.result??{status:"UNKNOWN"},null,2);
  }catch{out.textContent="NO DISPONIBLE";}finally{btn.disabled=false;}
});
