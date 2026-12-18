const fs=require('fs'),assert=require('assert/strict');
const src=['assets.js','game.js'].map(n=>fs.readFileSync(n,'utf8')).join('\n');
new Function('assert',src+'\n;('+function(){
 Math.random=()=>.35;
 for(let ch of Object.keys(maps).map(Number)){
  g=fresh();g.open[ch]=true;g.team[400]=g.army[400]=1;gain(4,10);g.pack[4]=10;
  assert(!depart(ch));const z=zone(),m=maps[ch],tm=DB.tmx[ch];
  const visited=new Set([z.origin]);
  for(const i of visited)for(let n of neighbors(i))visited.add(n);
  const inaccessible=Object.keys(z.at).filter(i=>!visited.has(+i)).map(i=>z.at[i]);
  if(inaccessible.length)console.log('Blocked',ch,inaccessible);
  if(tm)assert.equal(Object.keys(z.at).length,Object.keys(tm.objects).length);
  assert(z.w===m.width&&z.h===m.height&&z.w>0);
  if(m.targetid)assert(Object.values(z.at).includes(m.targetid));
  if(ch!==100)assert(sites[z.at[z.origin]]?.type===1);
  assert(neighbors(z.origin).length>0)
 }
 g=fresh();intro(9);alchemy();assert(transact('build',buildings[1]));
 for(const id of [1,8,9,5])gain(id,100);
 for(const id of [2,32,33])assert(transact('build',buildings[id]));
 g.staff[1]=3;harvest(20);assert.equal(g.stock[3],60);
 assert(transact('build',buildings[34]));
 assert(transact('craft',available('craft').find(r=>r.id===2000)));
 assert(transact('build',buildings[35]));g.staff[2]=1;harvest(20);
 assert.equal(g.stock[4],20);for(let i of [36,38])assert(transact('build',buildings[i]));
 assert(transact('train',units[400]));g.team[400]=1;g.pack[4]=10;
 assert(!depart(1));let t=g.trip,z=zone();let n=neighbors(z.origin)[0];move(n);assert.equal(t.bag[4],9);assert.equal(move(z.origin),'home');finish();
 assert.equal(g.stock[4],18);
 assert(!depart(1));t=g.trip;t.enc=139;g.auto=true;fightSite(sites[139]);for(let i=0;i<120&&g.trip;i++)combatTick(.2);
 assert.equal(g.trip,null);assert.equal(g.dead[400],1);assert.equal(count(g.army),0);
 g.team={500:1};g.army={500:1};g.pack={4:3};assert(!depart(1));t=g.trip;t.enc=139;fightSite(sites[139]);for(let i=0;i<40&&t.battle;i++)combatTick(.2);
 assert(g.visited[139]);assert(g.open[2]);assert(t.story===40);
 finish();
 const list=(k,c)=>DB[k].filter(c).map(x=>x.id);
 console.log('missing item definitions',list('produce',r=>!items[r.id]),list('monster',r=>[1,2,3,4].some(j=>r['drop'+j]&&!items[r['drop'+j]])));
 console.log('unresolved units',list('soldier',r=>r.fore&&!units[r.fore]),list('facilities',r=>r.type===2&&split(r.p2_type).some(i=>!monsters[i])));
 for(const m of DB.monster)assert(DB.frames[m.image]);
 console.log('PASS. Complete map, economy, victory, defeat and chapter checks.')
}.toString()+')()')(assert)

