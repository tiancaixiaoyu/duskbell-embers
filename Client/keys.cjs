const {_electron}=require('playwright-core'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const app=await _electron.launch({executablePath:path.resolve('../暮钟余烬客户端/暮钟余烬.exe'),args:['--qa-profile'],timeout:30000});
 try{
  const p=await app.firstWindow(),errors=[];
  p.on('pageerror',e=>{console.log('Error',e.message.slice(0,150));errors.push(e.message)});
  await p.evaluate(()=>localStorage.clear());await p.reload();await p.locator('.start').waitFor();
  await app.evaluate(({BrowserWindow})=>{const win=BrowserWindow.getAllWindows()[0];win.setContentSize(1280,720);win.center();win.showInactive();
   global.inputs=[];win.webContents.on('before-input-event',(e,k)=>{if(k.type==='keyDown')global.inputs.push([k.key,e.defaultPrevented])})
  });
  await p.locator('.duel-link').click();await p.frameLocator('iframe').locator('#hero0').waitFor();
  const f=p.frames().find(f=>f.url().endsWith('training.html'));
  await f.evaluate(()=>Math.random=()=>.1);
  const state=()=>f.evaluate(()=>[localStorage.getItem('showStats'),localStorage.getItem('quality'),document.querySelector('.metrics').hidden,document.querySelector('.metrics').textContent]);
  console.log('initial',await state());
  for(const key of ['F3','F6']){
    await p.keyboard.press(key);await p.waitForTimeout(950);console.log('CDP',key,await state())
  }
  for(const key of ['F3','F6']){
   await app.evaluate(({BrowserWindow},k)=>{let wc=BrowserWindow.getAllWindows()[0].webContents;wc.sendInputEvent({type:'keyDown',keyCode:k});wc.sendInputEvent({type:'keyUp',keyCode:k})},key);
   await p.waitForTimeout(1050);console.log('native',key,await state())
  }
  console.log('inputs',await app.evaluate(()=>global.inputs));
  await f.locator('#auto').click();
  for(let i=0;i<150;i++){
   await p.waitForTimeout(185);if(await f.locator('#result').isVisible())break;
   if(parseInt(await f.locator('#life').textContent())<=5)await f.locator('#bread').click();
  }
  console.log('result',await f.locator('h1').textContent());assert.equal(await f.locator('h1').textContent(),'幼龙已斩');
  await f.locator('#again').click();await f.locator('#auto').click();await f.locator('#result').waitFor({timeout:18000});assert.equal(await f.locator('h1').textContent(),'远征覆灭');
  await p.locator('.townBack').click();await p.evaluate(()=>localStorage.clear());
  assert.deepEqual(errors,[]);console.log('PASS')
 }finally{await app.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
