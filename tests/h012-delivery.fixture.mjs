// Synthetic page/transport model. No browser APIs, network, or real chat integration.
async function runFixture(){
  const results=[];
  function check(x,msg="assertion failed"){if(!x)throw new Error(msg)}
  function make(){
    const ledger=new Map(), locks=new Set(), deliveries=[];
    const host={send(tab,order,mode){
      if(mode==="throw-before")throw new Error("synthetic transport failure");
      deliveries.push({chat:tab.chat,turn:tab.turn,text:order.text});
      if(mode==="lost-ack")throw new Error("synthetic missing acknowledgment");
      return "confirmed";
    }};
    const tab=(chat="A",turn=1)=>({chat,turn,phase:"idle",draft:"",revision:0,connected:true});
    const order=(chat="A",turn=1,text="Continúa")=>({chat,turn,text,revision:0});
    const eligible=(p,o)=>p.connected&&p.chat===o.chat&&p.turn===o.turn&&p.phase==="idle"&&p.draft===""&&p.revision===o.revision;
    async function dispatch(p,o,{beforeCommit=()=>{},mode="ok"}={}){
      if(!o.chat||!Number.isInteger(o.turn)||!o.text||!eligible(p,o))return "rejected";
      const key=JSON.stringify([o.chat,o.turn]);
      if(ledger.has(key)||locks.has(o.chat))return "blocked";
      locks.add(o.chat);
      ledger.set(key,"reserved");
      try{
        await beforeCommit();
        if(!eligible(p,o)){ledger.set(key,"cancelled");return "cancelled"}
        ledger.set(key,"attempted");
        try{
          if(host.send(p,o,mode)!=="confirmed")throw new Error("missing acknowledgment");
          ledger.set(key,"confirmed");
          return "confirmed";
        }catch{
          ledger.set(key,"uncertain");
          return "uncertain";
        }
      }catch{
        ledger.set(key,"cancelled");
        return "cancelled";
      }finally{locks.delete(o.chat)}
    }
    return {tab,order,dispatch,ledger,deliveries};
  }
  async function test(name,fn){
    try{await fn(make());results.push({name,pass:true})}
    catch(e){results.push({name,pass:false,error:String(e)})}
  }
  await test("single confirmed delivery",async m=>{
    check(await m.dispatch(m.tab(),m.order())==="confirmed");
    check(m.deliveries.length===1&&m.deliveries[0].chat==="A"&&m.deliveries[0].text==="Continúa");
  });
  await test("two tabs same conversation and turn",async m=>{
    const r=await Promise.all([m.dispatch(m.tab(),m.order()),m.dispatch(m.tab(),m.order())]);
    check(r.filter(x=>x==="confirmed").length===1&&r.includes("blocked")&&m.deliveries.length===1);
  });
  await test("two independent destinations",async m=>{
    const r=await Promise.all([m.dispatch(m.tab("A"),m.order("A")),m.dispatch(m.tab("B"),m.order("B"))]);
    check(r.every(x=>x==="confirmed")&&m.deliveries.length===2&&new Set(m.deliveries.map(x=>x.chat)).size===2);
  });
  await test("same turn different message cannot duplicate",async m=>{
    check(await m.dispatch(m.tab(),m.order())==="confirmed");
    check(await m.dispatch(m.tab(),m.order("A",1,"Otra orden"))==="blocked");
    check(m.deliveries.length===1);
  });
  await test("wrong chat or stale turn",async m=>{
    check(await m.dispatch(m.tab("B"),m.order())==="rejected");
    check(await m.dispatch(m.tab("A",2),m.order())==="rejected");
    check(!m.deliveries.length);
  });
  await test("existing draft preserved",async m=>{
    const p=m.tab();p.draft="Borrador ficticio";
    check(await m.dispatch(p,m.order())==="rejected"&&p.draft==="Borrador ficticio"&&!m.deliveries.length);
  });
  await test("busy, approval, quota, error, unknown",async m=>{
    for(const phase of ["generating","awaiting","quota","error","unknown"]){
      const p=m.tab();p.phase=phase;check(await m.dispatch(p,m.order())==="rejected");
    }check(!m.deliveries.length);
  });
  await test("human intervention between reserve and commit",async m=>{
    const p=m.tab();
    check(await m.dispatch(p,m.order(),{beforeCommit:()=>{p.revision++;p.draft="Intervencion ficticia"}})==="cancelled");
    check(p.draft==="Intervencion ficticia"&&!m.deliveries.length);
    check(await m.dispatch(m.tab(),m.order())==="blocked");
  });
  await test("navigation during reservation",async m=>{
    const p=m.tab();
    check(await m.dispatch(p,m.order(),{beforeCommit:()=>{p.chat="B"}})==="cancelled"&&!m.deliveries.length);
  });
  await test("disconnect during reservation",async m=>{
    const p=m.tab();
    check(await m.dispatch(p,m.order(),{beforeCommit:()=>{p.connected=false}})==="cancelled"&&!m.deliveries.length);
  });
  await test("lost acknowledgment after delivery",async m=>{
    check(await m.dispatch(m.tab(),m.order(),{mode:"lost-ack"})==="uncertain");
    check(await m.dispatch(m.tab(),m.order())==="blocked"&&m.deliveries.length===1);
  });
  await test("transport exception before known delivery",async m=>{
    check(await m.dispatch(m.tab(),m.order(),{mode:"throw-before"})==="uncertain");
    check(await m.dispatch(m.tab(),m.order())==="blocked"&&!m.deliveries.length);
  });
  await test("new turn is independent",async m=>{
    check(await m.dispatch(m.tab(),m.order())==="confirmed");
    check(await m.dispatch(m.tab("A",2),m.order("A",2))==="confirmed");
    check(m.deliveries.length===2&&m.deliveries[1].turn===2);
  });
  return results;
}
runFixture().then(results=>{for(const r of results)console.log((r.pass?"PASS ":"FAIL ")+r.name+(r.error?" "+r.error:""));if(results.some(r=>!r.pass))process.exitCode=1;});
