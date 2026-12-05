// DOM/storage/clipboard mocks only; run with Node.
async function testUI(modelSource,uiSource){
 let n=0;const check=(v,m)=>{if(!v)throw Error(m);n++;};
 class El{constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.textContent="";this.value="";}append(...xs){this.children.push(...xs)}replaceChildren(...xs){this.children=xs}focus(){}select(){this.selected=true;}}
 const ids=Object.fromEntries(["notice","count","cards","register","name","url","message","refresh"].map(k=>[k,new El(k)]));
 const document={getElementById:k=>ids[k],createElement:k=>new El(k)};
 const store={cm050Registry:[null]};let listener,clip="";
 const clone=v=>JSON.parse(JSON.stringify(v));
 const db={get:async keys=>Object.fromEntries((Array.isArray(keys)?keys:[keys]).filter(k=>Object.hasOwn(store,k)).map(k=>[k,clone(store[k])])),set:async patch=>{Object.assign(store,clone(patch));}};
 const chrome={storage:{local:db,onChanged:{addListener:f=>listener=f}}};
 const navigator={clipboard:{writeText:async v=>clip=v}};
 const model=new Function(modelSource+"\nreturn CMPanel;")();
 const {refresh}=new Function("chrome","document","navigator","confirm","CMPanel",uiSource+"\nreturn {refresh};")(chrome,document,navigator,()=>true,model);
 const descend=(el)=>[el,...el.children.flatMap(descend)];
 const allText=el=>descend(el).map(e=>e.textContent).join(" ");
 const buttons=(el,label)=>descend(el).find(e=>e.tagName==="BUTTON"&&e.textContent===label);
 const fields=el=>descend(el).filter(e=>e.tagName==="INPUT"||e.tagName==="TEXTAREA");
 const add=async(name,url,message)=>{ids.name.value=name;ids.url.value=url;ids.message.value=message;await ids.register.onsubmit({preventDefault(){}});};
 await refresh();check(ids.count.textContent.startsWith("0"),"invalid old record safe");
 await add("A","https://chatgpt.com/c/SYNTH-A","Continuá");await add("B","https://chatgpt.com/g/SYNTH-G/c/SYNTH-B","Otro");
 check(ids.cards.children.length===2&&store.cm050Registry.length===2,"register");
 check(descend(ids.cards.children[0]).find(e=>e.tagName==="A").href==="https://chatgpt.com/c/SYNTH-A","correct link");
 await add("duplicate","https://chatgpt.com/c/SYNTH-A","x");check(store.cm050Registry.length===2&&ids.notice.textContent.includes("registrado"),"duplicate");
 const r={active:false,status:"RESULTADO GUARDADO",match:true,state:"WAITING",ambiguous:false,interrupted:false,gaps:0,storageError:false,observedGeneration:true,observedStopDisappearance:true,receipt:"MARKER_RECEIVED",delivery:"MARKER_RECEIVED",captured:{state:"WAITING",match:true,ambiguous:false,scope:true,stop:0,busy:0,block:0,correlationCandidate:true,continuityUncertain:false}};
 store.cm046Index=[{id:"JOB-B"}];store["cm046-job-JOB-B"]={chat:"SYNTH-B",id:"JOB-B",date:"2026-12-05T00:00:00Z",mode:"send"};store["cm046-report-JOB-B"]=r;
 let [name,msg]=fields(ids.cards.children[0]);name.value="A editado";msg.value="Mensaje nuevo";msg.oninput();
 listener({"cm046-report-JOB-B":{newValue:r}},"local");for(let i=0;i<15;i++)await Promise.resolve();
 check(allText(ids.cards.children[1]).includes("WAITING")&&allText(ids.cards.children[1]).includes("intervención"),"auto refresh");
 check(!allText(ids.cards.children[0]).includes("WAITING"),"isolation");
 check(fields(ids.cards.children[0])[1].value==="Mensaje nuevo","unsaved edit preserved");
 await buttons(ids.cards.children[0],"Copiar mensaje").onclick();check(clip==="Mensaje nuevo"&&ids.notice.textContent.includes("no enviado"),"clipboard only");
 await buttons(ids.cards.children[0],"Guardar ajustes").onclick();check(store.cm050Registry[0].name==="A editado"&&store.cm050Registry[0].message==="Mensaje nuevo","save");
 check(allText(ids.cards.children[1]).includes("Estado actual: desconocido")&&allText(ids.cards.children[1]).includes("FIN_APARENTE"),"history not live");
 await buttons(ids.cards.children[0],"Quitar del panel").onclick();check(store.cm050Registry.length===1&&store.cm050Registry[0].chat==="SYNTH-B"&&!!store["cm046-report-JOB-B"],"remove access only");
 return n;
}
const fs=require('node:fs');const path=require('node:path');testUI(fs.readFileSync(path.join(__dirname,'panel-model.js'),'utf8'),fs.readFileSync(path.join(__dirname,'panel.js'),'utf8')).then(n=>console.log(n+' UI assertions passed')).catch(e=>{console.error(e);process.exitCode=1;});
