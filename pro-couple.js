/* תוספת תצוגה בלבד: מדדים וטבעת אישורים בראש מסך הבית, מהנתונים הקיימים */
(function(){
  let last=null;
  const C=2*Math.PI*52;
  function count(el){
    const to=parseInt(el.textContent,10); if(!to||matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    const t0=performance.now(), node=el.firstChild;
    (function step(t){ const p=Math.min(1,(t-t0)/900); node.textContent=Math.round(to*(1-Math.pow(1-p,3))); if(p<1) requestAnimationFrame(step) })(t0);
  }
  function enhance(){
    const entering=last!==tab; last=tab;
    const card=document.querySelector('.night .cdrow');
    if(!card||document.querySelector('.tiles')) return;
    const keys=[...document.querySelectorAll('nav.tabs [data-tab]')];
    const key=word=>{ const b=keys.find(x=>x.textContent.includes(word)); return b?b.dataset.tab:'' };
    const late=TASKS.filter(x=>lvl(x)==='late').length;
    const tile=(to,value,label,cls)=>'<button class="'+(cls||'')+'" data-go="'+to+'"><b>'+value+'</b><span>'+label+'</span></button>';
    const sum=s=>GUESTS.filter(g=>g.status===s).reduce((a,g)=>a+g.n,0);
    const yes=yesPeople(), no=sum('no'), all=GUESTS.reduce((a,g)=>a+g.n,0), wait=Math.max(0,all-yes-no);
    const parts=[['מגיעים',yes,'var(--deep)'],['לא מגיעים',no,'#E08A6D'],['לא ענו',wait,'#D4DDDE']];
    let at=0; const arcs=parts.map((p,i)=>{ const len=p[1]/(all||1)*C; const s='<circle r="52" cx="70" cy="70" style="stroke:'+p[2]+';--i:'+i+'" stroke-dasharray="'+len.toFixed(1)+' '+C.toFixed(1)+'" stroke-dashoffset="'+(-at).toFixed(1)+'"/>'; at+=len; return s }).join('');
    (document.getElementById('hallTop')||card.closest('.night')).insertAdjacentHTML('afterend','<div class="tiles">'+
      tile(key('אישורי'),yes,'אישרו הגעה')+
      tile(key('משימות'),tDone()+'<small>/'+TASKS.length+'</small>','משימות נסגרו')+
      tile(key('משימות'),late,'באיחור',late?'warn':'')+'</div>'+
      '<button class="rsvp-d" data-go="'+key('אישורי')+'"><div class="dn-c"><svg viewBox="0 0 140 140" aria-hidden="true"><circle class="tr" r="52" cx="70" cy="70"/><g transform="rotate(-90 70 70)">'+arcs+'</g></svg><div><b>'+Math.round(GUESTS.filter(g=>g.status==='yes'||g.status==='no').length/(GUESTS.length||1)*100)+'%</b><small>ענו</small></div></div>'+
      '<ul>'+parts.map(p=>'<li><i style="background:'+p[2]+'"></i>'+p[0]+'<b>'+p[1]+'</b></li>').join('')+'</ul></button>');
    const pg=card.closest('.pg')||document.body;
    pg.classList.toggle('go',entering);
    if(entering) document.querySelectorAll('.tiles b').forEach(count);
  }
  const original=render;
  render=function(){ const out=original.apply(this,arguments); enhance(); return out };
  enhance();
})();