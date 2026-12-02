const $=id=>document.getElementById(id);
function format(x){
  if(x?.error)return x.error;
  if(!x?.trace)return "RESULTADO NO DISPONIBLE";
  const rows=x.trace.map(e=>e.kind==="CONTROLES"?
    [e.ms+"ms",e.observation,e.visibility,"stop="+e.stop+"/"+e.stopEnabled,"send="+e.send+"/"+e.sendEnabled,"editor="+e.editor,"pause="+e.pause,"approval="+e.approval,"error="+e.error,"followup="+e.followup,"busy="+e.busy,"logout="+e.loggedout,"resume="+e.resume].join(" | ")+" | scope="+e.scope+"\n"+e.buttons.map(b=>JSON.stringify(b)).join("\n"):
    e.ms+"ms | "+e.kind+(e.kind==="GAP"?" "+e.msGap+"ms":"")+(e.control?" "+JSON.stringify(e.control):""));
  return [x.reason,"Gaps: "+x.gaps,x.conclusion,"Turno invalidado: "+(x.invalidated?"SÍ":"NO"),"Transición observada: "+(x.transitionObserved?"SÍ":"NO"),...rows].join("\n");
}
async function call(action){
  if(action==="start"&&!confirm("¿Autorizás observar únicamente controles en esta pestaña de prueba durante hasta tres minutos?"))return;
  const buttons=[...document.querySelectorAll("button")];buttons.forEach(b=>b.disabled=true);
  try{
    const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
    if(!Number.isInteger(tab?.id)||!tab.url){$("output").textContent="PESTAÑA NO DISPONIBLE";return;}
    const key="e10-diag-"+tab.id;
    const saved=(await chrome.storage.session.get(key))[key];
    if(action!=="start"&&(!saved||saved.url!==tab.url)){
      $("output").textContent="REGISTRO AUSENTE O IDENTIDAD CAMBIÓ";return;
    }
    const target=action==="start"?{tabId:tab.id}:{tabId:tab.id,documentIds:[saved.documentId]};
    const [res]=await chrome.scripting.executeScript({target,world:"ISOLATED",func:observe,args:[action,tab.url]});
    if(!res?.documentId||res.frameId!==0||(action!=="start"&&res.documentId!==saved.documentId)){
      $("output").textContent="DOCUMENTO CAMBIÓ; UNKNOWN";return;
    }
    if(action==="start"&&!res.result?.error)await chrome.storage.session.set({[key]:{url:tab.url,documentId:res.documentId}});
    $("output").textContent=format(res.result);
  }catch{$("output").textContent="ACCESO O RESULTADO NO DISPONIBLE; UNKNOWN";}
  finally{buttons.forEach(b=>b.disabled=false);}
}
for(const a of ["start","read","stop"])$(a).addEventListener("click",()=>call(a));
