const fs=require('fs'),assert=require('node:assert/strict');
const db=JSON.parse(fs.readFileSync('../Visual/assets.js','utf8').split('const DB=')[1].trim().replace(/;$/,''));
const arr=JSON.parse(fs.readFileSync('校对/设计.json','utf8'));
const v2=JSON.parse(fs.readFileSync('校对/再绘设计.json','utf8'));const drafts=new Map(fs.readFileSync('校对/文字草案.txt','utf8').trim().split(/\r?\n/).map(ln=>{const [id,s]=ln.split('|');return [+id,s]}));
const roster=db.soldier.slice().sort((a,b)=>a.quality-b.quality||a.id-b.id);
const level=['','普通出身，装备简朴，眼神和一件日常用具交代身份。场景保持私密，不加装饰性光环。','初露锋芒，以擅长的动作和一件经久使用的好装备表现本领。','已有独立风格，大胆的动作和清晰的剪影带动周围的雪、烟或衣摆。','身经百战，用独特装备和同场景的参照物，展现角色能应对的险境。','已是足以左右一场大战的名将。让远景和人群的动势呼应角色的举动，保持面部清晰。','传说中的存在。让天地、建筑或庞然巨物留下其力量的痕迹。人物动作反而可以从容。'];const shared="3:4 竖幅，单人叙事立绘。暮钟余烬的世界，北方晚期中世纪的真实材质，暗黑写实油画，薄涂暗部，干笔刮出的高光。大块明暗，有重量的姿态，可信的人体，头部和职业标志物都放在画面上半部。缩小成头像仍能辨认。画满整幅，画内没有文字、边框、界面或水印。";
assert.equal(drafts.size,90);assert.equal(roster.length,98);
const q=s=>'"'+String(s).replace(/"/g,'""')+'"';
const rows=roster.map(r=>{
 const sample=v2.find(x=>x.id===r.id)||arr.find(x=>x.id===r.id);if(!sample)assert(drafts.get(r.id),r.name);
 const route=[];for(let u=r;u;u=db.soldier.find(x=>x.id===u.fore))route.unshift(u.name);
 const prompt=sample?sample.zh:r.name+'，'+drafts.get(r.id)+level[r.quality]+shared;
 return [r.id,r.name,'一二三四五六'[r.quality-1]+'阶',r.skillname,route.join(' → '),sample?(r.id===108?'第一版':'已再绘'):'文字草案',prompt];
});
assert.equal(new Set(rows.map(r=>r[6])).size,98);
fs.writeFileSync('六阶职业提示词.csv','\ufeff'+[['编号','职业','阶位','技能','转职路线','状态','中文提示词'],...rows].map(r=>r.map(q).join(',')).join('\r\n'));
const listing=rows.map(r=>'<details><summary><small>'+r[2]+'</small>　'+r[1]+'　·　'+r[3]+'<span>'+r[5]+'</span></summary><aside>'+r[4]+'</aside><p>'+r[6]+'</p><button>复制中文提示词</button></details>').join('');
fs.writeFileSync('六阶职业提示词.html',`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>暮钟余烬 · 职业提示词</title><style>body{background:#101111;color:#e8d9c1;margin:30px auto;max-width:870px;padding:0 18px;font:17px/1.8 SimSun,serif}h1{letter-spacing:.14em;font-weight:400;margin:12px 0}a,small,aside{color:#ccab76}aside{font-size:.9em}details{border-top:1px solid #87674480;padding:12px 4px}details[open]{background:#241f19;padding:14px}summary,button{cursor:pointer}summary:hover{color:white}span{float:right;font-size:13px;color:#b7aa97}button,input{color:#e7c58c;font:16px/1.5 SimSun;background:#25201b;border:1px solid #856944;padding:7px 15px}nav{display:flex;align-items:center;gap:16px;position:sticky;top:0;padding:16px 0;background:#101111}input{flex:1;min-width:0}p{font:16px/1.9 Microsoft YaHei,sans-serif}</style>
<a href="弑神者之路.html">‹　返回画册</a><h1>六阶职业提示词</h1>7 个职业已再绘，重装骑士为第一版，另有 90 份文字草案。展开职业即可复制。
<nav><input aria-label="搜索职业或技能" placeholder="搜索职业、技能或阶位"><small id="num">98 个职业</small></nav>
`+listing+`<script>const ds=[...document.querySelectorAll('details')];document.querySelector('input').oninput=e=>{let n=0;for(const d of ds){d.hidden=!d.querySelector('summary').textContent.includes(e.target.value.trim());if(!d.hidden)n++}document.querySelector('#num').textContent=n+' 个职业'};for(const btn of document.querySelectorAll('button'))btn.onclick=async()=>{const p=btn.previousElementSibling;try{await navigator.clipboard.writeText(p.textContent);btn.textContent='已复制'}catch{getSelection().selectAllChildren(p);btn.textContent='按 Ctrl + C 复制'}}</script></html>`);
console.log('98 / 98 unique briefs, '+rows.filter(x=>x[5]!=='文字草案').length+' painted')
