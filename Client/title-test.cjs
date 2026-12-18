const {_electron}=require('playwright-core'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const app=await _electron.launch({executablePath:path.resolve('../暮钟余烬客户端/暮钟余烬.exe'),args:['--qa-profile'],timeout:22000});
 try{
  const p=await app.firstWindow(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
  p.setDefaultTimeout(5500);
  await p.locator('.start').waitFor();
  assert.equal(await p.title(),'暮钟余烬');
  assert.equal(await app.evaluate(({app})=>app.getName()),'暮钟余烬');
  for(const [a,b,out] of [[1534,880,'暮钟余烬-封面'],[900,505,'small-menu'],[1290,560,'wide-menu'],[960,800,'square-menu']]){
   await app.evaluate(({BrowserWindow},[x,y])=>{const w=BrowserWindow.getAllWindows()[0];w.setContentSize(x,y);w.center();w.showInactive()},[a,b]);
   await p.waitForTimeout(1100);
   const m=await p.evaluate(async()=>{
    const el=document.querySelector('.vesperWord');
    await el.decode();
    const bg=getComputedStyle(document.querySelector('#sky')).backgroundImage;
    return {title:el.alt,source:el.naturalWidth,background:bg,ok:[...document.querySelectorAll('.startMenu>*,.titlepage button')].every(e=>{let r=e.getBoundingClientRect();return r.top>=0&&r.left>=0&&r.bottom<=innerHeight&&r.right<=innerWidth&&r.height>0})}
   });
   assert.equal(m.title,'暮钟余烬');assert(m.source>0);assert(m.background.includes('vesper.png'));assert(m.ok);
   await p.screenshot({path:out+'.png'});console.log(a,b,'layout OK');
  }
  const entry=p.locator('#professions');
  assert.equal(await entry.innerText(),'职业图鉴');
  await entry.click();
  assert.equal(await p.locator('.careerNode[data-class="400"]').count(),1);
  assert.equal(await p.locator('.careerNode[data-rank="6"]').count(),11);
  await p.keyboard.press('Escape');
  await p.locator('.settingsTitle').filter({hasText:'设置'}).click();
  await p.getByRole('dialog').waitFor();
  assert((await p.getByRole('dialog').innerText()).includes('暮钟余烬'));
  await p.keyboard.press('Escape');await p.getByRole('dialog').waitFor({state:'hidden'});
  assert.deepEqual(errors,[]);console.log('Game title and settings OK');
 }finally{await app.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
