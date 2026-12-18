const fs=require('node:fs'),assert=require('node:assert/strict');
const source=f=>fs.readFileSync(f,'utf8');
const simulate=new Function('assert','ECON',`
let g={built:{36:1},last:1,page:0,intro:12},dialogs=[],document={hidden:false,hasFocus:()=>focused},focused=true,practice=false,events=0;
const pick=a=>a[0],save=()=>{},update=()=>{},randomEvent=()=>{events++;dialogs.push({})};
`+source('visitors.js')+`
const seconds=n=>{for(let i=0;i<n*4;i++)visitors.tick(.25)};
seconds(599);assert.equal(events,0);
g.trip={};seconds(1300);g.trip=null;seconds(11);assert.equal(events,0);
seconds(1);assert.equal(events,1);seconds(2400);dialogs=[];seconds(599);assert.equal(events,1);
focused=false;seconds(600);focused=true;g.page=-1;seconds(100);assert.equal(events,1);
g.page=0;seconds(12);assert.equal(events,2);dialogs=[];
assert.equal(visitors.choose([{id:1},{id:3}]).id,1);assert.equal(visitors.choose([{id:1},{id:3}]).id,3);
visitors.change();assert.equal(g.visitor.period,1200);seconds(1199);assert.equal(events,2);
g=JSON.parse(JSON.stringify(g));seconds(11);assert.equal(events,2);seconds(1);assert.equal(events,3);
visitors.change();assert.equal(g.visitor.period,200);visitors.change();assert.equal(g.visitor.period,600);
`);simulate(assert,JSON.parse(source('economy.json')));
console.log('PASS active-time visits, reload, cooldowns, duplicate prevention and legacy interval');
const {sin,cos,PI}=Math,TAU=PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const gait=new Function('sin','cos','PI','TAU','clamp',source('field-gait.js')+';return fieldGait')(sin,cos,PI,TAU,clamp);
const bone=()=>({position:{set(){}},rotation:{x:0,y:0,z:0,set(){}}});
for(const scale of [.48,.59]){
 const legs=[bone(),bone()];for(const h of legs)h.userData={joints:{shin:bone(),boot:bone()}};
 const a={spine:bone(),q:{...bone(),scale:{x:scale}},arms:[bone(),bone()],cape:bone(),phase:.2,trailOffset:0,legs};
 const loc={phase:0,moving:true,heading:0};let samples=0;
 for(let j=-120;j<600;j++){
  loc.phase=((j+600)%600)/600;
  gait.move(a,loc,1,1/60,false);
  const h=legs[0],{shin,boot}=h.userData.joints,x=h.rotation.x,y=x+shin.rotation.x;
  const z=-.472*sin(x)-.455*sin(y);
  const height=h.position.y-.472*cos(x)-.455*cos(y);
  assert(Number.isFinite(height)&&height>.095);
  if(j>=0&&loc.phase<.93*scale/gait.cycle){
   assert(Math.abs(height-.103)<.001);
   assert(Math.abs(x+shin.rotation.x+boot.rotation.x)<1e-6);
   assert(Math.abs(z*scale+loc.phase*gait.cycle-.423*scale)<.0001);samples++
  }
 }
 assert(samples>65);loc.moving=false;loc.heading=PI;
 gait.move(a,loc,1,1/60,false);assert(a.q.rotation.y>0&&a.q.rotation.y<PI*.5);
 for(let j=0;j<40;j++)gait.move(a,loc,1,1/60,false);
 assert.equal(a.travel.blend,0);assert(Math.abs(PI-a.q.rotation.y)<.001)
}
console.log('PASS solo and group foot contact, planted sole, turn smoothing and return to idle');
