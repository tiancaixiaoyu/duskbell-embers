// A separate offline contact book with direct links to every native-size PNG.
const fs=require('node:fs'),assert=require('node:assert/strict');
const db=JSON.parse(fs.readFileSync('../Visual/assets.js','utf8').split('const DB=')[1].trim().replace(/;$/,''));
const units=new Map(db.soldier.map(u=>[u.id,u]));

const leaves=db.soldier.filter(u=>!db.soldier.some(v=>v.fore===u.id));
const routes=leaves.map(u=>{const path=[];for(let r=u;r;r=units.get(r.fore))path.unshift(r);return path});
const key=route=>route.map(x=>String(x.id).padStart(3,'0')).join('-');
routes.sort((a,b)=>b.length-a.length||key(a).localeCompare(key(b)));
assert.equal(new Set(routes.flat().map(r=>r.id)).size,98);
function card(r){
 const file='units/'+r.id+'-'+r.name+'.png';
 assert(fs.existsSync('portraits/'+file));
 return '<a href="'+file+'" target="_blank" rel="noopener"><img src="'+file+'" loading="lazy" alt=""><div><strong>'+r.name+'</strong><small>'+'一二三四五六'[r.quality-1]+'阶'+'</small></div></a>'
}
const book=routes.map((path,k)=>'<section id="r'+k+'"><h2><em>'+String(k+1).padStart(2,'0')+'</em>'+path.at(-1).name+'<a href="#top">回到目录 ↑</a></h2><article>'+path.map(card).join('')+'</article></section>').join('');
const links=routes.map((p,k)=>'<a href="#r'+k+'">'+p.at(-1).name+'</a>').join('');
const style=`
*{box-sizing:border-box}html{background:#101011;color:#eedfc6;font-family:"Songti SC",SimSun,serif}
body{max-width:1620px;padding:3.2vw 4vw 5vw;margin:0 auto}
header{text-align:center}h1{font-weight:500;font-size:clamp(26px,3vw,52px);letter-spacing:.16em;margin:.25em 0 .55em;color:#f9d59c}
p{color:#c5b9ac;font-size:16px;line-height:1.6}
nav{display:flex;flex-wrap:wrap;justify-content:center;gap:9px 1.5em;padding:1.1em 0;max-width:1060px;margin:auto;border-block:1px solid #8163417a}
a{color:#dfbd88;text-decoration:none}a:hover{color:#fff4d3}
h2{font-size:22px;font-weight:500;display:flex;align-items:center;gap:1em;margin:1.7em 0 .85em;border-bottom:1px solid #7f613973;padding-bottom:.5em}
h2 a{margin-left:auto;font-size:14px}em{font:italic 20px Georgia;color:#c19a64}
article{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:clamp(9px,1vw,22px)}
article a{display:block;background:linear-gradient(145deg,#2b2722,#151410);border:1px solid #604f37;box-shadow:0 3px 9px #02020291}
article a:hover{border-color:#e5c082}
img{display:block;width:100%;aspect-ratio:.735;object-fit:cover;object-position:top}
article div{padding:12px 8px;text-align:center}
strong{font-weight:500;font-size:clamp(16px,1.45vw,23px);letter-spacing:.05em}
span,small{display:block;font-size:clamp(13px,1.03vw,16px);margin-top:5px;line-height:1.5;color:#dfd7c7}
small{font-size:13px;color:#b7a894}
@media(max-width:1000px){article{grid-template-columns:repeat(auto-fit,minmax(min(135px,42vw),1fr))}article a{max-width:230px}}
`;
fs.writeFileSync('portraits/职业图鉴.html','<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>暮钟余烬 · 职业图鉴</title><meta name="viewport" content="width=device-width, initial-scale=1"><style>'+style+'</style><body id="top"><header><h1>暮钟余烬 · 职业图鉴</h1><p>98 幅立绘　 /　六阶职业　 /　25 种最终职业<br>点击职业立绘查看原图。</p><nav>'+links+'</nav></header>'+book+'</body></html>');
console.log('Indexed',routes.length,'paths')
