const fs=require('node:fs'),assert=require('node:assert/strict');
const court=new Function('matchMedia', ['rig','encounter'].map(n=>fs.readFileSync(n+'.js','utf8')).join('\n')+'\nreturn winterCourt;')(()=>({matches:false}));

for(const [w,h] of [[1440,845],[1920,1080],[2560,1080],[1024,768],[390,844],[844,390]]){
 let events=[],s=court({},e=>events.push(e)),box=s.boxFor(w,h);
 for(let [role,skill,dmg,heal] of [[0,'斩击',2,0],[1,'射击',4,0],[2,'治疗',0,5],[-1,'龙息',5,0],[3,'进食',0,5],[0,'斩击',0,0]]){
  s.reset();events=[];const e=s.add(0,role,skill,dmg,heal);
  for(let n=0;n<=144;n++){
   const t=n/100;s.prepare(box,t,0);
   const expected=role>=0&&dmg&&t>=e.hit;
   assert.equal(events.length,t>=e.hit?1:0);
   assert.equal(s.visibleLife(role>=0?40-dmg:40,40),expected?40-dmg:40);
   const dragon=s.bones()[3];
   if(role>=0&&(!dmg||t<e.hit))assert.equal(dragon.recoil,0);
   if(expected&&t>e.hit+.06&&t<e.hit+.21)assert(dragon.recoil>.28);
   for(let i=0;i<=3;i++){
    const [x,y]=i<3?s.mark(i):s.socket(3,'hand');
    assert(x>=0&&x<w&&y>=0&&y<h)
   }
  }
 }
 s.reset();events=[];s.add(0,0,'斩击',2);s.add(0,1,'射击',4);
 for(let n=0;n<=85;n++){
  const t=n/100;s.prepare(box,t,0);
  assert.equal(s.visibleLife(34,40),t<.364?40:t<.519?38:34)
 }
 assert.deepEqual(events.map(a=>a.role),[0,1]);assert.equal(s.travelling(),false)
}
const s=court({}),box=s.boxFor(1660,900);
for(const role of [0,1,2,-1]){
 s.reset();s.add(0,role,['斩击','射击','治疗'][role]||'龙息',role===2?0:3,role===2?5:0);
 let previous,unique=new Set();
 for(let n=0;n<=60;n++){
  s.prepare(box,n/60,role===-1?0:.1);
  const actor=s.bones()[role<0?3:role];
  const q=role===2?actor.tip:actor.hand;
  if(n<32)unique.add(q.map(Math.round).join(','));
  if(previous)assert(Math.hypot(q[0]-previous[0],q[1]-previous[1])<66,'Jump '+role+' at '+n);
  previous=q
 }
 assert(unique.size>=17,'Sparse motion '+role+' '+unique.size);
 console.log('role',role,'distinct positions',unique.size,'/32')
}
s.reset();const hit=s.add(0,0,'斩击',2);s.prepare(box,hit.hit,0);
const [k,,,drake]=s.bones(),dx=drake.hand[0]-k.hand[0],dy=drake.hand[1]-k.hand[1];
const gap=Math.abs(dx*Math.sin(k.angle)-dy*Math.cos(k.angle));
assert(gap<8&&Math.hypot(dx,dy)<235);
console.log('PASS: 6 viewports, continuous motion, recoil, miss, overlapping casts, hit timing, sword gap',gap.toFixed(1));
