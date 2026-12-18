// Software fallback keeps free travel and the same fog mask when WebGL is unavailable.
const chart=(()=>{
 let zoom=1,z,ox,oy,labels=[],terrain=new Image(),leader=new Image();
 terrain.src='tundra.png';
 function draw(){
  const t=g.trip;if(z!==zone()){zoom=1;z=zone()}
  [ox,oy]=xy(z.w,t.pos);
  fieldFog.update(z,ox,oy);
  const area=$('#anchors');area.classList.add('highlandPins');
  const id=ids(t.team)[0];
  if(leader.dataset.id!==String(id)){leader.src='unit-'+id+'.png';leader.dataset.id=id}
  labels=[z.origin,...fieldSpots()].map(i=>{const [x,y]=xy(z.w,i);return {i,x,y,f:sites[z.at[i]]}});
  area.innerHTML=labels.map(({i,f})=>button(i===z.origin?(t.pos===i?'主城':'回城'):esc(f.name),()=>travel(i),'chartCell landmark pin'+(t.pos===i?' here':'')+(g.visited[f?.id]?' owned':''),'data-tile="'+i+'"')).join('');
  labels.forEach((q,i)=>q.el=area.children[i])
 }
 function axes(){
  const u=H*.192*zoom,a=Math.atan2(.53,1),c=Math.cos(a),s=Math.sin(a),p=.69;
  return {u,ax:u*c,ay:u*p*s,bx:-u*s,by:u*p*c}
 }
 function pick(x,y){
  const {ax,ay,bx,by}=axes(),det=ax*by-ay*bx,p=roaming.state(),a=x-W*.5,b=y-H*.5;
  roaming.steer(p.x+(by*a-bx*b)/det,p.y+(ax*b-ay*a)/det)
 }
 function paint(){
  const {u,ax,ay,bx,by}=axes(),p=roaming.state();
  const x0=W*.5+(ox-p.x)*ax+(oy-p.y)*bx,y0=H*.5+(ox-p.x)*ay+(oy-p.y)*by;
  ink.clearRect(0,0,W,H);ink.save();ink.transform(ax,ay,bx,by,x0,y0);
  if(terrain.naturalWidth){
   for(let i=-12-ox%4;i<=12;i+=4)for(let j=-12-oy%4;j<=12;j+=4)ink.drawImage(terrain,i,j,4.01,4.01)
  }
  ink.fillStyle='#10263255';ink.fillRect(-12,-12,24,24);
  ink.fillStyle='#1d2427';for(let y=Math.max(0,oy-9);y<=Math.min(z.h-1,oy+9);y++)for(let x=Math.max(0,ox-9);x<=Math.min(z.w-1,ox+9);x++){
   if(z.seen[y*z.w+x]&&!pass(y*z.w+x)){ink.beginPath();ink.arc(x-ox,y-oy,.54,0,TAU);ink.fill()}
  }
  ink.restore();
  fieldFog.draw(x0,y0,ax,ay,bx,by);
  for(const q of labels){
   q.el.style.left=(x0+(q.x-ox)*ax+(q.y-oy)*bx)+'px';q.el.style.top=(y0+(q.x-ox)*ay+(q.y-oy)*by-.37*u)+'px'
  }
  if(leader.naturalWidth){
   const r=clamp(u*.16,15,33);ink.save();ink.translate(W/2,H/2);ink.beginPath();ink.arc(0,0,r,0,TAU);
   ink.lineWidth=4;ink.strokeStyle='#e0b674';ink.stroke();ink.clip();ink.drawImage(leader,-r,-r,2*r,2.7*r);ink.restore()
  }
 }
 function wheel(d){zoom=d?clamp(zoom*Math.exp(-d*.001),.74,1.52):1}
 return {draw,paint,pick,wheel}
})();
