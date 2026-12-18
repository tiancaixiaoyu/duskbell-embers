let previousSave='',checkpoint=0;
function save(){
 if(!g.started&&splash&&!previousSave)return;
 const json=JSON.stringify(g);if(previousSave===json)return;
 previousSave=json;castleClient.save(json)
}
function load(){
 try{
  const raw=castleClient.read();
  if(!raw)return;
  const data=JSON.parse(raw);if(data.version===1){g={...fresh(),...data};previousSave=raw}
 }catch{notice('本地存档未能加载，请从设置导入备份。')}
}
window.addEventListener('blur',save);
