const q=s=>document.querySelector(s), list=images.draft, versions=['原图对照','试绘','再绘'];
const path=(i,v)=>versions[v]+'/'+list[i].id+'-'+list[i].name+'.png';
const dialog=q('#zoom');
let idx=0,ver=2,reference=1,lang='zh';
function fill(){
 const base=list[idx],r=ver===2?images.main[idx]:base;
 q('#title').textContent=r.name;q('#rank').textContent=['游戏原图','第一版','再绘'][ver]+'　/　'+base.rank+'　·　'+base.skill;
 q('#art').src=q('#filelink').href=q('#original').href=path(idx,ver);q('#art').alt=r.name;
 q('#sign').textContent=ver?r.sign:'游戏当前立绘';q('#desc').textContent=ver?r.pose:'用上方职业名和下方版本按钮对照同一角色。';q('#palette').textContent=ver?r.palette:'';
 q('#phrases').hidden=q('.copy').hidden=!ver;
 q('textarea').value=ver?r[lang]:'';q('#num').textContent=idx===7?'分支对照':(idx+1)+' / 7';
 q('.copy').textContent='复制提示词';
 document.querySelectorAll('[data-k]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===lang));
 document.querySelectorAll('[data-v]').forEach(b=>{b.setAttribute('aria-pressed',+b.dataset.v===ver);b.hidden=idx===7&&+b.dataset.v===2});
}
function show(i,v){idx=i;ver=v;fill();dialog.showModal();dialog.scrollTop=0}
function draw(id,v){
 const grid=q('#'+id);grid.replaceChildren();
 list.slice(0,7).forEach((r,i)=>{
  const btn=document.createElement('button');btn.className='tile';const img='<img src="'+path(i,v)+'" alt="'+r.name+'">';
  btn.innerHTML=id==='small'?img:'<span class="pic">'+img+'</span>'+(id==='new'?'<span class="step"></span><span class="name">'+r.name+'</span><span class="meta">'+r.rank+'　·　'+r.skill+'</span>':'');
  btn.onclick=()=>show(i,v);grid.append(btn)
 });
}
const shots=[[.56,.23,2.08],[.44,.176,2.31],[.31,.21,2.15],[.49,.215,2.12],[.447,.15,2.12],[.494,.128,2.58],[.552,.106,2.5]];
shots.forEach(([x,y,z],i)=>{
 const btn=document.createElement('button'),img=new Image();btn.className='tile';img.alt=list[i].name;img.src=path(i,2);
 img.style.width=42*z+'px';img.style.left=(21-42*z*x)+'px';img.style.top=Math.min(0,18-56*z*y)+'px';
 btn.append(img);btn.onclick=()=>show(i,2);q('#crop').append(btn);
});
draw('new',2);draw('small',2);draw('olds',reference);
q('#knight').onclick=()=>show(7,1);
q('#refBtn').onclick=e=>{
 reference=1-reference;draw('olds',reference);
 q('#refTitle').textContent=reference?'第一版':'游戏原图';e.currentTarget.textContent=reference?'对比游戏原图':'对比第一版';e.currentTarget.setAttribute('aria-pressed',!reference);
 setBlind(false);setMini(false);
}
q('.close').onclick=()=>dialog.close();
function setBlind(flag){document.body.classList.toggle('blind',flag);q('#blind').setAttribute('aria-pressed',flag);q('#blind').textContent=flag?'显示名字':'隐去名字'}
function setMini(flag){document.body.classList.toggle('only',flag);q('#miniBtn').setAttribute('aria-pressed',flag);q('#miniBtn').textContent=flag?'返回对照':'查看小头像'}
q('#blind').onclick=()=>setBlind(!document.body.classList.contains('blind'));
q('#miniBtn').onclick=()=>{setBlind(false);setMini(!document.body.classList.contains('only'))};
document.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{lang=b.dataset.k;fill()});
document.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{ver=+b.dataset.v;fill()});
function turn(d){if(idx===7){idx=d===1?0:6;ver=2}else idx=(idx+d+7)%7;fill();dialog.scrollTop=0}
q('#left').onclick=()=>turn(-1);q('#right').onclick=()=>turn(1);
dialog.addEventListener('keydown',e=>{if(e.target.tagName==='TEXTAREA')return;if(e.key==='ArrowLeft')turn(-1);if(e.key==='ArrowRight')turn(1)});
q('.copy').onclick=async()=>{let done=false;try{await navigator.clipboard.writeText(q('textarea').value);done=true}catch{q('textarea').select();done=document.execCommand('copy')}q('.copy').textContent=done?'已复制':'请按 Ctrl + C'};

