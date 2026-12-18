const {chromium}=require('playwright-core'),{pathToFileURL}=require('url'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--disable-crash-reporter','--disable-gpu-sandbox']});
 try{
 const p=await b.newPage({viewport:{width:1440,height:824}}),err=[];
 p.on('pageerror',e=>{console.log(e.message);err.push(e.message)});
 await p.addInitScript(()=>{
  Math.random=()=>.1;
  const orig=window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame=fn=>fn.name==='frameDuel'?(window.frame=fn,1):orig(fn);
 });
 await p.goto(pathToFileURL(process.cwd()+'/寒霜幼龙.html').href);
 await p.waitForFunction(()=>!!window.frame,null,{polling:100,timeout:8500});
 const snap=async n=>p.screenshot({path:'pose-'+n+'.png'});
 for(const [n,id] of [[0,-1],[12,0],[18,-1],[22,-1],[23,-1],[25,-1],[29,-1],[47,1],[55,-1],[59,-1],[64,-1],[92,-1],[102,-1],[121,2],[137,-1],[150,-1]]){
  const stats=await p.evaluate(([n,id])=>{
    if(!n){window.tick=0;window.zero=performance.now()+250}
    for(;window.tick<=n;window.tick++){
     if(window.tick===n&&id!==-1)document.querySelector('#hero'+id).click();
     window.frame(window.zero+window.tick*1000/30)
    }
    return [document.querySelector('#vital').dataset.hp,document.querySelector('#life').dataset.hp].join('/')
   },[n,id]);
   await snap(n);console.log(n,stats)
 }
 for(const [width,height] of [[390,844],[2560,1080],[1280,720]]){
  await p.setViewportSize({width,height});await p.evaluate(()=>{window.frame(window.zero+window.tick++*1000/30)});await p.waitForTimeout(120);await p.evaluate(()=>window.frame(window.zero+window.tick++*1000/30));await snap(width)
 }
 assert.deepEqual(err,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
