const {_electron}=require('playwright-core'),path=require('node:path'),assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os');
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'vesper-start-'));
 const app=await _electron.launch({executablePath:path.resolve('../暮钟余烬客户端/暮钟余烬.exe'),args:['--qa-profile'],env:{...process.env,LOCALAPPDATA:dir},timeout:22000});
 try{
  const p=await app.firstWindow(),errors=[];
  p.setDefaultTimeout(4400);
  p.on('pageerror',e=>{console.log('error',e.message.slice(0,190));errors.push(e.message)});
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
  const size=async (x,y)=>{await app.evaluate(({BrowserWindow},[a,b])=>{const w=BrowserWindow.getAllWindows()[0];w.setContentSize(a,b);w.center();w.showInactive()},[x,y]);await p.waitForTimeout(340)};
  const click=s=>p.locator(s).first().click(),tab=n=>click('[data-tab="'+n+'"]'),read=()=>p.evaluate(()=>JSON.parse(castleClient.read()));
  const snap=async n=>{await p.waitForTimeout(225);await p.screenshot({path:'first-'+n+'.png'})};
  const openBuild=()=>click('.menu button:first-child');
  const close=()=>p.keyboard.press('Escape');
  await size(1534,880);
  await p.addInitScript(()=>{window.offset=0;const real=Date.now;Date.now=()=>real()+window.offset});
  await p.reload();await click('.start');await click('.skip');
  await tab(-1);assert.match(await p.locator('.pathNow').innerText(),/第一枚金币/);await click('.pathGo');assert.equal((await read()).stock[1],1);
  await click('.nextAction');await click('.foot .btn:last-child');
  await p.evaluate(()=>{for(let i=0;i<22;i++){window.offset+=610;document.querySelector('#gold').click()}});
  await p.waitForTimeout(1220);
  const g=await read();assert.equal(g.stock[1],22);assert.deepEqual(g.built,{1:1});
  assert.equal(await p.locator('.supplySpot,#wood,.portal').count(),0);
  assert.equal((await p.locator('[data-tab="1"]').innerText()).trim(),'采集');
  await click('.storeButton');assert.equal(await p.locator('.box .option').count(),0);await close();
  await snap('home');await tab(-1);await snap('tavern');assert.match(await p.locator('.buildPath').innerText(),/建成磨坊/);
  assert.match(await p.locator('.pathNow').innerText(),/采集/);await close();
  await openBuild();await snap('build');
  assert.equal(await p.locator('.option').count(),0);assert.match(await p.locator('[data-preview="36"]').innerText(),/建成磨坊/);
  await click('[data-preview="36"]');assert.match(await p.locator('.pathGo').innerText(),/采集/);await click('.pathGo');assert.equal((await read()).page,1);assert.equal((await read()).stock[8],undefined);
  for(const [w,h] of [[900,505],[960,800],[1534,880]]){
    await size(w,h);
    const accessible=await p.locator('.supplySpot').evaluate(b=>{
     const r=b.getBoundingClientRect(),p=document.querySelector('.side').getBoundingClientRect();
     return r.right<=p.x&&r.left>0&&document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')===b
    });assert(accessible,w+' visible cache');
    const prop=await p.locator('.supplySpot').boundingBox(),label=await p.locator('.supplySpot span').boundingBox();
    assert(Math.abs(prop.x+prop.width/2-label.x-label.width/2)<2,w+' label centred');
    assert(label.y+label.height<=(await p.locator('nav').boundingBox()).y);if(w===900)await snap('small')
  }
  await click('.supplySpot span');await snap('collect');
  const s=(await read()).stock;
  for(const k of [8,9])assert(s[k]>=6&&s[k]<=12);
  await click('#wood');assert.deepEqual((await read()).stock,s);
  await tab(0);await openBuild();assert(!/民宅/.test(await p.locator('.body').innerText()));
  assert.equal(await p.locator('.option').count(),2);
  await close();await tab(1);await snap('wilds');
  assert.equal(await p.locator('#keepView img:visible').getAttribute('src'),'wilds.png');
  const origin=await p.locator('.supplySpot').boundingBox();await p.mouse.move(550,310);await p.mouse.wheel(0,-215);await p.waitForTimeout(185);
  const zoomed=await p.locator('.supplySpot').boundingBox();assert(zoomed.width>origin.width);
  await p.mouse.dblclick(340,315);await p.waitForTimeout(150);assert(Math.abs((await p.locator('.supplySpot').boundingBox()).width-origin.width)<1);
  await click('.supplySpot');await click('#wood');assert.deepEqual((await read()).stock,s);
  await p.reload();await click('.start');await click('#wood');assert.deepEqual((await read()).stock,s);
  await p.evaluate(()=>window.offset+=46000);await click('.supplySpot');assert((await read()).stock[8]>s[8]);
  const after=(await read()).stock;
  await click('.recruit');await snap('recruit');await close();assert.deepEqual((await read()).stock,after);
  await click('.recruit');await click('.foot button:last-child');
  const hired=await read();assert.equal(hired.stock[8],after[8]-5);assert.equal(hired.stock[1],after[1]-5);
  assert.equal(hired.built[2],1);assert.match(await p.locator('.side .summary').first().innerText(),/0?5 \/ 5/);
  await snap('hired');await tab(0);assert.equal(await p.locator('#wood,.supplySpot').count(),0);await snap('newhome');
  await p.reload();await click('.start');await tab(1);
  assert.equal((await p.locator('header .place').innerText()).trim(),'采集');
  assert.equal((await read()).built[2],1);assert.deepEqual((await read()).stock,hired.stock);
  assert.deepEqual(errors,[]);console.log('PASS warehouse with 22 gold, locked tavern, menu, field, pickup, shared cooldown and reload',s);
 }catch(e){const p=await app.firstWindow();await p.screenshot({path:'first-error.png'});console.log((await p.locator('body').innerText()).slice(-280));throw e}
 finally{await app.close()}
})().catch(e=>{console.error(e.message.slice(0,360),e.stack.split('\n').filter(s=>s.includes('.cjs:')).slice(-2));process.exitCode=1})
