const stone=0x8a8a80,stoneD=0x545754,iron=0x34393b,gilt=0xb28b51,snow=0xc5d1d1,wood=0x765443,timber=0x42332b,slate=0x393f41,litGold=0xffb65b,red=0x6c1716;
function finishAs(o,kind){o.userData.kind=kind;return o}
function pennant(p,x,y,z,size=1,long=false){
 const q=grp(p,x,y,z);q.scale.setScalar(size);
 if(long){
  for(let j=0;j<12;j++){
   let d=(j-5.5)*.055,f=.012*sin(j*1.86),h=1.62-Math.abs(d)*.62+range(-.02,.03);
   finishAs(box(q,vary(red,.68+.22*cos(j*1.86)),d,-h/2,f,.057,h,.015),5);
   tri(q,red,[d-.028,-h,f],[d+.028,-h,f],[d+.004,-h-range(.01,.22),f-.01])
  }
  for(let i of [-1,1])box(q,gilt,i*.29,-.69,.025,.016,1.32,.01);
  box(q,gilt,0,-.69,.03,.17,.17,.01).rotation.z=.785;box(q,gilt,0,-.73,.032,.022,1.06,.01);
  box(q,gilt,0,-.6,.03,.37,.019,.01);box(q,iron,0,.01,0,.89,.05,.052)
 }else{
  cyl(q,iron,0,.53,0,.019,1.49);cyl(q,gilt,0,1.3,0,.044,.21,0);
  for(let j=0;j<3;j++){
   let a=[0,1.23-j*.15,0],b=[0,1.09-j*.15,0];
   for(let i=1;i<11;i++){
    let h=.15-i*.008,yy=1.23-j*.15+.052*sin(i*.73)-i*.005,xx=i*(j===1?.121:.155),zz=.127*sin(i*.68);
    const c=[xx,yy,zz],d=[xx,yy-h,zz];let col=vary(red,.8+.25*sin(i));
    tri(q,col,a,b,c);tri(q,col,b,c,d);a=c;b=d
   }
  }
 }
}
function window3(p,x,y,z,w=.22,h=.56,hot=true){
 const glow=hot?litGold:0x100f0e;
 box(p,0x131718,x,y,z,w+.077,h+.11,.06);
 box(p,glow,x,y,z+.034,w*.82,h,.024,true);
 tri(p,glow,[x-w*.41,y+h*.5,z+.044],[x+w*.41,y+h*.5,z+.044],[x,y+h*.5+w*.69,z+.044],true);
 box(p,stoneD,x,y-h/2,z+.04,w+.15,.058,.13);
 box(p,iron,x,y,z+.057,.021,h,.021);
 if(w>.26||h>.51)for(let a of [-.24,.21])box(p,iron,x,y+a*h,z+.064,w,.032,.024);
 if(hot)lamp(p,x,y,z+.08,w*2.35)
}
function spire3(p,x,y,z,r,h,N=8){
 cyl(p,iron,x,y,z,r*1.06,.16,r*1.03,N);
 cyl(p,slate,x,y+h*.12,z,r*1.04,h*.25,r*.6,N);
 cyl(p,0x303639,x,y+h*.62,z,r*.61,h*.76,.023,N);
 for(let i=0;i<N;i++){
  let a=i*TAU/N;
  beam(p,stoneD,x+r*1.047*sin(a),y,z+r*1.047*cos(a),x+r*.6*sin(a),y+.25*h,z+r*.6*cos(a),.022);
  beam(p,stoneD,x+r*.6*sin(a),y+.25*h,z+r*.6*cos(a),x,y+h,z,.018)
 }
 cyl(p,iron,x,y+h,z,.034,.51,0,6)
}
function tower(p,x,z,r,h,spire=true){
 const q=grp(p,x,0,z),N=12;
 cyl(q,stone,0,h/2,0,r,h,r*.91,N);
 for(let y of [.25,h*.46,h-.44,h-.15])cyl(q,stoneD,0,y,0,r*1.04,.11,r*1.05,N);
 for(let i=0;i<N;i++){
  const wall=grp(q);wall.rotation.y=i*TAU/N+PI/N;
  if(i%2===0){
   window3(wall,0,h-1.18,.89*r,r*.157,Math.min(h*.18,.81),i===0||i===10||i===2);
   if(h>4)window3(wall,0,h*.41,r*.925,r*.12,.56,i===0);
   for(let j=0;j<3;j++)box(wall,stoneD,0,h-.34-j*.118,r*(.99-j*.04),.16,.12,.174)
  }else{
   box(wall,stoneD,0,h*.456,r*.92,r*.202,h*.921,r*.18);
   box(wall,stone,0,h*.22,r,r*.236,h*.44,r*.22);
   cyl(wall,stoneD,0,h+.32,r,.16,.84,0,4);
  }
  box(wall,stone,0,h+.12,.91*r,r*.302,.47,.31);
  box(wall,snow,0,h+.37,.91*r,r*.317,.039,.319)
 }
 if(spire){
  let v=r*2.37;
  spire3(q,0,h+.19,0,r*1.07,v);
  for(let j=0;j<6;j++){
   let a=j*TAU/6;
   spire3(q,sin(a)*r*.96,h+.18,cos(a)*r*.96,.16*r,r*range(.64,.96),5)
  }
 }
}
function gate(p,x,z,k=1){
 const q=grp(p,x,0,z);q.scale.setScalar(k);
 box(q,stoneD,0,1.55,0,4.4,3.1,1.1);box(q,iron,0,.97,.58,1.93,2.15,.2);
 box(q,timber,0,.97,.71,1.64,1.94,.1);
 for(let s of [-1,1]){
  for(let j=0;j<5;j++)box(q,vary(wood,.8+rng()*.4),s*(.08+j*.16),.97,.79,.142,1.94,.07);
  for(let y of [.34,1.33,1.8])box(q,iron,s*.43,y,.84,.8,.072,.05);
  for(let i=0;i<5;i++)box(q,stone,s*1.1,.227+i*.46,.75,.32,.434,.38);
  for(let i=0;i<4;i++)box(q,stone,s*(.88-i*.24),2.29+i*.15,.75,.27,.36,.4).rotation.z=-s*.56;
  beam(q,iron,s*1.37,1.05,.7,s*1.37,1.42,1.06,.11);fire(q,s*1.37,1.45,1.06,.75);
  pennant(q,s*1.79,3.09,.63,.69,true)
 }
 box(q,stone,0,3.16,0,4.7,.24,1.3);box(q,snow,0,3.31,0,4.74,.09,1.35);
 for(let i=-4;i<=4;i++)box(q,stoneD,i*.51,3.47,.41,.32,.34,.45)
}
function castle(p,x,z){
 const q=grp(p,x,0,z);
 box(q,stoneD,0,.7,0,9,1.4,5);
 box(q,stone,0,3,-.58,5.2,5.8,3.4);
 for(let s of [-1,1]){
  tower(q,3.86*s,-1.4,1.07,s===1?6.45:5.7);
  tower(q,2.63*s,2,1.04,3.76,false);
  tower(q,s*1.98,-1.72,.76,s===1?7.8:7);
  box(q,stone,3.97*s,1.31,.45,.56,2.7,3.4);
  for(let i=0;i<6;i++)box(q,stoneD,s*3.97,2.74,-1+i*.56,.68,.54,.37);
  pennant(q,s*1.74,5.67,1.18,.87,true);
  pennant(q,s*2.64,3.54,3.06,.85,true);
  for(let j=0;j<3;j++)window3(q,s*(.25+j*.38),4.49,1.13,.175,1.18,j!==1);
 }
 box(q,stoneD,0,5.75,-.5,5.68,.27,3.98);
 box(q,snow,0,5.91,-.5,5.74,.12,4);
 for(let i=-5;i<=5;i++)box(q,stoneD,i*.5,6.03,1.18,.3,.42,.52);
 tower(q,0,-.6,1.17,8.12);
 pennant(q,0,10.81,-.6,1);
 for(let s of [-1,1]){
  for(let j=0;j<3;j++){
   let x=(1.46+j*.53)*s;
   box(q,stoneD,x,3.86,1.23,.186,4.96,.31);
   box(q,stone,x,3.72,1.41,.123,4.75,.184);
   spire3(q,x,6.23,1.22,.226,1.49-j*.17,5)
  }
  for(let i=0;i<4;i++){
   let x=s*(4.97+i*.81),y=(i===0?4.31:2.42-.29*i);
   box(q,stone,x,y/2,-1,.83,y,1.19);
   box(q,stoneD,x,y,-1,.98,.16,1.28);
   for(let j=-1;j<=1;j++)box(q,stoneD,x+j*.303,y+.22,-.55,.18,.32,.25);
   box(q,stoneD,x,y*.39,-.39,.22,y*.92,.23);
   if(i===0)spire3(q,x,y+.15,-1,.62,2.39,4)
  }
  for(let j=0;j<5;j++){
   let x=s*(1.47+j*.36);
   spire3(q,x,3,-2.4,.58,range(3.81,6.6),6)
  }
 }
 for(let i=-1;i<=1;i++)spire3(q,i*.65,5.92,.78,.35,1.5-Math.abs(i)*.43,5);
 gate(q,0,2.64);spot(...absolute(q,0,1.55,4.1).toArray(),0xff7c24,7,5);
 return q
}
function house(p,x,z,type,sc=1,yaw=0){
 const q=grp(p,x,0,z);q.scale.setScalar(sc);q.rotation.y=yaw;
 const mill=type===35,shop=type===33,pub=type===36,smith=type===37||type===42;
 const roof=smith?iron:pub||shop?0x553731:type===1?0x394041:0x443931;
 box(q,stoneD,0,.25,0,2.26,.5,1.94);
 box(q,mill?stone:0x957d62,0,1,0,2.1,1.3,1.8);
 for(let s of [-1,1]){
  tri(q,wood,[-1,1.62,.9*s],[1,1.62,.9*s],[0,2.65,.9*s]);
  for(let side of [-1,1])box(q,timber,s,.96,side*.89,.15,1.53,.16);
  for(let y of [.53,1.59]){box(q,timber,0,y,.92*s,2.17,.14,.12);box(q,timber,1.04*s,y,0,.12,.14,1.91)}
  box(q,roof,s*.64,2.09,0,1.89,.2,2.4).rotation.z=-s*.78;
  for(let k=0;k<11;k++)finishAs(box(q,vary(roof,.74+rng()*.55),s*(.075+.123*k),2.86-.123*k,0,.192,.057,2.45),2).rotation.z=-s*.82;
  for(let k=0;k<6;k++)box(q,timber,s*.68,.86,-.83+k*.32,.056,1.51,.062);
  for(let j=0;j<2;j++)beam(q,timber,s*(.25+.31*j),.55,.919,s*(.63+.31*j),1.59,.93,.06);
  beam(q,timber,s*.86,1.59,.935,0,2.58,.94,.08);
  box(q,timber,0,2.12,.93,.07,1.09,.06);
  for(let k=0;k<15;k++){
   let z=-1.17+k*.163,slope=range(.091,.34)+.103*sin(k*.67);
   tri(q,snow,[0,2.976,z],[0,2.976,z+.201],[s*slope,2.963-slope,z+.04]);
   tri(q,0x969c99,[s*slope,2.963-slope,z+.04],[s*slope*.62,2.968-slope*.62,z+.201],[0,2.976,z+.201])
  }
  if(!shop)window3(q,s*.65,1.1,.944,.33,.49);
  const side=grp(q);side.rotation.y=s*PI/2;window3(side,0,1.1,1.066,.57,.55)
 }
 box(q,timber,0,.73,.944,.64,1.45,.12);box(q,wood,0,.7,1.016,.47,1.3,.062);
 window3(q,0,1.97,.926,.24,.33);
 if(shop||pub){
  for(let i=-3;i<=3;i++)box(q,i%2?0x592725:0x96724e,i*.3,1.46,1.32,.3,.12,.92).rotation.x=.29;
  for(let s of [-1,1])box(q,timber,s*.95,.67,1.7,.06,1.34,.06);
  box(q,wood,0,.32,1.58,2,.64,.39);
  for(let i=-3;i<=3;i++)rock(q,i%2?0x8a4930:0xb2884d,i*.245,.72,1.57,.16);
 }
 if(mill){
  const wind=grp(root,...absolute(q,0,2.19,1.36).toArray());wind.rotation.y=yaw;wind.scale.setScalar(sc);
  const fan=grp(wind);
  for(let i=0;i<4;i++){
   const o=grp(fan);o.rotation.z=i*PI/2;box(o,timber,0,.99,0,.09,2,.1);box(o,0x917e5b,.17,1.36,0,.26,1.21,.04);
   for(let j=0;j<5;j++)box(o,wood,.18,.78+j*.29,.03,.37,.048,.06)
  }
  rock(fan,gilt,0,0,.06,.18);bake(fan);anim.push(t=>fan.rotation.z=t*.48)
 }else{
  box(q,stoneD,.72,2.29,-.37,.37,1.07,.4);box(q,stone,.72,2.84,-.37,.46,.13,.48);
  smoke.push([absolute(q,.72,2.92,-.37),sc,false])
 }
 if(smith){cyl(q,stoneD,-1.47,.38,.72,.51,.76,.46);fire(q,-1.47,.76,.72,1.45)}
 if(type===1||type===34)for(let i=0;i<3;i++)crate(q,1.34,.25,.62-i*.55,.52);
 if(type===38){pennant(q,1.42,1.4,1.22,1);box(q,timber,1.42,.78,1.22,.08,1.56,.08)}
 return q
}
function crate(p,x,y,z,w){
 box(p,wood,x,y,z,w,w,w);
 for(let i of [-1,1]){
  box(p,timber,x,y+i*w*.38,z,w*1.05,w*.1,w*1.05);
  box(p,timber,x+i*w*.39,y,z+w*.5,.062,w,.06)
 }
 beam(p,timber,x-w*.4,y-w*.4,z+w*.51,x+w*.4,y+w*.4,z+w*.51,.058)
}
function fence(p,x,z,x1,z1){
 const n=Math.max(1,Math.ceil(Math.hypot(x1-x,z1-z)/1.1));
 for(let i=0;i<=n;i++)box(p,wood,x+(x1-x)*i/n,.34,z+(z1-z)*i/n,.12,.73,.12);
 for(let y of [.24,.51])beam(p,timber,x,y,z,x1,y,z1,.084)
}
function farm(p,x,z){
 const q=grp(p,x,0,z);box(q,0x624434,0,.04,0,3.5,.14,2.35);
 for(let j=0;j<5;j++)for(let i=0;i<13;i++){
  const a=-1.49+i*.245,b=-.93+j*.46,h=range(.32,.55);
  cyl(q,choose([0xa68048,0x926633,0xbe9453]),a,h*.5+.1,b,.075,h,.143,5).rotation.z=.15;
  rock(q,0xb89651,a-.056,h+.09,b,.08,.14,.075)
 }
 fence(q,-1.86,1.28,1.86,1.28);fence(q,-1.86,-1.28,-1.86,1.28);
}
function pine(p,x,y,z,s,frozen=true){
 const q=grp(p,x,y,z);q.scale.setScalar(s);q.rotation.y=rng()*TAU;
 const high=range(2.93,4.16),thick=range(.65,1.08);
 cyl(q,timber,0,high*.48,0,.083,high,.014,6);
 const m=mode==='map'?23:engine?78:23;
 for(let i=0;i<m;i++){
  let a=i*2.4,lev=i/m,r=thick*(1-lev)**.71*range(.68,1.17)+.05,h=high*(.16+.84*lev),tip=h-r*range(.25,.74),w=r*.34;
  let X=sin(a),Z=cos(a),x1=X*r,z1=Z*r,top=[0,h+.067,0],end=[x1,tip,z1];
  let col=choose([0x1b2626,0x25312c,0x192222,0x293633,0x283430]);
  const A=[x1*.69-w*Z,tip+.07,z1*.69+w*X],B=[x1*.69+w*Z,tip+.081,z1*.69-w*X];
  tri(q,col,top,A,end);tri(q,col,top,B,end);
  tri(q,vary(col,.71),top,[x1*.7,tip-r*.25,z1*.68],end);
  if(frozen&&rng()<.45)tri(q,vary(0x9faeae,range(.47,1.07)),[0,h+.085,0],[x1*.67-w*Z*.67,tip+.094,z1*.67+w*X*.67],[x1*.9,tip+.059,z1*.9])
 }
}

function foe(m){
 const n=m.name,dragon=/龙|巨龙/.test(n),bear=/熊/.test(n),wolf=/狼|犬|鬣狗/.test(n),bug=/蝎|蜘蛛|虫|蛇/.test(n),golem=/傀儡|巨人|雪人|元素|石像|机械/.test(n);
 if(!dragon&&!bear&&!wolf&&!bug&&!golem&&!/野猪|猪|宝箱|魔神|树精|海怪|野兽/.test(n)){
  let a=persona(2.24,0,0,/巫|法|祭|灵/.test(n)?406:/射手/.test(n)?402:401,/哥布林/.test(n)?.95:1.23,'',true);a.enemy=true;
  if(!/哥布林|兽人|巨魔/.test(n)){
   for(let d of [-1,1])box(a.spine,0xff6338,d*.059,.916,.235,.043,.009,.014,true).rotation.z=d*.18
  }
  return a
 }
 const q=grp(root,2.36,0,0),body=grp(q,0,1,0),feet=[],wings=[];
 const hide=dragon?(/红|熔金/.test(n)?0x522321:0x414849):bear?0xa8a391:wolf?0x51504b:golem?0x62615b:0x3f322b;
 if(/宝箱/.test(n)){
  crate(body,0,-.06,0,1.6);box(body,0x260d11,0,.09,.83,1.46,.29,.073);
  for(let i=-3;i<=3;i++)cyl(body,0xfff3ce,i*.19,.09,.93,.01,.3,.08,5)
 }else if(golem){
  for(let i=0;i<5;i++)rock(body,vary(hide,.69+rng()*.72),0,.2+i*.38,0,.65+i*.077,.57,.651);
  rock(body,hide,0,2.03,.14,.621,.59,.55);
  for(let s of [-1,1])for(let i=0;i<4;i++)rock(body,vary(hide,.52+rng()),s*(.96+.105*i),1.55-i*.376,.116*i,.48,.51,.49)
 }else{
  const fur=bear||wolf||!dragon&&!bug,boar=fur&&!wolf&&!bear;
  const rib=grp(body);rib.rotation.x=PI/2;
  const width=wolf?.73:bear?1.04:1;
  rib.scale.x=width;rib.scale.z=wolf?.79:1;
  shell(rib,hide,[[-1.27,0,0],[-1.12,.36,.39,.014],[-.83,.57,.61,-.042],[-.48,.53,.58,-.137],[0,.584,.62,-.158],[.43,.641,.743,-.17],[.74,.541,.67,-.19],[.996,.32,.469,-.17],[1.23,0,0]],0,16);
  if(dragon){
   const path=[[0,.31,.43],[0,.65,.77],[.11,1,.872],[.09,1.39,.931],[0,1.63,1.24]];
   for(let j=1;j<path.length;j++){
    shaft(body,hide,path[j-1],path[j],.566-.061*j,.505-.061*j);
    oval(body,hide,...path[j],.48-.044*j,.44,.44);
    for(let s of [-1,1])shaft(body,iron,path[j],[s*.29,.48+path[j][1],path[j][2]-.62],.14,.004,4,6)
   }
   for(let j=0;j<14;j++){
    const pt=i=>[.48*sin(i*.24),.064-.056*i+.144*sin(i*.52),-.77-i*.213];
    shaft(body,hide,pt(j),pt(j+1),.37-j*.026,.37-(j+1)*.026);
    let [x,y,z]=pt(j);
    shaft(body,iron,[x,y,z],[x,y+.72-j*.046,z-.226],.14-j*.009,.001,4,6)
   }
  }
  const hh=dragon?1.59:bear?.38:wolf?.46:bug?.012:.146;
  const face=grp(body,0,hh,1.17);
  face.rotation.x=boar?.26:dragon?.19:.092;
  oval(face,hide,0,0,0,.446*width,.461,.546);
  if(!bug){
   const jaw=grp(face);jaw.rotation.x=PI/2;
   shell(jaw,hide,[[.08,.405,.39],[.37,.333,.302,.04],[.604,.242,.212,.119],[.852,.19,.143,.131],[.9,0,0,.143]],0,12);
   oval(face,boar?0x6e4941:0x262424,0,-.118,.837,.199,.14,.096);
   oval(face,0x211716,0,-.313,.61,.206,.045,.26);
   oval(face,hide,0,-.36,.46,.217,.082,.35);
  }
  for(let s of [-1,1]){
   if(!bug){
    if(bear)oval(face,hide,.267*s,.37,-.084,.15,.156,.119);
    else{
     shaft(face,dragon?0xbfae8b:hide,[.236*s,.228,-.022],[s*.494,dragon?.752:.591,dragon?-.656:-.24],.136,.007,0,7);
     shaft(face,dragon?iron:0x3b2825,[.23*s,.318,.048],[s*.456,.592,-.211],.081,.002);
     if(dragon)for(let j=0;j<5;j++)shaft(face,0x878679,[.33*s,.29-j*.103,0],[.68*s,.534-j*.16,-.46],.082,.001)
    }
    oval(face,0x171514,s*.087,-.087,.91,.047,.061,.039);
    oval(face,0x1a1110,s*.277,.106,.373,.083,.046,.072);
    rock(face,0xe55f19,.288*s,.105,.437,.033,.018,.014,true);
    shaft(face,hide,[.169*s,.153,.481],[.391*s,.253,.141],.046,.099);
    if(boar){
     let pts=[[s*.173,-.346,.512],[s*.319,-.274,.652],[s*.377,-.104,.724],[s*.364,.081,.699],[s*.316,.162,.666]];
     for(let j=0;j<4;j++)shaft(face,0xd3c39d,pts[j],pts[j+1],.092-j*.022,.092-(j+1)*.022)
    }else for(let j=0;j<6;j++)shaft(face,0xcbb994,[s*(.219-.012*j),-.272,.382+j*.067],[s*(.228-.012*j),-.354-(j===4?.094:0),.39+j*.067],.034,.001)
   }
   if(dragon){
    const w=grp(body,s*.39,.55,.17);wings.push(w);
    const root0=[0,0,0],elbow=[s*.73,.76,-.42],wrist=[s*1.46,1.67,.056];
    shaft(w,hide,root0,elbow,.191,.149);shaft(w,hide,elbow,wrist,.156,.096);shaft(w,0xbaa887,wrist,[s*1.66,1.94,.21],.079,.001);
    let pts=[[s*2.33,1.04,-1.42],[s*2.04,.58,-2.15],[s*1.37,.33,-2.36],[s*.75,-.19,-1.78],[s*.21,-.37,-1.19],root0];
    for(let j=0;j<pts.length-1;j++){
     let from=pts[j],to=pts[j+1],mid=from.map((v,k)=>v*.396+to[k]*.396+wrist[k]*.208);
     let col=dragon&&hide===0x414849?0x4c5051:0x521c19;
     tri(w,col,wrist,from,mid);tri(w,vary(col,.79),wrist,mid,to);shaft(w,iron,wrist,from,.066,.017,4)
    }
    bake(w)
   }
  }
  if(fur)for(let j=0;j<340;j++){
   let z=range(-.96,.923),a=range(-1.64,1.64),r=.608+.16*cos(z*2.9-1.37),x=sin(a)*r*.76*width,y=.14+cos(a)*r*(wolf?.79:1);
   const len=range(.088,.269);
   tri(body,choose([hide,0x201c19,vary(hide,.61),vary(hide,1.46)]),[x-.046,y-.056,z],[x+.045,y-.056,z+.062],[x*1.28,y+len*cos(a)*.73,z-len])
  }
  if(bug)for(let j=-2;j<=2;j++)rock(face,0xa73e14,j*.104,.14,.475,.039,.042,.062,true);
  if(boar)shaft(body,hide,[0,.43,-.92],[0,-.14,-1.41],.054,.009)
 }
 for(let s of [-1,1]){
  if(golem||/宝箱/.test(n))rock(body,0xff5619,s*.229,golem?2.12:.51,golem?.614:.841,.093,.039,.071,true);
  for(let j=0;j<(bug?4:2);j++){
   const f=grp(q,s*(golem?.55:wolf?.29:.358),.91,.666-j*(bug?.43:1.39));feet.push(f);
   let k=bug?[s*.792,.43,.12]:[s*.093,-.34,j?-.209:.024],ankle=[s*(bug?1.32:.113),-.792,j?-.075:.091];
   if(!bug)oval(f,hide,0,.155,0,.228,.461,.281);
   if(dragon){
    k=[s*.376,-.25,j?.082:-.206];ankle=[s*.431,-.772,j?-.139:.161];
    oval(f,hide,s*.199,.169,.052,.28,.44,.363);
    shaft(f,hide,[s*.109,.23,.02],k,.261,.146);
    shaft(f,hide,k,ankle,.171,.109);
    shaft(f,0x91836d,k,[k[0]*1.38,.04,k[2]-.36],.084,.001);
    oval(f,hide,ankle[0],-.791,ankle[2]+.101,.169,.092,.221);
    for(let toe=-1;toe<=1;toe++)shaft(f,0xa3906c,[ankle[0]+toe*.094,-.798,ankle[2]+.133],[ankle[0]+toe*.172,-.9,ankle[2]+.349],.065,.001)
   }
   shaft(f,hide,[0,.265,0],k,bug?.082:.195,bug?.054:.101);
   shaft(f,bug?iron:vary(hide,.64),k,ankle,bug?.062:.109,bug?.014:.064);
   if(!bug){
    oval(f,hide,...k,.112,.132,.117);oval(f,0x242121,ankle[0],-.788,ankle[2],.088,.098,.091);
    for(let m of [-1,1])oval(f,iron,ankle[0]+m*.053,-.849,ankle[2]+.069,.062,.061,.167)
   }
   bake(f)
  }
 }
 bake(body);
 const a={q,body,wings,feet,x:2.36,z:0,action:-4,hit:-4,death:-4,enemy:true};actors.push(a);return a
}
function beastPose(a,t){
 const f=Math.sin(clamp((t-a.action)/.62,0,1)*PI),h=Math.max(0,1-(t-a.hit)*4);
 a.body.position.y=1+sin(t*3)*.04+f*.18;
 a.body.rotation.x=sin(t*2)*.05+f*.37-h*.52;
 a.feet.forEach((o,i)=>o.rotation.x=sin(t*13+i*2)*f*.63);
 a.wings.forEach((o,i)=>o.rotation.z=sin(t*4)*(i?1:-1)*.34);
 if(a.death>0){const a1=clamp((t-a.death)*2.6,0,1);a.q.rotation.z=a1*1.44;a.q.position.y=-a1*.72}
}
