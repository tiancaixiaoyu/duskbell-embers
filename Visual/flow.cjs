const {chromium}=require('playwright-core'),assert=require('assert/strict'),{pathToFileURL}=require('url');
(async()=>{
 const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:[process.env.SOFTWARE?'--disable-webgl':'--enable-unsafe-swiftshader','--disable-crash-reporter','--disable-gpu-sandbox']});
 try{
 const p=await b.newPage({viewport:{width:1200,height:730}});p.setDefaultTimeout(10000);
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e.message)});p.on('console',m=>{if(m.type()==='error'&&!process.env.SOFTWARE)errors.push(m.text().slice(0,320))});
 const url=pathToFileURL(process.cwd()+'/地下城堡.html').href, key='dungeoncastle.local.2534',read=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key),choose=t=>p.getByText(t,{exact:true}).click(),confirm=()=>p.locator('.foot .btn').last().click();
 await p.goto(url);await choose('开始游戏');await p.getByText(/跳过序章/).click();await p.locator('#gold').click();assert.equal((await read()).stock[1],1);
 await p.locator('.menu button').first().click();await p.locator('.option').filter({hasText:'仓库'}).first().click();await confirm();
 assert.equal((await read()).built[1],1);await p.locator('[data-tab="1"]').click();await p.locator('#wood').click();let g=await read();
 assert(g.stock[8]||g.stock[9]||g.stock[3]);console.log('warehouse, gather OK',g.stock);
 await p.reload();await choose('继续游戏');assert.equal((await read()).built[1],1);assert.equal((await read()).page,1);console.log('file save OK');
 g.army={401:1};g.team={401:1};g.stock[4]=10;g.seen[4]=true;g.pack={4:9};g.built[36]=g.built[38]=1;g.page=-1;g.auto=true;
 await p.addInitScript(([k,s])=>localStorage.setItem(k,JSON.stringify(s)),[key,g]);await p.reload();await choose('继续游戏');await choose('出发');await confirm();
 assert.equal((await read()).trip.bag[4],9);console.log('expedition OK');
 await p.evaluate(()=>Math.random=()=>.04);await p.locator('.stepTo').first().click();
 g=await read();console.log('first step',g.trip.steps,g.trip.bag[4],g.trip.battle?.seq);assert.equal(g.trip.bag[4],8);
 await p.locator('.fight').waitFor();await p.locator('.fight').waitFor({state:'detached',timeout:22000});
 g=await read();assert(g.trip?.won>0);console.log('combat OK');
 if(await p.getByText('全部拾取',{exact:true}).isVisible())await choose('全部拾取');
 if(await p.locator('.foot button').first().isVisible())await p.locator('.foot button').first().click();
 await p.keyboard.press('ArrowRight');await confirm();assert.equal((await read()).trip,null);console.log('return OK');
 assert.deepEqual(errors,[]);console.log('PASS');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
