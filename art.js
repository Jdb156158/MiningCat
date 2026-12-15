'use strict';
const C=document.getElementById('world');
let g=C.getContext('2d');
const PI=Math.PI,dark='#190f2d',cream='#fff7c6';
const palette={
  '#':'#180f29',p:'#453156',v:'#825274',b:'#763449',o:'#e96a23',a:'#ffab36',y:'#ffda5b',
  w:'#fff7cf',t:'#ffda98',s:'#eb9769',r:'#dd3249',R:'#ff6860',m:'#8c213f',
  B:'#38589c',c:'#3d9db7',C:'#74e4ff',G:'#47ffc8',l:'#2b426e',W:'#ffffff',P:'#ff9183'
};
const sprites={
  gem:[
    '.....###.....','....#wCG#....','...#wWCGc#...','..#wWCCGGc#..','.#wWCCCCGGc#.','#wWCCCCGGGcc#',
    '#CwGGGGccccB#','.#ccGGGcccB#.','..#ccGGccB#..','...#ccGcB#...','....#ccB#....','.....###.....'],
  heart:['..###...###..','.#RRR#.#RRR#.','#RwwRR#RRRRr#','#RwRRRRRRRrr#','#RRRRRRRRrrr#','#rRRRRRRrrrm#','.#rRRRRrrrm#.','..#rrrrrrm#..','...#rrrrm#...','....#rrm#....','.....#m#.....','......#......'],
  cup:['..#########..','..#yyyyyya#..','###ywwyyaa###','#y#ywyyyaa#y#','#a#yyyyaao#a#','.#a#ayaao#a#.','..##aaaaa##..','....#aoo#....','.....#a#.....','....#yao#....','...#######...','...#yaaaa#...','...#######...'],
  help:['...wwwww...','..wwwwwww..','.www...www.','.ww.....ww.','.......www.','......www..','.....www...','....www....','....www....','...........','....www....','....www....'],
  sound:['.....w.......','....ww....w..','...www.....w.','..wwww..w...w','wwwwww...w..w','wwwwww...w..w','wwwwww...w..w','wwwwww...w..w','..wwww..w...w','...www.....w.','....ww....w..','.....w.......'],
  mute:['.....w.......','....ww.......','...www.......','..wwww.w....w','wwwwww..w..w.','wwwwww...ww..','wwwwww...ww..','wwwwww..w..w.','..wwww.w....w','...www.......','....ww.......','.....w.......'],
  pause:['.www...www.','.www...www.','.www...www.','.www...www.','.www...www.','.www...www.','.www...www.','.www...www.','.www...www.','.www...www.','.www...www.'],
  cat:[
    '..........######..........',
    '....##..##yyyyyy##..##....',
    '...#oo##ywwyyyyyaa##oo#...',
    '...#as#ywwyy####aaa#sa#...',
    '...#a#yywyy#pCCp#aaa#a#...',
    '...#o#yyyya#CWWC#aaaoo#...',
    '...#baaaaaa#CWWC#ooooo#...',
    '...#ooooooo#pCCp#bbbbbb#..',
    '..#yyyyyyyyy####yyyyyaaa#.',
    '..#aaaaaaaooooooaaaaaaao#.',
    '...#####################..',
    '...#oaaawwaawwwaawwtaao#..',
    '..#oaawwwwwwwwwwwwwwwtao#.',
    '..#aaww##wwwwwwwww##wwta#.',
    '..#awww#W#wwwwwww#W#wwwt#.',
    '..#awww###wwwwwww###wwwt#.',
    '..#awww###wwbmbww###wwwt#.',
    '.b#wwPPwwwwwbbbwwwwwPPwt#b',
    '..#twwwwwwbbwbwbbwwwwwts#.',
    '.b.#twwwwwwwwwwwwwwwwts#.b',
    '....##ttwwwwwwwwwwttt##...',
    '...#bo##rrrrrrrrrrr##o#...',
    '...#ob#B##RRRRrrr##Bl#w#..',
    '...#ob#BcB##mm###BcBl#w#..',
    '...#b#twt#BycBBByBBBl##...',
    '...#b#www#BBBBcBBBBBl#....',
    '....######BBlllllBBB#.....',
    '.......#ppp##...#ppp##....',
    '.......######...######....'
  ]
};
function sprite(ctx,name,x,y,size,blink=false){
  const rows=sprites[name],w=rows[0].length;
  for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length;i++){
    let k=rows[j][i];
    if(k==='.')continue;
    if(blink&&j>=13&&j<=16&&((i>=7&&i<=9)||(i>=17&&i<=19)))k=j===15?'#':'w';
    ctx.fillStyle=palette[k]||palette.b;ctx.fillRect(Math.round(x+(i-w/2)*size),Math.round(y+(j-rows.length/2)*size),size+.055,size+.055);
  }
}
function icon(el,name){
  el.width=el.height=16;sprite(el.getContext('2d'),name,8,8,1);
}
function box(x,y,w,h,c){
  g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
}
function glow(x,y,r,c){
  const gradient=g.createRadialGradient(x,y,0,x,y,r);
  gradient.addColorStop(0,c);gradient.addColorStop(1,c.startsWith('#')?c.slice(0,7)+'00':'rgba(255,222,106,0)');
  g.fillStyle=gradient;g.fillRect(x-r,y-r,r*2,r*2);
}
function star(x,y,s,c=cream){
  box(x-s,y-s*3,s*2,s*6,c);box(x-s*3,y-s,s*6,s*2,c);box(x-1.5*s,y-1.5*s,3*s,3*s,c);
}
function cat(x,y,size,dir,time,jump=0){
  const blink=time%3.6<.14;
  g.save();g.translate(Math.round(x),Math.round(y));g.scale(dir*size,size);
  const bob=jump?0:Math.sin(time*4)>.3?-1:0;
  const tip=Math.round(1.5*Math.sin(time*5));
  for(const [X,Y,W,L,col] of [[-15,-8,8,6,'#'],[-18,-11,6,8,'#'],[-20,-14+tip,6,7,'#'],[-14,-7,6,4,'a'],[-17,-10,4,6,'o'],[-19,-13+tip,4,5,'a'],[-19,-13+tip,4,3,'w']])
    g.fillStyle=palette[col],g.fillRect(X,Y,W,L);
  g.translate(0,bob);
  sprite(g,'cat',0,-14.5,1,blink);
  if(jump){
    g.fillStyle=dark;g.fillRect(10,-10,5,5);g.fillStyle='#fff5c6';g.fillRect(11,-9,3,3);
    g.fillStyle='#21102c';g.fillRect(-7,-2,6,3);g.fillStyle='#67405d';g.fillRect(-6,-2,4,2);
  }
  g.globalCompositeOperation='lighter';glow(1,-23,9,'rgba(255,222,106,.42)');
  g.restore();
}
function crystal(x,y,time,size=2){
  g.save();g.translate(x,y+Math.sin(time*3+x)*3);
  glow(0,0,size*18,'#39ffc978');g.scale(size,size);
  sprite(g,'gem',0,0,1);star(4,-4,.65);g.restore();
}
function platform(x,y,w,kind,zone=0,squish=0,deep=false){
  const z=zones[zone],slide=kind==='slide',crack=kind==='crack';
  const top=crack?'#e3a765':slide?'#76ffff':z.edge,brick=crack?'#97503d':slide?'#327695':z.rock;
  g.save();g.translate(Math.round(x-w/2),Math.round(y));w=Math.round(w);
  const h=deep?24:15;
  box(4,-2,w-8,h+8,dark);box(0,1,w,h+1,dark);
  box(3,2,w-6,h-2,'#422842');box(4,0,w-8,4,top);box(6,0,w*.33,2,cream);
  for(let i=4;i<w-5;i+=22){
    const L=Math.min(20,w-i-4);
    box(i,5,L,h-7,brick);box(i,6,L*.7,2,'#ffffff45');
    box(i,h-5,L*.65,3,'#230f394d');box(i+L*.4,8,3,2,'#220f3866');
    if(deep){
      const d=4+Math.floor((Math.sin(i*3.9)+1)*6);
      box(i,h,L,d,dark);box(i+3,h,L-6,d-3,'#452340');
    }
  }
  if(deep){
    for(const X of [12,w-25]){
      box(X-2,2,15,h+4,dark);box(X,3,11,h,'#86422b');box(X,3,11,4,'#ffa82e');box(X+3,10,5,5,'#ffdc68');
    }
    for(let i=0;i<3;i++)box(w/2-18+i*14,9,7,5,'#ffc850');
  }
  if(slide)for(const side of [-1,1]){
    g.save();g.translate(w*.5+side*21,0);g.scale(side,1);
    for(let i=0;i<5;i++)box(5-Math.abs(2-i)*2,5+i*2,5,2,'#a5ffff');g.restore();
  }
  if(crack)for(const f of [.29,.7]){
    const a=w*f;
    box(a,-2,4,7,dark);box(a-4,4,8,4,dark);box(a-5,7,4,6,dark);box(a-1,11,4,8,dark);
  }
  if(kind==='spring'){
    const cap=19-11*squish;
    for(let i=0;i<4;i++){
      const Y=-cap+i*cap/4;
      box(w/2-10+(i%2)*5,Y,16,4,'#6e2b17');box(w/2-9+(i%2)*5,Y,14,2,'#ffd541');
    }
    box(w/2-19,-cap-5,38,8,dark);box(w/2-17,-cap-4,34,5,'#f45226');box(w/2-16,-cap-4,32,2,'#ffee86');
  }
  if(kind==='spike')for(let i=7;i<w-5;i+=13){
    for(let j=0;j<6;j++){
      box(i-j-1,-18+j*3,j*2+3,3,'#6b183c');box(i-j,-17+j*3,j*2+1,2,j<2?'#fff7fa':'#ff8291');box(i-j,-17+j*3,2,3,'#fff0f0');
    }
  }
  g.restore();
}
function lava(y,t,width,height){
  if(y>height+80)return;
  const fog=g.createLinearGradient(0,y-128,0,y+8);
  fog.addColorStop(0,'#ff481900');fog.addColorStop(1,'#ff4819bc');
  box(0,y-128,width,146,fog);
  const fire=g.createLinearGradient(0,y-8,0,y+110);
  fire.addColorStop(0,'#ffbe1b');fire.addColorStop(.25,'#ff4a0d');fire.addColorStop(.68,'#c21829');fire.addColorStop(1,'#6b1020');
  for(let i=0;i<width;i+=6){
    const Y=y+3*Math.round(1.4*Math.sin(i*.033+t*2)+Math.sin(i*.068-t*4));
    box(i,Y,6,Math.max(1,height-Y),fire);box(i,Y,6,5,'#fff584');box(i,Y+5,6,5,'#ffbe10');
    if(Math.sin(i*.043+t*3)>.32)box(i,Y+13,6,4,'#ff8f16');
    if(Math.sin(i*.078+t*4)>.39)box(i,Y+26+4*Math.round(Math.sin(i*.02)),6,5,'#ff951b');
  }
  for(let i=1;i<23;i++){
    const v=(t*.8+i*.347)%1,X=(i*137.1)%width;
    if(v<.48){const Y=y-48*v*(.48-v)*6;
      box(X,Y,6,7,'#ff7c14');box(X,Y,4,4,'#fff68a')}
  }
}
// Small mine details below the solid ledges are scenery, never extra collision surfaces.
function trim(x,y,w,area,id){
  const left=x-w*.5;
  if(area===0){
    for(let i=0;i<3;i++){
      const X=left+9+i*(w-26)/2;
      box(X,y,9,5,'#321938');box(X+2,y,4,3,'#ca6440');
    }
  }else if(area===1||area===3){
    const ice=area===3;
    for(let i=0;i<5;i++){
      const len=3+Math.round((1+Math.sin(id*7+i*14))*(ice?3:2));
      const X=left+8+i*(w-18)/4;
      for(let j=0;j<len;j++){
        const width=Math.ceil((1-j/len)*5);
        box(X-width,y+3*j,width*2,3,ice?'#75d6ec':'#a652ee');
        box(X-width,y+3*j,width,3,ice?'#cefdff':'#eba3ff');
      }
    }
  }else if(area===2){
    for(let i=0;i<5;i++){
      const X=left+6+i*(w-12)/4,len=2+Math.floor(1.5*(1+Math.sin(i*5+id)));
      box(X,y,2,7*len,'#389953');
      for(let j=0;j<len;j++)box(X+(j%2?-4:1),y+5*j,5,4,j%2?'#74ca59':'#208477');
      if(i%2===0){box(X-1,y+7*len,5,5,'#f1f67e');glow(X,y+7*len,12,'#c5ff5680')}
    }
  }else{
    for(const s of [-1,1]){
      const X=x+s*(w*.5-12);
      box(X-6,y,12,8,'#683648');box(X-4,y,8,5,'#d59538');
      box(X-2,y+6,4,5,'#ffe477');
    }
  }
}

function summit(){
  const view=document.createElement('canvas');
  view.width=216;view.height=69;view.id='summit';view.setAttribute('aria-label','矿猫在晨光中回到了地面');
  const original=g;g=view.getContext('2d');
  for(const [i,col] of ['#7570ba','#9085cb','#c98fc4','#fcac89','#ffd67e','#ffedab'].entries())box(0,i*10,216,11,col);
  for(let i=-10;i<=10;i++){
    const w=Math.round(Math.sqrt(105-i*i));
    box(156-w,30+i,w*2,1,'#fff8c7');
  }
  for(let i=0;i<3;i++){
    for(let x=0;x<216;x+=2){
      const y=35+9*i+Math.round(6*Math.sin((x+23*i)*.06)+3*Math.cos(x*.157)+Math.sin(x*1.6));
      box(x,y,2,69-y,['#bd759d','#774d89','#433263'][i]);
    }
  }
  for(const x of [6,32,45,173,188,202,210]){
    const y=24+Math.floor(18*Math.abs(Math.sin(x*3)));
    box(x,y,2,65-y,'#221d40');
    for(let i=0;i<10;i++)box(x-i,y+i*2,2+i*2,3,'#272348');
  }
  box(0,61,216,8,'#2a1e3b');box(0,60,216,2,'#ffcc73');
  for(let i=0;i<216;i+=3)box(i,57+Math.round(2*Math.sin(i)),2,4,'#ffc469');
  cat(109,60,1.55,1,1);
  g=original;
  return view;
}
