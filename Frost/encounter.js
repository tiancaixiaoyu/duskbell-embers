// One clock for articulated movement, impact, and feedback in both battle views.
function winterCourt(art,notify=()=>{}){
 const tau=2*Math.PI,{sin,cos,exp}=Math,cl=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=cl(x);return x*x*(3-2*x)};
 const frac=x=>x-Math.floor(x),dice=i=>frac(sin(11.613*i+4.897)*1435.7057);
 const rig=passRigs(art),delay=[.364,.519,.641,.18];
 let shots=[],stamp=0,layout=[],positions=[],now=0,heat=0,box=null,shake=[0,0];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let lastLife=Infinity;
 // Combat resolves immediately. Delay only the visible damage until contact.
 function visibleLife(life,cap){
  const pending=shots.reduce((n,a)=>n+(!a.done&&a.role>=0?a.damage:0),0);
  return lastLife=Math.min(lastLife,cap,life+pending)
 }
 function reset(){lastLife=Infinity;shots=[];stamp=0;layout=[];positions=[];shake=[0,0]}
 function add(t,role,name,damage=0,heal=0){
  const a={t,role,name,damage,heal,seed:++stamp,hit:role<0?.375:delay[role],done:false};
  shots.push(a);return a
 }
 function boxFor(w,h){
  const unit=Math.min(w/1660,h/900);
  return {x:(w-unit*1660)*.5,y:(h-unit*900)*.475,w:unit*1660,h:unit*900,u:unit,W:w,H:h}
 }
 function backdrop(c,b){
  const {W,H}=b,im=art.stairs;
  c.fillStyle='#0b1014';c.fillRect(0,0,W,H);
  if(!im?.naturalWidth)return;
  const w=b.w,h=w*941/1672,y=b.y+b.h*.5-h*.5;
  c.drawImage(im,b.x,y,w,h);
  // Preserve the full field across ultrawide and portrait viewports.
  for(const side of [-1,1]){
   const X=side<0?b.x:b.x+w;
   if(b.x>0){
    const pad=b.x+1,strip=w*.079;
    c.drawImage(im,side<0?0:im.width-6,0,6,im.height,side<0?0:X-.5,y,pad,h);
    const f=c.createLinearGradient(X+side*pad,0,X-side*strip,0);
    f.addColorStop(0,'#090c10');f.addColorStop(pad/(strip+pad),'#0c1015d4');f.addColorStop(1,'#0c101500');
    c.fillStyle=f;c.fillRect(side<0?0:X-strip,y,pad+strip,h)
   }
   if(y>0||y+h<H){
    const Y=side<0?y:y+h,grad=c.createLinearGradient(0,Y,0,Y-side*h*.142);
    grad.addColorStop(0,'#0b1014');grad.addColorStop(1,'#0b101400');
    c.fillStyle=grad;c.fillRect(0,side<0?Y-1:Y-h*.145,W,h*.145+2)
   }
  }
 }
 function map(p){return [box.x+(p[0]+shake[0])*box.u,box.y+(p[1]+shake[1])*box.u]}
 function socket(i,k='torso'){
  let p=layout[i]||rig.pose(0,0,[],true)[i];return map(p[k])
 }
 function prepare(b,t,factor){
  box=b;now=t;heat=factor;
  shots=shots.filter(a=>now-a.t<1.78);
  layout=rig.pose(now,heat,shots,reduced);
  shake=[0,0];
  for(let a of shots){
   const f=t-a.t-a.hit;
   if(a.role===0&&t-a.t>.189&&t-a.t<.536){
    a.trace??=[];
    a.trace.push({time:t,tip:layout[0].tip,hand:layout[0].hand});
    while(a.trace.length>1&&t-a.trace[0].time>.098)a.trace.shift()
   }
   if(f>=0&&!a.done){
    a.done=true;
    a.touch=a.role===-1?[layout[0].torso[0]+49,layout[0].torso[1]-36]:a.role===3||a.heal&&!a.damage?layout[0].torso:layout[3].hand;
    notify(a)
   }
   if(f<0||f>.26||!a.damage||reduced)continue;
   const d=exp(-f*15)*(a.role===0?4.1:a.role===-1?3.3:2.1);
   shake[0]+=d*sin(f*84);shake[1]-=d*.7*cos(f*81)
  }
  for(let j=0;j<3;j++){
   let pos=socket(j),min=Math.min(30,b.W*.076);
   if(b.W<710){
    pos[0]=[.317,.177,.058][j]*b.W;
    pos[1]=box.y+box.h*[.674,.467,.701][j]
   }
   positions[j]=[Math.round(Math.max(min,pos[0])),Math.round(pos[1])]
  }
 }
 function drawActor(c,p){
  rig.draw(c,p);
  if(reduced)return;
  for(const ev of shots){
   const f=now-ev.t-ev.hit;
   if(f<0||f>.24||!ev.damage)continue;
   if((p.i===3&&ev.role>=0)||(p.i===0&&ev.role===-1)){
    c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.146*exp(-17*f);
    rig.draw(c,p);c.restore()
   }
  }
 }
 function shadow(c,p){
  const x=p.xy[0],y=p.xy[1],k=p.i===3?1.29:p.i===0?1:.63;
  c.save();c.translate(x,y-4);c.scale(k,k*.132);
  const g=c.createRadialGradient(0,0,0,0,0,221);g.addColorStop(0,'#030507d5');g.addColorStop(.53,'#05060794');g.addColorStop(1,'#00000000');
  c.fillStyle=g;c.fillRect(-221,-221,442,442);c.restore()
 }
 function segment(c,p,q,col,r=2){
  c.strokeStyle=col;c.lineWidth=r;c.beginPath();c.moveTo(...p);c.lineTo(...q);c.stroke()
 }
 function glow(c,pt,r,col,intensity){battleArts.light(c,pt[0],pt[1],r,col,intensity)}
 function motes(c,p,f,r,col){
  c.save();c.globalAlpha*=cl(sin(f*Math.PI));
  for(let i=0;i<31;i++){
   const u=frac(f*.82+dice(i)),a=dice(i+84)*tau+f*3.1;
   const x=p[0]+cos(a)*r*(1-u),y=p[1]+sin(a)*.59*r*(1-u)-f*36;
   glow(c,[x,y],(i%6)+3,col,.85)
  }c.restore()
 }
 function windup(c,a,d){
  const i=a.role,p=layout[i],f=cl(d/a.hit);
  if(i===0&&d<.453){
   let z=cl(d/.37),l=p.hand,r=p.tip;
   glow(c,l,58,'#ffa63e',sin(z*2.7)*.44);
   for(let j=0;j<10;j++){
    const h=cl(1.4*z-j*.069),x=l[0]+(r[0]-l[0])*h,y=l[1]+(r[1]-l[1])*h;
    glow(c,[x,y],21-j,'#ffe3a2',.4-j*.034);
   }
   segment(c,l,r,'#fff7c4c9',2);
   if(a.trace?.length>1){
    const stroke=a.trace;
    for(let n=1;n<stroke.length;n++){
     const prev=stroke[n-1],v=stroke[n],weight=cl(1-(now-prev.time)/.1);
     c.save();c.globalAlpha*=weight*cl((.45-d)*10);
     c.beginPath();c.moveTo(...prev.tip);c.lineTo(...v.tip);c.lineTo(...v.hand);c.lineTo(...prev.hand);c.closePath();
     c.fillStyle='#ffd08d41';c.fill();
     segment(c,prev.tip,v.tip,'#fff0be',2.9);c.restore()
    }
   }
  }
  if(i===1&&d<.41){
   const col='#acdfff';
   glow(c,p.tip,44,col,sin(f*Math.PI)*.72);
   motes(c,p.hand,cl(d/.39),81,col)
  }
  if(i===2&&d<.84){
   const v=cl(d/.84),palm=p.hand;
   glow(c,p.tip,138,'#ffb342',.68*sin(v*Math.PI));
   glow(c,palm,92,'#ffcf6a',.79*sin(v*Math.PI));
   motes(c,p.tip,v,110,'#ffda79');
   c.save();c.translate(p.xy[0],p.xy[1]-7);c.scale(1,.207);
   c.globalAlpha*=sin(Math.PI*v)*.71;
   for(let j=0;j<2;j++){
    c.rotate((j?-.87:1)*v*2);c.strokeStyle='#f4cd82';c.lineWidth=2;
    c.beginPath();c.arc(0,0,87+j*24,0,tau);c.stroke();
    for(let n=0;n<8;n++){c.rotate(tau/8);segment(c,[87,0],[111,0],'#ffe490',3);segment(c,[87,0],[64,64],'#f5c465b5',1.5)}
   }c.restore()
  }
 }
 function impact(c,a,f){
  if(!a.damage||f<0||f>.696)return;
  const ice=a.role===1||a.role===-1,[x,y]=a.touch,u=cl(f/.696);
  const shot=ice?'#98dcff':'#ffad54';
  // Detached chips keep their original trajectory. The hot mark stays on the moving scales.
  if(a.role>=0&&f<.455){
   const p=layout[3],lift=p.recoil;
   const gx=p.hand[0]+33+lift*5,gy=p.hand[1]+15+lift*9,fade=(1-f/.455)**1.7;
   glow(c,[gx,gy],102,shot,.52*fade);glow(c,[gx-5,gy-4],38,'#fff6d9',.62*fade);
   c.save();c.translate(gx,gy);c.rotate(p.pitch+(ice?.03:-.78));c.globalAlpha=fade;
   for(let n=0;n<(ice?7:2);n++){
    if(ice)c.rotate(2.38);
    const len=ice?14+22*dice(n+11):63-n*23;
    let x0=ice?0:-len,y0=n*2;
    for(let k=1;k<=9;k++){
     const x1=(ice?0:-len)+(ice?1:2)*k*len/9,y1=8*n+(dice(k+13*n)-.5)*(ice?12:6);
     segment(c,[x0,y0],[x1,y1],shot+'88',6);
     segment(c,[x0,y0],[x1,y1],'#fff7df',1.9);
     x0=x1;y0=y1
    }
   }
   c.restore()
  }
  glow(c,[x,y],144,shot,.62*exp(-f*9));glow(c,[x,y],44,'#fff9e7',.81*exp(-f*13));
  c.save();c.globalAlpha=1-u**1.4;
  for(let j=0;j<(ice?49:70);j++){
   const ang=dice(j+17*a.seed)*tau,r=(.32+dice(j+31))*(ice?409:545),vel=r*cos(ang),lift=r*sin(ang)*.77-133;
   const vx=vel*(1-Math.exp(-2.15*f))/2.15,vy=lift*f+550*f*f;
   let px=x+vx,py=y+vy;
   if(ice&&j%3){
    c.save();c.translate(px,py);c.rotate(ang+f*(j-18));const b=(1-u)*(2+dice(j*3)*4.8);
    c.beginPath();c.moveTo(0,-b*1.8);c.lineTo(b*.61,0);c.lineTo(0,b);c.lineTo(-b*.5,0);c.closePath();
    c.fillStyle=j%2?'#84d4f199':'#e1f8ffbc';c.fill();c.restore()
   }else{
    segment(c,[px,py],[px-vel*.022*(1-u),py-(lift+1100*f)*.022*(1-u)],j%4?shot:'#ffedd2',.52+dice(j+4)*1.9)
   }
  }
  c.restore()
 }
 function actions(c){
  for(const a of shots){
   let d=now-a.t,f=d-a.hit;
   windup(c,a,d);
   const i=a.role,healing=a.heal&&!a.damage,miss=!a.heal&&!a.damage;
   const start=i<0?.197:i===1?.325:i===0?.226:i===2?.38:0;
   if(d>=start){
    if(!a.source)a.source=i<0?layout[3].tip:i===3?[layout[0].xy[0],655]:i===0?layout[0].tip:i===2?layout[2].hand:layout[1].tip;
    const end=i<0?[layout[0].torso[0]+44,layout[0].torso[1]-38]:healing?layout[0].torso:layout[3].hand;
    const dest=miss?[end[0],end[1]-135]:end;
    if(f<0||!a.target)a.target=dest;else if(a.touch&&!miss)a.target=a.touch;
    const progress=(d-start)/Math.max(.01,a.hit-start)*(healing?.46:i<0?.219:.341);
    if(a.name!=='斩击'&&progress<1&&(!miss||progress<.35)){
     const from=i<0?layout[3].tip:i===0?layout[0].hand:i===2?layout[2].hand:a.source;
     battleArts.play(c,a.name,from,healing?end:a.target,800,progress)
    }
   }
   if(f>=0){
    impact(c,a,f);
    if(f<.91){
     const words=a.damage?'−'+a.damage:a.heal?'+'+a.heal:'未命中';
     let [x,y]=a.touch;
     if(a.role>=0&&a.damage){x+=i===1?114:50;y=Math.max(258,y-(i===1?105:74))}
     c.save();c.globalCompositeOperation='source-over';c.globalAlpha=Math.min(1,4*(.91-f));
     c.font='bold '+Math.round(Math.max(19/box.u,38)*(1+.18*sin(Math.PI*cl(f*3.6))))+'px Georgia, SimSun';
     c.textAlign='center';c.lineJoin='round';c.lineWidth=5;c.strokeStyle='#160f0c';c.fillStyle=a.heal&&!a.damage?'#ffe28e':i<0?'#ffb6a1':'#fff1d0';
     y-=75+f*81;c.strokeText(words,x,y);c.fillText(words,x,y);c.restore()
    }
   }
  }
 }
 function render(c){
  c.save();c.translate(box.x+shake[0]*box.u,box.y+shake[1]*box.u);c.scale(box.u,box.u);
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='low';
  for(let p of layout)shadow(c,p);
  for(let j of [3,2,1,0])drawActor(c,layout[j]);
  c.globalCompositeOperation='lighter';
  const dragon=layout[3];
  glow(c,dragon.hand,20,'#86cdff',.44+.1*cos(now*4));
  glow(c,dragon.tip,45+53*heat,'#5dbbff',.3*heat**2);
  glow(c,layout[2].tip,64,'#ff9c35',.48+.11*sin(now*8));
  for(let j=0;j<39;j++){
   const u=frac(now*(.49+dice(j)*.16)+dice(j+7)),s=sin(u*Math.PI);
   const p=[dragon.tip[0]-(45+103*dice(j+102))*u,dragon.tip[1]+(dice(j+38)-.4)*68*u-23*u**2];
   glow(c,p,15+48*u,'#accee8',s*(.025+.045*heat**4))
  }
  actions(c);c.restore()
 }
 return {reset,add,visibleLife,travelling:()=>shots.some(a=>a.damage&&!a.done),boxFor,backdrop,prepare,render,socket,mark:j=>positions[j],casting:i=>shots.some(a=>a.role===i&&now-a.t<delay[i]+.224),bones:()=>layout}
}
