// Keep the original intro milestones (9/12/17/19) for old and imported saves.
const arrival=['风雪中，你循着钟声，走进一座空城。','城门落下。石阶前，炼金阵里还留着火。'];
function prologue(){
 return '<div class="prologue" data-prologue><div class="narrator"><div class="divider">✦</div><p>'+arrival[g.intro<4?0:1]+'</p>'+button('跳过序章  ›',()=>advanceArrival(true),'skip')+'</div></div>'
}
function advanceArrival(skip=false){
 clearTimeout(timer);
 if(splash||g.trip||g.intro>=9)return;
 const finish=skip||g.intro>=4;
 intro(finish?9:4);
 if(finish)log('炼金阵仍有余火。');
 render();tickIntro()
}
function tickIntro(){
 clearTimeout(timer);
 if(g.intro>=9||g.trip||splash)return;
 timer=setTimeout(()=>{if(dialogs.length||document.hidden){tickIntro();return}advanceArrival()},g.intro<4?2400:2700)
}
function workerLabel(r,n,plan){
 const jobs=n?plan.n:1,output=items[r.product].name+' +'+r.speed_per10*jobs;
 const need=[1,2].filter(k=>r['cost_item'+k]&&jobs).map(k=>items[r['cost_item'+k]].name+' −'+r['cost_num'+k]*jobs);
 const lack=plan.shortage?'<span class="red">　缺'+items[plan.shortage].name+'</span>':'';
 return '<small class="output">'+(n?'':'每人　')+output+(need.length?'　'+need.join('　'):'')+lack+'</small>'
}
