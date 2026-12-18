const {_electron}=require('playwright-core'),path=require('node:path'),assert=require('node:assert/strict'),fs=require('node:fs');
const sample=new Function(fs.readFileSync('../Visual/assets.js','utf8')+'\n'+fs.readFileSync('../Visual/game.js','utf8')+`
g=fresh();g.started=true;g.intro=9;g.skills[5]=true;g.army={401:1,402:1,405:1};g.team={...g.army};
g.trip={team:g.team,bag:{4:5},hp:14,steps:0,won:0};enter(1);combat([13]);return JSON.stringify(g)
`)();
(async()=>{
 const app=await _electron.launch({executablePath:path.resolve('../暮钟余烬客户端/暮钟余烬.exe'),args:['--qa-profile'],timeout:28000});
 try{
  const p=await app.firstWindow(),errors=[];
  p.on('pageerror',e=>{console.log(e.message.slice(0,160));errors.push(e.message)});
  await p.locator('.duel-link').waitFor();const before=await p.evaluate(()=>castleClient.read());
  try{
   await p.evaluate(s=>castleClient.save(s),sample);
   await p.waitForTimeout(400);await p.reload();
   await app.evaluate(({BrowserWindow})=>{const win=BrowserWindow.getAllWindows()[0];win.setContentSize(1440,810);win.center();win.showInactive()});
   await p.evaluate(()=>Math.random=()=>.1);
   await p.locator('.start').click();
   await p.waitForSelector('.unitAction',{timeout:7000});await p.waitForTimeout(460);
   assert(await p.evaluate(()=>!document.querySelector('#sprites').hidden));
   await p.screenshot({path:'campaign.png'});
   await p.locator('.unitAction').nth(0).click();await p.locator('.unitAction').nth(1).click();
   await p.waitForFunction(()=>document.querySelector('.hp span')?.textContent==='34 / 40',null,{timeout:4600});
   await p.waitForFunction(()=>document.querySelector('.own span')?.textContent==='9 / 14',null,{timeout:6000});
   await p.locator('.unitAction').nth(2).click();
   await p.waitForFunction(()=>document.querySelector('.own span')?.textContent==='14 / 14');
   await p.waitForTimeout(480);
   const g=JSON.parse(await p.evaluate(()=>castleClient.read()));
   assert.equal(g.trip.battle.life,34);assert.equal(g.trip.hp,14);
   await p.reload();await p.locator('.start').click();
   await p.waitForSelector('.unitAction',{timeout:7000});
   assert.match(await p.locator('.hp span').first().textContent(),/^34/);assert.deepEqual(errors,[]);console.log('Campaign: 40 -> 34, team 14 -> 9 -> 14. Reload OK')
  }finally{
   const old=before||JSON.stringify({...JSON.parse(sample),started:false,trip:null});
   await p.evaluate(s=>castleClient.save(s),old);await p.waitForTimeout(360)
  }
 }finally{await app.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
