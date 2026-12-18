// One action planner for the HUD, locked destination tabs and building previews.
// Never unlock a recipe here. Transaction availability is owned by the economy.
const earlyBuildings=[1,32,33,34,35,36,38];
function buildRequirement(id){
 const r=buildings[id];
 return r.cond_t===1?'获得'+items[r.cond_p].name:'建成'+buildings[r.cond_p].name
}
function guideStep(goal=0){
 const have=i=>opt(g.stock,i),built=i=>!!g.built[i];
 const task=(page,text,kind,id=0,sign='')=>({page,text,kind,id,sign});
 const work=(text,id=1,sign='plus')=>task(1,text,'work',id,sign);
 const gold=n=>task(0,g.seen[1]?'炼金，还差 '+n+' 枚金币':'点燃炼金阵，铸出第一枚金币','gold');
 const gatherMore=(id,n)=>task(1,(g.page===1?'采集':'前往采集')+(!g.seen[8]?'，获取石头和木头':'，还差 '+n+' 份'+items[id].name),'wood');
 const release=id=>{
   const r=available('staff').find(r=>r.id!==id&&g.staff[r.id]);
   return r?work('先减一名'+r.name+'，腾出工匠',r.id,'minus'):null
 };
 function wheat(n){
   const farmer=DB.worker.find(r=>r.id===1),baker=DB.worker.find(r=>r.id===2);
   const net=opt(g.staff,1)*farmer.speed_per10-opt(g.staff,2)*baker.cost_num1;
   if(net>0)return work('等待收麦　'+have(3)+' / '+n,1,'label');
   if(g.staff[2])return work('先减一名面包工，留足小麦',2,'minus');
   if(!free())return release(1);
   return work('分配农夫，攒够 '+n+' 份小麦')
 }
 function recipe(k,r){
   const need=costs(r,k),short=id=>Math.max(0,opt(need,id)-have(id));
   if(!available(k).includes(r)){
     if(r.cond_t===1&&[8,9].includes(r.cond_p))return gatherMore(r.cond_p,short(r.cond_p)||1);
     if(r.cond_t===4&&earlyBuildings.includes(r.cond_p)&&!built(r.cond_p))return recipe('build',buildings[r.cond_p]);
     return null
   }
   if(short(1))return gold(short(1));
   for(const id of [8,9])if(short(id))return gatherMore(id,short(id));
   if(short(3))return wheat(need[3]);
   if(short(2000))return have(5)?recipe('craft',DB.produce.find(r=>r.id===2000)):recipe('buy',items[5]);
   if(!maxAmount(r,k))return null;
   if(k==='build'&&isRecruitment(r))return task(1,'招募工人','recruit',r.id);
   const verb={build:'建造',buy:'购买',craft:'制作',train:'训练'}[k];
   return task(0,verb+(k==='craft'?items[r.id].name:r.name),k,r.id)
 }
 if(!built(1))return have(1)?recipe('build',buildings[1]):gold(1);
 if(goal&&[2,32,33].includes(goal)&&!built(goal))return recipe('build',buildings[goal]);
 if(!houses())return recipe('build',buildings[2]);
 if(!built(32))return recipe('build',buildings[32]);
 if(!g.staff[1])return free()?work('给农场分配农夫'):release(1);
 if(!built(33)&&goal!==34)return recipe('build',buildings[33]);
 if(!built(34))return recipe('build',buildings[34]);
 if(!built(35)){
   if(!have(2000))return have(5)?recipe('craft',DB.produce.find(r=>r.id===2000)):recipe('buy',items[5]);
   return recipe('build',buildings[35])
 }
 if(!built(36))return recipe('build',buildings[36]);
 if(!have(4)&&!g.staff[2]&&!goal)return free()?work('分配面包工，备好口粮',2):release(2);
 if(!built(38))return recipe('build',buildings[38]);
 if(!count(g.army))return recipe('train',units[400]);
 if(!have(4))return work('两份小麦可烤一份面包',2,'label');
 if(!count(g.team))return task(-1,'用 ＋ 选一名队员','crew');
 if(!g.pack[4])return task(-1,'装上面包，留够回程口粮','bread');
 return task(-1,'准备出发','depart')
}
function followStep(s,fromDialog=false){
 if(!s)return;
 if(fromDialog)closeAll();
 const travel=g.page!==s.page;
 if(travel)changeTo(s.page);
 if(g.page!==s.page||travel&&(!fromDialog||s.kind==='wood'))return;
 const focus=el=>{if(el){el.focus();el.classList.add('guideFocus')}};
 switch(s.kind){
  case 'gold':case 'wood':{
   const left=Math.ceil(toolCooldown(s.kind)/1000);
   if(left)return notice(left+' 秒后可再次'+(s.kind==='wood'?'采集':'炼金'));
   $('#'+s.kind)?.click();return
  }
  case 'recruit':return confirmRecruit();
  case 'work':{
   const i=available('staff').findIndex(r=>r.id===s.id);
   return focus(document.querySelectorAll('.side .step')[i]?.querySelector('.'+s.sign))
  }
  case 'crew':return focus($('.side .list .step:last-child .plus'));
  case 'bread':return focus($('.side .list .step:first-child .plus'));
  case 'depart':return departure();
  default:return menuList(s.kind,undefined,s.id)
 }
}
function nextAction(){
 if(g.stats.trip||g.trip||g.intro<9||g.guidance===false||![-1,0,1].includes(g.page))return '';
 const s=guideStep();
 if(!s)return '';
 const label=(g.page===s.page||s.kind==='wood'?'':placeName(s.page)+' · ')+s.text;
 return button('<span data-ready="'+esc(label)+'">'+esc(label)+'</span><b>›</b>',()=>followStep(s),'nextAction',s.kind==='wood'?'data-gather':'')
}
function stepButton(s){
 if(!s)return '';
 const label={wood:g.page===1?'采集物资':'前往采集',gold:'炼金',work:'查看工匠'}[s.kind]||s.text;
 return btn(label,()=>followStep(s,true),'primary pathGo')
}
function showBuildPath(id){
 if(g.built[id])return;
 show(()=>{
   dialogs.at(-1).dynamic=true;
   const row=buildings[id],s=guideStep(id);
   const route=[id];
   while(buildings[route[0]].cond_t===4)route.unshift(buildings[route[0]].cond_p);
   const chain=route.map(i=>'<span class="'+(g.built[i]?'done':gates(buildings[i])?'open':'')+'">'+(g.built[i]?'✓ ':'')+buildings[i].name+'</span>').join('<i>›</i>');
   const why=gates(row)?'已开放建造':buildRequirement(id)+'后，'+row.name+'才会开放。';
   return [row.name+' · 建造条件','<div class="buildPath">'+why+(route.length>1?'<div class="pathChain">'+chain+'</div>':'')+
    '<div class="pathCost">'+row.name+'用料　'+costText(costs(row,'build'))+'</div>'+
    (s?'<div class="pathNow"><small>当前可做</small>'+esc(s.text)+'</div>':'')+'</div>',
    btn('返回',back)+stepButton(s)]
 })
}
function buildPreview(rows){
 const locked=earlyBuildings.filter(id=>!g.built[id]&&!gates(buildings[id]));
 if(!locked.length)return '';
 const s=guideStep(36);
 const current=!rows.length&&s?button('<span>'+esc(s.text)+'</span><b>›</b>',()=>followStep(s,true),'buildStart'):'';
 return current+'<div class="futureLabel">待解锁</div>'+locked.map(id=>button(icon('lock')+'<span>'+buildings[id].name+'</span><small>'+buildRequirement(id)+'后开放</small><b>›</b>',()=>showBuildPath(id),'previewRow','data-preview="'+id+'"')).join('')
}
