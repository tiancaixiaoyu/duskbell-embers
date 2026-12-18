/* Each record selects a trajectory, a spectrum and a pattern count. Combat owns all hit, status and cooldown decisions. */
const battleArts=(()=>{
const styles={};
const table=`
斩击 edge ffe0a0 1
贯穿 lance c8a1ff 3
火炮打击 shell ff984f 3
刺击 lance e34461 1
涤荡之潮 surge 8adffc 4
新生 bloom fbecc3 5
黑洞 eclipse 9d78f3 4
大地震颤 quake e2a56f 5
无双斩 edge f6c77c 3
碾碎 quake bcd2ee 4
恐惧梦境 eclipse b682ca 5
蚀骨打击 smash b3d674 2
圣盾打击 crest fff4bf 3
撕裂 rake d55543 3
箭雨 rain e5dfbb 9
吸精夺魄 drain b355f2 5
冻结吐息 breath 82cff7 7
横扫 sweep e4a56f 2
混合药剂 shell a9e550 4
光剑曼舞 edge fff4ce 5
狂热之枪 lance f5a860 3
升龙斩 edge f8b67f 2
龙吼掌 surge ffd075 3
嘲讽 crest da945b 4
裂魄斩 edge 9982cc 4
暴风雨 rain 8cb6dc 11
驱雷策电 bolt 9bb5ff 4
奔腾 lance ceab79 4
涤荡之焰 surge ffa652 5
幽影刺击 lance 9d88b9 2
爆头 shot f79c78 1
重生 bloom f3d393 4
黑暗契约 eclipse 944eaa 3
信仰之符 crest efdf94 5
盛宴 drain d94748 6
波澜剑击 sweep 93c4f7 3
践踏 quake cabd9c 3
恶魔降临 eclipse ef5743 2
狂暴 rake e99872 5
精准射击 arrow f7deac 2
吐息 breath cceaff 5
投掷 lance efc994 1
连斩 edge ffc187 2
点穴 smash e0a6d4 1
正义美德 crest e5d090 2
愤怒回旋 sweep f97848 4
召唤 eclipse a6cda8 6
碎脊锤 smash f2bd72 4
撕裂之爪 rake f3d7aa 4
钉足箭 arrow 8ac8b7 2
瞄准射击 arrow b1c7ed 1
反击 crest bdcfee 1
刺伤 lance f29988 2
圣光术 bloom fff0ae 3
召唤陨石 meteor ff7947 3
闪电链 bolt cef4ff 3
狂暴投掷 lance ef9068 4
竖劈 chop f7dbac 2
毒蛇踢 sweep 9eb34e 1
猛击 smash e8ac80 3
毒箭齐发 rain 95c85d 5
圣疗术 crest f8f8b2 4
毒刃 edge acdb6b 1
冲锋 lance cccab5 2
生命虹吸 drain ec6589 3
炎爆术 shell ff6733 2
坏死斩击 chop 98c37b 1
照明射击 arrow fff6b4 3
组合铁拳 smash ccdae9 5
野性投掷 lance ffcd79 3
猛虎拳 rake f2b345 2
锋芒乍现 edge fff5db 2
盾击 crest d7c18e 1
庇护 crest b3dece 3
死亡拥抱 eclipse b094c8 2
冰霜迸裂 crystal 87d7ff 8
毒箭 arrow 9bdb63 1
背刺 rake f37073 1
双枪连射 shot ffbc5a 2
生命转移 drain 81e8d2 4
组合拳 smash deac6e 2
重拳 smash ffd290 1
拳击 smash e4c093 1
偷袭 lance d7b2a3 1
射击 arrow d7edff 1
治疗 bloom ffcc72 2
法力飞弹 orb 928dff 3
黑火药 shot f3a36d 1
龙息 breath 9cdcff 6
进食 bloom b2d280 1`;
for(let s of table.trim().split('\n')){
 const [name,kind,color,n]=s.split(' ');styles[name]={kind,color:'#'+color,n:Number(n)}
}
const clip=x=>Math.min(1,Math.max(0,x)),{cos,sin,PI}=Math,tau=2*PI;
const fract=x=>x-Math.floor(x),rand=n=>fract(sin(n*231.758+5.2)*15735.31);
const lights=new Map();
function light(c,x,y,r,color,power){
 if(power<=0||!r)return;
 let tile=lights.get(color);
 if(!tile){
  tile=document.createElement('canvas');tile.width=tile.height=128;
  const g=tile.getContext('2d'),a=g.createRadialGradient(64,64,0,64,64,64);
  a.addColorStop(0,color);a.addColorStop(.32,color+'70');a.addColorStop(1,color+'00');
  g.fillStyle=a;g.fillRect(0,0,128,128);lights.set(color,tile)
 }
 const prev=c.globalAlpha;c.globalAlpha=prev*clip(power);c.drawImage(tile,x-r,y-r,r*2,r*2);c.globalAlpha=prev
}
function line(c,x,y,X,Y,w,col){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
function sparks(c,x,y,k,col,f,n,spread=1,drift=0){
 if(f<0||f>=1)return;
 c.save();c.globalAlpha*=1-f*f;
 for(let j=0;j<n;j++){
  const a=rand(j+3)*tau,l=k*(.34+rand(j+18)*1.26)*spread,dx=cos(a)*l+drift*k,dy=sin(a)*l*.76;
  const z=rand(j+92)+.5,f1=1-(1-f)**2,r=f1*.27,A=x+dx*r,B=y+dy*r+.26*k*f*f;
  line(c,A,B,A-dx*(.028*(1-f)+.006),B-(dy+1.31*k*f)*.02,Math.max(.72,k*.003*z),j%5?col:'#fff7cd')
 }
 c.restore()
}
function ring(c,x,y,r,col,w=1,a=1){
 if(r<=0)return;c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.ellipse(x,y,r,r*a,0,0,tau);c.stroke()
}
function play(c,s,p,q,k,f){
 if(f<0||f>1)return;
 const [x,y]=p,[X,Y]=q,dx=X-x,dy=Y-y,{kind,color,n}=styles[s]||styles['拳击'];
 const ang=Math.atan2(dy,dx),u=clip(f/.36),v=clip((f-.34)/.66),alpha=1-v**1.35;
 c.save();c.lineCap='round';c.globalCompositeOperation='lighter';c.globalAlpha=alpha;
 light(c,x,y,k*.118,color,.47*(1-u));
 if(kind==='breath'){
  const a=clip(f/.22),b=clip((f-.18)/.82);
  for(let l=0;l<n+2;l++){
   c.beginPath();let head=Math.max(0,(f-.58)*2.4);
   for(let i=0;i<=30;i++){
    const z=head+(a-head)*i/30,r=Math.sin(z*14-f*11+l*4.2),w=k*(.001+.028*z);
    const A=x+dx*z, B=y+dy*z+w*(r*.47+cos(l*2.4)*1.31);
    if(i)c.lineTo(A,B);else c.moveTo(A,B)
   }
   c.strokeStyle=color+'58';c.lineWidth=1.4;c.stroke()
  }
  light(c,x,y,k*(.103+.05*a),color,.88*(1-b));
  for(let i=0;i<155;i++){
   const r=rand(9+i),z=fract(rand(i)*.72+f*(1.85+r*.56)),w=(.003+.078*z)*k;
   if(z>a||z<(f-.62)*2.5)continue;
   const xx=x+dx*z,yy=y+dy*z+(rand(i+400)-.5)*2*w+sin(11*z+f*18)*w*.16;
   if(i%4)light(c,xx,yy,k*(.02+.059*z),color,.075+.095*r);
   else line(c,xx,yy,xx-dx*.028,yy-dy*.028-r*5,1.4,color+'bf')
  }
  light(c,X,Y,k*.203,color,.55*sin(v*PI));sparks(c,X,Y,k,color,(f-.19)/.81,91,.91,-.32)
 }else if(kind==='bloom'){
  for(let j=0;j<n+1;j++){
   c.beginPath();
   for(let i=0;i<43;i++){
    let a=clip(f*1.9-i/92),h=sin(PI*a);
    let x1=x+a*dx+k*h*.04*sin(6*a+j*5),y1=y+dy*a-h*k*(.08+j*.032)+sin(a*12+j)*k*.017*h;
    if(i===0)c.moveTo(x1,y1);else c.lineTo(x1,y1);
    if(i%13===0)light(c,x1,y1,k*.025,color,.65)
   }
   c.strokeStyle=color+'bc';c.lineWidth=1.2;c.stroke()
  }
  const a=sin(PI*clip(f*1.21));
  for(let i=1;i<=67;i++){
   let z=fract(f*1.3+rand(i)),xx=X+cos(i*22.2+z*5)*k*(.043+rand(i*2)*.106),yy=Y+k*(.15-z*.356);
   light(c,xx,yy,k*(i%7?.005:.013),color,a*sin(z*PI))
  }
  for(let j=0;j<n;j++){let b=clip((f-j*.062)*1.35);ring(c,X,Y+k*(.16-b*.245),k*(.052+.083*sin(b*PI)),color+'b0',1.15,.223)}
  light(c,X,Y,k*.242,color,.57*a)
 }else if(['edge','sweep','rake','chop'].includes(kind)){
  const theta=kind==='sweep'?-.18:kind==='chop'?1.32:kind==='rake'?.87:-.87;
  if(u<1){
   const t=u*u;
   let X0=x,Y0=y;
   for(let j=0;j<=30;j++){
    const a=j/30*t,g=Math.sin(a*PI);
    const xx=x+dx*a+g*k*(kind==='chop'?-.053:.086), yy=y+dy*a+g*k*(kind==='sweep'?-.08:.115);
    line(c,X0,Y0,xx,yy,k*.007*(j+1)/31,color+'ac');
    for(let l=1;l<4;l++)line(c,X0-l*3*g,Y0-l*g,xx-l*3*g,yy-l*g,1,color+'76');
    X0=xx;Y0=yy
   }
   light(c,X0,Y0,k*.051,color,.92)
  }
  c.translate(X,Y);
  for(let i=0;i<n;i++){
   const z=clip((f-.15-i*.048)/.51);if(!z||z===1)continue;
   c.save();c.rotate(theta+(kind==='rake'?0:i%2?1.49:.17*i));c.translate(0,(i-(n-1)/2)*k*.034);
   for(let j=0;j<26;j++){
    let d=clip(z*1.52-j*.021),a=(d-.5)*k*.54,b=k*(.067-d*(1-d)*.27);
    if(!d||d===1)continue;
    line(c,a,b,a-k*.017,b+(1-2*d)*k*.004,Math.max(.2,k*.016*sin(d*PI)*(1-j/26)),j<5?'#fff8df':color+'92')
   }c.restore()
  }
  c.translate(-X,-Y)
 }else if(['arrow','lance','orb','shot','shell','drain','meteor','rain'].includes(kind)){
  let high=kind==='meteor'||kind==='rain',rev=kind==='drain';
  for(let j=0;j<n;j++){
   let t=clip((f-j*.14/n)/.33),h=sin(t*PI),sx=high?X+k*(.25-rand(j)*.51):rev?X:x,sy=high?Y-k*.63:rev?Y:y;
   const vx=(rev?x:X)-sx,vy=(rev?y:Y)-sy,e=sx+t*vx,b=sy+vy*t-(kind==='shot'?0:k*h*(.026+j*.034)),rot=Math.atan2(vy-k*cos(t*PI)*PI*(.026+j*.034),vx);
   if(t<1&&t>0){
    if(kind==='arrow'||kind==='rain'||kind==='lance'){
     const trail=c.createLinearGradient(sx,sy,e,b);trail.addColorStop(0,color+'00');trail.addColorStop(1,color+'a3');
     c.strokeStyle=trail;c.lineWidth=1.7;c.beginPath();c.moveTo(sx,sy);c.quadraticCurveTo((sx+e)/2,(sy+b)/2-k*.03*t*t,e,b);c.stroke()
    }
    c.save();c.translate(e,b);c.rotate(rot);
    if(kind==='arrow'||kind==='rain'||kind==='lance'){
     let r=k*(kind==='lance'?.19:.122);
     line(c,-r*1.45,0,0,0,1,color+'82');line(c,-r,0,0,0,2.3,'#fee6ad');
     c.fillStyle=color;
     c.beginPath();c.moveTo(0,0);c.lineTo(-r*.18,-.049*r);c.lineTo(-r*.145,0);c.lineTo(-r*.18,.049*r);c.fill();
     for(let z of [-1,1])line(c,-r,.05*r*z,-.78*r,0,2,color)
    }else{
     for(let i=0;i<11;i++)light(c,-i*.009*k,0,k*(.034-i*.002),color,.97-i*.083);
     if(kind==='shot')line(c,-k*.19,0,0,0,2,color)
    }
    light(c,0,0,k*.04,color,.81);c.restore()
   }
  }
  if(rev)light(c,x,y,k*.181,color,sin(PI*v)*.66);
  if(kind==='meteor'||kind==='shell')for(let j=0;j<5;j++)light(c,X+cos(j*2.4)*v*k*.13,Y-sin(j*2.4)*v*k*.13,k*.151,color,.56*sin(PI*v))
 }else if(kind==='bolt'){
  for(let j=0;j<n;j++){
   let a=X+k*(rand(j)*.51-.255),b=Y-k*.65;
   for(let i=1;i<=16;i++){
    let t=i/16,e=X+(rand(i+Math.floor(f*13)*j)-.5)*k*.174*(1-t),r=Y-k*.65*(1-t);
    line(c,a,b,e,r,6,color+'46');line(c,a,b,e,r,1.25,color);a=e;b=r
   }
  }
 }else{
  const a=kind==='quake'?.28:kind==='surge'?.5:1;
  if(kind==='eclipse'){
   c.globalCompositeOperation='source-over';c.beginPath();c.arc(X,Y,k*.12*sin(f*PI),0,tau);c.fillStyle='#0c061ce9';c.fill();c.globalCompositeOperation='lighter'
  }
  for(let i=0;i<n;i++){
   let j=clip((f-i*.061)*1.65),r=(kind==='eclipse'?1-j:j)*.178*k;
   if(j===1||!j)continue;
   if(kind==='crest'||kind==='crystal'){
    let count=kind==='crystal'?8:4+i;
    for(let l=0;l<count;l++){
     let t=tau*l/count+j*(kind==='crystal'?.36:.91),p0=t+tau*2/count;
     line(c,X+cos(t)*r,Y+sin(t)*r,X+cos(p0)*r*(kind==='crystal'?.26:1),Y+sin(p0)*r*(kind==='crystal'?.26:1),1.7,color)
    }
   }
   ring(c,X,Y,r,color,Math.max(1,(1-j)*k*.007),a)
  }
  if(kind==='smash'||kind==='quake')sparks(c,X,Y,k,color,f,80,1.8);
  if(u<1)light(c,x+dx*u,y+dy*u,k*.093,color,.82)
 }
 if(!['bloom','breath'].includes(kind)&&v){
  light(c,X,Y,k*(.145+v*.08),color,(1-v)**3*.96);
  sparks(c,X,Y,k,color,v,45+3*n,kind==='arrow'?.61:1,kind==='edge'?.17:0)
 }
 c.restore()
}
return {styles,play,light,sparks}
})();
