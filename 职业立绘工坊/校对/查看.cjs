const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({channel:'msedge',headless:true});try{
const p=await browser.newPage({viewport:{width:1640,height:951}});p.setDefaultTimeout(4000);
const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(pathToFileURL('弑神者之路.html').href);
await p.evaluate(()=>Promise.all(Array.from(document.querySelectorAll('main img')).map(x=>x.decode())));
await p.screenshot({path:'新旧对照.png',fullPage:true});
await p.click('#miniBtn');await p.screenshot({path:'校对/小头像.png',fullPage:true});await p.click('#miniBtn');
await p.click('#blind');await p.waitForSelector('body.blind');await p.click('#blind');
await p.click('#new button');for(let i=0;i<7;i++){await p.locator('#art').evaluate(el=>el.decode());assert.equal(await p.innerText('#num'),(i+1)+' / 7');await p.click('#swap');await p.locator('#art').evaluate(el=>el.decode());await p.click('#swap');await p.keyboard.press('ArrowRight')}
await p.keyboard.press('Escape');await p.click('#knight');assert.equal(await p.innerText('#title'),'重装骑士');await p.click('[data-k=prompt]');assert((await p.inputValue('textarea')).includes('armored foot'));await p.locator('#art').evaluate(el=>el.decode());await p.click('.close');await p.setViewportSize({width:900,height:505});assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth));await p.setViewportSize({width:400,height:780});assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth));assert.deepEqual(errs,[]);console.log('Seven role pairs and alternate branch OK, keyboard, thumbnails and prompt tabs OK')
}finally{await browser.close()}})().catch(e=>{console.log(e.message.slice(0,320));process.exitCode=1})
