const assert=require('node:assert/strict'),{chromium}=require('playwright-core'),{pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--disable-crash-reporter','--disable-gpu-sandbox']});
 try{
 const p=await b.newPage({viewport:{width:1440,height:845}}), errors=[];
 p.setDefaultTimeout(4400);
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 const wait=n=>p.waitForTimeout(n),snap=async n=>{await p.screenshot({path:n+'.png'});console.log(n)},text=q=>p.textContent(q);
 await p.addInitScript(()=>Math.random=()=>.1);
 await p.goto(pathToFileURL(process.cwd()+'/寒霜幼龙.html').href);await p.waitForSelector('#hero0');await wait(400);await snap('front');
 assert.equal(await text('#vital'),'40 / 40');
 await p.locator('#hero0').click();await wait(336);await snap('slash');await p.waitForFunction(()=>document.querySelector('#vital').dataset.hp==='38');assert.match(await text('#vital'),/^38 /);
 await p.locator('#hero0').click();assert.match(await text('#vital'),/^38 /);
 await p.locator('#hero1').click();await wait(350);await snap('arrow');await p.waitForFunction(()=>document.querySelector('#vital').dataset.hp==='34');assert.match(await text('#vital'),/^34 /);
 await wait(1531);await snap('ice');await wait(360);assert.match(await text('#life'),/^9 /);
 await p.locator('#hero2').click();await wait(530);await snap('heal');assert.match(await text('#life'),/^14 /);
 await p.keyboard.press('Escape');await snap('pause');await p.keyboard.press('Escape');
 await p.setViewportSize({width:390,height:844});await wait(500);await snap('phone');
 await p.setViewportSize({width:1366,height:768});
 await p.locator('#auto').click();
 for(let i=0;i<147;i++){
  await wait(174);if(await p.locator('#result').isVisible())break;
  const v=parseInt(await text('#life'));if(v<=5)await p.keyboard.press('4')
 }
 await wait(980);await snap('result');console.log(await text('#spoils'));assert.equal(await text('h1'),'幼龙已斩');
 await p.locator('#again').click();await p.locator('#auto').click();await p.waitForSelector('#result',{timeout:11600});assert.equal(await text('h1'),'远征覆灭');
 await wait(980);await snap('lost');assert.equal(await p.evaluate(()=>Object.keys(localStorage).length),0);
 assert.deepEqual(errors,[]);console.log('PASS')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
