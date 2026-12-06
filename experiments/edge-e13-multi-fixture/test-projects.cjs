'use strict';
function verifyProjects(M){
 let n=0;const ok=(v,m)=>{if(!v)throw Error(m);n++};const rejects=(f,m)=>{let threw=false;try{f();}catch{threw=true;}ok(threw,m);};
 const ids=['A','B','C','D'],rows=ids.map(chat=>({chat,alias:'Chat '+chat}));
 const base=M.empty(),p=M.addProject(base,'P','Proyecto de prueba');ok(base.projects.length===0,'immutable migration');
 ok(M.groups(p,rows).ungrouped.length===4,'existing registry not inferred or changed');
 rejects(()=>M.addProject(p,'P','Duplicate'),'duplicate project');
 rejects(()=>M.addProject(p,'Q',' '),'invalid project name');
 let q=M.attach(p,'P','A',ids);q=M.attach(q,'P','B',ids);
 ok(M.groups(q,rows).projects[0].active.length===2,'multiple lines same project');
 rejects(()=>M.attach(q,'P','A',ids),'one project link per chat');
 rejects(()=>M.attach(q,'P','X',ids),'explicit registered target');
 rejects(()=>M.attach(q,'Z','C',ids),'unknown project');
 const renamed=M.renameProject(q,'P','Nombre nuevo');ok(renamed.projects[0].id==='P'&&renamed.links[0].projectId==='P','name independent of identity');
 rejects(()=>M.replace(q,'A','C',ids,false,true),'explicit replacement');
 rejects(()=>M.replace(q,'A','C',ids,true,false),'old active cannot replace');
 rejects(()=>M.replace(q,'A','A',ids,true,true),'no self successor');
 rejects(()=>M.replace(q,'A','B',ids,true,true),'no overwrite other line');
 rejects(()=>M.replace(q,'A','X',ids,true,true),'successor registered');
 const r=M.replace(q,'A','C',ids,true,true);
 ok(!q.links[0].archived&&r.links[0].archived&&r.links[2].previous==='A','non-destructive succession');
 const g=M.groups(r,rows).projects[0];ok(g.active.map(x=>x.chat).join(',')==='B,C'&&g.historical[0].chat==='A','parallel line preserved');
 rejects(()=>M.replace(r,'A','D',ids,true,true),'archived predecessor cannot replace again');
 const t=M.replace(r,'C','D',ids,true,true);ok(t.links.at(-1).previous==='C'&&M.groups(t,rows).projects[0].historical.length===2,'successor chain preserved');
 ok(M.groups(t,rows.filter(x=>x.chat!=='D')).projects[0].historical.some(x=>x.chat==='D'&&!x.registered),'removed target retained historically');
 const settings=M.inheritedSettings({message:'Continuá',auto:{delayMs:3000,limit:7},token:'private',job:'old',chat:'A',active:true,cfg:{base:'legacy'}});
 ok(JSON.stringify(settings)===JSON.stringify({message:'Continuá',auto:{delayMs:3000,limit:7}}),'only allowed user settings inherited, no transport state');
 rejects(()=>M.inheritedSettings({message:'x',auto:{delayMs:0,limit:0}}),'positive finite limit');
 return n;
}
if(typeof require==='function'){console.log(verifyProjects(require('./project-model.cjs'))+' project contract assertions passed');}
