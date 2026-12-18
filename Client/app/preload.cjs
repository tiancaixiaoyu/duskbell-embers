const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('castleClient',{
 resume:process.argv.includes('--resume-session'),
 read:()=>ipcRenderer.sendSync('save:read'),
 save:json=>ipcRenderer.send('save:write',json),
 fullscreen:()=>ipcRenderer.send('view:full'),
 exit:()=>ipcRenderer.send('view:exit'),
 keys:cb=>ipcRenderer.on('view:hotkey',(_,key)=>cb(key))
})
