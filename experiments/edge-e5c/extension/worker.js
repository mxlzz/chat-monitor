importScripts('probe.js');
let busy = false;
function destinationStatus(tab) {
  if (!Number.isInteger(tab?.id) || !tab.url) return 'NO ARMADO: no se pudo identificar la pestaña seleccionada';
  let url;
  try { url = new URL(tab.url); } catch { return 'NO ARMADO: dirección de pestaña inválida'; }
  if (url.origin !== 'https://chatgpt.com') return 'NO ARMADO: la pestaña seleccionada no pertenece a chatgpt.com';
  // The user explicitly selects the active tab. The DOM preflight and exact URL
  // check protect the destination; routing parameters are not a rejection criterion.
  return null;
}
async function armOnce(text) {
  if (typeof text !== 'string' || !text.trim()) return {status:'NO ARMADO: mensaje vacío'};
  if (busy) return {status:'ORDEN EN CURSO'};
  busy = true;
  try {
    const {leaseUntil = 0} = await chrome.storage.session.get('leaseUntil');
    if (Date.now() < leaseUntil) return {status:'NO ARMADO: orden anterior en curso; esperá unos segundos'};
    const [tab] = await chrome.tabs.query({active:true,currentWindow:true});
    const rejection = destinationStatus(tab);
    if (rejection) return {status:rejection};
    // Session lease prevents overlapping commands across worker restarts.
    // No conversation URL or text persisted. Each order needs a new explicit click.
    const deadline = Date.now() + 7500;
    await chrome.storage.session.set({leaseUntil:deadline + 2500});
    const [response] = await chrome.scripting.executeScript({target:{tabId:tab.id},world:'ISOLATED',func:armProbe,args:[tab.url,5000,text,deadline]});
    if (response?.result?.startsWith('NO ARMADO:')) await chrome.storage.session.remove('leaseUntil');
    return {status:response?.result || 'RESULTADO INCIERTO. NO REINTENTAR'};
  } catch { return {status:'ERROR O INCERTIDUMBRE. NO REINTENTAR'}; }
  finally { busy = false; }
}
chrome.runtime.onMessage.addListener((message,sender,reply) => {
  if (sender.url !== chrome.runtime.getURL('popup.html') || message?.type !== 'arm-once' || message.confirmed !== true) return false;
  armOnce(message.text).then(reply);
  return true;
});
