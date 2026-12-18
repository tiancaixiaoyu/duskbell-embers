// The pelvis is the local origin for the torso. Tool and weapon pivots follow the gripping hand.
function oval(p,c,x,y,z,w,h,d,k=0){
 let geo=(mode==='battle'||mode==='pub')?(geos.oval??=new T.SphereGeometry(1,12,9)):(geos.small??=new T.SphereGeometry(1,7,5));
 return finishAs(mesh(p,geo,c,x,y,z,w,h,d),k)
}
function shaft(p,c,from,to,r,r2=r,k=0,n=9){
 let a=V(...from),b=V(...to),v=b.clone().sub(a),mid=a.lerp(b,.5);
 const o=cyl(p,c,mid.x,mid.y,mid.z,r,v.length(),r2,n);
 o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return finishAs(o,k)
}
function shell(p,c,rings,kind=0,n=12){
 const v=[],g=new T.BufferGeometry();
 const ring=rings.map(([y,w,d,z=0,x=0])=>Array.from({length:n},(_,i)=>[x+w*sin(i*TAU/n),y,z+d*cos(i*TAU/n)]));
 for(let j=1;j<ring.length;j++)for(let i=0;i<n;i++){
  const u=ring[j-1],t=ring[j],b=(i+1)%n;v.push(...u[i],...u[b],...t[i],...t[i],...u[b],...t[b])
 }
 g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.userData.one=true;
 return finishAs(mesh(p,g,c,0,0,0,1,1,1),kind)
}
function persona(x,y,z,id,scale=1,role='',hostile=false){
 const u=units[id],job=u?.job||1,tier=u?.quality||1,robe=job===3||role==='mage',bow=job===4,simple=(id===400||!!role)&&!robe,knight=!simple&&!robe&&!bow;
 const color=hostile?0x421b19:role?role==='farm'?0x654b35:role==='mage'?0x332d27:0x524b40:robe?0x413432:bow?0x26382e:0x461918;
 const plate=hostile?0x666663:tier>=4?0xb09a6e:tier>1?0x9c9e99:0x949998,trim=tier>=3?0xd4ac61:0x96764c,leather=0x483326,cloth=0x2c2a28,black=0x141618;
 const detailed=mode==='pub'||mode==='battle';
 const q=grp(root,x,y,z);q.scale.setScalar(scale);const spine=grp(q,0,1,0),body=grp(spine);
 shell(body,robe?color:cloth,[[robe?-.87:-.27,robe?.34:.265,robe?.25:.188,-.038],[-.04,.211,.157],[.27,.174,.139],[.57,.256,.184],[.708,.193,.112],[.72,.084,.079]],5);
 if(knight){
  shell(body,plate,[[.231,.194,.134],[.43,.25,.211,.024],[.54,.268,.197,.011],[.68,.19,.129],[.745,.128,.111]],4,16);
  for(let i=0;i<4;i++)shell(body,i%2?0x6b7272:plate,[[.048+i*.066,.22,.173],[.126+i*.066,.197,.147]],4);
  shaft(body,trim,[0,.32,.188],[0,.55,.236],.011,.016,4);
  for(let j=0;j<10;j++){const a=TAU*j/10;let platelet=box(body,0x514e46,.206*sin(a),-.093,.15*cos(a),.119,.278,.049);platelet.rotation.order='YXZ';platelet.rotation.y=a;platelet.rotation.x=-.25}
 }else{
  shell(body,color,[[-.31,.267,.194],[-.035,.21,.174],[.16,.192,.146],[.48,.253,.195],[.649,.247,.159],[.71,.112,.113]],5);
  shaft(body,leather,[-.228,.641,.11],[.185,.154,.13],.044,.038,2);
  shaft(body,leather,[-.204,.637,-.106],[.184,.174,-.132],.04,.038,2);
  if(robe)for(let i of [-1,1])beam(body,trim,i*.147,-.812,.171,i*.055,.069,.148,.023)
 }
 shell(body,leather,[[.054,.222,.185],[.139,.215,.181]],2);
 box(body,gilt,0,.096,.194,.108,.072,.018);box(body,timber,0,.096,.207,.068,.048,.011);
 for(let j=0;j<2;j++)oval(body,leather,-.157-j*.064,.014,.14-j*.116,.076,.099,.061,2);
 const cape=grp(spine,0,.608,-.118);
 const panels=detailed?24:10;
 for(let j=0;j<panels;j++){
  function seam(i,f){
   const a=i/panels-.5;
   return [a*(.57+f*.31),-f*(1.37+(i%3)*.033-.21*Math.abs(a)),.23*a*a-.051-f*.28+.045*cos(i*1.7)*(.48+f)]
  }
  for(let l=0;l<3;l++){
   const f=l/3,b=(l+1)/3,c=vary(color,.59+.28*sin(j*1.72));
   tri(cape,c,seam(j,f),seam(j+1,f),seam(j,b));tri(cape,c,seam(j+1,f),seam(j,b),seam(j+1,b))
  }
 }
 if(!simple||role==='worker')bake(cape);else cape.clear();
 oval(body,cloth,0,.703,0,.224,.123,.185,5);
 if(detailed)for(let j=0;j<42;j++){
  let a=j*2.4,X=.29*sin(a),Z=.17*cos(a),h=.696-.083*Math.abs(sin(a))+.04*rng();
  shaft(body,choose([0x625846,0x474239,0x71685c]),[X*.78,h+.042,Z*.74],[X*1.31,h-range(.053,.162),Z*1.22],.053,.002,5,5)
 }
 if(!knight){
  shell(body,color,[[.634,.23,.191,-.02],[.791,.185,.18,-.031],[.962,.179,.187,.006],[1.087,.126,.14,.004],[1.131,.019,.077,-.048],[1.14,0,0]],5,14);
  oval(body,0x121212,0,.905,.151,.139,.169,.071);
  oval(body,hostile?0x4a3930:0x906b50,0,.878,.174,.102,.121,.061);
  oval(body,cloth,0,.827,.182,.121,.093,.076,5);
  shaft(body,0x855f45,[0,.937,.225],[0,.885,.254],.014,.021);
  for(let d of [-1,1]){
   shaft(body,color,[0,1.076,.151],[d*.129,.958,.206],.047,.041,5);
   shaft(body,color,[d*.129,.958,.206],[d*.142,.75,.182],.041,.056,5);
   oval(body,0x150f0b,d*.045,.944,.219,.045,.024,.012);
   if(hostile)rock(body,0xff430c,d*.045,.944,.232,.017,.009,.006,true)
  }
  if(bow||simple){
   const pack=grp(body,.13,.395,-.24);pack.rotation.z=-.31;
   if(bow){
    cyl(pack,leather,0,0,0,.084,.711,.112,9);
    for(let i=0;i<6;i++){
     let xx=range(-.071,.071),zz=range(-.041,.041),h=range(.541,.735);
     cyl(pack,wood,xx,h/2,zz,.009,h);shaft(pack,0xa18c67,[xx,h-.125,zz],[xx,h,zz],.025,.017)
    }
   }else oval(pack,leather,-.128,0,0,.203,.237,.126,2)
  }
 }else{
  const helmet=grp(body,0,.875,.023);
  shell(helmet,plate,[[-.155,.117,.119],[-.035,.15,.158],[.077,.157,.163],[.162,.131,.142],[.214,.055,.08],[.229,.001,.01]],4,16);
  shell(helmet,black,[[-.028,.156,.18,.01],[.068,.164,.188,.008]],0,16);
  shell(helmet,plate,[[-.153,.115,.115,.049],[-.05,.159,.179,.043],[.013,.161,.199,.039]],4,16);
  shell(helmet,0x919490,[[.056,.17,.197,.02],[.097,.158,.176,.017],[.161,.125,.143]],4,16);
  beam(helmet,trim,0,.132,.176,0,-.093,.232,.026);
  for(let d of [-1,1]){
   oval(helmet,trim,.155*d,.017,.021,.023,.037,.029,4);
   for(let i=0;i<3;i++)box(helmet,black,d*(.049+i*.028),-.041,.214-i*.015,.008,.043,.008);
   if(tier>=3)shaft(helmet,trim,[.132*d,.106,0],[.196*d,.345,-.093],.046,.002,4)
  }
 }
 const arms=[],legs=[];
 for(let d of [-1,1]){
  const a=grp(spine,d*.287,.604,0),b=grp(q,d*.132,1,0);arms.push(a);legs.push(b);
  let elbow=[d*.035,-.333,.012],grip=[d*.017,-.558,.223];
  shaft(a,cloth,[0,0,0],elbow,.106,.071,5);
  oval(a,knight?plate:color,0,0,0,.138,.118,.16,knight?4:5);
  if(knight)for(let j=0;j<3;j++){
   const h=-j*.064-.06;
   shell(a,plate,[[h,.153-.01*j,.157-.01*j],[h+.075,.123-.01*j,.14-.01*j]],4);
   oval(a,trim,d*(.151-j*.01),h+.012,0,.012,.012,.012,4)
  }
  oval(a,knight?iron:cloth,...elbow,.084,.084,.092,knight?4:5);
  shaft(a,knight?plate:leather,elbow,grip,.09,.059,knight?4:2);
  oval(a,leather,...grip,.068,.081,.083,2);
  if(detailed)for(let j=0;j<4;j++)oval(a,knight?iron:timber,d*.044,-.535-j*.022,.259,.042,.015,.048,4);
  let knee=[d*.03,-.48,.073];
  shaft(b,cloth,[0,0,0],knee,.134,.088,5);
  shaft(b,knight?plate:leather,knee,[.032*d,-.908,-.011],.101,.066,knight?4:2);
  oval(b,knight?plate:leather,d*.03,-.487,.114,.094,.105,.071,knight?4:2);
  for(let j of [-.554,-.752,-.845])cyl(b,leather,d*.031,j,.164+j*.19,.108+(j+.56)*.075,.029);
  oval(b,leather,.032*d,-.876,.016,.091,.111,.125,2);
  oval(b,0x201c19,.032*d,-.94,.074,.097,.066,.198,2);
  if(knight)oval(b,plate,.032*d,-.924,.17,.096,.058,.111,4)
 }
 const hand=grp(arms[1],.018,-.558,.228);
 if(role&&role!=='mage'&&role!=='cook'){
  shaft(hand,wood,[0,-.121,-.234],[0,.216,.687],.029,.024,2);
  if(role==='mine'){
   for(let d of [-1,1])shaft(hand,plate,[0,.197,.619],[0,.192+d*.282,.595-d*.119],.062,.002,4)
  }else{
   const tool=grp(hand,0,.186,.616);tool.rotation.x=-.32;
   shell(tool,plate,[[-.225,.019,.144],[-.103,.052,.106],[.073,.055,.054],[.09,.001,.01]],4,8)
  }
 }else if(robe){
  shaft(hand,timber,[0,-.956,0],[0,.891,0],.035,.027,2);
  for(let j=0;j<5;j++){let a=j*TAU/5;shaft(hand,gilt,[0,.713,0],[.112*sin(a),1.096,.112*cos(a)],.033,.003,4)}
  rock(hand,0xe3bf7e,0,.94,0,.056,.131,.056,true)
 }else if(bow){
  for(let d of [-1,1]){
   let prev=[0,0,0];for(let j=1;j<9;j++){
    let pt=[0,d*j*.108,.26*(cos(j*.236)-1)];shaft(hand,wood,prev,pt,.027-.0018*j,.028-.0018*j,2);prev=pt
   }
   shaft(hand,0xae9e7a,prev,[0,0,-.334],.004)
  }
 }else if(!simple||!role){
  const sword=grp(hand);sword.rotation.x=1.36;
  cyl(sword,leather,0,-.034,0,.029,.38);oval(sword,trim,0,-.224,0,.045,.056,.04,4);
  shaft(sword,gilt,[-.204,.102,0],[.204,.102,0],.023,.023,4);
  shell(sword,0xc4c9c6,[[.123,.061,.021],[.991,.039,.014],[1.215,.001,.001]],4,4);
  if(knight){
   const shield=grp(arms[0],-.09,-.463,.306);shield.rotation.y=-.85;
   shell(shield,iron,[[-.57,.013,.021],[-.276,.233,.051],[.261,.329,.064],[.354,.027,.058]],4,10);
   for(let d of [-1,1]){
    beam(shield,trim,d*.306,.262,.019,d*.206,-.266,.027,.023);
    beam(shield,trim,d*.206,-.266,.027,0,-.56,.016,.022);
    beam(shield,trim,d*.308,.258,.018,0,.342,.051,.024)
   }
   beam(shield,gilt,0,.245,.071,0,-.39,.051,.024);
   beam(shield,gilt,-.182,.092,.071,.182,.092,.071,.021);oval(shield,trim,0,.077,.076,.068,.071,.045,4)
  }
 }
 bake(body);[...arms,...legs].forEach(bake);
 const me={q,spine,arms,legs,cape,role,id,job,x,z,phase:rng()*TAU,action:-4,hit:-4,death:-4,step:false};actors.push(me);return me
}
function pose(a,t){
 const u=t*6.4+a.phase,isWork=a.role&&!a.step&&a.role!=='mage',motion=a.step?sin(u)*.472:0;
 const hit=t<a.hit?0:Math.max(0,1-(t-a.hit)*4),f=clamp((t-a.action)/.59,0,1),strike=sin(f*PI);
 const work=isWork?.5+.5*sin(u*.51):0;
 a.spine.position.y=1+.012*sin(t*2.3+a.phase)+Math.abs(motion)*.072-.08*work;
 a.spine.rotation.x=.038+.41*work-.33*hit+strike*.26;a.spine.rotation.y=strike*.61-.145*motion;
 a.cape.rotation.x=.062+.091*sin(t*2.7+a.phase)+Math.abs(motion)*.28;
 a.legs[0].rotation.x=motion-.146-.23*strike;a.legs[1].rotation.x=-motion+.136+.19*strike;
 a.arms[0].rotation.x=-.18-motion*.52-strike*.32;
 a.arms[1].rotation.x=isWork?-1.82+work*2.13:(a.job===3?.012:-.225)+motion*.53-1.23*sin(Math.sqrt(f)*PI);
 a.arms[1].rotation.y=-.83*strike;
 if(a.death>0)a.q.rotation.x=-clamp((t-a.death)*2.8,0,1)*1.47
}
