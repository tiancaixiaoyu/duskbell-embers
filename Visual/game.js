'use strict';
const dict=(key,field='id')=>Object.fromEntries(DB[key].map(r=>[r[field],r]));
const items=dict('item'), units=dict('soldier'), monsters=dict('monster'), sites=dict('facilities'), maps=dict('map','chapter'), perks=dict('genius'), buildings=dict('building');
const opt=(a,i)=>a[i]||0, sum=a=>a.reduce((v,n)=>v+(+n||0),0), count=a=>sum(Object.values(a)), ids=a=>Object.keys(a).filter(i=>a[i]>0).map(Number);
const pick=a=>a[Math.floor(Math.random()*a.length)], split=v=>String(v||'').split(',').map(Number).filter(Boolean);
const put=(a,i,n=1)=>a[i]=opt(a,i)+n, minus=(a,i,n=1)=>put(a,i,-n), clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const fresh=()=>({version:1,started:false,page:0,log:[],intro:0,stock:{},seen:{},built:{},army:{},staff:{},earned:{},dead:{},team:{},pack:{},skills:{},trophy:{},visited:{},zones:{},open:{1:true},trip:null,stats:{},slain:{},levels:{},trained:{},buried:{},clock:Date.now(),auto:false,sound:true,music:true,depth:1,events:{},forged:{},last:0});
let g=fresh();
maps[50].width=maps[50].height=25;
for(const row of DB.manor){
 const r={...row,chapter:50,id:8000+row.id};
 if(r.type===9){r.descs=r.descs.replace('%s',monsters[r.NPC]?.name||'敌人');r.can_occupy=1}
 sites[r.id]=r
}
const manorSites=Object.values(sites).filter(r=>r.chapter===50);
for(let i=0;i<60;i++)sites[80000+i]={...sites[108],chapter:100,id:80000+i,p2_type:maps[100].mon_r1.split(',')[i%21],p1_type:1,p2_occupy:1+i%2};
const relics=dict('artifact');
function relicStat(k){let n=0;
 for(const r of DB.artifact)if(g.seen[r.id]){
  const l=opt(g.forged,r.id);
  for(let j=1;j<=2;j++)if(r['property'+j]===k)n+=r['basis_p'+j]+l*r['incre_p'+j];
  if(l>=r.forgeLimit&&r.property_ult===k)n+=r.ult_p
 }
 return n
}
function log(line){if(line){g.log.unshift(line);g.log.length=Math.min(80,g.log.length)}}
function gain(id,n=1){if(n>0){put(g.stock,id,n);g.seen[id]=true}}
function record(k,n=1){put(g.stats,k,n)}
function intro(n){
 while(g.intro<n){
  const t=DB.tutorial[g.intro++];if(t.text)log(t.text)
 }
}
function value(t,d=0){return Math.max(d,...DB.item.filter(x=>x.type===t&&g.seen[x.id]).map(x=>+x.val))}
function bonus(k){return sum(ids(g.skills).map(i=>perks[i][k]))+(k==='hp'?relicStat(1):k==='defense'?relicStat(2):k==='hit'?relicStat(3):k==='dodge'?relicStat(4):0)}
function gates(r){
 return !![false,g.seen[r.cond_p],g.visited[r.cond_p],g.open[r.cond_v],g.built[r.cond_p]][+r.cond_t||0]
}
function available(k){
 switch(k){
 case 'build':return DB.building.filter(r=>!g.built[r.id]&&r.maxhave&&gates(r));
 case 'craft':return DB.produce.filter(r=>gates(r)&&!(items[r.id]?.maxhave&&g.seen[r.id]));
 case 'buy':return DB.item.filter(r=>r.price>0&&gates(r)&&(!r.maxhave||!g.stock[r.id]));
 case 'train':return DB.soldier.filter(r=>(r.fore?g.army[r.fore]>0:gates(r))&&(!r.maxhave||!g.army[r.id])).reverse();
 case 'skill':return DB.genius.filter(r=>r.m1&&!g.skills[r.id]&&!DB.genius.some(x=>x.grp===r.grp&&x.id<r.id&&!g.skills[x.id]));
 case 'staff':return DB.worker.filter(gates)
 }
}
function costs(r,k){
 if(k==='buy')return {[1]:r.price};
 const c={};for(let j=1;j<=3;j++)if(r['m'+j])put(c,r['m'+j],+r['m'+j+'count']);
 return c
}
function maxAmount(r,k){
 const c=costs(r,k);
 return Math.min(...ids(c).map(i=>Math.floor(opt(g.stock,i)/c[i])),k==='train'&&r.fore?opt(g.army,r.fore):999999,
  k==='buy'&&r.maxhave?Math.max(0,r.maxhave-opt(g.stock,r.id)):999999,
  (k==='build'||k==='skill'||k==='train'&&r.maxhave||k==='craft'&&items[r.id]?.maxhave)?1:999999)
}
function transact(k,r,n=1,field=false){
 if(k==='buy'&&r.maxhave&&opt(g.stock,r.id)+n>r.maxhave)return false;
 if(!Number.isSafeInteger(n)||n<1||n>maxAmount(r,k)||(!field&&!available(k).includes(r)))return false;
 const c=costs(r,k);for(const id of ids(c))minus(g.stock,id,c[id]*n);
 const id=r.id;
 if(k==='build'){
  g.built[id]=1;log(r.introduce);
  if(id===2)intro(19);
 }else if(k==='train'){
  if(r.fore){minus(g.army,r.fore,n);g.team[r.fore]=Math.min(opt(g.team,r.fore),g.army[r.fore])}
  put(g.army,id,n);g.trained[id]=1;log('训练了'+r.name+' × '+n+'。')
 }else if(k==='skill'){g.skills[id]=1;log(r.introduce)}
 else{gain(id,n);if(items[id]?.type===4)gain(1,items[id].val*n);log((k==='buy'?'购买了':'制作了')+r.name+' × '+n+'。')}
 return true
}
function alchemy(){
 const n=value(3,1);gain(1,n);record('alchemy');log('得到了金币 x '+n+'，共'+g.stock[1]);if(g.intro<12)intro(12)
}
function gather(){
 const i=pick([8,9]),n=1+Math.floor(Math.random()*(2+value(5)/10));
 gain(i,n);record('gather');log('采集了: '+items[i].name+' x '+n+'，共'+g.stock[i]);if(g.intro<17&&g.seen[8])intro(17)
}
function houses(){return DB.building.filter(r=>r.bid===2&&g.built[r.id]).length}
function free(){return houses()*5-count(g.staff)}
function harvest(rounds=1){
 const before={...g.stock};
 const workers=DB.worker.filter(r=>g.staff[r.id]&&gates(r));
 for(let l=0;l<rounds&&workers.length;l++){
  for(const r of workers){
   let n=g.staff[r.id]*(g.built[43]?2:1);
   for(let j of [1,2])if(r['cost_item'+j])n=Math.min(n,Math.floor(opt(g.stock,r['cost_item'+j])/r['cost_num'+j]));
   if(n>0){
    for(let j of [1,2])if(r['cost_item'+j])minus(g.stock,r['cost_item'+j],n*r['cost_num'+j]);
    gain(r.product,n*r.speed_per10)
   }
  }
 }
 const diff={};for(const i in g.stock)if(g.stock[i]!==opt(before,i))diff[i]=g.stock[i]-opt(before,i);
 return diff
}
function checkClock(){
 const n=Math.floor((Date.now()-g.clock)/10000);
 if(n<=0)return false;
 g.clock+=n*10000;g.earned=harvest(Math.min(n,8640));
 return true
}
function weight(a){return sum(ids(a).map(i=>a[i]*(items[i]?.type?0:+items[i]?.val||0)))}
function capacity(){return value(1,10)}
function seats(){return value(2,1)}
function teamHP(a){return sum(ids(a).map(i=>units[i].hp*a[i]))+bonus('hp')}
function zone(){return g.zones[g.trip.ch]}
function position(w,x,y){return y*w+x}
function xy(w,i){return [i%w,Math.floor(i/w)]}
function generate(ch){
 const m=maps[ch],w=m.width,h=m.height,tm=DB.tmx[ch];
 const p=position(w,Math.floor(w/2),Math.floor(h/2));
 const z={w,h,origin:p,seen:{},at:{},used:{}};
 const list=ch===50?manorSites.filter(r=>g.open[r.unlock]):DB.facilities.filter(f=>f.chapter===ch&&f.type);
 if(ch===100){
  list.push({...sites[100],id:100},sites[2000+Math.min(g.depth,6)]);
  for(let i=0;i<55;i++)list.push({...sites[80000+i],radii:3+Math.floor(Math.random()*39)})
 }
 for(let f of list){
  let i;
  if(tm){
   const cell=tm.objects[f.id];if(!cell)continue;
   i=position(w,...cell)
  }else if(f.type===1)i=p;
  else{
   const r=Math.max(2,Math.min((w+h)/2-2,+f.radii||4)),cells=[];
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const n=position(w,x,y);
    if(n===p||z.at[n])continue;
    const dist=Math.abs(x-Math.floor(w/2))+Math.abs(y-Math.floor(h/2));
    cells.push([n,Math.abs(dist-r)+Math.random()*1.7])
   }
   i=cells.sort((a,b)=>a[1]-b[1])[0][0]
  }
  if(f.type===1)z.origin=i;
  z.at[i]=f.id
 }
 return z
}
function reveal(){
 const z=zone(),[x,y]=xy(z.w,g.trip.pos),radius=1+bonus('search');
 for(let i=Math.max(0,x-radius);i<=Math.min(z.w-1,x+radius);i++)
  for(let j=Math.max(0,y-radius);j<=Math.min(z.h-1,y+radius);j++){
   const key=position(z.w,i,j);if(!z.seen[key]){z.seen[key]=1;record('explore')}
  }
}
function enter(ch){
 if(ch===50&&g.zones[50]&&Object.keys(g.zones[50].at).length!==manorSites.filter(r=>g.open[r.unlock]).length)delete g.zones[50];
 const z=g.zones[ch]??=generate(ch);
 if(z.run!==g.stats.trip){z.used={};z.run=g.stats.trip}
 Object.assign(g.trip,{ch,pos:z.origin,prev:z.origin,battle:null,loot:{},enc:null,story:0});
 reveal()
}
function depart(ch){
 if(!count(g.team))return '您的队伍至少需要一名英雄！';
 if(ch!==50&&!g.pack[4])return '必须携带面包才可以出发！';
 if((ch!==50&&!g.open[ch])||g.trip||count(g.team)>seats()||weight(g.pack)>capacity()||ids(g.pack).some(i=>g.pack[i]>opt(g.stock,i))||ids(g.team).some(i=>g.team[i]>opt(g.army,i)))return '资源有冲突，无法出发，请重新尝试！';
 for(const i of ids(g.pack))minus(g.stock,i,g.pack[i]);
 g.trip={team:{...g.team},bag:{...g.pack},hp:teamHP(g.team),steps:0,won:0};record('trip');enter(ch);
 return ''
}
function finish(reason=''){
 const t=g.trip;
 if(reason){
  record('lost');
  for(const i of ids(t.team)){minus(g.army,i,t.team[i]);put(g.dead,i,t.team[i])}
  g.team={};g.pack={};log(reason);log('远征中阵亡单位：'+describe(t.team,units)+'，请去墓园复活他们。')
 }else{
  for(const i of ids(t.bag))gain(i,t.bag[i]);
  log('远征中带回物品：'+(describe(t.bag)||'无'))
 }
 g.page=0;g.trip=null
}
function describe(a,src=items){return ids(a).map(i=>(src[i]?.name||i)+' × '+a[i]).join('，')}
function pass(i){
 const t=g.trip,z=zone(),tm=DB.tmx[t.ch];return i>=0&&i<z.w*z.h&&(!tm||!tm.walls.includes(tm.tiles[i]&0x1fffffff)||z.at[i])
}
function neighbors(i){
 const w=zone().w;return [i-w,i+w,...(i%w?[i-1]:[]),...(i%w!==w-1?[i+1]:[])].filter(pass)
}
function path(dest){
 const z=zone(),start=g.trip.pos,queue=[start],prev={[start]:-1};
 for(let k=0;k<queue.length;k++){
  const cur=queue[k];
  if(cur===dest){const out=[];for(let p=cur;p!==start;p=prev[p])out.unshift(p);return out}
  for(const n of neighbors(cur))if(prev[n]===undefined&&(n===dest||z.seen[n]&&(!z.at[n]||g.visited[z.at[n]]&&sites[z.at[n]].deleteByWon))){prev[n]=cur;queue.push(n)}
 }
 return []
}
function move(i){
 const t=g.trip,z=zone(),m=maps[t.ch];
 if(t.enc||t.battle||!neighbors(t.pos).includes(i))return;
 if(t.ch===100&&i===z.origin)return 'home';
 if(t.ch!==50&&!t.bag[4]){finish('食物耗尽了，探险队消失在了黑暗中。');return 'dead'}
 if(t.ch!==50&&(!g.skills[4]||t.steps%2===0))minus(t.bag,4);
 t.steps++;t.prev=t.pos;t.pos=i;reveal();
 if(i===z.origin)return 'home';
 const f=sites[z.at[i]];
 if(f&&!((f.deleteByWon||t.ch>=101&&f.occupy_type===2)&&g.visited[f.id])){t.enc=f.id;return 'site'}
 if(!f&&Math.random()<.09){
  let [x,y]=xy(z.w,i),r=Math.abs(x-Math.floor(z.w/2))+Math.abs(y-Math.floor(z.h/2));
  let k=Math.min(6,1+Math.floor(r/8));while(k>1&&!m['mon_r'+k])k--;
  const enemy=pick(split(m['mon_r'+k]));if(monsters[enemy]){combat([enemy]);return 'battle'}
 }
}
function fightSite(f){
 const pool=split(f.p2_type),seq=[];
 if(f.type===9)seq.push(f.NPC);
 else if(f.type===6&&f.id===2000){seq.push(pool[(g.stats.arena||0)%pool.length])}
 else if(f.type===6){for(let i=1;i<f.p1_type;i++)seq.push(pick(pool));seq.push(+f.p3_type||pick(pool))}
 else{seq.push(...pool);if(+f.p3_type)seq.push(+f.p3_type)}
 const valid=seq.filter(i=>monsters[i]);
 if(valid.length)combat(valid,f.id);else occupy(f)
}
function occupy(f){
 g.visited[f.id]=1;const t=g.trip;
 if(f.id===2000)record('arena');
 if(f.type===9)g.levels[f.id]=Date.now();
 if(f.cd&&f.id!==2000)g.levels['wait'+f.id]=Date.now()+1000*f.cd;t.enc=null;t.story=f.plot||0;
 if(f.occupy_type===1&&maps[f.p1_occupy])g.open[f.p1_occupy]=true;
 if(f.id===554)g.open[6]=true;
 if(f.id===754)g.open[8]=true;
 if(f.id===1078)g.open[11]=true;
 if(f.desc_win)log(f.desc_win)
}
function combat(seq,site=0){
 const t=g.trip,rows=ids(t.team).flatMap(i=>Array(t.team[i]).fill(i));
 t.battle={site,seq,round:0,rows,food:0,feed:[]};
 nextEnemy()
}
function nextEnemy(){
 const t=g.trip,b=t.battle,m=monsters[b.seq[b.round]];
 Object.assign(b,{life:m.hp,enemyTime:+m.cd||2,dot:0,burn:0,weak:0,penalty:0,slow:0,cool:b.rows.map(i=>bonus('ready')?0:+units[i].cd),feed:[m.descs||m.name]})
}
function enemy(){let b=g.trip.battle;return monsters[b.seq[b.round]]}
function attack(j){
 const t=g.trip,b=t.battle,m=enemy(),u=units[b.rows[j]];
 if(j===-1){
  if(!t.bag[4]||b.food>0||t.hp>=teamHP(t.team))return;
  minus(t.bag,4);record('food');b.food=2;
  t.hp=Math.min(teamHP(t.team),t.hp+value(6,5));b.feed.unshift('面包  +'+value(6,5));return 'heal'
 }
 if(!u||b.cool[j]>0)return;
 b.cool[j]=+u.cd;
 let hit=0,heal=0;
 if(u.skill===2)heal=u.p1;
 else{
  const job=DB.job.find(r=>r.id===u.job),adv=split(job?.advantage).includes(m.job),dis=split(job?.disadvantage).includes(m.job);
  if(Math.random()*100>clamp(95-m.dodge+bonus('hit')+(adv?job.hit_up:dis?-job.hit_down:0),10,100)){if(typeof hitFX==='function')hitFX(j,0);b.feed.unshift(u.name+' · 未命中');return 'miss'}
  hit=Math.max(1,Math.round((u.p1+relicStat(u.job+4))*(adv?1+job.atk_up/100:dis?1-job.atk_down/100:1)+bonus('harm')-m.def));
  b.life=Math.max(0,b.life-hit);
  if([3,8].includes(u.skill)){b.dot=u.p2+relicStat(10);b.burn=u.p3}
  if([4,7].includes(u.skill))b.enemyTime+=u.p2;
  if([5,9].includes(u.skill)){b.weak=u.p3;b.penalty=u.p2+relicStat(11)}
  if(u.skill===6)heal=u.p2
 }
 if(heal){heal=Math.min(heal+relicStat(12),Math.max(0,teamHP(t.team)-t.hp));t.hp+=heal}
 if(typeof hitFX==='function')hitFX(j,hit,heal);b.feed.unshift(u.name+' · '+u.skillname+(hit?'  −'+hit:'')+(heal?'  +'+heal:''));b.feed.length=Math.min(b.feed.length,4);
 return hit?'strike':'heal'
}
function combatTick(dt){
 const t=g.trip,b=t.battle,m=enemy();
 if(b.life>0){
  b.food=Math.max(0,b.food-dt);b.cool=b.cool.map(n=>Math.max(0,n-dt));
  if(b.burn>0){const a=Math.ceil(b.burn);b.burn=Math.max(0,b.burn-dt);if(Math.ceil(b.burn)<a){const tickLoss=Math.min(b.life,b.dot);b.life-=tickLoss;if(typeof tickOnTarget==='function')tickOnTarget(tickLoss)}}
  if(g.auto)for(let j=0;j<b.rows.length&&b.life>0;j++)if(!b.cool[j]&&(units[b.rows[j]].skill!==2||t.hp<teamHP(t.team)))attack(j)
 }
 if(b.life<=0){
  record('kills');put(g.slain,m.id);t.won++;
  for(let j=1;j<=4;j++)if(m['drop'+j]&&Math.random()*100<m['rate'+j])put(t.loot,m['drop'+j],+m['num'+j]||1);
  if(++b.round<b.seq.length){nextEnemy();return 'next'}
  t.battle=null;if(b.site)occupy(sites[b.site]);return 'won'
 }
 b.enemyTime-=dt;b.weak=Math.max(0,b.weak-dt);
 if(b.enemyTime<=0){
  b.enemyTime=+m.cd||2;
  if(Math.random()*100>clamp(90+m.hitRate-bonus('dodge'),10,100)){if(typeof hitFX==='function')hitFX(-1,0);b.feed.unshift(m.name+' · 未命中');return 'miss'}
  let n=Math.max(1,m.dmg-bonus('defense')-(b.weak?b.penalty:0));
  if(typeof hitFX==='function')hitFX(-1,n);t.hp-=n;b.feed.unshift(m.name+'  −'+n);b.feed.length=Math.min(b.feed.length,4);
  if(t.hp<=0){finish('你被击败了，探险队消失在了黑暗中。');return 'lost'}
  return 'hit'
 }
}
function lootItem(i){
 const t=g.trip,w=items[i]?.type?0:+items[i]?.val||0;
 const n=Math.min(t.loot[i],w?Math.floor((capacity()-weight(t.bag))/w):Infinity);
 if(n>0){put(t.bag,i,n);minus(t.loot,i,n)}
}
function achieve(){
 for(const a of DB.trophy){
  if(g.trophy[a.id])continue;
  const k=a.val1;
  if(({1:g.stats.alchemy>=k,2:g.stats.explore>=k,3:g.stats.luck>=k,4:g.trained[k],5:g.stats.arena>=k,6:g.skills[k],7:g.stats.food>=k,8:g.visited[k],9:g.stats.gather>=k,10:g.stats.kills>=k,14:g.buried[k],15:count(g.events.sacrifices||{})>=k})[a.type]){
   g.trophy[a.id]=1;log('获得成就 · '+a.name)
  }
 }
}
