"use strict";
const {projectSnapshot,requestView}=require("./projection.cjs");
function tests(projectSnapshot,requestView) {
 let n=0;const a=(v,m)=>{if(!v)throw Error(m);n++};
 const b={card:"card-A",repo:"owner/synthetic",ref:"main",optIn:true};
 const o={repo:b.repo,ref:b.ref,path:"STATE.json",http:200,public:true,sha:"a".repeat(40),data:{task:"T1",status:"waiting",next_action:{description:"Review synthetic result"},last_change:"Synthetic completed"}};
 const r=projectSnapshot(b,o);a(r.status==="OBSERVED"&&r.snapshot.repositoryStatus==="waiting","observed");
 a(!Object.hasOwn(r.snapshot,"approval")&&!Object.hasOwn(r.snapshot,"reply"),"no inferred approval");
 a(projectSnapshot(b,o,r.snapshot).status==="UNCHANGED","dedupe");
 a(projectSnapshot(b,{...o,http:304},r.snapshot).status==="UNCHANGED","304");
 a(projectSnapshot(b,{...o,http:304}).status==="UNVERIFIED","no base");
 a(projectSnapshot({...b,card:"other"},{...o,http:304},r.snapshot).status==="UNVERIFIED","wrong card cache");
 for(const http of [403,429]){let q=projectSnapshot(b,{...o,http},r.snapshot);a(q.status==="SOURCE_UNAVAILABLE"&&q.snapshot===r.snapshot,"rate limit preserves old");}
 for(const patch of [{repo:"other/repo"},{ref:"other"},{path:"OTHER.json"}])a(projectSnapshot(b,{...o,...patch}).status==="SOURCE_MISMATCH","binding");
 for(const patch of [{public:false},{sha:"bad"},{http:404}])a(projectSnapshot(b,{...o,...patch}).status==="UNVERIFIED","source not verified");
 a(projectSnapshot(b,{...o,data:[]}).status==="UNSUPPORTED","schema");
 a(projectSnapshot({...b,optIn:false},o,r.snapshot).snapshot===null,"opt out clears cache");
 for(const patch of [{http:429},{http:403},{http:404},{repo:"other/repo"},{data:[]}])a(projectSnapshot({...b,card:"other"},{...o,...patch},r.snapshot).snapshot===null,"no cross-card cache");
 a(projectSnapshot(b,{...o,sha:"b".repeat(40),data:{...o.data,status:"ready"}}).snapshot.repositoryStatus==="ready","revision");
 const card={chat:"B",op:null,paused:false,requests:{old:{payload:{chat:"A",turn:"1"},status:"pending"},earlier:{payload:{chat:"B",turn:"1"},status:"pending"},current:{payload:{chat:"B",turn:"2"},status:"pending"},done:{payload:{chat:"A",turn:"1"},status:"delivered"}}};
 let v=requestView(card,"2");a(v[0].status==="historical-review"&&!v[0].actionable,"old chat");a(v[1].status==="historical-review"&&!v[1].actionable,"old turn");a(v[2].actionable,"current");a(v[3].status==="delivered"&&!v[3].actionable,"delivered preserved");a(!requestView({...card,paused:true},"2")[2].actionable,"pause");a(!requestView({...card,op:{} },"2")[2].actionable,"operation");return n;
}
console.log(tests(projectSnapshot,requestView)+" projection assertions passed");
