// Battle skeletons. Coordinates are in a 1660-wide camera gate. Each joint
// rotates a rigid piece of the costume. World sockets drive arrows, spell FX and UI.
function passRigs(art){
 const {sin,cos,hypot,atan2,acos,PI}=Math,half=PI/2;
 const clamp=t=>Math.max(0,Math.min(1,t));
 function ramp(t,a,b){const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
 const arc=(t,a,b,c,d)=>ramp(t,a,b)*(1-ramp(t,c,d));
 const add=(p,x,y)=>[p[0]+x,p[1]+y];
 const step=(p,a,r)=>add(p,cos(a)*r,sin(a)*r);
 const local=(p,a,x,y)=>add(p,x*cos(a)-y*sin(a),x*sin(a)+y*cos(a));
 // Atlas bounds, attachment pin and optional polygon for neighboring pieces.
 const parts={
  body:['knightRig',4,72,368,888,207,676,[2,75,368,75,368,480,340,595,370,953,3,958]],
  cape:['knightRig',348,0,764,594,1070,40,[350,329,415,157,1107,1,1104,437,856,523,578,593,507,565,351,586]],
  upper:['knightRig',380,566,223,411,485,652,[376,632,470,566,602,626,601,982,381,982]],
  lower:['knightRig',612,572,191,389,686,645],
  buckler:['knightRig',804,535,293,479,948,740],
  blade:['knightRig',1370,11,166,1008,1452,124,[1370,8,1536,8,1536,1024,1410,1024,1410,245,1370,237]],
  thigh:['knightRig',1133,78,248,411,1221,190,[1135,78,1350,78,1351,251,1383,295,1370,388,1333,413,1268,400,1156,333,1133,320]],
  shin:['knightRig',1126,499,173,370,1214,566,[1128,498,1297,498,1284,780,1261,816,1236,865,1142,857]],
  boot:['knightRig',1140,769,265,172,1204,839,[1140,816,1209,781,1261,785,1308,835,1404,880,1404,941,1140,941]],
  ranger:['partyRig',125,2,344,481,322,473],
  longarm:['partyRig',611,63,408,140,680,137],
  drawarm:['partyRig',600,240,233,218,785,394],
  bow:['partyRig',1205,2,123,477,1301,238],
  monk:['partyRig',91,487,349,530,320,1000],
  blessing:['partyRig',610,539,396,203,680,612],
  sleeve:['partyRig',609,738,298,251,685,796],
  staff:['partyRig',1208,481,96,540,1253,725],
  trunk:['dragonRig',7,1,692,471,345,402],
  tail:['dragonRig',582,577,941,447,690,851,[582,760,1218,761,1270,580,1524,580,1524,1024,582,1024]],
  wing:['dragonRig',700,0,836,513,750,448,[700,0,1536,0,1536,512,1244,512,1242,473,870,463,728,512,700,509]],
  neck:['dragonRig',630,470,615,292,1149,625,[632,555,856,525,1072,471,1245,469,1243,766,957,731,631,712]],
  skull:['dragonRig',51,473,541,547,384,685]
 };
 // Upload each small part once at the resolution of its projected outline.
 const cache={},scales={body:.50,cape:.56,upper:.48,lower:.47,buckler:.47,blade:.44,thigh:.64,shin:.58,boot:.56,ranger:1,longarm:.64,drawarm:.78,bow:.88,monk:.94,blessing:.6,sleeve:.58,staff:.98,trunk:.96,tail:.54,wing:.95,neck:.82,skull:.74};
 function texture(name){
  if(cache[name])return cache[name];
  const [im,x,y,w,h,px,py,mask]=parts[name],img=art[im];
  if(!img?.complete||!img.naturalWidth)return;
  const s=scales[name],sheet=document.createElement('canvas');
  sheet.width=Math.ceil(w*s)+4;sheet.height=Math.ceil(h*s)+4;
  const c=sheet.getContext('2d');c.setTransform(s,0,0,s,2-s*x,2-s*y);
  if(mask){
   c.beginPath();c.moveTo(mask[0],mask[1]);
   for(let i=2;i<mask.length;i+=2)c.lineTo(mask[i],mask[i+1]);
   c.closePath();c.clip()
  }
  c.imageSmoothingQuality='high';c.drawImage(img,x,y,w,h,x,y,w,h);
  return cache[name]=[sheet,x-px-2/s,y-py-2/s,sheet.width/s,sheet.height/s]
 }
 function draw(c,p){
  for(const item of p.layers){
   if(typeof item==='function'){item(c);continue}
   const [name,q,a,s,reverse]=item,tex=texture(name);if(!tex)continue;
   c.save();c.translate(q[0],q[1]);c.rotate(a);c.scale(reverse?-s:s,s);
   c.drawImage(...tex);c.restore()
  }
 }
 function leg(layers,H,F,k){
  const B=add(F,-3*k,-32*k),dx=B[0]-H[0],dy=B[1]-H[1],length=hypot(dx,dy);
  const d=Math.max(1,length),L=Math.max(93*k,d*.478+.01),M=Math.max(103*k,d*.522+.01);
  const thigh=atan2(dy,dx)-acos(Math.min(1,(L*L+d*d-M*M)/(2*d*L)));
  const K=step(H,thigh,L),shin=atan2(B[1]-K[1],B[0]-K[0]);
  layers.push(['thigh',H,thigh-1.04,L/188],['shin',K,shin-1.608,M/273],['boot',B,0,.344*k])
 }
 // Foot contacts follow a diagonal path into the scene. Hip depth controls apparent scale.
 function knight(dt,t,br,bash,idle){
  let layers=[];
  const wind=arc(dt,0,.18,.19,.358),drive=arc(dt,.155,.385,.465,.9),cut=arc(dt,.195,.435,.48,.843);
  const stride=arc(dt,.159,.365,.53,.912),block=arc(br,.02,.278,.625,.954)*(1-drive);
  const push=bash?arc(br,.375,.46,.47,.82):0;
  const z=stride-.102*wind,k=1-.058*z,A=[518+107*z-12*push,790-46*z];
  const idleY=idle*2.1*sin(t*2.85),H=add(A,0,(-204+14*wind+40*cut+31*block+6*push+idleY)*k);
  const lean=.036+.018*idle*sin(t*2.1)-.168*wind+.39*cut+.26*block-.08*push;
  const behind=arc(dt,.215,.396,.481,.796),ahead=arc(dt,.122,.338,.593,.89);
  const far=[392+113*behind,777-42*behind-14*sin(behind*PI)],near=[607+129*ahead,793-50*ahead-16*sin(ahead*PI)];
  const farHip=local(H,lean,-22*k,0),nearHip=local(H,lean,19*k,0);
  leg(layers,farHip,far,k);leg(layers,nearHip,near,k);
  const shoulder=local(H,lean,31*k,-91*k),clasp=local(H,lean,-3*k,-125*k);
  const guard=local(H,lean,(-67+164*block)*k,(-64-29*block)*k);
  if(block>.001)layers.push(['upper',local(H,lean,-26*k,-87*k),-1.46*block,.31*k]);
  layers.push(['buckler',guard,.19-.36*block,.343*k],['body',H,lean,.368*k]);
  const flutter=-.021+.047*idle*sin(t*2.41)+.025*idle*sin(t*4.2)+.27*arc(dt,.105,.328,.41,.81)+.13*block;
  layers.push(['cape',clasp,flutter-.06,.395*k]);
  const raise=arc(dt,0,.216,.223,.426),reach=arc(dt,.195,.354,.386,.704);
  const pa=1.17-3.11*raise-.906*reach+.55*block+.47*wind+.015*idle*cos(t*2.9);
  const fa=.81-2.34*raise-.681*reach+.29*block-.42*wind+.035*idle*sin(t*2.15);
  const elbow=step(shoulder,pa,63*k),hand=step(elbow,fa,70*k);
  const flip=arc(dt,0,.217,.218,.452);
  const angle=.311-3.15*flip-.038*reach+.222*cut+.193*block+.022*idle*sin(t*2.39);
  const bladeScale=k*(1-.451*arc(dt,.001,.08,.089,.168));
  const tip=step(hand,angle,239*bladeScale);
  layers.push(['upper',shoulder,pa-1.51,.302*k],['blade',hand,angle-half,.269*bladeScale],['lower',elbow,fa-1.356,.285*k]);
  return {i:0,layers,xy:A,feet:[far,near],torso:local(H,lean,7,-64),tip,hand,guard,angle,k}
 }
 function archer(dt,t,br,idle){
  const layers=[],xy=[318,796],k=.873;
  const up=arc(dt,0,.238,.434,.84),pull=arc(dt,.06,.289,.336,.637),snap=arc(dt,.321,.386,.406,.57);
  const bend=.013*idle*sin(t*2.45)-.023*pull+.071*arc(br,.142,.37,.565,.854)+.029*snap;
  const shoulder=local(xy,bend,19*k,-357*k),angle=.41-.574*up-.078*snap+.019*idle*cos(t*2.14);
  const grip=step(shoulder,angle,119),bowAngle=angle+.053*snap;
  const root=local(xy,bend,12*k,-353*k);
  const fore=1.05*angle+.731-.55*pull-.51*snap;
  const fingers=local(root,fore,9,-54);
  const nock=step(grip,angle+PI,61+57*pull),q=add(root,nock[0]-fingers[0]-11*snap,nock[1]-fingers[1]-6*snap);
  const release=ramp(dt,.321,.351),reload=ramp(dt,.665,.815);
  const drawn=local(q,fore,9,-54),anchor=step(grip,bowAngle+PI,39);
  const hold=1-release+reload;
  const string=add(anchor,(drawn[0]-anchor[0])*hold,(drawn[1]-anchor[1])*hold);
  const tip=step(string,angle,149);
  layers.push(['bow',grip,bowAngle,.682],['longarm',shoulder,angle+.02,.403],['ranger',xy,bend,k],c=>{
   c.save();c.strokeStyle='#c1ac88';c.lineWidth=1.25;
   c.beginPath();c.moveTo(...local(grip,bowAngle,-46,-152));c.lineTo(...string);c.lineTo(...local(grip,bowAngle,-45,151));c.stroke();
   if(hold>0){
    c.globalAlpha=hold;c.translate(...string);c.rotate(angle);
    c.fillStyle='#523c23';c.fillRect(0,-1.5,146,3);c.fillStyle='#c7b79f';c.fillRect(0,-1.5,146,1);
    c.beginPath();c.moveTo(151,0);c.lineTo(137,-4);c.lineTo(138,3);c.fill()
   }
   c.restore()
  },['drawarm',q,fore,.52]);
  return {i:1,layers,xy,stringParts:[local(grip,bowAngle,-46,-152),string,local(grip,bowAngle,-45,151),tip,hold],torso:local(xy,bend,0,-204),tip:dt>.32?grip:tip,hand:grip}
 }
 function healer(dt,t,br,idle){
  const xy=[131,749],k=.682,sway=idle*sin(t*2.05),cast=arc(dt,.148,.558,.69,1.09),raise=arc(dt,0,.402,.571,1.021);
  const a=.016*sway-.045*raise+.1*cast+.064*arc(br,.182,.475,.61,.918);
  const root=local(xy,a,16,-258),near=local(xy,a,20,-256),reach=1.389-1.657*cast+.014*sway;
  const arm=.419-.918*raise+.014*sway,grip=local(near,arm,68,5),staff=-.028+.17*cast-.143*raise;
  const layers=[['blessing',root,reach,.389],['monk',xy,a,k],['staff',grip,staff,.782],['sleeve',near,arm,.382]];
  return {i:2,layers,xy,torso:local(xy,a,1,-189),tip:local(grip,staff,0,-118),hand:local(root,reach,111,-6)}
 }
 function dragon(t,br,hits,heat,idle){
  const xy=[1126,592],breathe=idle*sin(t*1.824);
  const load=ramp(heat,.615,.994),intake=br<.26?1-ramp(br,.024,.26):0;
  const coil=Math.max(load,intake),rush=arc(br,.04,.27,.59,.951);
  let jolt=0,flare=0,flick=0;
  for(const [d,strength] of hits){
   jolt+=strength*(arc(d,0,.119,.128,.521)-.089*arc(d,.35,.563,.58,.77));
   flare+=strength*arc(d,.054,.233,.25,.663);flick+=strength*arc(d,.147,.36,.394,.82)
  }
  jolt=Math.min(jolt,1.19);flare=Math.min(flare,1.22);
  const recoil=jolt*(1-.65*rush);
  const tail=add(xy,128,-101),wing=add(xy,21,-194),far=add(xy,-127,-191);
  const wa=-.08+.036*breathe+.11*coil-.104*rush+.112*flare;
  const root=add(xy,-15,-225);
  const arch=.103+.032*breathe+.375*coil-.163*rush+.365*recoil;
  const cranium=local(root,arch,-149+22*recoil,25+39*rush);
  const pitch=-.126+.027*idle*sin(t*1.82-.53)+.095*coil-.061*rush+.16*recoil;
  const scale=.449+.026*rush-.024*recoil;
  const eye=local(cranium,pitch,-52*scale,-26*scale),mouth=local(cranium,pitch,-123*scale,122*scale);
  const layers=[['tail',tail,.062+.073*idle*sin(t*1.42-.8)-.16*flick+.061*rush,.407],
   ['wing',far,-.046-wa*.62,.564,true],['wing',wing,wa,.592],
   ['trunk',xy,0,.784],['neck',root,arch,.47],['skull',cranium,pitch,scale]];
  return {i:3,layers,xy,other:local(cranium,pitch,-191*scale,-26*scale),torso:root,hand:eye,tip:mouth,pitch,recoil,coil,rush}
 }
 function pose(t,heat,shots,reduced){
  const since=i=>{const a=shots.findLast(a=>a.role===i&&a.t<=t);return a?t-a.t:99};
  const breath=shots.findLast(a=>a.role===-1),br=since(-1),idle=reduced?0:1;
  const hits=shots.filter(a=>a.role>=0&&a.damage&&t>=a.t+a.hit).map(a=>[t-a.t-a.hit,a.role===0?1:.72]);
  // The viewing direction is 38 degrees from the party line. Actors keep their
  // feet on the perspective pavement while the knight closes the distance.
  const dt=since(0),hero=knight(dt,t,br,breath?.damage,idle),rush=arc(dt,.128,.368,.521,.916);
  const bearing=38*PI/180;
  const anchor=[1126-651*Math.cos(bearing),598+651*Math.sin(bearing)*.619];
  const x=anchor[0]+rush*80,y=anchor[1]-rush*155,k=1.246-.205*rush;
  const project=([a,b])=>[x+(a-hero.xy[0])*k,y+(b-hero.xy[1])*k];
  for(const layer of hero.layers){layer[1]=project(layer[1]);layer[3]*=k}
  for(const key of ['hand','tip','guard','torso'])hero[key]=project(hero[key]);
  hero.feet=hero.feet.map(project);hero.xy=[x,y];
  return [hero,archer(since(1),t,br,idle),healer(since(2),t,br,idle),dragon(t,br,hits,heat,idle)]
 }
 return {pose,draw,texture,parts}
}
