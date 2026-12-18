const {chromium}=require('playwright-core'),{pathToFileURL}=require('url'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--disable-crash-reporter','--disable-gpu-sandbox']});
 try{
 const p=await b.newPage({viewport:{width:1440,height:845}}),err=[];
 p.on('pageerror',e=>{console.log(e.message);err.push(e.message)});
 await p.addInitScript(()=>Math.random=()=>.1);
 await p.goto(pathToFileURL(process.cwd()+'/寒霜幼龙.html').href);
 await p.waitForSelector('#hero0',{timeout:10000});
 await p.waitForTimeout(850);
 const data=await p.evaluate(async ()=>{
  let frames=[],last=0,t0=0,stage=0;
  return new Promise(resolve=>{
   function tick(t){
    if(!last){t0=last=t;requestAnimationFrame(tick);return}
    const dt=t-last;last=t;frames.push([t-t0,dt]);
    for(const [at,id] of [[500,'hero0'],[1510,'hero1'],[4270,'hero2']]){
     if(t-t0-dt<at&&t-t0>=at)document.getElementById(id).click()
    }
    if(t-t0<5750)requestAnimationFrame(tick);else resolve(frames)
   }
   requestAnimationFrame(tick)
  })
 });
 const ms=data.map(f=>f[1]).sort((a,b)=>a-b);
 console.log('1440x845, mean FPS',Math.round(data.length*10000/data.at(-1)[0])/10,'median',ms[Math.floor(ms.length/2)].toFixed(2),'ms, p95',ms[Math.floor(ms.length*.95)].toFixed(2),'ms, >40ms',ms.filter(d=>d>40).length, '/',ms.length);
 assert.deepEqual(err,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
