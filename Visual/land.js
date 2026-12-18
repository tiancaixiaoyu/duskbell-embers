let climate='ice',cameraGoal,staticSig,spawnUntil=0;
const sites3={1:[3.55,2.25],2:[-4.68,2.35],32:[-3,6.65],33:[3.72,5.81],34:[-7.64,1.05],35:[-7.61,5.31],36:[7.18,3.58],37:[7.26,-.68],38:[7.3,7.5],39:[-6.63,-2.35],40:[11.28,4.54],41:[6.51,-3.23],43:[-11.26,3.4],42:[-10.55,1.07],44:[-11,5.77],45:[9.94,2.23],46:[10.56,-1],47:[-11,8.8],48:[-10.59,-2.69],49:[10,6.71],50:[10.4,10],81:[-7.3,9.09],82:[-10.24,11.8]};
const soil=()=>climate==='desert'?0x967854:climate==='green'?0x506057:climate==='ash'?0x544746:0xaebabc;
const biomes=['','ice','desert','green','ice','green','desert','green','ash','ash','ash','ice','ash'];
function climateSet(){
 const ch=g.trip?.ch||1;climate=biomes[ch]||(ch>=104&&ch<107?'desert':ch>=107||ch===100?'ash':'ice');
 const warm=climate==='desert',cool=climate==='green',bar=mode==='pub';
 skyColor=bar?0x171516:warm?0xb29b7c:cool?0x657572:climate==='ash'?0x635452:0x65767c;
 scene3.fog=new T.Fog(skyColor,mode==='map'?51:bar?54:mode==='battle'?53.7:52.2,mode==='map'?68:bar?65:mode==='battle'?65:69);
 hemi.color.set(bar?0xdfc4ad:warm?0xffe2cb:0xcadce8);hemi.groundColor.set(0x574b44);hemi.intensity=bar?.79:.91;
 sun.color.set(bar?0xffbf83:warm?0xffcf98:0xe2e5e4);sun.intensity=bar?.75:1.49;
 sun.position.set(-17,13,-8);
 const shadowArea=mode==='battle'||bar?8:17;
 Object.assign(sun.shadow.camera,{left:-shadowArea,right:shadowArea,top:shadowArea,bottom:-shadowArea});
 sun.shadow.camera.updateProjectionMatrix();
 rim.position.set(6,4,-9);rim.color.set(bar?0xffc07e:0xadcddd);rim.intensity=bar?.79:1.29;
 document.body.dataset.scene=mode;document.body.dataset.climate=climate
}
function hill(p,x,y,z,w,h,shade){
 const top=[x+range(-.35,.35)*w,y+h,z+range(-.33,.33)*w],pts=[];
 for(let i=0;i<9;i++){let a=i*TAU/9;pts.push([x+cos(a)*w,y,z+sin(a)*w])}
 let c=pts.map(v=>v.map((q,k)=>q+(top[k]-q)*range(.53,.83)));
 for(let i=0;i<9;i++){
  let j=(i+1)%9;
  tri(p,vary(shade,.54+.76*rng()),pts[i],pts[j],c[i]);tri(p,vary(shade,.51+.67*rng()),c[i],pts[j],c[j]);
  tri(p,climate==='ice'?vary(0x8b999d,.68+rng()*.4):shade,c[i],c[j],top)
 }
}
function weeds(p,x,z,h){
 for(let j=0;j<8;j++){
  const a=x+range(-.15,.15),b=z+range(-.12,.12);
  tri(p,choose([0x735b42,0x302920,0x473a30]),[a-.014,0,b],[a+.013,0,b+.014],[a+range(-.18,.11),h*range(.56,1),b+range(-.13,.11)])
 }
}
function landscape(p,kind){
 let icy=climate==='ice',sand=climate==='desert';
 finishAs(box(p,soil(),0,-.28,0,80,.55,62),3);
 box(p,stoneD,0,9,-37,179,61,2);
 for(let i=-12;i<=12;i++){
  const scale=range(1.1,3.93),z=range(-18,-11);
  for(let j=0;j<4;j++)hill(p,i*2.41+j*.7,-.71,z-2.2,range(1.58,3.14),range(.81,1.25)*scale*2.32,0x374445)
 }
 for(let i=-7;i<=7;i++){
  hill(p,i*4,-2,range(-27,-18),range(4,10),range(7,17),0x303c40);
  hill(p,i*3,-2,range(-18,-13),range(3,6),range(3,10),0x364043)
 }
 for(let i=0;i<104;i++){
  let x=range(-24,24),z=range(-13,17);
  if(Math.abs(x)<(kind==='fight'?7:kind==='map'?11:12)&&z>-9)continue;
  rock(p,vary(0x474947,.5+rng()),x,0,z,range(1,3),range(.5,3),range(1,3))
 }
 for(let i=0;i<117;i++){
  let x=range(-21,21),z=range(-13,13);
  if(kind==='town'&&Math.abs(x)<(z>6?9:11)&&z>-7)continue;
  if(kind==='map'&&Math.abs(x)<10&&Math.abs(z)<9)continue;
  if(kind==='fight'&&Math.abs(x)<7&&z>-4)continue;
  if(sand)rock(p,0xb27052,x,.22,z,1,range(1,3),1);else pine(p,x,0,z,range(.52,1.71),icy)
 }
 if(kind==='fight')for(let j=0;j<114;j++){
  let x=range(-6.5,6.5),z=range(-4,3);
  if(Math.abs(x)<4.9&&z>-1.9&&z<1.8)continue;
  weeds(p,x,z,range(.11,.42))
 }
 for(let i=0;i<170;i++){
  const x=range(-16,16),z=range(-10,15),w=range(.057,.4);
  rock(p,vary(soil(),range(.51,1.25)),x,-.01,z,w,w*.43,w*1.195).rotation.y=rng()*PI;
 }
}
function lantern(p,x,z,size=1){
 const q=grp(p,x,0,z);q.scale.setScalar(size);
 box(q,timber,0,.86,0,.113,1.72,.113);box(q,timber,.16,1.61,0,.68,.081,.11);
 box(q,iron,.411,1.302,0,.278,.49,.28);box(q,litGold,.411,1.29,0,.297,.33,.3,true);
 lamp(q,.41,1.29,0,1.14)
}
function trail(p,xa,za,xb,zb,w){
 const d=Math.hypot(xb-xa,zb-za),n=Math.ceil(d*3);
 for(let i=0;i<=n;i++){
  const x=xa+(xb-xa)*i/n,z=za+(zb-za)*i/n;
  finishAs(planar(p,choose([0x69665e,0x767165,0x77756e]),x,.006+rng()*.017,z,range(.7,1)*w,.57),3).rotation.z=-Math.atan2(zb-za,xb-xa)+PI*.5;
  for(let j=0;j<3;j++)rock(p,choose([0x7f7b79,0x6d7481,0x979497]),x+range(-w,w),.034,z+range(-.22,.22),range(.061,.21),.033,.112)
 }
}
function town(){
 const p=terrain3,preview=mode==='splash',out=mode==='city',manor=mode==='manor',forge=mode==='forge';
 landscape(p,'town');
 trail(p,0,-2,0,4.6,1.39);trail(p,0,4.5,1.68,12,1.28);trail(p,-10,3.92,10,4.2,.84);
 for(let s of [-1,1]){
  for(let i=0;i<7;i++){
   const x=s*(4.9+i*1.33),h=range(.66,2.44),z=-2.2-i*.25;
   rock(p,0x444947,x,0,z,1.7,h,1.91);rock(p,snow,x,h*.8,z,1.27,h*.25,1.33);
   pine(p,x,h*.78,z,range(.65,1.23))
  }
  lantern(p,s*1.63,1.83);lantern(p,s*2.42+1.28,8.86);
  for(let i=0;i<8;i++)pine(p,s*(7.6+rng()*5),-.1,range(9.5,15.5),range(.71,1.59))
 }
 castle(p,0,-4.55);contact(root,0,.02,-3,8,5.3);
 for(let j=0;j<163;j++){
  let x=range(-12,12),z=range(-1,12);if(Math.abs(x)<2||Math.abs(z-4)<1)continue;weeds(p,x,z,range(.12,.43))
 }
 const circle=grp(p,0,0,2.5);cyl(circle,stoneD,0,.091,0,1.05,.195,1.05,12);
 cyl(circle,iron,0,.21,0,.89,.11,.89,12);cyl(circle,0xff9919,0,.27,0,.69,.04,.69,16,true);
 for(let i=0;i<9;i++)box(circle,gilt,.81*cos(i*TAU/9),.29,.81*sin(i*TAU/9),.115,.1,.115);
 fire(circle,0,.3,0,1.69);spot(0,1.47,2.5,0xff690d,8,4);
 if(!preview&&!out&&!manor&&!forge)tag(p,0,1.62,2.5,'炼金阵',()=>$('#gold')?.click(),'gold');
 const built=id=>preview?[1,2,32,33,34,35,36,37,38].includes(id):id===2?houses()>0:!!g.built[id];
 for(const [k,[x,z]] of Object.entries(sites3)){
  const id=+k;
  if(out&&((g.lastWork===4&&[2,34,35].includes(id))||([3,5,7].includes(g.lastWork)&&[1,33,36,38].includes(id))))continue;
  if(!built(id)){
   if(id===32){fence(p,x-1.8,z+1,x+1.8,z+1);for(let i=0;i<5;i++)rock(p,0x7e9eb2,x+range(-1.5,1.5),0,z+range(-1,1),.45,.11,.23)}
   if(id===1||id===2){for(let j=0;j<4;j++)rock(p,stoneD,x+range(-.7,.7),0,z+range(-.2,.5),.46,.34,.45);pine(p,x-.8,0,z-.7,.78)}
   continue
  }
  const q=grp(root,x,0,z);
  if(id===32)farm(q,0,0);
  else if(id===41)tower(q,0,0,.93,5.86);
  else if(id===39){house(q,0,0,39,1.12,.16);tower(q,-.07,.53,.566,3.8);beam(q,gilt,0,5.21,.53,0,5.99,.53,.066);beam(q,gilt,-.22,5.72,.53,.22,5.72,.53,.055)}
  else if(id===49){
   cyl(q,stoneD,0,.41,0,.742,.82,.661);cyl(q,stone,0,.886,0,.739,.14,.77);
   shell(q,stone,[[.955,.538,.489],[1.85,.258,.218],[2.45,.427,.271],[2.704,.156,.182]],1);oval(q,stone,0,2.897,0,.212,.279,.23);
   for(let d of [-1,1])shaft(q,stone,[.28*d,2.44,0],[.821*d,2.71,.33],.19,.062,1)
  }
  else if([44,45,46,48].includes(id)){
   for(let i=0;i<9;i++)rock(q,choose([0x586374,0x768498,id===46?gilt:0x3f424a]),range(-.81,.81),.32,range(-.72,.6),.58,range(.52,1.47),.57);
   if(id===48)lamp(q,0,1,0,2,'65,237,255');
  }else house(q,0,0,id,[36,42,35].includes(id)?1.18:1,x>0?-.38:.36);
  bake(q);contact(root,x,.025,z,2.75,2.28);
  const action={1:inventoryPanel,2:()=>changeTo(1),32:()=>changeTo(1),33:()=>menuList('buy'),34:()=>menuList('craft'),35:()=>changeTo(1),36:()=>changeTo(-1),37:()=>menuList('craft'),38:()=>menuList('train'),42:()=>changeTo(2)};
  if(!preview&&mode==='home'&&action[id])tag(root,x,id===32?1.03:3.35,z,buildings[id].name,action[id]);
  if(!preview&&mode==='home'&&prevBuilt[id]===false){
   let start=clock3;if(engine)anim.push(t=>{const a=clamp((t-start)/1.15,0,1);q.scale.y=.02+.98*(1-(1-a)**3)});burst(V(x,1.2,z));floatText(V(x,4.2,z),buildings[id].name+' 建成', '#ffdd85',.4)
  }
  if(!preview)prevBuilt[id]=true
 }
 if(!preview)for(let k in sites3)if(!built(+k))prevBuilt[k]=false;
 const homes=preview?4:houses();
 for(let i=1;i<Math.min(12,homes);i++){
  const x=(i%2?1:-1)*(3.7+Math.floor((i-1)/2)%3*2.41),z=10.38+Math.floor((i-1)/6)*2.34;
  house(p,x,z,2,.72,-.21)
 }
 for(let i=0;i<5;i++){
  const x=-7.8+i*.53;
  if(i<3)pine(p,x,0,-.6,1.04);
  cyl(p,timber,x,.2,1.93,.195,1.5,.195,6).rotation.x=PI/2;
  rock(p,stoneD,6+.35*i,.2,1.19,.51,.64,.52)
 }
 if(out||preview||g.built[1]){
  if(out&&g.lastWork===4){
   const stump=grp(p,-6.52,0,.59);
   cyl(stump,timber,0,.35,0,.29,.7,.21,11);cyl(stump,0x987454,0,.703,0,.203,.013,.198,11);
   cyl(stump,wood,0,.94,0,.077,.48,.081,8);
   pine(p,-7.36,0,-.26,1.35)
  }
  let a=persona(-5.91,0,.73,400,.76,'axe'),b=persona(5.91,0,2.12,400,.78,'mine');
  a.q.rotation.y=-1.72;b.q.rotation.y=2.57;
  if(!preview){a.role=g.staff[4]?'axe':'';b.role=(g.staff[3]||g.staff[5]||g.staff[7])?'mine':''}
 }
 if(built(35)&&g.staff[2]){
   const a=persona(-6.04,0,5.35,400,.73,'cook');a.q.rotation.y=1.27;
   box(p,timber,-5.48,.4,5.38,.49,.73,1.11);for(let j=0;j<3;j++)rock(p,0xffc06e,-5.48,.83,4.99+j*.34,.17,.09,.13)
 }
 if(built(32)){
  for(let i=0;i<Math.min(4,preview?3:opt(g.staff,1));i++){
   const a=persona(-4.55+i*.97,0,5.59,400,.65,'farm');a.q.rotation.y=.45;
   anim.push(t=>{a.q.position.z=6.36+sin(t*.68+i)*.84;a.step=Math.abs(cos(t*.68+i))>.74;a.q.rotation.y=cos(t*.68+i)>0?.17:2.95})
  }
 }
 let people=preview?4:Math.min(5,houses()+free());
 for(let i=0;i<people;i++){
  let a=persona(0,0,0,400,.57,i%2?'worker':'farm');
  anim.push(t=>{let f=sin(t*.28+i*4.38);a.q.position.set(f*5.79,0,4.02+cos(i*3)*.53);a.q.rotation.y=cos(t*.28+i*4.38)>0?PI/2:-PI/2;a.step=true})
 }
 if(g.built[37]&&!(out&&[3,5,7].includes(g.lastWork))){let a=persona(6.63,0,1,400,.73,'smith');a.q.rotation.y=-2.68}
 if(preview||g.built[38])for(let s of [-1,1]){const a=persona(1.63*s,0,-.21,401,.84);a.q.rotation.y=-s*.19}
 if(!preview){let a=persona(-1.14,0,2.83,406,.63,'mage');a.q.rotation.y=1.9}
 if(out&&g.lastWork){
  const profession=+g.lastWork;
  spot(profession===4?-5.61:profession===1?-3.52:profession===2?-5.8:6.29,2.71,[1,2].includes(profession)?7.48:3.3,0xffd3a0,4.79,5);
  if(profession===1)viewAt(-2.64,1.08,6.3,-.24,.47,1,6.35);
  else if(profession===2)viewAt(-5.67,1.19,5.26,.47,.43,1,5.79);
  else if(profession===4)viewAt(-5.77,.94,.71,.24,.323,1,5.15);
  else if([3,5,7].includes(profession))viewAt(6.51,1.09,1.64,.39,.45,1,5.23);
  else viewAt(-1.66,1.49,3.9,.34,.69,1,12.8);
 }
 else if(preview)viewAt(aspect<1?0:-4.7,5.44,-2,.27,.33,1,17.55);
 else if(out)viewAt(-1.66,1.49,3.9,.34,.69,1,12.8);
 else if(forge)viewAt(-9.2,1.65,1.07,-.38,.43,1,7.6);
 else if(manor)viewAt(7,1.13,4.6,-.41,.53,1,11.6);
 else viewAt(aspect>1?2.61:0,4.88,1.12,.19,.51,1,22.25)
}
function tavern(){
 const p=terrain3;box(p,timber,0,-.17,0,35,.3,23);
 for(let i=-15;i<=15;i++)box(p,vary(wood,.5+rng()*.5),i*.82,-.12,0,.803,.22,17);
 for(let j=0;j<12;j++)box(p,vary(timber,.64+rng()*.58),0,.26+j*.49,-4.31,29,.476,.48);
 for(let i=-4;i<=4;i++){
  box(p,0x281d21,i*3.57,2.65,-3.91,.42,6,.58);
  beam(p,wood,i*3.57,3.58,-3.69,i*3.57+1.4,5,-3.69,.215);
  if(i!==0)pennant(p,i*3.57,4.47,-3.58,1.53,true)
 }
 for(let i=-3;i<=3;i++)box(p,stoneD,i*.4,1.06,-3.18,.414,2.17,1.2);
 for(let i=-2;i<=2;i++)box(p,stoneD,0,3.68+i*.63,-3.14,2.24,.614,1.13);
 box(p,0x211519,0,.91,-2.53,2,1.8,.24);box(p,stone,0,2.09,-3,3.45,.24,1.64);
 for(let j=-1;j<=1;j++)fire(p,j*.45,.1,-2.21,2.07);
 spot(0,1.47,-1.43,0xff6a18,20,6);spot(-2,2.6,3.4,0xffc18a,13,6);spot(3,3,1.75,0xadbdd6,7,6);
 for(let s of [-1,1]){
  for(let i=0;i<4;i++){
   const q=grp(p,s*(4.8+i*.82),0,-2.56);cyl(q,wood,0,.67,0,.56,1.37,.49,9);for(let h of [.16,1.18])cyl(q,iron,0,h,0,.57,.085,.57,9)
  }
  box(p,wood,s*5.98,.91,.6,3.5,.18,2.05);
  for(let a of [-1,1])for(let b of [-1,1])box(p,timber,s*5.98+a*1.37,.45,.58+b*.83,.19,.91,.19);
  for(let i=0;i<3;i++)cyl(p,0xd08a4d,s*(4.68+i*.62),1.18,.7,.116,.31,.128);
  fire(p,s*4.53,1.13,.18,.79);window3(p,s*2.38,2.67,-3.91,1.18,1.98,true)
 }
 box(p,0x451a17,0,.016,.69,7.8,.042,3.08);
 for(let s of [-1,1])box(p,gilt,0,.045,.69+s*1.37,7.8,.01,.063);
 let roster=ids(g.team).flatMap(i=>Array(g.team[i]).fill(i));if(!roster.length)roster=ids(g.army).slice(0,6);
 roster.forEach((id,i)=>{const x=(i-(roster.length-1)/2)*1.25;let a=persona(x,.05,.8+.33*cos(i*2),id,1.16);a.q.rotation.y=-x*.14+.2;tag(root,x,2.57,a.q.position.z,units[id].name,()=>message(units[id].name,unitInfo(units[id])))});
 viewAt(1.16,1.62,0,.13,.29,1,7.11)
}
function mapStage(){
 const t=g.trip,z=zone(),[x,y]=xy(z.w,t.pos),p=terrain3,tm=DB.tmx[t.ch],num=2.73;
 box(p,0x212222,0,-.53,0,80,.25,64);const ground=soil();
 for(let a=-6;a<=6;a++)for(let b=-5;b<=5;b++){
  const i=position(z.w,x+a,y+b),ok=x+a>=0&&y+b>=0&&x+a<z.w&&y+b<z.h,seen=ok&&z.seen[i],X=num*a,Z=num*b;
  const f=seen&&sites[z.at[i]],valid=ok&&pass(i),next=neighbors(t.pos).includes(i);
  seed=(9172+i*911927)>>>0;
  const q=grp(p,X,0,Z);
  finishAs(box(q,seen?vary(ground,.82+rng()*.34):0x242b2c,0,-.19,0,num-.041,.39,num-.041),3);
  if(!seen){
   for(let j=0;j<2;j++)rock(q,0x2f3535,range(-.85,.85),.043,range(-.92,.92),1.08,range(.25,.87),1.15);
   if(rng()<.42)pine(q,.51,0,-.5,.62,false)
  }else{
   if(!valid)hill(q,0,0,0,1.45,1.72,stoneD);
   else if(f&&i!==z.origin&&!(g.visited[f.id]&&f.deleteByWon)){
    if([2,3,5,6].includes(f.type)&&!/矿|林|山|洞|泉|石场/.test(f.name))house(q,.36,-.38,f.type===3?33:2,.51,.1);
    else if(f.type===7||f.occupy_type===1){const o=grp(q,.24,0,-.41);o.scale.setScalar(.43);gate(o,0,0)}
    else{for(let j=0;j<6;j++)rock(q,stoneD,range(-.72,.71),.25,range(-.84,-.25),.51,range(.39,1.09),.48);pennant(q,.6,1,-.36,.76)}
    tag(p,X,1.82,Z-.28,f.name,()=>travel(i),g.visited[f.id]?'owned':'')
   }else if(i===z.origin){
    tower(q,.77,-.58,.41,1.19,false);if(t.pos!==i)tag(p,X,1.82,Z,'回城',()=>travel(i))
   }else{
    if(climate!=='desert'&&rng()>.52)pine(q,-.9,.016,-.79,.42,climate==='ice');
    if(climate==='desert'){
     for(let o=0;o<4;o++)rock(q,0xdfa259,-1+(i%4)*.18,.064,-.96+o*.18,.56,.075,.12);
     if(i%3===0){cyl(q,0x72713b,.96,.38,-.78,.105,.85,.09,6);beam(q,0x68773d,.96,.3,-.78,.74,.55,-.78,.1)}
    }
    if(climate==='green'){planar(q,0x2c5659,.71,.074,-.66,.53,.316);for(let o=0;o<4;o++)cyl(q,0x6a9148,.92-o*.083,.19,-.95,.058,.48,0,4)}
    if(climate==='ash')for(let o=0;o<3;o++)cyl(q,0x563950,.81+o*.12,.28,-.86,.119,.53+o*.19,0,5)
    for(let j=0;j<6;j++)rock(q,vary(ground,.64),range(-1,1),.014,range(-1,1),.15,.091,.14)
   }
   if(next)tag(p,X,.12,Z+.39,'◆',()=>travel(i),'stepTo');
   if(valid)tiles3.push({x:X,z:Z,i})
  }
 }
 const roster=ids(t.team).flatMap(i=>Array(t.team[i]).fill(i));
 roster.forEach((id,j)=>{
  const a=persona((j%3-(Math.min(roster.length,3)-1)/2)*.66,0,Math.floor(j/3)*.71,id,roster.length===1?.82:.56);a.q.rotation.y=.4
 });
 viewAt(0,.36,0,.46,1.15,1,11.9);
}
function arena(){
 const p=terrain3,b=g.trip.battle;landscape(p,'fight');
 spot(-1.2,3.7,3.5,0xffdcc2,10,8);
 for(let s of [-1,1]){
  for(let i=0;i<4;i++){
   const x=s*(2.39+i*2.07),z=-3.81+.25*i,h=(i===0?3.57:i===1?4.74:range(2.4,5.6));
   box(p,stoneD,x,h/2,z,.71,h,1.03);
   for(let j of [-1,1])cyl(p,stone,x+j*.28,h/2,z+.49,.142,h,.128,8);
   for(let j of [.29,.49,h-.44,h-.28,h-.09])box(p,stoneD,x,j,z,.92,.136,1.36);
   for(let j=0;j<6;j++)rock(p,stoneD,x+range(-.34,.34),h,z+range(-.38,.38),.29,range(.15,.42),.28);
   if(i===1)pennant(p,x,h-.25,z+.72,1.54,true);
   for(let j=0;j<9;j++)rock(p,stoneD,x+range(-.76,.72),.1,z+range(.12,1.02),.33,range(.1,.41),.27);
   if(i===0)for(let k=0;k<8;k++){
    let X=x+s*(k+1)*.225;
    cyl(p,iron,X,1.22,z,.024,2.44,.025);cyl(p,iron,X,2.51,z,.068,.36,0,4);
    for(let j=0;j<4;j++)box(p,stoneD,X,.18+j*.23,z,.233,.238,.24)
   }
   if(i===0)for(let j of [1.17,2.04])box(p,iron,x+s,j,z,2.21,.063,.075)
  }
  for(let j=0;j<8;j++){
   const f=j/8,r=2.39*Math.cos(f*PI*.47);
   box(p,j%2?stone:stoneD,s*r,3.37+2.41*sin(f*PI*.47),-3.82,.68,.44,1).rotation.z=s*f*PI*.47;
   box(p,stoneD,s*r*1.13,3.37+2.71*sin(f*PI*.47),-3.82,.141,.541,1.29).rotation.z=s*f*PI*.47
  }
  for(let i=0;i<13;i++){
   let X=range(4.74,7.25),z=range(-1.4,2.19);
   rock(p,stoneD,s*X,.124,z,.58,range(.2,.43),.47);weeds(p,s*(X-.34),z,.47)
  }
  for(let i=0;i<7;i++){
   const x=range(.91,4.2)*s,z=range(-6.7,-4.1),q=grp(p,x,0,z);
   q.rotation.z=range(-.28,.28);box(q,timber,0,.74,0,.094,1.69,.094);box(q,timber,0,1.21,0,.82,.084,.077);
   rock(q,stoneD,0,.12,0,.57,.29,.47)
  }
  const x=5.39*s,z=-1.95;
  cyl(p,iron,x,.46,z,.25,1,.13);cyl(p,iron,x,.94,z,.18,.27,.49);
  for(let i=0;i<9;i++)shaft(p,iron,[x+.18*sin(i*.698),.84,z+.18*cos(i*.698)],[x+.41*sin(i*.698),1.37,z+.41*cos(i*.698)],.033,.018,4);
  fire(p,x,1.09,z,1.81);spot(x,1.6,z,0xff842c,10,5)
 }
 for(let i=0;i<61;i++){
  let x=range(-5,5),z=range(-2.21,2.54);
  rock(p,0x48423c,x,.036,z,range(.031,.162),.048,range(.061,.177))
 }
 b.rows.forEach((id,i)=>{
  const m=b.rows.length,col=i%3;
  const x=(m===1?-2.33:-1.29-col*1.38),z=(col-1)*.57+(m>3?(i>2?1.24:-1.08):.26);
  const a=persona(x,0,z,id,m>3?.85:m>1?1.02:1.14);a.q.rotation.y=1.07
 });const a=foe(enemy());a.q.rotation.y=-1.19;
 viewAt(0,1.08,0,-.075,b.rows.length>3?.59:.38,1,7.85)
}

function refreshWorld(){
 const t=g.trip,key=splash?'splash':t?.battle?'battle':t?'map':g.intro<9?'prologue':['manor','pub','home','city','forge'][g.page+2];
 let sig=key+(key==='city'?g.lastWork||'':'')+(t&&!splash?(t.battle?[t.ch,enemy().id,t.battle.round,t.battle.rows]:[t.ch,t.pos,count(zone().seen),Object.keys(g.visited).length,t.steps]):key==='splash'?'':JSON.stringify([g.built,g.staff,g.team,g.army]));
 if(sig!==sceneKey){
  const was=mode,change=was!==key;mode=key;sceneKey=sig;
  clearStage();climateSet();
  if(change||key==='city')zoom=1;
  let initial=clock3;
  if(mode==='pub')tavern();
  else if(mode==='map'){
   mapStage();
   if(!change&&lastpos!==t.pos&&Number.isInteger(lastpos)){
    let [x,y]=xy(zone().w,t.pos),[a,b]=xy(zone().w,lastpos);
    if(Math.abs(x-a)+Math.abs(y-b)===1){
     travelDelta.set((a-x)*2.73,0,(b-y)*2.73);lastMove=clock3;walkingUntil=clock3+.32
    }
   }
   lastpos=t.pos
  }else if(mode==='battle')arena();
  else town();
  for(let a of actors)contact(a.q,0,mode==='pub'?.017:.056,0,a.body?1.44:.652,a.body?1.82:.491);
  bake(terrain3);
  if(engine&&change&&mode!=='map')anim.push(t=>{const f=Math.min(1,(t-initial)/1.4);cam.zoom=.94+.06*(1-(1-f)**3);cam.updateProjectionMatrix()});
  cam.zoom=1;cameraUpdate();root.updateMatrixWorld(true);staticSig='';
 }
 const layer=document.querySelector('#anchors');
 if(layer){
  layer.innerHTML=anchors.map((a,i)=>button(a.text,a.fn,'pin '+a.kind,'aria-label="'+(a.kind==='stepTo'?'移动':a.text)+'"')).join('');
  marks=Array.from(layer.children);pinPositions()
 }
}
function pinPositions(){
 marks.forEach((el,i)=>{const a=anchors[i];if(!a)return;
  let [x,y]=project(a.pos);
  el.style.left=x+'px';el.style.top=y+'px';el.style.visibility=(x<24||x>W-24||y<65||y>H-85)?'hidden':'visible'
 })
}
function hitFX(j,damage,heal=0){castFX(j,damage,heal)}
function tick3(time){
 const dt=Math.min(.12,(time-prevTime)/1000);prevTime=time;
 if(document.hidden||!root||practice)return;
 clock3+=dt;
 const t=clock3;
 if(frostLine){effects(t);drawCasts(t);return}
 for(const fn of anim)fn(t);
 if(mode==='map'){
  const f=clamp((walkingUntil-t)/.32,0,1),a=f*f*(3-2*f);
  cam.position.copy(eye).add(aim).addScaledVector(travelDelta,a);cam.updateMatrixWorld();
  for(let m of actors){m.step=f>0;m.q.position.set(m.x+travelDelta.x*a,0,m.z+travelDelta.z*a);if(f)m.q.rotation.y=Math.atan2(-travelDelta.x,-travelDelta.z)}
 }
 for(const a of actors){
  if(mode==='battle'){
   let f=Math.sin(PI*clamp((t-a.action)/.58,0,1)),dir=a.enemy?-1:1;
   a.q.position.x=a.x+dir*((a.ranged?.35:a.enemy?2.38:Math.abs(a.x)+.49)*f-.28*Math.max(0,1-Math.abs(t-a.hit)*5));a.q.position.z=a.z*(1-f)
  }
  if(a.body)beastPose(a,t);else pose(a,t)
 }
 if(!frostLine){if(engine)engine.render(scene3,cam);else softDraw()}
 effects(t);drawCasts(t);pinPositions()
}
function init3(){
 if(engine)engine.setAnimationLoop(tick3);else{const tick=t=>{if(frostLine||t-prevTime>90)tick3(t);requestAnimationFrame(tick)};requestAnimationFrame(tick)}
}
function mapPick(x,y){
 const pt=V(x/W*2-1,1-y/H*2,0).unproject(cam),dir=cam.getWorldDirection(V());pt.addScaledVector(dir,-pt.y/dir.y);
 const tile=tiles3.find(a=>Math.abs(pt.x-a.x)<=1.365&&Math.abs(pt.z-a.z)<=1.365);
 if(tile)travel(tile.i);else notice('请选择可通行的地块')
}
function playGather(k){
 if(k==='gold'){burst(V(0,1,2.55));floatText(V(0,1.65,2.55),'金币 +'+value(3,1));return}
 let a=actors[g.log.some((s,i)=>i<2&&s.includes('石头'))?1:0];if(!a)return;
 const v=V(a.x,1.45,a.z);a.action=clock3;burst(v);floatText(v,g.log.find(v=>v.includes('采集了'))?.split('，')[0]||'采集')
}
const still=document.createElement('canvas');
function softDraw(){
 const ctx=stage.getContext('2d');if(!ctx)return;
 root.updateMatrixWorld();cam.updateMatrixWorld();
 const sig=[W,H,cam.top,...cam.position.toArray()].join(',');
 const moving=new Set(actors.map(a=>a.q));
 if(staticSig!==sig){
  still.width=W;still.height=H;const back=still.getContext('2d');
  back.fillStyle=climate==='desert'?'#66503e':mode==='pub'?'#301d16':'#424c50';back.fillRect(0,0,W,H);
  drawLayer(back,root.children.filter(o=>!moving.has(o)));staticSig=sig
 }
 ctx.drawImage(still,0,0);drawLayer(ctx,[...moving])
}
function drawLayer(ctx,parts){
 const buf=[],m=new T.Matrix4(),view=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
 for(const part of parts)part.traverse(o=>{
  if(!o.isMesh)return;
  const geo=o.geometry,points=geo.attributes.position,colors=geo.attributes.color,index=geo.index;
  m.multiplyMatrices(view,o.matrixWorld);
  const a=V(),b=V(),c=V();
  for(let i=0;i<(index?index.count:points.count);i+=3){
   let k=index?index.getX(i):i;
   a.fromBufferAttribute(points,k).applyMatrix4(m);if(Math.abs(a.x)>1.4||Math.abs(a.y)>1.4)continue;
   b.fromBufferAttribute(points,index?index.getX(i+1):i+1).applyMatrix4(m);c.fromBufferAttribute(points,index?index.getX(i+2):i+2).applyMatrix4(m);
   const area=((b.x-a.x)*(c.y-a.y)-(c.x-a.x)*(b.y-a.y));if(Math.abs(area)<.00001)continue;
   const color=colors?new T.Color().fromBufferAttribute(colors,k):o.material.color.clone();
   const n=V().subVectors(b,a).cross(V().subVectors(c,a)).normalize();
   color.multiplyScalar(o.material.isMeshBasicMaterial?1:.48+Math.abs(-n.x+n.y+n.z*.36)*.53);
   buf.push([a.z+b.z+c.z,color.getStyle(),a.x,a.y,b.x,b.y,c.x,c.y])
  }
 });
 buf.sort((a,b)=>b[0]-a[0]);
 for(let tri of buf){ctx.beginPath();for(let i=2;i<=6;i+=2)ctx.lineTo((1+tri[i])*W/2,(1-tri[i+1])*H/2);ctx.closePath();ctx.fillStyle=ctx.strokeStyle=tri[1];ctx.fill();ctx.lineWidth=.58;ctx.stroke()}
}
