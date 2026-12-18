const {_electron}=require('playwright-core'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const app=await _electron.launch({executablePath:path.resolve('../暮钟余烬客户端/暮钟余烬.exe'),args:['--qa-profile',...(process.env.SOFT?['--disable-gpu','--disable-webgl']:[])],timeout:22000});
 try{
  const p=await app.firstWindow(),errors=[];
  p.setDefaultTimeout(10000);p.on('pageerror',e=>{console.log('Error',e.message.slice(0,150));errors.push(e.message)});
  p.on('console',m=>{if(['warning','error'].includes(m.type()))console.log(m.type(),m.text().slice(0,170))});
  await app.evaluate(({BrowserWindow})=>{const w=BrowserWindow.getAllWindows()[0];w.setContentSize(1440,810);w.center();w.showInactive()});
  console.log(await app.evaluate(async({app})=>[app.getVersion(),(await app.getGPUInfo('basic')).gpuDevice.map(d=>d.deviceString),app.getGPUFeatureStatus().webgl2]));
  await p.waitForTimeout(1500);
  console.log('home',p.url(),await p.evaluate(()=>document.body.innerText.slice(0,130)));
  const snap=n=>p.screenshot({path:n+'.png'});
  await p.evaluate(()=>{localStorage.setItem('showStats','0');localStorage.setItem('quality','0')});await p.reload();await p.waitForTimeout(920);await snap('menu');
  await p.locator('.duel-link').click();
  const f=p.frameLocator('.trialPane iframe');
  await f.locator('#hero0').waitFor();await p.waitForTimeout(860);await snap('ready');
  const actual=p.frames().find(f=>f.url().endsWith('training.html'));
  console.log('render',await actual.evaluate(()=>{let spr=document.querySelector('#sprites'),gl=spr.getContext('webgl2');return [spr.hidden,spr.width,spr.height,gl?.getParameter(gl.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL),document.hidden]}));
  await actual.evaluate(()=>Math.random=()=>.1);await p.keyboard.press('F3');await p.waitForTimeout(1070);
  console.log('fps',await f.locator('.metrics').textContent());
  await p.keyboard.press('F3');
  await f.locator('#hero0').click();await p.waitForTimeout(316);await snap('strike');await p.waitForTimeout(305);
  await f.locator('#hero1').click();await p.waitForTimeout(372);await snap('archer');await p.waitForTimeout(1880);
  await f.locator('#life[data-hp="9"]').waitFor();console.log('boss',await f.locator('#vital').textContent(),await f.locator('#life').textContent());
  await f.locator('#hero2').click();await p.waitForTimeout(494);await snap('heal');await p.waitForTimeout(240);
  await p.locator('.townBack').click();await p.locator('.start').click();const skip=p.getByText(/跳过序章/);await p.waitForTimeout(430);if(await skip.isVisible())await skip.click();
  if(await p.getByRole('dialog').isVisible()){
   console.log('town dialog',await p.locator('[role=dialog] h2').innerText());
   await p.keyboard.press('Escape');await p.getByRole('dialog').waitFor({state:'hidden'})
  }
  assert.equal((await p.locator('header .place').innerText()).trim(),'暮钟余烬');
  assert.equal((await p.locator('nav [data-tab="0"]').innerText()).trim(),'主城');
  await p.locator('#gold').click();await p.waitForTimeout(640);await snap('town');assert(await p.evaluate(()=>document.getElementById('sprites').hidden&&document.getElementById('matte').hidden),'return to town');
  const stored=await p.evaluate(()=>JSON.parse(castleClient.read()));
  assert(stored.started&&stored.stock[1]>0);
  await p.reload();await p.getByText('继续游戏').waitFor();console.log('save / load',stored.stock[1],'OK');assert.deepEqual(errors,[]);
 }finally{await app.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
