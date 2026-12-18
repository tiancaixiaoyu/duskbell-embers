const careers=DB.soldier.slice().sort((a,b)=>a.quality-b.quality||a.id-b.id);
const gradeName=['全部','一阶','二阶','三阶','四阶','五阶','六阶'];
const professionMark=r=>gradeName[r.quality];
function likeness(r,cls='miniature'){
 return '<img src="unit-'+r.id+'.png" class="'+cls+'" alt="" draggable="false" decoding="async">'
}
function combatLabel(r){
 return '<i class="combatIdentity" aria-hidden="true">'+likeness(r)+'<span>'+r.name+' · '+professionMark(r)+'<small>'+r.skillname+'　'+Number(r.cd).toFixed(2)+' 秒</small></span></i>'
}
function nameplate(r){
 return '<span class="nameplate">'+likeness(r)+'<span>'+esc(r.name)+'<small>'+professionMark(r)+' · '+esc(r.skillname)+'</small></span></span>'
}
function originOf(r){
 if(r.fore)return units[r.fore].name+' 转职';
 if(r.cond_t===4)return buildings[r.cond_p]?.name+'招募';
 const site=DB.facilities.find(s=>s.type===5&&split(s.p2_type).includes(r.id));
 return site?maps[site.chapter].title+' · '+site.name:'特殊来源，训练营无法直接招募'
}
function lineage(r){
 const path=[];
 for(let u=r;u;u=units[u.fore])path.unshift(u);
 return path
}
function unitStats(r){
 const job=DB.job.find(j=>j.id===r.job).job;
 return '<div class="classRank">'+professionMark(r)+'　·　'+job+'</div>'+
 '<div class="classVitals"><span>生命 <b>'+r.hp+'</b></span><span>速度 <b>'+r.speed+'</b></span></div>'+
 '<div class="classSkill"><strong>'+esc(r.skillname)+'</strong><small>冷却 '+Number(r.cd).toFixed(2)+' 秒</small></div>'+
 '<div class="classEffect">'+([2,4,5].includes(r.skill)?'治疗':'伤害')+' '+r.p1+(r.effect?'　'+esc(r.effect)+' '+r.p2+([4,7].includes(r.skill)?' 秒':r.p3>0?'（'+r.p3+' 秒）':''):'')+'</div>'+
 '<div class="classLore">'+esc(r.introduce)+'</div>'
}
function unitInfo(r,extra=''){
 return '<div class="unitSheet">'+likeness(r,'portrait')+'<div>'+unitStats(r)+extra+'</div></div>'
}
// Portraits are public in the book. Browsing leaves the collection state unchanged.
function classPreview(u){
 return '<img src="unit-'+u.id+'.png" class="classArt" loading="lazy" decoding="async" draggable="false" alt=""><span>'+esc(u.name)+'</span>'
}
function viewPainting(start){
 let i=careers.indexOf(start);
 function turn(delta){
  i=(i+delta+careers.length)%careers.length;
  overlayNow()
 }
 show(()=>{
  const u=careers[i];
  const art='<div class="artGallery" data-showing="'+u.id+'">'+
   button('‹',()=>turn(-1),'turnPage prev','aria-label="上一张"')+
   likeness(u,'galleryPlate')+
   button('›',()=>turn(1),'turnPage next','aria-label="下一张"')+'</div>';
  return [esc(u.name)+' <small>'+professionMark(u)+'　'+(i+1)+' / '+careers.length+'</small>',art,btn('返 回',back)]
 })
}
overlay.addEventListener('keydown',e=>{
 if(!e.target.closest('.box:has(.artGallery)'))return;
 const side={ArrowLeft:'.prev',ArrowRight:'.next'}[e.key];
 if(side){e.preventDefault();e.stopPropagation();overlay.querySelector('.turnPage'+side)?.click()}
});
function recorded(r){
 return [g.trained,g.army,g.dead,g.team].some(pool=>pool?.[r.id]>0)
}
// The player can inspect a missing item without leaving the current class.
function inspectReagent(id){
 const r=items[id],craft=DB.produce.find(x=>x.id===id),sources=[];
 if(id===1)sources.push('主城炼金');
 if(craft){
  const needs=costs(craft,'craft');
  const gate=({1:items[craft.cond_p]?.name,2:sites[craft.cond_p]?.name,4:buildings[craft.cond_p]?.name})[craft.cond_t];
  const unlock=gate&&!gates(craft)?'先'+({1:'获得',2:'探索',4:'建造'})[craft.cond_t]+gate+'　':'';
  sources.push(unlock+'制作所需　'+ids(needs).map(i=>items[i].name+' × '+needs[i]).join('　'))
 }
 const jobs=DB.worker.filter(w=>w.product===id);
 for(const w of jobs)sources.push('采集　分配'+w.name);
 const shops=DB.facilities.filter(f=>f.type===3&&split(f.p2_type).includes(id));
 for(const s of shops)sources.push(maps[s.chapter].title+' · '+s.name+'　购买');
 const foes=DB.monster.filter(m=>[1,2,3,4].some(j=>m['drop'+j]===id&&m['rate'+j]>0));
 if(foes.length)sources.push('可能掉落　'+[...new Set(foes.map(m=>m.name))].join('、'));
 if(manorSites.some(s=>s.type===9&&s.p1_type===id))sources.push('领地　收取贡品');
 show(()=>[esc(r.name),'<div class="wareInfo"><div class="wareFace">'+wares.picture(r)+'</div><div class="reagentSources"><b>持有 '+opt(g.stock,id)+'</b>'+sources.map(s=>'<p>'+esc(s)+'</p>').join('')+'</div></div>',btn('返 回',back)])
}
function classBook(target){
 let current,chosen=target,grade=0;
 let section=target?treeSections.find(s=>s.roots?.includes(lineage(target)[0])):treeSections[0];
 const title=()=>'职业图鉴 <small>已收录 '+careers.filter(recorded).length+' / '+careers.length+'</small>';
 function open(u){chosen=current=u;show(detail)}
 function refresh(){dialogs.at(-1).scroll=0;overlayNow()}
 function index(){
  const views='<div class="bookViews">'+treeSections.map(s=>button(s.label,()=>{section=s;chosen=null;refresh()},'','data-book-view="'+s.id+'" aria-pressed="'+(s===section)+'"')).join('')+'</div>';
  if(section.roots)return [title(),'<div class="careerAtlas">'+views+drawCareers(section,open,chosen)+'</div>',btn('返 回',back)];
  const tabs=gradeName.map((n,i)=>button(n,()=>{grade=i;refresh()},'','data-grade="'+i+'" aria-pressed="'+(grade===i)+'"')).join('');
  const card=u=>button(classPreview(u),()=>open(u),'folioCard','data-class="'+u.id+'" data-known="'+recorded(u)+'"');
  const bands=gradeName.map((n,i)=>!i||grade&&i!==grade?'':'<section class="folioBand"><h3>'+n+'</h3><div class="folioGrid">'+careers.filter(u=>u.quality===i).map(card).join('')+'</div></section>').join('');
  return [title(),'<div class="folioIndex">'+views+'<div class="folioFilters">'+tabs+'</div>'+bands+'</div>',btn('返 回',back)]
 }
 function jump(u){current=chosen=u;refresh()}
 function detail(){
  const r=current,known=recorded(r);
  const path=lineage(r).map(u=>u===r?'<b>'+esc(u.name)+'</b>':button(esc(u.name),()=>jump(u),'passage','data-path="'+u.id+'"')).join('<i>›</i>');
  const next=careers.filter(u=>u.fore===r.id).map(u=>button(esc(u.name),()=>jump(u),'branch','data-next="'+u.id+'"')).join('');
  const mats=costs(r,'train');
  const cost=ids(mats).map(i=>button(wares.picture(items[i])+esc(items[i].name)+' × '+mats[i],()=>inspectReagent(i),'reagent','data-reagent="'+i+'" title="查看材料来源"')).join('');
  const naming='<div class="folioName"><strong>'+esc(r.name)+'</strong><small>'+(known?'已收录　持有 '+opt(g.army,r.id):'尚未收录')+'</small></div>';
  const bio='<section class="folioBio">'+naming+(known?unitStats(r):'<div class="classRank">'+professionMark(r)+' · '+esc(DB.job.find(j=>j.id===r.job).job)+'</div><div class="classLore">'+esc(r.introduce)+'</div>')+
    '<h4>转职路线</h4><div class="paths">'+path+'</div>'+
    (!r.fore?'<div class="sourceOf">'+esc(originOf(r))+'</div>':'')+
    (cost?'<h4>'+(r.fore?'转职':'招募')+'所需</h4><div class="reagents">'+cost+'</div>':'')+
    (next?'<h4>可转职为</h4><div class="branches">'+next+'</div>':'<div class="pathEnd">◆　最终职业</div>')+'</section>';
  const can=!splash&&!g.trip&&g.built[38]&&available('train').includes(r);
  const painting=button(likeness(r,'portrait')+'<span>查看大图</span>',()=>viewPainting(r),'artZoom','aria-label="放大'+esc(r.name)+'立绘"');
  return [title(),'<div class="folio unitSheet" data-current="'+r.id+'" data-known="'+known+'">'+painting+bio+'</div>',
    btn(section.roots?'返回职业树':'返回名录',back)+(can?btn(r.fore?'转职详情':'训练详情',()=>menuList('train',null,r.id,true)):'')]
 }
 show(index)
}
function troopRow(r,n,dec,inc,change){
 const info=()=>show(()=>[r.name,unitInfo(r,'<div class="classHeld">拥有 '+opt(g.army,r.id)+'　已选 '+opt(g.team,r.id)+'</div>'),
  btn('返 回',back)+btn('职业图鉴',()=>classBook(r))+btn('最大',()=>{change(opt(g.army,r.id));back()})]);
 return '<div class="step troop" data-member="'+r.id+'">'+button(nameplate(r),info,'label','aria-label="'+r.name+'详情"')+
 button('−',dec,'sign minus','aria-label="减少'+r.name+'"')+'<b>'+n+'</b>'+button('+',inc,'sign plus','aria-label="增加'+r.name+'"')+'</div>'
}
