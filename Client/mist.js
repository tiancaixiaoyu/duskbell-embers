// The mist is a continuous, world-anchored layer. Revealed areas survive return trips via zone.seen.
const fieldFog=(()=>{
 const canvas=document.createElement('canvas'),noiseMap=document.createElement('canvas');
 const c=canvas.getContext('2d'),n=noiseMap.getContext('2d');
 const range=11,px=32,extent=range*2*px;
 canvas.width=canvas.height=extent;noiseMap.width=noiseMap.height=512;
 let prepared=false,current,cacheKey;
 function clouds(){
  const octave=document.createElement('canvas'),q=octave.getContext('2d');
  n.fillStyle='#10181f';n.fillRect(0,0,512,512);
  let seed=48171;
  for(const [resolution,alpha] of [[6,.55],[13,.4],[24,.26],[48,.2],[96,.12],[195,.08],[445,.05]]){
   octave.width=octave.height=resolution;
   for(let y=0;y<resolution;y++)for(let x=0;x<resolution;x++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const a=Math.round((seed/4294967296)**2*66);
    q.fillStyle='rgb('+(8+a)+','+(12+a*1.11)+','+(16+a*1.21)+')';q.fillRect(x,y,1,1)
   }
   n.globalAlpha=alpha;n.drawImage(octave,0,0,512,512)
  }
  n.globalAlpha=1;prepared=true
 }
 const stamp=document.createElement('canvas');stamp.width=stamp.height=96;
 const brush=stamp.getContext('2d'),gradient=brush.createRadialGradient(48,48,0,48,48,48);
 for(const [r,a] of [[0,1],[.33,1],[.53,.71],[.72,.28],[.9,.045],[1,0]])gradient.addColorStop(r,'rgba(0,0,0,'+a+')');
 brush.fillStyle=gradient;brush.fillRect(0,0,96,96);
 function update(z,x,y){
  const k=[x,y,count(z.seen)].join('/');
  if(current===z&&k===cacheKey)return;
  if(!prepared)clouds();cacheKey=k;current=z;
  c.save();c.translate((range-x)*px,(range-y)*px);
  c.fillStyle=c.createPattern(noiseMap,'repeat');c.fillRect((x-range)*px,(y-range)*px,extent,extent);
  c.globalCompositeOperation='destination-out';
  for(let b=Math.max(0,y-range);b<=Math.min(z.h-1,y+range);b++)for(let a=Math.max(0,x-range);a<=Math.min(z.w-1,x+range);a++){
    if(!z.seen[b*z.w+a])continue;
    c.drawImage(stamp,a*px-48,b*px-48)
  }
  c.restore()
 }
 function draw(x,y,ax,ay,bx,by){
  ink.save();ink.transform(ax/px,ay/px,bx/px,by/px,x,y);
  ink.drawImage(canvas,-extent/2,-extent/2);ink.restore()
 }
 return {update,draw}
})();
