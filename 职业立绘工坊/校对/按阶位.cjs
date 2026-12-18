const fs=require('fs');
let s=fs.readFileSync('校对/汇编.cjs','utf8');
s=s.replace('const drafts=',"const v2=JSON.parse(fs.readFileSync('校对/再绘设计.json','utf8'));const drafts=")
.replace('const sample=arr.find','const sample=v2.find(x=>x.id===r.id)||arr.find')
.replace('const shared=',"const level=['','普通出身，装备简朴，眼神和一件日常用具交代身份。场景保持私密，不加装饰性光环。','初露锋芒，以擅长的动作和一件经久使用的好装备表现本领。','已有独立风格，大胆的动作和清晰的剪影带动周围的雪、烟或衣摆。','身经百战，用独特装备和同场景的参照物，展现角色能应对的险境。','已是足以左右一场大战的名将。让远景和人群的动势呼应角色的举动，保持面部清晰。','传说中的存在。让天地、建筑或庞然巨物留下其力量的痕迹。人物动作反而可以从容。'];const shared=")
.replace('drafts.get(r.id)+shared','drafts.get(r.id)+level[r.quality]+shared')
.replace("sample?'已试绘':'文字草案'","sample?(r.id===108?'第一版':'已再绘'):'文字草案'")
.replace('本卷试绘 8 张，其余 90 份为文字草案。','7 个职业已再绘，重装骑士为第一版，另有 90 份文字草案。')
.replace("x[5]==='已试绘'","x[5]!=='文字草案'");
fs.writeFileSync('校对/汇编再绘.cjs',s);require('./汇编再绘.cjs');
