const {_electron}=require('playwright-core'),path=require('node:path'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os');
const sample=new Function('scenario',fs.readFileSync('../Visual/assets.js','utf8')+'\n'+fs.readFileSync('../Visual/game.js','utf8')+`
g=fresh();g.started=true;g.intro=19;g.page=0;g.last=1;g.stats.trip=1;
g.built={1:1,2:1,32:1,33:1,34:1,35:1,36:1,37:1,38:1,42:1};g.staff={1:4,2:1};g.army={400:1,402:1,405:1};g.team={400:1};g.pack={4:8};
for(let i of [1,3,4,5,8,9])gain(i,40);g.music=false;g.sound=false;
if(scenario==='full')for(let i of [6,7,10,11,12,13,14,15,16,17,20,100,1002,1502,2000,2001,2025,2023,2044,3001,3002,3007,3011,3065,4000])gain(i,2);
if(scenario==='arrival')g.visitor={elapsed:599.75,period:600,previous:0};
if(scenario==='map'){g.trip={team:g.team,bag:{4:8},hp:5,steps:0,won:0};enter(1);
if(scenario==='fight')combat([1]);if(scenario==='many'){g.trip.team={401:2,402:2,405:2};combat([2])}}
return JSON.stringify(g)`) ;
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'vesper-market-'));
 const app=await _electron.launch({executablePath:path.resolve('../暮钟余烬客户端/暮钟余烬.exe'),args:['--qa-profile'],env:{...process.env,LOCALAPPDATA:dir},timeout:22000});
 try{
 const p=await app.firstWindow(),errors=[];p.setDefaultTimeout(9000);
 p.on('pageerror',e=>{console.log('ERROR',e.stack.slice(0,330));errors.push(e.message)});
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
 const size=async(x,y)=>{await app.evaluate(({BrowserWindow},[a,b])=>{let w=BrowserWindow.getAllWindows()[0];w.setContentSize(a,b);w.center();w.showInactive()},[x,y]);await p.waitForTimeout(270)};
 const click=s=>p.locator(s).first().click(),tab=n=>click('[data-tab="'+n+'"]'),read=()=>p.evaluate(()=>JSON.parse(castleClient.read()));
 const snap=async name=>{await p.waitForTimeout(360);console.log(name);await p.screenshot({path:'wares-'+name+'.png',timeout:7500})};
 const load=async mode=>{await p.reload();await p.locator('.start').waitFor();await p.evaluate(raw=>castleClient.save(raw),sample(mode));await p.waitForTimeout(290);await p.reload();await click('.start');await p.waitForTimeout(330)};
 const back=()=>p.keyboard.press('Escape');
 const ok=()=>p.locator('.foot .btn').last().click();
 const card=id=>click('[data-ware="'+id+'"]');
 const shop=()=>p.locator('.menu button').filter({hasText:'商店'}).click();
 await size(1440,810);await load('town');await shop();await snap('shop');
 const check=async()=>assert(await p.locator('.wareArt').evaluateAll(arts=>arts.length>0&&arts.every(el=>getComputedStyle(el).backgroundImage.includes('wares-')&&el.clientWidth>55)));
 await check();
 const g0=await read();await card(5);await p.locator('#qty').fill('3');assert.equal(await p.locator('[data-quote]').textContent(),'9');await snap('buy');await ok();
 const g1=await read();assert.equal(g0.stock[1]-g1.stock[1],9);assert.equal(g1.stock[5]-g0.stock[5],3);await back();
 const filter=id=>click('[data-store-filter="'+id+'"]');
 const visibleIds=()=>p.locator('[data-ware]').evaluateAll(bs=>bs.map(b=>+b.dataset.ware));
 await click('.storeButton');await check();await filter('career');await p.locator('.warehouseEmpty').waitFor();await filter('material');
 assert.deepEqual(await visibleIds(),[5]);await card(5);await ok();await p.locator('#qty').fill('2');assert.equal(await p.locator('[data-quote]').textContent(),'2');await ok();
 const g2=await read();assert.equal(g2.stock[1]-g1.stock[1],2);assert.equal(g1.stock[5]-g2.stock[5],2);
 await click('.settings');const timer=p.locator('.settingrow').filter({hasText:'来访间隔'});
 assert((await timer.innerText()).includes('10 分钟'));await timer.click();assert((await timer.innerText()).includes('20 分钟'));
 await back();await p.reload();await click('.start');assert.equal((await read()).visitor.period,1200);
 await load('full');await click('.storeButton');await check();await snap('storage');
 const list=await visibleIds();assert.equal(list.length,new Set(list).size);const old=(await read()).stock;
 const tabData={career:[20,2000,2001,2023,2025,2044,3065,4000],material:[5,6,7,10,11,12,13,14,15,16,17,20,4000],consume:[100,1002],quest:[3001,3002,3007,3011],valuable:[1502]};
 for(const id of Object.keys(tabData)){
  await filter(id);assert.deepEqual(await visibleIds(),tabData[id]);
 }
 await filter('career');await snap('career');await card(2000);assert.match(await p.locator('.wareUses').innerText(),/重装骑士/);await back();
 assert.deepEqual(await visibleIds(),tabData.career);
 await size(900,510);await snap('compact');await card(2000);await snap('horse');await click('[data-ware-route="205"]');
 assert.equal(await p.locator('.treeCanvas').getAttribute('data-chosen'),'205');
 assert.equal(await p.locator('.careerNode[data-class="205"].lit').count(),1);
 assert.equal(await p.locator('.careerNode[data-rank=\"6\"]').count(),11);await back();await back();
 assert.deepEqual(await visibleIds(),tabData.career);
 await card(4000);await click('.wareRoute');assert.equal(await p.locator('.treePanel').getAttribute('data-tree'),'other');
 await back();await back();await filter('all');assert.deepEqual(await visibleIds(),list);await back();
 assert.deepEqual((await read()).stock,old);
 console.log('PASS empty, five filters, overlapping uses, details, quantities, compact');
 if(process.argv.includes('--stock')){assert.deepEqual(errors,[]);return}
 await size(1440,810);await load('map');await p.evaluate(()=>Math.random=()=>.95);
 await p.mouse.move(650,380);await p.mouse.wheel(0,-480);await p.waitForTimeout(350);await p.keyboard.down('d');
 for(let j=0;j<4;j++){await p.waitForTimeout(83);await p.screenshot({path:'gait-'+j+'.png',clip:{x:580,y:260,width:280,height:260}})}
 await p.keyboard.up('d');await p.waitForTimeout(280);await p.screenshot({path:'gait-stop.png',clip:{x:580,y:260,width:280,height:260}});
 if(process.argv.includes('--visit')){
  await p.addInitScript(()=>Object.defineProperty(document,'hasFocus',{value:()=>true}));
  await load('arrival');await p.waitForTimeout(1600);assert.equal(await p.locator('.box').count(),0);
  await p.locator('.box').waitFor({timeout:14500});
  const after=await read();assert(after.visitor.previous);assert.equal(after.visitor.elapsed,0);
  await back();await p.waitForTimeout(240);assert.equal(await p.locator('.box').count(),0);
  console.log('PASS actual visitor popup after return grace period',after.visitor.previous)
 }
 assert.deepEqual(errors,[]);console.log('PASS price, quantity, trade, inventory, timer preference, gait')
 }catch(e){const p=await app.firstWindow();console.log(e.stack.slice(0,450));console.log((await p.locator('body').innerText()).slice(-220));throw e}finally{await app.close()}
})().catch(e=>{console.log(e.stack.slice(0,530));process.exitCode=1})
