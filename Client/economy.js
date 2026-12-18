// The supplied 2.5.34 tables remain authoritative for requirements and costs.
// The XML parameters live in economy.json. No daily rewards or ad multipliers.
function alchemy(){
 const n=value(3,ECON.gold);gain(1,n);record('alchemy');log('炼金　金币 +'+n+'　共 '+g.stock[1]);intro(12)
}
function gather(){
 const tool=value(5),haul={};
 for(const r of ECON.drops){
   if(r.need&&!g.seen[r.need])continue;
   if(r.probability&&Math.floor(Math.random()*100)>r.probability)continue;
   const lo=!r.need&&tool?Math.floor(tool*80/100):r.min;
   const hi=!r.need&&tool?Math.floor(tool*120/100):r.max;
   const n=lo+Math.floor(Math.random()*(hi-lo+1));
   gain(r.id,n);haul[r.id]=n
 }
 record('gather');log('采集了 '+describe(haul));intro(17);
 return haul
}
function houses(){return DB.building.filter(r=>r.bid===ECON.worker.building_id&&g.built[r.id]).length}
function population(){return houses()*ECON.worker.building_add}
function free(){return population()-count(g.staff)}
function workSeconds(){return g.built[ECON.pipeline]?ECON.worker.interval_cal_diamond:ECON.worker.interval_cal}
// Forecast and settlement use precisely the same input order and limiting ingredients.
function runShift(stock,workers,forecast=null){
 for(const r of workers){
   let n=g.staff[r.id]||0,shortage=0;
   for(let j=1;j<=2;j++){
     const id=r['cost_item'+j];if(!id)continue;
     const limit=Math.floor(opt(stock,id)/r['cost_num'+j]);
     if(limit<n){n=limit;shortage=id}
   }
   if(forecast)forecast[r.id]={n,shortage};
   if(n<=0)continue;
   for(let j=1;j<=2;j++)if(r['cost_item'+j])minus(stock,r['cost_item'+j],n*r['cost_num'+j]);
   put(stock,r.product,n*r.speed_per10);
   if(!forecast)g.seen[r.product]=true
 }
}
function nextShift(){
 const result={};runShift({...g.stock},available('staff'),result);return result
}
function harvest(rounds=1){
 const before={...g.stock},workers=DB.worker.filter(r=>g.staff[r.id]&&gates(r));
 for(let l=0;l<rounds&&workers.length;l++)runShift(g.stock,workers);
 const diff={};for(const i in g.stock)if(g.stock[i]!==opt(before,i))diff[i]=g.stock[i]-opt(before,i);
 return diff
}
function checkClock(){
 const now=Date.now(),period=workSeconds()*1000;
 if(g.clock>now)g.clock=now;
 const n=Math.floor((now-g.clock)/period);
 if(n<=0)return false;
 g.clock+=n*period;
 // Base profile without purchased offline-time extensions.
 g.earned=harvest(Math.min(n,Math.floor(3600/workSeconds())));
 return true
}
function toolCooldown(k){
 const limit=k==='wood'?ECON.gatherMs:ECON.goldMs;
 return clamp((g.cooldowns?.[k]||0)-Date.now(),0,limit)
}
