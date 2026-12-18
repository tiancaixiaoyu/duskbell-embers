// Full UI path. Only the QA clock advances, inventory never gets injected.
const {_electron}=require('playwright-core'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const app=await _electron.launch({executablePath:path.resolve('../暮钟余烬客户端/暮钟余烬.exe'),args:['--qa-profile'],timeout:22000});
 try{
  assert(await app.evaluate(({app})=>app.getPath('userData').endsWith('QA')));
  const p=await app.firstWindow(),errors=[];
  await app.evaluate(({BrowserWindow})=>{const w=BrowserWindow.getAllWindows()[0];w.setContentSize(1440,810);w.center();w.showInactive()});
  p.setDefaultTimeout(7000);p.on('pageerror',e=>{console.log('ERROR',e.message.slice(0,180));errors.push(e.message)});
  p.on('console',m=>{if(m.type()==='error')console.log('console',m.text().slice(0,180))});
  await p.locator('.start').waitFor();
  const snap=name=>p.screenshot({path:'journey-'+name+'.png'}),read=()=>p.evaluate(()=>JSON.parse(castleClient.read()));
  const click=async s=>p.locator(s).first().click(),ok=()=>p.locator('.foot .btn').last().click(),tab=n=>click('[data-tab="'+n+'"]');
  const text=s=>p.locator(s).first().textContent();
  const wait=async ms=>{await p.evaluate(ms=>{window.offset+=ms},ms);await p.waitForTimeout(135)};
  const music=async name=>{await p.waitForTimeout(950);const playing=await p.evaluate(()=>window.tunes.filter(a=>!a.paused&&a.volume>0).map(a=>a.src.split('/').pop()));assert.deepEqual(playing,[name]);console.log('music',playing)};
  await p.evaluate(()=>castleClient.save(JSON.stringify({version:1,started:false,stock:{},seen:{},intro:0,page:0,log:[],zones:{},clock:Date.now(),sound:false,music:true})));
  await p.addInitScript(()=>{
    window.offset=0;const real=Date.now;Date.now=()=>real()+offset;
    window.tunes=[];
    const Raw=window.Audio;window.Audio=class extends Raw{constructor(...args){super(...args);window.tunes.push(this)}}
  });
  await p.waitForTimeout(330);await p.reload();await click('.start');
  console.log(await text('.narrator p'));await music('bells.mp3');await snap('intro');await p.waitForSelector('#gold',{timeout:7000});
  await snap('first');assert.equal((await read()).intro,9);
  const prompt=async needle=>{const msg=await text('.nextAction');assert(msg.includes(needle),msg+' expected '+needle);await click('.nextAction')};
  await click('.ritual');assert.equal((await read()).stock[1],1);await prompt('建造仓库');await ok();
  assert.equal((await read()).stock[1],0);assert((await read()).built[1]);
  const buildPath=process.argv.includes('--build-path');
  if(buildPath){
    await tab(-1);await click('.pathGo');assert.equal((await read()).page,1);await click('.supplySpot')
  }else{await tab(1);await music('seed.mp3');await click('#wood')}
  const s=(await read()).stock;for(const k of [8,9])assert(s[k]>=6&&s[k]<=12);
  await click('#wood');assert.deepEqual((await read()).stock,s);await snap('gather');
  // Check that restarting does not allow harvesting twice during one cooldown.
  await p.reload();await click('.start');await click('#wood');assert.deepEqual((await read()).stock,s);
  await tab(0);
  const coin=async n=>{await p.evaluate(n=>{for(let i=0;i<n;i++){window.offset+=550;document.querySelector('#gold').click()}},n);await p.waitForTimeout(120)};
  await coin(5);await prompt('招募工人');await click('.recruit');await ok();assert.equal((await read()).stock[8],s[8]-5);
  assert.equal((await read()).built[2],1);assert.equal((await read()).stock[1],0);await tab(0);
  await coin(2);await prompt('建造农场');await ok();
  await tab(1);for(let j=0;j<4;j++)await click('.step .plus');
  assert.equal((await read()).staff[1],4);
  assert.equal((await text('nav [data-tab="1"] span')).trim(),'采集');
  await wait(30400);await click('#wood');
  for(let j=0;j<5;j++){await wait(30300);await click('#wood')}
  console.log('gather', (await read()).stock);
  await tab(0);await coin(40);await prompt('建造商店');await ok();await prompt('建造马厩');await ok();
  const prev=(await read()).stock[1];await prompt('购买皮革');await ok();assert.equal((await read()).stock[1],prev-3);
  await prompt('制作马');await ok();assert.equal((await read()).stock[2000],1);
  if(buildPath){
    await click('.menu button:first-child');
    assert.equal(await p.locator('[data-preview="36"]').count(),1);
    await click('[data-preview="36"]');
    assert((await text('.pathGo')).includes('建造磨坊'));await click('.pathGo');
  }else await prompt('建造磨坊');await ok();assert.equal((await read()).stock[2000],0);
  if(buildPath){
    await click('.menu button:first-child');
    assert.equal(await p.locator('[data-preview="36"]').count(),0);
    await p.locator('.option').filter({hasText:'酒馆'}).click()
  }else await prompt('建造酒馆');
  await ok();assert.equal((await read()).built[36],1);await tab(1);await p.locator('.step').filter({hasText:'面包工'}).locator('.plus').click();
  await wait(40300);assert((await read()).stock[4]>=2);await snap('workers');
  await tab(0);await prompt('建造训练营');await ok();await prompt('训练冒险者');await ok();
  assert.equal((await read()).army[400],1);console.log('build',Object.keys((await read()).built),'team',(await read()).army);
  await tab(-1);await p.locator('.step').filter({hasText:'冒险者'}).locator('.plus').click();
  await click('.step .plus');await click('.step .plus');await snap('ready');await prompt('准备出发');await ok();
  assert.equal((await read()).trip.bag[4],2);await music('seed.mp3');assert.equal(await p.locator('.nextAction').count(),0);
  await p.evaluate(()=>Math.random=()=>.95);
  const t=await read(),z=t.zones[1],a=t.trip.pos;
  const [dx,dy]=[[0,-1],[0,1],[1,0],[-1,0]].find(([x,y])=>!z.at[a+x+y*z.w]);
  await require('./ground-click.cjs')(p,dx*1.06,dy*1.06);
  assert.equal((await read()).trip.bag[4],1);await click('[data-tile="'+a+'"]');await ok();
  const end=await read();assert(!end.trip);assert.equal(end.stats.trip,1);assert.equal(await p.locator('.nextAction').count(),0);
  if(process.argv.includes('--quarry'))await require('./quarry.cjs')({p,read,tab,ok,click,wait,coin,music,snap});
  await tab(0);await music('bells.mp3');await click('.settings');await p.locator('.settingrow').filter({hasText:'音乐'}).click();
  assert(await p.evaluate(()=>window.tunes.every(a=>a.paused)));await p.keyboard.press('Escape');
  await p.reload();await click('.start');assert.equal((await read()).music,false);assert((await read()).built[38]);assert.deepEqual(errors,[]);
  console.log('PASS',end.stats,end.stock);
 }catch(e){
  const p=await app.firstWindow();console.log('state',await p.evaluate(()=>document.body.innerText.slice(-350)));await p.screenshot({path:'journey-error.png'});throw e
 }finally{await app.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
