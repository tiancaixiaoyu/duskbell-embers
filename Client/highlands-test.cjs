const {_electron}=require("playwright-core"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),os=require('node:os');
const bundle=fs.readFileSync('app/game/index.js','utf8');
const code=bundle.slice(bundle.indexOf('const DB='),bundle.indexOf('const desktop='));
const sample=new Function('assert',code+';return ('+function(){
 const spots=DB.facilities.filter(f=>f.chapter===1);
 assert.equal(spots.length,42);
 for(let n=0;n<20;n++){
  const z=generate(1);assert.equal(z.w,25);assert.equal(z.h,25);assert.equal(z.origin,312);
  assert.equal(Object.keys(z.at).length,42);
  for(const [i,id] of Object.entries(z.at)){
   const [x,y]=xy(z.w,+i);assert.equal(Math.abs(x-12)+Math.abs(y-12),sites[id].radii)
  }
 }
 g=fresh();g.trip={team:{500:1},hp:4050,bag:{4:500},steps:0,won:0};enter(1);
 const z=zone(),t=g.trip;for(let i=0;i<625;i++)z.seen[i]=1;
 for(const f of spots){
  if(![2,6].includes(f.type))continue;
  const p=Number(Object.keys(z.at).find(i=>z.at[i]===f.id));assert(path(p).length);
  t.pos=p;t.enc=f.id;fightSite(f);const b=t.battle;assert(b);
  if(f.id===138){assert.equal(b.seq.length,10);assert.equal(b.seq.at(-1),13)}
  if(f.id===139)assert.equal(b.seq.at(-1),14);
  const roll=Math.random;Math.random=()=>0;
  while(t.battle){b.cool[0]=0;attack(0);combatTick(.01)}
  Math.random=roll;assert(g.visited[f.id]);assert(path(z.origin).length);t.pos=z.origin
 }
 assert(g.open[2]);assert(t.loot[3000]&&t.loot[3003]&&t.loot[3004]&&t.loot[3005]);
 assert([44,45,46,47,48,49].every(i=>gates(buildings[i])));
 // Test a forced passage through the nearest controlled quarry on the only revealed lane.
 const q=zone();q.seen={310:1,311:1,312:1};q.at={311:104,312:100};t.pos=310;
 assert.deepEqual(path(312),[311,312]);assert.equal(move(311,true),undefined);assert.equal(move(312),'home');
 console.log('Verified all 42 points, guard sequences, production gates, keys, travel and seal');
 g=fresh();g.started=true;g.intro=19;g.page=-1;g.sound=false;g.music=false;g.stats.trip=1;g.auto=true;
 g.stock={1:1500,4:40,3003:1};g.seen={1:true,4:true};g.army={401:1,402:1,405:1,500:1};g.team={401:1,402:1,405:1};
 g.built={1:1,36:1,38:1};g.trip={team:{...g.team},bag:{4:10},steps:1,won:0,hp:14};
 enter(1);const trial=zone();trial.at={312:100,313:104,315:105,261:101,262:126,314:102,364:140,362:127,237:139,263:138,338:134,311:141};
 for(let y=8;y<=16;y++)for(let x=8;x<=16;x++)trial.seen[y*25+x]=1;
 g.visited[104]=1;return JSON.stringify(g)
}.toString()+')()')(assert);
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'vesper-trails-'));
 const qa=path.join(dir,'VesperEmbers','QA');fs.mkdirSync(qa,{recursive:true});fs.writeFileSync(path.join(qa,'castle.json'),sample);
 const app=await _electron.launch({executablePath:path.resolve('../暮钟余烬客户端/暮钟余烬.exe'),args:['--qa-profile','--resume-session'],env:{...process.env,LOCALAPPDATA:dir},timeout:22000});
 try{
 const p=await app.firstWindow(),errors=[];p.setDefaultTimeout(5500);
 p.on('pageerror',e=>{console.log('ERROR',e.stack.slice(0,360));errors.push(e.message)});
 const click=s=>p.locator(s).first().click(),read=()=>p.evaluate(()=>JSON.parse(castleClient.read()));
 const snap=async n=>{await p.waitForTimeout(450);await p.screenshot({path:'snow-'+n+'.png'})};
 const back=()=>p.keyboard.press('Escape'),ok=()=>click('.foot button:last-child');
 const set=async(pos,extras={})=>{
   const g=JSON.parse(sample);Object.assign(g.trip,{pos,prev:pos},extras);
   await p.evaluate(json=>castleClient.save(json),JSON.stringify(g));await p.waitForTimeout(340);await p.reload();await p.waitForSelector('.highlandPins')
 };
 await app.evaluate(({BrowserWindow})=>{const w=BrowserWindow.getAllWindows()[0];w.setContentSize(1440,810);w.center();w.showInactive()});
 await p.waitForSelector('.highlandPins');await p.waitForTimeout(550);await snap('hubs');
 await click('.expeditionJournal');await snap('ledger');
 await p.locator('.option').filter({hasText:'采石场'}).click();
 await p.waitForSelector('.box');assert.equal((await read()).trip.pos,313);await snap('quarry');await ok();
 await ok();assert.equal((await read()).trip.bag[8],4);
 await p.reload();await p.waitForSelector('.highlandPins');assert.equal((await read()).trip.pos,313);
 assert((await p.locator('.pin.owned').innerText()).includes('已收取'));
 await set(262);await click('.pin.here');await ok();await click('.option');await click('.quantity button:last-child');assert.equal(await p.locator('#qty').inputValue(),'3');await ok();
 assert.equal((await read()).army[407],3);
 await set(362);await click('.pin.here');await ok();await click('.option');await ok();assert.equal((await read()).stock[3001],1);
 await set(338);await click('.pin.here');await ok();await click('.option');await ok();assert.equal((await read()).army[310],1);
 await set(237,{team:{500:1},hp:4050});await click('.pin.here');await ok();
 await p.waitForSelector('.fight');await p.waitForSelector('.highlandPins',{timeout:12500});assert((await read()).open[2]);
 await p.waitForTimeout(400);if(await p.locator('.box').count())await back();
 await click('.pin.here');await ok();await ok();assert.equal((await read()).trip.ch,2);
 assert.deepEqual(errors,[]);console.log('PASS resume, sites, journal, quarry, field hires, trade, seal fight and chapter 2')
 }catch(e){const p=await app.firstWindow();console.log(e.stack.slice(0,400),(await p.locator('body').innerText()).slice(-200));throw e}finally{await app.close()}
})().catch(e=>{console.error(e.stack.slice(0,400));process.exitCode=1})
