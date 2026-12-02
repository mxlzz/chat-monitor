// H0.12.E6: pure synthetic registry. No browser APIs, network or transport.
// A trusted future adapter must establish canonical identity and permission;
// the booleans below are simulated inputs, not real authorization.
function runFixture() {
  const registry = new Map();
  let serial = 0, session = 1, paused = false;
  const allowed = new Set(["CONFIRMED", "NOT_DELIVERED"]);
  const identity = x => x && typeof x.chatKey === "string" && x.chatKey.length > 0 &&
    Number.isInteger(x.tabId) && x.tabId >= 0 && typeof x.documentId === "string" &&
    x.documentId.length > 0 && typeof x.url === "string" && x.url.length > 0;
  const authorized = x => identity(x) && x.grant === true && x.session === session;
  const same = (a,b) => a.chatKey === b.chatKey && a.tabId === b.tabId &&
    a.documentId === b.documentId && a.url === b.url && a.session === b.session;
  const active = r => r.order && ["PENDING","UNCERTAIN"].includes(r.order.state);
  const cancel = (r,reason) => {
    if (r.order?.state === "PENDING") { r.order.state = "CANCELLED"; r.order.reason = reason; }
  };
  function register(alias,obs,explicit) {
    if (typeof alias !== "string" || !alias.trim() || explicit !== true ||
      !authorized(obs) || obs.active !== true || obs.existing !== true) return false;
    const old = registry.get(alias);
    if (old && (active(old) || old.chatKey !== obs.chatKey)) return false;
    for (const [name,other] of registry) {
      if (name !== alias && (other.chatKey === obs.chatKey || other.tabId === obs.tabId)) return false;
    }
    registry.set(alias,{chatKey:obs.chatKey,tabId:obs.tabId,documentId:obs.documentId,
      url:obs.url,session:obs.session,valid:true,order:null});
    return true;
  }
  function preflight(r,obs) {
    return r && r.valid && authorized(obs) && same(r,obs) &&
      obs.existing === true && obs.safe === true && obs.empty === true &&
      obs.online === true && obs.frozen === false && obs.discarded === false;
  }
  function issue(alias,obs,text,explicit,now) {
    const r=registry.get(alias);
    if (paused || explicit !== true || !Number.isFinite(now) ||
      typeof text !== "string" || !text.trim() || !preflight(r,obs) || active(r)) return null;
    const order = {id:++serial,state:"PENDING",deadline:now+5000,text};
    r.order=order;
    return order.id;
  }
  function claim(alias,id,obs,now) {
    const r=registry.get(alias),o=r?.order;
    if (!o || o.id !== id || o.state !== "PENDING") return false;
    if (paused || !Number.isFinite(now) || now > o.deadline || !preflight(r,obs)) {
      cancel(r,"preflight"); return false;
    }
    // Record uncertainty BEFORE a hypothetical transport attempt. No actual send.
    o.state="UNCERTAIN";
    return true;
  }
  function reconcile(alias,id,result,explicit) {
    const o=registry.get(alias)?.order;
    if (explicit !== true || !o || o.id !== id || o.state !== "UNCERTAIN" ||
      !allowed.has(result)) return false;
    o.state=result; return true;
  }
  function invalidate(alias,reason) {
    const r=registry.get(alias); if (!r) return;
    r.valid=false; cancel(r,reason);
  }
  function humanIntervention(alias) { const r=registry.get(alias); if(r)cancel(r,"human"); }
  function pause() {paused=true; for(const r of registry.values()) cancel(r,"pause");}
  function resume(explicit) { if(explicit===true)paused=false; }
  function restart() {
    session++; paused=true;
    for (const [alias] of registry) invalidate(alias,"restart");
  }
  function state(alias) {return registry.get(alias)?.order?.state ?? null;}
  const test = (chatKey,tabId,overrides={}) => ({
    chatKey,tabId,documentId:"doc-"+tabId,url:"https://fixture.invalid/chat/"+chatKey,
    session,grant:true,active:true,existing:true,safe:true,empty:true,online:true,
    frozen:false,discarded:false,...overrides
  });
  const checks=[];
  function check(name,condition) {if(!condition)throw Error(name);checks.push(name);}
  const a=test("A",11),b=test("B",12),c=test("C",13);
  check("registration requires explicit action", !register("a",a,false));
  check("registration requires active grant", !register("a",{...a,grant:false},true));
  check("registration requires visible selection", !register("a",{...a,active:false},true));
  check("registration requires existing conversation", !register("a",{...a,existing:false},true));
  check("three registrations", register("a",a,true)&&register("b",b,true)&&register("c",c,true));
  check("duplicate conversation across tabs", !register("a2",test("A",14),true));
  check("duplicate tab across chats", !register("d",test("D",11),true));
  check("alias cannot silently change conversation", !register("a",test("D",14),true));
  check("unknown alias blocked", issue("z",a,"x",true,0)===null);
  check("manual order required", issue("a",a,"x",false,0)===null);
  check("missing observation blocked", issue("a",null,"x",true,0)===null);
  const oa=issue("a",{...a,active:false},"A1",true,0);
  const ob=issue("b",{...b,active:false},"B1",true,0);
  const oc=issue("c",{...c,active:false},"C1",true,0);
  check("three independent pending orders", !!oa&&!!ob&&!!oc&&new Set([oa,ob,oc]).size===3);
  check("same conversation excluded", issue("a",a,"A2",true,0)===null);
  check("cross-target order id rejected", !claim("b",oa,b,1)&&state("b")==="PENDING");
  check("wrong observation cancels only target", !claim("a",oa,b,1)&&state("a")==="CANCELLED"&&state("b")==="PENDING");
  check("inactive registered target can claim in model", claim("b",ob,{...b,active:false},2)&&state("b")==="UNCERTAIN");
  check("duplicate dispatch rejected", !claim("b",ob,b,2));
  check("uncertainty blocks another order", issue("b",b,"B2",true,3)===null);
  check("uncertainty blocks re-registration", !register("b",b,true));
  check("no automatic reconciliation", !reconcile("b",ob,"CONFIRMED",false));
  check("wrong acknowledgment rejected", !reconcile("b",oa,"CONFIRMED",true));
  check("manual confirmation", reconcile("b",ob,"CONFIRMED",true));
  check("human intervention isolated", (humanIntervention("c"),state("c")==="CANCELLED"&&state("b")==="CONFIRMED"));
  const variants=[
    ["same-origin navigation",{url:a.url+"/other"}],
    ["same URL new document",{documentId:"new-doc"}],
    ["permission lost",{grant:false}],
    ["tab closed/missing",null],
    ["frozen",{frozen:true}],
    ["discarded",{discarded:true}],
    ["offline",{online:false}],
    ["occupied",{safe:false}],
    ["draft exists",{empty:false}],
  ];
  for (const [name,change] of variants) {
    const id=issue("a",a,"fresh",true,10);
    check(name, !!id&&!claim("a",id,change===null?null:{...a,...change},11)&&state("a")==="CANCELLED");
  }
  const expired=issue("a",a,"expired",true,20);
  check("deadline enforced", !claim("a",expired,a,5021)&&state("a")==="CANCELLED");
  const p=issue("a",a,"pending",true,30),q=issue("c",c,"attempt",true,30);
  check("uncertainty established before pause", claim("c",q,c,31));
  pause();
  check("global pause cancels pending not uncertainty", state("a")==="CANCELLED"&&state("c")==="UNCERTAIN"&& !claim("a",p,a,31));
  check("pause blocks new order", issue("b",b,"x",true,32)===null);
  resume(false);
  check("resume requires explicit action", issue("b",b,"x",true,32)===null);
  resume(true);
  const pending=issue("b",b,"x",true,33);
  check("new explicit order after confirmation", !!pending);
  restart();
  check("restart cancels pending and preserves uncertainty", state("b")==="CANCELLED"&&state("c")==="UNCERTAIN");
  resume(true);
  check("old session cannot register or issue", !register("b",b,true)&&issue("b",b,"x",true,34)===null);
  const bNew=test("B",22);
  check("new session requires explicit registration", register("b",bNew,true)&&!!issue("b",bNew,"fresh",true,35));
  check("uncertain chat not silently re-registered after restart", !register("c",test("C",23),true));
  check("manual non-delivery reconciliation", reconcile("c",q,"NOT_DELIVERED",true));
  check("re-register after reconciliation", register("c",test("C",23),true));
  return checks;
}

const passed = runFixture();
for (const name of passed) console.log("PASS", name);
console.log(passed.length + "/" + passed.length + " synthetic checks");
