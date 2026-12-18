const assert=require('node:assert/strict'),fs=require('fs');
const compiled=fs.readFileSync('app/game/index.js','utf8');
const rules=compiled.slice(compiled.indexOf('const DB='),compiled.indexOf('const desktop='));
new Function('assert',rules+';('+function(){
 const links=DB.soldier.filter(r=>r.fore),combined=DB.soldier.filter(r=>[4,5].includes(r.skill));
 assert.equal(links.length,85);assert.equal(DB.soldier.length,98);
 assert.equal(new Set(DB.soldier.map(u=>u.id)).size,98);
 assert.equal(DB.soldier.filter(r=>!r.fore).length,13);
 assert.deepEqual([...new Set(DB.soldier.map(r=>r.quality))].sort(),[1,2,3,4,5,6]);
 const leaves=DB.soldier.filter(u=>!links.some(v=>v.fore===u.id));
 assert.equal(leaves.length,25);
 for(const u of leaves){
  const route=[];
  for(let v=u;v;v=units[v.fore]){assert(!route.includes(v));route.unshift(v)}
  g=fresh();g.built[38]=1;
  const root=route.shift();g.army[root.id]=1;g.team[root.id]=1;
  for(const r of route){
   const choices=available('train').filter(v=>v.fore).map(v=>v.id).sort();
   assert.deepEqual(choices,links.filter(x=>x.fore===r.fore).map(x=>x.id).sort());
   assert(!transact('train',r,1,true));assert(!transact('train',r));
   const c=costs(r,'train');assert(ids(c).length);
   for(const key of ids(c)){assert(items[key]);gain(key,c[key])}
   assert(transact('train',r));assert.equal(g.team[r.id],1);assert.equal(count(g.team),1);
   assert.equal(g.army[r.fore],0);assert(g.trained[r.id]);
   g=JSON.parse(JSON.stringify(g))
  }
 }
 for(const f of DB.facilities.filter(s=>s.type===5)){
  g=fresh();g.trip={enc:f.id};const r=units[split(f.p2_type)[0]];
  assert(!r.fore);const c=costs(r,'train');
  for(const key of ids(c))gain(key,c[key]);
  assert(!transact('train',r));assert(!transact('train',units[401],1,true));assert(transact('train',r,1,true));
  assert.equal(g.army[r.id],1)
 }
 assert.equal(combined.length,6);
 for(const r of links){
   g=fresh();g.built[38]=1;
   const c=costs(r,'train');
   for(const id of ids(c))gain(id,c[id]);
   assert(!transact('train',r));
   g.army[r.fore]=1;
   assert(transact('train',r));assert.equal(g.army[r.fore],0);assert.equal(g.army[r.id],1);
   for(const id of ids(c))assert.equal(g.stock[id],0)
 }
 for(const r of combined){
   g=fresh();g.trip={team:{[r.id]:1,400:2000},hp:1,bag:{}};
   combat([13]);const t=g.trip,b=t.battle,life=b.life,timer=b.enemyTime;
   const j=b.rows.indexOf(r.id);b.cool[j]=0;assert.equal(attack(j),'heal');assert.equal(t.hp,r.p1+1);
   assert.equal(b.life,life);assert.equal(b.cool[j],r.cd);
   if(r.skill===4)assert.equal(b.enemyTime,timer+r.p2);
   else{assert.equal(b.penalty,r.p2);assert.equal(b.weak,r.p3)}
 }
 console.log('PASS six tiers, 25 endings, 85 transitions, contracts, teams, saves and six support skills')
}.toString()+')()')(assert)
