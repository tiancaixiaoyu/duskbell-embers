// Non-scripted encounters use the same articulated heroes, cast positions and skill effects as training.
const skirmish=(()=>{
 const rig=passRigs(battleImages),beasts=new Image();
 beasts.src='bestiary.png';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const forms=[[/猪|獠牙/,0],[/狼|犬|狗|狐/,1],[/熊/,2],[/地精|哥布林|哥布伦|Goblin|Gebulin/,4],[/岩|石|傀儡|元素|巨人|Kuilei/i,5],[/蛇|蟒|虫|蝎|蛭/,9],[/蛛/,8],[/骷|骨|白骨/,10],[/腐|尸|丧|僵/,11],[/蝠|鸟|石像鬼|鹰|翼/,12],[/巫|术士|法师|教徒|学徒|魔导|预言|祭司/,7],[/树|木|藤|花妖/,14],[/兽人|食人|巨魔|野蛮|矮人/,15],[/魔|恶|深渊|魇|邪|地狱/,13],[/骑|守卫|甲|武士|武将|战士|首领|卫兵/,6]];
 const form=m=>/龙|long$/i.test(m.name+' '+m.image)?16:forms.find(([re])=>re.test(m.name+' '+m.image))?.[1]??3;
 const heroType=r=>r.job===4?1:r.job===3||r.skill===2?2:0;
 let group=[],foe=null;
 function prepare(){
   const b=g.trip.battle;
   group=b.rows.map((id,j)=>({id,job:units[id].job,role:heroType(units[id]),action:-90,hit:-90,j}));
   foe={enemy:true,id:enemy().id,form:form(enemy()),action:-90,hit:-90};
   actors=[...group,foe]
 }
 function placed(a){
   const n=group.length,back=n>3&&a.j>=3,index=a.j%3,total=Math.min(3,back?n-3:n);
   const scale=(a.role===0?.84:1.16)*(n>3?(back?.76:.63):1);
   const dx=n===1?535:total===1?436:total===2?528-index*265:615-index*239;
   return {x:dx+(back?114:0),y:n>3?(back?842:645)-index*20:784-index*35,k:scale}
 }
 function spot(j,tip){
   const b=frostStage.boxFor(W,H);
   if(j<0)return [b.x+(foe?.form===16?1028:1160)*b.u,b.y+(foe?.form===16?370:497)*b.u];
   const a=group[j];if(!a)return [W*.3,H*.5];
   if(a.anchor&&!tip)return [b.x+a.anchor[0]*b.u,b.y+a.anchor[1]*b.u];
   const {x,y,k}=placed(a);
   return [b.x+(x+(tip?88:0))*b.u,b.y+(y-k*(a.role===0?260:172))*b.u]
 }
 function shadow(c,x,y,r){
   c.save();c.translate(x,y);c.scale(1,.16);
   const g=c.createRadialGradient(0,0,2,0,0,r);
   g.addColorStop(0,'#080705e8');g.addColorStop(.6,'#07050489');g.addColorStop(1,'#07050400');c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);c.restore()
 }
 function fade(a,t){return a.death?clamp((t-a.death)*2,0,1):0}
 function draw(t){
   ink.clearRect(0,0,W,H);if(!foe||!decodedArt)return;
   const b=frostStage.boxFor(W,H),c=ink,quiet=reduced.matches;
   const strike=t-foe.action,hit=t-foe.hit;
   const push=quiet?0:Math.sin(Math.PI*clamp(strike/.62,0,1))**2;
   const shake=quiet?0:Math.sin(Math.PI*clamp(hit/.32,0,1));
   const hits=group.filter(a=>a.landed&&a.action>t-1.5).map(a=>({t:a.action,role:a.role,hit:.26,damage:1}));
   const atk={role:-1,t:foe.action,damage:foe.landed};
   c.save();c.translate(b.x,b.y);c.scale(b.u,b.u);
   const cx=1195-136*push+38*shake,cy=713+21*push,dead=fade(foe,t);
   shadow(c,cx,cy-6,329);
   c.save();c.globalAlpha=1-dead;
   if(foe.form===16){
     const dragon=rig.pose(t,0,[atk,...hits],quiet)[3];
     rig.draw(c,dragon)
   }else if(beasts.naturalWidth){
     const r=foe.form,size=[424,418,497,453,382,530,514,483,439,402,433,427,484,535,500,514][r];
     const X=[0,314,627,940,1254],Y=[0,311,617,938,1254],u=r%4,v=Math.floor(r/4);
     c.translate(cx,cy);c.rotate(.06*shake-.025*push);
     c.drawImage(beasts,X[u]+1,Y[v]+1,X[u+1]-X[u]-2,Y[v+1]-Y[v]-2,-size/2,-size,size,size)
   }
   if(shake){c.globalCompositeOperation='lighter';halo(foe.form===16?1030:0,foe.form===16?389:-220,200,'255,112,41',shake*.49)}
   c.restore();
   for(const a of group.slice().sort((a,b)=>placed(a).y-placed(b).y)){
     const i=a.j,{x,y,k}=placed(a),loss=fade(a,t);
     const pose=rig.pose(t+i*.13,0,[{...atk,t:atk.t+i*.13},{role:a.role,t:a.action+i*.13}],quiet)[a.role];
     const dx=a.role===0?pose.xy[0]-613:0,dy=a.role===0?pose.xy[1]-846:0;
     a.anchor=[x+dx*k,y+dy*k-k*(a.role===0?260:172)];
     shadow(c,x+dx*k,y+dy*k,170*k);
     c.save();c.globalAlpha=1-loss;c.translate(x+dx*k,y+dy*k);c.scale(k,k);c.translate(-pose.xy[0],-pose.xy[1]);
     rig.draw(c,pose);c.restore()
   }
   c.globalCompositeOperation='lighter';c.fillStyle='#d7deed';
   if(!quiet)for(let i=0;i<86;i++){
     c.globalAlpha=.16+.2*(i%7)/7;
     c.fillRect((1700+Math.cos(i*2.3)*800+t*24)%1700,(i*271+t*(44+i%19))%900,1.6,2.5)
   }
   c.restore()
 }
 return {prepare,spot,draw}
})();
