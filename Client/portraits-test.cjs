const {_electron}=require('playwright-core'),path=require('node:path'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os');
const data=fs.readFileSync('../Visual/assets.js','utf8');
const db=JSON.parse(data.split('const DB=')[1].trim().replace(/;$/,''));
const compiled=fs.readFileSync('app/game/index.js','utf8');
const example=new Function(compiled.slice(compiled.indexOf('const DB='),compiled.indexOf('const desktop='))+`
g=fresh();g.started=true;g.intro=19;g.page=0;g.last=Date.now()+200000;g.stats.trip=1;g.log=['训练营建成'];
g.built={1:1,2:1,32:1,33:1,34:1,35:1,36:1,37:1,38:1,42:1};g.army={400:1,402:1,405:1};g.pack={4:8};
for(let i of [1,3,4,5,8,9,10])gain(i,40);g.music=false;g.sound=false;
for(const id of [401,300,200,101,2,500]){
 const c=costs(units[id],'train');for(let i of ids(c))gain(i,c[i])
}
return JSON.stringify(g)`)();
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'vesper-folio-'));
 const app=await _electron.launch({executablePath:path.resolve('../暮钟余烬客户端/暮钟余烬.exe'),args:['--qa-profile'],env:{...process.env,LOCALAPPDATA:dir},timeout:22000});
 try{
 const p=await app.firstWindow(),errors=[];p.setDefaultTimeout(5000);
 p.on('pageerror',e=>{console.log('ERROR',e.stack.slice(0,230));errors.push(e.message)});
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
 const size=async(x,y)=>{await app.evaluate(({BrowserWindow},[a,b])=>{let w=BrowserWindow.getAllWindows()[0];w.setContentSize(a,b);w.center();w.showInactive()},[x,y]);await p.waitForTimeout(250)};
 const click=s=>p.locator(s).first().click(),read=()=>p.evaluate(()=>JSON.parse(castleClient.read()));
 const snap=async name=>{await p.waitForTimeout(320);console.log(name);await p.screenshot({path:'folio-'+name+'.png',timeout:6500})};
 const back=()=>p.keyboard.press('Escape');
 await size(1440,810);await p.waitForSelector('#professions');await snap('cover');await click('#professions');
 const switchBook=id=>click('[data-book-view="'+id+'"]'),index=()=>switchBook('index');
 const verifyPositions=async()=>{
  const blocked=await p.evaluate(()=>{
   const nodes=[...document.querySelectorAll('.careerNode')];
   const rects=nodes.map(n=>n.getBoundingClientRect()),body=document.querySelector('.body').getBoundingClientRect();
   return nodes.filter((n,i)=>{
    const r=rects[i];return r.left<body.left||r.top<body.top||r.right>body.right||r.bottom>body.bottom||
     rects.some((q,j)=>i!==j&&r.left<q.right&&q.left<r.right&&r.top<q.bottom&&q.top<r.bottom)||
     !n.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
   }).map(n=>n.textContent)
  });
  assert.deepEqual(blocked,[])
 };
 await snap('tree');await verifyPositions();
 const verifyTrees=async()=>{
  const nodes=[],links=[];
  for(const id of ['adventurer','dragon','other']){
   await switchBook(id);await verifyPositions();
   nodes.push(...await p.locator('.careerNode').evaluateAll(xs=>xs.map(n=>[+n.dataset.class,+n.dataset.rank])));
   links.push(...await p.locator('[data-line-to]').evaluateAll(xs=>xs.map(n=>[+n.dataset.lineFrom,+n.dataset.lineTo])));
  }
  assert.deepEqual(nodes.sort(),db.soldier.map(u=>[u.id,u.quality]).sort());
  assert.deepEqual(links.sort(),db.soldier.filter(u=>u.fore).map(u=>[u.fore,u.id]).sort());
  await switchBook('adventurer')
 };
 await verifyTrees();
 await p.locator('[data-class="500"]').hover();await snap('trace');
 assert.equal(await p.locator('.careerNode.lit').count(),7);
 await click('[data-class="500"]');await snap('unseen');
 await click('[data-reagent="3064"]');await snap('source');assert.match(await p.locator('.reagentSources').innerText(),/掉落/);await back();
 await click('.artZoom');await snap('full');
 await p.keyboard.press('ArrowRight');
 assert.equal(await p.locator('.artGallery').getAttribute('data-showing'),'501');
 await click('.prev');assert.equal(await p.locator('.artGallery').getAttribute('data-showing'),'500');
 await back();await back();
 await size(900,505);await snap('tree-compact');await verifyTrees();
 await switchBook('dragon');await snap('branch-compact');
 await click('[data-class="520"]');await snap('detail-compact');await back();
 await index();await snap('names-compact');await size(1440,810);await snap('names');
 assert.equal(await p.locator('.folioIndex img').count(),98);
 const verifyBook=async unlocked=>p.evaluate(async({list,unlocked})=>{
   let n=0;
   for(const u of list){
    const card=document.querySelector('[data-class="'+u.id+'"]');
    if(!card.textContent.includes(u.name))throw Error('incorrect name '+u.id);
    card.click();
    if(document.querySelector('.folioName strong').textContent!==u.name)throw Error(u.name);
    const big=document.querySelector('.portrait');await big.decode();
    if(!big.src.endsWith('/unit-'+u.id+'.png'))throw Error('wrong art '+u.id);
    if(unlocked&&!document.querySelector('.classSkill').textContent.includes(u.skillname))throw Error(u.name);
    if(!unlocked&&document.querySelector('.classSkill'))throw Error('collection changed');
    if(!unlocked){
     for(const id of [...document.querySelectorAll('[data-reagent]')].map(b=>b.dataset.reagent)){
      document.querySelector('[data-reagent="'+id+'"]').click();
      if(!document.querySelector('.reagentSources p'))throw Error('missing material '+id);
      document.querySelector('#overlay .foot button').click()
     }
    }
    if(u.fore&&!document.querySelector('[data-path="'+u.fore+'"]'))throw Error('missing path '+u.name);
    for(const v of list.filter(o=>o.fore===u.id)){if(!document.querySelector('[data-next="'+v.id+'"]'))throw Error('lost branch '+v.id);n++}
    document.querySelector('#overlay .foot button').click()
   }
   return n
 },{list:db.soldier,unlocked});
 assert.equal(await verifyBook(false),85);
 for(let i=1;i<=6;i++){
   await click('[data-grade="'+i+'"]');assert.equal(await p.locator('.folioCard').count(),db.soldier.filter(u=>u.quality===i).length)
 }
 await back();
 const trained=Object.fromEntries(db.soldier.map(r=>[r.id,1]));
 await p.evaluate(raw=>castleClient.save(raw),JSON.stringify({...JSON.parse(example),trained}));
 await p.waitForTimeout(320);await p.reload();await click('#professions');await index();
 assert.equal(await verifyBook(true),85);await back();
 console.log('PASS 98 previews and earned portraits, 85 links');
 await p.evaluate(raw=>castleClient.save(raw),example);await p.waitForTimeout(300);await p.reload();await click('.start');
 const train=()=>p.locator('.menu button').filter({hasText:'训练'}).click();
 await train();await snap('training');
 await p.locator('.option').filter({hasText:'战士'}).first().click();await snap('promote');await back();await back();
 await click('[data-tab="-1"]');await click('[data-member="400"] .label');await snap('member');
 await p.locator('.foot button').filter({hasText:'职业图鉴'}).click();
 await click('[data-class="400"]');assert.equal(await p.locator('#overlay img').count(),1);
 let prev=400;
 for(let id of [401,300,200,101,2,500]){
    await click('[data-next="'+id+'"]');await click('.foot button:last-child');
    await p.waitForSelector('.classNeeds');
    await click('.foot button:last-child');await p.waitForTimeout(125);
    const state=await read();assert.equal(state.army[prev]||0,0);assert.equal(state.army[id],1);prev=id;
    assert.equal(await p.locator('.portrait').getAttribute('src'),'unit-'+id+'.png')
 }
 await back();await snap('collected');await back();await back();await snap('roster');
 assert.equal(await p.locator('[data-member="500"] img').getAttribute('src'),'unit-500.png');
 await p.reload();await click('#professions');await click('[data-class="401"]');
 assert.equal(await p.locator('.portrait').getAttribute('src'),'unit-401.png');
 await click('[data-next="301"]');await back();await back();
 await click('.start');await p.waitForSelector('[data-member="500"]');
 assert.deepEqual(errors,[]);console.log('PASS six promotions, crew, reload, title and compact')
 }catch(e){let p=await app.firstWindow();console.log(e.stack.slice(0,480));console.log((await p.locator('body').innerText()).slice(-300));throw e}finally{await app.close()}
})().catch(e=>{console.log(e.stack.slice(0,280));process.exitCode=1})
