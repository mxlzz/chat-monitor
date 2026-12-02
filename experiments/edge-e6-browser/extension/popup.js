const FIXTURE="http://127.0.0.1:18761";
const ALIASES=["A","B"];
function inspectFixture(){
  if(location.origin!=="http://127.0.0.1:18761" && location.origin!=="http://127.0.0.1:18762")return null;
  return {marker:document.body?.dataset.fixture||null,url:location.href,visibility:document.visibilityState};
}
async function activeTab(){
  return (await chrome.tabs.query({active:true,currentWindow:true}))[0];
}
async function register(){
  const tab=await activeTab();
  if(!Number.isInteger(tab?.id)||!ALIASES.some(a=>tab.url===FIXTURE+"/"+a))
    return "Abrí la página de prueba A o B.";
  const [r]=await chrome.scripting.executeScript({target:{tabId:tab.id},func:inspectFixture});
  const x=r?.result;
  if(!x||!ALIASES.includes(x.marker)||x.url!==FIXTURE+"/"+x.marker||x.url!==tab.url||
     x.visibility!=="visible"||!r.documentId)return "Registro rechazado: identidad o visibilidad no confirmada.";
  await chrome.storage.session.set({["fixture"+x.marker]:{tabId:tab.id,documentId:r.documentId,url:x.url}});
  return "Registrada "+x.marker+".";
}
async function probe(alias){
  const key="fixture"+alias;
  const row=(await chrome.storage.session.get(key))[key];
  if(!row)return {alias,exact:"NO REGISTRADA"};
  let exact;
  try{
    const [r]=await chrome.scripting.executeScript({target:{tabId:row.tabId,documentIds:[row.documentId]},func:inspectFixture});
    const x=r?.result;
    exact=x&&r.documentId===row.documentId&&x.url===row.url&&x.marker===alias
      ?(x.visibility==="hidden"?"OK OCULTA":"OK "+x.visibility.toUpperCase()):"IDENTIDAD CAMBIÓ";
  }catch{exact="ACCESO RECHAZADO O DOCUMENTO NO DISPONIBLE";}
  // A secondary, read-only diagnostic. The injected function does nothing outside the two loopback origins.
  // It never grants permissions or targets a newly discovered tab.
  let tabOnly;
  try{
    const [r]=await chrome.scripting.executeScript({target:{tabId:row.tabId},func:inspectFixture});
    tabOnly=r?.result?(r.documentId===row.documentId&&r.result.url===row.url?"MISMO DOCUMENTO":"DOCUMENTO/URL CAMBIÓ"):"FUERA DE FIXTURE";
  }catch{tabOnly="ACCESO RECHAZADO O PESTAÑA CERRADA";}
  return {alias,exact,tabOnly};
}
async function verify(){
  const before=await activeTab();
  if(before?.url!==FIXTURE+"/C")return "Abrí C para verificar A y B.";
  const rows=[];for(const alias of ALIASES)rows.push(await probe(alias));
  const after=await activeTab();
  return rows.map(r=>r.alias+": "+r.exact+(r.tabOnly?" | por pestaña: "+r.tabOnly:"")).join("\n")+
    "\nFoco: "+(after?.id===before.id&&after?.url===before.url?"C CONSERVADO":"CAMBIÓ");
}
async function reset(){await chrome.storage.session.remove(["fixtureA","fixtureB"]);return "Registros eliminados.";}
if(typeof document!=="undefined"){
  const out=document.getElementById("output");
  for(const [id,fn] of [["register",register],["verify",verify],["reset",reset]]){
    document.getElementById(id).addEventListener("click",async()=>{
      const buttons=[...document.querySelectorAll("button")];
      buttons.forEach(b=>b.disabled=true);out.textContent="Comprobando…";
      try{out.textContent=await fn();}catch(e){out.textContent="ERROR DE PRUEBA: "+String(e);}
      finally{buttons.forEach(b=>b.disabled=false);}
    });
  }
}
