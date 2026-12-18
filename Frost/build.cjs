const fs=require('node:fs');
const read=f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'');
const pictures=Object.fromEntries(['stairs','dragonRig','knightRig','partyRig','actions','fates','relics'].map(n=>[n,'data:image/png;base64,'+fs.readFileSync(n+'.png').toString('base64')]));
const js="(()=>{\n'use strict';\nconst pictures="+JSON.stringify(pictures)+';\n'+['data','game','skillfx','rig','encounter','stage','duel'].map(f=>read(f+'.js')).join('\n')+'\n})();';
new Function(js);
const h=read('screen.html').replace('/*STYLE*/',()=>read('style.css')).replace('/*CODE*/',()=>js.replace(/<\/script/gi,'<\\/script'));
fs.writeFileSync('寒霜幼龙.html',h);
console.log('Built',h.length)
