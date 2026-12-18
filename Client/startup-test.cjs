// Optional regression test with the previous archived executable, isolated from real player saves.
const {_electron}=require('playwright-core');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'vesper-QA-'));
 const exe=n=>path.resolve('..',n+'客户端',n+'.exe');
 const launch=name=>_electron.launch({executablePath:exe(name),args:['--qa-profile'],env:{...process.env,LOCALAPPDATA:dir},timeout:12000});
 const prev=await launch('地下城堡');
 let next;
 try{
  const oldWindow=await prev.firstWindow();
  const legacy=path.join(dir,'DungeonCastleDesktop','QA');
  assert.equal(await prev.evaluate(({app})=>app.getPath('userData')),legacy);
  await oldWindow.locator('.start').waitFor();
  console.log('Old active:',await oldWindow.title());
  const data={version:1,started:true,intro:12,page:0,clock:Date.now(),stock:{1:427},zones:{},log:['测试进度']};
  const raw=JSON.stringify(data);
  fs.writeFileSync(path.join(legacy,'castle.json'),raw,{flag:'wx'});
  try{
   next=await launch('暮钟余烬');
   const win=await next.firstWindow();
   await win.locator('.start').waitFor({timeout:5000});
   console.log('New window:',await win.title(),await win.locator('.start').textContent());
   assert.equal(await win.title(),'暮钟余烬');
   const loaded=await win.evaluate(()=>JSON.parse(castleClient.read()));
   assert.equal(loaded.stock[1],427);
   assert.equal(loaded.started,true);
   const dest=await next.evaluate(({app})=>app.getPath('userData'));
   assert.notEqual(dest,legacy);
   assert.equal(JSON.parse(fs.readFileSync(path.join(dest,'castle.json'),'utf8')).stock[1],427);
   await next.close();next=null;
   const newer=JSON.stringify({...data,stock:{1:511}});
   fs.writeFileSync(path.join(dest,'castle.json'),newer);
   next=await launch('暮钟余烬');
   const reopened=await next.firstWindow();
   await reopened.locator('.start').waitFor({timeout:5000});
   assert.equal(await reopened.evaluate(()=>JSON.parse(castleClient.read()).stock[1]),511);
   assert.equal(fs.readFileSync(path.join(legacy,'castle.json'),'utf8'),raw);
   console.log('Parallel startup and one-time save copy OK')
  }catch(e){
   console.log('Old still active:',await oldWindow.title(), 'focused:',await prev.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows()[0].isFocused()));
   throw e
  }
 }finally{if(next)await next.close();await prev.close()}
})().catch(e=>{console.log(e.message.slice(0,310));process.exitCode=1})
