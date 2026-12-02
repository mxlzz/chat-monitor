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
