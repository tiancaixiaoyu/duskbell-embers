const {_electron}=require('playwright-core'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const app=await _electron.launch({executablePath:path.resolve('../暮钟余烬客户端/暮钟余烬.exe'),args:['--qa-profile'],timeout:30000});
 try{
  const p=await app.firstWindow(),errors=[];
  p.on('pageerror',e=>{console.log('Error',e.message.slice(0,150));errors.push(e.message)});
  p.on('console',m=>{if(['warning','error'].includes(m.type()))console.log(m.type(),m.text().slice(0,170))});
  await app.evaluate(({BrowserWindow})=>{const win=BrowserWindow.getAllWindows()[0];win.setContentSize(1440,810);win.center();win.showInactive()});
  console.log('loaded',await p.evaluate(()=>[location.origin,innerWidth,innerHeight,localStorage.getItem('showStats')]));
  await p.evaluate(()=>{localStorage.setItem('showStats','1');localStorage.setItem('quality','0')});
  for(const mode of ['gpu','canvas']){
   await p.locator('.duel-link').click();await p.frameLocator('iframe').locator('#hero0').waitFor();
   const f=p.frames().find(f=>f.url().endsWith('training.html'));
   await f.evaluate(()=>Math.random=()=>.1);
   await p.waitForTimeout(900);
   if(mode==='canvas')await f.evaluate(()=>document.querySelector('#sprites').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
   await p.waitForTimeout(900);
   const data=await f.evaluate(async()=>{
    let samples=[],hp=[],prev=0,start=0,index=0;
    const steps=[[280,0],[1370,1],[4030,2]];
    return await new Promise(resolve=>{
     const frame=t=>{
      if(!start){start=prev=t;requestAnimationFrame(frame);return}
      const ms=t-start,delta=t-prev;prev=t;samples.push(delta);
      const status=document.querySelector('#vital').dataset.hp+'/'+document.querySelector('#life').dataset.hp;
      if(status!==hp.at(-1))hp.push(status);
      if(index<steps.length&&ms>=steps[index][0])document.querySelector('#hero'+steps[index++][1]).click();
      if(ms<5380)requestAnimationFrame(frame);
      else resolve([samples,hp,document.querySelector('.metrics').textContent,document.querySelector('#sprites').hidden])
     };
     requestAnimationFrame(frame);
    })
   });
   const [ms,hp,overlay,hidden]=data;ms.sort((a,b)=>a-b);
   const results={mode,frames:ms.length,fps:(ms.length*1000/ms.reduce((x,y)=>x+y,0)).toFixed(1),p50:ms[Math.floor(ms.length/2)].toFixed(2),p95:ms[Math.floor(ms.length*.95)].toFixed(2),long:ms.filter(n=>n>33.5).length,hp,overlay,hidden};
   require('fs').writeFileSync(mode+'.json',JSON.stringify(results,null,2));console.log(results);
   assert.equal(hidden,mode==='canvas');
   await app.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows()[0].webContents.send('view:hotkey','F6'));
   await p.waitForTimeout(200);console.log('quality',await f.evaluate(()=>[localStorage.getItem('quality'),location.origin]));
   await p.evaluate(()=>localStorage.setItem('quality','0'));
   await p.locator('.townBack').click();
  }
  assert.deepEqual(errors,[]);console.log('PASS')
 }finally{await app.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
