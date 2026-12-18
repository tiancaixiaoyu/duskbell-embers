const $=s=>document.querySelector(s), screenEl=$('#game'), overlay=$('#overlay'), frame=$('#frame'), KEY='dungeoncastle.local.2534';
let scale=1,splash=true,dialogs=[],actions={},popActions={},handlers=actions,walk=[],timer,flashTimer,cooldowns={},lastTick=performance.now(),music='',pressed=false,bgm=new Audio(),soundBank={};
function resize(){fit();cameraUpdate();pinPositions()}
onresize=resize;
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');

function button(body,fn,cls='',attr=''){
 const key=(handlers===actions?'g':'p')+Object.keys(handlers).length;handlers[key]=fn;
 return '<button class="'+cls+'" data-action="'+key+'" '+attr+(fn?'':' disabled')+'>'+body+'</button>'
}
const btn=(s,fn,cls='',attr='')=>button('<span>'+s+'</span>',fn,'btn '+cls,attr);
const option=(s,sub,fn,cls='')=>button('<span class="name">'+s+'</span><small>'+sub+'</small>',fn,'option '+cls);
const tone=(r,s=r.name)=>'<span class="Q'+r.quality+'">'+s+'</span>';
const gap='<div class="gap"></div>',line='<div class="line"></div>';
function notice(s){$('#toast').textContent=s;clearTimeout(flashTimer);flashTimer=setTimeout(()=>$('#toast').textContent='',2300)}
function save(){try{localStorage.setItem(KEY,JSON.stringify(g))}catch{notice('浏览器无法保存，请在设置中导出存档。')}}
function load(){try{let s=JSON.parse(localStorage.getItem(KEY));if(s?.version===1)g={...fresh(),...s}}catch{}}
function effect(k){if(!g.sound||!ART[k])return;const a=soundBank[k]??=new Audio(ART[k]);a.volume=.48;a.currentTime=0;a.play().catch(()=>{})}
function audio(){
 if(!g.music||!pressed||splash){bgm.pause();return}
 let k=g.trip?.battle?'musicPK':g.trip?'musicMap':'musicMain';
 if(k!==music){bgm.src=ART[k];bgm.loop=true;bgm.volume=.32;music=k}
 if(bgm.paused)bgm.play().catch(()=>{})
}
function overlayNow(){
 const active=document.activeElement?.dataset?.action;
 overlay.innerHTML='';screenEl.inert=dialogs.length>0;
 if(!dialogs.length)return;
 handlers=popActions={};
 const d=dialogs.at(-1),v=d.fn();
 overlay.innerHTML='<section role="dialog" aria-modal="true" class="box"><h2>'+v[0]+'</h2>'+line+'<div class="body">'+v[1]+'</div><div class="foot">'+(v[2]??btn('关 闭',back))+'</div></section>';
 handlers=actions;
 $('.body').scrollTop=d.scroll||0;
 const el=overlay.querySelector('[data-action="'+active+'"]')||overlay.querySelector('button:not(:disabled)');if(el)el.focus({preventScroll:true})
}
function show(fn,cancel=null){
 $('#toast').textContent='';
 if($('.body')&&dialogs.length)dialogs.at(-1).scroll=$('.body').scrollTop;
 dialogs.push({fn,cancel,focus:document.activeElement?.dataset?.action});walk=[];overlayNow()
}
function back(){
 const d=dialogs.pop();overlay.innerHTML='';if(d?.cancel)d.cancel();
 overlayNow();if(!dialogs.length&&d?.focus)document.querySelector('[data-action="'+d.focus+'"]')?.focus({preventScroll:true});save()
}
function closeAll(){dialogs=[];overlayNow();render()}
function ask(title,text,yes,label='确 定'){show(()=>[title,text,btn('取 消',back)+btn(label,yes)])}
function message(title,text,done=()=>{}){show(()=>[title,text],done)}
function update(){
 if(dialogs.length&&$('.body'))dialogs.at(-1).scroll=$('.body').scrollTop;
 render();overlayNow()
}
let lastScene='';
function render(){
 const sceneID=splash?'start':g.trip?.battle?'fight':g.trip?'map'+g.trip.ch:'room'+g.page;
 if(lastScene!==sceneID){clearTimeout(flashTimer);$('#toast').textContent='';lastScene=sceneID}
 const scroll=$('.list')?.scrollTop||0,stock=$('.stock')?.scrollTop||0,focus=document.activeElement?.dataset?.action;
 handlers=actions={};achieve();
 screenEl.innerHTML=splash?cover():g.trip?g.trip.battle?battleView():mapView():g.intro<9?prologue():home();
 if($('.list'))$('.list').scrollTop=scroll;
 if($('.stock'))$('.stock').scrollTop=stock;
 refreshWorld();installMarks();if($('.fight'))updateBattle();
 if(focus?.startsWith('g'))screenEl.querySelector('[data-action="'+focus+'"]')?.focus({preventScroll:true});
 sync();save();audio()
}

function start(){
 splash=false;pressed=true;g.started=true;checkClock();render();
 if(g.intro<9)tickIntro();
 else if(g.trip){if(g.trip.enc&&!g.trip.battle)sitePanel();else if(!g.trip.battle&&(count(g.trip.loot)||g.trip.story))afterWin()}
}
function tickIntro(){
 clearTimeout(timer);
 if(g.intro>=9||splash)return;
 timer=setTimeout(()=>{if(dialogs.length){tickIntro();return}intro(g.intro+1);render();tickIntro()},DB.tutorial[g.intro].interval*1000)
}

function unlocked(p){return p===0||p===1&&g.built[1]||p===-1&&g.built[36]||p===-2&&g.built[38]||p===2&&g.built[42]}
function changePage(d){
 g.lastWork=0;
 const p=g.page+d;
 if(!unlocked(p)){notice(({'-2':'请先训练冒险者','-1':'请先建造酒馆',1:'请先建造仓库',2:'请先建造神秘熔炉'})[p]||'已到尽头');return}
 g.page=p;render()
}

function workerInfo(r){
 const c={};for(let j of [1,2])if(r['cost_item'+j])c[r['cost_item'+j]]=r['cost_num'+j];
 message(r.name,'每隔 10 秒，生产 '+items[r.product].name+' × '+r.speed_per10+(count(c)?'\n消耗 '+describe(c):'')+gap+'库存 '+items[r.product].name+' × '+opt(g.stock,r.product))
}

function unitInfo(r){return '<div class="hint">'+r.introduce+'</div>'+gap+'生命 '+r.hp+'　速度 '+r.speed+'\n'+r.skillname+'　'+(r.skill===2?'治疗':'伤害')+' '+r.p1+'　冷却 '+Number(r.cd).toFixed(2)+' 秒'+(r.effect?'\n'+r.effect:'')}
function inventory(i){
 const r=items[i];show(()=>[tone(r),r.info+gap+'拥有 '+opt(g.stock,i)+(r.price_sales?'\n出售单价 '+r.price_sales+' 金币':''),btn('关 闭',back)+(r.price_sales&&g.stock[i]?btn('出 售',()=>amount(r.name,r.info,g.stock[i],n=>{minus(g.stock,i,n);gain(1,n*r.price_sales);log('出售了'+r.name+' × '+n);closeAll()},'出售')):'')])
}
function costText(c){return ids(c).map(i=>'<span class="'+(opt(g.stock,i)<c[i]?'red':'')+'">'+items[i].name+' × '+c[i]+'</span>').join('　')}
function amount(title,desc,max,run,label='确 定'){
 let n=1;
 function set(v){n=clamp(Math.floor(+v)||1,1,max||1);$('#qty').value=n}
 show(()=>[title,desc+(max>1?'<div class="quantity">'+button('−',()=>set(n-1),'tile')+'<input id="qty" aria-label="数量" type="number" min="1" max="'+max+'" value="'+n+'">'+button('＋',()=>set(n+1),'tile')+button('最大',()=>set(max),'tile')+'</div>':''),btn('取 消',back)+btn(max?label:'材料不足',max?()=>run(n):null)])
 if($('#qty'))$('#qty').onchange=e=>set(e.target.value)
}
function menuList(k,list){
 const label={build:'建造',train:'训练',craft:'制作',buy:'购买',skill:'学习'}[k];
 function details(r){
  const c=costs(r,k),u=k==='train',r2=k==='craft'?items[r.id]:r;
  let desc=u?unitInfo(r):r2?.info||r.introduce||'';
  if(u&&r.fore)desc+=gap+'转职前　'+units[r.fore].name;
  desc+=gap+ids(c).map(i=>'<div class="summary"><span>'+items[i].name+'</span><span class="'+(opt(g.stock,i)<c[i]?'red':'')+'">'+opt(g.stock,i)+' / '+c[i]+'</span></div>').join('');
  amount(r.name,desc,maxAmount(r,k),n=>{
   if(!transact(k,r,n,!!list))return notice('物资不足或已达上限');
   if(k==='build'){closeAll();return}
   if(list&&k==='train')put(g.events,'hire'+g.trip.enc,n);
   effect(k==='buy'?'gold':'button');back();update();notice(label+'了'+r.name+' × '+n)
  },label)
 }
 show(()=>{
  dialogs.at(-1).dynamic=true;
  const rows=typeof list==='function'?list():list||available(k);
  const html=rows.map(r=>option(tone(k==='craft'?items[r.id]:r,r.name)+(k==='build'&&r.bid===2?' '+(houses()+1):''),(k==='train'&&r.fore?units[r.fore].name+' → ':'')+costText(costs(r,k)),()=>details(r))).join('');
  const history=k==='skill'?ids(g.skills).map(i=>option(perks[i].name,'已学习',()=>message(perks[i].name,perks[i].introduce))).join(''):'';
  return [k==='skill'?'天 赋':k==='buy'?'商 店':label,html+history||'<div class="center muted">暂时没有可选项目</div>']
 })
}
function achievements(){
 show(()=>['成 就　'+count(g.trophy)+' / '+DB.trophy.length,'成就点数　'+sum(DB.trophy.filter(r=>g.trophy[r.id]).map(r=>r.score))+gap+DB.trophy.map(r=>'<div class="summary"><span class="'+(g.trophy[r.id]?'green':'muted')+'">'+(g.trophy[r.id]?'✓ ':'')+r.name+'</span><small>'+r.introduce+'</small></div>').join('')])
}

function menuListForge(){
 show(()=>['熔 炼',DB.smelter.filter(r=>r.type&&items[r.type]&&r.m1&&g.seen[r.m1]).map(r=>{
  const c={};for(let j=1;j<=3;j++)if(r['m'+j])c[r['m'+j]]=r['num'+j];
  return option(r.name,costText(c),()=>amount(r.name,costText(c),Math.min(...ids(c).map(i=>Math.floor(opt(g.stock,i)/c[i]))),n=>{
   for(let i of ids(c))minus(g.stock,i,c[i]*n);gain(r.type,n);(g.events.sacrifices??={})[r.type]=1;log('熔炼了'+r.name+' × '+n);back();update()
  },'熔 炼'))
 }).join('')||'尚未收集到可以熔炼的材料。'])
}


function departure(){
 if(!count(g.team))return notice('您的队伍至少需要一名英雄！');
 if(!g.pack[4])return notice('必须携带面包才可以出发！');
 if(ids(g.open).length>1)chapters(false);else go(1,false)
}
function go(ch,portal){
 const m=maps[ch];
 const text=(!g.stats.trip?'每移动一次，会消耗1个面包，面包消耗殆尽后，冒险者会死亡。'+gap:'')+'<div class="story">'+m.guideText+'</div>';
 ask(m.title,text,()=>{
  if(portal){g.open[ch]=true;enter(ch)}
  else{const err=depart(ch);if(err)return notice(err)}
  closeAll()
 },'进 入')
}
function chapters(portal){
 const choices=ids(g.open).filter(c=>c!==g.trip?.ch);
 if(!choices.length)return notice('您还未探索到其他场景，努力吧');
 show(()=>['选择地图','<div class="chlist">'+choices.map(c=>option(maps[c].title,explored(c)+'%',()=>go(c,portal))).join('')+'</div>'])
}
function explored(ch){const z=g.zones[ch];return z?Math.floor(100*count(z.seen)/(z.w*z.h)):0}

function goHome(){
 const t=g.trip;
 if(t.pos===zone().origin)return ask('回城','回到地下城堡？',()=>{finish();closeAll()},'回 城');
 const route=path(zone().origin);
 if(g.stock[100])return show(()=>['回城','使用 回城卷轴 回到城堡。'+gap+'回城卷轴 × '+g.stock[100],btn('取 消',back)+btn('步 行',route.length?()=>{back();walk=route;walkStep()}:null)+btn('使用卷轴',()=>{minus(g.stock,100);finish();closeAll()})]);
 if(!route.length)return notice('请先穿过沿途据点，返回出生点。');
 ask('回城','沿已探索的道路返回出生点，共 '+route.length+' 步。\n剩余面包 '+opt(t.bag,4)+' 个。',()=>{back();walk=route;walkStep()},'返 回')
}
function walkStep(){
 if(dialogs.length||!walk.length||!g.trip||g.trip.battle)return;
 const to=walk.shift();const result=move(to);effect('walk');render();
 if(result==='home')goHome();
 else if(result==='site')sitePanel();
 else if(result==='dead')message('远征失败',esc(g.log.slice(0,2).join('\n')));
 else if(result)walk=[];
 else if(walk.length)setTimeout(walkStep,345)
}
function travel(dest){
 const t=g.trip;if(!t||t.battle||dialogs.length)return;
 const z=zone();
 if(t.pos===dest){if(dest===z.origin)goHome();else if(z.at[dest]&&!(sites[z.at[dest]].deleteByWon&&g.visited[z.at[dest]])){t.enc=z.at[dest];sitePanel()}return}
 walk=path(dest);if(!walk.length)return notice('无法通行，请选择相邻的地块');
 walkStep()
}
function sitePanel(){
 const t=g.trip,f=sites[t.enc];if(!f)return;
 const leave=()=>{t.enc=null;render()};
 const open=()=>{
  if(opt(g.levels,'wait'+f.id)>Date.now())return notice('剩余时间 '+Math.ceil((g.levels['wait'+f.id]-Date.now())/60000)+' 分钟');
  if(f.type===9&&g.visited[f.id])return tribute();
  if(t.ch===100&&g.visited[f.id]&&f.occupy_type===1){
   g.depth++;delete g.zones[100];for(let j=0;j<60;j++)delete g.visited[80000+j];delete g.visited[f.id];enter(100);closeAll();return
  }
  if(g.visited[f.id]&&f.occupy_type===1){go(f.p1_occupy,true);return}
  if(g.visited[f.id]&&f.occupy_type===2){
   if(zone().used[f.id])return notice('这里已经收取过了。');
   const i=f.p1_occupy,n=f.p2_occupy||1;if(!items[i])return;
   put(t.loot,i,n);zone().used[f.id]=1;t.enc=null;closeAll();bag(true);return
  }
  if(f.type===4)return cemetery();
  if(f.type===3)return menuList('buy',split(f.p2_type).map(i=>items[i]).filter(Boolean));
  if(f.type===5)return menuList('train',()=>opt(g.events,'hire'+f.id)<f.p1_type?split(f.p2_type).map(i=>units[i]).filter(Boolean):[]);
  if(f.type===7)return chapters(true);
  const need=+f.unlock_num||1,i=+f.unlock_item;
  if(i){
   const pool=items[i]?.can_carry?t.bag:(opt(t.bag,i)>=need?t.bag:g.stock);
   if(opt(pool,i)<need)return notice(f.desc_lock||'需要 '+items[i].name+' × '+need);
   if(items[i].can_carry)minus(pool,i,need)
  }
  if(f.type===8&&!g.stock[1004])return notice('需要神圣火炬');
  if(f.type===10||f.type===8){
   if(f.type===8)minus(g.stock,1004);
   occupy(f);go(f.p1_occupy,true);return
  }
  fightSite(f);closeAll();if(!t.battle)afterWin()
 };
 show(()=>{
  const took=g.visited[f.id];const text=(took?f.desc_occupy:f.descs)||f.name;
  const label=took&&f.occupy_type===2?'收 取':(f.type===6&&!f.can_occupy||!took&&[2,6,9].includes(f.type))?'战 斗':'进 入';
  return [f.name,text+(!took&&f.unlock_item?gap+'需要 '+items[f.unlock_item]?.name+' × '+(f.unlock_num||1):''),btn('离 开',back)+btn(label,open)]
 },leave)
}
function cemetery(){
 show(()=>['墓 园',ids(g.dead).map(i=>option(units[i].name,'× '+g.dead[i],()=>{
  const r=units[i],q=DB.squality[r.quality-1];
  function act(revive){
   if(revive){if(opt(g.stock,q.cost_id)<q.cost)return notice('材料不足');minus(g.stock,q.cost_id,q.cost);put(g.army,i)}
   else{gain(q.boneash_id,q.boneash_num);g.buried[r.quality]=true}
   minus(g.dead,i);back();update()
  }
  show(()=>[r.name,'复活需要福音 × '+q.cost+'\n埋葬获得尸尘 × '+q.boneash_num,btn('取 消',back)+btn('埋 葬',()=>act(false))+btn('复 活',()=>act(true))])
 })).join('')||'一片空荡荡的墓地。'])
}
function afterWin(){
 const t=g.trip;if(!t)return;
 const f=Object.values(sites).find(x=>x.plot&&x.plot===t.story);
 const story=()=>{
  const lines=t.story?DB.plot.filter(r=>r.pid===t.story).sort((a,b)=>a.index1-b.index1).map(r=>r.text.replaceAll('%s',String(r.parameter===2?g.stats.lost||0:r.parameter===3?describe(t.team,units):g.stats.trip||1))):[];
  t.story=0;save();
  if(lines.length)message(f?.name||maps[t.ch].title,'<div class="story">'+lines.join('\n')+'</div>')
 };
 if(count(t.loot))bag(true,story);else story()
}
function bag(drops,done=()=>{}){
 const t=g.trip;
 function close(){if(drops)t.loot={};render();done()}
 function row(i,pool,grab){
  const r=items[i];
  return option(tone(r),'× '+pool[i]+'　'+(grab?'拾取':r.can_drop?'丢弃':'查看'),()=>{
   if(grab){if(!lootItemAndTest(i))notice('背包容量不足');update()}
   else if(r.can_drop)amount(r.name,r.info,pool[i],n=>{minus(pool,i,n);if(drops)put(t.loot,i,n);back();update()},'丢 弃');
   else message(r.name,r.info)
  })
 }
 function lootItemAndTest(i){const n=t.loot[i];lootItem(i);return n!==t.loot[i]}
 show(()=>['背 包　'+weight(t.bag)+' / '+capacity(),(drops?'掉 落'+ids(t.loot).map(i=>row(i,t.loot,true)).join('')+line:'')+ids(t.bag).map(i=>row(i,t.bag,false)).join('')||'背包空空如也。',btn(drops?'离 开':'关 闭',back)+(drops?btn('全部拾取',()=>{ids(t.loot).forEach(lootItem);if(!count(t.loot))back();else{notice('背包容量不足');update()}}):'')],close)
}

function bar(q,r){const el=$(q);if(el)el.style.transform='scaleX('+clamp(r,0,1)+')'}
function updateBattle(){
 const t=g.trip,b=t.battle,m=enemy(),max=teamHP(t.team);
 const shown=frostLine?frostStage.visibleLife(b.life,m.hp):b.life;
 $('.hp span').textContent=shown+' / '+m.hp;$('.own span').textContent=t.hp+' / '+max;
 bar('.hp i',shown/m.hp);bar('.own i',t.hp/max);bar('.charge i',1-b.enemyTime/(m.cd||2));
 bar('#food',b.food/2);syncMarks();
 $('#bread span').firstChild.textContent='面包 × '+opt(t.bag,4);
 const s=b.feed.slice(0,3).map(v=>'<div>'+esc(v)+'</div>').join('');
 if($('.feed').innerHTML!==s)$('.feed').innerHTML=s
}
function flick(selector,cn){const el=$(selector);if(!el)return;el.classList.remove(cn);void el.offsetWidth;el.classList.add(cn)}
function manual(j){
 const t=g.trip,b=t?.battle;if(!b||!b.life||ending)return;
 if(j>=0&&b.cool[j]>0)return;
 if((j===-1||units[b.rows[j]]?.skill===2)&&t.hp>=teamHP(t.team))return notice('远征队生命已满');
 const prior=t.hp,r=attack(j);
 if(j===-1&&r)foodFlare(t.hp-prior);
 if(j>=0&&r)ignored.delete(j);
 if(r==='strike'&&!frostLine){effect('ihit');flick('.enemy','flash')}
 if(r)updateBattle()
}
function retreat(){
 ask('撤 退','队伍中会有人因断后而牺牲，是否要撤退？',()=>{
  const t=g.trip,i=pick(ids(t.team));
  minus(t.team,i);minus(g.team,i);minus(g.army,i);put(g.dead,i);
  if(!count(t.team))finish('探险队消失在了黑暗中。');
  else{t.hp=Math.min(t.hp,teamHP(t.team));t.pos=t.prev;t.enc=null;t.battle=null;t.loot={}}
  closeAll()
 })
}
function fightFrame(dt){
 const t=g.trip,b=t.battle;
 if(b.life>0&&waitingCrew()){syncMarks();return}
 stunRemains=Math.max(0,stunRemains-dt);
 const life=b.life,f=sites[b.site],result=combatTick(dt);
 if(result==='hit'||result==='miss')ignored.clear();
 if(result==='lost'||result==='won'||result==='next'){
  const died=result==='lost'?actors.filter(a=>!a.enemy):actors.filter(a=>a.enemy);
  const delay=frostLine?1130:result==='next'?550:940;
  died.forEach(a=>a.death=clock3+.22);
  const finishBar=()=>{
   effect(result==='lost'?'idead':'mdead');
   const hp=$(result==='lost'?'.own span':'.hp span');if(hp)hp.textContent='0';
   bar(result==='lost'?'.own i':'.hp i',0)
  };
  if(frostLine&&frostStage.travelling())frostFinish=finishBar;else finishBar();
  ending=true;screenEl.inert=true;save();
  setTimeout(()=>{ending=false;screenEl.inert=false;render();
   if(result==='lost')message('远征失败',esc(g.log.slice(0,2).join('\n')));
   if(result==='won'){if(f?.desc_win)message(f.name,f.desc_win,afterWin);else{notice('战斗胜利');afterWin()}}
  },delay)
 }
 else{
  if(!frostLine&&result==='hit'){effect('mhit');flick('.fight','enemyHit')}
  if(!frostLine&&b.life<life){effect('ihit');flick('.enemy','flash')}
  updateBattle()
 }
}

function settings(){
 const row=(s,v,fn)=>button('<span>'+s+'</span><span class="muted">'+v+'</span>',fn,'settingrow');
 show(()=>['设 置',row('音乐',g.music?'开':'关',()=>{g.music=!g.music;audio();update()})+row('音效',g.sound?'开':'关',()=>{g.sound=!g.sound;effect('button');update()})+
 row('操作说明','›',help)+row('导出存档','JSON',exportGame)+row('导入存档','JSON',()=>$('#import').click())+
 (g.started?row('重新开始','›',()=>ask('重新开始','将清除本地进度，确定重新开始？',()=>{g=fresh();splash=true;clearTimeout(timer);cooldowns={};closeAll()})):'')+
 gap+'<div class="muted center">地下城堡 · 2.5.34 素材<br>三维离线版　独立存档<br>'+(engine?'WebGL 三维渲染':'简化显示 · 请启用浏览器图形加速')+'</div>'])
}
function help(){
 message('操作说明','点击底部地点切换场景，滚轮缩放。城镇中拖动空白区域移动镜头，双击空白处复位。点击仓库物品可以查看用途和出售。'+gap+'先炼金，建造仓库。向右到荒野采集石头和木头，回到地下世界建造民宅、农场和商店。'+gap+'分配农夫生产小麦，在商店购买皮革，建造马厩后制作马。建磨坊，安排面包工。再建酒馆、训练营，训练冒险者。'+gap+'左侧远征酒馆可选择面包和队员。地图上点格子或用方向键移动，回到出生点可带回物资。战斗时点击队员身上的技能。手动模式在技能就绪时等待指令，按空格可跳过，也可开启自动战斗。'+gap+'本地存档与 TapTap 相互独立，关闭前可导出备份。')
}
function exportGame(){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(g)],{type:'application/json'}));a.download='地下城堡-'+Date.now()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
}
$('#import').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return;
 try{
  if(f.size>4000000)throw Error();
  const v=JSON.parse(await f.text(),(k,v)=>{
   if(['__proto__','constructor','prototype'].includes(k)||typeof v==='string'&&/[<>]/.test(v))throw Error();return v
  });
  if(v.version!==1||!Array.isArray(v.log)||!v.stock||!v.zones||!Number.isFinite(v.clock)||v.trip&&(!v.zones[v.trip.ch]||!maps[v.trip.ch]))throw Error();
  ask('导入存档','将替换当前本地进度，确定导入？',()=>{
   const old=g;
   try{g={...fresh(),...v};splash=true;clearTimeout(timer);closeAll();start()}
   catch{g=old;splash=true;closeAll();notice('存档格式不正确')}
  })
 }catch{notice('存档格式不正确')}
};
function sync(){
 for(const el of document.querySelectorAll('[data-cool]')){
  const t=(cooldowns[el.dataset.cool]||0)-Date.now();
  el.style.transform='scaleX('+clamp(t/+el.closest('button').dataset.time,0,1)+')'
 }
 if($('#clock'))$('#clock').textContent='00:'+String(clamp(Math.ceil((g.clock+10000-Date.now())/1000),0,10)).padStart(2,'0')
}
let down=null,ignoreClick=false;
frame.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY];ignoreClick=false});
frame.addEventListener('pointerup',e=>{
 if(!down||ending||splash||dialogs.length||g.intro<9||g.trip)return;
 let x=e.clientX-down[0],y=e.clientY-down[1];down=null;
 if(Math.abs(x)>60*scale&&Math.abs(x)>Math.abs(y)*1.3){ignoreClick=true;changePage(x<0?1:-1)}
});
frame.addEventListener('click',e=>{
 pressed=true;if(ignoreClick){ignoreClick=false;return}
 const b=e.target.closest('button');
 if(ending)return;
 if(b&&!b.disabled){
  const k=b.dataset.action,fn=(k[0]==='p'?popActions:actions)[k];effect('button');fn?.();save();audio()
 }else if(g.trip&&!g.trip.battle&&!dialogs.length&&!splash&&!ending){
  mapPick(e.clientX,e.clientY)
 }else if(e.target.closest('[data-prologue]')){clearTimeout(timer);intro(g.intro+1);render();tickIntro()}
});
onkeydown=e=>{
 if(ending)return;
 if(e.key==='Escape'){if(dialogs.length)back();else if(!g.trip?.battle)settings();return}
 if(dialogs.length){
  if(e.key==='Tab'){const all=Array.from(overlay.querySelectorAll('button:enabled,input'));if(!all.length)return;e.preventDefault();all[(all.indexOf(document.activeElement)+(e.shiftKey?-1:1)+all.length)%all.length].focus()}
  return
 }
 if(splash||g.intro<9)return;
 const k=e.key.toLowerCase();
 if(g.trip?.battle){if(k===' '){e.preventDefault();passMoment();return}if(/^[1-6]$/.test(k)&&+k<=g.trip.battle.rows.length)manual(+k-1);return}
 const delta={arrowleft:[-1,0],arrowright:[1,0],arrowup:[0,-1],arrowdown:[0,1],a:[-1,0],d:[1,0],w:[0,-1],s:[0,1]}[k];
 if(!delta)return;
 e.preventDefault();
 if(g.trip){const dest=g.trip.pos+delta[0]+delta[1]*zone().w;if(neighbors(g.trip.pos).includes(dest))travel(dest)}
 else if(delta[0])changePage(delta[0])
};
setInterval(()=>{
 const now=performance.now(),dt=Math.min(.25,(now-lastTick)/1000);lastTick=now;
 if(splash||ending)return;
 if(!dialogs.length&&!g.trip&&g.built[2]&&Date.now()>g.last&&!document.hidden)randomEvent();
 if(checkClock()){if(!ending&&!g.trip&&!dialogs.length&&g.intro>=9&&count(g.staff))render();
 else if(!g.trip&&dialogs.at(-1)?.dynamic)update();else save()}
 if(!ending&&g.trip?.battle&&!dialogs.length&&!document.hidden)fightFrame(dt);
 sync()
},80);
onpagehide=save;document.addEventListener('visibilitychange',()=>{if(document.hidden){bgm.pause();save()}else audio()});



function patrol(){
 if(!count(g.team))return notice('您的队伍至少需要一名英雄！');
 ask('领 地','领地内的设施会向您上缴贡品。',()=>{const err=depart(50);if(err)notice(err);else closeAll()},'巡 视')
}
function tribute(){
 const earned={},next={};
 for(const r of manorSites)if(r.type===9&&g.visited[r.id]){
  const n=Math.floor((Date.now()-g.levels[r.id])/1000/r.p2_type);
  if(n>0){put(earned,r.p1_type,n);next[r.id]=g.levels[r.id]+n*r.p2_type*1000}
 }
 show(()=>['收到的贡品',describe(earned)||'没有任何贡品！',btn('关 闭',back)+btn('收 获',count(earned)?()=>{
  for(const i of ids(earned))gain(i,earned[i]);Object.assign(g.levels,next);log('收到的贡品：'+describe(earned));back();update()
 }:null)])
}
function artifactList(){
 const props=['','生命','格挡','命中','闪避','战技','装甲','魔法','射击','飞行','持续伤害','减弱伤害','恢复量'];
 function forge(r){
  const l=opt(g.forged,r.id),c={};
  for(let j=1;j<=3;j++)if(r['material'+j])c[r['material'+j]]=+r['basis_m'+j]+l*r['incre_m'+j];
  const lines=[1,2].filter(j=>r['property'+j]).map(j=>props[r['property'+j]]+' +'+(+r['basis_p'+j]+l*r['incre_p'+j])).join('\n');
  show(()=>[r.name+'　'+l+' / '+r.forgeLimit,r.info+gap+lines+gap+(l===r.forgeLimit?'此圣物已经升级到最高级！':costText(c)),btn('关 闭',back)+btn('升 级',l<r.forgeLimit&&ids(c).every(i=>opt(g.stock,i)>=c[i])?()=>{
   for(const i of ids(c))minus(g.stock,i,c[i]);put(g.forged,r.id);log('圣物 '+r.name+' 升级到了 '+(l+1)+' 级');back();update()
  }:null)])
 }
 show(()=>['圣 物',DB.artifact.filter(r=>g.seen[r.id]).map(r=>option(r.name,opt(g.forged,r.id)+' / '+r.forgeLimit,()=>forge(r))).join('')])
}
function randomEvent(){
 const first=!g.last;g.last=Date.now()+90000+Math.floor(Math.random()*90000);
 if(first)return;
 const chapter=Math.max(...ids(g.open).filter(i=>i<=12));
 const r=pick(DB.event.filter(e=>e.chance<=chapter&&(!e.end||e.end>=chapter)&&(!e.canbeFinished||!g.events[e.id])&&(!e.pre_event||g.events[e.pre_event])&&(!e.val1||opt(g.stock,e.val1)>0)&&(e.type!==2||!g.skills[e.val3])));
 if(!r)return;
 const n=r.type===3?Math.ceil(opt(g.stock,r.val1)*r.val3/100):+r.val2||0;
 const cost=n?items[r.val1].name+' × '+n:'';
 const run=()=>{
  if(n>opt(g.stock,r.val1))return notice('物资不足');
  if(n)minus(g.stock,r.val1,n);
  let result=r.conclusion1;
  if(r.type===1){gain(r.val3,r.val4);result=result.replace('%s',cost).replace('%s',items[r.val3].name+' × '+r.val4)}
  if(r.type===2)g.skills[r.val3]=1;
  if(r.type===3){if(Math.random()*100<r.val2){record('luck');gain(r.val1,Math.round(n*r.val4/100))}else result=r.conclusion2}
  if(r.type===4){
   const z=g.zones[chapter]??=generate(chapter);
   for(const k of Object.keys(z.at).filter(i=>!z.seen[i]).slice(0,r.val3)){z.seen[k]=1;record('explore')}
  }
  g.events[r.id]=true;log(result);closeAll()
 };
 show(()=>[r.name,r.description+gap+cost,btn(r.quitButton||'离 开',back)+btn(r.choice||'接 受',run)])
}
