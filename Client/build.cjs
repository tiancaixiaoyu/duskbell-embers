// Reuse the same simulation and combat tables. The desktop bundle contains no web preview, duplicate inline images, or dev server.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const dest='app/game/';fs.mkdirSync(dest,{recursive:true});
const read=file=>fs.readFileSync(file,'utf8').replace(/^\uFEFF/,'').replace(/\r\n/g,'\n');
const store=(n,s)=>fs.writeFileSync(dest+n,s);
const src=(n)=>read('../Visual/'+n),frost=n=>read('../Frost/'+n);
function patch(s,subs){
 for(const [a,b] of subs){
  if(!s.includes(a))throw Error('Missing source block '+a.slice(0,45));
  s=s.replaceAll(a,()=>b)
 }
 return s
}
function between(s,a,b,next){
 const l=s.indexOf(a),r=s.indexOf(b,l+1);if(l<0||r<0)throw Error(a);
 return s.slice(0,l)+next+s.slice(r)
}
const soundtrack={musicMain:'bells.mp3',musicMap:'seed.mp3',musicPK:'muster.mp3'};
for(const track of Object.values(soundtrack))fs.copyFileSync(track,dest+track);
function extract(s){
 s=s.replace('地下城堡的盛名','这座城的盛名');
 s=s.replace(/"logo":"data:image\/png;base64,[A-Za-z0-9+/=]+"/g,'"logo":"vesper-title.png"');
 s=s.replace(/"(musicMain|musicMap|musicPK)":"data:audio\/mpeg;base64,[A-Za-z0-9+/=]+"/g,(_,k)=>'"'+k+'":"'+soundtrack[k]+'"');
 return s.replace(/data:(image\/png|audio\/mpeg);base64,([A-Za-z0-9+/=]+)/g,(_,mime,raw)=>{
  const bytes=Buffer.from(raw,'base64'),n=crypto.createHash('sha256').update(bytes).digest('hex').slice(0,24)+(mime.startsWith('audio')?'.mp3':'.png');
  store(n,bytes);return n
 })
}
const files={stairs:'pass',dragonRig:'frontDragon',knightRig:'knightRig',partyRig:'partyRig',actions:'actions',fates:'fates',relics:'relics'};
const urls={};
for(const name in files){urls[name]=files[name]+'.png';fs.copyFileSync('../Frost/'+urls[name],dest+urls[name])}
for(const item of ['career-ash.png','wares-goods.png','wares-armory.png','wares-treasures.png','tundra.png','crags.png','outposts.png','citadel.png','wilds.png','tavern.png','manor.png','forge.png','atlas.png','bestiary.png','relic-icons.png','vesper.png','vesper-title.png'])fs.copyFileSync(item,dest+item);
const careerData=JSON.parse(src('assets.js').split('const DB=')[1].trim().replace(/;$/,''));

const originalClasses=careerData.soldier;
const fingerprints=new Set();
for(const r of originalClasses){
 const data=fs.readFileSync('portraits/units/'+r.id+'-'+r.name+'.png');
 const sha=crypto.createHash('sha256').update(data).digest('hex');
 if(fingerprints.has(sha)||data.readUInt32BE(16)<370||data.readUInt32BE(20)<500)throw Error('Check portrait '+r.id);
 fingerprints.add(sha);store('unit-'+r.id+'.png',data)
}
const csp='<meta http-equiv="Content-Security-Policy" content="default-src \'self\'; script-src \'self\'; style-src \'self\' \'unsafe-inline\'; img-src \'self\' data: blob:; media-src \'self\' blob:; object-src \'none\'; base-uri \'none\'">';
const overlay='<canvas id="sprites" hidden aria-hidden="true"></canvas>';
const common=[read('desktop.js'),read('batch.js'),read('rig.js'),frost('skillfx.js')].join('\n');
const combat=patch(frost('encounter.js'),[
 ['function add(t,role,name,damage=0,heal=0){','function add(t,role,name,damage=0,heal=0,status=""){'],
 ['const a={t,role,name,damage,heal,seed:', 'const a={t,role,name,damage,heal,status,seed:'],
 ['miss=!a.heal&&!a.damage;', 'miss=!a.heal&&!a.damage&&!a.status;'],
 ["a.heal?'+'+a.heal:'未命中';","a.heal?'+'+a.heal:a.status||'未命中';"],
 ['function render(c){','function render(c,title=false){\n  const accelerated=desktop.render(rig,layout,shots,now,heat,shake,box,reduced,title);'],
 ['for(let p of layout)shadow(c,p);','if(!accelerated){\n  for(let p of layout)if(!title||p.i===3)shadow(c,p);'],
 ['for(let j of [3,2,1,0])drawActor(c,layout[j]);','for(let j of title?[3]:[3,2,1,0])drawActor(c,layout[j]);'],
 ['glow(c,layout[2].tip','if(!title)glow(c,layout[2].tip'],
 ['actions(c);c.restore()','}\n  c.globalCompositeOperation="lighter";if(!title)actions(c);c.restore();return accelerated'],
 ['const gx=p.hand[0]+33+lift*5,gy=p.hand[1]+15+lift*9','const gx=p.hand[0]+6+lift*5,gy=p.hand[1]+15+lift*9']
]);
const stage=patch(frost('stage.js'),[
 ['Math.min(devicePixelRatio||1,1.6,Math.sqrt(2650000/W/H))','desktop.ratio(W,H)'],
 ['if(!cut)winter.render(c)','if(!cut&&winter.render(c))return'],
 ["c.save();c.globalCompositeOperation='lighter';\n for(const [a,b,s,ph]","if(outcome||cut)desktop.hide();\n c.save();c.globalCompositeOperation='lighter';\n for(const [a,b,s,ph]"]
]);
let duel=between(frost('duel.js'),'async function full()','function canInput()', 'function full(){parent.castleClient.fullscreen()}\n');
duel=patch(duel,[['music.volume=.19','music.volume=.54'],['if(silent||paused||!activated||document.hidden||outcome)','if(silent||paused||!activated||document.hidden||outcome||window.frameElement?.dataset.music==="off")']]);
const make=(out,html,css,js)=>{
 const code="(()=>{\n'use strict';\n"+js.join('\n')+'\n})();\n';
 new Function(code);
 store(out+'.js',code);store(out+'.css',css+'\n'+read('desktop.css')+'\n'+read('metal.css')+(out==='index'?'\n'+read('cover.css'):''));
 store(out+'.html',html.replaceAll('地下城堡','暮钟余烬').replace('<head>','<head>'+csp).replace(/<style>[^]*?<\/style>/,'<link rel="stylesheet" href="'+out+'.css">').replace(/<script>[^]*?<\/body>/,'<script src="'+out+'.js"></script></body>'))
};
make('training',frost('screen.html').replace('<canvas id="air"',overlay+'<canvas id="air"'),frost('style.css'),[
 'const pictures='+JSON.stringify(urls)+';',extract(frost('data.js')),frost('game.js'),common,combat,stage,duel
]);
const pack=s=>s.replace(/^export \{ (.*) \};$/gm,(_,x)=>'return {'+x.replace(/(\w+) as (\w+)/g,'$2:$1')+'};');
const three='/*'+src('LICENSE')+'*/\nconst THREE=(()=>{const core=(()=>{'+pack(src('three.core.js'))+'})();return Object.assign(core,(()=>{'+pack(src('three.module.js').replace(/^import (.*) from .*;$/m,'const $1=core;').replace(/^export .* from .*;$/m,''))+'})())})();';
const gfx=patch(src('world.js'),[['Math.min(devicePixelRatio,1.65,Math.sqrt(2550000/(W*H)))','desktop.ratio(W,H)'],['sun.shadow.mapSize.set(2048,2048)','sun.shadow.mapSize.set(desktop.density(),desktop.density())'],['if(engine){engine.setPixelRatio(d);','if(engine){engine.shadowMap.enabled=desktop.level()!=="流畅";engine.setPixelRatio(d);']]);
const figures=patch(src('figures.js'),[
 ["const detailed=mode==='pub'||mode==='battle';","const detailed=mode==='pub'||mode==='battle'||mode==='map';"],
 ["if(!simple||role==='worker')bake(cape);","if(mode==='map'||!simple||role==='worker')bake(cape);"],
 ["let knee=[d*.03,-.48,.073];","if(mode==='map'){fieldGait.leg(b,d,knight,cloth,plate,leather);continue}let knee=[d*.03,-.48,.073];"],
 ["[...arms,...legs].forEach(bake);","arms.forEach(bake);if(mode!=='map')legs.forEach(bake);"],
 ["sword.rotation.x=1.36;","sword.rotation.x=mode==='map'?2.04:1.36;if(mode==='map')sword.rotation.z=-.17;"]
]);
const land=patch(src('land.js'),[
 ['if(sig!==sceneKey){',`if(key==='map'||key==='battle'){
     const changed=mode!==key||(key==='battle'&&sceneKey!==sig)||(key==='map'&&root?.userData.region!==zone());
     if(changed){mode=key;clearStage();climateSet();desktop.hide();ink.clearRect(0,0,W,H);sceneKey=sig}
     if(key==='map'){root.userData.region=zone();sceneKey=sig;if(engine)highlands.mount(changed);else chart.draw()}else if(changed)skirmish.prepare();
     return
   }
   if(['home','prologue','city','pub','manor','forge'].includes(key)){
    const changed=mode!==key;if(changed){mode=key;clearStage();climateSet();zoom=1;citadel.reset()}
    sceneKey=sig;citadel.mount(changed);return
   }
   if(sig!==sceneKey){`],
 ["g.log.find(v=>v.includes('采集了'))?.split('，')[0]||'采集'", "g.log.find(v=>v.startsWith('采集了 '))?.slice(4).split('，').slice(0,2).join('　')||'采集'"],
 ['function playGather(k){', 'function playGather(k){if(mode==="home"&&k==="gold"){citadel.ignite();return}'],
 ['clearStage();climateSet();','clearStage();climateSet();if(splash)return;'],
 ['if(frostLine){effects(t);drawCasts(t);return}', 'if(splash){desktop.hide();paintVesper(t);desktop.tick("封面");return}if(frostLine){ink.clearRect(0,0,W,H);frozenBackdrop(t);drawCasts(t);return}\n desktop.hide();if(mode==="map"){roaming.tick(dt);if(mode!=="map"||!g.trip||g.trip.battle)return;if(engine)highlands.draw(t,dt);else chart.paint(t);desktop.tick("远征");return}if(mode==="battle"){skirmish.draw(t);drawCasts(t);desktop.tick("战斗");return}if(citadel.active()){citadel.draw(t);desktop.tick(mode==="city"?"采集":"城堡");return}desktop.tick(engine?"3D":"兼容");'],
 ['if(frostLine||t-prevTime>90)','if(frostLine||splash||mode==="battle"||mode==="map"||citadel.active()||t-prevTime>90)']
]);
let cast=between(src('cast.js'),' pane.srcdoc=',' const back=document'," pane.dataset.music=g.music?'on':'off';pane.src='training.html';\n");
cast=between(cast,'let courtLayer;','function abilityMotion',read('backdrop.js')+'\n');
cast=patch(cast,[
 ["const actor=j<0?actors.at(-1):actors[j];if(!actor)return [0,0];","if(mode==='battle')return skirmish.spot(j,weapon);const actor=j<0?actors.at(-1):actors[j];if(!actor)return [0,0];"],
 ["<span>'+r.skillname+'</span>',()=>manual(j)","<span>'+r.skillname+'</span>'+combatLabel(r),()=>manual(j)"],
 [`" title="'+r.name+' · '+r.skillname+'　冷却 '+r.cd.toFixed(2)+' 秒"'`,`"'`],
 ["skill?.skillname||'龙息',damage,heal);","skill?.skillname||'龙息',damage,heal,isHeal?skill.effect:'');"],
 ["isHeal=skill?.skill===2","isHeal=[2,4,5].includes(skill?.skill)"],
 ["if(damage&&[4,7].includes(skill?.skill))","if(skill?.skill===4||(damage&&skill?.skill===7))"],
 ["event.words=isHeal?'+'+heal:","event.words=isHeal?(heal?'+'+heal:skill.effect):"],
 ["actor.action=clock3;","actor.action=clock3;actor.landed=damage;"]
]);
const rooms=between(between(src('hud.js'),'function inventoryPanel(){','function journal(){',''),'function placeName(i){','function changeTo(i){','function placeName(i){return tabs[i+2]}\n');
const town=between(between(rooms,'function cityPanel(){','function pubPanel(',''),'function mainPanel(){','function stepper(',read('management.js')+'\n');
const hud=patch(between(town,'function cover(){','function topbar()',read('cover.js')+'\n'+read('opening.js')+'\n'),[
 ["load();render();init3();","load();render();init3();if(castleClient.resume&&g.started){start();if(g.trip?.battle)settings()}"],
 ["return stepper(r.name,n,n?()=>change(n-1):null,room>0&&n<inv[i]?()=>change(n+1):null", "if(unit)return troopRow(r,n,n?()=>change(n-1):null,room>0&&n<inv[i]?()=>change(n+1):null,change);return stepper(r.name,n,n?()=>change(n-1):null,room>0&&n<inv[i]?()=>change(n+1):null"],
 ["(manor?btn('贡品',tribute)", "btn('图鉴',()=>classBook())+(manor?btn('贡品',tribute)"],
 ["explored(t.ch)+'%</span></div>'", "explored(t.ch)+'%</span>'+fieldButton()+'</div>'"],
 ["function topbar(){\n const data=[[1,'coin'],[8,'ore'],[9,'tree'],[3,'wheat'],[4,'bread']];",
  "const resourceBar=[[1,'coin'],[8,'ore'],[9,'tree'],[3,'wheat'],[4,'bread']];\nconst barIds=new Set(resourceBar.map(([id])=>id));\nfunction topbar(){\n const data=resourceBar;"],
 ["icon(tabIcons[g.page+2])+placeName(g.page)","icon(tabIcons[g.page+2])+(g.page===0?'暮钟余烬':placeName(g.page))"],
 ["'地下世界','荒野'","'主城','采集'"],
 ["button(icon('book')+'<span>'", "nextAction()+button(icon('book')+'<span>'"],
 ["if(cooldowns[k]>Date.now())return;", "if(toolCooldown(k)>0)return;"],
 ["cooldowns[k]=Date.now()+duration;", "(g.cooldowns??={})[k]=Date.now()+duration;"],
 ["button('+',inc,'sign',","button('+',inc,'sign plus',"],
 ["function stepper(label,n,dec,inc,info){","function stepper(label,n,dec,inc,info,extra=''){"],
 [`'aria-label="增加'+label+'"')+'</div>'`,`'aria-label="增加'+label+'"')+extra+'</div>'`],
 ["'面包 '+opt(t.bag,4)", "'面包 '+opt(t.bag,4)+(t.hunger?'　断粮 '+t.hunger+'/'+ECON.noFood:'')"],
 ['function icon(k){', 'function icon(k){if(!splash&&citadel.icons.includes(k))return citadel.icon(k);'],
 ['e.preventDefault();zoom=clamp', 'e.preventDefault();if(mode==="map"){(engine?highlands:chart).wheel(e.deltaY);return}if(citadel.active()){citadel.wheel(e);return}zoom=clamp'],
 ['drag={x:e.clientX,y:e.clientY,start:aim.clone()}', 'drag={x:e.clientX,y:e.clientY,start:citadel.active()?citadel.position():aim.clone()}'],
 ['let u=(cam.top-cam.bottom)/H,dx=', 'if(citadel.active()){citadel.move(drag,e);down=null;return}let u=(cam.top-cam.bottom)/H,dx='],
 ['aim.copy(defaultAim);zoom=1;', 'if(mode==="map"){chart.wheel(0);return}if(citadel.active()){citadel.reset();return}aim.copy(defaultAim);zoom=1;'],
]);
let view=between(src('view.js'),'function save(){','function effect(k)',read('save.js')+'\n');
view=between(view,'function audio(){','function overlayNow()',read('music.js')+'\n');
view=between(view,'function tickIntro(){','function unlocked(', '');
view=between(view,' const text=(!g.stats.trip?', ' ask(m.title,text', " const text=(!g.stats.trip?'按路程消耗面包，通常每走一步消耗 1 份。断粮走到第 '+ECON.noFood+' 步，队伍会阵亡。记得留足回程口粮。'+gap:'')+'携带面包 × '+(portal?opt(g.trip.bag,4):opt(g.pack,4))+'　队员 '+count(portal?g.trip.team:g.team)+' 人';\n");
view=between(view,'function unitInfo(r){','function inventory(i){',read('portraits.js')+'\n'+read('career-tree.js')+'\n');
view=between(view,'function inventory(i){','function costText(c){','');
view=between(view,'function walkStep(){','function sitePanel(){',read('roam.js')+'\n');
view=patch(view,[
 ["split(f.p2_type).map(i=>units[i]).filter(Boolean)","split(f.p2_type).map(i=>units[i]).filter(r=>r&&(!r.maxhave||opt(g.army,r.id)<r.maxhave))"],
 ["if(g.trip){const dest=g.trip.pos+delta[0]+delta[1]*zone().w;if(neighbors(g.trip.pos).includes(dest))travel(dest)}","if(g.trip)roaming.press(k,e)"],
 ["dialogs.push({fn,cancel,focus:","if(g.trip)roaming.stop();dialogs.push({fn,cancel,focus:"],
 ["t.pos=t.prev;t.enc=null;", "t.pos=t.prev;t.roam=null;t.enc=null;"],
 ["if(k==='build'){closeAll();return}", "if(k==='build'){closeAll();return}if(u&&!list&&!fromBook){closeAll();notice(verb+'了'+r.name+' × '+n);return}"],
 ["return [f.name,text+(!took&&f.unlock_item?", "return [f.name,text+fieldBrief(f,took)+(!took&&f.unlock_item?"],
 ["if(f.type===5)return menuList", "if(f.type===5&&opt(g.events,'hire'+f.id)>=f.p1_type)return notice('此处已无人可招募');if(f.type===5)return menuList"],
 ["if(f.type===3)return menuList('buy',split(f.p2_type).map(i=>items[i]).filter(Boolean));","if(f.type===3)return menuList('buy',()=>split(f.p2_type).map(i=>items[i]).filter(r=>r&&(!r.maxhave||opt(g.stock,r.id)<r.maxhave)));"],
 ["option(units[i].name,'× '","option(nameplate(units[i]),'× '"],
 ["row('音乐',g.music?", "row('职业图鉴','›',()=>classBook())+row('音乐',g.music?"],
 ["let desc=u?unitInfo(r):r2?.info","let desc=u?'':r2?.info"],
 ["if(u&&r.fore)desc+=gap+'转职前　'+units[r.fore].name;", "if(u)desc='<div class=\"classNeeds\">'+(r.fore?'消耗 '+units[r.fore].name+' × 1　持有 '+opt(g.army,r.fore):'每人所需')+'</div>';"],
 ["desc+=gap+ids(c).map", "desc+=(u?'':gap)+ids(c).map"],
 ["amount(r.name,desc,maxAmount(r,k),n=>{","if(k==='buy')desc=wares.detail(r,'buy');if(u)desc=unitInfo(r,desc);const verb=u&&r.fore?'转职':u&&list?'招募':label;amount(r.name,desc,maxAmount(r,k),n=>{"],
 ["notice(label+'了'+r.name+' × '+n)\n  },label)", "notice(verb+'了'+r.name+' × '+n)\n  },verb)"],
 ["rows.map(r=>option(tone(k==='craft'?items[r.id]:r,r.name)", "rows.map(r=>option((k==='train'?nameplate(r):tone(k==='craft'?items[r.id]:r,r.name))"],
 ["return [k==='skill'?'天 赋'", "if(k==='train')return [list?'招募':'训练与转职',html||'<div class=\"center muted\">暂时没有可选职业</div>',btn('返 回',back)+btn('职业图鉴',()=>classBook())];return [k==='skill'?'天 赋'"],
 ['回到地下世界建造','回到主城建造'],['回到地下城堡？','回到主城？'], ['地下城堡 · 2.5.34 素材','暮钟余烬'],["a.download='地下城堡-'","a.download='暮钟余烬-'"],
 ["music='',pressed=false,bgm=new Audio(),","pressed=false,"],
 ["bgm.pause();save()","score.stop();save()"],
 ["clearTimeout(timer);intro(g.intro+1);render();tickIntro()","advanceArrival()"],
 ["function menuList(k,list){","function menuList(k,list,wanted,fromBook=false){"],
 ["function sync(){","function sync(){syncPile();"],
 ["mapPick(e.clientX,e.clientY)","if(mode==='map'&&!e.target.closest('header,footer'))roaming.aimAt(e.clientX,e.clientY)"],
 ["if(!unlocked(p)){notice(({'-2':'请先训练冒险者','-1':'请先建造酒馆',1:'请先建造仓库',2:'请先建造神秘熔炉'})[p]||'已到尽头');return}", "if(!unlocked(p)){if(p===-1||p===-2||p===1)return showBuildPath(p===-1?36:p===-2?38:1);return notice(p===2?'请先建造神秘熔炉':'已到尽头')}"],
 ["const rows=typeof list==='function'?list():list||available(k);","const rows=typeof list==='function'?list():list||(k==='build'?townProjects():available(k));if(k==='buy')return ['商 店',wares.shelf(rows,true,details)];"],
 ["$('#qty').value=n}","$('#qty').value=n;wares.quote(n)}"],
 ["if($('#qty'))$('#qty').onchange=e=>set(e.target.value)","if($('#qty')){$('#qty').onchange=e=>set(e.target.value);$('#qty').oninput=e=>wares.quote(clamp(Math.floor(+e.target.value)||1,1,max||1))}"],
 ["html+history||","html+history+(k==='build'&&!list?buildPreview(rows):'')||"],
 ["地图上点格子或用方向键移动，","在野外点地面或按住方向键、WASD 自由移动。沿途的雾会散开，已探索的区域会保留。"],
 ["沿已探索的道路返回出生点，共 '+route.length+' 步。","沿已探索的道路返回主城，约 '+roaming.estimate(route)+' 步。"],
 ["点击仓库物品可以查看用途和出售。","点击顶部资源或仓库物品可以查看用途，部分物品可以出售。"],
 ["向右到荒野采集石头和木头，回到主城建造民宅、农场和商店。","点击底部的“采集”，再点击木石堆或右侧采集按钮。在采集页招募工人，回主城建造农场，再到采集页分配农夫。"],
 ["分配农夫生产小麦，在商店购买皮革，建造马厩后制作马。建磨坊，安排面包工。再建酒馆、训练营，训练冒险者。","用小麦建造马厩，在商店购买皮革后制作马。建成磨坊才会解锁酒馆。建造酒馆、训练营，训练冒险者。"],
 ["show(()=>{\n  dialogs.at(-1).dynamic=true;", "if(wanted!=null){const r=(k==='build'?townProjects():available(k)).find(r=>r.id===wanted);if(r)return details(r);if(k==='build'&&!g.built[wanted])return showBuildPath(wanted);return notice('条件已变化，请重新选择')}\n  show(()=>{\n  dialogs.at(-1).dynamic=true;"],
 ["'每隔 10 秒，生产 '","'每隔 '+workSeconds()+' 秒，生产 '"],
 ["const t=(cooldowns[el.dataset.cool]||0)-Date.now();", "const t=toolCooldown(el.dataset.cool);"],
 ["g.clock+10000-Date.now())/1000),0,10","g.clock+workSeconds()*1000-Date.now())/1000),0,workSeconds()"],
 ["if(!dialogs.length&&!g.trip&&g.built[2]&&Date.now()>g.last&&!document.hidden)randomEvent();","visitors.tick(dt);"],
 ["const first=!g.last;g.last=Date.now()+90000+Math.floor(Math.random()*90000);\n if(first)return;",""],
 ["const r=pick(DB.event.filter(","const r=visitors.choose(DB.event.filter("],
 ["row('导出存档','JSON',exportGame)","row('来访间隔',visitors.label(),visitors.change)+row('启程提示',g.guidance===false?'关':'开',()=>{g.guidance=g.guidance===false;update()})+row('导出存档','JSON',exportGame)"],
 ["if(f?.desc_win)message(f.name,f.desc_win,afterWin);else{notice('战斗胜利');afterWin()}","notice(f?.can_occupy?'已占领'+f.name:'战斗胜利');afterWin()"],
 ["if(lines.length)message(f?.name||maps[t.ch].title,'<div class=\"story\">'+lines.join('\\n')+'</div>')","if(lines.length){log((f?.name||maps[t.ch].title)+'　'+lines.join(' '));save()}"],
 ["row('操作说明','›',help)","row('画质 · F6',desktop.level(),()=>{desktop.cycle();update()})+row('切换全屏','F11',castleClient.fullscreen)+row('操作说明','›',help)"],
 ['三维离线版　独立存档','Windows 客户端　·　F3 显示性能'],
 ['WebGL 三维渲染','图形加速已开启'],['简化显示 · 请启用浏览器图形加速','简化显示 · 请检查显卡驱动'],
 ["if(!ending&&g.trip?.battle&&!dialogs.length&&!document.hidden)fightFrame(dt);","if(!ending&&g.trip?.battle&&!dialogs.length&&!document.hidden){fightFrame(dt);if(!ending&&performance.now()-checkpoint>2500){save();checkpoint=performance.now()}}"],
 ["if(/^[1-6]$/.test(k)&&+k<=g.trip.battle.rows.length)manual(+k-1);","if(/^[1-6]$/.test(k)&&+k<=g.trip.battle.rows.length){manual(+k-1);save()}"]
]);
const main=src('template.html').replace('<canvas id="fx"','<div id="keepView" aria-hidden="true"><img src="citadel.png" alt="" draggable="false"><img src="wilds.png" alt="" draggable="false"><img src="tavern.png" alt="" draggable="false"><img src="manor.png" alt="" draggable="false"><img src="forge.png" alt="" draggable="false"></div><canvas id="matte" hidden></canvas>'+overlay+'<canvas id="fx"');
make('index',main,src('style.css')+'\n'+read('citadel.css')+'\n'+read('opening.css')+'\n'+read('frontier.css')+'\n'+read('realm.css')+'\n'+read('portraits.css')+'\n'+read('highlands.css')+'\n'+read('wares.css')+'\n'+read('stock-tabs.css')+'\n'+read('career-tree.css'),[three,'const frostArt='+JSON.stringify(urls)+';',extract(src('assets.js')),require('./ruleset.cjs')(src('game.js'),between,patch),common,combat,gfx,src('surface.js'),src('models.js'),read('field-gait.js'),figures,land,read('citadel.js'),read('supplies.js'),read('progress.js'),read('mist.js'),read('chart.js'),read('highlands.js'),read('expedition.js'),read('visitors.js'),read('wares.js'),view,cast,read('skirmish.js'),hud]);
console.log('Built desktop client',fs.readdirSync(dest).length,'local files')
