const {_electron}=require('playwright-core'),path=require('node:path'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os');
const sample=new Function('scenario',fs.readFileSync('../Visual/assets.js','utf8')+'\n'+fs.readFileSync('../Visual/game.js','utf8')+`
g=fresh();g.started=true;g.intro=19;g.page=-1;g.last=Date.now()+100000;g.stats.trip=1;
g.built={1:1,2:1,32:1,33:1,34:1,35:1,36:1,37:1,38:1,42:1};g.staff={1:4,2:1};g.army={400:1,402:1,405:1};g.team={400:1};g.pack={4:8};
for(let i of [1,3,4,5,8,9,10])gain(i,40);g.music=false;g.sound=false;
if(scenario!=='town'){g.trip={team:g.team,bag:{4:8},hp:5,steps:0,won:0};enter(1);
if(scenario==='fight')combat([1]);if(scenario==='many'){g.trip.team={401:2,402:2,405:2};combat([2])}}
return JSON.stringify(g)`) ;
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'vesper-resume-'));
 const dirQA=path.join(dir,'VesperEmbers','QA');fs.mkdirSync(dirQA,{recursive:true});
 const input=sample('fight'),before=JSON.parse(input);
 fs.writeFileSync(path.join(dirQA,'castle.json'),input);
 const app=await _electron.launch({executablePath:path.resolve('../暮钟余烬客户端/暮钟余烬.exe'),args:['--qa-profile','--resume-session'],env:{...process.env,LOCALAPPDATA:dir},timeout:22000});
 try{
  const p=await app.firstWindow(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.locator('.fight').waitFor({timeout:6000});await p.locator('.settingrow').first().waitFor({timeout:5000});
  await p.waitForTimeout(1350);
  const saved=await p.evaluate(()=>JSON.parse(castleClient.read()));
  for(const key of ['ch','pos','steps','hp','bag','battle'])assert.deepEqual(saved.trip[key],before.trip[key]);
  await p.keyboard.press('Escape');await p.locator('.settingrow').first().waitFor({state:'hidden',timeout:3000});
  assert.deepEqual(errors,[]);console.log('PASS resumed still paused, no turn, damage, or change of location')
 }finally{await app.close()}
})().catch(e=>{console.log(e.stack.slice(0,530));process.exitCode=1})
