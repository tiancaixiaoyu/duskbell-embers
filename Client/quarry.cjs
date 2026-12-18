// Continue the new-game UI test to the chapter-one quarry and bring four stones home.
module.exports=async function quarry({p,read,tab,ok,click,wait,coin,music,snap}){
 const assert=require('node:assert/strict');
 await tab(0);await coin(20);
 await tab(1);await wait(30200);await click('#wood');await wait(30200);await click('#wood');
 await wait(150000);await p.waitForTimeout(350);if(await p.locator(".box").isVisible())await p.keyboard.press("Escape");
 await tab(-1);
 await p.locator('.step').filter({hasText:'面包'}).locator('.label').click();
 await ok();const bag=(await read()).pack[4];assert(bag>=10);console.log('provisions',bag);
 await p.getByText('出发',{exact:true}).click();await ok();
 const g=await read(),z=g.zones[1],start=z.origin;
 const dest=+Object.keys(z.at).find(k=>z.at[k]===104);
 const queue=[[start,[]]],seen=new Set([start]);
 const directions=[['ArrowLeft',-1],['ArrowRight',1],['ArrowUp',-z.w],['ArrowDown',z.w]];
 let route;
 for(let [i,path] of queue){
   if(i===dest){route=path;break}
   for(const [key,d] of directions){
     const to=i+d;if(to<0||to>=z.w*z.h||Math.abs(to%z.w-i%z.w)>1||seen.has(to)||to!==dest&&z.at[to])continue;
     seen.add(to);queue.push([to,[...path,key]])
   }
 }
 assert(route.length<=4);
 await p.evaluate(()=>Math.random=()=>.45);
 let next=start;
 for(const k of route){
  next+=directions.find(([key])=>key===k)[1];
  if(next===dest){await click('[data-tile="'+dest+'"]');break}
  const current=(await read()).trip.roam||{x:start%z.w,y:Math.floor(start/z.w)};
  await require('./ground-click.cjs')(p,next%z.w-current.x,Math.floor(next/z.w)-current.y);
  assert.equal((await read()).trip.pos,next)
 }
 await p.getByRole('heading',{name:'采石场'}).waitFor();await ok();
 await p.locator('.fight').waitFor();await p.getByText('自动战斗',{exact:true}).click();await music('muster.mp3');
 for(let j=0;j<145;j++){
   const s=await read();if(!s.trip?.battle)break;
   const hp=await p.evaluate(()=>document.querySelector('.hp.own span')?.textContent);
   if(hp&&parseInt(hp,10)<=3)await p.locator('#bread').click({timeout:700}).catch(()=>{});
   await p.waitForTimeout(250)
 }
 await p.locator('.fight').waitFor({state:'detached'});assert((await read()).visited[104]);
 await p.waitForTimeout(260);
 if(await p.locator('.box').isVisible()&&!await p.getByText('全部拾取',{exact:true}).isVisible())await ok();
 if(await p.getByText('全部拾取',{exact:true}).isVisible())await p.getByText('全部拾取',{exact:true}).click();
 if(await p.locator('.foot .btn').first().isVisible())await p.locator('.foot .btn').first().click();
 const before=await read();
 await p.locator('.pin.owned').filter({hasText:'采石场'}).first().click();await ok();
 await p.getByText('全部拾取',{exact:true}).click();
 if((await read()).trip.loot[8]){
   const left=(await read()).trip.loot[8];console.log('full pack, make room for',left);
   await p.locator('.option').filter({hasText:'皮革'}).filter({hasText:'丢弃'}).first().click();
   if(await p.locator('#qty').isVisible())await p.locator('#qty').fill(String(left));
   await ok();await p.locator('.option').filter({hasText:'石头'}).filter({hasText:'拾取'}).first().click();
   await p.locator('.foot .btn').first().click()
  }
  const loaded=await read();assert.equal(loaded.trip.bag[8],(before.trip.bag[8]||0)+4);console.log('quarry loot',loaded.trip.bag);
 await p.locator('.mapfoot button').first().click();await ok();
 await p.getByRole('heading',{name:'回城'}).waitFor();await ok();await p.locator('#gold').waitFor();
 const home=await read();assert.equal(home.stock[8],before.stock[8]+loaded.trip.bag[8]);
 await click('.menu button');await p.locator('.option').filter({hasText:'采石场'}).first().click();await ok();
 assert((await read()).built[44]);await tab(1);
 await p.locator('.step').filter({hasText:'农夫'}).locator('.minus').click();
 await p.locator('.step').filter({hasText:'采石工'}).locator('.plus').click();
 const prev=await read();await wait(20000);const now=await read();
 assert(now.stock[8]>=prev.stock[8]+3);assert(now.stock[4]===prev.stock[4]);await snap('quarry');
 console.log('PASS quarry',route,now.stock[8]-prev.stock[8],now.staff)
}
