'use strict';
const $=id=>document.getElementById(id),dialog=$('modal');
const wide=matchMedia('(pointer:fine)');
let W,H,S,bottom,mode='home',game,time=0,prev=0,lag=0,best=0,mute=false,audio,shake=0,notice=0;
let dust=[],keys=new Set(),touches=new Map();
try{best=Number(localStorage.mineCatBest)||0;mute=localStorage.mineCatMute==='yes'}catch{}
function resize(){
  W=C.clientWidth;H=C.clientHeight;
  const d=Math.min(devicePixelRatio||1,2);
  C.width=Math.round(W*d);C.height=Math.round(H*d);g.setTransform(d,0,0,d,0,0);g.imageSmoothingEnabled=false;
  S=Math.min(H/688,W/430);
  if(!wide.matches)$('guide').textContent='按住屏幕两侧';
  if(game&&dialog.open)field();
}
function clock(t){
  const two=n=>String(Math.floor(n)).padStart(2,'0');
  return two(t/60)+':'+two(t%60);
}
function sound(kind){
  if(mute||!window.AudioContext)return;
  audio??=new AudioContext();
  if(audio.state==='suspended')audio.resume();
  const at=audio.currentTime,source=audio.createOscillator(),gain=audio.createGain();
  const [from,to,length,level]=({spring:[145,915,.19,.065],gem:[1140,2040,.074,.053],hurt:[209,44,.28,.1],crack:[137,43,.15,.07],go:[295,664,.11,.07]})[kind]||[169,65,.082,.047];
  source.type=kind==='hurt'||kind==='crack'?'sawtooth':'triangle';
  source.frequency.setValueAtTime(from,at);source.frequency.exponentialRampToValueAtTime(to,at+length);
  gain.gain.setValueAtTime(level,at);gain.gain.exponentialRampToValueAtTime(.0001,at+length);
  source.connect(gain).connect(audio.destination);source.start(at);source.stop(at+length+.01);
}
function showSound(){
  icon($('sound').firstElementChild,mute?'mute':'sound');
  $('sound').setAttribute('aria-label',mute?'开启音效':'关闭音效');
}
function notify(kind,x,y){
  const gem=kind==='gem'||kind==='heart';
  const color=gem?(kind==='gem'?'#65ffec':'#ff7690'):kind==='hurt'?'#ff7738':kind==='spring'?'#ffdf52':zones[game.zone].edge;
  sound(gem?'gem':kind);
  if(kind==='hurt'){shake=.22;flash(game.reason+'  −1 ♥',1)}
  const count=kind==='hurt'?31:kind==='crack'?18:gem?12:7;
  for(let i=0;i<count;i++){
    dust.push({x,y,vx:(Math.random()-.5)*(gem?154:240),vy:Math.random()*175+34,ttl:.23+Math.random()*.32,color});
  }
}
function flash(msg,duration=1.3){$('tip').textContent=msg;notice=duration}
function clearMoves(){
  keys.clear();touches.clear();
  for(const id of ['left','right'])$(id).classList.remove('active');
}
function direction(){
  const values=[...touches.values()];
  const left=keys.has('ArrowLeft')||keys.has('KeyA')||values.includes(-1);
  const right=keys.has('ArrowRight')||keys.has('KeyD')||values.includes(1);
  for(const [id,down] of [['left',left],['right',right]])if($(id).classList.contains('active')!==down)$(id).classList.toggle('active',down);
  return Number(right)-Number(left);
}
function screen(next){
  mode=next;clearMoves();lag=0;
  $('app').dataset.screen=next;
  const home=mode==='home';
  for(const id of ['record','intro','info'])$(id).hidden=!home;
  for(const id of ['vitals','pause','hud'])$(id).hidden=home;
  $('best').textContent=best;
  if(home){$('cave').style.filter='';game=null}
}
function begin(){
  game=new Climb(Math.floor(Math.random()*4294967296),notify);
  bottom=-128;dust=[];shake=0;notice=0;
  screen('play');sound('go');updateHUD();
  flash('按住右侧起步 →',2.1);
  prev=performance.now();
}
function updateHUD(){
  $('gems').textContent=game.gems;
  $('depth').textContent=100-game.top;
  $('region').textContent=zones[game.zone].name;
  $('cave').style.filter='hue-rotate('+zones[game.zone].hue+'deg) brightness(.69)';
  $('hearts').replaceChildren();
  $('hearts').setAttribute('aria-label','剩余 '+game.hp+' 颗心');
  for(let i=0;i<3;i++){
    const c=document.createElement('canvas');c.className='icon';icon(c,'heart');
    if(i>=game.hp)c.style.filter='grayscale(1) brightness(.55)';
    $('hearts').append(c);
  }
}
function simulate(dt,d){
  const {hp,top,gems,zone}=game;
  game.tick(dt,d);
  if(game.hp!==hp||game.top!==top||game.gems!==gems)updateHUD();
  if(!top&&game.top)notice=0;
  if(game.zone!==zone)flash('进入 '+zones[game.zone].name);
  if(game.ended){
    best=Math.max(game.top,best);try{localStorage.mineCatBest=String(best)}catch{}
    popup('end');return;
  }
  const view=H/S,goal=Math.max(-128,game.top*stepHeight-view*.42,game.y-view*.56,game.lava-view*.15);
  bottom+=(goal-bottom)*(1-Math.exp(-dt*9));
  notice-=dt;shake=Math.max(0,shake-dt);
  for(const p of dust){p.ttl-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy-=530*dt}
  dust=dust.filter(p=>p.ttl>0);
}
function ambience(t,scroll,area){
  const hue=['#ffab43','#ff93ff','#afff97','#98ebff','#fff894'][area];
  const num=Math.min(146,Math.ceil(W*H/8000));
  for(let i=0;i<num;i++){
    const X=(i*197.31+13*Math.sin(t+i))%W,Y=H-((i*146.326+t*(13+i%27)-scroll*(.08+.03*(i%4)))%H+H)%H;
    const r=(i%3+1)*Math.min(1,H/650);
    g.globalAlpha=.58+.32*Math.sin(i+t*2.8);
    if(i%6===0)glow(X,Y,r*6,hue+'99');
    if(area===3)box(X,Y,3,3,'#dcfaff');
    else if(i%11===0)star(X,Y,r*.6,hue);
    else box(X,Y,r,r*1.55,hue);
  }
  g.globalAlpha=1;
}
function homeArt(){
  const u=Math.min(H,W*1.45),x=W/2,y=H*.598;
  ambience(time,0,0);
  const size=u/700;
  g.save();g.translate(x,y);g.scale(size,size);
  glow(0,-54,154,'#ff942b40');
  const spread=Math.min(244,W*.338/size);
  for(const s of [-1,1]){
    const px=spread*s,py=s<0?-47:-99;
    platform(px,py,94,s<0?'stone':'spring',0,0);
    if(s<0)crystal(px,py-36,time,2.5);
    star(px+s*27,py-48,1.6,'#fff4ae');
  }
  platform(0,0,190,'base',0,0,true);
  cat(7,0,4.5,1,time);
  g.restore();
  lava(H*.927,time,W,H);
}
function shaft(x,offset,height,side){
  for(let y=(offset%82)-82;y<height;y+=82){
    box(x-3,y,7,82,'#120c24');box(x-1,y,2,82,'#a86756');
    box(x-6,y,13,16,dark);box(x-4,y+1,9,12,'#a4756b');box(x-2,y+3,5,6,'#472638');
    box(x+side*6-2,y+7,6,3,'#56313e');
  }
}
function finishGate(x,y){
  glow(x,y-50,135,'#ffef84cb');
  box(x-36,y-66,72,66,'#ffc849');box(x-30,y-75,60,75,'#ffef91');box(x-23,y-81,46,81,'#fffee4');
  for(const s of [-1,1]){
    for(let i=1;i<6;i++)box(x+s*36-7,y-i*13,15,12,i%2?'#e0a670':'#ffc97c');
  }
  star(x,y-43,5,'#ff9e2d');
}
function field(){
  const t=game.time,height=H/S,width=W/S,base=height+bottom;
  const area=game.zone;
  const tint=['#491130','#32145e','#0c4843','#164679','#ac5935'][area];
  g.save();g.translate(W/2+(shake?Math.sin(t*128)*shake*32:0),0);g.scale(S,S);
  const wash=g.createLinearGradient(-236,0,236,0);
  wash.addColorStop(0,'#100d2e00');wash.addColorStop(.16,'#100d2e80');wash.addColorStop(.84,'#100d2e80');wash.addColorStop(1,'#100d2e00');
  box(-236,0,472,height,wash);
  glow(0,height*.69,360,tint+'88');
  for(const s of [-1,1])shaft(209*s,bottom*.82,height,s);
  for(let i=0;i<23;i++){
    const x=(i*139%390)-195,y=((bottom*.41+i*93)%(height+200))-100;
    if(area===1)star(x,y,1.25,'#dd9dff');
    if(area===2){
      glow(x,y,17,'#98ff6488');box(x-1,y-6,3,9,'#95ff83');box(x-4,y-7,9,4,'#eaff9b');
    }
    if(area===3){box(x,y,2,9,'#94deff');box(x-3,y+3,8,2,'#94deff')}
    if(area===4){glow(x,y,20,'#ffbf3599');star(x,y,1.8)}
  }
  for(const p of game.ledges){
    const y=base-p.y;
    if(y< -60||y>height+75)continue;
    g.globalAlpha=bound((y/height-.14)*9,0,1);
    const x=game.at(p),hit=p.hit<0?1:t-p.hit;
    if(p.broken){
      if(hit<.5)for(let i=-2;i<=2;i++){
        box(x+i*19+hit*31*i,y+hit*hit*520+Math.abs(i)*5,14,9,'#b06542');
      }
      continue;
    }
    if(p.i===100)finishGate(x,y);
    if(p.type==='base'&&p.i>0&&p.i!==100){
      glow(x,y-2,67,'#ffbd4b77');
      box(x-4,y+21,8,9,'#ffbc42');
    }
    if(p.item==='gem')crystal(x,y-43,t);
    if(p.item==='heart'){
      glow(x,y-43,30,'#ff437698');sprite(g,'heart',x,y-43+Math.sin(t*3)*3,2);
    }
    const wall=Math.min(4,Math.floor(p.i/20)),floorY=y+Math.max(0,1-hit*8)*4;
    if(p.type==='stone')trim(x,floorY+17,p.w,wall,p.i);
    platform(x,floorY,p.w,p.type,wall,Math.max(0,1-hit*6),p.type==='base');
  }
  for(const p of dust){g.globalAlpha=bound(p.ttl*3,0,1);box(p.x,base-p.y,4,4,p.color)}
  g.globalAlpha=1;
  const y=base-game.y;
  if(!game.safety||Math.floor(t*13)%3!==0){
    glow(game.x,y-21,49,'#ffa32968');
    cat(game.x,y,1.55,game.facing,t,game.vy);
  }
  g.restore();
  ambience(t,bottom,area);
  lava((base-game.lava)*S,t,W,H);
  const stamp=clock(t);
  if($('clock').textContent!==stamp)$('clock').textContent=stamp;
  $('tip').style.opacity=notice>0?'1':'0';
  $('clock').style.visibility=notice>0?'hidden':'visible';
}
function loop(now){
  if(dialog.open&&mode!=='help'&&prev>0){prev=now;requestAnimationFrame(loop);return}
  g.clearRect(0,0,W,H);
  const dt=Math.min(.085,Math.max(0,(now-prev)*.001));prev=now;
  if(mode==='play'){
    lag+=dt;
    const dir=direction();
    while(lag>=1/120&&mode==='play'){lag-=1/120;simulate(1/120,dir)}
  }
  if(game)field();
  else{time+=dt;homeArt()}
  requestAnimationFrame(loop);
}
function popup(action){
  clearMoves();mode=action;
  const help=action==='help',won=game?.top===100;
  $('rules').hidden=!help;$('result').hidden=help;$('back').hidden=help;
  $('heading').textContent=help?'怎么玩':action==='pause'?'休息一下':won?'回到地面啦！':'逃生失败';
  $('accept').textContent=help?'知道了':action==='pause'?'继续攀登':'再来一局';
  if(!help){
    const title=won?'穿越全部五个矿区':action==='pause'?zones[game.zone].name:game.reason+'，爱心用完了';
    $('result').innerHTML=title+'<strong>已攀登 '+game.top+' 层</strong><p>宝石 × '+game.gems+'　用时 '+clock(game.time)+'</p>';
  }
  if(action==='end'&&won)$('result').prepend(summit());
  dialog.showModal();
}
function respond(home=false){
  dialog.close();
  if(home||mode==='help')screen('home');
  else if(mode==='end')begin();
  else{mode='play';prev=performance.now()}
}
$('play').onclick=begin;
$('info').onclick=()=>popup('help');
$('sound').onclick=()=>{
  mute=!mute;showSound();sound('go');
  try{localStorage.mineCatMute=mute?'yes':'no'}catch{}
};
$('pause').onclick=()=>popup('pause');
$('accept').onclick=()=>respond();
$('back').onclick=()=>respond(true);
dialog.oncancel=e=>{e.preventDefault();respond(mode==='end')};
function pointer(e){
  const side=e.target.id==='left'?-1:e.target.id==='right'?1:e.clientX<W*.5?-1:1;
  touches.set(e.pointerId,side);
}
$('app').onpointerdown=e=>{
  if(mode!=='play'||e.button!==0||e.target.closest('header,dialog'))return;
  if(e.target.id!=='left'&&e.target.id!=='right'&&e.target.closest('button'))return;
  e.target.setPointerCapture(e.pointerId);pointer(e);
};
$('app').onpointermove=e=>{if(touches.has(e.pointerId))pointer(e)};
$('app').onpointerup=$('app').onpointercancel=e=>touches.delete(e.pointerId);
window.onkeydown=e=>{
  if(e.repeat||dialog.open)return;
  if(mode==='home'&&['Space','Enter'].includes(e.code)&&!e.target.closest('button')){e.preventDefault();begin();return}
  if(mode!=='play')return;
  if(['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code)){keys.add(e.code);e.preventDefault()}
  if(['Escape','KeyP','Space'].includes(e.code)){e.preventDefault();popup('pause')}
};
window.onkeyup=e=>keys.delete(e.code);
function suspend(){if(mode==='play')popup('pause')}
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});
window.addEventListener('blur',suspend);
window.addEventListener('resize',resize);
for(const el of document.querySelectorAll('[data-sprite]'))icon(el,el.dataset.sprite);
for(const [kind,label] of [['spring','弹簧跳两层'],['crack','踩后碎裂'],['slide','左右移动'],['spike','尖刺扣心'],['gem','拾取宝石'],['heart','补一颗心']]){
  const span=document.createElement('span'),img=document.createElement('canvas');
  img.width=46;img.height=34;const ctx=img.getContext('2d');
  if(kind==='gem'||kind==='heart')sprite(ctx,kind,23,17,2);
  else{
    const original=g;g=ctx;g.scale(.74,.74);platform(31,26,58,kind);g=original;
  }
  span.append(img,label);$('legend').append(span);
}
resize();showSound();screen('home');requestAnimationFrame(loop);
