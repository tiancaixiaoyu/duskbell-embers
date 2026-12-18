const {_electron}=require('playwright-core'),path=require('node:path'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os');
const sample=new Function('scenario',fs.readFileSync('../Visual/assets.js','utf8')+'\n'+fs.readFileSync('../Visual/game.js','utf8')+`
g=fresh();g.started=true;g.intro=19;g.page=-1;g.last=Date.now()+100000;g.stats.trip=1;
g.built={1:1,2:1,32:1,33:1,34:1,35:1,36:1,37:1,38:1,42:1};g.staff={1:4,2:1};g.army={400:1,402:1,405:1};g.team={400:1};g.pack={4:12};
for(let i of [1,3,4,5,8,9,10])gain(i,40);g.music=false;g.sound=false;
if(scenario!=='town'){g.trip={team:g.team,bag:{4:12},hp:5,steps:0,won:0};enter(1);zone().at={[zone().origin]:100,[zone().origin+5]:104};
if(scenario==='fight')combat([1]);if(scenario==='many'){g.trip.team={401:2,402:2,405:2};combat([2])}}
return JSON.stringify(g)`) ;
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'vesper-roam-'));
 const app=await _electron.launch({executablePath:path.resolve('../暮钟余烬客户端/暮钟余烬.exe'),args:['--qa-profile'],env:{...process.env,LOCALAPPDATA:dir},timeout:22000});
 try{
 const p=await app.firstWindow(),errors=[];p.setDefaultTimeout(9000);
 p.on('pageerror',e=>{console.log('ERROR',e.stack.slice(0,330));errors.push(e.message)});
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
 const size=async(x,y)=>{await app.evaluate(({BrowserWindow},[a,b])=>{let w=BrowserWindow.getAllWindows()[0];w.setContentSize(a,b);w.center();w.showInactive()},[x,y]);await p.waitForTimeout(270)};
 const click=s=>p.locator(s).first().click(),tab=n=>click('[data-tab="'+n+'"]'),read=()=>p.evaluate(()=>JSON.parse(castleClient.read()));
 
 const load=async mode=>{await p.reload();await p.locator('.start').waitFor();await p.evaluate(raw=>castleClient.save(raw),sample(mode));await p.waitForTimeout(290);await p.reload();await click('.start');await p.waitForTimeout(330)};
 const back=()=>p.keyboard.press('Escape');
 await size(1440,810);await load('town');await tab(0);
 const ok=()=>p.locator('.foot .btn').last().click();
 for(let n=1;n<=2;n++){
  await p.locator('.menu button').filter({hasText:'训练'}).click();
  await p.locator('.option').filter({has:p.locator('img[src="unit-400.png"]')}).first().click();
  await ok();assert.equal((await read()).army[400],n+1);
  assert.equal(await p.locator('.box').count(),0)
 }
 console.log('PASS two successive trainings without promotion popup');
 const calm=()=>p.evaluate(()=>Math.random=()=>.95);
 const wait=ms=>p.waitForTimeout(ms);
 await load('map');await calm();
 const start=await read(),seen=g=>Object.keys(g.zones[1].seen).length;
 assert(!start.zones[1].seen[317]);assert.equal(await p.locator('[data-tile="317"],.bearing,.stepTo').count(),0);
 const walk=async(keys,ms)=>{
   for(const k of keys)await p.keyboard.down(k);
   await wait(ms);for(const k of keys)await p.keyboard.up(k);
   await wait(140);return await read()
 };
 const first=await walk(['d'],720),t=first.trip,s=t.roam;
 assert(s.x>12&&s.y<12);assert(Math.abs(Math.hypot(s.x-12,s.y-12)-t.steps-t.distance)<.001);
 assert(t.steps>=1&&t.bag[4]===12-t.steps);assert(seen(first)>seen(start));
 const second=await walk(['w','d'],650);
 assert(second.trip.roam.y<s.y);assert(seen(second)>seen(first));
 await p.screenshot({path:'roam-trail.png'});
 await p.keyboard.down('w');await wait(120);await back();await wait(230);
 const pause=await read();await wait(260);await p.keyboard.up('w');
 assert.deepEqual((await read()).trip.roam,pause.trip.roam);await back();await wait(190);
 const saved=await read();await p.reload();await click('.start');await calm();await wait(390);
 const restored=await read();assert.deepEqual(saved.trip.roam,restored.trip.roam);
 assert.deepEqual(saved.zones[1].seen,restored.zones[1].seen);
 console.log('PASS continuous & diagonal travel, distance, provisions, pause & reload',seen(start),seen(restored),restored.trip.roam);
 await p.mouse.click(839,378);await wait(800);
 const pt=(await read()).trip.roam;
 assert(Math.hypot(pt.x-restored.trip.roam.x,pt.y-restored.trip.roam.y)>.5);
 assert(Math.abs(pt.x-Math.round(pt.x))>.001);
 assert(Math.abs(pt.y-Math.round(pt.y))>.001);
 await click('.mapfoot button:first-child');await ok();
 await p.getByRole('heading',{name:'回城'}).waitFor();await ok();await p.locator('#gold').waitFor();
 const home=await read();assert(!home.trip);assert(seen(home)>=seen(restored));
 await tab(-1);await p.getByText('出发',{exact:true}).click();await ok();await wait(400);
 assert.deepEqual((await read()).zones[1].seen,home.zones[1].seen);
 assert.deepEqual(errors,[]);console.log('PASS click, return & persistent exploration across departures')
 }catch(e){const p=await app.firstWindow();console.log(e.stack.slice(0,450));console.log((await p.locator('body').innerText()).slice(-220));throw e}finally{await app.close()}
})().catch(e=>{console.log(e.stack.slice(0,530));process.exitCode=1})
