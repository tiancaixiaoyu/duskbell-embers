// Capture the real offline encounter frame by frame. Requires Edge, playwright-core and ffmpeg.
const {chromium}=require('playwright-core'),{pathToFileURL}=require('url');
const {spawn}=require('node:child_process'),{once}=require('node:events'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--disable-crash-reporter','--disable-gpu-sandbox']});
 const fps=60,count=366;
 try{
  const p=await b.newPage({viewport:{width:1280,height:720}});
  const frames=[],err=[];
  p.on('pageerror',e=>err.push(e.message));
  await p.addInitScript(({fps,count})=>{
   Math.random=()=>.1;
   const original=window.requestAnimationFrame.bind(window);
   window.requestAnimationFrame=fn=>fn.name==='frameDuel'?(window.nextFrame=fn,1):original(fn);
   window.sounds=[];window.cues=[];window.number=0;
   const clips=new Set();
   HTMLMediaElement.prototype.play=function(){
    if(!this.loop||!clips.has(this)){window.sounds.push([window.number/fps,this.src,this.volume]);clips.add(this)}
    return Promise.resolve()
   };
   const offline=new OfflineAudioContext(2,Math.ceil((count/fps)*44100),44100);
   // Keep the three-note spells in the recorded soundtrack.
   window.AudioContext=class { get currentTime(){return window.number/fps} get destination(){return offline.destination}
    createOscillator(){return offline.createOscillator()} createGain(){return offline.createGain()} };
   window.mix=async()=>{
    for(const [time,url,v] of window.sounds){
     const data=await offline.decodeAudioData(await (await fetch(url)).arrayBuffer());
     const sound=offline.createBufferSource(),gain=offline.createGain();
     sound.buffer=data;sound.connect(gain);gain.connect(offline.destination);
     gain.gain.value=v;
     if(data.duration>3){gain.gain.setValueAtTime(v,count/fps-.5);gain.gain.linearRampToValueAtTime(.00001,count/fps)}
     sound.start(time)
    }
    const track=await offline.startRendering(),a=track.getChannelData(0),b=track.getChannelData(1);
    const bytes=new Uint8Array(4*track.length),view=new DataView(bytes.buffer);
    for(let i=0;i<track.length;i++){
     view.setInt16(4*i,32767*Math.max(-1,Math.min(1,a[i])),true);
     view.setInt16(4*i+2,32767*Math.max(-1,Math.min(1,b[i])),true)
    }
    let s='';for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));
    return btoa(s)
   };
   window.step=i=>{
    window.number=i;
    if(!i)window.epoch=performance.now()+200;
    if([30,106,256].includes(i))document.querySelector('#hero'+[30,106,256].indexOf(i)).click();
    window.nextFrame(window.epoch+i*1000/fps);
    return [document.querySelector('#vital').dataset.hp,document.querySelector('#life').dataset.hp].join('/')
   }
  },{fps,count});
  await p.goto(pathToFileURL(process.cwd()+'/寒霜幼龙.html').href);
  await p.waitForFunction(()=>!!window.nextFrame,null,{polling:80});
  const cdp=await p.context().newCDPSession(p);
  let prev='',changes=[];
  for(let i=0;i<count;i++){
   const status=await p.evaluate(i=>window.step(i),i);
   if(status!==prev){console.log(i,status);prev=status;changes.push(status)}
   const {data}=await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:94,optimizeForSpeed:true});
   frames.push(Buffer.from(data,'base64'))
  }
  assert.deepEqual(err,[]);
  assert.deepEqual(changes.slice(0,5),['40/14','38/14','34/14','34/9','34/14']);
  const mix=Buffer.from(await p.evaluate(()=>window.mix()),'base64');
  const encoder=spawn(process.env.FFMPEG_PATH||'ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0','-f','s16le','-ar','44100','-ac','2','-i','pipe:3','-c:v','libx264','-preset','fast','-crf','16','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-movflags','+faststart','斜视战斗-60fps.mp4'],{windowsHide:true,stdio:['pipe','ignore','inherit','pipe']});
  const end=once(encoder,'close');
  encoder.stdio[3].end(mix);
  encoder.stdin.end(Buffer.concat(frames));
  assert.equal((await end)[0],0);console.log('Recorded',frames.length,'frames')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
