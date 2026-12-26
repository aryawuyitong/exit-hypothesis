const assert=require('node:assert/strict');
const vm=require('node:vm'), fs=require('node:fs');
const read=f=>fs.readFileSync(__dirname+'/../src/'+f,'utf8');
const html=read('game.html');
function element(id) {
  const children=new Map(), listeners={};
  return {id, classList:{toggle(){}}, style:{}, dataset:{}, children:[], disabled:false, hidden:false,
    addEventListener(event,fn){listeners[event]=fn},
    append(el){this.children.push(el)},replaceChildren(){this.children=[]},
    setAttribute(k,v){this[k]=String(v)},querySelector(q){if(!children.has(q))children.set(q,element(q));return children.get(q)},
    click(e){if(!this.disabled)this.onclick(e)},showModal(){this.open=true},close(){this.open=false;listeners.close()},
    getBoundingClientRect(){return {left:0,top:0,width:368,height:208}}}
}
const nodes=Object.fromEntries(Array.from(html.matchAll(/ id="([^"]+)"/g),m=>[m[1],element(m[1])]));
const buttons=Array.from(html.matchAll(/data-mask="(\d+)"/g),m=>Object.assign(element('button'),{dataset:{mask:m[1]}}));
let raf, frame=0;
const c=vm.createContext({
  document:{getElementById:id=>nodes[id],querySelectorAll:q=>q==='[data-mask]'?buttons:[],createElement:element,addEventListener(){}},
  Studio:{init:()=>bot=>assert(Number.isFinite(bot.x)&&Number.isFinite(bot.y)),icon(){}},fx:{enable(){},play(){}},
  requestAnimationFrame:fn=>raf=fn, setTimeout(){},clearTimeout(){}
});
c.window=c;
vm.runInContext("'use strict';\n"+read('brain.js')+'\n'+read('ui.js')+'\nwindow.snap=()=>({auto,rule,guess,world,phase,speed,moves,ms,bot,tried,history,candidates:brain.candidates()})',c);
const snap=c.snap, click=id=>nodes[id].click();
const eq=(k,v)=>assert.equal(snap()[k],v,k);
const tick=(n=1)=>{for(let i=0;i<n;i++)raf(frame+=50)};
function until(test){
 for(let i=0;i<3000;i++){if(test(snap()))return;tick()}
 throw Error('timeout '+JSON.stringify(snap()))
}
function select(mask){
  const s=snap(), prev=s.auto?s.rule:s.guess;
  const flip=on=>buttons.filter(b=>((mask^prev)&+b.dataset.mask)&&Boolean(mask&+b.dataset.mask)===on).forEach(b=>b.click());
  flip(s.auto);flip(!s.auto);
  eq(s.auto?'rule':'guess',mask);
}
const complete=()=>until(s=>s.phase!=='running');
function checkWin(world){
 complete();eq('world',world);eq('phase','won');
 const s=snap();assert(s.bot.gone&&s.bot.win&&s.bot.door===1);assert.equal(nodes.finish.hidden,false);
 assert.equal(s.bot.mask&world,world);
 assert.equal(s.moves,s.history.length);
 if(s.auto) {
   assert.deepEqual([...s.candidates],[world]);
   assert(s.moves<=7);
   for(const r of s.history)assert.equal(r.isOpen,(r.mask&world)===world);
 }
}
tick();eq('phase','idle');
for(let m=1;m<16;m++){
 click('reset');select(m);click('go');checkWin(m);
 console.log('auto',m,snap().moves,Math.round(snap().ms/100)/10+'s');
}
click('reset');select(2);buttons[0].click();eq('rule',2);
click('go');tick(12);click('go');eq('phase','pause');let frozen=JSON.stringify(snap());tick(30);assert.equal(JSON.stringify(snap()),frozen);
click('help');click('closeHelp');eq('phase','pause');click('go');click('help');eq('phase','pause');tick(10);click('closeHelp');eq('phase','running');checkWin(2);
console.log('pause, resume and help passed');
for(const speed of [1,2,4]) {
 eq('speed',speed);
 for(const stop of [s=>s.bot.walk,s=>s.bot.flash,s=>s.bot.door>0,s=>s.bot.gone]){
  for(const paused of [true,false]){
   click('reset');select(2);click('go');until(stop);if(paused)click('go');
   let {x,y}=snap().bot;select(13);eq('moves',0);eq('world',13);assert.equal(snap().bot.x,x);
   assert.equal(snap().bot.y,Math.max(114,y));eq('phase',paused?'pause':'running');if(paused)click('go');checkWin(13);
  }
 }
 click('speed');
}
console.log('24 mid-run rule changes passed');
click('manual');eq('phase','pick');click('go');eq('phase','pick');
const pairs=[3,5,6,9,10,12];
for(let i=0;i<6;i++){
 vm.runInContext('Math.random=()=>'+((i+0.1)/6),c);
 click('auto');click('reset');select(2);click('manual');
 const answer=pairs[i];eq('world',answer);
 const misses=pairs.filter(m=>m!==answer);
 select(misses[0]);click('go');tick(5);click('go');eq('phase','pause');click('go');complete();eq('phase','pick');eq('moves',1);
 click('go');eq('phase','pick');eq('moves',1);
 for(let k=1;k<3;k++){select(misses[k]);click('go');complete();eq('phase','pick');eq('moves',k+1)}
 select(answer);click('go');checkWin(answer);eq('moves',4);
 click('reset');eq('world',answer);
 for(const m of misses.slice(0,4)){select(m);click('go');complete()}
 eq('phase','lost');eq('moves',4);eq('guess',answer);assert(!nodes.finish.hidden);click('go');eq('phase','pick');assert.notEqual(snap().world,answer);
}
console.log('manual 6 worlds passed, including fourth-try wins, duplicate prevention and losses');
