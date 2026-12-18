const fs=require('node:fs'),assert=require('node:assert/strict'),hash=require('node:crypto');
const read=p=>fs.readFileSync(p,'utf8'), json=p=>JSON.parse(read(p));
const dir='校对/';
const v1=json(dir+'设计.json'), history=json(dir+'来源与状态.json');
const v2=json(dir+'再绘设计.json'), qa=json(dir+'再绘质检.json');
assert(qa.ok);assert.equal(v2.length,7);assert.equal(qa.assets.length,7);
const log=v2.map((r,i)=>{
 const h=history[i];assert.equal(r.id,h.id);assert.equal(r.name,h.name);
 assert(!r.prompt.includes('undefined')&&r.prompt.length>1500&&r.zh.length>120&&r.mj.includes('--ar 3:4'));
 const f=r.id+'-'+r.name+'.png', file='再绘/'+f, b=fs.readFileSync(file);
 const tech=qa.assets.find(x=>x.path.endsWith('/'+file));
 assert.equal(tech.width,1086);assert.equal(tech.height,1448);
 if(i>0)assert.equal(h.fore,v2[i-1].id);
 return {...h,file,sha256:hash.createHash('sha256').update(b).digest('hex'),usage:'第二版立绘，独立试绘，等待审阅，未写入客户端',source:'OpenAI ImageGen · 文生图，未调色和裁切',promptFile:'再绘提示词.txt',approved:false};
});
assert.equal(new Set(history.concat(log).map(r=>r.sha256)).size,15);
fs.writeFileSync(dir+'再绘来源.json',JSON.stringify(log,null,2));
v1.forEach((r,i)=>Object.assign(r,{rank:history[i].rank,skill:history[i].skill}));
const header='暮钟余烬　·　弑神者之路　/　第二版\r\n\r\n中文为复用稿。英文长版为本次实际使用的提示词。短版供 Midjourney 试画，参数是建议起点，未经外部平台实测。\r\n从一阶到六阶，先让角色学会使用武器，再让画面展现他能撼动的世界。每位角色单独成图。\r\n';
fs.writeFileSync('再绘提示词.txt','\uFEFF'+header+v2.map((u,i)=>['','0'+(i+1)+'　'+u.name+'　'+log[i].rank+'　'+log[i].skill,'中文设计稿',u.zh,'英文出图原词',u.prompt,'Midjourney 参考词',u.mj].join('\r\n\r\n')).join('\r\n\r\n──────────────────\r\n'));
let template=read(dir+'画册模板.html').split('<script>')[0]
.replace('卷一','卷一　/　再绘')
.replace('本次试绘','六阶再绘')
.replace('<button id="blind"', '<button id="refBtn" aria-pressed="false">对比游戏原图</button><button id="blind"')
.replace('<b>游戏原图</b>','<b id="refTitle">第一版</b>')
.replace('同列为同一职业','同列为同一职业　·　可切换游戏原图')
.replace('42 × 54　模拟队员栏','42 × 54　模拟队员栏')
.replace('本组提示词.txt','再绘提示词.txt')
.replace('本组出图原词','再绘出图原词')
.replace('<div class="chooser">','<div class="versions chooser" aria-label="版本"><button data-v="2">再绘</button><button data-v="1">第一版</button><button data-v="0">游戏原图</button></div><div id="phrases"><div class="chooser">')
.replace('<div class="bottom">','</div><div class="bottom">')
.replace('<button class="outline" id="swap"></button>','')
.replace('</style>','[hidden]{display:none!important}.versions{gap:24px}.versions button[aria-pressed=true]{font-weight:bold}.bottom{justify-content:flex-start;gap:24px}.versions button{color:var(--gold)}@media(max-width:1200px){.cmd{justify-content:flex-end}.cmd button{font-size:14px}}@media(max-width:1000px){.cmd{justify-content:start}}@media(max-height:750px) and (min-width:741px){article{padding:16px 24px}h2{margin:.2em 0}.chooser{margin:6px 0;padding-top:6px}.pager{padding-top:6px;margin-top:6px}.tag{margin:7px 0}textarea{height:96px}}</style>');
template=template.replace('<div class="smallrow" id="small"></div>', '<div class="smallrow" id="small"></div><div class="sub"><b>头像取景</b><i></i><em>42 × 54　保留脸和肩部</em></div><div class="smallrow" id="crop"></div>').replace('</style>',' #crop .tile{width:42px;height:54px;overflow:hidden;outline:1px solid #957546;outline-offset:-1px}#crop .tile:hover{outline:1px solid #fedda6}#crop img{position:absolute;max-width:none;height:auto;display:block;border:0} </style>');
const data=JSON.stringify({main:v2,draft:v1});
fs.writeFileSync('弑神者之路.html',template+'<script>\nconst images='+data+';\n'+read(dir+'画册切换.js')+'\n</script></html>');
console.log('Checked 7 illustrations. '+log.map(r=>r.name+' '+r.rank).join(' / '));

