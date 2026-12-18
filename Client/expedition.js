// The ledger lists only sites revealed by the player, including sites from earlier outings.
function fieldSpots(){
 const z=zone();
 return Object.keys(z.at).map(Number).filter(i=>i!==z.origin&&z.seen[i]&&sites[z.at[i]]&&!(sites[z.at[i]].deleteByWon&&g.visited[z.at[i]]))
}
function fieldButton(){
 const ch=g.trip.ch;
 const n=fieldSpots().length,total=Object.keys(zone().at).length-1;
 return button('据点 '+n+(ch===1?' / '+total:''),fieldJournal,'expeditionJournal','aria-label="远征据点"')
}
function fieldState(f){
 if(g.visited[f.id]&&f.occupy_type===2){
  const reward=items[f.p1_occupy];
  return zone().used[f.id]?'本次已收取':reward?'可收取 '+reward.name+' × '+(f.p2_occupy||1):'已占领'
 }
 if(f.occupy_type===1&&g.visited[f.id])return '通往'+(maps[f.p1_occupy]?.title||'下一地区');
 if(f.type===5)return '可招募 '+units[+f.p2_type]?.name+' × '+Math.max(0,f.p1_type-opt(g.events,'hire'+f.id));
 if(f.type===3)return '交易';
 if(f.type===4)return '复活与埋葬';
 if(f.type===7)return '地区传送';
 if(f.type===10)return '副本入口';
 if(f.can_occupy&&!g.visited[f.id])return '未占领';
 return g.visited[f.id]?'已挑战':'可探索'
}
function fieldJournal(){
 const t=g.trip,z=zone(),origin=path(z.origin),spots=fieldSpots();
 const tasks=[104,105,102,139];
 const goal=t.ch===1&&tasks.map(id=>sites[id]).find(r=>!g.visited[r.id]);
 const header=(t.ch===1?'<div class="classRank">'+(goal?'建议目标　'+goal.name:'沙之封印已解除，炽热荒漠已开放')+'</div>':'')+
 '<div class="summary">已探索 '+count(z.seen)+' / '+z.w*z.h+'<span>'+(t.pos===z.origin?'位于主城':origin.length?'回城约 '+roaming.estimate(origin)+' 步':'回城道路未通')+'</span></div>';
 const places=spots.map(i=>{
  const route=path(i);
  return {i,f:sites[z.at[i]],steps:t.pos===i?0:route.length?roaming.estimate(route):Infinity}
 }).sort((a,b)=>a.steps-b.steps||a.f.id-b.f.id);
 show(()=>['远征据点',header+(places.map(({i,f,steps})=>{
   const where=i===t.pos?'所在位置':steps<Infinity?(steps?'约 '+steps+' 步':'不足 1 步'):'道路未通';
   const go=()=>{back();travel(i)};
   return option(esc(f.name),esc(fieldState(f))+'　'+where,steps<Infinity?go:null)
  }).join('')||'<div class="gap"></div><div class="hint">向四周探索，发现的据点会记录在这里。点名称可以沿已探索的道路前往。</div>')])
}
function fieldBrief(f,took){
 if(g.trip.ch!==1)return '';
 const info=[];
 if(!took&&[2,6].includes(f.type)){
   const foes=split(f.p2_type).map(i=>monsters[i]?.name).filter(Boolean);
   if(f.type===6)info.push('守卫 '+f.p1_type+' 战　首领 '+monsters[f.p3_type].name);
   else info.push('守卫　'+[...new Set(foes)].join('、')+(f.p3_type?'、'+monsters[f.p3_type].name:''))
 }
 if(f.occupy_type===2)info.push(took?fieldState(f):'占领后可收取 '+items[f.p1_occupy].name+' × '+f.p2_occupy);
 if(f.occupy_type===1)info.push('通往　'+maps[f.p1_occupy].title);
 if(f.type===5)info.push(fieldState(f));
 if(f.type===3)info.push('出售　'+split(f.p2_type).map(i=>items[i].name).join('、'));
 const route=path(zone().origin);
 if(route.length)info.push('回城约 '+roaming.estimate(route)+' 步　剩余面包 '+opt(g.trip.bag,4));
 return info.length?gap+'<div class="classHeld">'+info.map(esc).join('<br>')+'</div>':''
}
