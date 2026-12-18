const desktop=(()=>{
 const sprites=document.getElementById('sprites'),matte=document.getElementById('matte');
 const levels=['均衡','流畅','高画质'];
 let quality=Number(localStorage.getItem('quality'))||0,overlay=localStorage.getItem('showStats')==='1';
 let painter=null,attempted=false,disabled=false,instanced=0,mode='',last=0,start=0,frames=0,slow=0;
 const osd=document.createElement('div'),toast=document.createElement('div');let timer;
 osd.className='metrics';toast.className='poptip';osd.hidden=!overlay;toast.hidden=true;document.body.append(osd,toast);
 function inform(s){clearTimeout(timer);toast.textContent=s;toast.hidden=false;timer=setTimeout(()=>toast.hidden=true,2100)}
 function cycle(){quality=(quality+1)%3;localStorage.setItem('quality',quality);inform('画质　'+levels[quality]);dispatchEvent(new Event('resize'))}
 function key(k){
  if(k==='F3'){overlay=!overlay;localStorage.setItem('showStats',overlay?'1':'0');osd.hidden=!overlay;frames=0;start=0}
  if(k==='F6')cycle()
 }
 function hot(k){
  const view=document.querySelector('.trialPane iframe');
  if(view){view.contentWindow.postMessage({castleKey:k},location.origin);return}
  key(k)
 }
 // Native shortcuts prevent defaultDown. A synthetic key may arrive directly from an embedded view.
 addEventListener('keydown',e=>{if(e.repeat||e.defaultPrevented)return;if(['F3','F6'].includes(e.key)){e.preventDefault();hot(e.key)}});
 if(self===top)window.castleClient.keys(hot);
 else addEventListener('message',e=>{if(e.source===parent&&e.origin===location.origin)key(e.data?.castleKey)});
 addEventListener('storage',e=>{
  if(e.key==='quality'){quality=Number(e.newValue)||0;dispatchEvent(new Event('resize'))}
  if(e.key==='showStats'){overlay=e.newValue==='1';osd.hidden=!overlay}
 });
 function tick(type){
  if(!overlay)return;
  const t=performance.now();
  if(!start||t-last>600||mode!==type){start=t;frames=0;slow=0;last=t;mode=type}
  if(t-last>33.5)slow++;frames++;last=t;
  if(t-start>=650){
   osd.textContent=Math.round(frames*1000/(t-start))+' FPS　'+levels[quality]+'　'+type+(type==='GPU'?' · '+instanced+' 部件 / 1 批':'')+'　>33ms '+slow;
   osd.dataset.backend=type;osd.dataset.count=instanced;frames=0;start=t;slow=0
  }
 }
 function ratio(w,h){return Math.min(devicePixelRatio||1,[1.45,1,2][quality],Math.sqrt([2900000,1480000,5600000][quality]/w/h))}
 function hide(){sprites.hidden=true;if(matte)matte.hidden=true}
 function render(rig,layout,shots,t,heat,shake,box,reduced,title){
  if(!painter&&!attempted&&!disabled){
   attempted=true;
   try{painter=frostBatch(sprites,rig);if(!painter)attempted=false}
   catch(e){console.warn('回退到兼容绘制',e.message);disabled=true}
  }
  if(painter&&!disabled){
   try{
    if(painter(layout,shots,t,heat,shake,box,reduced,title)){sprites.hidden=false;tick('GPU');return true}
   }catch(e){console.warn('切换为兼容绘制',e.message);disabled=true}
  }
  sprites.hidden=true;tick('Canvas');return false
 }
 sprites.addEventListener('webglcontextlost',e=>{e.preventDefault();disabled=true;inform('已启用兼容绘制')});
 sprites.addEventListener('webglcontextrestored',()=>{disabled=false;painter=null;attempted=false});
 return {render,ratio,tick,hide,cycle,matte,stats:n=>instanced=n,level:()=>levels[quality],density:()=>[1536,1024,2048][quality]}
})();
