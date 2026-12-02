const $=id=>document.getElementById(id);
async function call(type){
  const alias=$("alias").value,text=$("text").value;
  if(type==="register"&&!confirm("¿Este es el chat descartable que querés registrar como "+alias+"?"))return;
  if(type==="send"&&!confirm("¿Confirmás una única orden al chat "+alias+"? Verificá que terminó de responder, está vacío y sin bloqueos."))return;
  if(type==="reconcile"&&!confirm("¿Revisaste personalmente el resultado en "+alias+", comprobaste que no hay temporizador activo y sabés si se entregó? Si falló, detené el ensayo."))return;
  const buttons=[...document.querySelectorAll("button")];buttons.forEach(b=>b.disabled=true);
  try{$("output").textContent=await chrome.runtime.sendMessage({type,alias,text,confirmed:true});}
  catch{$("output").textContent="ERROR; comprobar antes de repetir."}
  finally{buttons.forEach(b=>b.disabled=false)}
}
for(const type of ["register","send","reconcile"])$(type).addEventListener("click",()=>call(type));
call("status");
