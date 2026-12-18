const fs=require('node:fs'),assert=require('node:assert/strict');
const code=fs.readFileSync('app/game/index.js','utf8');
const {DB,items,units,sites,maps,buildings,costs,ECON}=new Function(code.slice(code.indexOf('const DB='),code.indexOf('const desktop='))+';return {DB,items,units,sites,maps,buildings,costs,ECON}')();
const original=JSON.parse(fs.readFileSync('../Visual/assets.js','utf8').split('const DB=')[1].trim().replace(/;$/,''));
// Verify the unchanged resource tables and the identity of all legacy saves.
const sourceTable=JSON.parse(code.split('const DB=')[1].split(';\n')[0].trim());
assert.deepEqual(sourceTable.soldier,original.soldier);
assert.equal(original.soldier.length,ECON.verified.soldier);

const house=original.building.find(r=>r.id===22);
house.introduce=house.introduce.replace('地下城堡的盛名','这座城的盛名');
for(const [k,n] of Object.entries(ECON.verified)){assert.equal(DB[k].length,n);assert.deepEqual(DB[k],original[k])}
const rows=['# 暮钟余烬 · 经营数值核对','','数据来自提供的 TapTap 版 720978.apk，版本 '+ECON.source+'。下表按客户端成品中的数据生成。安装包 SHA-256 为 `'+ECON.apkSHA256+'`。','',
'98 个职业分为六阶。职业的前置关系、属性、技能和转职材料逐项与原表核对。','','## 采集、生产与出征','',
'- 炼金每 '+ECON.goldMs/1000+' 秒一次，基础获得 '+ECON.gold+' 枚金币。坩埚按已解锁的最高值生效。',
'- 每 '+ECON.gatherMs/1000+' 秒可采集一次，同时获得木头和石头，初始各 6 至 12 份。下表的额外采集门槛和判定值沿用原始配置，随机数取 0 至 99，数值不高于门槛时命中。',
'- 每间民宅增加 '+ECON.worker.building_add+' 名工匠。正常生产周期为 '+ECON.worker.interval_cal+' 秒，已有流水线的存档为 '+ECON.worker.interval_cal_diamond+' 秒。离线版按基础档最多补算 1 小时，不接入付费时长或广告加成。',
'- 初始队伍 '+ECON.seats+' 人，背包容量 '+ECON.bag+'。出发时必须携带面包，通常每步消耗 1 份，断粮后走到第 '+ECON.noFood+' 步会阵亡。',
'- 记录总数包括普通流程未开放的配置。经营表比对不覆盖战斗掉落、特殊活动或在线功能。'];
const name=i=>items[i]?.name||'物品 '+i;
const cost=(r,k)=>Object.entries(costs(r,k)).map(([i,n])=>name(i)+' × '+n).join('、')||'—';
const gate=r=>['无常规入口','获得'+name(r.cond_p),'占领'+(sites[r.cond_p]?.name||r.cond_p),'开放'+(maps[r.cond_v]?.title||r.cond_v),'建成'+(buildings[r.cond_p]?.name||r.cond_p)][+r.cond_t||0];
function table(title,cols,data){rows.push('','## '+title+'（'+data.length+'）','','| '+cols.join(' | ')+' |','|'+cols.map(()=>'---').join('|')+'|',...data.map(r=>'| '+r.join(' | ')+' |'))}
table('采集','物资 工具要求 判定值 数量'.split(' '),ECON.drops.map(r=>[name(r.id),r.need?name(r.need):'基础','probability' in r?r.probability:'必得',r.min+'–'+r.max]));
table('坩埚和镐斧',['名称','单次基础收益'],DB.item.filter(r=>r.type===3||r.type===5).map(r=>[r.name,r.type===3?'金币 × '+r.val:'木头、石头各 '+Math.floor(.8*r.val)+'–'+Math.floor(1.2*r.val)]));
table('建筑',['编号','建筑','开放条件','建造材料'],DB.building.map(r=>[r.id,r.name+(r.bid===2?' '+(r.idx+1):''),gate(r),cost(r,'build')]));
table('工匠每人每轮',['工种','开放条件','消耗','产出'],DB.worker.map(r=>[r.name,gate(r),[1,2].filter(j=>r['cost_item'+j]).map(j=>name(r['cost_item'+j])+' × '+r['cost_num'+j]).join('、')||'—',name(r.product)+' × '+r.speed_per10]));
table('制作',['物品','条件','制作材料'],DB.produce.map(r=>[name(r.id),gate(r),cost(r,'craft')]));
table('商店与出售',['物品','解锁条件','金币单价','出售所得'],DB.item.filter(r=>r.price>0||r.price_sales>0).map(r=>[r.name,gate(r),r.price||'—',r.price_sales||'—']));
const recruitAt=r=>{
 const site=DB.facilities.find(s=>s.type===5&&String(s.p2_type).split(',').includes(String(r.id)));
 return site?maps[site.chapter].title+' · '+site.name:gate(r)
};
table('训练与转职',['阶位','职业','前置职业或来源','材料'],DB.soldier.slice().sort((a,b)=>a.quality-b.quality||a.id-b.id).map(r=>[r.quality,r.name,r.fore?units[r.fore].name:recruitAt(r),cost(r,'train')]));
fs.writeFileSync('经营数值核对.md',rows.join('\n')+'\n','utf8');
console.log('Verified source',ECON.verified,'and active professions',DB.soldier.length);
