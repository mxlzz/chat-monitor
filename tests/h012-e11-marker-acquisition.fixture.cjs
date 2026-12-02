// E11: synthetic acquisition only. No real ChatGPT adapter.
function createMarkerProbe(root,challenge,visible){
  if(!/^SYNTH[A-Z0-9]{8}$/.test(challenge))throw Error("synthetic challenge required");
  const states=["READY","WAITING","AUDIT_REQUIRED","BLOCKED","ERROR","COMPLETED"];
  const scan=()=>{
    const found=[];
    for(const state of states){
      const label="CM-"+state+"-"+challenge;
      for(const el of root.querySelectorAll('button[aria-label="'+label+'"],[role="button"][aria-label="'+label+'"]')){
        if(el.getAttribute("aria-label")===label)found.push({el,state,visible:visible(el)});
      }
    }
    return found;
  };
  let invalid=scan().length!==0,active=false,ended=false,chosen=null,chosenElement=null,notice=false;
  function sample(phase){
    if(ended)return result();
    if(["gap","cancel","identity-change","restart","fault","expiry"].includes(phase)){invalid=true;ended=true;return result();}
    if(phase==="generating"){if(!active)active=true;}
    else if(phase!=="idle"){invalid=true;ended=true;return result();}
    const found=scan();
    if(found.length>1||found.some(x=>!x.visible)){invalid=true;ended=true;return result();}
    if(found.length===1){
      const f=found[0];
      if(!active||(!chosen&&phase!=="generating")||(chosen&&(chosen!==f.state||chosenElement!==f.el))){
        invalid=true;ended=true;return result();
      }
      chosen=f.state;chosenElement=f.el;
    }else if(chosen){invalid=true;ended=true;}
    return result();
  }
  function result(){
    const state=invalid||!chosen?"UNKNOWN":chosen;
    const needsHuman=["WAITING","AUDIT_REQUIRED","BLOCKED","ERROR"].includes(state);
    return {state,invalid,noticePending:needsHuman&&!notice,terminal:"UNKNOWN",maySend:false};
  }
  function acknowledgeNotice(){const x=result();if(x.noticePending)notice=true;return x.noticePending;}
  return {sample,result,acknowledgeNotice};
}

function runTests(source){
  const make=new Function(source+"\nreturn createMarkerProbe;")();
  let assertions=0;const check=(x,m)=>{if(!x)throw Error(m);assertions++};
  const challenge="SYNTH00000001";
  function node(state,opts={}){
    const label=opts.label??("CM-"+state+"-"+challenge);
    return {hidden:!!opts.hidden,tag:opts.tag??"button",getAttribute:k=>k==="aria-label"?label:null,
      get textContent(){throw Error("forbidden response read")},
      get innerHTML(){throw Error("forbidden HTML read")},
      click(){throw Error("forbidden click")}};
  }
  function setup(initial=[]){
    let nodes=initial,queries=[];
    const root={querySelectorAll:s=>{
      queries.push(s);const match=s.match(/^button\[aria-label="([^"]+)"\],\[role="button"\]\[aria-label="\1"\]$/);
      if(!match)throw Error("unscoped selector");
      return nodes.filter(n=>["button","role-button"].includes(n.tag)&&n.getAttribute("aria-label")===match[1]);
    }};
    const p=make(root,challenge,n=>!n.hidden);
    return {p,set:v=>nodes=v,queries};
  }
  let x=setup();check(x.p.sample("idle").state==="UNKNOWN","absent");
  x.p.sample("generating");const ready=node("READY");x.set([ready]);check(x.p.sample("generating").state==="READY","ready");
  let a=x.p.sample("idle");check(a.state==="READY"&&!a.maySend&&a.terminal==="UNKNOWN"&&!a.noticePending,"no inferred terminal");
  check(!x.p.acknowledgeNotice(),"no ready alert");
  x=setup();x.p.sample("generating");x.set([node("WAITING")]);a=x.p.sample("generating");
  check(a.state==="WAITING"&&a.noticePending&&!a.maySend,"approval");
  check(x.p.acknowledgeNotice()&&!x.p.acknowledgeNotice(),"deduplicated acknowledgement");
  check(!x.p.sample("idle").noticePending,"no repeat alert");
  for(const state of ["AUDIT_REQUIRED","BLOCKED","ERROR","COMPLETED"]){
    x=setup();x.p.sample("generating");x.set([node(state)]);a=x.p.sample("generating");
    check(a.state===state&&!a.maySend&&a.noticePending===(state!=="COMPLETED"),state);
  }
  x=setup([node("READY")]);x.p.sample("generating");check(x.p.result().invalid,"baseline");
  x=setup();x.p.sample("generating");x.set([node("READY"),node("WAITING")]);check(x.p.sample("generating").invalid,"contradictory");
  x=setup();x.p.sample("generating");x.set([node("READY"),node("READY")]);check(x.p.sample("generating").invalid,"duplicate");
  x=setup();x.p.sample("generating");x.set([node("READY",{hidden:true})]);check(x.p.sample("generating").invalid,"hidden");
  x=setup();x.p.sample("generating");x.set([node("READY",{label:"CM-READY-SYNTH99999999"}),node("READY",{tag:"div"})]);check(x.p.sample("generating").state==="UNKNOWN","old or not button");
  x=setup();x.set([node("READY")]);check(x.p.sample("idle").invalid,"no generation");
  x=setup();x.p.sample("generating");x.set([node("READY")]);check(x.p.sample("idle").invalid,"late only");
  x=setup();x.p.sample("generating");x.set([node("READY")]);x.p.sample("generating");x.set([node("READY")]);check(x.p.sample("idle").invalid,"replacement");
  x=setup();x.p.sample("generating");x.set([node("READY")]);x.p.sample("generating");x.set([]);check(x.p.sample("idle").invalid,"disappearance");
  for(const phase of ["gap","cancel","identity-change","restart","fault","expiry"]){
    x=setup();x.p.sample("generating");x.set([node("READY")]);x.p.sample("generating");
    check(x.p.sample(phase).invalid&&x.p.result().state==="UNKNOWN"&&!x.p.result().maySend,phase);
  }
  check(x.queries.every(q=>q.includes("aria-label=")),"only exact attribute");
  let rejected=false;try{make({},'anything',()=>true)}catch{rejected=true}
  check(rejected,"synthetic only");
  return assertions;
}

if(typeof module!=='undefined'&&require.main===module)console.log(runTests("// E11: synthetic acquisition only. No real ChatGPT adapter.\nfunction createMarkerProbe(root,challenge,visible){\n  if(!/^SYNTH[A-Z0-9]{8}$/.test(challenge))throw Error(\"synthetic challenge required\");\n  const states=[\"READY\",\"WAITING\",\"AUDIT_REQUIRED\",\"BLOCKED\",\"ERROR\",\"COMPLETED\"];\n  const scan=()=>{\n    const found=[];\n    for(const state of states){\n      const label=\"CM-\"+state+\"-\"+challenge;\n      for(const el of root.querySelectorAll('button[aria-label=\"'+label+'\"],[role=\"button\"][aria-label=\"'+label+'\"]')){\n        if(el.getAttribute(\"aria-label\")===label)found.push({el,state,visible:visible(el)});\n      }\n    }\n    return found;\n  };\n  let invalid=scan().length!==0,active=false,ended=false,chosen=null,chosenElement=null,notice=false;\n  function sample(phase){\n    if(ended)return result();\n    if([\"gap\",\"cancel\",\"identity-change\",\"restart\",\"fault\",\"expiry\"].includes(phase)){invalid=true;ended=true;return result();}\n    if(phase===\"generating\"){if(!active)active=true;}\n    else if(phase!==\"idle\"){invalid=true;ended=true;return result();}\n    const found=scan();\n    if(found.length>1||found.some(x=>!x.visible)){invalid=true;ended=true;return result();}\n    if(found.length===1){\n      const f=found[0];\n      if(!active||(!chosen&&phase!==\"generating\")||(chosen&&(chosen!==f.state||chosenElement!==f.el))){\n        invalid=true;ended=true;return result();\n      }\n      chosen=f.state;chosenElement=f.el;\n    }else if(chosen){invalid=true;ended=true;}\n    return result();\n  }\n  function result(){\n    const state=invalid||!chosen?\"UNKNOWN\":chosen;\n    const needsHuman=[\"WAITING\",\"AUDIT_REQUIRED\",\"BLOCKED\",\"ERROR\"].includes(state);\n    return {state,invalid,noticePending:needsHuman&&!notice,terminal:\"UNKNOWN\",maySend:false};\n  }\n  function acknowledgeNotice(){const x=result();if(x.noticePending)notice=true;return x.noticePending;}\n  return {sample,result,acknowledgeNotice};\n}\n")+' assertions passed');
