const fs=require('fs'),read=p=>fs.readFileSync(p,'utf8').replace(/^\uFEFF/,'')
const pack=s=>s.replace(/^export \{ (.*) \};$/gm,(_,x)=>'return {'+x.replace(/(\w+) as (\w+)/g,'$2:$1')+'};')
const three='const THREE=(()=>{const core=(()=>{'+pack(read('three.core.js'))+'})();return Object.assign(core,(()=>{'+pack(read('three.module.js').replace(/^import (.*) from .*;$/m,'const $1=core;').replace(/^export .* from .*;$/m,''))+'})())})();'
const still=read('../Frost/寒霜幼龙.html');
const assets=Object.fromEntries(['stairs','dragonRig','knightRig','partyRig','relics'].map(n=>[n,'data:image/png;base64,'+fs.readFileSync('../Frost/'+n+'.png').toString('base64')]));
const training=Object.entries(assets).reduce((s,[k,v])=>s.replace(v,'@@sprite_'+k+'@@'),still);
const intro='const frostArt='+JSON.stringify(assets)+', practicePage='+JSON.stringify(training)+';\n';
const js='/*'+read('LICENSE')+'*/\n'+three+'\n;(()=>{\n'+intro+['assets','game','../Frost/skillfx','../Frost/rig','../Frost/encounter','world','surface','models','figures','land','view','cast','hud'].map(k=>read(k+'.js')).join('\n')+'\n})();'
new Function(js)
const html=read('template.html').replace(/@@style.css/,()=>read('style.css')).replace(/<script>@@assets.js[\s\S]*?<\/body>/,()=>'<script>'+js.replace(/<\/script/gi,'<\\/script')+'</script></body>')
fs.writeFileSync('地下城堡.html',html)
console.log('Built',html.length)
