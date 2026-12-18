const assert=require('node:assert/strict'),fs=require('fs');
const bundled=fs.readFileSync('app/game/index.js','utf8');
const code=bundled.slice(bundled.indexOf('const DB='),bundled.indexOf('const desktop='));
new Function('assert',code+';('+function(){
  for(const [k,n] of Object.entries(ECON.verified))assert.equal(DB[k].length,n);
  const testGate=r=>{
    if(r.cond_t===1)g.seen[r.cond_p]=true;
    if(r.cond_t===2)g.visited[r.cond_p]=1;
    if(r.cond_t===3)g.open[r.cond_v]=true;
    if(r.cond_t===4)g.built[r.cond_p]=1
  };
  let total=0;
  for(const [k,rows] of Object.entries({build:DB.building,craft:DB.produce,train:DB.soldier,buy:DB.item.filter(x=>x.price>0)})){
    let n=0;
    for(const r of rows){
      g=fresh();testGate(r);if(k==='train'){g.built[38]=1;if(r.fore)g.army[r.fore]=1}
      if(!available(k).includes(r)){assert(!r.cond_t||!r.maxhave&&k==='build',k+' '+r.name);continue}
      const recipe={};
      if(k==='buy')recipe[1]=r.price;
      else for(const j of [1,2,3])if(r['m'+j])put(recipe,r['m'+j],r['m'+j+'count']);
      assert.deepEqual(costs(r,k),recipe);
      const initial=JSON.stringify(g);
      if(count(recipe)){assert(!transact(k,r),r.name);assert.equal(initial,JSON.stringify(g))}
      for(const i of ids(recipe))gain(i,recipe[i]);
      assert(transact(k,r),k+r.name);
      for(const id of ids(recipe))if(id!==r.id&&!(id===1&&items[r.id]?.type===4))assert.equal(g.stock[id],0,r.name);
      if(k==='build'){assert.equal(g.built[r.id],1);assert(!available(k).includes(r))}
      if(k==='train')assert(g.army[r.id]);
      if(k==='craft'||k==='buy')assert(g.stock[r.id]);
      n++
    }
    console.log(k,n);total+=n
  }
  g=fresh();
  for(const r of DB.building.filter(r=>r.bid===2)){
   for(const [i,n] of Object.entries(costs(r,'build')))gain(+i,n);
   assert(transact('build',r));assert.equal(free(),houses()*5)
  }
  assert.equal(free(),DB.building.filter(r=>r.bid===2).length*5);
  console.log('house levels',houses(),population());
  for(const r of DB.worker){
    g=fresh();testGate(r);g.staff[r.id]=2;
    if(r.cost_item1){harvest(1);assert(!g.stock[r.product])}
    for(let j=1;j<=2;j++)if(r['cost_item'+j])gain(r['cost_item'+j],r['cost_num'+j]);
    harvest(1);assert.equal(g.stock[r.product],(r.cost_item1?1:2)*r.speed_per10);
    for(let j=1;j<=2;j++)if(r['cost_item'+j])assert.equal(g.stock[r['cost_item'+j]],0)
  }
  g=fresh();g.built[32]=1;g.staff[1]=2;
  let now=g.clock;Date.now=()=>now;now+=19999;assert(!checkClock());now++;assert(checkClock());assert.equal(g.stock[3],2);
  g.built[43]=1;now+=10000;assert(checkClock());assert.equal(g.stock[3],4);now+=7200000;checkClock();assert.equal(g.stock[3],724);
  console.log('production and time OK');
  g=fresh();Math.random=()=>0;assert.deepEqual(gather(),{8:6,9:6});
  Math.random=()=>.99999;assert.deepEqual(gather(),{8:12,9:12});
  for(const r of DB.item.filter(x=>x.type===5)){
    g=fresh();gain(r.id);Math.random=()=>0;const a=gather();
    Math.random=()=>.99999;const b=gather();
    assert.equal(a[8],Math.floor(r.val*.8));assert.equal(b[9],Math.floor(r.val*1.2));
    for(const drop of ECON.drops.filter(d=>d.need))assert.equal(a[drop.id],drop.need===r.id?drop.min:undefined)
  }
  g=fresh();for(const r of DB.item.filter(x=>x.type===3)){gain(r.id);const before=opt(g.stock,1);alchemy();assert.equal(g.stock[1]-before,value(3,1))}
  console.log('OK',total,'transactions, all workers, tools and crucibles');
}.toString()+')(assert)')(assert)
