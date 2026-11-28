import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const code = readFileSync(new URL('./extension/popup.js', import.meta.url), 'utf8');
function mount({count=1, url='https://chatgpt.com/c/test', visible=true}={}) {
  let now=0, tick, clicks=0;
  const events = new Map(), windowEvents = new Map();
  const panel={style:{},textContent:'',setAttribute(){}};
  const make=()=>({textContent:'Continúa E1-7K4',isConnected:true,disabled:false,form:null,getAttribute:()=>null,closest:()=>null,getBoundingClientRect:()=>({left:10,top:10,width:30,height:30}),contains:v=>v===target,click(){clicks++;}});
  const target=make(), buttons=Array.from({length:count},(_,i)=>i?make():target);
  const loc=new URL(url);
  const document={visibilityState:visible?'visible':'hidden',hasFocus:()=>true,querySelectorAll:()=>buttons,elementFromPoint:()=>target,createElement:()=>panel,body:{append(){}},addEventListener:(e,f)=>events.set(e,f),removeEventListener:(e)=>events.delete(e)};
  const context=vm.createContext({location:loc,document,window:{addEventListener:(e,f)=>windowEvents.set(e,f),removeEventListener:e=>windowEvents.delete(e)},performance:{now:()=>now},Date:{now:()=>now},getComputedStyle:()=>({visibility:'visible',display:'block',pointerEvents:'auto'}),innerWidth:100,innerHeight:100,setInterval:f=>{tick=f;return 1;},clearInterval:()=>{tick=null;}});
  vm.runInContext(code,context);
  return {arm:()=>vm.runInContext('armProbe()',context),target,buttons,document,loc,panel,events,advance(ms,step=250){for(let i=0;i<ms;i+=step){now+=step;tick?.();}},clicks:()=>clicks};
}
const tests=[
 ['one click at deadline',()=>{const x=mount();assert.equal(x.arm(),'ARMADO');x.advance(29750);assert.equal(x.clicks(),0);x.advance(250);assert.equal(x.clicks(),1);x.advance(10000);assert.equal(x.clicks(),1);assert.match(x.panel.textContent,/CLIC INTENTADO/);assert.equal(x.arm(),'ESTA INSTANCIA YA FUE ARMADA');}],
 ['cancel on user input',()=>{const x=mount();x.arm();x.events.get('keydown')();x.advance(30000);assert.equal(x.clicks(),0);assert.match(x.panel.textContent,/CANCELADO/);}],
 ['wrong origin',()=>{const x=mount({url:'https://example.org/c/test'});assert.equal(x.arm(),'DESTINO NO ADMITIDO');}],
 ['missing/duplicate label',()=>{for(const count of [0,2])assert.equal(mount({count}).arm(),'BOTÓN AUSENTE O AMBIGUO');}],
 ['new duplicate before expiry',()=>{const x=mount();x.arm();x.buttons.push(x.target);x.advance(30000);assert.equal(x.clicks(),0);}],
 ['navigation',()=>{const x=mount();x.arm();x.loc.pathname='/c/other';x.advance(30000);assert.equal(x.clicks(),0);}],
 ['tab hidden',()=>{const x=mount();x.arm();x.document.visibilityState='hidden';x.events.get('visibilitychange')();x.advance(30000);assert.equal(x.clicks(),0);}],
 ['disabled/removed target',()=>{for(const p of ['disabled','isConnected']){const x=mount();x.arm();x.target[p]=p==='disabled';x.advance(30000);assert.equal(x.clicks(),0);}}],
 ['suspended timer',()=>{const x=mount();x.arm();x.advance(30000,30000);assert.equal(x.clicks(),0);}],
 ['no focus',()=>{const x=mount();x.arm();x.document.hasFocus=()=>false;x.advance(30000);assert.equal(x.clicks(),0);}]
];
for(const [name,fn] of tests){fn();console.log('PASS '+name);}
console.log(`${tests.length}/${tests.length} tests passed (synthetic DOM, controlled clock).`);
