'use strict';
const { app,BrowserWindow,Menu,ipcMain,protocol,session,net,dialog,screen }=require('electron');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const check=app.commandLine.hasSwitch('qa-profile');
// Electron also keys the single-instance lock by userData. Never share it with the archived client.
const base=process.env.LOCALAPPDATA||app.getPath('appData'),profile=check?'QA':'Player';
const dir=path.join(base,'VesperEmbers',profile),legacy=path.join(base,'DungeonCastleDesktop',profile);
fs.mkdirSync(dir,{recursive:true});app.setPath('userData',dir);
app.setAppUserModelId('VesperEmbers.Desktop');
const home='castle://game/index.html',live=path.join(dir,'castle.json'),back=path.join(dir,'castle.bak.json');
protocol.registerSchemesAsPrivileged([{scheme:'castle',privileges:{standard:true,secure:true,supportFetchAPI:true,stream:true}}]);
let win,snapshot='',pending=null,uncommitted=false,saveError=false;
function valid(s){
 if(typeof s!=='string'||s.length>4000000)return false;
 try{const a=JSON.parse(s);return a.version===1&&a.stock&&a.zones&&Array.isArray(a.log)&&Number.isFinite(a.clock)}catch{return false}
}
function read(){
 for(const f of [live,back])try{const s=fs.readFileSync(f,'utf8');if(valid(s))return s}catch{}
 if(fs.existsSync(live)||fs.existsSync(back))return '';
 // Only import into an empty profile, after acquiring this app's lock. Never write to the old location.
 for(const name of ['castle.json','castle.bak.json']){
  let raw;
  try{raw=fs.readFileSync(path.join(legacy,name),'utf8')}catch(e){if(e.code==='ENOENT')continue;throw e}
  if(!valid(raw))continue;
  fs.writeFileSync(live,raw,{flag:'wx',flush:true});
  return raw
 }
 return ''
}
function flush(){
 clearTimeout(pending);pending=null;
 if(!uncommitted)return;
 try{
  fs.writeFileSync(live+'.tmp',snapshot,{flush:true});
  if(fs.existsSync(live)&&valid(fs.readFileSync(live,'utf8')))fs.copyFileSync(live,back);
  fs.renameSync(live+'.tmp',live);uncommitted=false;saveError=false;
 }catch(e){
  if(!saveError)dialog.showErrorBox('未能保存游戏','请检查磁盘空间，并在游戏设置中导出存档。\n'+e.message);
  saveError=true
 }
}
const isMain=e=>e.sender===win?.webContents&&e.senderFrame?.url===home;
ipcMain.on('save:read',e=>{e.returnValue=isMain(e)?snapshot:''});
ipcMain.on('save:write',(e,s)=>{
 if(!isMain(e)||s===snapshot||!valid(s))return;
 snapshot=s;uncommitted=true;if(!pending)pending=setTimeout(flush,180);
});
function fullscreen(){if(win&&!win.isDestroyed())win.setFullScreen(!win.isFullScreen())}
ipcMain.on('view:full',e=>{if(e.sender===win?.webContents)fullscreen()});
ipcMain.on('view:exit',e=>{if(isMain(e))win.close()});
function start(){
 const ses=session.defaultSession;
 ses.setPermissionRequestHandler((wc,perm,cb)=>cb(false));ses.setPermissionCheckHandler(()=>false);
 ses.webRequest.onBeforeRequest({urls:['https://*/*','http://*/*','ws://*/*','wss://*/*']},(details,cb)=>cb({cancel:true}));
 const www=path.join(__dirname,'game');
 const whitelist=new Set(fs.readdirSync(www));
 protocol.handle('castle',req=>{
  const url=new URL(req.url),file=url.pathname.slice(1);
  if(url.host!=='game'||!whitelist.has(file))return new Response('Missing',{status:404});
  return net.fetch(pathToFileURL(path.join(www,file)).href)
 });
 Menu.setApplicationMenu(null);
 const area=screen.getPrimaryDisplay().workAreaSize;
 win=new BrowserWindow({title:'暮钟余烬',backgroundColor:'#0c1014',show:false,paintWhenInitiallyHidden:true,autoHideMenuBar:true,
  width:Math.min(1600,Math.floor(area.width*.92)),height:Math.min(940,Math.floor(area.height*.91)),minWidth:900,minHeight:542,
  icon:path.join(__dirname,'icon.png'),webPreferences:{additionalArguments:app.commandLine.hasSwitch('resume-session')?['--resume-session']:[],preload:path.join(__dirname,'preload.cjs'),sandbox:true,contextIsolation:true,nodeIntegration:false,webSecurity:true,backgroundThrottling:!check,spellcheck:false,devTools:check}});
 const wc=win.webContents;
 wc.setWindowOpenHandler(()=>({action:'deny'}));
 wc.on('will-navigate',e=>e.preventDefault());
 wc.on('will-attach-webview',e=>e.preventDefault());
 wc.on('before-input-event',(e,key)=>{
  if(key.type!=='keyDown'||key.isAutoRepeat)return;
  if(key.key==='F11'||(key.alt&&key.key==='Enter')){e.preventDefault();fullscreen()}
  if(['F3','F6'].includes(key.key)){e.preventDefault();wc.send('view:hotkey',key.key)}
 });
 ses.on('will-download',(e,item)=>{
  if(!item.getURL().startsWith('blob:castle://game/')||!item.getFilename().endsWith('.json'))return e.preventDefault();
  item.setSaveDialogOptions({title:'导出游戏存档',filters:[{name:'暮钟余烬存档',extensions:['json']}],defaultPath:path.join(app.getPath('documents'),item.getFilename())})
 });
 win.once('ready-to-show',()=>{if(!check)win.show()});
 wc.on('did-fail-load',(_,code,message,url,main)=>{if(main&&code!==-3)dialog.showErrorBox('场景加载失败',message)});
 win.on('close',flush);win.on('closed',()=>{win=null});
 try{snapshot=read()}catch(e){
  dialog.showErrorBox('无法迁移游戏进度','旧版存档已保留。请检查存档目录的读写权限后重新启动。\\n'+e.message);
  win.destroy();app.quit();return
 }
 win.loadURL(home)
}
if(!app.requestSingleInstanceLock())app.quit();
else{
 app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.focus()}});
 app.on('before-quit',flush);app.on('window-all-closed',()=>app.quit());
 app.whenReady().then(start)
}
