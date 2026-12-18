// Recruitment retains the original per-house progression, save IDs and material costs.
const isRecruitment=r=>r.bid===ECON.worker.building_id;
function townProjects(){return available('build').filter(r=>!isRecruitment(r))}
function nextRecruitment(){return available('build').find(isRecruitment)}
function recruitment(){
 const row=nextRecruitment(),extra=ECON.worker.building_add;
 const label='<span>招募工人 <b>+'+extra+'</b></span>';
 if(!row)return button(label+'<small>'+(g.seen[8]?'工匠已达上限':'先采集石头')+'</small>',null,'recruit');
 return button(label+'<small>'+costText(costs(row,'build'))+'</small>',confirmRecruit,'recruit','aria-label="招募工人"')
}
function confirmRecruit(){
 if(g.page!==1||g.trip)return;
 const r=nextRecruitment();if(!r)return;
 show(()=>{
   const need=costs(r,'build'),extra=ECON.worker.building_add;
   const info='空闲工匠　'+free()+' → '+(free()+extra)+gap+ids(need).map(id=>'<div class="summary"><span>'+items[id].name+'</span><span class="'+(opt(g.stock,id)<need[id]?'red':'')+'">'+opt(g.stock,id)+' / '+need[id]+'</span></div>').join('');
   const accept=()=>{
     if(!transact('build',r))return notice('物资不足或本次招募已完成');
     closeAll();notice('空闲工匠 +'+extra)
   };
   const missing=ids(need).find(i=>opt(g.stock,i)<need[i]);
   const redirect=()=>{closeAll();if(missing===1)changeTo(0);else $('#wood')?.focus()};
   return ['招募工人',info,btn('取 消',back)+(missing?btn(missing===1?'前往炼金':'查看采集',redirect):btn('确认招募',accept))]
 })
}
function mainPanel(){
 const opts=[['建造','build','build',g.seen[1]],['商店','buy','shop',g.built[33]],['制作','craft','hammer',g.built[34]||g.built[37]],['训练','train','sword',g.built[38]]];
 const list=opts.filter(([,k,,ready])=>k==='build'||ready).map(([s,k,ic,ready])=>button(icon(ic)+s+(ready?'<b>›</b>':'<small>炼金后开启</small>'+icon('lock')),()=>ready?menuList(k):showBuildPath(1),ready?'':'locked'));
 return working('gold','炼金',alchemy,ECON.goldMs,'gold')+'<div class="menu">'+list.join('')+'</div>'
}
function cityPanel(){
 const plan=nextShift();
 const rows=available('staff').map(r=>{
  const n=opt(g.staff,r.id),change=d=>{put(g.staff,r.id,d);g.lastWork=d>0?r.id:0;render()};
  return stepper(r.name,n,n?()=>change(-1):null,free()?()=>change(1):null,()=>workerInfo(r),workerLabel(r,n,plan[r.id]))
 }).join('');
 return collectButton()+recruitment()+'<div class="summary">空闲工匠 <em>'+free()+' / '+population()+'</em></div>'+
  (rows?'<div class="list">'+rows+'</div><div class="summary"><small>每 '+workSeconds()+' 秒收获</small><em id="clock"></em></div>':'<p class="hint">'+(!houses()?'招募工人可增加空闲工匠。':'回主城建造农场，即可分配农夫。')+'</p>')
}
