const monster=monsters[13],party=[401,402,405].map(k=>units[k]);
let held=true,paused=false,silent=false,settle=0,finishAt=0,finalLoot='',activated=false,lastNow=0,toastUntil=0,hurt=0;
const passed=new Set(),music=new Audio(ART.musicPK),clips={};
music.loop=true;music.volume=.19;
function sound(k,v=.54){
 if(silent||!activated)return;
 let a=clips[k]??=new Audio(ART[k]);a.volume=v;a.currentTime=0;a.play().catch(()=>{})
}
function tune(){
 if(silent||paused||!activated||document.hidden||outcome){music.pause();return}
 if(music.paused)music.play().catch(()=>{})
}
let ac;
function chord(note){
 if(silent||!activated||!window.AudioContext)return;
 ac??=new AudioContext();if(ac.state==='suspended')ac.resume().catch(()=>{});
 const t=ac.currentTime;
 for(let j=0;j<3;j++){
  const o=ac.createOscillator(),m=ac.createGain();
  o.frequency.value=note*[1,1.5,2.008][j];o.type='sine';m.gain.setValueAtTime(.0001,t);m.gain.exponentialRampToValueAtTime(.058/(1+j),t+.054);m.gain.exponentialRampToValueAtTime(.0001,t+1.31);
  o.connect(m);m.connect(ac.destination);o.start(t);o.stop(t+1.34)
 }
}
function tell(text,duration=1.4){
 const el=$('#tips');el.textContent=text;el.classList.add('on');toastUntil=clock+duration
}
function initDuel(){
 document.documentElement.style.setProperty('--loot','url("'+pictures.relics+'")');
 $('#skills').innerHTML=party.map((r,i)=>'<button class="area" id="area'+i+'" tabindex="-1" aria-hidden="true"></button><button id="hero'+i+'" class="move" aria-label="'+r.name+' · '+r.skillname+'"><div class="seal"><div class="face"></div><i class="time"></i><kbd>'+(i+1)+'</kbd></div><span>'+r.skillname+'</span><div class="tip">'+r.name+'　'+(i===2?'治疗':'基础伤害')+' '+r.p1+'<br>冷却 '+r.cd.toFixed(2)+' 秒</div></button>').join('');
 for(let j=0;j<3;j++)for(let id of ['#area','#hero']){
  const b=$(id+j);b.onclick=()=>{const m=$('#hero'+j);m.classList.add('cast');command(j)};b.onpointerleave=()=>$('#hero'+j).classList.remove('cast');
  if(id==='#area'){
   b.onpointerenter=()=>$('#hero'+j).classList.add('aim');
   b.onpointerleave=()=>$('#hero'+j).classList.remove('aim','cast')
  }
 }
 $('#guide').innerHTML=party.map((r,i)=>'<div><kbd>'+(i+1)+'</kbd><b>'+r.name+' · '+r.skillname+'</b><span>'+(i===2?'治疗':'基础伤害')+' '+r.p1+'　'+r.cd.toFixed(2)+' 秒</span></div>').join('')+'<div><kbd>4</kbd><b>椰蓉面包</b><span>恢复 15　2 秒</span></div>';
 $('#auto').onclick=autoPlay;$('#enter').onclick=skip;$('#bread').onclick=()=>command(-1);
 $('#audio').onclick=mute;$('#full').onclick=full;
 $('#menu').onclick=()=>pause(true);$('#resume').onclick=()=>pause(false);
 $('#reset').onclick=()=>reset();$('#again').onclick=()=>reset();
 addEventListener('resize',resizeStage);
 addEventListener('visibilitychange',()=>{if(document.hidden&&!outcome&&!finishAt)pause(true);tune()});
 addEventListener('keydown',e=>{
  if(e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
  const k=e.key.toLowerCase();
  if(k==='m')mute();if(k==='f')full();
  if(k==='escape'){pause(!paused);return}
  if(outcome&&k==='enter'){e.preventDefault();reset();return}
  if(paused||outcome||finishAt)return;
  if(/^([1-4])$/.test(k))command(k==='4'?-1:Number(k)-1);
  if(k==='a')autoPlay();
  if(k===' '){e.preventDefault();skip()}
 });
 reset();requestAnimationFrame(frameDuel)
}
function reset(){
 g=fresh();g.skills[5]=true;g.seen[1070]=true;
 g.team={401:1,402:1,405:1};g.army={...g.team};
 g.trip={ch:1,team:{...g.team},bag:{4:5},loot:{},hp:teamHP(g.team),steps:0,won:0};combat([13]);
 winter.reset();cut=0;cutEnd=0;outcome='';finishAt=0;finalLoot='';settle=0;hurt=0;paused=false;held=true;passed.clear();
 $('#events').textContent='';$('#tips').classList.remove('on');$('#result').hidden=true;$('#veil').hidden=true;$('#hud').inert=false;
 $('#auto').setAttribute('aria-pressed','false');
 document.body.dataset.state='ready';$('#loading').hidden=true;
 lastNow=performance.now();resizeStage();updateHUD();tune()
}
function pause(state){
 if(outcome||finishAt)return;
 paused=state;$('#veil').hidden=!state;$('#hud').inert=state;lastNow=performance.now();tune();
 if(state)$('#resume').focus({preventScroll:true})
}
function mute(){
 silent=!silent;$('#audio').setAttribute('aria-pressed',!silent);if(silent)Object.values(clips).forEach(a=>a.pause());tune()
}
async function full(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{tell('可按 F11 切换全屏')}}
function canInput(){return !paused&&!outcome&&!finishAt&&!!g.trip?.battle&&g.trip.battle.life>0}
function needsTurn(){
 const t=g.trip,b=t?.battle;if(!b||g.auto)return false;
 return b.cool.some((n,i)=>n<=0&&!passed.has(i)&&(i!==2||t.hp<teamHP(t.team)))
}
function skip(){
 if(!canInput())return;
 activated=true;tune();
 if(!held){pause(true);return}
 const b=g.trip.battle;
 b.cool.forEach((n,i)=>{if(!n)passed.add(i)});
 held=false;settle=clock+.04;updateHUD()
}
function autoPlay(){
 if(!canInput())return;
 activated=true;tune();g.auto=!g.auto;passed.clear();held=needsTurn();
 $('#auto').setAttribute('aria-pressed',g.auto);updateHUD()
}
function command(j){
 if(!canInput())return;
 activated=true;tune();
 const t=g.trip,b=t.battle,prior=t.hp,cd=j<0?b.food:b.cool[j];
 if(cd>0){tell((j<0?'面包':party[j].skillname)+'还需 '+cd.toFixed(1)+' 秒');return}
 if(j===-1&&!t.bag[4])return tell('面包已用尽');
 if((j===2||j===-1)&&t.hp>=teamHP(t.team))return tell('远征队生命已满');
 const r=attack(j);
 if(!r)return;
 if(j===-1){fxEvent(3,'进食',0,t.hp-prior);sound('button');report('使用面包　+'+(t.hp-prior))}
 if(!b.life){const end=combatTick(0);resolveDuel(end);return}
 settle=Math.max(settle,clock+.26);held=needsTurn();updateHUD()
}
function report(s){$('#events').textContent=s}
function hitFX(j,harm,heal=0){
 
 const name=j<0?'龙息':party[j].skillname;
 if(j===2)chord(392);else if(j===1)chord(703);
 const amount=heal;
 fxEvent(j,name,harm,heal);
 report((j<0?'寒霜吐息':name)+'　'+(j===2?'+'+amount:harm?'−'+harm:'未命中'));
 if(j>=0)passed.delete(j)
}

function resolveDuel(res){
 if(finishAt)return;
 finishAt=clock+1.33;const victory=res==='won';
 finalLoot=victory?describe(g.trip.loot):'风雪掩埋了远征队。';
 $('#hud').inert=true;held=false;
 document.body.dataset.state='finishing'
}
function settleDuel(){
 outcome=g.trip?'won':'lost';finishAt=0;cut=0;winter.reset();paintStage();tune();
 document.body.dataset.state='done';$('#result').hidden=false;
 $('#result h1').textContent=outcome==='won'?'幼龙已斩':'远征覆灭';
 $('#spoils').textContent=finalLoot;$('#tips').classList.remove('on')
}
function write(e,s){if(e.textContent!==s)e.textContent=s}
function showBossLife(n){
 const life=winter.visibleLife(n,monster.hp),el=$('#vital');
 if(el.dataset.hp==life)return;
 el.dataset.hp=life;el.innerHTML=life+' <small>/ '+monster.hp+'</small>';
 const u='scaleX('+slide(life/monster.hp)+')';
 $('.enemy .health b').style.transform=u;$('.enemy .health i').style.transform=u
}
function updateHUD(){
 if(!g.trip?.battle||finishAt)return;
 const t=g.trip,b=t.battle,max=teamHP(t.team);
 let mode=held?'ready':'fighting';if(document.body.dataset.state!==mode)document.body.dataset.state=mode;
 const hp=(selector,n,l,el)=>{
  if(el.dataset.hp==n)return;
  el.dataset.hp=n;el.innerHTML=n+' <small>/ '+l+'</small>';
  const u='scaleX('+slide(n/l)+')';$(selector+' .health b').style.transform=u;$(selector+' .health i').style.transform=u
 };
 hp('.champ',t.hp,max,$('#life'));showBossLife(b.life);
 const charge=slide(1-b.enemyTime/monster.cd);
 $('.charge i').style.transform='scaleX('+charge+')';
 $('#warning').classList.toggle('on',charge>.69);
 write($('#enter span'),held?'等 待':'暂 停');
 write($('#auto span'),g.auto?'取消自动':'自动战斗');
 write($('#bread b'),'× '+t.bag[4]);write($('#bread small'),b.food>0?b.food.toFixed(1):'');
 $('#bread').classList.toggle('sleep',b.food>0||!t.bag[4]||t.hp===max);
 for(let i=0;i<3;i++){
  let btn=$('#hero'+i),c=b.cool[i],blocked=i===2&&t.hp===max;
  const state=c>0?'cool':blocked?'full':'live';
  if(btn.dataset.mode!==state)btn.dataset.mode=state;
  btn.style.setProperty('--p',Math.round(360*slide(1-c/party[i].cd))+'deg');
  write(btn.querySelector('.time'),c>0?Math.max(.1,c).toFixed(1):'');
  write(btn.querySelector('span'),state==='full'?'治疗 · 已满':party[i].skillname);
  if(c>0)passed.delete(i)
 }
}
function frameDuel(now){
 const dt=Math.max(0,Math.min(.09,(now-lastNow)/1000));lastNow=now;requestAnimationFrame(frameDuel);
 if(document.hidden||paused)return;
 clock+=dt;
 if(finishAt&&clock>=finishAt)settleDuel();
 if(!outcome&&!finishAt){
  const wasRunning=!held;
  if(!held&&clock>=settle){
   const res=combatTick(dt);
   if(res==='won'||res==='lost')resolveDuel(res);
   else{if(res==='hit'||res==='miss')passed.clear();held=needsTurn()}
  }
  if(wasRunning)updateHUD()
 }
 if(toastUntil&&clock>toastUntil){$('#tips').classList.remove('on');toastUntil=0}
 $('#dim').style.opacity=slide((hurt-clock)/.42);
 drawStage()
}
Promise.all(Object.keys(pictures).map(k=>{
 const image=sceneImages[k]=new Image();image.src=pictures[k];return image.decode()
})).then(initDuel).catch(e=>{console.error(e);$('#loading b').textContent='场景未能加载，请重新打开文件'})
