const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{const browser=await chromium.launch({channel:'msedge',headless:true});try{
const p=await browser.newPage({viewport:{width:1640,height:951}});p.setDefaultTimeout(5500);
const err=[];p.on('pageerror',e=>err.push(e.message));p.on('requestfailed',v=>err.push(v.url()));
const route=JSON.parse(fs.readFileSync('校对/再绘设计.json','utf8'));
const decode=async()=>p.evaluate(()=>Promise.all([...document.querySelectorAll('main img')].map(x=>x.decode())));
await p.goto(pathToFileURL('弑神者之路.html').href);await decode();
await p.screenshot({path:'再绘对照.png',fullPage:true});
await p.click('#miniBtn');await p.mouse.move(1,1);await p.locator('#mini').screenshot({path:'头像取景.png'});await p.screenshot({path:'校对/再绘小头像.png',fullPage:true});await p.click('#miniBtn');
await p.click('#refBtn');await decode();assert.equal(await p.innerText('#refTitle'),'游戏原图');await p.click('#refBtn');await decode();
await p.click('#blind');await p.waitForSelector('body.blind');await p.click('#blind');
await p.click('#new button');for(let i=0;i<7;i++){assert.equal(await p.innerText('#title'),route[i].name);assert.equal(await p.innerText('#num'),(i+1)+' / 7');
for (const mode of [1,0,2]){
 await p.click('[data-v="'+mode+'"]');await p.locator('#art').evaluate(el=>el.decode());
 assert((await p.getAttribute('#art','src')).startsWith(['原图对照/','试绘/','再绘/'][mode]));
 if(mode===0){assert(await p.locator('#phrases').isHidden());continue}
 if(mode===2)for(const k of ['zh','prompt','mj']){await p.click('[data-k='+k+']');assert.equal(await p.inputValue('textarea'),route[i][k])}
}
await p.keyboard.press('ArrowRight')}
await p.keyboard.press('Escape');await p.click('#knight');assert.equal(await p.innerText('#title'),'重装骑士');await p.click('[data-k=prompt]');assert((await p.inputValue('textarea')).includes('armored foot'));await p.locator('#art').evaluate(el=>el.decode());await p.click('.close');
for(const [width,height] of [[1536,864],[1280,720],[1024,768],[900,505],[400,780]]){
 await p.setViewportSize({width,height});assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth),String(width));
}
await p.setViewportSize({width:2070,height:690});
await p.addStyleTag({content:'main{padding:26px 34px 25px}header,.cmd,#old,footer,.sub,#mini{display:none!important}.grid{gap:12px}.step{margin:.95vw 0 .68vw}.name{font-size:31px}.meta{font-size:20px}'});
await p.mouse.move(1,1);await decode();await p.locator('main').screenshot({path:'六阶一览.png'});
await p.goto(pathToFileURL('六阶职业提示词.html').href);
assert.equal(await p.locator('details').count(),98);
await p.fill('input','弑神者');assert.equal(await p.locator('details:visible').count(),1);await p.click('details:visible summary');assert.equal(await p.innerText('details:visible p'),route[6].zh);
assert.deepEqual(err,[]);console.log('All 21 portraits + 2 knight variants, all 21 prompt tabs, responsive sizes, 98 index entries, search OK')
}finally{await browser.close()}})().catch(e=>{console.log(e.stack.slice(0,460));process.exitCode=1})

