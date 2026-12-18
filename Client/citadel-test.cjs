const {_electron}=require('playwright-core'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const app=await _electron.launch({executablePath:path.resolve('../暮钟余烬客户端/暮钟余烬.exe'),args:['--qa-profile',...(process.env.SOFT?['--disable-gpu','--disable-webgl']:[])],timeout:22000});
 try{
  const p=await app.firstWindow(),errors=[];
  p.setDefaultTimeout(4200);p.on('pageerror',e=>{console.log('Error',e.message.slice(0,160));errors.push(e.message)});
  p.on('console',m=>{if(m.type()==='error')console.log('error',m.text().slice(0,165))});
  const resize=async(w,h)=>{await app.evaluate(({BrowserWindow},[a,b])=>{const w=BrowserWindow.getAllWindows()[0];w.setContentSize(a,b);w.center();w.showInactive()},[w,h]);await p.waitForTimeout(380)};
  await resize(1534,880);
  assert(await app.evaluate(({app})=>app.getPath('userData').endsWith('QA')));
  const load=async s=>{await p.reload();await p.locator(".start").waitFor();await p.evaluate(s=>{s.clock=Date.now();localStorage.setItem('showStats','0');localStorage.setItem('quality','0');castleClient.save(JSON.stringify(s))},s);await p.waitForTimeout(260);await p.reload();await p.locator('.start').click();await p.waitForTimeout(450)};
  const base={version:1,started:true,clock:Date.now(),stock:{1:5},seen:{1:true},built:{},intro:12,page:0,trip:null,sound:false,music:false,log:['得到了金币 x 1，共5'],zones:{}};
  const read=()=>p.evaluate(()=>JSON.parse(castleClient.read()));
  const snap=n=>p.screenshot({path:'citadel-'+n+'.png'});
  await load(base);
  const altar=p.locator('.ritual'),gold=p.locator('#gold');
  await altar.waitFor();
  const center=()=>altar.boundingBox().then(b=>[b.x+b.width*.5,b.y+b.height*.5]);
  const a=await center();await p.mouse.move(420,287);await p.waitForTimeout(300);
  await snap('preview');console.log('Altar',a);
  assert(await p.evaluate(()=>document.querySelector('#keepView img').naturalWidth===1774&&document.querySelector('#matte').hidden));
  await p.mouse.click(...a);await gold.click();await p.waitForTimeout(255);await snap('ignite');assert.equal((await read()).stock[1],6);
  await p.mouse.move(503,340);await p.mouse.wheel(0,-255);await p.waitForTimeout(200);const b=await center();assert(Math.abs(b[1]-a[1])>15);
  await p.mouse.move(511,339);await p.mouse.down();await p.mouse.move(583,322,{steps:4});await p.mouse.up();assert(Math.abs((await center())[0]-b[0])>20);
  await p.waitForTimeout(830);await p.mouse.click(...await center());assert.equal((await read()).stock[1],7);await p.mouse.dblclick(590,350);assert(Math.abs((await center())[0]-a[0])<1);
  await p.waitForTimeout(855);await gold.click();assert.equal((await read()).stock[1],8);console.log('Altar, cooldown, zoom, drag and reset OK');
  await p.locator('.menu button').first().click();
  await p.locator('.option').filter({hasText:'仓库'}).first().click();
  console.log('Build',await p.locator('.box').innerText());await p.locator('.foot .btn').last().click();assert((await read()).built[1]);
  await p.locator('.storeButton').click();assert((await p.locator('.box').innerText()).includes('仓库'));await p.keyboard.press('Escape');
  await p.locator('[data-tab="1"]').click();await p.locator('#wood').click();await p.locator('[data-tab="0"]').click();await altar.waitFor();assert((await read()).built[1]);
  await p.reload();await p.locator('.start').click();await p.locator('.storeButton').waitFor();console.log('construction, gather, return, save/load OK');
  await resize(926,526);await snap('small');
  await resize(1440,810);
  await load({...base,built:Object.fromEntries([1,2,32,33,34,35,36,37,38,42].map(k=>[k,true]))});
  await snap('built');assert.equal(await p.locator('.portal,.supplySpot').count(),0);
  for(const [w,h] of [[926,526],[938,875],[1812,764]]){
   await resize(w,h);
   await snap('gates-'+w);
   const blocked=await p.locator('.portal,.ritual,.menu button,#gold').evaluateAll(els=>els.filter(b=>{const q=b.getBoundingClientRect();return b!==document.elementFromPoint(q.left+q.width*.5,q.top+q.height*.5)?.closest('button')}).map(b=>b.innerText));
   assert.deepEqual(blocked,[],'inaccessible at '+w+': '+blocked)
  }
  await resize(1440,810);
  await load({...base,intro:0,log:[],stock:{},seen:{},started:false});console.log('intro',await p.evaluate(()=>[document.body.dataset.scene,document.body.innerText.slice(0,108)]));await p.locator('.skip').click();await altar.waitFor();
  await p.keyboard.press('F3');await p.waitForTimeout(1400);console.log('measured',await p.locator('.metrics').textContent());await p.keyboard.press('F3');assert.deepEqual(errors,[]);console.log('OK')
 }finally{await app.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
