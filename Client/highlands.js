// Isometric expedition scene. The camera follows the party between saved landmarks.
const highlands=(()=>{
 const size=2.73,reach=9,subdivisions=6;
 let assets,previous,course,terrainRoot,buttons=[];
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 const noise=(x,y,k=0)=>{let v=Math.imul(x,73856093)^Math.imul(y,19349663)^Math.imul(k+17,83492791);v=Math.imul(v^v>>>16,0x7feb352d);v=Math.imul(v^v>>>15,0x846ca68b);return ((v^v>>>16)>>>0)/4294967296};
 function load(){
  const texture=(name)=>{
   const tex=new T.TextureLoader().load(name+'.png');
   tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex
  };
  const land=texture('tundra');land.wrapS=land.wrapT=T.RepeatWrapping;
  const layer=name=>new T.MeshBasicMaterial({map:texture(name),alphaTest:.36,alphaToCoverage:true,vertexColors:true,side:T.DoubleSide});
  return {ground:new T.MeshLambertMaterial({map:land,vertexColors:true}),pines:layer('crags'),sites:layer('outposts')}
 }
 function buildMesh(geo,material){
  geo.userData.one=true;
  const o=new T.Mesh(geo,material);terrainRoot.add(o);return o
 }
 function scatter(){
  const vertices=[],uv=[],colors=[],idx=[];
  const right=V(1,0,0).applyQuaternion(cam.quaternion),up=V(0,1,0).applyQuaternion(cam.quaternion),front=eye.clone().normalize();
  function put(k,x,y,z,w,light=1,base=.16,mirror=false){
   const off=vertices.length/3,u=k%4/4,v=1-Math.floor(k/4)/4;
   for(const [i,j] of [[0,0],[1,0],[1,1],[0,1]]){
    const p=V(x,y,z).addScaledVector(right,(i-.5)*w).addScaledVector(up,(j-base)*w).addScaledVector(front,w*base*.66);
    vertices.push(...p.toArray());uv.push(u+.0015+(mirror?1-i:i)*.247,v-.2485+j*.247);
    const lum=light*(j?1:.79);
    colors.push(lum*(light<.5?.78:1),lum,lum*(light<.5?1.13:1))
   }
   idx.push(off,off+1,off+2,off,off+2,off+3)
  }
  function finish(material){
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   geo.setIndex(idx);buildMesh(geo,material)
  }
  return {put,finish}
 }
 function art(f){
  if(f.type===1)return 0;
  if(f.type===4)return 1;
  if(f.id===104)return 2;
  if(f.id===105)return 3;
  if(f.id===138)return 12;
  if(f.id===139)return 13;
  if(f.id===141)return 5;
  if(f.type===7||f.occupy_type===1)return 10;
  if(f.type===3)return 14;
  if(f.type===5)return f.id===134?-1:7;
  if(/矿/.test(f.name))return 4;
  if(/泉|神像/.test(f.name))return 15;
  if(/洞|窟|窖|地牢/.test(f.name))return 5;
  if(/屋|庇护/.test(f.name))return 6;
  if(/村|镇/.test(f.name))return 9;
  if(/教堂|神庙/.test(f.name))return 11;
  if(/林/.test(f.name))return -1;
  return f.type===6?12:8
 }
 const lift=(x,z)=>.105*sin(x*1.4+z*.87)+.064*cos(z*2.19-x*.38)+.031*sin(x*4.2+z*.43);
 function terrain(z,x,y){
  if(terrainRoot){terrainRoot.traverse(o=>{if(o.geometry?.userData.one)o.geometry.dispose()});terrainRoot.removeFromParent()}
  terrainRoot=grp(terrain3);lights=[];tiles3=[];buttons=[];
  const trees=scatter(),posts=scatter();
  const D=2*reach+1,N=D*subdivisions;
  const geo=new T.PlaneGeometry(D*size,D*size,N,N);geo.rotateX(-Math.PI/2);
  const p=geo.attributes.position,uv=geo.attributes.uv,rgb=new Float32Array(p.count*3);
  const inside=(a,b)=>a>=0&&a<z.w&&b>=0&&b<z.h;
  const visible=(a,b)=>inside(a,b)&&!!z.seen[b*z.w+a];
  const tint=climate==='desert'?[1.26,.78,.37]:climate==='green'?[.53,.69,.45]:climate==='ash'?[.56,.44,.5]:[.84,.92,.99];
  const gridCoord=(i,j)=>j*(N+1)+i;
  for(let n=0;n<p.count;n++){
   const a=x+p.getX(n)/size,b=y+p.getZ(n)/size,i=Math.round(a),j=Math.round(b),isKnown=visible(i,j);
   const sx=a>i?1:-1,sy=b>j?1:-1;
   const fx=clamp((Math.abs(a-i)-.26)*2.1,0,.5),fy=clamp((Math.abs(b-j)-.26)*2.1,0,.5);
   const vis=((+isKnown)*(1-fx)+(+visible(i+sx,j))*fx)*(1-fy)+((+visible(i,j+sy))*(1-fx)+(+visible(i+sx,j+sy))*fx)*fy;
   const stone=sin(a*5.81+b*1.2)*cos(b*3.7-a*.25);
   const lum=(.15+.81*vis)*(.95+stone*.065+.06*noise(Math.round(a*18),Math.round(b*18),7));
   p.setY(n,lift(a,b)+stone*.036+(1-vis)*(.22+.17*sin(b*2+a*2.5)));
   for(let k=0;k<3;k++)rgb[n*3+k]=lum*tint[k];
   uv.setXY(n,a/4.4,1-b/4.4)
  }
  function shade(a,b,r,strength){
   const cx=(a+reach+.5)*subdivisions,cz=(b+reach+.5)*subdivisions,R=r*subdivisions;
   for(let j=Math.max(0,Math.floor(cz-R));j<=Math.min(cz+R,N);j++)for(let i=Math.max(0,Math.floor(cx-R));i<=Math.min(cx+R,N);i++){
    const d=((i-cx)**2+(j-cz)**2)/(R*R);if(d>=1)continue;
    const at=gridCoord(i,j)*3,v=1-strength*(1-d)**2;
    for(let k=0;k<3;k++)rgb[at+k]*=v
   }
  }

  for(let b=-reach;b<=reach;b++)for(let a=-reach;a<=reach;a++){
   const i=x+a,j=y+b,key=position(z.w,i,j),seen=visible(i,j),rnd=k=>noise(i,j,k),X=a*size,Z=b*size;
   const h=lift(i,j),valid=seen&&pass(key);
   if(!seen||!valid){
    const rim=visible(i+1,j)||visible(i-1,j)||visible(i,j-1)||visible(i,j+1);
    const high=!inside(i,j)||seen||rnd(0)<.28;
    const w=(high?3.3+rnd(8)*1.35:2.35+rnd(8)*2.1)*(rim&&a*.5+b>0?.69:1);
    const index=high?4+Math.floor(rnd(1)*4):Math.floor(rnd(1)*4);
    const dx=(rnd(2)-.5)*.48,dz=(rnd(3)-.5)*.44;
    shade(a+dx,b+dz,.82,.82);
    trees.put(index,X+dx*size,h+.21,Z+dz*size,w,seen?.78:rim?.52:.285,high?.21:.13,rnd(9)<.5);
    if(!rim||rnd(7)>.5)trees.put(high?Math.floor(rnd(5)*3):12,X-1.06,h+.24,Z-.9,1.7+rnd(4)*1.5,.35,.18);
    continue
   }
   tiles3.push({i:key,x:X,z:Z});
   const home=key===z.origin,f=sites[z.at[key]],active=f&&!home&&!(f.deleteByWon&&g.visited[f.id]);

   if(active||home){
    const k=home?0:art(f),w=home?2.68:[12,13].includes(k)?2.85:2.27;
    const sx=home?1.25:.98,sz=home?-.93:-.78;
    const X1=X+sx,Z1=Z+sz;
    shade(a+sx/size,b+sz/size,.62,.89);
    (k<0?trees:posts).put(k<0?3:k,X1,h,Z1,w,1.16,.19);
    if(home||[6,7,10,13,15].includes(k))lights.push([V(X1,h+.39,Z1),.79,[10,15].includes(k)?'100,195,255':'255,144,39',rnd(2)*6]);
    buttons.push({key,label:home?'回城':f.name,pos:V(X1,h+.05,Z1),owned:!home&&!!g.visited[f.id],collected:!home&&!!z.used[f.id]})
   }else{
    const dx=rnd(1)<.5?-.36:.36,dz=rnd(2)<.5?-.33:.33;
    if(rnd(3)<.76){
     const pine=rnd(4)<.42;
     trees.put(pine?0:10+Math.floor(rnd(9)*3),X+dx*size,h,Z+dz*size,pine?1.57:.43+rnd(5)*.66,.96,.18);
     shade(a+dx,b+dz,pine?.25:.17,.56)
    }
    
   }
  }
  geo.setAttribute('color',new T.BufferAttribute(rgb,3));geo.computeVertexNormals();
  buildMesh(geo,assets.ground).receiveShadow=true;

  trees.finish(assets.pines);posts.finish(assets.sites)
 }
 function mount(changed){
  const t=g.trip,z=zone(),[x,y]=xy(z.w,t.pos);
  const reset=changed||previous?.z!==z||course!==root;
  const recenter=reset||Math.abs(x-previous.x)>=2||Math.abs(y-previous.y)>=2;
  if(reset){
   terrainRoot=null;
   assets??=load();zoom=1;
   viewAt(0,.36,0,.53,1.06,1,13.4);cam.zoom=1;cameraUpdate();
   scene3.fog=new T.Fog(0x697983,51.9,66);
   sun.intensity=1.82;hemi.intensity=1.12;rim.intensity=1.1;
   const torch=new T.PointLight(0xffc184,6,3.65,1.7);
   root.add(torch);torch.position.set(.5,1.87,1.74);root.userData.torch=torch;
   const roster=ids(t.team).flatMap(i=>Array(t.team[i]).fill(i));
   roster.forEach((id,j)=>{
    const side=(j%3-(Math.min(roster.length,3)-1)/2)*.5;
    const a=persona(side,0,Math.floor(j/3)*.47,id,roster.length===1?.59:.48);
    contact(a.q,0,.052,0,.62,.51);a.q.rotation.y=roaming.state().heading;a.trailOffset=(j*.382)%1
   });
   course=root
  }
  const revision=[count(z.seen),Object.keys(g.visited).length,Object.keys(z.used).length].join('/');
  if(recenter||revision!==previous.revision){
   terrain(z,x,y);fieldFog.update(z,x,y);previous={z,x,y,revision}
  }
  const layer=$('#anchors');layer.classList.add('highlandPins');
  layer.innerHTML=buttons.map(b=>{
   b.here=b.key===t.pos;
   if(b.key===z.origin)b.label=b.here?'主城':'回城';
   const attrs='data-tile="'+b.key+'" aria-label="'+esc(b.label||'移动')+'"';
   const kind='chartCell '+(b.here?'here ':'');
   return button(esc(b.label)+(b.collected?'<small>已收取</small>':''),()=>travel(b.key),kind+'landmark pin'+(b.owned?' owned':''),attrs)
  }).join('');
  for(const [n,b] of buttons.entries())b.el=layer.children[n];
 }
 function draw(t,dt){
  const loc=roaming.state(),step=V((loc.x-previous.x)*size,0,(loc.y-previous.y)*size);
  cam.position.copy(eye).add(aim).add(step);cam.updateMatrixWorld();
  const ground=lift(loc.x,loc.y);
  for(const a of actors){
   const x=loc.x+a.x/size,y=loc.y+a.z/size;
   const floor=lift(x,y)+.036*sin(x*5.81+y*1.2)*cos(y*3.7-x*.25);
   a.q.position.set(a.x+step.x,floor+.014,a.z+step.z);
   fieldGait.move(a,loc,t,dt,reduced.matches)
  }
  root.userData.torch.position.set(step.x+.65,ground+1.92,step.z+1.65);
  engine.render(scene3,cam);
  ink.clearRect(0,0,W,H);ink.save();ink.globalCompositeOperation='lighter';
  const u=H/(cam.top*2);
  for(const [p,r,c,ph] of lights){const [x,y]=project(p);if(x>0&&x<W&&y>0&&y<H)halo(x,y,u*r,c,.25+.04*sin(ph+t*5))}
  if(!reduced.matches&&climate==='ice')for(const [x,y,v,ph] of frost){
   ink.fillStyle='rgba(220,235,250,'+(.12+v*.132)+')';
   ink.beginPath();ink.arc(((x+t*v*.013)%1)*W+sin(t+ph)*7,((y+t*v*.043)%1)*H,v*.87,0,TAU);ink.fill()
  }
  ink.restore();
  const [ox,oy]=project(V()),[ax,ay]=project(V(size,0,0)),[bx,by]=project(V(0,0,size));
  fieldFog.draw(ox,oy,ax-ox,ay-oy,bx-ox,by-oy);
  for(const b of buttons){
   const [x,y]=project(b.pos),el=b.el;
   el.style.left=x+'px';el.style.top=y+'px';
   const overlap=Math.abs(x-W*.5)<u*.6+38&&Math.abs(y-H*.5)<u*.65+18;
   el.style.opacity=loc.moving&&overlap?'.16':'1';
   el.style.visibility=x<26||x>W-26||y<H*.08+17||y>H*.92-19?'hidden':'visible'
  }
 }
 function pick(x,y){
  const pt=V(x/W*2-1,1-y/H*2,0).unproject(cam),dir=cam.getWorldDirection(V());
  pt.addScaledVector(dir,-pt.y/dir.y);
  roaming.steer(previous.x+pt.x/size,previous.y+pt.z/size)
 }
 function wheel(delta){
  zoom=delta===0?1:clamp(zoom*Math.exp(-delta*.001),.74,1.52);cameraUpdate()
 }
 return {mount,draw,wheel,pick}
})();
