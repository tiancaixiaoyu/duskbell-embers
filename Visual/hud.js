let ending=false;
const glyphs={
 castle:'M3 27V7H7V11H10V7H14V15H18V7H22V11H25V7H29V27ZM13 27V22Q16 17 19 22V27M16 14V2L23 4 16 6',
 fire:'M15 2Q18 9 10 14L8 9Q0 23 13 29Q8 22 17 17Q16 24 21 28Q33 20 23 9L22 14Q22 6 15 2Z',
 pick:'M4 28L21 9M2 10Q16 -4 28 10L30 21 19 10 10 8ZM5 29L22 11',
 build:'M4 25L20 9 24 13 8 29ZM13 5L17 2 30 15 26 19ZM3 9L8 5 28 26 25 29Z',
 shop:'M5 15V28H27V15M2 13L6 4H26L30 13Q28 19 23 14Q20 19 16 14Q12 19 9 14Q5 19 2 13M9 14L11 4M16 14V4M23 14L21 4M12 28V21H20V28',
 sword:'M6 24L9 27 28 8 29 3 24 4 5 23M4 17L15 28M3 29L9 23M6 4L13 11M21 19L29 27M19 26L28 17',
 hammer:'M3 11H29L23 18H18V23L23 26V28H7V26L12 23V19L6 16ZM16 8L21 2 28 8',
 chest:'M3 14H29V28H3ZM3 14V10Q3 5 9 5H23Q29 5 29 10V14M9 6V28M23 6V28M14 14V19H18V14',
 inn:'M5 8H22V26L19 29H8L5 26ZM22 11H28V20L22 23M10 13V24M17 13V24M5 8Q1 4 8 3Q11 -1 15 3Q22 0 22 8',
 land:'M6 30V3M6 5Q12 1 18 6T29 6L24 13 29 19Q21 22 17 18T6 18M2 30H12',
 mill:'M14 16L6 29H25L18 16M16 15L22 2 27 5 16 15 29 20 26 25 16 15 5 23 2 19 16 15 3 8 8 3Z',
 gem:'M4 10L12 3H21L28 10 16 29ZM4 10H28M12 3L10 10 16 29 22 10 21 3',
 gear:'M12 3H20L21 7 25 9 29 10 29 20 25 21 21 25 20 29H12L11 25 7 22 3 21V11L7 9 11 7ZM21 16A5 5 0 1 1 11 16A5 5 0 1 1 21 16',
 coin:'M29 16A13 13 0 1 1 3 16A13 13 0 1 1 29 16M16 8L21 16 16 24 11 16Z',
 bread:'M4 24Q-1 16 14 7Q29 -1 29 13Q27 22 12 26Q7 28 4 24ZM8 12L13 17M14 8L19 13M20 5L25 10',
 tree:'M16 2L6 15H11L2 25H30L21 15H26ZM16 25V31',
 ore:'M3 24L7 10 18 4 26 10 30 25 19 28ZM7 10L14 15 26 10M14 15L19 28',
 wheat:'M16 31V11L12 6 16 1 20 6 16 11M16 18L8 14 6 7 13 11ZM16 18L24 14 26 7 19 11ZM16 26L8 22 6 16 12 19ZM16 26L24 22 26 16 20 19Z',
 compass:'M29 16A13 13 0 1 1 3 16A13 13 0 1 1 29 16M9 24L13 13 24 8 19 19ZM13 13L19 19',
 book:'M16 8Q10 4 3 6V26Q11 24 16 28Q21 24 29 26V6Q22 4 16 8V28M7 12L12 13M7 17L12 18',
 lock:'M7 14H25V29H7ZM10 14V9A6 6 0 0 1 22 9V14M16 19V23',
 bag:'M10 5L16 8 22 5 20 12C36 28 25 29 16 29S-3 28 12 12ZM10 12H22M16 14V21'
};
function icon(k){return '<svg class="ico ico-'+k+'" viewBox="0 0 32 32" aria-hidden="true"><path d="'+(glyphs[k]||glyphs.gem)+'"/></svg>'}
const tabs=['领地','远征酒馆','地下世界','荒野','神秘熔炉'],tabIcons=['land','inn','castle','mill','fire'];
function placeName(i){return i===1?['荒野','一间小屋','小村落','村庄','小镇','小城','城市','地下王国'][[1,2,4,7,12,20,30].filter(v=>houses()>=v).length]:tabs[i+2]}
function changeTo(i){g.lastWork=0;changePage(i-g.page)}
function cover(){
 return '<div class="titlepage"><div class="startMenu"><img class="logo" src="'+ART.logo+'" alt="地下城堡"><div class="divider"><b>✦</b></div>'+btn(g.started?'继续游戏':'开始游戏',start,'start')+button(icon('sword')+'寒霜幼龙 · 战斗演练',trial,'duel-link')+button(icon('gear')+'设置',settings,'settingsTitle')+'</div></div>'
}
function prologue(){return '<div class="prologue" data-prologue><div class="narrator"><div class="divider">✦</div><p>'+esc(g.log[0]||DB.tutorial[0].text)+'</p>'+button('跳过序章  ›',()=>{clearTimeout(timer);intro(9);render()},'skip')+'</div></div>'}
function topbar(){
 const data=[[1,'coin'],[8,'ore'],[9,'tree'],[3,'wheat'],[4,'bread']];
 return '<header><div class="place">'+icon(tabIcons[g.page+2])+placeName(g.page)+'</div><div class="resources">'+data.map(([i,k])=>button(icon(k)+'<small>'+items[i].name+'</small><strong>'+opt(g.stock,i).toLocaleString()+'</strong>',()=>inventory(i),'res','title="'+items[i].name+'"')).join('')+'</div>'+button(icon('chest')+'<span>仓库</span>',inventoryPanel,'storeButton','title="仓库"')+button(icon('gear'),settings,'settings','aria-label="设置"')+'</header>'
}
function inventoryPanel(){
 show(()=>['仓库',ids(g.seen).filter(i=>!items[i]?.is_hide).map(i=>option(tone(items[i]),opt(g.stock,i),()=>inventory(i))).join('')||'仓库里还没有物资。'])
}
function journal(){show(()=>['城堡日志',g.log.map(s=>'<div class="entry">'+esc(s)+'</div>').join('')])}
function home(){
 const pane=g.page===0?mainPanel():g.page===1?cityPanel():g.page===2?forgePanel():pubPanel(g.page===-2);
 return '<div id="anchors"></div>'+topbar()+
 '<aside class="side"><div class="paneTop"><i></i>'+['领地管理','远征队伍','城堡事务','工匠分配','神秘熔炉'][g.page+2]+'<i></i></div>'+pane+'</aside>'+
 button(icon('book')+'<span>'+esc(g.log[0]||'')+'</span>',journal,'journal','title="城堡日志"')+
 '<nav>'+tabs.map((n,j)=>button(icon(tabIcons[j])+'<span>'+placeName(j-2)+'</span>'+(!unlocked(j-2)?icon('lock'):''),()=>changeTo(j-2),(j-2===g.page?'active ':'')+(unlocked(j-2)?'':'locked'),'data-tab="'+(j-2)+'"')).join('')+'</nav>'
}
function working(k,title,fn,duration,sfx){
 return btn(icon(k==='gold'?'fire':'pick')+title+'<i data-cool="'+k+'" class="cool"></i>',()=>{
  if(cooldowns[k]>Date.now())return;
  cooldowns[k]=Date.now()+duration;fn();effect(sfx);render();playGather(k)
 },'primary','id="'+k+'" data-time="'+duration+'"')
}
function mainPanel(){
 const opts=[['建造','build','build',g.seen[1],'炼金后开启'],['商店','buy','shop',g.built[33],'建造商店'],['制作','craft','hammer',g.built[34]||g.built[37],'建造马厩'],['训练','train','sword',g.built[38],'建造训练营']];
 return working('gold','炼金',alchemy,820,'gold')+'<div class="menu">'+opts.map(([s,k,ic,ready,msg])=>button(icon(ic)+s+(ready?'<b>›</b>':'<small>'+msg+'</small>'+icon('lock')),()=>ready?menuList(k):notice(msg),ready?'':'locked')).join('')+'</div>'
}
function stepper(label,n,dec,inc,info){
 return '<div class="step">'+button(label,info,'label')+button('−',dec,'sign minus','aria-label="减少'+label+'"')+'<b>'+n+'</b>'+button('+',inc,'sign','aria-label="增加'+label+'"')+'</div>'
}
function cityPanel(){
 return working('wood','采集',gather,1000,'mutou')+'<div class="summary">空闲工匠 <em>'+free()+' / '+houses()*5+'</em></div><div class="list">'+(available('staff').map(r=>{
  const n=opt(g.staff,r.id),change=d=>{put(g.staff,r.id,d);g.lastWork=d>0?r.id:0;render()};
  return stepper(r.name,n,n?()=>change(-1):null,free()?()=>change(1):null,()=>workerInfo(r))
 }).join('')||'<p class="hint">采集石头和木头，回到地下世界建造民宅和农场。</p>')+'</div><div class="summary"><small>下次收获</small><em id="clock"></em></div>'
}
function pubPanel(manor=false){
 for(const i of ids(g.pack))g.pack[i]=Math.min(g.pack[i],opt(g.stock,i));
 const row=(i,unit)=>{
  const a=unit?g.team:g.pack,inv=unit?g.army:g.stock,r=(unit?units:items)[i],n=opt(a,i),room=unit?seats()-count(a):Math.floor((capacity()-weight(a))/r.val);
  const change=v=>{a[i]=clamp(v,0,Math.min(opt(inv,i),n+room));render()};
  return stepper(r.name,n,n?()=>change(n-1):null,room>0&&n<inv[i]?()=>change(n+1):null,()=>show(()=>[tone(r),(unit?unitInfo(r):r.info)+gap+'拥有 '+opt(inv,i)+'　已选 '+n,btn('关 闭',back)+btn('最大',()=>{change(opt(inv,i));back()})]))
 };
 return '<div class="summary"><span>背包 '+weight(g.pack)+'/'+capacity()+'</span>队伍 '+count(g.team)+'/'+seats()+'</div><div class="list">'+[4,...ids(g.stock).filter(i=>i!==4&&items[i]?.can_carry)].map(i=>row(i,false)).join('')+ids(g.army).map(i=>row(i,true)).join('')+(!count(g.army)?'<p class="hint">在训练营招募冒险者。</p>':'')+'</div><div class="row utilities">'+(manor?btn('贡品',tribute):btn('成就',achievements)+btn('天赋',()=>menuList('skill'))+(DB.artifact.some(r=>g.seen[r.id])?btn('圣物',artifactList):''))+'</div>'+btn(icon('compass')+(manor?'巡视':'出发'),manor?patrol:departure,'primary')
}
function forgePanel(){return btn(icon('fire')+'熔炼',menuListForge,'primary')+'<div class="list">'+ids(g.stock).filter(i=>items[i].can_melt).map(i=>option(items[i].name,g.stock[i],()=>inventory(i))).join('')+'</div>'}
function mapView(){
 const t=g.trip, ch=maps[t.ch];
 return '<div id="anchors"></div><header><div class="place">'+icon('compass')+ch.title+(t.ch===100?' '+g.depth:'')+'</div><div class="resources"><span>'+icon('bread')+'面包 '+opt(t.bag,4)+'</span><span>'+icon('bag')+weight(t.bag)+' / '+capacity()+'</span><span>探索 '+explored(t.ch)+'%</span></div>'+button(icon('gear'),settings,'settings','aria-label="设置"')+'</header><footer class="mapfoot">'+btn(icon('castle')+'回城',goHome)+'<div>生命　'+t.hp+' / '+teamHP(t.team)+'<div class="hp own"><i style="transform:scaleX('+t.hp/teamHP(t.team)+')"></i></div></div>'+btn(icon('bag')+'背包',()=>bag(false))+'</footer>'
}
function battleView(){
 const t=g.trip,b=t.battle,m=enemy();
 return '<div class="fight"><div class="bars"><div><div class="row"><strong>'+m.name+'</strong><small>'+(b.round+1)+' / '+b.seq.length+'</small></div><div class="hp"><i></i><span></span></div><div class="charge"><i></i></div></div><div><strong>远征队</strong><div class="hp own"><i></i><span></span></div></div></div><div hidden class="crewCue">我方行动　点击人物施放技能</div><div class="crewMarks">'+b.rows.map(bindMark).join('')+'</div><div class="battleBottom"><div class="feed"></div><div class="row">'+btn('面包 × '+opt(t.bag,4)+'<i class="cool" id="food"></i>',()=>manual(-1),'','id="bread"')+btn(g.auto?'取消自动':'自动战斗',()=>{g.auto=!g.auto;render()})+(!g.auto?btn('等待',passMoment,'','id="advance"'):'')+btn('撤退',retreat)+'</div></div></div>'
}
frame.addEventListener('wheel',e=>{if(splash||dialogs.length||e.target.closest('.side,nav,header')||g.trip?.battle)return;e.preventDefault();zoom=clamp(zoom-e.deltaY*.001,.76,1.58);cameraUpdate()},{passive:false});
load();render();init3();

let drag=null;
frame.addEventListener('pointerdown',e=>{
 if(splash||g.trip||dialogs.length||g.intro<9||e.target.closest('button,.side,nav,header'))return;
 drag={x:e.clientX,y:e.clientY,start:aim.clone()};frame.setPointerCapture(e.pointerId)
});
frame.addEventListener('pointermove',e=>{
 if(!drag||g.trip||dialogs.length)return;
 let u=(cam.top-cam.bottom)/H,dx=clamp((drag.x-e.clientX)*u,-12,12),dz=clamp((drag.y-e.clientY)*u*1.7,-10,10);
 const a=Math.atan2(eye.x,eye.z);
 aim.copy(drag.start).add(V(dx*cos(a)+dz*sin(a),0,-dx*sin(a)+dz*cos(a)));
 cameraUpdate();down=null
});
frame.addEventListener('pointerup',()=>drag=null);frame.addEventListener('pointercancel',()=>drag=null);
frame.addEventListener('dblclick',e=>{if(splash||g.trip||dialogs.length||e.target.closest('button,.side,header,nav'))return;aim.copy(defaultAim);zoom=1;cameraUpdate()})
