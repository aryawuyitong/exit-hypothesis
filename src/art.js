/* Little Scientist · original sprites and tile art, drawn on a 368 × 208 grid. */
const Studio = (() => {
  const W=368,H=208, ink='#23344a', deep='#16283b', metal='#587185', white='#fff9e3',
    sun='#ffca39', gold='#db7c22', aqua='#57edcd', mint='#8bffdc';
  let c,seed=27;
  const rnd=n=> {seed= (Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(n*seed/4294967296)};
  const r=(x,y,w,h,col)=>{if(w<=0||h<=0)return; c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
  const p=(x,y,col)=>r(x,y,1,1,col);
  function box(x,y,w,h,a,b=ink,s=1){r(x,y,w,h,b);r(x+s,y+s,w-2*s,h-2*s,a)}
  function cut(x,y,w,h,col,k=2){r(x+k,y,w-2*k,h,col);r(x,y+k,w,h-2*k,col);for(let i=1;i<k;i++)r(x+i,y+k-i,w-i*2,h-2*(k-i),col)}
  function plate(x,y,w,h,a,b=ink,k=2,s=1){cut(x,y,w,h,b,k);cut(x+s,y+s,w-2*s,h-2*s,a,Math.max(1,k-s))}
  function oval(x,y,w,h,col){for(let i=-h;i<=h;i++){let d=Math.round(w*Math.sqrt(1-(i*i)/((h+.4)**2)));r(x-d,y+i,d*2+1,1,col)}}
  function line(x,y,X,Y,col,b=1){const n=Math.max(Math.abs(X-x),Math.abs(Y-y));for(let i=0;i<=n;i++)r(x+(X-x)*i/n,y+(Y-y)*i/n,b,b,col)}
  function path(coords,col,b=1){for(let i=2;i<coords.length;i+=2)line(coords[i-2],coords[i-1],coords[i],coords[i+1],col,b)}
  const at=(x,y,f,flip=1)=>{c.save();c.translate(Math.round(x),Math.round(y));c.scale(flip,1);f();c.restore()};
  function glow(x,y,rad,col){let g=c.createRadialGradient(x,y,0,x,y,rad);g.addColorStop(0,col);g.addColorStop(1,'rgba(255,255,255,0)');r(x-rad,y-rad,2*rad,2*rad,g)}
  const glyphs={
    A:'01110/10001/10001/11111/10001/10001/10001',B:'11110/10001/10001/11110/10001/10001/11110',
    E:'11111/10000/10000/11110/10000/10000/11111',I:'111/010/010/010/010/010/111',
    T:'11111/00100/00100/00100/00100/00100/00100',X:'10001/10001/01010/00100/01010/10001/10001',
    L:'10000/10000/10000/10000/10000/10000/11111',0:'01110/10001/10011/10101/11001/10001/01110',1:'010/110/010/010/010/010/111',
    '?':'01110/10001/00001/00010/00100/00000/00100','!':'1/1/1/1/1/0/1'
  };
  function txt(str,x,y,col,s=1){for(let k of str){if(k===' '){x+=s*2;continue}let g=glyphs[k].split('/');g.forEach((row,i)=>[...row].forEach((t,j)=>{if(+t)r(x+j*s,y+i*s,s,s,col)}));x+=(g[0].length+1)*s}}
  function sparkle(x,y,k,col){r(x-k,y,k*2+1,1,col);r(x,y-k,1,k*2+1,col);if(k>=3)r(x-1,y-1,3,3,col)}
  function bolt(x,y){r(x,y,2,2,'#40566b');r(x,y,2,1,'#9badad')}
  function pipe(x,y,h,w=8){r(x+3,y,w,h,'#303c5355');box(x,y,w,h,'#77909a');r(x+2,y+1,2,h-2,'#c3d9cf');r(x+w-3,y+1,2,h-2,'#4a6176');for(let i=y+4;i<y+h-3;i+=29){box(x-1,i,w+2,5,'#50677b');r(x,i+1,w,1,'#a9bfbd')}}
  function cloud(x,y,n,col){
    r(x,y,n,3,col);r(x+4,y-2,n-9,3,col);
    for(let i=0;i<4;i++){let d=rnd(n-18)+8;cut(x+d-6,y-3-rnd(6),12+rnd(5),7,col,3)}
  }
  function scenery(x,y,w,h){
    c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
    r(x,y,w,h,'#65cedc');r(x,y+h*.22,w,h*.8,'#84e0ec');r(x,y+h*.49,w,h*.6,'#afece5');
    for(let i=0;i<6;i++)cloud(x-9+rnd(w),y+rnd(h/2)+7,23+rnd(31),i%2?'#fffde5':'#d9f6ea');
    for(let i=0;i<2;i++){
      for(let j=-3;j<w;j+=2){
        let d= (i? .71:.58)*h+Math.sin(j*.061+2*i)*6+Math.sin(j*.125)*3+rnd(3);
        r(x+j,y+d,2,h,i?'#5fbba7':'#7ac9c3');
      }
    }
    for(let i=0;i<3;i++)for(let j=-7;j<w+5;j+=6){
      let a=y+h-12+i*6+rnd(7);
      cut(x+j,a,12,15,['#94d96c','#50b878','#279575'][i],3);
      r(x+j+3,a,5,2,['#d6f378','#9ada66','#52bf74'][i])
    }
    c.restore()
  }
  function windowArt(){
    const x=24,y=11,w=114,h=58;
    box(x-3,y-3,w+6,h+7,'#859595','#687c81');box(x-2,y-2,w+4,h+4,'#f8edce','#fffbe2');
    box(x,y,w,h,'#64cdda','#46566b',2);
    scenery(x+2,y+2,w-4,h-4);
    for(const a of [2,44,64,97])for(let j=0;j<37;j++)r(x+a+21-Math.round(j*.62),y+2+j,a===44?6:2,1,'#fffff133');
    r(x+1,y+1,w-2,3,'#23445c33');r(x+1,y+1,2,h-2,'#23445c44');
    for(let a of [x+32,x+77]){r(a,y,5,h,'#455368');r(a+1,y,3,h,'#859b9d');r(a+1,y,1,h,white)}
    r(x,y+16,w,3,'#455368');r(x+2,y+17,w-4,1,'#bac9be');
    box(x-5,y+h-2,w+10,6,'#91aba7');r(x-4,y+h-1,w+8,2,white);
    for(let a=0;a<3;a++){r(x-1,y-2+a*3,w+2,3,'#755746');r(x,y-2+a*3,w,2,'#efb267');r(x+1,y-2+a*3,w-2,1,'#ffe29a')}
    r(x+w-7,10,1,21,'#684e46');r(x+w-8,30,3,4,gold)
  }
  function plant(x,y,u=1){
    c.save();c.translate(x,y);c.scale(u,u);
    const leafy=['#155c52','#208263','#3eb96d','#93dc57','#cdf06c'];
    for(let j=0;j<10;j++){
      let dx=(j%2?1:-1)*(4+rnd(8)),dy=-14-rnd(14);
      line(0,-7,dx,dy,leafy[0],2);
      cut(dx-3,dy-3,7,9,leafy[0]);cut(dx-2,dy-3,6,7,leafy[1+j%2]);r(dx-1,dy-3,3,2,leafy[3+j%2]);r(dx-2,dy-1,1,3,leafy[3])
    }
    box(-7,-9,14,9,'#c76d49');r(-6,-8,9,7,'#f49a58');r(-5,-7,2,5,'#ffcf78');
    box(-9,-11,18,5,'#e88849');r(-8,-10,16,1,'#ffde92');
    c.restore()
  }
  function flask(x,y,clr,lite,shape=0){
    r(x-2,y-12,5,9,ink);r(x-1,y-12,3,7,'#bce8df');r(x-3,y-13,7,2,ink);r(x-2,y-12,5,1,white);
    if(!shape){for(let j=0;j<6;j++){r(x-2-j,y-8+j,5+2*j,3,ink);r(x-1-j,y-8+j,3+2*j,2,j<2?'#ceeee5':clr);if(j>1)r(x-1-j,y-8+j,2,1,lite)}}
    else {oval(x,y-5,6,5,ink);oval(x,y-5,5,4,'#c7eee6');cut(x-5,y-6,11,6,clr,2);r(x-3,y-6,2,3,lite)}
    r(x-3,y-1,7,1,ink);r(x-1,y-10,1,4,white);p(x+2,y-3,lite)
  }
  function lab(){
    r(0,0,W,100,'#d8d9c0');
    for(let i=-12;i<W;i+=32){r(i,0,1,89,'#a4b6a8');r(i+1,0,1,85,'#efebd1');for(let j=14;j<90;j+=30){r(i+2,j,29,1,'#c2c9b4');p(i+3,j+2,'#9eac9f')}}
    r(0,60,W,33,'#7aa89c');r(0,60,W,1,'#517a79');r(0,61,W,1,'#e7e2bb');
    for(let j=0;j<W;j+=12){r(j,63,1,25,'#5c8d87');r(j+1,63,1,24,'#9bc4ae')}
    r(0,86,W,3,'#4a686f');r(0,89,W,7,'#344c5a');r(0,89,W,1,'#92b5a8');r(0,95,W,1,ink);
    r(0,0,W,10,'#35445433');r(0,0,W,7,'#405463');r(0,0,W,3,'#617887');r(0,6,W,1,ink);
    for(let i=0;i<380;i+=32)r(i,0,1,5,'#263647');
    // Conduits, ceiling cables and notice board
    path([122,3,130,14,140,19,151,21,168,21,180,16,186,5],ink,2);
    path([179,4,183,13,195,25,207,29,219,29,234,22,242,7],'#6b6760',2);
    path([292,2,312,25,332,37,347,37,365,22],ink,2);
    path([304,2,314,23,327,29,352,29,367,12],'#467178',2);
    pipe(5,-2,99,10);pipe(349,-4,103,11);pipe(360,-23,130,8);
    pipe(230,-6,100,7);pipe(309,-6,102,7);
    windowArt();
    // Painted room number and notes
    r(155,36,60,21,'#dce1c7');txt('LAB 01',157,39,'#608580',2);
    r(158,57,56,1,'#fff1c7');r(158,56,56,1,'#9cae98');
    plate(144,46,10,12,'#ffeb9b','#ae8a5b',1);r(147,45,4,2,'#f5966e');r(146,50,5,1,'#d8a25c');r(146,52,6,1,'#d8a25c');
    box(219,34,8,11,'#fff7e2','#afad93');r(220,35,6,4,'#86bec8');p(223,34,'#e85340');
    // Low wall vent
    box(170,71,30,14,'#6a8988','#345563');box(172,73,26,10,'#2f4b58','#a4b9a9');
    for(let i=0;i<3;i++)r(173,74+3*i,24,1,'#64878a');
    // Workbench and drawers
    r(0,97,135,6,'#334f6044');r(4,100,129,5,'#334f6022');
    box(3,78,124,23,'#506675',2);r(5,79,118,18,'#7d9195');
    for(let i=0;i<4;i++){
      let x=5+30*i;box(x,79,29,20,'#8ba5a6','#3c5664');r(x+1,80,25,16,'#b3c8bb');r(x+1,80,27,2,'#719095');r(x+1,83,1,14,'#e3e7ca');
      box(x+8,83,12,4,'#61777b','#365062');r(x+9,84,10,1,'#eef0cd');
      if(i===1||i===3){r(x+3,91,8,4,'#ffecb0');r(x+4,92,6,1,'#d99753')}
    }
    box(0,73,131,7,'#b56e40');r(1,74,129,2,'#f4ba69');r(1,74,129,1,'#ffe9a4');r(1,78,129,1,'#87543b');
    plant(15,74);
    // Small stack of science books
    for(let i=0;i<3;i++){let x=32+(i%2)*2;box(x,69-i*4,18,5,['#dc704a','#ebae41','#5aabb2'][i]);r(x+4,70-i*4,12,2,'#fff0be')}
    flask(60,74,'#10bfb1','#92ffce');flask(73,74,'#ef767a','#ffca9d',1);
    // CRT and animated trace
    box(89,68,25,5,'#6d888a');plate(84,46,35,25,'#9ab2ac',ink,3,2);r(87,48,28,2,'#e8ebc8');
    plate(87,50,24,17,'#154b57',ink,2,2);r(89,52,20,1,'#1c6d6c');r(90,53,8,1,'#2d8280');
    box(112,53,5,6,'#df9143');r(113,61,3,2,ink);r(113,65,3,2,ink);
    r(89,71,30,2,ink);r(90,71,23,1,'#bfcbb4');
    plant(145,99);
    // Power switch on the right wall
    box(320,44,24,39,'#819497','#334958',2);r(322,46,20,1,'#e3e2c1');bolt(322,48);bolt(340,48);
    box(324,62,16,16,'#435b6b');r(327,65,10,11,ink);
    // industrial lamp
    r(173,0,4,12,ink);r(174,0,1,11,'#7e8d93');
    plate(169,9,12,7,'#647988');plate(166,13,18,7,'#ee9a37',ink,2);
    cut(162,17,26,7,ink,2);r(164,18,22,4,sun);r(168,14,7,3,'#ffdf69');r(165,18,7,2,'#fff498');
    r(162,22,26,2,ink);r(165,24,20,2,'#7c816d')
  }
  function floor(){
    r(0,96,W,112,'#709898');
    for(let j=0;j<6;j++)for(let i=-1;i<12;i++){
      const x=i*34+2,y=96+j*20;
      r(x+1,y+1,33,19,['#a7c6b8','#b4d1be','#accdbc','#a5c6b9'][rnd(4)]);
      r(x+1,y+1,33,1,'#cde2c9');r(x+1,y+2,1,17,'#c8ddc8');
      r(x+2,y+19,32,1,'#92b9ac');r(x+33,y+2,1,17,'#95b8ae');
      if(rnd(3)===1){r(x+3,y+3,2,1,'#8cb3a8');p(x+31,y+17,'#8ab1a4')}
      if(rnd(4)===1){r(x+12,y+12,6,1,'#92b8a544');r(x+10,y+14,4,1,'#71999533')}
    }
    r(0,96,W,6,'#36465340');r(0,96,W,2,'#3646534a');
    for(let i=0;i<24;i++){r(i,96,1,112,'rgba(38,76,94,'+((24-i)/90)+')');r(W-i-1,96,1,112,'rgba(38,76,94,'+((24-i)/85)+')')}
    // Sunshine on the linoleum
    for(let i=0;i<103;i++){
      let a=31+Math.round(.8*i);
      r(a,i+105,24,1,'#fffac63a');r(a+29,i+105,32,1,'#fffad140');r(a+67,i+105,22,1,'#fffcc93b')
    }
    for(let i=0;i<3;i++)for(let k=0;k<2;k++)r(234+k*70,104+i*8,2,5,'#ebebbb');
    for(let i=0;i<10;i++)r(234+7*i,128,5,1,'#eeeebc');
    // painted entrance markers
    for(let i=0;i<2;i++){let x=250+i*36;path([x-4,117,x,114,x+4,117],'#799e93',2);path([x-4,116,x,113,x+4,116],'#f2f1cc',2)}
  }
  function foreground(){
    path([0,128,13,128,24,136,24,151,18,157,0,157],ink,3);
    path([0,128,13,128,24,136,24,151,18,157,0,157],'#65828b');
    // foreground equipment, pots and a small pile of manuals
    oval(14,197,33,8,'#28475b55');
    box(-9,172,46,33,'#435b70',ink,2);box(-9,166,46,15,'#849699',ink,2);r(0,168,34,2,'#b4c5ae');r(1,178,33,2,'#526c7a');
    box(-7,184,38,17,'#526e7e');r(0,186,28,2,'#86a0a1');
    for(let i=0;i<5;i++)r(5+4*i,191,2,8,ink);
    plant(11,173,1.25);
    for(let j=0;j<2;j++){box(28+j*2,199-j*6,23,7,j?'#e3a848':'#e76d52');r(32+j*2,201-j*6,17,3,'#ffecc6')}
    // right-hand edge
    path([369,146,349,146,342,152,342,165,355,173],ink,3);
    path([369,146,349,146,342,152,342,165,355,173],'#697c82');
    box(341,176,35,33,'#516479',ink,2);box(340,170,36,10,'#869b98',ink,2);r(342,172,26,2,'#b9c8ad');
    box(345,184,18,11,ink);r(347,186,6,4,aqua);r(355,186,6,4,sun);
    plant(356,173,1.4);plant(333,207,1.15);plant(61,222,1.2)
  }
  function door(frame,flash,t){
    const x=270;
    r(x-36,90,74,12,'#31465966');
    plate(x-36,16,72,82,'#53697a',ink,6,2);
    plate(x-33,18,66,78,'#839298',ink,4);
    r(x-31,19,62,3,'#c3cfbf');
    box(x-27,26,54,69,'#273d50',ink,2);
    for(let k of [-34,26]){
      let a=x+k;
      box(a,30,9,63,'#8ba3a3',ink,1);r(a+1,31,2,61,'#c9d2bc');
      for(let j of [35,64,84]){box(a-1,j,11,6,'#4e6677');r(a,j+1,9,1,'#9fafab');bolt(a+3,j+3)}
      r(a+2,44,5,16,ink);r(a+3,45,3,14,frame?'#4bffc8':flash?'#ff4542':'#ed8764');
      r(a+4,46,1,11,frame?'#ebffd3':'#ffdb91');
    }
    r(x-24,28,48,66,deep);
    if(frame){
      r(x-23,29,46,66,'#75c7bb');r(x-20,33,40,61,'#b9fbd6');
      r(x-17,37,34,57,'#e7ffca');r(x-14,41,28,53,'#fffde1');
      for(let i=0;i<9;i++)r(x+(i*13)%40-20,90-(i*31+Math.floor(t/60))%55,1,2,white);
      for(let i=0;i<22;i++)r(x-20-Math.floor(i*.6),98+i,40+Math.floor(i*1.2),1,'rgba(243,255,178,'+(22-i)/60+')');
    }
    c.save();c.beginPath();c.rect(x-24,28,48,67);c.clip();
    for(let i of [1,-1])at(x+frame*24*i,0,()=>{
      box(0,27,25,70,'#628090');r(1,30,2,64,'#a1bcc0');r(20,30,3,64,'#536879');
      box(5,34,14,19,'#4f6a81','#324960');r(6,35,12,2,'#30475b');
      for(let j=0;j<3;j++)r(8,40+j*3,8,1,'#8fabb0');
      box(5,69,14,19,'#4a667c','#334b61');r(6,86,12,1,'#809ca8');
      for(let j of [30,91])bolt(14,j);
      r(0,28,1,65,ink);
    },i);
    c.restore();
    if(frame<.18){
      plate(x-10,52,20,18,'#394c60',deep,3,2);
      let a=flash?'#ff4a40':'#ff8269';cut(x-4,55,8,9,a,2);cut(x-2,57,4,6,ink,1);r(x-6,60,12,7,a);r(x-5,60,10,1,'#ffca8f');r(x-1,62,2,3,ink);
      if(flash)glow(x,60,25,'#ff3c2877')
    }
    box(x-29,94,58,6,ink);r(x-28,94,56,1,'#aab5a9');r(x-28,99,56,1,'#4a6372');
    for(let i=0;i<7;i++)for(let j=0;j<3;j++)r(x-25+i*8-j,95+j,4,1,'#ffbf38');
    plate(x-20,10,40,16,'#465965',ink,3,2);box(x-17,12,34,12,frame?'#32b88a':'#24505a',deep);
    txt('EXIT',x-11,14,frame?'#fff8c2':'#9bffce');
    if(frame===1)glow(x,74,30,'#fffec85a')
  }
  function bulb(x,y,on){
    at(x,y,()=>{
      if(on){line(-7,-3,-8,-4,gold);line(7,-3,8,-4,gold);r(-9,1,2,1,gold);r(8,1,2,1,gold)}
      cut(-6,-6,13,11,ink,3);r(-3,3,7,6,ink);
      cut(-4,-5,9,9,on?sun:'#a4b3c1',2);r(-2,3,5,2,on?'#efa12b':'#7d949f');
      r(-2,6,5,1,'#d6e5dc');r(-1,8,3,2,ink);
      r(-2,-3,3,2,on?'#fffcb3':white);r(-3,-2,1,3,white)
    })
  }
  function lighting(on,t){
    if(on){
      r(165,24,20,2,'#fffbac');glow(175,24,38,'#ffef7680');
      for(let i=0;i<63;i++)r(166-i*.55,26+i,18+1.1*i,1,'rgba(255,242,134,'+((63-i)/455)+')')
    }
    bulb(332,54,on);
    box(327,on?65:70,10,7,on?'#ffe65d':'#8e9aac');r(328,on?66:71,8,2,on?'#fffac4':'#bbc9c6');
    r(115,62,1,1,t%1700<850?'#4affae':'#ebb24e');
    for(let i=0;i<17;i++){let j=(i+Math.floor(t/130))%18;let y=[0,0,0,0,-2,2,-4,3,0,0,0,1,1,0,0,0,0,0][j];r(91+i,59+Math.min(y,0),1,Math.abs(y)+1,'#7cffbc')}
    for(let i=0;i<3;i++){let k=(i*7+Math.floor(t/110))%18;if(k<11)r(i%2?72:59+(k%3),59-k,k%2+1,k%2+1,i%2?'#ffbb9b':'#c4ffda')}
  }
  function key(x,y){
    at(x,y,()=>{
      path([-10,8,3,-5],ink,5);path([-6,6,-3,9],ink,4);path([-2,2,1,5],ink,4);
      cut(0,-10,15,15,ink,4);cut(2,-8,11,11,'#d87b26',3);
      path([-9,9,4,-4],gold,3);path([-9,9,4,-4],sun,2);
      path([-5,7,-2,10],sun,2);path([-1,3,2,6],sun,2);
      cut(2,-9,11,11,sun,3);cut(5,-6,6,6,'#854f32',1);r(6,-4,4,3,'#f6e6ac');
      r(5,-8,6,1,'#ffffbd');r(3,-6,2,3,'#fff998');line(-8,8,1,-1,'#fff196')
    })
  }
  function pedestal(x,y,empty,t){
    oval(x,y+2,17,5,'#28506145');
    cut(x-15,y-5,31,10,'#3f606d',4);cut(x-14,y-6,29,9,ink,4);
    cut(x-13,y-5,27,7,'#a6c6bc',3);cut(x-11,y-4,23,5,'#617e88',2);
    r(x-5,y+2,11,2,empty?'#8da4ac':'#ffd442');
    if(!empty){
      let h=Math.round(2*Math.sin(t/420));glow(x,y-15,29,'#ffef658c');key(x-2,y-20+h);
      for(let i=0;i<4;i++){let n=(Math.floor(t/160)+i*3)%11;if(n<5)sparkle(x+[-15,16,-9,13][i],y+[-20,-16,-34,-37][i],1+n%3,n%2?'#fffead':'#fffef1')}
    }
  }
  function pad(x,y,on){
    oval(x,y+1,25,9,'#355b6855');cut(x-23,y-10,46,18,ink,5);cut(x-21,y-9,42,15,'#607c8a',4);r(x-16,y+4,32,2,'#3b5567');
    cut(x-19,y-9,38,13,ink,4);cut(x-18,y-10+Number(on)*2,36,12,'#355399',4);
    cut(x-17,y-11+Number(on)*2,34,10,on?'#20e1ff':'#538bee',3);
    cut(x-14,y-10+Number(on)*2,28,8,on?'#96ffff':'#75b6fd',3);
    r(x-12,y-10+Number(on)*2,24,1,'#c6f3ff');
    const top=y-9+Number(on)*2;
    path([x-2,top,x-5,top+3,x+3,top+3,x,top+5],on?'#1785ce':'#3563b0',2);
    for(let k of [-12,-2,8])r(x+k,y+4,4,2,on?'#5fffff':'#94b4bd');
    if(on){glow(x,y-5,29,'#1affff88');r(x-11,y-1,22,1,'#e1ffff')}
  }
  function head(x,y,dir,t,mood){
    at(x,y,()=>{
      // Antenna, ear covers and ceramic shell
      r(-1,-8,3,8,ink);r(0,-7,1,5,'#85a6a9');
      plate(-3,-12,7,7,'#ee8e27',ink,2);r(-2,-11,4,4,sun);r(-1,-11,2,2,white);
      plate(-16,6,32,12,'#628697',deep,3,2);
      for(let n of [-15,13]){r(n,8,2,6,'#ffae2f');r(n,8,2,2,'#ffe16b')}
      cut(-14,-2,28,23,deep,5);cut(-12,0,24,19,'#94acb7',4);cut(-12,0,24,16,'#fff6dc',4);
      r(-8,0,16,2,'#ffffff');r(-11,3,2,6,'#ffffff');
      if(dir==='up'){
        plate(-9,5,18,10,'#a8c1bc','#617e8d',3);
        for(let n=-4;n<=4;n+=4)r(n-1,8,2,4,'#456273');
        r(-4,16,8,1,'#5d7b8c');return
      }
      const dx=dir==='left'?-3:dir==='right'?3:0;
      const l=dx?8:10;
      cut(-l+dx,3,2*l,13,deep,3);cut(-l+1+dx,4,2*l-2,9,'#1e3a49',2);
      r(-l+3+dx,4,2*l-6,1,'#365563');
      for(let n of [-1,1]){
        let a=dx+n*(dx?3:4);
        if(mood==='happy'){r(a-2,8,5,2,aqua);r(a-1,7,3,1,aqua);p(a,8,deep)}
        else if(mood==='sad'){r(a-2,9,4,2,'#ff996b');r(a+(n<0?1:-2),8,1,1,'#ff996b')}
        else if(t%3900>3730)r(a-2,10,4,1,aqua);
        else{r(a-2,7,4,6,'#2a646b');r(a-1,7,3,5,'#6affe2');r(a-1,7,2,2,'#c4fff0')}
      }
      if(!dx){r(-8,12,2,1,'#fe9a87');r(6,12,2,1,'#fe9a87')}
    });
  }
  function robot(o,t){
    const {x,y,dir,walk,mask,mood}=o;
    oval(Math.round(x),Math.round(y),16,4,'#21395447');oval(Math.round(x),Math.round(y),10,3,'#21395455');
    at(x,y,()=>{
      const step=walk?Math.round(Math.sin(t/80)*2):0, bob=walk?Math.abs(step):Math.round(Math.sin(t/500)*.75);
      for(let k of [-1,1]){
        let a=k*6,b=Math.max(0,k*step);
        plate(a-5,-7-b,10,8,'#40576d',deep,2,1);r(a-3,-6-b,6,3,'#82a2ad');r(a-2,-5-b,4,2,white)
      }
      at(0,-bob,()=>{
        plate(-10,-18,20,15,'#8299a4',deep,3,2);cut(-8,-16,16,10,'#fff3d1',2);
        plate(-5,-14,10,8,'#e8ac44',ink,1);r(-3,-12,6,3,dir==='up'?'#557482':sun);r(-2,-12,4,1,white);
        for(let k of [-1,1]){
          let a=k*12,b=step*k;
          plate(a-4,-15-b,8,11,'#7896a8',ink,2,1);r(a-3,-14-b,6,6,'#f9efd6');r(a-2,-14-b,4,2,'#ffffff');r(a-2,-8-b,4,2,'#41596d')
        }
        head(0,-34,dir,t,mood);
        if(mask&1){c.save();c.translate(dir==='left'?-16:15,-10);c.scale(.69,.69);key(0,0);c.restore()}
      })
    })
  }
  function init(canvas){
    let bg=document.createElement('canvas');bg.width=W;bg.height=H;
    c=bg.getContext('2d');seed=302;floor();lab();foreground();
    const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;
    return function draw(o,t){
      c=ctx;c.drawImage(bg,0,0);
      lighting(!(o.mask&8),t);
      door(o.door,o.flash,t);
      pedestal(86,157,o.mask&1,t);
      pad(279,166,o.mask&4);
      if(o.mask&8){
        r(0,0,W,H,'#182a5f82');
        glow(332,68,20,'#76eeff3b');glow(270,59,29,o.door?'#79fcc988':'#ff4d3b59');
        glow(o.x,o.y-19,52,'#d6fff54b');glow(99,57,16,'#81ffde61');
        if(o.mask&4)glow(279,160,27,'#17f9ffac')
      }else{
        for(let i=0;i<14;i++){
          let a=(i*61+Math.floor(t/220))%118;
          r(10+(i*89)%136+Math.sin(a/10)*5,51+a,1+(i%2),1,'#fffde892')
        }
      }
      if(!o.gone){c.save();if(o.y<99){c.beginPath();c.rect(0,30,W,H);c.clip();c.globalAlpha=Math.max(0,(o.y-62)/37)}robot(o,t);c.restore()}
      if(o.win){
        for(let i=0;i<82;i++){
          let a=(i*59+t*.045)%245-25,b=(i*77+Math.sin(a*.07+i)*10)%W;
          r(b,a,(i%3)+1,2+(i%2),['#ffe15f','#fd8265','#6c81f2','#42e5b2','#ffffff'][i%5])
        }
      }
    }
  }
  function icon(canvas,name){
    c=canvas.getContext('2d');c.imageSmoothingEnabled=false;
    if(name==='logo'){head(18,13,'down',0,'normal')}
    if(name==='key')key(14,15);
    if(name==='pad')at(16,19,()=>{c.scale(.67,.87);pad(0,0,true)});
    if(name==='bulb'){at(16,14,()=>{c.scale(1.42,1.42);bulb(0,0,true)});r(15,0,2,3,gold);line(5,2,7,4,gold,2);line(24,4,26,2,gold,2)}
    if(name==='back'){
      at(14,16,()=>{c.scale(.7,.7);head(0,0,'down',0,'normal')});
      path([5,11,5,8,9,4,22,4,26,8,26,11],ink,2);path([22,8,26,12,30,8],ink,2)
    }
    if(name==='book'){
      plate(4,4,24,26,'#d99042',ink,2,2);box(6,4,21,24,'#fffcdd',ink,2);r(7,6,2,20,'#ffbb47');r(12,10,11,2,metal);r(12,14,9,2,metal);r(12,18,7,2,metal);
      for(let i of [8,14,20]){r(2,i,6,3,ink);r(3,i,4,1,'#94b5bf')}
      path([20,21,29,12],ink,5);path([21,22,30,13],gold,3);path([21,22,30,13],sun,2)
    }
  }
  return {init,icon};
})();
