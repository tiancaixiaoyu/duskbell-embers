// The bell and the distant keep are part of the still illustration.
// Only airborne ash and molten flecks move. All positions use the source art's coordinates.
const quietVesper=matchMedia('(prefers-reduced-motion: reduce)');
function paintVesper(t){
 ink.clearRect(0,0,W,H);
 if(quietVesper.matches)return;
 const scale=Math.max(W/1672,H/941);
 ink.save();
 ink.translate((W-1672*scale)*.65,(H-941*scale)*.32);
 ink.scale(scale,scale);
 ink.globalCompositeOperation='lighter';
 halo(1236,208,87,'255,105,24',.13+.032*Math.sin(3*t)+.014*Math.sin(7.5*t));
 for(let i=1;i<=100;i++){
  const z=(i*.618034)%1, speed=14+z*z*37;
  const x=((i*587.8-t*speed*.7)%1720+1720)%1720-20+Math.sin(i+t*.62)*8;
  const y=(i*345.73+t*speed)%950-4;
  ink.globalAlpha=(.10+.22*z)*(.83+.17*Math.cos(i+t*1.7));
  ink.fillStyle='#d2e4f2';
  ink.beginPath();ink.ellipse(x,y,.42+z*.65,.65+1.6*z*z,.62,0,Math.PI*2);ink.fill()
 }
 for(let i=1;i<=48;i++){
  const chip=i<29;
  const f=(i*.789323+t*(.14+(i*.3471%1)*.16)*(chip?1.7:1))%1;
  const x=chip?1232+Math.cos(i*85)*(6+f*43)-f*15:230+i*271%520-f*180;
  const y=chip?211+f*(89+150*f):948-f*(205+155*Math.sin(i));
  const size=.55+(i*.366%1)**3*1.62;
  ink.globalAlpha=Math.sin(f*Math.PI)*(.68+.28*Math.sin(i+t*9));
  if(size>1.25)halo(x,y,5*size,'245,72,10',.44);
  ink.fillStyle=chip?'#ffb354':'#fe7029';
  ink.fillRect(x,y,size,size*(chip?1+f:1.2))
 }
 ink.restore()
}
function cover(){
 const sigil='<svg class="vesperMark" aria-hidden="true" viewBox="0 0 240 58"><g stroke="currentColor" stroke-width=".85" fill="none"><path d="M8 28h85l13-4 14-13 14 13 13 4h85M48 31h48l11 3 13 11 13-11 11-3h48"/><circle cx="120" cy="28" r="15"/><path d="M99 16l41 24m1-24L99 40" opacity=".56"/></g><path fill="currentColor" d="M120 0l3 25 27 3-27 3-3 27-3-27-27-3 27-3zM78 28l5-3 5 3-5 3zm74 0 5-3 5 3-5 3z"/></svg>';
 return '<div class="titlepage"><div class="startMenu">'+sigil+
 '<img class="vesperWord" src="vesper-title.png" width="2172" height="724" alt="暮钟余烬" draggable="false">'+
 '<div class="vesperLatin" lang="en">Embers of the Vesper Bell</div>'+
 button('<span>'+(g.started?'继续游戏':'开始游戏')+'</span>',start,'start')+
 button(icon('sword')+'寒霜幼龙 · 战斗演练',trial,'duel-link')+
 '<div class="syslinks">'+button('职业图鉴',()=>classBook(),'settingsTitle','id="professions"')+button(icon('gear')+'设置',settings,'settingsTitle')+
 button('退出游戏',()=>castleClient.exit(),'settingsTitle')+'</div></div>'+
 '<div class="legends">'+button('<kbd>F6</kbd>画质',desktop.cycle)+button('<kbd>F11</kbd>全屏',castleClient.fullscreen)+'</div></div>'
}
