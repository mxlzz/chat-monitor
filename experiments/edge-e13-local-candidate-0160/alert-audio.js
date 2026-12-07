'use strict';
globalThis.CMAlertAudio=(()=>{
 const settingsKey='cmF10Audio',playedKey='cmF10AudioPlayed';
 function create({chrome,get,set,alerts,clients}){
  let queue=Promise.resolve(),lastError='';
  const serial=fn=>{const p=queue.catch(()=>{}).then(fn);queue=p;return p;};
  const available=()=>!!(chrome.permissions?.contains&&chrome.runtime?.sendMessage&&(chrome.offscreen?.createDocument||chrome.runtime.getManifest?.().optional_permissions?.includes('offscreen')));
  const permitted=async()=>available()&&await chrome.permissions.contains({permissions:['offscreen']})&&!!chrome.offscreen?.createDocument;
  async function status(){return {available:available(),enabled:(await get(settingsKey))?.enabled===true&&await permitted(),lastError};}
  async function exists(){if(chrome.runtime.getContexts){return (await chrome.runtime.getContexts({contextTypes:['OFFSCREEN_DOCUMENT'],documentUrls:[chrome.runtime.getURL('alert-tone.html')]})).length>0;}if(clients?.matchAll)return (await clients.matchAll({includeUncontrolled:true})).some(c=>c.url===chrome.runtime.getURL('alert-tone.html'));return false;}
  async function play(){if(!await permitted())throw Error('Permiso de audio no disponible');if(!await exists())await chrome.offscreen.createDocument({url:'alert-tone.html',reasons:['AUDIO_PLAYBACK'],justification:'Reproducir un aviso acústico local solicitado por el usuario'});if((await get(settingsKey))?.enabled!==true||!await permitted())return false;const result=await chrome.runtime.sendMessage({target:'cm-alert-tone',type:'play'});if(result?.played!==true)throw Error(typeof result?.error==='string'?result.error:'El documento de audio no confirmó reproducción');return true;}
  async function enable(enabled){return serial(async()=>{if(enabled&&!await permitted())return {status:'PERMISO DE AUDIO NO CONFIRMADO',...await status()};if(enabled){const current=await alerts(),seen={};for(const a of current.entries||[])Object.defineProperty(seen,a.chat,{value:a.signature,writable:true,enumerable:true,configurable:true});await set({[settingsKey]:{enabled:true},[playedKey]:seen});}else{await set({[settingsKey]:{enabled:false}});try{if(await exists())await chrome.offscreen.closeDocument();}catch{}}lastError='';return {status:enabled?'AVISOS SONOROS ACTIVADOS':'AVISOS SONOROS DESACTIVADOS',...await status()};});}
  async function test(){return serial(async()=>{if(!(await status()).enabled)return {status:'ACTIVÁ LOS AVISOS SONOROS PRIMERO'};try{const played=await play();lastError=played?'':'Audio desactivado';return {played:played===true,status:played?'REPRODUCCIÓN INICIADA':'AUDIO DESACTIVADO'};}catch(e){lastError=e.message;return {played:false,status:'NO SE PUDO REPRODUCIR EL AVISO'};}});}
  async function notify(entries){return serial(async()=>{if(!(await status()).enabled)return;const seen={...await get(playedKey)||{}},fresh=entries.filter(a=>!a.read&&(!Object.hasOwn(seen,a.chat)||seen[a.chat]!==a.signature));if(!fresh.length)return;for(const a of fresh)Object.defineProperty(seen,a.chat,{value:a.signature,writable:true,enumerable:true,configurable:true});await set({[playedKey]:seen});try{await play();lastError='';}catch(e){lastError=e.message;}});}
  return {status,enable,test,notify};
 }
 return {create};
})();