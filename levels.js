'use strict';
const zones=[
  {name:'熔火矿井',hue:0,edge:'#ffbb67',rock:'#ad625a'},
  {name:'紫晶裂谷',hue:-31,edge:'#ebacff',rock:'#8665bc'},
  {name:'萤光菌林',hue:-112,edge:'#98ffc2',rock:'#2e967d'},
  {name:'寒霜冰窟',hue:-64,edge:'#bcfaff',rock:'#528cca'},
  {name:'晨曦遗迹',hue:58,edge:'#ffe977',rock:'#c18b4f'}
];
const stepHeight=84,halfWidth=209,gravity=1590,velocity=595,runSpeed=251;
const bound=(x,a,b)=>Math.min(b,Math.max(a,x));
function route(seed){
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const path=[];
  let x=0,dir=1;
  for(let i=0;i<=100;i++){
    const area=Math.floor(i/20),k=i%20;
    if(i){
      // A spring skips the next ledge. Turn the path back over its launch point.
      if(path[i-2]?.type==='spring')dir=-dir;
      else if(i>2&&random()<.4)dir=-dir;
      const distance=i<=2?90:70+Math.floor(random()*39);
      if(path[i-2]?.type!=='spring'&&Math.abs(x+dir*distance)>147)dir=-dir;
      x=bound(x+distance*dir,-147,147);
    }
    let type='stone';
    if(i===0||k===0)type='base';
    else if(k===4||k===14)type='spring';
    else if(k===9||k===17&&area>0)type='crack';
    else if(area>0&&(k===2||k===12||k===19))type='slide';
    else if(area>1&&k===6)type='spring';
    const amp=type==='slide'?22:0;
    const w=type==='base'?126:104-area*6+Math.floor(random()*9);
    const item=i>0&&i<100?(k===11?'heart':i%3===1||k===0?'gem':''):'';
    path.push({i,x,y:i*stepHeight,type,w,amp,phase:random()*6,item,broken:0,hit:-1});
  }
  const hazards=[];
  for(let i=6;i<98;i++){
    const p=path[i],side=p.x<=0?1:-1;
    if(i%5!==2||Math.abs(p.x)<36||path[i-1].type==='spring')continue;
    hazards.push({i,x:side*139,y:p.y,w:74,type:'spike',amp:0,broken:0,hit:-1});
  }
  return {path,hazards};
}
class Climb{
  constructor(seed,notify){
    const {path,hazards}=route(seed);
    this.path=path;this.ledges=[...path,...hazards];this.notify=notify;
    this.x=0;this.y=0;this.vx=0;this.vy=velocity;this.facing=1;
    this.time=0;this.top=0;this.lava=-98;this.hp=3;this.gems=0;
    this.safety=0;this.zone=0;this.ended=false;this.reason='';
  }
  at(p){return p.x+(p.amp?p.amp*Math.sin(p.phase+this.time*2.45):0)}
  damage(reason){
    if(this.safety<=0){
      this.hp--;this.safety=1.55;this.reason=reason;this.notify('hurt',this.x,this.y);
      if(this.hp===0){this.ended=true;return}
    }
    const safe=this.path[this.top];
    this.lava=this.top*stepHeight-164;
    this.x=this.at(safe);this.y=safe.y;this.vx=0;this.vy=safe.type==='spring'?839:velocity;safe.broken=0;
  }
  tick(dt,direction){
    if(this.ended)return;
    this.time+=dt;this.safety=Math.max(0,this.safety-dt);
    const target=direction*runSpeed;
    const accel=dt*(direction?2640:3360);
    this.vx+=bound(target-this.vx,-accel,accel);
    this.x=bound(this.x+this.vx*dt,-halfWidth+14,halfWidth-14);
    if(direction)this.facing=direction;
    const before=this.y;
    this.y+=this.vy*dt-gravity*dt*dt/2;this.vy-=gravity*dt;
    const speed=this.time<2?0:32+this.zone*7;
    this.lava=Math.max(this.lava+speed*dt,this.top*stepHeight-287);
    if(this.y<=this.lava){this.damage('被岩浆追上了');return}
    for(const p of this.ledges){
      if(p.broken||Math.abs(this.y-p.y)>120)continue;
      const dx=Math.abs(this.x-this.at(p));
      if(p.item&&dx<26&&Math.abs(this.y+18-(p.y+43))<27){
        if(p.item==='gem')this.gems++;
        else if(this.hp<3)this.hp++;
        else this.gems+=3;
        this.notify(p.item,this.at(p),p.y+43);p.item='';
      }
      if(this.vy>0||before<p.y||this.y>p.y||dx>p.w/2+9)continue;
      if(p.type==='spike'){this.damage('踩到了尖刺');return}
      this.y=p.y;
      this.top=Math.max(p.i,this.top);
      this.zone=Math.min(4,Math.floor(this.top/20));
      if(p.i===100){this.ended=true;this.notify('win',this.x,this.y);return}
      this.vy=p.type==='spring'?839:velocity;
      p.hit=this.time;
      if(p.type==='crack')p.broken=this.time;
      this.notify(p.type,this.x,this.y);
      break;
    }
  }
}
