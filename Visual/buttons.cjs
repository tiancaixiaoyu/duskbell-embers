const {chromium}=require('playwright-core'),fs=require('fs'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:[process.env.SOFTWARE?'--disable-webgl':'--enable-unsafe-swiftshader','--disable-crash-reporter','--disable-gpu-sandbox']});
try{
const p=await b.newPage({viewport:{width:1440,height:850}}),errors=[];
p.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e.stack.slice(0,400))});
p.on('console',m=>{if(m.type()==='error'&&!(process.env.SOFTWARE&&/WebGL/.test(m.text())))errors.push(m.text().slice(0,210))});
p.setDefaultTimeout(24000);
const wait=t=>p.waitForTimeout(t),doJS=s=>p.evaluate(s=>window.test(s),s),snap=n=>p.screenshot({path:n+'.png'});
let html=fs.readFileSync('地下城堡.html','utf8').replace('load();render();init3();','load();render();init3();window.test=s=>eval(s);');
await p.route('**/*.html',r=>r.fulfill({body:html,contentType:'text/html'}));await p.goto('http://localhost/castle.html');
await p.evaluate(()=>Math.random=()=>.1);await p.locator('.duel-link').click();const frame=p.frameLocator('.trialPane iframe');assert.equal(await frame.locator('body').evaluate(el=>el.ownerDocument.querySelector('script').textContent.includes('@@sprite_')),false);await frame.locator('#hero0').evaluate(el=>el.ownerDocument.defaultView.Math.random=()=>.1);await frame.locator('#hero0').click();await frame.locator('#vital[data-hp="38"]').waitFor();console.log('training',await frame.locator('#vital').textContent());await p.locator('.townBack').click();assert.equal(await doJS('g.started'),false);
await p.getByText('开始游戏').click();await p.getByText(/跳过序章/).click();
await doJS('g.army={401:1,402:1,405:1};g.team={...g.army};g.skills[5]=true;g.trip={ch:1,team:{...g.team},bag:{4:4},loot:{},hp:14,steps:0,won:0};combat([13]);Math.random=()=>.1;render()');
await wait(900);await snap('story13');await p.locator('.unitAction').nth(0).click();assert.equal(await doJS('g.trip.battle.life'),38);await p.locator('.unitAction').nth(1).click();assert.equal(await doJS('g.trip.battle.life'),34);
await p.waitForFunction(()=>document.querySelector('.hp span')?.textContent==='34 / 40');await p.waitForFunction(()=>window.test('g.trip.hp')===9);await p.locator('.unitAction').nth(2).click();assert.equal(await doJS('g.trip.hp'),14); console.log('dragon, heal OK');
await doJS('g.trip.team={401:2,402:2,405:2};g.trip.hp=27;combat([11]);render()');await wait(1700);await snap('crew6');
assert.equal(await p.locator('.unitAction').count(),6);
console.log('actions',await doJS('Array.from(document.querySelectorAll(".unitAction")).map(el=>{let r=el.getBoundingClientRect();return document.elementFromPoint(r.left+r.width/2,r.top+r.height/2).closest("button")===el})'));
await p.locator('.unitAction').nth(2).click();await wait(260);await snap('shot');
console.log(await doJS('(()=>{const c=document.createElement("canvas").getContext("2d");c.canvas.width=470;let tags=new Set();for(let r of DB.soldier){const name=r.skillname;if(!battleArts.styles[name])throw Error(name);tags.add(name);for(let t of [.02,.18,.33,.48,.71,.95])battleArts.play(c,name,[60,90],[366,100],400,t)}return tags.size})()'),'skills rendered');
await doJS("g.trip.team={400:1};g.trip.hp=3;combat([1]);render()");await wait(1200);await snap('one');await p.locator('.unitAction').click();await wait(850);
const status=await doJS(`(()=>{
 const results=[];for(let id of [305,306,304]){
  g.trip.team={[id]:1};g.trip.hp=units[id].hp;combat([13]);render();manual(0);results.push(ailmentTag.textContent);
  if(id===306){const before=g.trip.battle.life;fightFrame(1.01);results.push(before-g.trip.battle.life);results.push(artMotions.some(a=>a.dot))}
 }return results
})()`);console.log('conditions',status);assert.match(status[0],/攻击减弱/);assert.match(status[1],/持续伤害/);assert(status[2]>0&&status[3]);assert.match(status[4],/眩晕/);
assert.deepEqual(errors,[]);console.log('PASS')
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
