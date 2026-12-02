const $=id=>document.getElementById(id);
async function call(type){
  if(type==="reconcile"&&!confirm("¿Comprobaste manualmente el resultado anterior en este destino?"))return;
  const buttons=[...document.querySelectorAll("button")];buttons.forEach(b=>b.disabled=true);
  try{$("output").textContent=await chrome.runtime.sendMessage({type,alias:$("alias").value,text:$("text").value,confirmed:type==="reconcile"});}
  catch{$("output").textContent="ERROR; comprobar antes de repetir."}
  finally{buttons.forEach(b=>b.disabled=false)}
}
for(const type of ["register","send","reconcile"])$(type).addEventListener("click",()=>call(type));
