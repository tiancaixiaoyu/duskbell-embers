const {_electron}=require('playwright-core'),path=require('node:path'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os');
const sample=new Function('scenario',fs.readFileSync('../Visual/assets.js','utf8')+'\n'+fs.readFileSync('../Visual/game.js','utf8')+`
g=fresh();g.started=true;g.intro=19;g.page=-1;g.last=Date.now()+100000;g.stats.trip=1;
g.built={1:1,2:1,32:1,33:1,34:1,35:1,36:1,37:1,38:1,42:1};g.staff={1:4,2:1};g.army={400:1,402:1,405:1};g.team={400:1};g.pack={4:8};
for(let i of [1,3,4,5,8,9,10])gain(i,40);g.music=false;g.sound=false;
if(scenario!=='town'){g.trip={team:g.team,bag:{4:8},hp:5,steps:0,won:0};enter(1);
if(scenario==='fight')combat([1]);if(scenario==='many'){g.trip.team={401:2,402:2,405:2};combat([2])}}
return JSON.stringify(g)`) ;
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'vesper-screen-'));
 const app=await _electron.launch({executablePath:path.resolve('../暮钟余烬客户端/暮钟余烬.exe'),args:['--qa-profile'],env:{...process.env,LOCALAPPDATA:dir},timeout:22000});
 try{
 const p=await app.firstWindow(),errors=[];p.setDefaultTimeout(9000);
 p.on('pageerror',e=>{console.log('ERROR',e.stack.slice(0,330));errors.push(e.message)});
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
 const size=async(x,y)=>{await app.evaluate(({BrowserWindow},[a,b])=>{let w=BrowserWindow.getAllWindows()[0];w.setContentSize(a,b);w.center();w.showInactive()},[x,y]);await p.waitForTimeout(270)};
 const click=s=>p.locator(s).first().click(),tab=n=>click('[data-tab="'+n+'"]'),read=()=>p.evaluate(()=>JSON.parse(castleClient.read()));
 const snap=async name=>{await p.waitForTimeout(360);console.log(name);await p.screenshot({path:'realm-'+name+'.png',timeout:7500})};
 const load=async mode=>{await p.reload();await p.locator('.start').waitFor();await p.evaluate(raw=>castleClient.save(raw),sample(mode));await p.waitForTimeout(290);await p.reload();await click('.start');await p.waitForTimeout(330)};
 const back=()=>p.keyboard.press('Escape');
 await size(1440,810);await load('town');
 for(const [n,name] of [[-1,'tavern'],[-2,'manor'],[2,'forge'],[0,'home'],[1,'gather']]){
   await tab(n);await snap(name);
   const image=await p.locator('#keepView img:visible').getAttribute('src');
   assert.equal(image,({'-1':'tavern','-2':'manor','0':'citadel','1':'wilds','2':'forge'})[n]+'.png')
 }
 await click('.storeButton');await snap('warehouse');
 assert.deepEqual(await p.locator('.option .name').allTextContents(),['皮革','铁']);await back();
 for(const [i,name] of ['金币','石头','木头','小麦','面包'].entries()){
   await p.locator('header .res').nth(i).click();assert.equal((await p.locator('.box h2').innerText()).trim(),name);await back()
 }
 await tab(0);await click('.menu button:first-child');assert(!/民宅/.test(await p.locator('.box').innerText()));await back();
 await click('.settings');await snap('settings');await back();
 await size(900,505);
 for(const n of [-2,-1,0,1,2]){
  await tab(n);if(n===1||n===-1)await snap('compact-'+n);
  const blocked=await p.locator('.side>.btn,.side>.recruit,.side>.utilities button,nav button').evaluateAll(bs=>bs.filter(b=>{const r=b.getBoundingClientRect();return b!==document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')}).map(b=>b.innerText));
  assert.deepEqual(blocked,[])
 }
 await size(1440,810);await load('map');await snap('map');
 const initial=await read();await p.evaluate(()=>Math.random=()=>.95);assert.equal(await p.locator('#anchors .stepTo,#anchors .bearing').count(),0);await p.mouse.click(882,405);await p.waitForTimeout(500);
 assert.notEqual(initial.trip.pos,(await read()).trip.pos);
 await load('fight');await snap('fight');await p.locator('.unitAction').first().hover();await p.waitForTimeout(260);await snap('skill');await click('.unitAction');await p.waitForTimeout(280);await snap('attack');
 await load('many');await snap('many');
 assert.equal(await p.locator('.unitAction').count(),6);
 assert(await p.locator('.unitAction').evaluateAll(bs=>bs.every(b=>{const r=b.getBoundingClientRect();return b===document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')})));assert.deepEqual(errors,[]);console.log('PASS all rooms, stock, settings, map, skirmishes')
 }catch(e){const p=await app.firstWindow();console.log(e.stack.slice(0,450));console.log((await p.locator('body').innerText()).slice(-220));throw e}finally{await app.close()}
})().catch(e=>{console.log(e.stack.slice(0,530));process.exitCode=1})
