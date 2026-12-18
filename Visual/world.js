// Small, deterministic 3D stage. No renderer code draws from the game RNG.
const T=THREE, PI=Math.PI,TAU=2*PI,{sin,cos}=Math;
const V=(...a)=>new T.Vector3(...a);
let seed=8;
function rng(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
const range=(a,b)=>a+(b-a)*rng(),choose=a=>a[Math.floor(rng()*a.length)];
const scene3=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,180),stage=document.getElementById('world'),film=document.getElementById('fx'),ink=film.getContext('2d');
let engine,root,terrain3,actors=[],anim=[],lights=[],anchors=[],tiles3=[],marks=[],smoke=[],mode='',sceneKey='',clock3=0,prevTime=0,W=1,H=1,aspect=1,zoom=1,aim,eye,span,skyColor,subj,prevBuilt={},lastpos,walkingUntil=0,travelDelta=V(),lastMove=0,FX=[],introductory=false;
try{
 engine=new T.WebGLRenderer({canvas:stage,antialias:true,alpha:true,powerPreference:'high-performance'});
 engine.shadowMap.enabled=true;engine.shadowMap.type=T.PCFShadowMap;
}catch(err){console.warn('软件绘制',err)}
const sun=new T.DirectionalLight(0xffe5c3,2.2),hemi=new T.HemisphereLight(0xc1d9ff,0x625372,1.65),rim=new T.DirectionalLight(0x97ceff,1.1);
sun.position.set(-14,21,9);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-19,right:19,top:19,bottom:-19,near:1,far:64});
sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00017;sun.shadow.normalBias=.018;sun.shadow.radius=1.65;
rim.position.set(4,5,-9);scene3.add(sun,hemi,rim);
const mat=new T.MeshStandardMaterial({roughness:.88,vertexColors:true,flatShading:true,side:T.DoubleSide}),lit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
const geos={},mats={};
function grp(p,x=0,y=0,z=0){const o=new T.Group();p.add(o);o.position.set(x,y,z);return o}
function mesh(p,geo,c,x,y,z,w,h,d,shine=false){
 let key=c+':'+shine;
 const mm=mats[key]??=(shine?new T.MeshBasicMaterial({color:c,side:T.DoubleSide}):new T.MeshStandardMaterial({color:c,roughness:.85,flatShading:true,side:T.DoubleSide}));
 let o=new T.Mesh(geo,mm);
 o.userData.kind= c===stone||c===stoneD?1:c===wood||c===timber?2:c===iron||c===gilt?4:c===red?5:0;
 o.position.set(x,y,z);o.scale.set(w,h,d);p.add(o);o.castShadow=!shine;o.receiveShadow=!shine;return o
}
function box(p,c,x,y,z,w,h,d,L=false){return mesh(p,geos.box??=new T.BoxGeometry(),c,x,y,z,w,h,d,L)}
function rock(p,c,x,y,z,w,h=w,d=w,L=false){return mesh(p,geos.gem??=new T.DodecahedronGeometry(1),c===stoneD?0x505554:c,x,y,z,w,h,d,L)}
function cyl(p,c,x,y,z,r,h,top=r,N=8,L=false){
 const k=N+':'+Math.round(top/r*100);
 return mesh(p,geos[k]??=new T.CylinderGeometry(top/r,1,1,N),c,x,y,z,r,h,r,L)
}
function beam(p,c,x,y,z,a,b,d,r=.065,L=false){
 const v=V(a-x,b-y,d-z);const o=box(p,c,(x+a)/2,(y+b)/2,(z+d)/2,r,v.length(),r,L);o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return o
}
function tri(p,c,a,b,d,L=false){
 const bank=p.userData.facets??=[[],[]];bank[+L].push(c,...a,...b,...d)
}
function vary(c,f){return new T.Color(c).multiplyScalar(f).getHex()}
function planar(p,c,x,y,z,w,d){const o=mesh(p,geos.flat??=new T.CircleGeometry(1,14),c,x,y,z,w,d,1);o.rotation.x=-PI/2;return o}
// Merge stationary geometry in model space. Keep articulated limbs as separate groups.
function bake(p){
 p.updateWorldMatrix(true,true);const inv=p.matrixWorld.clone().invert(),parts=[[[],[],[]],[[],[],[]]],v=V(),m=new T.Matrix4();
 p.traverse(o=>{
  if(o.userData.facets){
   m.multiplyMatrices(inv,o.matrixWorld);
   o.userData.facets.forEach((faces,idx)=>{
    const [verts,colors,kinds]=parts[idx],col=new T.Color();
    for(let i=0;i<faces.length;i+=10){
     col.setHex(faces[i]);
     for(let k=1;k<10;k+=3){
      v.fromArray(faces,i+k).applyMatrix4(m);verts.push(v.x,v.y,v.z);colors.push(col.r,col.g,col.b);kinds.push(0)
     }
    }
   });delete o.userData.facets
  }
  if(!o.isMesh)return;
  let [verts,colors,kinds]=parts[+!!o.material.isMeshBasicMaterial],geo=o.geometry,pos=geo.attributes.position,col=geo.attributes.color,idx=geo.index;
  m.multiplyMatrices(inv,o.matrixWorld);
  for(let j=0,n=idx?idx.count:pos.count;j<n;j++){
   let i=idx?idx.getX(j):j;v.fromBufferAttribute(pos,i).applyMatrix4(m);
   verts.push(v.x,v.y,v.z);kinds.push(geo.attributes.kind?.getX(i)??o.userData.kind??0);const C=o.material.color;
   if(col)colors.push(col.getX(i),col.getY(i),col.getZ(i));else colors.push(C.r,C.g,C.b)
  }
  if(geo.userData.one)geo.dispose()
 });
 p.clear();
 for(let n=0;n<2;n++){
  let [a,b,k]=parts[n];if(!a.length)continue;
  let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(a,3));geo.setAttribute('color',new T.Float32BufferAttribute(b,3));geo.setAttribute('kind',new T.Float32BufferAttribute(k,1));geo.computeVertexNormals();geo.userData.one=true;
  let o=new T.Mesh(geo,n?lit:mat);o.castShadow=o.receiveShadow=!n;p.add(o)
 }
 return p
}
function absolute(p,x,y,z){return p.localToWorld(V(x,y,z))}
function lamp(p,x,y,z,r=.6,c='255,146,47'){lights.push([absolute(p,x,y,z),r,c,rng()*TAU])}
function tag(p,x,y,z,text,fn,kind=''){anchors.push({pos:absolute(p,x,y,z),text,fn,kind})}
function fire(p,x,y,z,scale=1){
 const pos=absolute(p,x,y,z),q=grp(root,...pos.toArray());q.scale.setScalar(scale);
 for(let i=0;i<9;i++){let o=rock(q,i%3?0xed4910:0xffcc6c,range(-.14,.14),.031,range(-.14,.14),.077,.059,.074,true)}bake(q)
 flame3(q);lamp(p,x,y+.2,z,.81*scale);anim.push(t=>q.scale.y=scale*(.9+.22*sin(t*12+x)+.09*cos(t*19)));
 smoke.push([pos,scale,true])
}
function spot(x,y,z,c,power,r){
 const l=new T.PointLight(c,power,r,1.75);l.position.set(x,y,z);root.add(l);return l
}
function project(v){const q=v.clone().project(cam);return [(1+q.x)*W*.5,(1-q.y)*H*.5,q.z]}
let defaultAim;
function viewAt(x,y,z,dx,dy,dz,height){
 aim=V(x,y,z);defaultAim=aim.clone();eye=V(dx,dy,dz).normalize().multiplyScalar(53);span=height;
 cameraUpdate()
}
function cameraUpdate(){
 if(!aim)return;
 const ratio=mode==='battle'?1.4:mode==='pub'?1.34:1.22;
 const h=span/zoom*(aspect<ratio?Math.min(mode==='battle'||mode==='pub'?3.2:1.9,ratio/aspect):1);
 cam.top=h/2;cam.bottom=-h/2;cam.left=-h*aspect/2;cam.right=-cam.left;
 cam.position.copy(aim).add(eye);cam.lookAt(aim);cam.updateProjectionMatrix();cam.updateMatrixWorld()
}
function fit(){
 W=innerWidth;H=innerHeight;aspect=W/H;
 const d=Math.min(devicePixelRatio,1.65,Math.sqrt(2550000/(W*H)));
 if(engine){engine.setPixelRatio(d);engine.setSize(W,H,false)}else{stage.width=W;stage.height=H}
 film.width=Math.round(W*d);film.height=Math.round(H*d);ink.setTransform(d,0,0,d,0,0);cameraUpdate()
}
const frost=Array.from({length:165},()=>[rng(),rng(),rng()*1.6+.5,range(0,6)]);
function halo(x,y,r,c,alpha){
 const a=ink.createRadialGradient(x,y,0,x,y,r);
 a.addColorStop(0,'rgba('+c+','+alpha+')');a.addColorStop(.24,'rgba('+c+','+alpha*.5+')');a.addColorStop(1,'rgba('+c+',0)');ink.fillStyle=a;ink.fillRect(x-r,y-r,r*2,r*2)
}
function effects(t){
 ink.clearRect(0,0,W,H);frozenBackdrop(t);const u=H/(cam.top*2);
 ink.globalCompositeOperation='lighter';
 for(let [pos,r,c,ph] of frostLine?[]:lights){
  const [x,y]=project(pos);if(x<-50||y<-50||x>W+50||y>H+50)continue;
  halo(x,y,u*r*(1+.06*sin(ph+t*5)),c,.26+.06*sin(t*4+ph))
 }
 for(const [pos,k,sparks] of frostLine?[]:smoke){
  if(mode==='pub'&&k>1)continue;
  const [x,y]=project(pos);
  if(sparks&&!engine){
   let s=u*k;
   halo(x,y-s*.21,s*.75,'254,79,14',.4);
   for(let j=0;j<10;j++){
    const r=t*(6.38+j*.35)+j*319+pos.x,f=.31+.085*sin(r)+.075*cos(r*1.7);
    let sx=x+s*(.109*cos(j*1.96)+.025*cos(r*1.31)),sy=y+.01*s,d=s*(.032+.012*sin(r)),ex=sx+s*(.04+.09*sin(r)),ey=y-s*f*(1-j*.05);
    let gradient=ink.createLinearGradient(0,y,0,ey);
    gradient.addColorStop(0,'rgba(255,165,47,.74)');gradient.addColorStop(.4,'rgba(240,87,14,.57)');gradient.addColorStop(1,'rgba(241,42,6,0)');
    ink.fillStyle=gradient;ink.beginPath();ink.moveTo(sx-d,sy);ink.bezierCurveTo(sx-d*2,y-s*f*.42,ex+d*1.2,ey+s*.12,ex,ey);ink.quadraticCurveTo(sx+d*2.8,y-s*f*.45,sx+d,sy);ink.fill()
   }
  }
  for(let i=0;i<10;i++){
   const f=(t*(sparks?.74:.24)+i*.10+pos.x+100)%1;
   const dx=(sin(i*13+f*4)*.1+f*f*(sparks?.23:.68))*u*k,dy=-u*k*f*(sparks?1.15:1.6);
   if(!sparks)halo(x+dx,y+dy,(.18+f*.4)*k*u,'189,194,200',.16*(1-f));
   else{ink.fillStyle='rgba(255,176,70,'+(1-f)+')';ink.fillRect(x+dx,y+dy,1.22,1.97)}
  }
 }
 for(let a of FX){
  const f=clamp((t-a.t)/a.life,0,1);
  if(f<=0||f>=1)continue;
  const [x,y]=project(a.p);ink.globalAlpha=Math.min(1,(1-f)*2);
  if(a.type==='text'){ink.font='bold '+Math.max(18,Math.min(33,H*.035))+'px Georgia,SimSun';ink.textAlign='center';ink.strokeStyle='#100c09';ink.lineWidth=4;ink.strokeText(a.txt,x,y-75*f);ink.fillStyle=a.color;ink.fillText(a.txt,x,y-75*f)}
  else if(a.type==='bolt'){let [ex,ey]=project(a.end);let X=x+(ex-x)*f,Y=y+(ey-y)*f-Math.sin(PI*f)*35;halo(X,Y,43,a.color,1);ink.strokeStyle='rgba('+a.color+',.94)';ink.lineWidth=4;ink.beginPath();ink.moveTo(X,Y);ink.lineTo(X-(ex-x)*.18,Y-(ey-y)*.18);ink.stroke()}
  else if(a.type==='slash'){ink.lineWidth=7*(1-f);ink.strokeStyle='rgba('+a.color+',.92)';ink.beginPath();ink.ellipse(x,y,1.05*u,.48*u,-.7,-2+f,1+f);ink.stroke()}
  else{for(let i=0;i<19;i++){let r=f*(.3+(i%6)*.22)*u;ink.fillStyle='rgba('+a.color+',.95)';ink.fillRect(x+cos(i*2.4)*r,y+sin(i*2.4)*r+f*f*30,3,3)}halo(x,y,u*.7,a.color,(1-f)*.65)}
  ink.globalAlpha=1
 }
 FX=FX.filter(a=>t<a.t+a.life);
 ink.globalCompositeOperation='source-over';
 if(mode!=='pub'&&!document.hidden)for(const [a,b,k,s] of frost){
  let x=(a*W+23*t*k+12*sin(t*.75+s))%(W+16),y=(b*H+28*t*k)%(H+20);
  ink.fillStyle=climate==='desert'?'#ffd38a77':climate==='green'?'#aaee8080':'rgba(230,247,255,'+(.18+.17*k)+')';
  ink.beginPath();ink.arc(x,y,k*.82,0,TAU);ink.fill()
 }
}
function burst(p,color='255,172,65',delay=0){FX.push({p,t:clock3+delay,life:.48,color})}
function floatText(p,txt,color='#ffdd85',delay=0){FX.push({type:'text',p,txt,color,t:clock3+delay,life:1.18})}
function clearStage(){
 if(root){root.traverse(o=>{if(o.geometry?.userData.one)o.geometry.dispose()});scene3.remove(root)}
 root=grp(scene3);terrain3=grp(root);actors=[];anim=[];lights=[];anchors=[];smoke=[];tiles3=[];marks=[];FX=[];seed=12;
}
fit();
