(()=>{'use strict';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
document.querySelectorAll('.review-carousel').forEach(grid=>{
  const cards=Array.from(grid.children);
  const status=grid.previousElementSibling&&grid.previousElementSibling.matches('.review-carousel-status')?grid.previousElementSibling:null;
  if(!cards.length) return;
  cards.forEach(card=>{
    const category=card.querySelector('.fd-testimonial-category,.review-cat')?card.querySelector('.fd-testimonial-category,.review-cat').textContent.trim():'';
    const title=card.querySelector('.fd-review-title,.review-title');
    if(category&&title&&category===title.textContent.trim()) card.classList.add('is-duplicate-role');
  });
  const visible=()=> (window.innerWidth>=821?3:1);
  if(!grid.classList.contains('track-ready')){
    const wrap=document.createElement('div'); wrap.className='review-track';
    while(grid.firstChild) wrap.appendChild(grid.firstChild);
    grid.appendChild(wrap);
    grid.classList.add('track-ready');
  }
  const wrap=grid.querySelector('.review-track');

  // Keep the carousel box the height of the cards currently shown.
  // Without this the track is as tall as the LONGEST review, so shorter quotes
  // leave a large empty band underneath — very obvious on phones.
  const fitHeight=()=>{
    if(!wrap) return;
    const v=visible();
    const shown=cards.slice(index, index+v).filter(Boolean);
    if(!shown.length){ wrap.style.height=''; return; }
    let max=0;
    shown.forEach(c=>{
      const prev=c.style.height;
      c.style.height='auto';
      max=Math.max(max, c.getBoundingClientRect().height);
      c.style.height=prev;
    });
    if(max>0) wrap.style.height=Math.round(max)+'px';
  };

  let index=0,timer=null;
  const show=()=>{
    if(!wrap) return;
    const v=visible(); const max=Math.max(0,cards.length-v);
    index=Math.min(index,max); const i=index;
    const step=cards.length>1 ? cards[1].getBoundingClientRect().left-cards[0].getBoundingClientRect().left : 0;
    wrap.style.transform='translateX(-'+(i*step)+'px)';
    if(status){ const a=Math.min(i+1,cards.length), b=Math.min(i+v,cards.length); status.textContent=a+' - '+b+' of '+cards.length; }
    fitHeight();
  };

  // Dwell: 1.5s keeps the desktop row scannable. On a phone one quote needs
  // several seconds to read, so advancing that fast cuts people off mid-sentence.
  const dwell=()=> (window.innerWidth>=821 ? 6000 : 8000);

  const stop=()=>{ if(timer){clearInterval(timer); timer=null;} };
  const start=()=>{ stop(); if(reduced.matches||grid.matches(':hover')||grid.contains(document.activeElement)||controls.contains(document.activeElement)||nav.contains(document.activeElement)) return; timer=setInterval(()=>{ index=index>=Math.max(0,cards.length-visible())?0:index+1; update(); },dwell()); };
  const stage=document.createElement('div'); stage.className='review-stage';
  grid.parentNode.insertBefore(stage,grid);
  const band=document.createElement('div'); band.className='review-band'; band.appendChild(grid);
  const controls=document.createElement('div'); controls.className='review-controls';
  controls.innerHTML='<span class="review-count" aria-live="polite"></span>';
  const nav=document.createElement('div'); nav.className='review-nav';
  nav.innerHTML='<button type="button" aria-label="Previous testimonials">&#8592;</button><button type="button" aria-label="Next testimonials">&#8594;</button>';
  band.appendChild(nav); stage.appendChild(band); stage.appendChild(controls);
  const count=controls.querySelector('.review-count');
  const originalShow=show;
  const update=()=>{ originalShow(); const end=Math.min(index+visible(),cards.length); count.textContent=(end===index+1 ? String(end) : (index+1)+'–'+end)+' / '+cards.length; };
  controls.querySelectorAll('button').forEach((button,n)=>button.addEventListener('click',()=>{ stop(); const max=Math.max(0,cards.length-visible()); index=n===0?(index<=0?max:index-1):(index>=max?0:index+1); update(); }));
  nav.querySelectorAll('button').forEach((button,n)=>button.addEventListener('click',()=>{ stop(); const max=Math.max(0,cards.length-visible()); index=n===0?(index<=0?max:index-1):(index>=max?0:index+1); update(); }));
  controls.addEventListener('mouseenter',stop); controls.addEventListener('mouseleave',start); controls.addEventListener('focusin',stop); controls.addEventListener('focusout',()=>setTimeout(start,0));
  nav.addEventListener('mouseenter',stop); nav.addEventListener('mouseleave',start); nav.addEventListener('focusin',stop); nav.addEventListener('focusout',()=>setTimeout(start,0));
  grid.classList.add('is-active');
  update(); start();

  // Re-measure once fonts/images settle so the fitted height is accurate.
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(fitHeight).catch(()=>{});
  window.addEventListener('load',fitHeight,{once:true});

  grid.addEventListener('mouseenter',stop);
  grid.addEventListener('mouseleave',()=>setTimeout(start,0));
  grid.addEventListener('focusin',stop);
  grid.addEventListener('focusout',()=>setTimeout(start,0));
  window.addEventListener('resize',()=>{ index=0; update(); start(); });
  reduced.addEventListener('change',e=>{ if(e.matches){ stop(); if(wrap)wrap.style.transform='translateX(0)'; show(); } else start(); });
})})();