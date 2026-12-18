// Only active settlement time counts. Legacy saves used a wall-clock deadline in g.last.
const visitors=(()=>{
 const periods=[600,1200,ECON.eventSeconds];
 let homeTime=0,owner=null;
 function clock(){
  if(!g.visitor||!periods.includes(g.visitor.period))g.visitor={period:periods[0],elapsed:0,previous:0};
  return g.visitor
 }
 function tick(dt){
  if(owner!==g){homeTime=0;owner=g}
  if(!g.built[ECON.eventBuilding]||g.trip||dialogs.length||document.hidden||!document.hasFocus()||practice||g.intro<9){
   homeTime=0;return
  }
  homeTime=g.page===0?homeTime+dt:0;
  const c=clock();
  c.elapsed=Math.min(c.period,c.elapsed+dt);
  if(c.elapsed<c.period||homeTime<12)return;
  homeTime=0;c.elapsed=0;
  randomEvent();save()
 }
 function choose(rows){
  const c=clock(),others=rows.filter(r=>r.id!==c.previous);
  const r=pick(others.length?others:rows);
  if(r)c.previous=r.id;
  return r
 }
 function change(){
  const c=clock();c.period=periods[(periods.indexOf(c.period)+1)%periods.length];c.elapsed=0;homeTime=0;
  save();update()
 }
 function label(){
  const seconds=clock().period;
  return Math.floor(seconds/60)+' 分钟'+(seconds%60?' '+seconds%60+' 秒':'')
 }
 return {tick,choose,change,label}
})();
