const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const p=await browser.newPage({viewport:{width:1470,height:906}});
  await p.goto(pathToFileURL('portraits/职业图鉴.html').href);
  assert.equal(await p.locator('article').count(),25);
  assert.equal(await p.locator("article img").count(),await p.locator("article a").count());
  const files=await p.evaluate(()=>[...new Set(Array.from(document.querySelectorAll('article a'),a=>a.href))]);
  assert.equal(files.length,98);
  await p.screenshot({path:'folio-routes.png'});
  await p.locator('nav a').last().click();
  assert(await p.locator('section:last-child').isVisible());
  await p.evaluate(urls=>Promise.all(urls.map(src=>{const im=new Image();im.src=src;return im.decode()})),files);
  console.log('Illustrated offline index and 98 source files verified')
 }finally{await browser.close()}
})().catch(e=>{console.log(e.message.slice(0,260));process.exitCode=1})
