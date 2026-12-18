// World-space stride. Each boot moves backwards at the ground speed during support.
// Map rigs have three individual rigid pieces per leg. Battle and town rigs stay intact.
const fieldGait=(()=>{
 const thigh=.472,calf=.455,ankle=.103,cycle=3.56;
 const blend=(a,b,t)=>a+(b-a)*t;
 const ease=x=>x*x*(3-2*x);
 function leg(hip,side,knight,cloth,plate,leather){
  const shell=knight?plate:leather,k=knight?4:2;
  hip.position.x=side*.115;
  shaft(hip,cloth,[0,0,0],[0,-thigh,0],.131,.088,5);bake(hip);
  const shin=grp(hip,0,-thigh,0);
  shaft(shin,shell,[0,0,0],[0,-calf,0],.098,.062,k);
  oval(shin,shell,0,-.003,.032,.096,.103,.083,k);
  for(const y of [-.076,-.26,-.36])cyl(shin,leather,0,y,0,.108+y*.083,.029);
  bake(shin);
  const boot=grp(shin,0,-calf,0);
  oval(boot,leather,0,.012,.018,.093,.092,.128,2);
  oval(boot,0x201c19,0,-.04,.068,.098,.067,.184,2);
  if(knight)oval(boot,plate,0,-.02,.157,.095,.06,.106,4);
  bake(boot);
  hip.userData.joints={shin,boot}
 }
 function bend(hip,height,z,lift,pitch){
  const {shin,boot}=hip.userData.joints;
  const down=height-ankle-lift,d=Math.hypot(down,z);
  const knee=Math.acos(clamp((d*d-thigh*thigh-calf*calf)/(2*thigh*calf),-1,1));
  const upper=-Math.atan2(z,down)-Math.atan2(calf*sin(knee),thigh+calf*cos(knee));
  hip.position.y=height;
  hip.rotation.x=upper;shin.rotation.x=knee;boot.rotation.x=pitch-upper-knee
 }
 function move(a,loc,t,dt,small){
  const m=a.travel??={blend:0,turn:0};
  const diff=loc.heading-a.q.rotation.y;
  const turn=Math.atan2(sin(diff),cos(diff));
  const rate=small?1:1-Math.exp(-dt*21);
  a.q.rotation.y+=rate*turn;
  m.turn=blend(m.turn,clamp(turn,-.68,.68),1-Math.exp(-dt*14));
  m.blend=clamp(m.blend+(loc.moving?dt*10:-dt*6.6),0,1);
  const w=ease(m.blend),scale=a.q.scale.x,cycleLength=cycle/scale;
  const plant=.93/cycleLength;
  const p=(loc.phase+a.trailOffset)%1,u=p*TAU;
  const swing=cos(u+.34),bounce=cos(2*(u-plant*PI));
  const hips=blend(.994,.887-.052*bounce,w);
  const roll=small?0:w*.024*sin(u);
  a.spine.position.set(roll,hips+.009*(1-w)*sin(2.2*t+a.phase),0);
  a.spine.rotation.set(.033+.145*w,-.125*w*swing,-roll-.105*m.turn*w);
  a.cape.rotation.set(.075+.32*w+(small?0:.035*sin(t*2.8+a.phase)+w*.054*sin(2*u-.8)),.13*m.turn,.055*w*sin(u-.8));
  for(let j=0;j<2;j++){
   const f=(p+.5*j)%1,side=j?1:-1;
   let z,lift=0,pitch=0;
   if(f<plant){
    z=.423-f*cycleLength
   }else{
    const s=(f-plant)/(1-plant);
    // Heel recovery, knee drive, then reach forward and lower the sole.
    if(s<.22)z=-.507-.184*sin(s/.22*PI*.5);
    else if(s<.86)z=blend(-.691,.535,ease((s-.22)/.64));
    else z=blend(.535,.423,ease((s-.86)/.14));
    lift=.407*sin(PI*Math.pow(s,.72))**2+.185*sin(PI*s);
    pitch=.83*sin(PI*s)*sin(PI*(s+.22))-.12*sin(PI*s)
   }
   bend(a.legs[j],hips,blend(side*.064,z,w),lift*w,pitch*w);
   const heavy=j===1||a.job===2;
   a.arms[j].rotation.x=(j===1?(a.job===3?.015:-.058):-.21)-side*swing*w*(heavy?.182:.44);
   a.arms[j].rotation.z=side*(.082+.052*w);
   a.arms[j].rotation.y=side*(.05+.04*w)
  }
 }
 return {leg,move,cycle}
})();
