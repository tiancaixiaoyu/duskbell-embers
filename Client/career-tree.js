// Child order and stage come from the first game's soldier table.
const treeSections=[
 {label:'冒险者',id:'adventurer',roots:[units[400]]},
 {label:'龙裔',id:'dragon',roots:[units[408]]},
 {label:'其他职业',id:'other',roots:careers.filter(r=>!r.fore&&![400,408].includes(r.id))},
 {label:'阶位名录',id:'index'}
];
function drawCareers(section,open,chosen){
 const rows=section.id==='adventurer'?7:6;
 const columns=[],links=[],nodes=[];
 const selected=new Set(chosen?lineage(chosen).map(u=>u.id):[]);
 // Allocate a column per terminal profession. A parent spans all of its descendants.
 function place(unit){
  const start=columns.length;
  const children=careers.filter(u=>u.fore===unit.id).map(place);
  if(!children.length)columns.push(unit);
  const x=(columns.length+start)/2*100;
  const y=(6-(unit.id===400?0:unit.quality)+.5)*100;
  const hot=selected.has(unit.id);
  for(const child of children){
   const mid=(y+child.y)/2;
   links.push('<path class="'+(selected.has(child.unit.id)?'lit':'')+'" data-line-from="'+unit.id+'" data-line-to="'+child.unit.id+'" d="M'+x+' '+(y-17)+' C'+x+' '+mid+' '+child.x+' '+mid+' '+child.x+' '+(child.y+17)+'"/>')
  }
  const n={unit,x,y,hot,end:!children.length};nodes.push(n);return n
 }
 section.roots.forEach(place);
 const w=columns.length*100,h=rows*100;
 const labels=Array.from({length:rows},(_,i)=>'<span>'+(i<6?gradeName[6-i]:'起点')+'</span>').join('');
 const cards=nodes.map(({unit:u,x,y,hot,end})=>{
  const cls='careerNode'+(hot?' lit':'')+(end?' terminal':'')+(!u.fore?' root':'')+([400,408].includes(u.id)?' central':'');
  const attrs='data-class="'+u.id+'" data-known="'+recorded(u)+'" data-rank="'+u.quality+'" style="left:'+x/w*100+'%;top:'+y/h*100+'%" aria-label="'+esc(u.name)+' · '+professionMark(u)+'"';
  return button('<span>'+esc(u.name)+'</span>',()=>open(u),cls,attrs)
 }).join('');
 return '<div class="treePanel" data-tree="'+section.id+'" style="--levels:'+rows+';--lanes:'+columns.length+'">'+
 '<div class="rankKey">'+labels+'</div><div class="treeCanvas" data-chosen="'+(chosen?.id||'')+'">'+
 '<svg viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none" aria-hidden="true">'+links.join('')+'</svg>'+cards+'</div></div>'
}
function traceCareer(canvas,id){
 if(!canvas||canvas.dataset.traced===String(id))return;
 canvas.dataset.traced=String(id);
 const chain=new Set(units[id]?lineage(units[id]).map(u=>u.id):[]);
 for(const n of canvas.querySelectorAll('[data-class],[data-line-to]')){
  n.classList.toggle('lit',chain.has(+(n.dataset.class||n.dataset.lineTo)))
 }
}
for(const eventName of ['pointerover','focusin','pointerout','focusout'])overlay.addEventListener(eventName,e=>{
 const n=e.target.closest('.careerNode');
 if(!n||n.contains(e.relatedTarget)||eventName==='focusin'&&!n.matches(':focus-visible'))return;
 const c=n.parentElement;
 if(c?.isConnected)traceCareer(c,eventName.endsWith('out')?c.dataset.chosen:n.dataset.class)
});
