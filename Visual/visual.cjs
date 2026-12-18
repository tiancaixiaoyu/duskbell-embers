const fs=require('fs'),{pathToFileURL}=require('url'),{chromium}=require('playwright-core');
(async()=>{let b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader','--disable-crash-reporter','--disable-gpu-sandbox']});
try{
 const p=await b.newPage({viewport:{width:1280,height:768}});p.setDefaultTimeout(8000);
 p.on('pageerror',e=>console.log('ERROR',e.stack));p.on('console',m=>{if(['error','warning'].includes(m.type()))console.log(m.text().slice(0,990))});
 const wait=ms=>p.waitForTimeout(ms),snap=async name=>{await wait(800);await p.screenshot({path:name+'.png'});console.log(name)};
 let file=process.cwd()+'/地下城堡.html';let html=fs.readFileSync(file,'utf8').replace('load();render();init3();','load();render();init3();window.doAction=src=>eval(src);');
 await p.route('**/*.html',route=>route.fulfill({body:html,contentType:'text/html'}));await p.goto('http://localhost/castle.html');
 const run=s=>p.evaluate(s=>window.doAction(s),s);
 await snap('title');console.log(await run('[engine?.info.render.calls,engine?.info.render.triangles,mode,clock3]'));
 await p.getByText('开始游戏').click();await p.getByText(/跳过序章/).click();await p.locator('#gold').click();await snap('first');
 await run('g.built={1:1,2:1,3:1,32:1,33:1,34:1,35:1,36:1,37:1,38:1};g.staff={1:2,2:1,3:1,4:1};g.army={401:1,402:1,405:1};g.team={...g.army};[1,3,4,8,9,1051].forEach(k=>gain(k,20));g.pack={4:9};log("磨坊建成了。");render()');
 await wait(2100);await snap('town');await p.locator('[data-tab="1"]').click();await snap('city');await run("g.lastWork=4;render()");await snap('axe');await run("g.lastWork=3;render()");await snap('pick');
 await p.locator('[data-tab="-1"]').click();await snap('pub');
 await p.getByText('出发',{exact:true}).click();await p.locator('.foot .btn').last().click();await snap('map');
 await run('combat([1]);render()');await snap('battle');
 await run('combat([13]);render()');await snap('dragon');await run('g.trip.battle.rows=[401,402,405,401,402,405];combat([13]);g.trip.battle.rows=[401,402,405,401,402,405];g.trip.battle.cool=[2,2,2,2,2,2];render()');await snap('six');
 await run('finish();render()');await p.setViewportSize({width:390,height:844});await snap('mobile');
 console.log(await run('[engine?.info.memory,clock3]'))
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
