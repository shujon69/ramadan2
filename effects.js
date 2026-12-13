/* Stars, aurora and 3D tilt */
(()=>{
  // প্রথমবার রাতের আকাশ (ডার্ক) থিম; ব্যবহারকারী বদলালে সেটাই থাকবে
  if(!localStorage.theme) document.body.classList.add('dark');

  const sky=document.createElement('div');
  sky.className='fx-sky'; sky.setAttribute('aria-hidden','true');
  let stars='';
  for(let i=0;i<80;i++){
    const s=(Math.random()*1.8+.8).toFixed(1);
    stars+=`<i style="left:${Math.random()*100}%;top:${Math.random()*100}%;width:${s}px;height:${s}px;animation-duration:${2+Math.random()*4}s;animation-delay:-${Math.random()*6}s"></i>`;
  }
  sky.innerHTML=`<div class="fx-stars">${stars}</div><i class="fx-shoot"></i><i class="fx-shoot"></i><i class="fx-shoot"></i><div class="fx-aurora"><b></b><b></b><b></b><b></b></div>`;
  document.body.prepend(sky);

  if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const cards=[...document.querySelectorAll('.hero,.countdown-panel,.time-tile,.feature-card')];
  cards.forEach(c=>c.classList.add('fx-tilt'));
  const hero=document.querySelector('.hero');

  function tilt(c,px,py,max){
    c.style.setProperty('--rx',((.5-py)*max)+'deg');
    c.style.setProperty('--ry',((px-.5)*max)+'deg');
    c.style.setProperty('--mx',px*100+'%');
    c.style.setProperty('--my',py*100+'%');
    if(c===hero){c.style.setProperty('--px',(.5-px)*12+'px');c.style.setProperty('--py',(.5-py)*8+'px');}
  }
  const reset=c=>tilt(c,.5,.5,0);

  cards.forEach(c=>{
    const max=c.offsetWidth>300?10:18;
    const move=e=>{const r=c.getBoundingClientRect();tilt(c,(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height,max);};
    c.addEventListener('pointermove',move);
    c.addEventListener('pointerdown',move);
    ['pointerleave','pointerup','pointercancel'].forEach(n=>c.addEventListener(n,()=>reset(c)));
  });

  // ফোন কাত করলে উপরের দুই কার্ড নড়বে
  addEventListener('deviceorientation',e=>{
    if(e.gamma==null) return;
    const clamp=v=>Math.max(-30,Math.min(30,v))/60+.5;
    cards.slice(0,2).forEach(c=>tilt(c,clamp(e.gamma),clamp((e.beta||0)-45),10));
  });
})();

/* click: bounce, ripple and sparkles (delegated, so modal buttons work too) */
(()=>{
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  const targets='button,.btn,.feature-card,.time-tile,.tracker-item,.prayer-row,.bottom-nav a,.brand';
  const colors=['#2dd4bf','#8b5cf6','#f472b6','#fbbf24','#38bdf8'];
  const gone=(el,a)=>a.onfinish=()=>el.remove();

  document.addEventListener('click',e=>{
    const el=e.target.closest(targets);
    // label থেকে checkbox-এ যে দ্বিতীয় click আসে সেটা বাদ
    if(!el||still.matches||e.target.matches('input')) return;
    const r=el.getBoundingClientRect();
    const x=e.clientX||r.left+r.width/2, y=e.clientY||r.top+r.height/2;

    el.animate([{scale:1},{scale:.93},{scale:1.04},{scale:1}],{duration:350,easing:'ease-out'});

    const box=document.createElement('div'), wave=document.createElement('i');
    box.className='fx-ripple';
    Object.assign(box.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',borderRadius:getComputedStyle(el).borderRadius});
    const d=Math.hypot(r.width,r.height)*2;
    Object.assign(wave.style,{width:d+'px',height:d+'px',left:(x-r.left-d/2)+'px',top:(y-r.top-d/2)+'px'});
    box.append(wave); document.body.append(box);
    setTimeout(()=>box.remove(),650);

    const n=el.matches('.tasbih-tap,.feature-card')?14:8;
    for(let i=0;i<n;i++){
      const s=document.createElement('i'), c=colors[i%colors.length];
      const a=i/n*Math.PI*2, dist=30+Math.random()*30;
      s.className='fx-spark';
      Object.assign(s.style,{left:x+'px',top:y+'px',background:c,boxShadow:`0 0 8px ${c}`});
      document.body.append(s);
      gone(s,s.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${Math.cos(a)*dist}px,${Math.sin(a)*dist}px) scale(0)`,opacity:0}],{duration:550,easing:'cubic-bezier(.2,.8,.3,1)'}));
    }
  },true);
})();
