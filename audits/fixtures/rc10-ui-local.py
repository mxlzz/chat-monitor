from playwright.sync_api import sync_playwright
from pathlib import Path
import json,re
root=Path(__file__).resolve().parents[2]/'experiments/edge-e13-consolidation-100'
base=dict(message='Continuá',expected='READY',cfg={},auto=dict(delayMs=1000,limit=10,waitDelays=[60000,300000,600000]),registered=True,projectName='Proyecto A',projectId='p1',pending=0,revision='test')
rows=[]
for i,(a,s,r) in enumerate([('Activo',{'active':True,'status':'ESPERA DE 10 S','estimatedDueAt':9999999999999,'attempt':1,'limit':10},None),('Pausado',{'active':False,'reason':'PAUSED'},None),('Waiting',{'active':False,'reason':'WAITING_ESCALATED','waitTotal':4},None),('Nuevo',{},None),('Final',{},dict(match=True,correlated=True,delivery='MARKER_RECEIVED',state='COMPLETED')),('Desconectado',{},None)]):
 rows.append(dict(base,alias=a,chat='synthetic'+str(i),url='https://chatgpt.com/c/synthetic'+str(i),session=s,report=r,registered=a!='Desconectado',projectId='p1' if i<3 else 'p2',projectName='Proyecto A' if i<3 else 'Proyecto B'))
mock='''const rowsFixture=ROWS; const projectsFixture=[{id:'p1',name:'Proyecto A'},{id:'p2',name:'Proyecto B'}]; window.calls=[]; const ev={addListener(){},removeListener(){}}; Object.assign(window.chrome||={}, {runtime:{sendMessage:async m=>{calls.push(m);switch(m.type){case 'monitorSnapshot':return {rows:rowsFixture,projects:projectsFixture,checkedAt:new Date().toISOString()};case 'getDefaults':return {message:'Continuá',auto:{delayMs:1000,limit:10}};case 'listProjects':return {projects:{links:[],projects:[]}};case 'historyPreview':case 'activityFeed':return {entries:[]};case 'listAlerts':return {entries:[{chat:'synthetic2',alias:'Waiting',reason:'WAITING_ESCALATED',kind:'INTERVENCION',read:false}]};case 'listInbox':return {entries:[],candidates:[]};default:return {status:'MOCK',ok:true};}},getManifest:()=>({version:'1.0.0.10'})},storage:{onChanged:ev,local:{getBytesInUse:async()=>0}},tabs:{query:async()=>[],onActivated:ev,onUpdated:ev},permissions:{contains:async()=>false},windows:{getCurrent:async()=>({id:1})}});'''.replace('ROWS',json.dumps(rows))
html=(root/'monitor.html').read_text();html=re.sub(r'<script src="[^"]+"></script>','',html);html=re.sub(r'<link rel="stylesheet"[^>]+>','',html);html=re.sub(r' src="icons/[^"]+"','',html)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'],headless=True,timeout=5000)
 for path,width,height in [('?panel=1',1100,800),('?side=1',320,750),('',440,600)]:
  print('START',path,flush=True);page=b.new_page(viewport={'width':width,'height':height});page.set_default_timeout(2500);errs=[];page.on('pageerror',lambda e:errs.append(str(e)))
  page.set_content(html,wait_until='domcontentloaded',timeout=3000);page.add_style_tag(content=(root/'monitor.css').read_text());page.add_script_tag(content=mock);page.add_script_tag(content=(root/'profiles.js').read_text());page.add_script_tag(content=(root/'monitor.js').read_text().replace('new URLSearchParams(location.search)','new URLSearchParams('+repr(path)+')'));page.wait_for_timeout(250)
  print('VIEW',path,'summary',page.locator('#summaryLine').inner_text(),'rows',page.locator('.chat-row').count(),'errors',errs,'overflow',page.evaluate('({sw:document.documentElement.scrollWidth,w:innerWidth})'),flush=True)
  assert page.locator('.chat-row').count()==6, page.locator('#stamp').inner_text();assert not errs,errs
  print('actions',page.locator('.chat-row').evaluate_all('(els)=>els.map(e=>[e.querySelector(".chat-name").textContent,e.querySelector(".state").textContent,e.querySelector("[data-action]").textContent])'),flush=True)
  assert page.locator('#metricAttention').inner_text()=='2'
  # Directly activate the real DOM handlers even when project navigation is hidden in popup.
  page.locator('#projectsNav [data-project="p1"]').evaluate('(e)=>e.click()');assert page.locator('.chat-row').count()==3;assert page.locator('#metricAttention').inner_text()=='1';assert page.locator('#metricFinished').inner_text()=='0'
  page.locator('[data-quick="attention"]').click();assert page.locator('#filter').input_value()=='attention';assert page.locator('.chat-row').count()==1;assert 'WAITING 4/4' in page.locator('.chat-row').inner_text()
  page.locator('[data-quick="attention"]').click();assert page.locator('.chat-row').count()==3
  page.locator('#search').fill('Pausado');assert page.locator('.chat-row').count()==1;assert page.locator('#metricRunning').inner_text()=='0';assert page.locator('#metricAttention').inner_text()=='0'
  page.locator('#search').fill('');page.locator('.chat-row').filter(has_text='Pausado').locator('.chat-info').click();assert page.locator('#detail').is_visible();print('DETAIL',page.locator('#detailName').inner_text(),errs,flush=True)
  page.locator('button[data-page="activity"]').first.evaluate('(e)=>e.click()');page.wait_for_timeout(200);assert 'Secuencia de esperas WAITING agotada' in page.locator('#activityAlerts').inner_text();assert not errs,errs
  print('PASS',path,flush=True);page.close()
 b.close()
