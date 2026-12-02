function runTests(source){
  let n=0,reads=0;const ok=(x,m)=>{if(!x)throw Error(m);n++};
  const url="https://chatgpt.com/c/synthetic-fixture",challenge="SYNTH00000003";
  const location={href:url,origin:"https://chatgpt.com",pathname:"/c/synthetic-fixture"};
  function list(arr){arr.item=i=>arr[i]??null;return arr;}
  const shown={isConnected:true,getClientRects:()=>[1]};
  let roles=list([]),blocks=[],p,role;
  const document={visibilityState:"visible",querySelectorAll:s=>{if(s!=="[data-message-author-role]")throw Error("scope");return roles;}};
  function setup(value,opts={}){
    const node={nodeType:opts.nodeType??3,length:value.length,get data(){reads++;return value;}};
    p={...shown,tagName:opts.tag??"P",childNodes:opts.multi?[node,node]:[node],firstChild:node,closest:()=>opts.quote?{}:null,hidden:opts.hidden};
    role={...shown,getAttribute:k=>k==="data-message-author-role"?(opts.role??"assistant"):null,closest:()=>null,querySelectorAll:s=>{if(s!==".markdown")throw Error("scope");return blocks;},get textContent(){throw Error("whole response");}};
    const block={...shown,closest:s=>s==="[data-message-author-role]"?role:null,lastElementChild:p,get textContent(){throw Error("whole block");}};
    blocks=opts.ambiguous?[block,block]:opts.absent?[]:[block];
    const old={get textContent(){throw Error("history");},querySelectorAll(){throw Error("history");}};
    roles=list([old,role]);
  }
  const run=new Function("location","document","getComputedStyle","expectedUrl","challenge",source+"\nreturn checkMarker(expectedUrl,challenge);");
  const q=(c=challenge)=>run(location,document,e=>({visibility:e.hidden?"hidden":"visible"}),url,c);
  const tag=(s,c=challenge)=>"[[CM:"+s+":"+c+"]]";
  for(const s of ["READY","WAITING","AUDIT_REQUIRED","BLOCKED","ERROR","COMPLETED"]){setup(tag(s));const a=q();ok(a.state===s&&a.match&&a.terminal==="UNKNOWN"&&!a.maySend,s);}
  setup(tag("READY","SYNTH00000004"));ok(q().state==="UNKNOWN"&&q("SYNTH00000004").state==="READY","challenge");
  setup(tag("READY").slice(0,-1));ok(q().state==="UNKNOWN","partial");
  setup(tag("READY")+tag("READY"));ok(q().state==="UNKNOWN","duplicate same node");
  setup(tag("READY")+tag("WAITING"));ok(q().state==="UNKNOWN","contradiction same node");
  setup("Some explanation "+tag("READY"));ok(q().state==="UNKNOWN","not standalone");
  setup(tag("READY"),{quote:true});let before=reads;ok(q().state==="UNKNOWN"&&reads===before,"quote");
  setup(tag("READY"),{tag:"PRE"});ok(q().state==="UNKNOWN","code");
  setup(tag("READY"),{role:"user"});before=reads;ok(q().state==="UNKNOWN"&&reads===before,"user text excluded");
  setup(tag("READY"),{multi:true});ok(q().state==="UNKNOWN","multiple nodes");
  setup(tag("READY"),{ambiguous:true});ok(q().state==="UNKNOWN","ambiguous block");
  setup(tag("READY"),{absent:true});ok(q().state==="UNKNOWN","absent block");
  setup(tag("READY"),{hidden:true});ok(q().state==="UNKNOWN","hidden");
  setup(tag("BOGUS"));ok(q().state==="UNKNOWN","unknown status");
  setup("ordinary private body, too long for the marker");before=reads;ok(q().state==="UNKNOWN"&&reads===before,"length gate");
  setup("private string".padEnd(tag("READY").length,"x"));const a=q();ok(a.state==="UNKNOWN"&&!JSON.stringify(a).includes("private"),"no export");
  document.visibilityState="hidden";ok(q().status==="PESTAÑA NO VISIBLE","hidden tab");document.visibilityState="visible";
  location.href="https://chatgpt.com/c/other";ok(q().status==="DESTINO NO ADMITIDO","changed url");location.href=url;
  ok(q("invalid").status==="PRUEBA NO ADMITIDA","only synthetic challenges");
  roles=list([]);ok(q().state==="UNKNOWN","no role");
  return n;
}

if(typeof module!=='undefined'&&require.main===module){const fs=require('node:fs'),path=require('node:path');const src=fs.readFileSync(path.join(__dirname,'../experiments/edge-e11-text/extension/popup.js'),'utf8').split('\nconst btn=')[0];console.log(runTests(src)+' assertions passed');}
