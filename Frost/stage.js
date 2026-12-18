const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const view=$('#back'),air=$('#air'),paper=view.getContext('2d'),brush=air.getContext('2d');
let W,H,sceneBox,clock=0,busy=0,outcome='',cut=0,cutEnd=0,sceneImages={},snowflakes=[],small=false;
const winter=winterCourt(sceneImages,a=>{
 if(a.role<0&&a.damage){hurt=clock+.42;sound('mhit',.32);
  if(finishAt&&!g.trip){$('#life').dataset.hp=0;$('#life').innerHTML='0 <small>/ 14</small>';$('.champ .health b').style.transform='scaleX(0)';$('.champ .health i').style.transform='scaleX(0)';sound('idead')}}
 else if(a.role>=0&&a.damage){sound('ihit',a.role===0?.62:.37);showBossLife(g.trip?.battle?.life??0);
  if(finishAt&&g.trip&&$('#vital').dataset.hp==='0')sound('mdead');const hp=$('.enemy');hp.classList.remove('wounded');void hp.offsetWidth;hp.classList.add('wounded')}
 else if(a.role===2)chord(523);
 else if(!a.heal)sound('button',.22)
});
const {sin,cos,PI}=Math,rad=PI*2;
const slide=t=>Math.max(0,Math.min(1,t));

let vr=133;function drand(){vr=(1664525*vr+1013904223)>>>0;return vr/4294967296}
for(let i=0;i<165;i++)snowflakes.push([drand(),drand(),drand()**2+.2,drand()*8]);

function resizeStage(){
 W=innerWidth;H=innerHeight;small=W/H<1.12;
 const d=Math.min(devicePixelRatio||1,1.6,Math.sqrt(2650000/W/H));
 for(const [canvas,c] of [[air,brush],[view,paper]]){
  canvas.width=Math.round(W*d);canvas.height=Math.round(H*d);c.setTransform(d,0,0,d,0,0)
 }
 sceneBox=winter.boxFor(W,H);
 document.body.classList.toggle('narrow',small);
 const r=Math.min(61,Math.max(33,Math.min(W*.062,H*.069)));
 document.documentElement.style.setProperty('--size',r+'px');
 winter.prepare(sceneBox,clock,0);moveButtons();
 paintStage()
}
function moveButtons(){
 for(let i=0;i<3;i++){
  const b=$('#hero'+i);if(!b)continue;
  let [x,y]=winter.mark(i);
  b.classList.toggle('swing',winter.casting(i));
  if(b.style.left===x+'px'&&b.style.top===y+'px'&&b._box===sceneBox)continue;
  b._box=sceneBox;b.style.left=x+'px';b.style.top=y+'px';
  const area=$('#area'+i);area.style.left=x+'px';area.style.top=y+'px';
  area.style.width=Math.max(39,sceneBox.h*(i===0?.219:.162))+'px';
  area.style.height=Math.max(60,sceneBox.h*(i===0?.379:.32))+'px'
 }
 const [a,b]=winter.socket(3,'hand');
 const el=$('#warning');if(el.classList.contains('on')){el.style.left=Math.round(a)+'px';el.style.top=Math.round(Math.max(H*.223,b-sceneBox.h*.117))+'px'}
}
function paintStage(){
 if(!sceneImages.stairs?.naturalWidth)return;
 document.body.classList.toggle('closeup',!!cut);
 const c=paper,{x,y,w,h}=sceneBox;
 c.fillStyle='#090b0c';c.fillRect(0,0,W,H);
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 if(outcome){
  const image=sceneImages.fates,r=image.width/(image.height/2);
  let dw=small?W*1.075:Math.max(W,H*r),dh=dw/r;
  c.drawImage(image,1,outcome==='won'?2:817,963,808,(W-dw)/2,(H-dh)*(outcome==='won'?.43:.28),dw,dh);
 }else if(cut){
  const j=cut-1;
  c.drawImage(sceneImages.actions,3+j%2*836,4+Math.floor(j/2)*470,829,462,x,y,w,h)
 }else winter.backdrop(c,sceneBox)
}
function fxEvent(which,skill,harm,heal=0){
 winter.add(clock,which,skill,harm,heal);
 if($('#shots').checked&&!small&&which!==3&&clock>cutEnd+.31&&!cut){
  cut=which<0?2:[1,3,4][which];cutEnd=clock+.32;paintStage()
 }
}
function drawStage(){
 const c=brush,t=clock,{w,h}=sceneBox,light=battleArts.light;
 c.clearRect(0,0,W,H);
 if(cut&&t>=cutEnd){cut=0;paintStage()}
 if(!outcome){
  const heat=g.trip?.battle?slide(1-g.trip.battle.enemyTime/monster.cd):0;
  winter.prepare(sceneBox,t,heat);moveButtons();
  if(!cut)winter.render(c)
 }
 c.save();c.globalCompositeOperation='lighter';
 for(const [a,b,s,ph] of snowflakes){
  const amber=outcome==='won'||ph<1.42&&outcome!=='lost';
  let z=(.32+s)*Math.min(h,940),x=((a*W-t*z*(outcome==='lost'?.16:.036)+sin(ph+t*.54)*21)%(W+48)+W+48)%(W+48)-24,
     y=amber?H-((b*H+t*z*.061)%(H*.54)):((b*H+t*z*.055)%(H+30))-16;
  c.globalAlpha=.24+.17*sin(t*1.3+ph);const sz=(.34+s)*Math.min(1.45,h/650);
  if(amber)light(c,x,y,sz*3.5,'#ffa047',.84);
  c.fillStyle=amber?'#ffbf65':'#dae8ee';
  c.beginPath();c.ellipse(x,y,sz*.65,sz*(amber?1.66:1.18),amber?-.39:.56,0,rad);c.fill()
 }
 c.restore();
}
