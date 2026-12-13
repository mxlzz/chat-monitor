// Static regression guard; run from repository root or any directory: node audits/fixtures/check-e13-100-action-catalog.cjs
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..'),catalog=JSON.parse(fs.readFileSync(path.join(__dirname,'e13-100-action-catalog.json'),'utf8'));
const read=n=>fs.readFileSync(path.join(root,catalog.source,n),'utf8');
function inventory(h,j,m,w){
 const clean=s=>s.replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim();
 const attr=(s,n)=>s.match(new RegExp("\\b"+n+'="([^"]*)"'))?.[1]||null;
 const section=i=>i<h.indexOf('<div id="layout">')?"header":i<h.indexOf('<main>')?"navigation":i<h.indexOf('<section id="activity"')?"conversations":i<h.indexOf('<section id="settings"')?"activity":i<h.indexOf('<aside id="detail"')?"settings":i<h.indexOf('<dialog id="confirmDialog"')?"detail":"confirmation";
 const controls=[];
 for(const x of h.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/gi)){
 const id=attr(x[1],"id"),page=attr(x[1],"data-page"),value=attr(x[1],"value"),quick=attr(x[1],"data-quick");
 controls.push({key:id||(page?"page:"+page:quick?"quick:"+quick:"dialog:"+value),kind:"button",label:clean(x[2]),section:section(x.index),id,page,value,handler:id?j.includes("$('"+id+"').onclick="):page?j.includes("querySelectorAll('[data-page]')"):quick?j.includes("querySelectorAll('.metric'))b.onclick=")&&/\bclass="[^"]*\bmetric\b[^"]*"/.test(x[1]):x[1].includes("value=")&&h.includes('method="dialog"')});
 }
 for(const x of h.matchAll(/<(input|select|textarea)\b([^>]*)>/gi)){
 const id=attr(x[2],"id");controls.push({key:id,kind:x[1],section:section(x.index),readonly:/\breadonly\b/.test(x[2]),type:attr(x[2],"type"),label:attr(x[2],"aria-label")||attr(x[2],"placeholder")||id});
 }
 for(const x of h.matchAll(/<details\b([^>]*)>\s*<summary>([\s\S]*?)<\/summary>/gi))controls.push({key:"details:"+attr(x[1],"id"),kind:"details",section:section(x.index),label:clean(x[2])});
 const calls=[...j.matchAll(/(?:\b(?:el|make)|\bv\.make)\('(button|input|select)'/g)].reduce((o,x)=>(o[x[1]]=(o[x[1]]||0)+1,o),{});
 return {controls,calls,commands:Object.keys(m.commands||{}).sort(),notification:{click:w.includes("chrome.notifications.onClicked.addListener"),buttons:w.includes("chrome.notifications.onButtonClicked?.addListener")},popup:m.action.default_popup,side:m.side_panel.default_path};
}
function verify(expected,actual,groups){
 const errors=[],keys=actual.controls.map(x=>x.key);
 if(new Set(keys).size!==keys.length||keys.some(k=>!k||k.includes("null")))errors.push("invalid or duplicate static key");
 if(JSON.stringify(expected)!==JSON.stringify(actual))errors.push("inventory changed");
 if(actual.controls.some(x=>x.kind==="button"&&!x.handler))errors.push("unbound static button");
 const classified=Object.values(groups).join(" ").split(" ");
 const ids=actual.controls.filter(x=>x.kind==="button"&&x.id).map(x=>x.id);
 if(classified.length!==new Set(classified).size||ids.some(k=>!classified.includes(k))||classified.some(k=>!ids.includes(k)))errors.push("static button classification incomplete");
 return errors;
}
const h=read('monitor.html'),j=read('monitor.js'),m=JSON.parse(read('manifest.json')),w=read('worker.js');
const actual=inventory(h,j,m,w);assert.deepEqual(verify(catalog.inventory,actual,catalog.groups),[]);
const mutations=[inventory(h.replace('</body>','<button id="newAction">New</button></body>'),j,m,w),inventory(h,j.replace("$('start').onclick=","$('start').onmousedown="),m,w),inventory(h,j+"\n el('button','new action');",m,w),inventory(h,j,{...m,commands:{...m.commands,extra:{}}},w),inventory(h.replace('id="start"','id="pause"'),j,m,w)];
for(const changed of mutations)assert.ok(verify(catalog.inventory,changed,catalog.groups).length,'mutation must fail');
console.log('PASS static catalog and 5 mutation checks; NOT behavioral coverage');
