// Ability markers share world coordinates with the character rigs. The training view is an isolated offline document.
let ailmentTag=null,stunRemains=0,practice=null,frostLine=null,castMarks=[],castRings=[],castState=null,castRound=-1,artMotions=[];
const ignored=new Set();
function trial(){
 if(practice)return;
 const box=practice=document.createElement('div');box.className='trialPane';
 const pane=document.createElement('iframe');pane.title='寒霜幼龙 · 战斗演练';pane.allowFullscreen=true;
 pane.srcdoc=practicePage.replace(/@@sprite_([a-zA-Z]+)@@/g,(_,k)=>frostArt[k]);
 const back=document.createElement('button');back.textContent='‹  返回城堡';back.className='townBack';
 box.append(pane,back);document.body.append(box);frame.inert=true;pane.focus();
 back.onclick=()=>{box.remove();practice=null;frame.inert=false;$('.duel-link')?.focus()}
}
function portrait(r){
 if(r.skill===2)return 'censer';
 if(r.job===4)return 'bow';
 if(r.job===3||r.job===5)return 'rune';
 return 'sword'
}
function bindMark(id,j){
 const r=units[id],which=portrait(r),tone=battleArts.styles[r.skillname].color;
 return button('<i class="token '+which+'"><i class="stamp"></i><strong></strong><b>'+(j+1)+'</b></i><span>'+r.skillname+'</span>',()=>manual(j),'unitAction','style="--flare:'+tone+'" aria-label="'+r.name+' '+r.skillname+'" title="'+r.name+' · '+r.skillname+'　冷却 '+r.cd.toFixed(2)+' 秒"')
}
function waitingCrew(){
 const t=g.trip,b=t?.battle;
 if(!b||!b.life||g.auto||ending)return false;
 return b.cool.some((c,j)=>c<=0&&!ignored.has(j)&&(units[b.rows[j]].skill!==2||t.hp<teamHP(t.team)))
}
function passMoment(){
 if(!waitingCrew())return;
 g.trip.battle.cool.forEach((c,i)=>{if(!c)ignored.add(i)});syncMarks()
}
const battleImages={};
for(const name in frostArt){const image=battleImages[name]=new Image();image.src=frostArt[name]}
let frostFinish=null;
const frostStage=winterCourt(battleImages,a=>{
 if(a.damage){
  effect(a.role<0?'mhit':'ihit');
  if(frostFinish&&!frostStage.travelling()){frostFinish();frostFinish=null}
  else if(!ending&&g.trip?.battle&&$('.fight'))updateBattle()
 }
 if(a.role>=0&&a.damage){const hp=$('.bars>div:first-child');if(hp){hp.classList.remove('struck');void hp.offsetWidth;hp.classList.add('struck')}}
});
document.documentElement.style.setProperty('--castsheet','url("'+frostArt.relics+'")');
function installMarks(){
 const b=g.trip?.battle;
 if(castState!==b||castRound!==b?.round){ignored.clear();artMotions=[];frostFinish=null;frostStage.reset();stunRemains=0;castState=b;castRound=b?.round}
 castMarks=Array.from(document.querySelectorAll('.unitAction'));
 castRings=castMarks.map(el=>el.querySelector('strong'));
 frostLine=null;
 if(!castMarks.length)return;
 ailmentTag=document.createElement('span');ailmentTag.className='enemyConditions';ailmentTag.hidden=true;$('.crewMarks').append(ailmentTag);
 const w=b.rows.map(id=>units[id].job).map(j=>j===4?1:j===3?2:j===5?3:0);
 if(enemy().id===13&&w.length===3&&[0,1,2].every(i=>w.includes(i)))frostLine=w;
 const layer=$('.crewMarks');layer.classList.toggle('wide',!!frostLine);layer.classList.toggle('six',castMarks.length>3);
 if(frostLine)frostStage.prepare(frostStage.boxFor(W,H),clock3,0);
 if(g.auto)ignored.clear();
 locateCrew()
}
function syncMarks(){
 const t=g.trip,b=t.battle;
 castMarks.forEach((btn,j)=>{
  const r=units[b.rows[j]],n=b.cool[j],wait=n>0,full=r.skill===2&&t.hp>=teamHP(t.team);
  if(wait)ignored.delete(j);
  btn.dataset.ready=wait?'cool':full?'full':'ready';const label=wait?Math.max(.1,n).toFixed(1):full?'满':'';
  if(castRings[j].textContent!==label)castRings[j].textContent=label;
  btn.style.setProperty('--charge',Math.round(360*clamp(1-n/r.cd,0,1))+'deg')
 });
 if(ailmentTag){
  const effects=[];
  if(b.burn>0)effects.push('持续伤害 '+Math.ceil(b.burn)+'秒');
  if(b.weak>0)effects.push('攻击减弱 '+Math.ceil(b.weak)+'秒');
  if(stunRemains>0)effects.push('眩晕 '+stunRemains.toFixed(1)+'秒');
  const text=effects.join('　');if(ailmentTag.textContent!==text)ailmentTag.textContent=text;ailmentTag.hidden=!text
 }
 const advance=$('#advance');
 if(advance){let wait=waitingCrew();advance.disabled=!wait;advance.querySelector('span').textContent=wait?'等待':'蓄力中';
  const hint=$('.crewCue');if(hint)hint.hidden=!wait
 }
}
function castSpot(j,weapon=false){
 if(frostLine){
  if(j<0)return frostStage.socket(3,'hand');
  return weapon?frostStage.socket(frostLine[j],'tip'):frostStage.mark(frostLine[j])
 }
 const actor=j<0?actors.at(-1):actors[j];if(!actor)return [0,0];
 return project(absolute(actor.q,0,actor.body?1.27:weapon?1.42:1.14,actor.body?.52:0))
}
function locateCrew(){
 if(ailmentTag&&!ailmentTag.hidden){
  let [x,y]=castSpot(-1);
  ailmentTag.style.left=clamp(x,W*.21,W*.79)+'px';ailmentTag.style.top=Math.max(H*.23,y-Math.min(H*.179,136))+'px'
 }
 for(let j=0;j<castMarks.length;j++){
  const el=castMarks[j],[x,y]=castSpot(j);
  if(frostLine)el.classList.toggle('swing',frostStage.casting(frostLine[j]));
  el.style.left=clamp(x,22,W-22)+'px';el.style.top=clamp(y,62,H-70)+'px'
 }
}
let courtLayer;
function frozenBackdrop(t){
 if(!frostLine)return;
 const heat=!ending&&g.trip?.battle?clamp(1-g.trip.battle.enemyTime/(enemy().cd||2),0,1):0;
 const b=frostStage.boxFor(W,H);
 frostStage.prepare(b,t,heat);
 if(battleImages.stairs.naturalWidth){
  if(!courtLayer||courtLayer.width!==film.width||courtLayer.height!==film.height){
   courtLayer=document.createElement('canvas');courtLayer.width=film.width;courtLayer.height=film.height;
   const bg=courtLayer.getContext('2d');bg.scale(film.width/W,film.height/H);bg.imageSmoothingQuality='high';frostStage.backdrop(bg,b)
  }
  ink.drawImage(courtLayer,0,0,W,H)
 }
 frostStage.render(ink)
}
function abilityMotion(name,from,to){
 artMotions.push({name,from,to,start:clock3,len:name==='龙息'?1.02:.84})
}
function foodFlare(n){
 if(frostLine){frostStage.add(clock3,3,"进食",0,n);return}
 const [x,y]=castSpot(0);
 abilityMotion('进食',[x,y+H*.14],[x,y]);
 artMotions.at(-1).words='+'+n;artMotions.at(-1).tint='#affeaa'
}
function tickOnTarget(n){
 if(!n||mode!=='battle')return;
 const spot=castSpot(-1);abilityMotion('坏死斩击',[spot[0]-17,spot[1]+31],spot);
 Object.assign(artMotions.at(-1),{words:'−'+n,tint:'#ddff97',len:.62,dot:true})
}
function castFX(j,damage,heal){
 if(mode!=='battle')return;
 const foe=actors.at(-1),actor=j<0?foe:actors[j],goal=j<0?actors[0]:foe;
 if(!actor||!goal)return;
 const skill=j<0?null:units[actor.id],isHeal=skill?.skill===2,melee=actor.job===1||actor.job===2;
 if(damage&&[4,7].includes(skill?.skill))stunRemains+=skill.p2;
 actor.action=clock3;actor.ranged=!melee&&j>=0;
 if(frostLine){
  const role=j<0?-1:frostLine[j];
  frostStage.add(clock3,role,skill?.skillname||'龙息',damage,heal);
  return
 }
 const source=castSpot(j,true),dest=castSpot(j<0||isHeal?0:-1);
 if(!isHeal&&damage)goal.hit=clock3+.25;
 const name=skill?.skillname||(/龙/.test(enemy().name)?'龙息':/巫|灵|魔/.test(enemy().name)?'黑洞':'撕裂之爪');
 abilityMotion(name,source,dest);
 const event=artMotions.at(-1);
 if(!isHeal&&!damage){event.miss=true;event.to=[dest[0]+Math.min(72,W*.04),dest[1]-Math.min(74,H*.094)]}
 event.words=isHeal?'+'+heal:damage?'−'+damage:'未命中';
 event.tint=isHeal?'#ffe4a3':j<0?'#ffb199':'#fff0bb';
 if(heal&&!isHeal){abilityMotion('进食',dest,source);const restore=artMotions.at(-1);restore.words='+'+heal;restore.tint='#b4ffb8'}
}
function drawCasts(t){
 if(mode!=='battle')return;
 locateCrew();artMotions=artMotions.filter(a=>a.start+a.len+.21>t);
 const k=frostLine?frostStage.boxFor(W,H).h:Math.min(W*.76,H)*.81;
 let occupied=0;
 for(let a of artMotions){
  const f=(t-a.start)/a.len;
  if(a.dot){
    ink.save();ink.globalCompositeOperation='lighter';const [x,y]=a.to;
    battleArts.light(ink,x,y,k*.097,'#b0cd63',Math.sin(Math.PI*clamp(f,0,1))*.55);
    battleArts.sparks(ink,x,y,k,'#d4e977',f,21,.41);ink.restore()
  }else if(!a.miss||f<.35)battleArts.play(ink,a.name,a.from,a.to,k,f);
  if(f<.28||!a.words)continue;
  ink.save();ink.globalAlpha=clamp((1.17-f)*2.2,0,1);ink.textAlign='center';
  const x=a.to[0]+k*(.025+occupied*.049),y=a.to[1]-k*(.103+.14*f);
  ink.font='bold '+clamp(k*.043,18,38)+'px Georgia, SimSun';ink.strokeStyle='#221811';ink.lineWidth=4;
  ink.strokeText(a.words,x,y);ink.fillStyle=a.tint;ink.fillText(a.words,x,y);ink.restore();occupied++
 }
}
