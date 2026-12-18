// The keep and every emitter/interaction share the same world-to-screen transform.
// Measurements in the original 1774 x 887 courtyard plate. Never consume game RNG.
const citadel=(()=>{
 const icons='coin ore tree wheat bread chest gear build shop hammer sword land inn castle mill fire'.split(' ');
 const icon=k=>'<i class="relic relic-'+k+'" aria-hidden="true" style="--sx:'+((icons.indexOf(k)%4)*100/3)+'%;--sy:'+(Math.floor(icons.indexOf(k)/4)*100/3)+'%"></i>';
 const halls={home:0,prologue:0,city:1,pub:2,manor:3,forge:4};
 const active=()=>Object.hasOwn(halls,mode);
 const plates=document.querySelectorAll('#keepView img');
 let plate=plates[0],haul=null;
 const quiet=matchMedia('(prefers-reduced-motion:reduce)');
 let pins=[],scaleArt=1,x=0,y=0,panX=0,panY=0,magnification=1,lastW=0,lastH=0,lastMode='';
 let struck=-20,over=false,gain=0,prior=null,completed=null;
 // Foreground silhouettes casting shadows across the rune circles on the floor.
 const ground=new Path2D('M0 0H1774V887H0Z '+
   'M516 606L843 607L840 665L857 675L863 711L837 718L805 728L743 730L747 716L617 716L615 732L530 730L494 721L497 700L520 691Z '+
   'M176 631L409 630L405 668L412 694L411 728L429 744L423 761L375 762L366 727L364 693L343 743L341 757L320 755L318 731L299 709L263 726L266 712L220 715Z '+
   'M420 598L430 598L466 764L460 764Z');
 function layout(){
   const edge=mode==='prologue'?0:clamp(H*.078,46,84);
   plate=plates[halls[mode]];
   for(const p of plates)p.hidden=p!==plate;
   lastW=W;lastH=H;lastMode=mode;
   // For ultra-wide screens the mountains fade out behind the menu.
   const cover=Math.max(Math.min(W/1774,H*1.16/887),(H-2*edge)/887);
   scaleArt=cover*magnification;
   const w=1774*scaleArt,h=887*scaleArt;
   const left=clamp((W-w)*.38,Math.min(W-w,0),Math.max(W-w,0));
   const top=(H-h)*.5;
   x=clamp(left+panX,Math.min(W-w,0),Math.max(W-w,0));
   y=clamp(top+panY,H-edge-h,edge);
   panX=x-left;panY=y-top;
   plate.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+scaleArt+')';
   plate.style.maskImage=w<W?'linear-gradient(to right,transparent,black 8%,black 89%,transparent)':'none';
   for(const [el,px,py] of pins){
     const cx=x+px*scaleArt,cy=y+py*scaleArt;
     const fire=el.classList.contains('ritual');
     el.style.left=cx+'px';el.style.top=cy+'px';
     if(el.classList.contains('supplySpot')){
       const w=426*scaleArt,h=264*scaleArt;
       const limit=W-(document.querySelector('.side')?.offsetWidth||256)-W*.025;
       const ax=magnification===1?Math.min(cx,limit-w*.5-6):cx;
       const ay=Math.min(cy,H-edge-h*.5-12);
       el.style.left=ax+'px';el.style.top=ay+'px';
       el.style.width=w+'px';el.style.height=h+'px';
       continue
     }
     if(fire){
       el.style.width=302*scaleArt+'px';el.style.height=198*scaleArt+'px';
       continue
     }

   }
 }
 function reset(){panX=panY=0;magnification=1;layout()}
 function position(){return [panX,panY]}
 function move(d,e){panX=d.start[0]+e.clientX-d.x;panY=d.start[1]+e.clientY-d.y;layout()}
 function wheel(e){
   const old=magnification;
   magnification=clamp(old*Math.exp(-e.deltaY*.0013),1,1.85);
   const ratio=magnification/old-1;
   panX+=ratio*(.38*1774*scaleArt-(e.clientX-x));
   panY+=ratio*(.5*887*scaleArt-(e.clientY-y));
   layout()
 }
 function mount(changed){
   if(changed){prior=null;completed=null;struck=-20;haul=null}
   const area=document.getElementById('anchors');
   over=false;pins=[];
   if(!area)return;
   if(['pub','manor','forge'].includes(mode)){layout();return}
   if(mode==='city'){
     area.innerHTML=pilePin();
     if(area.firstElementChild)pins=[[area.firstElementChild,710,630]];
     layout();return
   }
   const keys=Object.keys(g.built).filter(id=>g.built[id]);
   const newId=prior&&keys.find(id=>!prior.has(id));
   prior=new Set(keys);
   if(newId&&buildings[newId]){
     const b=buildings[newId];completed={title:b.name+' 建成',time:clock3}
   }
   const fire=button('<span>炼金阵</span>',()=>document.getElementById('gold')?.click(),'ritual','aria-label="炼金阵"');
   area.innerHTML=fire;
   const altar=area.firstElementChild;
   altar.onpointerenter=()=>{over=true};altar.onpointerleave=()=>{over=false};
   pins=[[altar,682,623]];
   layout()
 }
 function showHaul(itemsTaken){
   haul={start:clock3,lines:ids(itemsTaken).map(id=>items[id].name+' +'+itemsTaken[id])}
 }
 function drawHaul(c,t){
   if(!haul)return;
   const age=t-haul.start;
   if(age>2){haul=null;return}
   const el=document.querySelector('.supplySpot');if(!el)return;
   const cx=parseFloat(el.style.left),cy=parseFloat(el.style.top);
   const size=clamp(23*scaleArt,16,29);
   const top=cy-el.offsetHeight*.5-size*2-(quiet.matches?0:age*23);
   c.save();
   c.font='bold '+size+'px SimSun';c.textAlign='center';c.lineWidth=4;
   c.shadowColor='#160a03';c.shadowBlur=6;c.strokeStyle='#160c06';c.fillStyle='#ffe5a9';
   c.globalAlpha=Math.min(1,(2-age)*2);
   for(let j=0;j<haul.lines.length;j++){
     const v=top-(haul.lines.length-1-j)*size*1.23;
     c.strokeText(haul.lines[j],cx,v);c.fillText(haul.lines[j],cx,v)
   }
   if(!quiet.matches&&age<.85){
     c.globalCompositeOperation='lighter';c.globalAlpha=(1-age/.85)*.95;
     for(let j=0;j<22;j++){
       const u=cx+sin(j*25)*(25+age*96)*scaleArt,v=cy-(64+age*(155+98*sin(j*1.8))-age*age*90)*scaleArt;
       c.fillRect(u,v,2,2+sin(j))
     }
   }
   c.restore()
 }
 function ignite(){struck=clock3;gain=value(3,1)}
 // A separate seed keeps the weather independent of loot rolls.
 let seedFx=749;
 const dice=()=>((seedFx=Math.imul(seedFx,1664525)+1013904223>>>0)/4294967296);
 const snow=Array.from({length:187},()=>[dice(),dice(),.24+dice()*.86,TAU*dice()]);
 const embers=Array.from({length:98},()=>[dice(),dice(),dice(),dice()*TAU]);
 const lamps=[[156,455,24],[269,491,12],[514,360,9],[633,351,8],[654,342,6],[924,496,9],[1027,495,14],[940,490,6],[300,71,10],[513,688,6],[770,699,6],[845,690,7]];
 function flame(px,py,r,t,boost){
   const a=.8+.095*sin(11*t)+.07*cos(23*t)+.045*sin(t*32);
   halo(px,py,r*3.15,'255,105,27',(.3+boost*.25)*a);
   for(let j=0;j<5;j++){
     const p=t*3.9+j*1.42,ax=px+r*(.43*sin(j*1.9)+.15*cos(p)),u=py+.24*r;
     const v=r*(.82+.24*cos(p)+.36*sin(p*1.7)+boost*.87),dx=r*(.17+.32*sin(p*1.31));
     ink.fillStyle='rgba(255,158,39,'+(a*.24)+')';
     ink.beginPath();ink.moveTo(ax-.24*r,u);
     ink.bezierCurveTo(ax-.38*r,u-v*.38,ax+dx,u-v*.6,ax+dx*.56,u-v);
     ink.bezierCurveTo(ax+.11*r,u-v*.45,ax+.38*r,u-v*.33,ax+.24*r,u);
     ink.fill()
   }
 }
 function sigil(t,dt){
   const v=Math.min(dt/1.06,1),a=Math.sin(v*PI)**.74;
   ink.save();ink.clip(ground,"evenodd");ink.translate(678,743);ink.scale(1,.158);
   ink.rotate(t*.04);ink.globalAlpha=(over?.24:0)+a*.8;
   ink.strokeStyle='#e29549';ink.shadowColor='#ff6922';ink.shadowBlur=7;ink.lineWidth=2.8;
   for(let radius of [312,346,415]){
     ink.beginPath();ink.arc(0,0,radius,0,TAU);ink.stroke()
   }
   ink.lineWidth=1.7;ink.beginPath();
   for(let i=0;i<72;i++){
     const r=i%6===0?384:338;
     ink.moveTo(317,0);ink.lineTo(r,0);ink.rotate(TAU/72)
   }
   ink.stroke();ink.restore()
 }
 function draw(t){
   if(lastW!==W||lastH!==H||lastMode!==mode)layout();
   const dt=t-struck,pulse=Math.max(0,1-dt/.92)**2;
   if(quiet.matches)t=0;
   const c=ink;
   c.clearRect(0,0,W,H);c.save();c.translate(x,y);c.scale(scaleArt,scaleArt);
   c.globalCompositeOperation='lighter';
   if(mode==='pub'||mode==='forge'){
     const inn=mode==='pub';
     const sources=inn?[[145,327,76],[1093,658,10],[1164,655,10],[742,383,7],[520,303,8],[904,130,6],[1086,132,6]]:[[62,335,28],[165,387,16],[1128,420,12],[708,349,51]];
     for(const [a,b,r] of sources)flame(a,b,r,t+a,0);
     if(!inn){
       halo(802,540,158,'255,97,12',.32+.07*sin(t*7));
       halo(804,439,79,'255,105,12',.21+.03*cos(t*10))
     }else{
       halo(1157,634,130,'255,165,65',.13+.035*cos(t*5.3));
       halo(907,628,250,'255,179,72',.052+.009*sin(t*3))
     }
     for(let j=0;j<(desktop.level()==='流畅'?40:105);j++){
       const [a,b,z,k]=snow[j],ash=j%3===0;
       const u=(a+t*(.055+z*(ash?.36:.042)))%1;
       const px=ash?(inn?145:801)+(b-.5)*(inn?145:186)+23*sin(k+3*u):1774*b+17*sin(t*.43+k);
       const py=ash?(inn?325:546)-u*(135+z*192):915-u*930;
       c.globalAlpha=sin(PI*u)*(ash?.8:.22)*(.72+.28*sin(t*2+k));
       c.fillStyle=ash?'#ff9d36':'#ffdb9e';c.fillRect(px,py,.8+z*1.65,1.1+z*(ash?3:1))
     }
     c.restore();return
   }
   // Distant drift and angled flakes of different depths.
   const low=desktop.level()==='流畅';
   for(let i=0;i<(low?3:7);i++){
     const u=(mode==='city'?430+i*97:1120+i*74)+76*sin(t*.13+i),v=(mode==='city'?347:482)+59*sin(i*1.76+t*.08);
     c.save();c.translate(u,v);c.scale(1,.34);halo(0,0,174,'172,186,198',.085+.018*sin(i+t*.34));c.restore()
   }
   c.fillStyle='#d4dfea';
   for(let j=0;j<(low?92:snow.length);j++){
     const [a,b,z,phase]=snow[j],u=(a*1850+t*z*29)%1850+16*sin(t*.94+phase)-35,v=(b*960+t*z*56)%960-31;
     c.globalAlpha=(.12+z*.39)*(.69+.31*sin(t*.91+phase));c.fillRect(u,v,z*1.68,z*1.96)
   }
   c.globalAlpha=1;
   if(mode==='manor'){
     flame(881,580,55,t,0);halo(700,655,118,'255,151,42',.09+.033*sin(t*6.7));
     for(const u of [578,645,902,1281,1310])halo(u,u===578?450:442,18,'255,163,45',.22+.07*cos(t*4+u));
     c.restore();return
   }
   if(mode==='city'){
     flame(1057,412,18,t,0);halo(858,610,62,'255,153,48',.18+.035*sin(t*7));
     halo(1201,393,37,'255,146,46',.15+.035*sin(t*4));
     if(!quiet.matches){
       for(let i=0;i<8;i++){
         const h=(i*.125+t*.145)%1;
         c.globalAlpha=.24*sin(h*PI);
         halo(1058+25*h*sin(h*4+t*.4),405-h*115,12+h*42,'178,169,158',.49)
       }
     }
     c.restore();drawHaul(c,clock3);return
   }
   for(const [u,v,r] of lamps)flame(u,v,r,t+u,0);
   flame(681,595,67,t,pulse+(over?.25:0));
   c.save();c.translate(683,765);c.scale(1,.25);halo(0,0,237,'248,110,19',.11+pulse*.32+sin(t*11)*.02);c.restore();
   if((dt<1.06||over)&&mode==='home')sigil(t,dt);
   if(!quiet.matches){
     for(let i=0;i<(low?44:embers.length);i++){
       const [a,b,z,phase]=embers[i],h=(a+t*(.45+.36*z))%1;
       const u=677+116*(b-.5)+h*(34+32*sin(phase+h*3.4))+pulse*128*(b-.5);
       const v=615-h*(67+147*z+pulse*104);
       c.globalAlpha=Math.sin(h*PI)*(.55+.41*cos(phase+t*17));
       c.fillStyle=z>.6?'#ffcf81':'#ff731e';c.fillRect(u,v,z+1,2+z*2+pulse*5)
     }
   }
   c.restore();
   if(completed&&clock3-completed.time>1.6)completed=null;
   if(completed&&mode==='home'){
     const px=x+570*scaleArt,py=y+298*scaleArt;
     const age=clock3-completed.time;
     if(age<1.6){
       c.save();c.globalAlpha=Math.min(1,(1.6-age)*2);
       c.font='bold '+clamp(23*scaleArt,17,28)+'px SimSun';c.textAlign='center';c.lineWidth=4;
       c.shadowColor='#190904';c.shadowBlur=7;c.strokeStyle='#1a0e06';c.fillStyle='#ffdf9e';
       const yy=py-28-(quiet.matches?0:age*19);
       c.strokeText(completed.title,px,yy);c.fillText(completed.title,px,yy);
       c.globalCompositeOperation='lighter';halo(px,py,75,'255,171,55',.26*Math.max(0,1-age));c.restore()
     }
   }
   if(dt<1.1&&mode==='home'){
     const cx=x+682*scaleArt,cy=y+490*scaleArt-(quiet.matches?0:44*dt);
     c.save();c.globalAlpha=Math.min(1,(1.1-dt)*3.3);
     c.font='bold '+clamp(scaleArt*29,19,38)+'px Georgia,SimSun';c.textAlign='center';
     c.lineWidth=4;c.shadowColor='#120804';c.shadowBlur=6;c.strokeStyle='#1a0d05';c.fillStyle='#ffdf9a';
     const text='金币  +'+gain;c.strokeText(text,cx,cy);c.fillText(text,cx,cy);c.restore()
   }
 }
 return {active,icons,icon,draw,reset,position,move,wheel,mount,ignite,showHaul}
})();
