let decodedArt=false;
Promise.all(['stairs','knightRig','dragonRig','partyRig','relics'].map(k=>battleImages[k].decode()))
 .then(()=>{decodedArt=true}).catch(()=>notice('图集未能读取，请完整解压客户端。'));
function frozenBackdrop(t){
 if(!splash&&!frostLine)return;
 const b=frostStage.boxFor(W,H),base=desktop.matte;
 if(!decodedArt)return;
 base.hidden=false;
 if(!base._painted||base.width!==film.width||base.height!==film.height){
  base.width=film.width;base.height=film.height;
  const bg=base.getContext('2d',{alpha:false});
  bg.scale(base.width/W,base.height/H);bg.imageSmoothingQuality='high';frostStage.backdrop(bg,b);base._painted=true
 }

 const heat=!splash&&!ending&&g.trip?.battle?clamp(1-g.trip.battle.enemyTime/(enemy().cd||2),0,1):0;
 frostStage.prepare(b,t,heat);frostStage.render(ink,splash)
}
