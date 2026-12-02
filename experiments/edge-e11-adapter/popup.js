const out=document.getElementById('out'),select=document.getElementById('challenge');
const buttons=['arm','check'].map(id=>document.getElementById(id));
for(const button of buttons)button.addEventListener('click',async()=>{
  const action=button.id;
  if(action==='arm'&&!confirm('Confirmá que esta es una conversación descartable de prueba.'))return;
  buttons.forEach(b=>b.disabled=true);select.disabled=true;
  try{
    const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
    if(!Number.isInteger(tab?.id)||!tab.url){out.textContent='PESTAÑA NO DISPONIBLE';return;}
    const [x]=await chrome.scripting.executeScript({target:{tabId:tab.id},world:'ISOLATED',func:probe,args:[action,tab.url,select.value]});
    if(x?.frameId!==0||!x.documentId){out.textContent='DOCUMENTO NO DISPONIBLE';return;}
    const current=await chrome.tabs.get(tab.id);
    if(current.url!==tab.url){out.textContent='DESTINO CAMBIÓ';return;}
    out.textContent=JSON.stringify(x.result??{status:'UNKNOWN'},null,2);
  }catch{out.textContent='NO DISPONIBLE';}finally{buttons.forEach(b=>b.disabled=false);select.disabled=false;}
});
