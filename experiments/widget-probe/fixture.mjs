// Isolated synthetic registry and receiver. Never sends chat messages; no network or ChatGPT access.
export function createProbeRegistry(now = Date.now) {
  const entries = new Map();
  const allowed = new Set(["A","B"]);
  const maxLifetime = 60000;
  const marker = "PRUEBA_RECIBIDA";
  const valid = id => typeof id === "string" && /^[a-zA-Z0-9_-]{16,64}$/.test(id);
  const live = alias => {
    const e = entries.get(alias);
    return e && now() < e.expiresAt ? e : null;
  };
  return {
    register(alias, instance) {
      if (!allowed.has(alias) || !valid(instance)) throw Error("invalid fixture registration");
      if (live(alias)) throw Error("alias already active");
      entries.set(alias,{instance,expiresAt:now()+maxLifetime,signal:null,seen:false});
      return {alias,expiresAt:entries.get(alias).expiresAt};
    },
    signal(alias) {
      const e=live(alias);
      if (!e || e.signal) throw Error("not active or already signaled");
      e.signal=marker;
      return {queued:true,alias};
    },
    check(alias,instance) {
      const e=live(alias);
      if (!e || e.instance!==instance) throw Error("expired or instance mismatch");
      if (!e.signal || e.seen) return {marker:null};
      e.seen=true;
      return {marker:e.signal};
    },
    stop(alias,instance) {
      const e=live(alias);
      if (!e || e.instance!==instance) return false;
      entries.delete(alias);
      return true;
    },
    status(alias) {
      const e=live(alias);
      return e?{active:true,queued:!!e.signal,observed:e.seen}:{active:false,queued:false,observed:false};
    }
  };
}

export function createReceiver({read,render,clock=Date.now,maxReads=10,maxMs=60000}) {
  let reads=0,active=false,deadline=0,busy=false;
  return {
    start(){if(active||reads>0)throw Error("single-run receiver");active=true;deadline=clock()+maxMs;},
    stop(){active=false;},
    async tick(){
      if(!active||busy)return false;
      if(clock()>=deadline||reads>=maxReads){active=false;return false;}
      busy=true;reads++;
      try {
        const r=await read();
        if(!active||clock()>=deadline){active=false;return false;}
        if(r?.marker==="PRUEBA_RECIBIDA"){active=false;render("PRUEBA_RECIBIDA");return true;}
        if(r?.marker!==null){active=false;render("ERROR");return false;}
        if(reads>=maxReads)active=false;
        return false;
      } catch {active=false;render("ERROR");return false;}
      finally {busy=false;}
    },
    get active(){return active;}
  };
}

async function runTests(){
  let t=0;const a="fixture_A_000001",b="fixture_B_000002";
  const make=()=>createProbeRegistry(()=>t);
  const eq=(x,y)=>{if(JSON.stringify(x)!==JSON.stringify(y))throw Error("assertion failed: "+JSON.stringify(x)+" != "+JSON.stringify(y));};
  const throws=fn=>{let yes=false;try{fn()}catch{yes=true}if(!yes)throw Error("expected rejection");};
  const results=[];const test=async(name,fn)=>{t=0;await fn();results.push(name);};
  await test("A and B are isolated",()=>{const r=make();r.register("A",a);r.register("B",b);r.signal("B");eq(r.check("A",a),{marker:null});eq(r.check("B",b),{marker:"PRUEBA_RECIBIDA"});eq(r.status("A").observed,false);eq(r.status("B").observed,true);});
  await test("wrong instance and duplicate registration rejected",()=>{const r=make();r.register("A",a);throws(()=>r.register("A",b));throws(()=>r.check("A",b));});
  await test("single delivery and single signal",()=>{const r=make();r.register("A",a);r.signal("A");throws(()=>r.signal("A"));eq(r.check("A",a).marker,"PRUEBA_RECIBIDA");eq(r.check("A",a).marker,null);});
  await test("expired or stopped instance cannot receive",()=>{const r=make();r.register("A",a);r.signal("A");t=60000;throws(()=>r.check("A",a));eq(r.status("A").active,false);r.register("A",a);eq(r.stop("A",a),true);throws(()=>r.signal("A"));});
  await test("only fixed aliases and fixture tokens",()=>{const r=make();throws(()=>r.register("C",a));throws(()=>r.register("A","bad"));});
  await test("receiver updates only targeted view",async()=>{const r=make(),outA=[],outB=[];r.register("A",a);r.register("B",b);const A=createReceiver({read:async()=>r.check("A",a),render:x=>outA.push(x),clock:()=>t});const B=createReceiver({read:async()=>r.check("B",b),render:x=>outB.push(x),clock:()=>t});A.start();B.start();r.signal("B");await A.tick();await B.tick();await B.tick();eq(outA,[]);eq(outB,["PRUEBA_RECIBIDA"]);eq(B.active,false);});
  await test("receiver stops on host rejection",async()=>{let reads=0;const out=[];const R=createReceiver({read:async()=>{reads++;throw Error("denied");},render:x=>out.push(x),clock:()=>t});R.start();await R.tick();await R.tick();eq(reads,1);eq(out,["ERROR"]);eq(R.active,false);});
  await test("receiver expires, caps calls, and does not start automatically",async()=>{let reads=0;const R=createReceiver({read:async()=>{reads++;return {marker:null}},render:()=>{},clock:()=>t,maxReads:2});await R.tick();eq(reads,0);R.start();await R.tick();await R.tick();await R.tick();eq(reads,2);eq(R.active,false);const S=createReceiver({read:async()=>{reads++;return {marker:null}},render:()=>{},clock:()=>t});S.start();t=60000;await S.tick();eq(reads,2);});
  await test("receiver stopped during pending read does not update",async()=>{let resolve;const out=[];const R=createReceiver({read:()=>new Promise(r=>{resolve=r}),render:x=>out.push(x),clock:()=>t});R.start();const pending=R.tick();R.stop();resolve({marker:"PRUEBA_RECIBIDA"});await pending;eq(out,[]);});
  return results;
}

console.log(await runTests());
