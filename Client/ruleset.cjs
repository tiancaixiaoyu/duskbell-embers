const fs=require('node:fs');
module.exports=function ruleset(game,between,patch){
 const rules=fs.readFileSync('economy.json','utf8');
 game=between(game,'function intro(n){','function value(', 'function intro(n){g.intro=Math.max(g.intro,n)}\n');
 game=between(game,'function alchemy(){','function weight(',fs.readFileSync('economy.js','utf8')+'\n');
 game=patch(game,[
  // A new first chapter uses the exact distance rings. Existing zone coordinates remain intact.
  ["Math.abs(dist-r)+Math.random()*1.7","Math.abs(dist-r)+Math.random()*(ch===1?.98:1.7)"],
  ["function path(dest){",`function safeTransit(z,i){
   const f=sites[z.at[i]];
   return !f||g.visited[f.id]&&(f.deleteByWon||f.can_occupy)||[1,3,4,5,7].includes(f.type)
  }
  function path(dest){`],
  ["(!z.at[n]||g.visited[z.at[n]]&&sites[z.at[n]].deleteByWon)","safeTransit(z,n)"],
  ["function move(i){","function move(i,through=false){"],
  ["if(i===z.origin)return 'home';","if(through&&z.at[i]&&safeTransit(z,i))return;if(i===z.origin)return 'home';"],
  ["const c=costs(r,k);\n return Math.min(...ids(c)",`const c=costs(r,k),offer=k==='train'&&sites[g.trip?.enc];
 if(k==='train'&&r.maxhave&&opt(g.army,r.id)>=r.maxhave)return 0;
 return Math.min(offer?.type===5?Math.max(0,offer.p1_type-opt(g.events,'hire'+offer.id)):999999,...ids(c)`],
  ["case 'train':return DB.soldier.filter", "case 'train':return g.trip||!g.built[38]?[]:DB.soldier.filter"],
  ["(!r.maxhave||!g.army[r.id])","(!r.maxhave||opt(g.army,r.id)<r.maxhave)"],
  ["if(!Number.isSafeInteger(n)",`if(k==='train'&&field){
   const f=sites[g.trip?.enc];
   if(f?.type!==5||!split(f.p2_type).includes(r.id)||units[r.id]!==r||r.fore)return false
  }
  if(!Number.isSafeInteger(n)`],
  ["if(r.fore){minus(g.army,r.fore,n);g.team[r.fore]=Math.min(opt(g.team,r.fore),g.army[r.fore])}",`if(r.fore){
   minus(g.army,r.fore,n);
   const move=Math.max(0,opt(g.team,r.fore)-g.army[r.fore]);
   if(move){minus(g.team,r.fore,move);put(g.team,id,move)}
  }`],
  ["log('训练了'+r.name","log((r.fore?'转职为':field?'招募了':'训练了')+r.name"],
  // The six healers with a secondary stun or attack penalty use p1 for healing.
  ['if(u.skill===2)heal=u.p1;',`if([2,4,5].includes(u.skill)){
   heal=u.p1;
   if(u.skill===4)b.enemyTime+=u.p2;
   if(u.skill===5){b.weak=u.p3;b.penalty=u.p2+relicStat(11)}
  }`],
  ['if([4,7].includes(u.skill))','if(u.skill===7)'],
  ['if([5,9].includes(u.skill))','if(u.skill===9)'],
  ["(heal?'  +'+heal:'')","(heal?'  +'+heal:'')+([4,5].includes(u.skill)?'  '+u.effect:'')"],
  ['value(1,10)','value(1,ECON.bag)'],['value(2,1)','value(2,ECON.seats)'],
  ['g.built[id]=1;log(r.introduce);', "g.built[id]=1;log(r.bid===ECON.worker.building_id?'招募工人　工匠 +'+ECON.worker.building_add:r.name+'建成');"],
  ["if(t.ch!==50&&!t.bag[4]){finish('食物耗尽了，探险队消失在了黑暗中。');return 'dead'}","if(t.ch!==50&&!t.bag[4]){t.hunger=(t.hunger||0)+1;if(t.hunger>=ECON.noFood){finish('口粮耗尽，远征队没能回来。');return 'dead'}}else t.hunger=0"],
  ["if(t.ch!==50&&(!g.skills[4]||t.steps%2===0))","if(t.ch!==50&&t.bag[4]&&(!g.skills[4]||t.steps%2===0))"]
 ]);
 // Free travel and legacy discrete simulation use the same rations, starvation and encounter roll.
 const moveStart=game.indexOf('function move(i,through=false)');
 const pay=game.indexOf(" if(t.ch!==50&&!t.bag[4])",moveStart);
 const relocate=game.indexOf("t.prev=t.pos;t.pos=i;",pay);
 const roll=game.indexOf(" if(!f&&Math.random()",relocate);
 const fight=game.indexOf("function fightSite(",roll);
 if(moveStart<0||pay<moveStart||relocate<pay||roll<relocate||fight<roll)throw Error('Travel rule block');
 const rulesForRoad="function payStride(){const t=g.trip;"+game.slice(pay,relocate)+"}\n"+
  "function roadEncounter(i){const t=g.trip,z=zone(),m=maps[t.ch],f=sites[z.at[i]];"+game.slice(roll,fight);
 game=game.slice(0,moveStart)+rulesForRoad+game.slice(moveStart,pay)+" if(payStride()==='dead')return 'dead';"+game.slice(relocate,roll)+" return roadEncounter(i)\n}\n"+game.slice(fight);
 game=patch(game,[
  ["Object.assign(g.trip,{ch,pos:z.origin,", "Object.assign(g.trip,{ch,roam:null,pos:z.origin,"],
  ["function reveal(){\n const z=zone(),[x,y]=xy(z.w,g.trip.pos),radius=1+bonus('search');", "function reveal(point){\n const z=zone(),[x,y]=point||xy(z.w,g.trip.pos),radius=1.43+bonus('search');let changed=false;"],
  ["Math.max(0,x-radius)","Math.max(0,Math.ceil(x-radius))"],["Math.max(0,y-radius)","Math.max(0,Math.ceil(y-radius))"],
  ["const key=position(z.w,i,j);if(!z.seen[key]){z.seen[key]=1;record('explore')}\n  }\n}","if((i-x)**2+(j-y)**2>radius*radius)continue;const key=position(z.w,i,j);if(!z.seen[key]){changed=true;z.seen[key]=1;record('explore')}\n  }\n return changed\n}"]
 ]);
 return 'const ECON='+rules+';\n'+game
}
