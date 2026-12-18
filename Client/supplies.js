// The pile and the panel button share a single saved cooldown on the gathering page.
function collectAtPile(){
 if(g.page!==1||g.trip||splash)return;
 if(!g.built[1])return showBuildPath(1);
 const wait=Math.ceil(toolCooldown('wood')/1000);
 if(wait)return notice(wait+' 秒后可再次采集');
 (g.cooldowns??={}).wood=Date.now()+ECON.gatherMs;
 const haul=gather();
 effect('mutou');render();citadel.showHaul(haul)
}
function pilePin(){
 if(!g.built[1])return '';
 return button('<span>采集<small data-wood-time></small></span>',collectAtPile,'supplySpot',
    'aria-label="采集石头和木头" title="采集石头和木头"')
}
function collectButton(){
 return btn(icon('pick')+'采集<small data-wood-time></small><i class="cool" data-cool="wood"></i>',collectAtPile,'primary','id="wood" data-time="'+ECON.gatherMs+'"')
}
function syncPile(){
 const pin=$('.supplySpot');
 if(!pin)return;
 const left=Math.ceil(toolCooldown('wood')/1000);
 if(pin.dataset.wait===String(left))return;
 pin.dataset.wait=String(left);
 for(const el of document.querySelectorAll('[data-wood-time]'))el.textContent=left?' '+left+'s':'';
 pin.classList.toggle('resting',left>0);
 pin.title=left?left+' 秒后可再次采集':'采集石头和木头';
 const guide=$('.nextAction[data-gather] span');
 if(guide)guide.textContent=left?'采集还需 '+left+' 秒　可先炼金':guide.dataset.ready
}
