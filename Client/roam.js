// Continuous world coordinates are saved on the current expedition. Integer positions
// remain the index for chapter walls, services, encounters and older save files.
const roaming=(()=>{
 const keys=new Set(),tapped=new Set(),yaw=Math.atan2(.53,1),co=Math.cos(yaw),si=Math.sin(yaw);
 let goals=[],stridePhase=0,moving=false,lastWrite=0,session,heading=.42;
 function point(){
  const t=g.trip,z=zone(),[x,y]=xy(z.w,t.pos),p=t.roam;
  if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y)||Math.round(p.x)!==x||Math.round(p.y)!==y){
   t.roam={x,y,arrived:t.pos,heading:.42}
  }
  return t.roam
 }
 function stop(){
  keys.clear();tapped.clear();goals=[];moving=false
 }
 function reset(){
  if(session!==g.trip||g.trip?.roam==null){stop();session=g.trip;heading=point().heading??.42}
 }
 function press(k,e){
  if(e.repeat&&!keys.has(k))return;
  reset();goals=[];keys.add(k);if(!e.repeat)tapped.add(k)
 }
 window.addEventListener('keyup',e=>{keys.delete(e.key.toLowerCase());if(!keys.size&&moving)save()});
 window.addEventListener('blur',stop);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 function steer(x,y){
  if(!g.trip||g.trip.battle||dialogs.length)return;
  const z=zone();reset();stop();
  x=clamp(x,0,z.w-1);y=clamp(y,0,z.h-1);
  const i=position(z.w,Math.round(x),Math.round(y));
  if(!pass(i))return notice('前方是山壁');
  if(z.seen[i]&&z.at[i]&&i!==g.trip.pos)return travel(i);
  goals=[{x,y}]
 }
 function route(list){
  reset();stop();const z=zone();
  goals=list.map(i=>{const [x,y]=xy(z.w,i);return {x,y,site:i}})
 }
 function estimate(list){
  const z=zone(),p=point();let x=p.x,y=p.y,total=g.trip.distance||0;
  for(const i of list){
   const [a,b]=xy(z.w,i);total+=Math.hypot(a-x,b-y);x=a;y=b
  }
  return Math.floor(total+1e-7)
 }
 function aimAt(x,y){
  (engine?highlands:chart).pick(x,y)
 }
 function arrive(i){
  const t=g.trip,z=zone(),f=sites[z.at[i]];point().arrived=i;
  if(i===z.origin){stop();render();goHome();return true}
  if(!f||((f.deleteByWon||t.ch>=101&&f.occupy_type===2)&&g.visited[f.id]))return false;
  stop();t.enc=f.id;render();sitePanel();return true
 }
 function canStand(x,y){
  const z=zone();return x>=0&&y>=0&&x<=z.w-1&&y<=z.h-1&&pass(Math.round(y)*z.w+Math.round(x))
 }
 function tick(dt){
  const t=g.trip;
  if(!t||t.battle||t.enc||dialogs.length||document.hidden||ending||splash){stop();return}
  reset();
  const p=point(),z=zone(),held=(a,b)=>Number(keys.has(a)||keys.has(b)||tapped.has(a)||tapped.has(b));
  const h=held('d','arrowright')-held('a','arrowleft'),v=held('s','arrowdown')-held('w','arrowup');
  const dx=h*co+v*si,dy=v*co-h*si;
  tapped.clear();
  let left=Math.min(dt,.075)*2.45,refresh=false,dist=0;
  while(left>.00001&&(h||v||goals.length)){
   const target=goals[0];
   const vx=target?target.x-p.x:dx,vy=target?target.y-p.y:dy;
   const range=Math.hypot(vx,vy),step=Math.min(.07,left,range);
   let nx=p.x+step*vx/(range||1),ny=p.y+step*vy/(range||1);
   if(Math.round(nx)!==Math.round(p.x)&&Math.round(ny)!==Math.round(p.y)&&(!canStand(nx,p.y)||!canStand(p.x,ny))){
    if(canStand(nx,p.y))ny=p.y;else nx=p.x
   }
   if(!canStand(nx,ny)){
    if(target){stop();notice('前方无法通行');break}
    if(canStand(nx,p.y))ny=p.y;else if(canStand(p.x,ny))nx=p.x;else break
   }
   const delta=Math.hypot(nx-p.x,ny-p.y);
   if(delta<1e-7&&!target)break;
   if(delta>0){heading=Math.atan2(nx-p.x,ny-p.y);p.heading=heading}
   p.x=nx;p.y=ny;left-=step;dist+=delta;
   const i=Math.round(ny)*z.w+Math.round(nx);
   if(i!==t.pos){
    t.prev=t.pos;t.pos=i;p.arrived=null;refresh=true
   }
   if(reveal([nx,ny]))refresh=true;
   t.distance=(t.distance||0)+delta;
   if(t.distance>=1-1e-7){
    t.distance=Math.max(0,t.distance-1);
    if(payStride()==='dead'){stop();render();message('远征失败',esc(g.log.slice(0,2).join('\n')));return}
    refresh=true;
    if(roadEncounter(i)==='battle'){stop();render();return}
   }
   const reached=target&&Math.hypot(nx-target.x,ny-target.y)<1e-6;
   if(reached)goals.shift();
   const via=target?.site!=null&&goals.length>0&&safeTransit(z,i);
   if(z.at[i]&&!via&&(p.arrived!==i||reached&&target?.site===i)){
    const close=Math.hypot(nx-Math.round(nx),ny-Math.round(ny))<.29;
    if((reached||close&&target?.site==null)&&arrive(i))return
   }
   if(delta<1e-7&&!reached)break
  }
  if(dist>0){const next=stridePhase+dist*2.73/fieldGait.cycle;if(Math.floor(next*2)!==Math.floor(stridePhase*2))effect('walk');stridePhase=next%1}
  const idle=moving&&!dist;moving=dist>0;
  if(refresh)render();
  else if(idle||moving&&performance.now()-lastWrite>550){save();lastWrite=performance.now()}
 }
 function state(){
  const p=point();return {x:p.x,y:p.y,heading:p.heading??heading,phase:stridePhase,moving}
 }
 return {state,tick,stop,press,aimAt,steer,route,estimate}
})();
function walkStep(){
 const path=walk;walk=[];roaming.route(path)
}
function travel(dest){
 const t=g.trip;if(!t||t.battle||dialogs.length)return;
 const z=zone();roaming.stop();
 if(t.pos===dest){
  if(dest===z.origin)goHome();
  else if(z.at[dest]&&!(sites[z.at[dest]].deleteByWon&&g.visited[z.at[dest]])){t.enc=z.at[dest];sitePanel()}
  return
 }
 const route=path(dest);
 if(!route.length)return notice('已探索的道路尚未连通');
 roaming.route(route)
}
