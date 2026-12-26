const $=id=>document.getElementById(id);
const glyph={
  robot:'<rect x="4" y="7" width="16" height="13" rx="4"/><path d="M12 7V3M10 3h4M2 12v4m20-4v4M9 12v3m6-3v3"/>',
  game:'<path d="M7 6h10q2.8 0 3.6 4l1.2 7c.4 3-2.9 4-4.5 2l-2.6-3H9.3l-2.6 3c-1.6 2-4.9 1-4.5-2l1.2-7Q4.2 6 7 6Z"/><path d="M6 11h4m-2-2v4m6.8-1h.2m2-2h.2"/>',
  mute:'<path d="M3 9h4l5-5v16l-5-5H3zM16 10l5 5m0-5-5 5"/>',
  sound:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q6 7 0 14"/>',
  help:'<circle cx="12" cy="12" r="9.5"/><path d="M9.1 9a3 3 0 1 1 5 2.2q-2.1 1.4-2.1 2.5M12 17h.01"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  play:'<path d="M5 3l15 9-15 9z" fill="currentColor"/>',
  pause:'<path d="M6 4h3v16H6zM15 4h3v16h-3z" fill="currentColor"/>',
  fast:'<path d="M2 5l9 7-9 7zM13 5l9 7-9 7z" fill="currentColor"/>',
  reset:'<path d="M3 4v6h6M3.4 10a8.7 8.7 0 1 1 1 7"/>',
  scope:'<circle cx="12" cy="12" r="8.6"/><circle cx="12" cy="12" r="4.5"/><circle fill="currentColor" cx="12" cy="12" r=".8"/>',
  dice:'<rect x="3" y="3" width="18" height="18" rx="3" transform="rotate(-12 12 12)"/><path stroke-width="3.2" d="M7 9h.1m9-2h.1M12 12h.1m-3 5h.1m8-2h.1"/>',
  lock:'<path d="M7 10V7a5 5 0 0 1 10 0v3M12 14v3"/><rect x="4" y="10" width="16" height="11" rx="2"/>',
  close:'<path d="M5 5l14 14m0-14L5 19"/>',
  bulb:'<path d="M9 17c0-3-4-3-4-8a7 7 0 0 1 14 0c0 5-4 5-4 8zM10 21h4"/>',
  glass:'<circle cx="10.5" cy="10.5" r="7"/><path d="M16 16l5 5"/>',
  check:'<path stroke-width="3.2" d="M4 12l5 5 11-11"/>',
  flag:'<path d="M5 21V4c5-5 9 5 15 0v10c-6 5-10-5-15 0"/>',
  flask:'<path d="M8 3h8m-6 0v6L4 19q-1 2 1.5 2h13q2.5 0 1.5-2L14 9V3M8 14h8"/>',
  star:'<path d="M12 2l3 6.6 7 1-5.2 5 1.3 7L12 18l-6.1 3.6 1.3-7L2 9.6l7-1z"/>'
};
const svg=n=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+glyph[n]+'</svg>';
document.querySelectorAll('i[data-i]').forEach(e=>e.innerHTML=svg(e.dataset.i));
document.querySelectorAll('[data-art]').forEach(e=>Studio.icon(e,e.dataset.art));
const draw=Studio.init($('scene'));
const buttons=[...document.querySelectorAll('[data-mask]')];
const bits=[1,2,4,8], names={1:'手持钥匙',2:'背对大门',4:'点亮踏板',8:'关闭照明'};
const list=m=>bits.filter(k=>m&k);
const describe=(m,sep='、')=>list(m).map(k=>names[k]).join(sep)||'不加任何条件';
const possibilities=[3,5,6,9,10,12];
const tags={goal:'flag',watch:'glass',hypo:'bulb',act:'flask',fail:'close',win:'check',info:'robot'};
let auto=true, rule=2, guess=0, world=2, phase='idle', speed=1, audioOn=false, moves=0, ms=0,
    previous=-1, brain, bot, queue=[], tried=[], current=null, clock=0, toastID, lastFrame=0, history=[], pausedByHelp=false;
const pad2=n=>String(n).padStart(2,'0');
const format=()=>pad2(Math.floor(ms/60000))+':'+pad2(Math.floor(ms/1000)%60);
const statusMap={idle:['待机中',''],running:['实验中','go'],pause:['已暂停','wait'],pick:['等你选择','wait'],won:['已通关','go'],lost:['已结束','end']};
const setText=(el,str)=>{if(el.textContent!==str)el.textContent=str};
function log(type,title,message){
  let entry=document.createElement('div');entry.className='row '+type;
  entry.innerHTML='<div class="tag"><i>'+svg(tags[type])+'</i></div><div><h3></h3><p></p></div>';
  const titleEl=entry.querySelector('h3'), time=document.createElement('time');
  titleEl.textContent=title;time.textContent=format();titleEl.append(time);
  entry.querySelector('p').textContent=message;
  let entries=$('entries');entries.append(entry);entries.scrollTop=entries.scrollHeight;
}
function tip(str){clearTimeout(toastID);$('toast').textContent=str;$('toast').hidden=false;toastID=setTimeout(()=>$('toast').hidden=true,2000)}
function speak(text=''){
  let b=$('bubble');b.hidden=!text;if(!text)return;
  b.classList.toggle('at-door',bot.y<135&&bot.x>240);
  b.textContent=text;
  b.style.left=(bot.y<135&&bot.x>240?bot.x/3.68-7:Math.max(21,Math.min(79,bot.x/3.68)))+'%';
  b.style.top=(bot.y-53)/2.08+'%';
}
function metric(){
  const n=auto?brain.candidates().length:4-moves, total=auto?15:4;
  $('metric').textContent=auto?'剩余假设':'剩余机会';
  $('inspect').hidden=!auto;
  $('details').tabIndex=auto?0:-1;
  $('details').setAttribute('role',auto?'button':'status');
  $('details').setAttribute('aria-label',auto?'查看候选假设，剩余 '+n+' 种':'剩余 '+n+' 次机会');
  $('score').innerHTML=n+' <em>/ '+total+'</em>';
  $('meter').innerHTML=Array.from({length:total},(_,i)=>'<span class="'+(i<n?'lit':'')+'"></span>').join('');
  $('tries').innerHTML='尝试 <b>'+moves+'</b> 次';
}
function cards(){
  const selection=auto?rule:guess;
  for(let el of buttons){
    let on=Boolean(selection & Number(el.dataset.mask));
    el.setAttribute('aria-pressed',on);el.querySelector('i').innerHTML=on?svg('check'):'';
    el.disabled=!auto&&phase!=='pick';
  }
  $('hint').textContent=auto?'小白看不到你的选择。多选时，所有条件都要满足。':
    phase==='lost'||phase==='won'?'本局答案已揭晓。换一关再试试吧！':
    '选出 2 个开门条件，4 次内找出正确组合。已选 '+list(guess).length+' / 2';
}
function update(){
  $('state').textContent=statusMap[phase][0];$('state').dataset.color=statusMap[phase][1];
  const [icon,txt]=phase==='running'?['pause','暂停'] :phase==='pause'?['play','继续'] :
    phase==='won'||phase==='lost'?['reset',auto?'再来一局':'下一关']:auto?['play','开始实验']:['play','试着开门'];
  $('go').classList.toggle('paused',phase==='running');
  $('go').querySelector('i').innerHTML=svg(icon);$('go').querySelector('span').textContent=txt;
  $('go').title=txt+'（空格）';
  metric();cards()
}
function newRoom({fresh=false,keep=false}={}){
  clearTimeout(toastID);$('toast').hidden=true;
  let prev=bot;
  if(!auto&&fresh){let pool=possibilities.filter(m=>m!==world);world=pool[Math.floor(Math.random()*pool.length)]}
  if(auto)world=rule;
  phase=auto?'idle':'pick';moves=0;ms=0;guess=0;
  $('elapsed').textContent='00:00';$('finish').hidden=true;
  queue=[];current=null;brain=makeBrain();tried=[];history=[];
  bot={x:keep?prev.x:176,y:keep?Math.max(prev.y,114):162,dir:'down',mask:keep?prev.mask:0,walk:false,door:0,flash:false,mood:'',gone:false,win:false};
  $('entries').replaceChildren();
  $('auto').setAttribute('aria-pressed',auto);$('manual').setAttribute('aria-pressed',!auto);
  $('setting').textContent=auto?'秘密规则':'你的猜测';
  $('modeIcon').innerHTML=svg(auto?'lock':'game');
  $('shuffle').querySelector('span').textContent=auto?'随机组合':'换一关';
  if(auto){
    if(keep)log('info','规则变了','旧的实验结果不再可靠。我要重新验证！');
    else{
      log('goal','实验目标','找出开门的必要条件，逃出实验室。');
      log('watch','观察环境','门锁着。地上有把金钥匙，旁边还有蓝色踏板和电灯开关。');
    }
    log('hypo','提出假设','有锁就得有钥匙吧？我想先拿着它去试试。');
    speak(keep?'咦，规则变了？':'要怎么开门呢？')
  }else{
    log('goal','神秘双重锁','门上有两道机关。请从 4 个条件中选出 2 个，让小白去试。');
    log('hypo','挑战提示','每次开门后，我会告诉你猜中了几项。根据这个数字排除组合，4 次内就能过关。');
    speak('这次听你指挥！')
  }
  update();draw(bot,clock)
}
// Tiny animation scheduler. There is no game timer outside this queue.
function now(fn){queue.push({duration:0,start:fn})}
function animate(duration,tick=null,finish=null,start=null){queue.push({duration,tick,finish,start})}
const wait=n=>animate(n);
function walk(x,y){
  queue.push({start(){
    speak();bot.mood='';bot.walk=true;
    let oldX=bot.x,oldY=bot.y,dx=x-oldX,dy=y-oldY,len=Math.hypot(dx,dy),step=-1;
    bot.dir=Math.abs(dx)>Math.abs(dy)*.7?(dx>0?'right':'left'):(dy>0?'down':'up');
    this.duration=len<3?10:Math.min(1420,160+len*6.4);
    this.tick=f=>{
      bot.x=oldX+dx*f;bot.y=oldY+dy*f;
      if(Math.floor(f*len/34)>step&&len>8){step++;fx.play('step')}
    };
    this.finish=()=>{bot.walk=false;bot.x=x;bot.y=y}
  }})
}
function rotate(dir){
  now(()=>{if(bot.dir!==dir){bot.dir='right';fx.play('turn')}});
  wait(130);now(()=>bot.dir=dir)
}
function exitRoom(){
  now(()=>{
    bot.mood='happy';fx.play('solved');
    speak(bot.mask&2?'那就倒着走！':'出发！')
  });
  wait(1150);now(()=>{speak();bot.walk=true});
  animate(990,t=>bot.y=119-58*t,()=>{bot.walk=false;bot.gone=true});
  wait(220);now(()=>finish(true))
}
function finish(success){
  phase=success?'won':'lost';bot.win=success;
  const answer=auto?brain.candidates()[0]:world;
  $('stamp').textContent=success?(auto?'实验成功！':'挑战成功！'):'这次差一点！';
  $('finishTitle').textContent=describe(answer,' ＋ ');
  if(list(answer).length>2)$('finishTitle').style.fontSize='clamp(14px,2.75cqw,23px)';
  else $('finishTitle').style.fontSize='';
  $('finishSub').textContent=success?moves+' 次尝试 · '+format()+' · 小白逃出实验室！':'4 次机会已用完，下一关继续。';
  if(!auto)guess=world;
  $('finish').hidden=false;speak();update()
}
function changeObject(k,target){
  const [x,y]=({1:[86,156],4:[279,164],8:[332,118]})[k];
  const on=(k&target)!==0;
  const words=({1:on?'拿到钥匙！':'放回钥匙。',4:on?'踏板亮了！':'踏板灭了。',8:on?'关灯试试。':'开灯啦！'})[k];
  walk(x,y);
  now(()=>{
    bot.dir=k===8?'up':'down';bot.mask^=k;
    fx.play(({1:'key',4:'pad',8:'light'})[k]);speak(words);
  });
  wait(590)
}
function plan(target){
  let change=list((bot.mask^target)&13),x=bot.x,y=bot.y;
  // At most three switches. Choose the shortest route that ends at the door.
  let shortest=Infinity,best=[];
  function visit(order,left,x,y,d){
    if(!left.length){d+=Math.hypot(x-270,y-119);if(d<shortest){shortest=d;best=order}return}
    for(let bit of left){
      let [a,b]=({1:[86,156],4:[279,164],8:[332,118]})[bit];
      visit([...order,bit],left.filter(k=>k!==bit),a,b,d+Math.hypot(x-a,y-b))
    }
  }
  visit([],change,x,y,0);
  for(let k of best)changeObject(k,target);
  walk(270,119);
  now(()=>{bot.dir='up';bot.mask&=~2});
  wait(260);
  if(target&2){
    rotate('down');now(()=>{bot.mask|=2;speak('背过身去…')});wait(530)
  }else{now(()=>speak('试试看…'));wait(420)}
  now(probe)
}
function tryNext(){
  const target=auto?brain.next(bot.mask):guess;
  const count=brain.candidates().length;
  if(auto&&moves===1&&target===2)log('hypo','换个思路','把钥匙放回去。如果我背对着门，锁会有反应吗？');
  else if(auto&&moves&&count>1){
    const n=brain.candidates().filter(h=>(target&h)===h).length;
    let prev=history.at(-1),change=prev.mask^target;
    if(list(change).length===1){
      const action=({1:target&1?'拿起钥匙':'放回钥匙',2:target&2?'背对门':'转回正面',4:target&4?'点亮踏板':'熄灭踏板',8:target&8?'关灯':'开灯'})[change];
      log('hypo','对照实验','只改变一件事，'+action+'。看看门锁的反应是否和刚才不同。')
    }else log('hypo','设计实验','用这组条件测试，'+n+' 种假设预测门会开，另外 '+(count-n)+' 种预测不会。')
  }
  log('act',(auto&&count===1?'验证结论':'第 '+(moves+1)+' 次尝试'),describe(target)+'。');
  now(()=>speak(count===1?'最后验证一下！':moves===0&&auto?'先试试钥匙！':'我去试试！'));
  wait(550);
  plan(target)
}
function probe(){
  const mask=bot.mask, isOpen=(mask&world)===world;
  moves++;speak();history.push({mask,isOpen});
  bot.mood=isOpen?'happy':'sad';bot.flash=!isOpen;
  fx.play(isOpen?'open':'fail');
  if(isOpen)animate(450,t=>bot.door=t);
  if(auto){
    const before=brain.candidates().length;
    brain.observe(mask,isOpen);
    const remaining=brain.candidates().length;
    metric();
    let outcome=isOpen?'门开了！':'门没开。';
    if(remaining>1){
      let result=moves===1?'光拿钥匙不够。':moves===2?'单独背对门也不行。':isOpen?'但可能有多余条件。':'还缺必要条件。';
      log(isOpen?'watch':'fail',outcome,result+' 排除了 '+(before-remaining)+' 种假设。');
      speak(isOpen?'真的都需要吗？':moves===1?'钥匙不管用？':'还有别的条件…');
      wait(1250);now(()=>{bot.flash=false;bot.mood='';speak()});
      if(isOpen)animate(370,t=>bot.door=1-t);
      now(tryNext)
    }else{
      const solved=brain.candidates()[0];
      log('win',before===1?'验证成功':isOpen?'门开了！':'只剩一种可能','开门必须满足「'+describe(solved,' ＋ ')+'」。'+(solved===2?'原来门锁在意的是我的朝向！':''));
      if(isOpen)exitRoom();
      else {speak('我知道了！');wait(1060);now(()=>{bot.flash=false;tryNext()})}
    }
  }else{
    tried.push(mask);metric();
    if(isOpen){
      log('win','猜中了！','两个条件全部正确，门开了。');exitRoom()
    }else{
      const hits=list(mask&world).length;
      log('fail','猜中 '+hits+' / 2 项',!hits?'这两项都不需要，试一下另外两项吧。':'这两项里只有一项是必要条件。');
      speak('猜中了 '+hits+' 项！');wait(1040);
      now(()=>{
        bot.flash=false;bot.mood='';
        if(moves===4){log('info','答案揭晓','正确组合是「'+describe(world,' ＋ ')+'」。');finish(false)}
        else{phase='pick';speak('还剩 '+(4-moves)+' 次！');update()}
      })
    }
  }
}
function advance(delta){
  let iterations=0;
  while((current||queue.length)&&phase==='running'&&++iterations<100){
    if(!current){current=queue.shift();current.spent=0;current.start?.()}
    const a=current;
    if(!a)break;
    const chunk=Math.min(delta,a.duration-a.spent);
    a.spent+=chunk;ms+=chunk;delta-=chunk;
    if(a.tick)a.tick(a.duration>0?a.spent/a.duration:1);
    if(a.spent>=a.duration-.0001){current=null;a.finish?.()}
    else break;
  }
  setText($('elapsed'),format())
}
function frame(t){
  const delta=previous<0?0:Math.min(t-previous,90);previous=t;
  if(!$('info').open&&!$('beliefs').open&&phase!=='pause'){
    clock+=delta*(phase==='running'?speed:1);
    if(phase==='running')advance(delta*speed);
    if(t-lastFrame>=(phase==='running'?15:33)){draw(bot,clock);lastFrame=t}
  }
  requestAnimationFrame(frame)
}
function choose(mask){
  if(!auto&&phase!=='pick')return;
  if(auto){
    if(!mask){tip('至少保留一个开门条件');return}
    rule=mask;
    if(phase==='running'||phase==='pause'){
      const nextPhase=phase;
      newRoom({keep:true});phase=nextPhase;update();wait(740);now(tryNext)
    }else if(phase!=='idle')newRoom();
    else{world=rule;cards()}
  }else{
    if(list(mask).length>2){tip('先取消一项，再选择新的条件');return}
    guess=mask;cards()
  }
  fx.play('select')
}
function toggle(bit){choose((auto?rule:guess)^bit)}
function mainAction(){
  if(phase==='won'||phase==='lost'){newRoom({fresh:true});fx.play('reset');return}
  if(phase==='running'||phase==='pause'){
    phase=phase==='running'?'pause':'running';fx.play('tap');update();return
  }
  if(!auto){
    if(list(guess).length!==2){tip('请先选择两个开门条件');return}
    if(tried.includes(guess)){tip('这个组合已经试过了，换一个吧');return}
  }
  phase='running';fx.play('start');update();tryNext()
}
function mode(isAuto){
  if(isAuto===auto)return;
  auto=isAuto;fx.play('tap');newRoom({fresh:true})
}
function reset(){fx.play('reset');newRoom()}
function pauseDialog(dialog){
  pausedByHelp=phase==='running';
  if(pausedByHelp){phase='pause';update()}
  dialog.showModal()
}
function inspect(){
  if(!auto)return;
  const candidates=brain.candidates(),last=history.at(-1);
  $('summary').textContent=last?
    '上次测试「'+describe(last.mask,' ＋ ')+'」，门'+(last.isOpen?'开了':'没开')+'。与所有实验结果相符的组合还剩 '+candidates.length+' 种。':
    '每个格子是一种可能的开门规则。实验还没开始，15 种组合都有可能。';
  let rows=$('combinations');rows.replaceChildren();
  for(const m of Array.from({length:15},(_,i)=>i+1).sort((a,b)=>list(a).length-list(b).length)){
    const item=document.createElement('div'),active=candidates.includes(m);
    item.className=active?'possible':'excluded';
    item.title=describe(m)+' · '+(active?'仍有可能':'已排除');
    item.setAttribute('aria-label',item.title);
    for(const key of list(m)){
      const pic=document.createElement('canvas');pic.width=pic.height=32;
      Studio.icon(pic,({1:'key',2:'back',4:'pad',8:'bulb'})[key]);item.append(pic)
    }
    rows.append(item)
  }
  pauseDialog($('beliefs'))
}
$('details').onclick=inspect;
$('details').addEventListener('keydown',e=>{
  if(auto&&(e.code==='Space'||e.key==='Enter')){e.preventDefault();e.stopPropagation();inspect()}
});
$('closeBeliefs').onclick=()=>$('beliefs').close();
function help(){pauseDialog($('info'))}
for(const dialog of [$('info'),$('beliefs')]){
dialog.addEventListener('close',()=>{
  if(pausedByHelp&&phase==='pause'){phase='running';update()}
  pausedByHelp=false
});
dialog.addEventListener('click',e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()}});
}
$('closeHelp').onclick=()=>$('info').close();
$('go').onclick=mainAction;$('reset').onclick=reset;$('help').onclick=help;
$('auto').onclick=()=>mode(true);$('manual').onclick=()=>mode(false);
$('speed').onclick=()=>{speed=speed===4?1:speed*2;$('speed').querySelector('span').textContent=speed+'×';fx.play('tap')};
$('sound').onclick=()=>{
  audioOn=!audioOn;fx.enable(audioOn);fx.play('select');
  $('sound').setAttribute('aria-pressed',audioOn);$('sound').title=audioOn?'关闭音效':'打开音效';
  $('sound').setAttribute('aria-label',$('sound').title);
  $('sound').querySelector('i').innerHTML=svg(audioOn?'sound':'mute')
};
$('shuffle').onclick=()=>{
  if(!auto){fx.play('select');newRoom({fresh:true});return}
  let n=1+Math.floor(Math.random()*14);
  choose(n>=rule?n+1:n)
};
buttons.forEach(b=>b.onclick=()=>toggle(Number(b.dataset.mask)));
function hit(e){
  const b=$('scene').getBoundingClientRect(),x=(e.clientX-b.left)*368/b.width,y=(e.clientY-b.top)*208/b.height;
  if(x>=235&&x<=305&&y>=12&&y<=100)return 2;
  if(Math.hypot(x-86,y-143)<22)return 1;
  if(Math.abs(x-279)<27&&Math.abs(y-161)<16)return 4;
  if(Math.abs(x-332)<15&&Math.abs(y-64)<22||Math.abs(x-175)<17&&y<=30)return 8;
  return 0
}
$('scene').addEventListener('pointermove',e=>{
  const k=hit(e);$('scene').style.cursor=k&&(auto||phase==='pick')?'pointer':'default';
  $('scene').title=k&&(auto||phase==='pick')?'切换条件 · '+names[k]:''
});
$('scene').onclick=e=>{
  const bit=hit(e);
  if(bit)toggle(bit);
  else if(['idle','pick'].includes(phase)&&Math.abs((e.offsetX/$('scene').clientWidth)*368-bot.x)<20&&Math.abs((e.offsetY/$('scene').clientHeight)*208-bot.y+20)<26){
    const lines=['嗨，我叫小白！','我的天线好看吗？','不许偷偷改规则哦！','能帮我开门吗？'];
    speak(lines[Math.floor(Math.random()*lines.length)]);fx.play('log')
  }
};
document.addEventListener('keydown',e=>{
  if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||$('info').open||$('beliefs').open)return;
  if(e.code==='Space'){
    if(e.target.matches('button:focus-visible')&&e.target!==$('go'))return;
    e.preventDefault();mainAction()
  }else if(e.key.toLowerCase()==='r')reset();
  else if('1234'.includes(e.key)&&e.key.length===1)buttons[Number(e.key)-1].click();
  else if(e.key==='?')help()
});
document.addEventListener('visibilitychange',()=>{previous=-1});
newRoom();requestAnimationFrame(frame);
