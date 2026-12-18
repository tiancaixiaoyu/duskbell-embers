// One voice per scene. A scene change fades from the current mix, even on rapid navigation.
const score=(()=>{
 const nodes=new Map();
 let current='',frameId=0,startTime=0;
 const volume=.59;
 function stop(){
   current='';cancelAnimationFrame(frameId);
   for(const n of nodes.values()){n.el.pause();n.el.volume=0}
 }
 function mix(now){
   const ratio=Math.min(1,Math.max(0,(now-startTime)/820));
   for(const [name,n] of nodes){
     const target=name===current?volume:0;
     n.el.volume=Math.sqrt((1-ratio)*n.from*n.from+ratio*target*target);
     if(!target&&ratio===1)n.el.pause()
   }
   if(ratio<1)frameId=requestAnimationFrame(mix)
 }
 function play(name){
   if(!nodes.has(name)){
     const el=new Audio(ART[name]);el.volume=0;el.loop=true;
     nodes.set(name,{el,from:0})
   }
   const target=nodes.get(name).el;
   if(current!==name){
     current=name;startTime=performance.now();
     for(const n of nodes.values())n.from=n.el.volume;
     cancelAnimationFrame(frameId);frameId=requestAnimationFrame(mix)
   }
   if(target.paused)target.play().catch(()=>{})
 }
 return {play,stop}
})();
function audio(){
 if(!g.music||!pressed||splash||document.hidden){score.stop();return}
 score.play(g.trip?.battle?'musicPK':g.trip||g.page===1?'musicMap':'musicMain')
}
