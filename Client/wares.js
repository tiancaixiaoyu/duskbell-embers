// Each atlas has 36 cells in row-major order. Item numbers remain the source of prices.
const wares=(()=>{
 const art=new Map();
 function sheet(file,ids){
  ids.forEach((id,index)=>art.set(id,{file,index,filter:''}))
 }
 sheet('goods',[5,8,9,10,6,7,1,2,3,4,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,100,212,213,204,1500,1501,1502,1000,2000,11005]);
 sheet('armory',[2001,2002,2004,2005,2006,2007,2008,2009,2010,2011,2048,3012,2017,2019,2021,2023,2024,2025,2026,2029,2031,2037,2039,2040,2041,2042,2044,2045,2052,2054,3076,11003,11006,3027,3079,3090]);
 sheet('treasures',[500,3001,3002,3007,3011,3013,3014,3015,3016,3018,3020,3021,3022,3024,3025,1001,3032,3029,3030,3031,3033,3042,3044,3048,3005,3050,3052,3058,3060,3065,3086,1004,1003,5000,1002,11021]);
 function variants(base,ids,filter=''){
  for(const id of ids)art.set(id,{...art.get(base),filter})
 }
 variants(12,[200,201,207,216,217],'brightness(1.2)');
 variants(22,[202,209,210],'saturate(.65)');variants(16,[206,211,214,218],'hue-rotate(54deg)');
 variants(15,[205,215],'brightness(.8)');variants(204,[203,3077],'hue-rotate(78deg)');
 variants(1502,[208,2043]);variants(20,[219,3003,3068,5005]);variants(1000,[1005,1007,3010,3034,3046,3092,3093,3094,3095,3096,3099,5001]);
 variants(1001,[1006,3026,3097,5003,5004]);variants(1002,[3000,3004,3098],'hue-rotate(180deg)');
 variants(2001,[2047],'brightness(1.45)');variants(2024,[2051,3051,3072,3084]);variants(2021,[2053,3038]);variants(2023,[2055]);variants(2019,[2056,3063]);variants(2025,[3078],'hue-rotate(180deg)');
 variants(1501,[3006,11009]);variants(3032,[3008,3009,3028,3043,3059]);variants(3016,[3017],'hue-rotate(72deg)');variants(3001,[3019,3071,11002]);
 variants(2026,[3023,3088,11000]);variants(3005,[3035,3036,3037,3049,5006,5007]);variants(3027,[3039,3040,11007]);variants(25,[3041,3045,3055]);
 variants(3030,[3047,5002]);variants(3052,[3053,3057]);variants(2008,[3054,3089]);variants(3013,[3056]);variants(3079,[3061,3067],'saturate(.25)');
 variants(5000,[3062,5008]);variants(2011,[3064,3073]);variants(3033,[3066]);variants(2029,[3069]);variants(3029,[3070]);variants(2006,[3074]);variants(2040,[3075]);
 variants(13,[3080,4000,3091],'hue-rotate(185deg) saturate(2)');variants(212,[3081,3082,3083]);variants(3007,[3085]);variants(2052,[11001]);variants(3076,[11004]);
 function find(r){
  if(art.has(r.id))return art.get(r.id);
  if(/图纸/.test(r.name))return art.get(500);
  if(/面包/.test(r.name))return art.get(4);
  if(/钥匙/.test(r.name))return art.get(1000);
  return art.get(3007)
 }
 function picture(r){
  if(r.name.endsWith('图纸')){
   const target=DB.item.find(i=>i.name===r.name.slice(0,-2));
   if(target)return picture(target)+'<span class="designSeal" title="图纸"><i class="wareArt treasures" aria-hidden="true" style="background-position:0% 0%"></i></span>'
  }
  const {file,index,filter}=find(r);
  return '<span class="wareArt '+file+'" data-item-art="'+r.id+'" role="img" aria-label="'+esc(r.name)+'" style="background-position:'+index%6*20+'% '+Math.floor(index/6)*20+'%;'+(filter?'filter:'+filter:'')+'"></span>'
 }
 const fmt=n=>n.toLocaleString('zh-CN');
 const coins=n=>'<span class="coinValue">'+icon('coin')+'<b>'+fmt(n)+'</b></span>';
 // Derive promotion uses from the same requirements as the training camp.
 const uses=new Map();
 for(const u of DB.soldier){
  if(!u.fore)continue;
  const required=costs(u,'train');
  for(const id of ids(required)){
   if(id===1)continue;
   if(!uses.has(id))uses.set(id,[]);
   uses.get(id).push({unit:u,amount:required[id]})
  }
 }
 function categories(r){
  const list=[];
  if(uses.has(r.id))list.push('career');
  if(r.info?.startsWith('【材料】'))list.push('material');
  if(r.info?.startsWith('【道具】'))list.push('consume');
  if(/^【任务(?:道具|物品)】/.test(r.info))list.push('quest');
  return list.length?list:['valuable']
 }
 function usage(r){
  const list=uses.get(r.id);
  if(!list)return '';
  return '<div class="wareUses"><strong>转职用途</strong><div>'+list.slice().sort((a,b)=>a.unit.quality-b.unit.quality).map(({unit,amount})=>
   button(esc(unit.name)+'<small>需 '+amount+' 份</small>',()=>classBook(unit),'wareRoute','data-ware-route="'+unit.id+'" title="查看'+esc(unit.name)+'的转职路线"')
  ).join('')+'</div></div>'
 }
 function shelf(rows,buy,pick,width=rows.length){
  if(!rows.length)return '<div class="center muted">'+(buy?'暂无商品':'仓库暂无其他物品。点击顶部资源可查看详情。')+'</div>';
  const heading='<div class="shelfHead"><span>'+(buy?'单件售价':'持有数量 · 出售单价')+'</span><span>持有金币 '+coins(opt(g.stock,1))+'</span></div>';
  return heading+'<div class="wareShelf" data-width="'+Math.max(3,Math.min(5,width))+'">'+rows.map(r=>{
   const n=opt(g.stock,r.id),price=buy?r.price:r.price_sales;
   const count=buy?'':'<span class="wareCount">× '+fmt(n)+'</span>';
   const amount=buy||price?coins(price):'<span class="bound">不可出售</span>';
   const a11y=r.name+(buy?'，单价 '+price+' 金币':'，持有 '+n+(price?'，出售单价 '+price+' 金币':'，不可出售'));
   return button('<span class="wareFace">'+picture(r)+count+'</span><span class="name">'+esc(r.name)+'</span>'+amount,()=>pick(r),
     'option wareTile'+(buy&&price>opt(g.stock,1)?' costly':'')+(!buy&&!n?' depleted':''),
     'data-ware="'+r.id+'" aria-label="'+esc(a11y)+'"')
  }).join('')+'</div>'
 }
 function detail(r,mode){
  const held=opt(g.stock,r.id),price=mode==='buy'?r.price:r.price_sales;
  const info='<div class="wareInfo"><div class="wareFace">'+picture(r)+'</div><div><div class="wareDesc">'+esc(r.info||r.introduce||r.name)+'</div><div>持有　'+fmt(held)+'</div>'+
   (price?'<div>'+(mode==='buy'?'购买单价':'出售单价')+'　'+coins(price)+'</div>':'')+'</div></div>';
  if(mode==='view')return info+usage(r);
  return info+'<div class="tradeLine"><span>持有 '+coins(opt(g.stock,1))+'</span><span>'+(mode==='buy'?'共需':'可得')+' '+icon('coin')+' <b data-quote="'+price+'">'+fmt(price)+'</b></span></div>'
 }
 function quote(n){
  const el=$('[data-quote]');if(el)el.textContent=fmt(+el.dataset.quote*n)
 }
 return {shelf,detail,quote,find,categories,picture}
})();
function inventoryPanel(){
 const tabs=[['all','全部'],['career','转职材料'],['material','材料'],['consume','消耗品'],['quest','任务物品'],['valuable','贵重品']];
 let selected='all';
 function choose(id){
  if(id===selected)return;
  selected=id;dialogs.at(-1).scroll=0;overlayNow();
  $('.warehouseTabs [aria-pressed=true]')?.focus({preventScroll:true})
 }
 show(()=>{
  dialogs.at(-1).dynamic=true;
  const rows=ids(g.seen).filter(i=>!barIds.has(i)&&items[i]&&!items[i].is_hide).map(i=>items[i]);
  const groups=Object.fromEntries(tabs.map(([k])=>[k,[]]));
  groups.all=rows;
  for(const r of rows)for(const k of wares.categories(r))groups[k].push(r);
  const filters=tabs.map(([id,label])=>button(label+'<small>'+groups[id].length+'</small>',()=>choose(id),'',
   'data-store-filter="'+id+'" aria-pressed="'+(selected===id)+'" aria-label="'+label+'，'+groups[id].length+' 种"')).join('');
  const content=groups[selected].length?wares.shelf(groups[selected],false,r=>inventory(r.id),rows.length):
    '<div class="warehouseEmpty">'+(selected==='all'?'仓库暂无其他物品。点击顶部资源可查看详情。':'尚未获得'+tabs.find(([id])=>id===selected)[1])+'</div>';
  return ['仓库','<div class="storeRoom" data-wide="'+(rows.length>4)+'"><div class="warehouseTabs" role="group" aria-label="物品分类">'+filters+'</div>'+content+'</div>']
 })
}
function inventory(i){
 const r=items[i];
 function sell(){
  amount(r.name,wares.detail(r,'sell'),g.stock[i],n=>{
   if(n>opt(g.stock,i))return notice('库存不足');
   minus(g.stock,i,n);gain(1,n*r.price_sales);log('出售了'+r.name+' × '+n);closeAll()
  },'出售')
 }
 show(()=>[tone(r),wares.detail(r,'view'),btn('关 闭',back)+(r.price_sales&&g.stock[i]?btn('出 售',sell):'')])
}
