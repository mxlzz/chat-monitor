function runTests(source){
  let n=0;const ok=(v,m)=>{if(!v)throw Error(m);n++};
  const url="https://chatgpt.com/c/synthetic-fixture";
  const location={href:url,origin:"https://chatgpt.com",pathname:"/c/synthetic-fixture"};
  let nodes=[],queries=[],reads=0;
  const document={visibilityState:"visible",querySelectorAll:s=>{queries.push(s);if(s!=='button[type="button"][data-d-component="button"]')throw Error("unexpected query");return nodes;}};
  const run=new Function("location","document","getComputedStyle","expectedUrl",source+"\nreturn checkLabels(expectedUrl);");
  const q=()=>run(location,document,e=>({visibility:e.hidden?"hidden":"visible"}),url);
  function make(label,opts={}){
    const span={tagName:"SPAN",children:opts.nested?[{}]:[],isConnected:true,hidden:!!opts.hiddenSpan,getClientRects:()=>[1],closest:()=>null,get innerText(){reads++;return label},get textContent(){throw Error("forbidden")}};
    return {children:opts.extra?[span,{}]:[span],isConnected:true,hidden:!!opts.hidden,disabled:!!opts.disabled,getAttribute:k=>k==="aria-disabled"&&opts.ariaDisabled?"true":null,getClientRects:()=>[1],closest:()=>opts.inert?{}:null,get innerText(){throw Error("whole button read")},get innerHTML(){throw Error("forbidden")},click(){throw Error("forbidden click")}};
  }
  const R="CM-READY-SYNTH00000001",W="CM-WAITING-SYNTH00000002";
  let a=q();ok(a.state==="UNKNOWN"&&!a.maySend,"absent");
  nodes=[make(R)];a=q();ok(a.state==="READY"&&a.READY.exact===1&&a.terminal==="UNKNOWN"&&!a.maySend,"ready");
  nodes=[make(W)];a=q();ok(a.state==="WAITING"&&a.WAITING.visible===1&&!a.maySend,"waiting");
  nodes=[make(R),make(W)];a=q();ok(a.state==="UNKNOWN"&&a.READY.exact===1&&a.WAITING.exact===1,"contradiction");
  nodes=[make(R),make(R)];ok(q().state==="UNKNOWN","duplicate");
  nodes=[make("CM-READY-SYNTH99999999"),make("prefix "+W),make(R.toLowerCase())];ok(q().state==="UNKNOWN","exact not substring/casefold");
  nodes=[make(R,{hidden:true}),make(W,{hiddenSpan:true}),make(R,{disabled:true}),make(W,{ariaDisabled:true}),make(R,{inert:true})];
  let before=reads;ok(q().state==="UNKNOWN"&&reads===before,"exclude inaccessible before label read");
  nodes=[make(R,{nested:true}),make(W,{extra:true})];before=reads;ok(q().state==="UNKNOWN"&&reads===before,"shape");
  nodes=Array(201).fill(make(R));before=reads;ok(q().status==="EXCESO DE CONTROLES"&&reads===before,"bound");
  document.visibilityState="hidden";ok(q().status==="PESTAÑA NO VISIBLE","hidden tab");document.visibilityState="visible";
  location.href="https://chatgpt.com/c/other";ok(q().status==="DESTINO NO ADMITIDO O CAMBIÓ","changed identity");location.href=url;
  nodes=[make("a private label")];a=q();ok(!JSON.stringify(a).includes("private"),"no raw label export");
  ok(queries.every(s=>s==='button[type="button"][data-d-component="button"]'),"no body lookup");
  return n;
}

if(typeof module!=='undefined'&&require.main===module){const fs=require('node:fs'),path=require('node:path');const src=fs.readFileSync(path.join(__dirname,'../experiments/edge-e11-label/extension/popup.js'),'utf8').split('\nconst btn=')[0];console.log(runTests(src)+' assertions passed');}
