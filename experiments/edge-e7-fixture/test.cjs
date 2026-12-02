async function runTests(source){
  const BASE="http://127.0.0.1:18761";let active=1,calls=0,failAfter=false,checks=0;
  const saved={},tabs=new Map(),docs=new Map();
  function check(name,ok){if(!ok)throw Error(name);checks++}
  function make(id,alias){
    const url=BASE+"/"+alias,doc="doc"+id;
    const elements=new Map(),handlers={};let clicks=0;
    const body={dataset:{fixture:alias},append:el=>{elements.set(el.id,el);for(const ch of el.children)if(ch.id)elements.set(ch.id,ch)}};
    function create(tag){
      const el={tag,dataset:{},children:[],value:"",isConnected:true,disabled:false,readOnly:false,
        append(...ch){this.children.push(...ch);for(const c of ch)c.form=this},
        addEventListener(type,fn){this[type]=fn},
        querySelector(){return this.children.find(x=>x.tag==="button")},
        dispatchEvent(){if(handlers.input)handlers.input()},
        click(){clicks++;this.form.submit({preventDefault(){}})}
      };return el;
    }
    const document={body,visibilityState:"visible",createElement:create,getElementById:id=>elements.get(id)||null};
    const location={href:url};const window={addEventListener:(type,fn)=>handlers[type]=fn};
    tabs.set(id,{id,url,doc,grant:true});const d={document,location,window,handlers,clicks:()=>clicks};docs.set(id,d);return d;
  }
  const A=make(1,"A"),B=make(2,"B"),C=make(3,"C");
  const chrome={tabs:{query:async()=>[{...tabs.get(active),active:true}],get:async id=>{if(!tabs.has(id))throw Error("closed");return {...tabs.get(id),active:id===active}}},
    storage:{session:{get:async k=>({[k]:saved[k]}),set:async obj=>Object.assign(saved,obj)}},
    scripting:{executeScript:async ({target,func,args})=>{
      calls++;const t=tabs.get(target.tabId),d=docs.get(target.tabId);
      if(!t||!t.grant||target.documentIds&&!target.documentIds.includes(t.doc))throw Error("rejected");
      d.document.visibilityState=t.id===active?"visible":"hidden";
      const f=new Function("document","location","window","Event","return ("+func.toString()+")")(d.document,d.location,d.window,class {});
      const x=f(...args);
      if(failAfter){failAfter=false;throw Error("lost result")}
      return [{documentId:t.doc,result:x}];
    }},runtime:{onMessage:{addListener(){}}}};
  const createController=()=>new Function("chrome",source+"\nreturn {dispatch};")(chrome);
  let api=createController();
  const register=()=>api.dispatch({type:"register"});
  const send=(alias,text)=>api.dispatch({type:"send",alias,text});
  const reconcile=alias=>api.dispatch({type:"reconcile",alias,confirmed:true});
  const receipt=d=>d.document.getElementById("e7-receipt");
  const field=d=>d.document.getElementById("e7-text");
  check("register A",await register()==="Registrada A");
  active=2;check("register B",await register()==="Registrada B");
  active=3;check("reject register C",await register()==="Abrí A o B.");
  check("send A hidden", (await send("A","E7-A")).includes("ACUSE LOCAL 1 / OCULTA")&&A.clicks()===1&&B.clicks()===0&&active===3);
  check("send B independently",(await send("B","E7-B")).includes("ACUSE LOCAL 1 / OCULTA")&&B.clicks()===1&&active===3);
  check("exact text",receipt(A).textContent.endsWith("E7-A")&&receipt(B).textContent.endsWith("E7-B"));
  let n=calls;check("pending blocks A", (await send("A","again")).includes("CONCILIACIÓN PENDIENTE")&&calls===n&&A.clicks()===1);
  api=createController();check("worker restart preserves pending in session",(await send("B","again")).includes("CONCILIACIÓN PENDIENTE"));
  check("unconfirmed reconcile rejected",(await api.dispatch({type:"reconcile",alias:"A",confirmed:false}))==="Operación no admitida.");
  check("explicit reconcile", (await reconcile("A")).includes("conciliado"));
  check("reuse without reinstall",(await send("A","A2")).includes("ACUSE LOCAL 2 / OCULTA")&&A.clicks()===2);
  await reconcile("A");await reconcile("B");
  field(A).value="draft";check("draft protected",(await send("A","x")).includes("RECHAZADO")&&field(A).value==="draft"&&A.clicks()===2);
  field(A).value="";const button=A.document.getElementById("e7-form").querySelector();button.disabled=true;
  check("disabled blocked",(await send("A","x")).includes("RECHAZADO")&&A.clicks()===2);button.disabled=false;
  A.handlers.input=()=>{A.location.href=BASE+"/A2"};
  check("identity change during mutation stops click",(await send("A","x")).includes("INCIERTO")&&A.clicks()===2);
  delete A.handlers.input;A.location.href=BASE+"/A";field(A).value="";await reconcile("A");
  failAfter=true;check("lost result locks A after single click",(await send("A","lost")).includes("INCIERTO")&&A.clicks()===3);
  check("lost result no retry",(await send("A","lost")).includes("CONCILIACIÓN PENDIENTE")&&A.clicks()===3);
  check("B unaffected by A uncertainty",(await send("B","B2")).includes("ACUSE LOCAL 2")&&B.clicks()===2);
  await reconcile("B");await reconcile("A");
  tabs.get(1).url=BASE+"/A2";n=calls;check("URL change no injection",(await send("A","x")).includes("DESTINO CAMBIÓ")&&calls===n);
  tabs.get(1).url=BASE+"/A";tabs.get(1).doc="new-doc";
  check("document change no fallback",(await send("A","x")).includes("INCIERTO")&&A.clicks()===3);
  tabs.delete(2);check("closed tab",(await send("B","x")).includes("PESTAÑA CERRADA")&&B.clicks()===2);
  check("invalid alias",await send("C","x")==="Orden inválida.");
  check("focus C maintained",active===3);
  return checks;
}

const fs=require("node:fs"),path=require("node:path");
runTests(fs.readFileSync(path.join(__dirname,"extension/worker.js"),"utf8")).then(n=>console.log(n+" checks passed")).catch(e=>{console.error(e);process.exitCode=1});
