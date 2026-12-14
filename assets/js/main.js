// AKC Kentsel · kütüphanesiz kaydırma ve hareket efektleri
(function(){
  const body=document.body;
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
  const $=(s,r=document)=>r.querySelector(s);
  const $$=(s,r=document)=>[...r.querySelectorAll(s)];

  // Açılış: oturumda bir kez
  const loader=$('#loader');
  function ready(){ body.classList.remove('is-loading'); body.classList.add('ready'); }
  if(!loader || reduce || sessionStorage.getItem('akcSeen')){
    if(loader) loader.parentNode.removeChild(loader);
    requestAnimationFrame(()=>requestAnimationFrame(ready));
  }else{
    sessionStorage.setItem('akcSeen','1');
    let done=false;
    const finish=()=>{
      if(done) return; done=true;
      loader.classList.add('done');
      setTimeout(ready,350);
      setTimeout(()=>{ if(loader.parentNode) loader.parentNode.removeChild(loader); },1300);
    };
    window.addEventListener('load',()=>setTimeout(finish,700));
    setTimeout(finish,3200);
  }

  // Harf harf dönen yazılar
  function splitRoll(el,text){
    el.textContent='';
    el.setAttribute('aria-label',text);
    [...text].forEach((ch,i)=>{
      const s=document.createElement('span');
      s.className='l'; s.textContent=ch; s.dataset.c=ch; s.style.setProperty('--i',i);
      s.setAttribute('aria-hidden','true');
      el.appendChild(s);
    });
  }
  $$('.roll').forEach(el=>splitRoll(el,el.textContent.trim()));

  // Giriş harfleri sırayla
  $$('.hero-word').forEach(w=>[...w.children].forEach((s,i)=>s.style.setProperty('--i',i)));

  // Kelimelere böl
  function wrapWords(el){
    const words=el.textContent.trim().split(/\s+/);
    el.textContent='';
    words.forEach((w,i)=>{
      const s=document.createElement('span'); s.className='w'; s.textContent=w; el.appendChild(s);
      if(i<words.length-1) el.appendChild(document.createTextNode(' '));
    });
  }
  function splitWords(root){
    const parts=root.querySelectorAll('.bw-first,.bw-rest');
    if(parts.length) parts.forEach(wrapWords); else wrapWords(root);
  }
  const wordBlocks=$$('[data-words]'), hlBlocks=$$('[data-hl]');
  wordBlocks.forEach(splitWords); hlBlocks.forEach(splitWords);

  // Mobil menü
  const menuBtn=$('#menuBtn'), mmenu=$('#mobileMenu');
  const menuLabel=menuBtn ? menuBtn.querySelector('.roll') : null;
  function setMenu(open){
    body.classList.toggle('menu-open',open);
    menuBtn.setAttribute('aria-expanded',String(open));
    mmenu.setAttribute('aria-hidden',String(!open));
    splitRoll(menuLabel,open?'Kapat':'Menü');
    body.style.overflow=open?'hidden':'';
  }
  if(menuBtn){
    menuBtn.addEventListener('click',()=>setMenu(!body.classList.contains('menu-open')));
    $$('a',mmenu).forEach(a=>a.addEventListener('click',()=>setMenu(false)));
    document.addEventListener('keydown',e=>{ if(e.key==='Escape' && body.classList.contains('menu-open')) setMenu(false); });
  }

  // Giriş slaytları (yavaş yakınlaşma + geçiş)
  const slides=$$('.hero-media .slide');
  if(slides.length>1 && !reduce){
    let k=0;
    setInterval(()=>{
      const prev=slides[k]; k=(k+1)%slides.length;
      slides[k].classList.add('on');
      setTimeout(()=>prev.classList.remove('on'),1600);
    },6000);
  }

  // Göründükçe beliren öğeler
  const revealEls=$$('.up,.card,.mega,.huge,.pcard');
  if('IntersectionObserver' in window && !reduce){
    const io=new IntersectionObserver(es=>es.forEach(e=>{
      if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); }
    }),{rootMargin:'0px 0px -10% 0px'});
    revealEls.forEach(el=>io.observe(el));
  }else revealEls.forEach(el=>el.classList.add('in'));

  // Kaydırmaya bağlı efektler
  const shade=$('#heroShade');
  const grows=$$('[data-grow]').map(s=>({s,fig:$('.wide-fig',s)}));
  const corners=$$('[data-corner]');
  const draw=$('#draw'), drawSvg=$('#drawSvg'), drawTitle=$('.draw-title');
  const drawPaths=drawSvg?$$('path',drawSvg):[];
  drawPaths.forEach(p=>{ p.setAttribute('pathLength','1'); p.style.strokeDasharray='1'; p.style.strokeDashoffset='1'; });
  const light=$('[data-light]');

  function frame(){
    const vh=window.innerHeight, y=window.scrollY;
    body.classList.toggle('at-hero',y<vh*.6);
    body.classList.toggle('past-hero',y>vh*.85);
    if(shade) shade.style.setProperty('--dim',(clamp(y/vh)*.75).toFixed(3));

    // Büyük yazılar: kelime kelime
    wordBlocks.forEach(el=>{
      const r=el.getBoundingClientRect();
      const t=clamp((vh*.85-r.top)/(r.height+vh*.25));
      const ws=el.querySelectorAll('.w'), n=Math.round(t*ws.length);
      ws.forEach((w,i)=>w.classList.toggle('on',i<n));
    });
    hlBlocks.forEach(el=>{
      const r=el.getBoundingClientRect();
      const t=clamp((vh*.92-r.top)/(vh*.45));
      const ws=el.querySelectorAll('.w'), n=Math.round(t*ws.length);
      ws.forEach((w,i)=>w.classList.toggle('on',i<n));
    });

    // Geniş fotoğraf kenardan kenara büyür
    grows.forEach(({s,fig})=>{
      const r=s.getBoundingClientRect();
      if(r.bottom<-50||r.top>vh+50) return;
      const g=clamp(1-r.top/(vh*.8));
      fig.style.setProperty('--g',g.toFixed(3));
      fig.style.setProperty('--py',(clamp(r.top/vh,-1,1)*-5).toFixed(2)+'%');
    });

    // Kemerli köşeler düzleşir
    corners.forEach(el=>{
      const r=el.getBoundingClientRect();
      el.style.setProperty('--c',clamp((r.top-vh*.1)/(vh*.7)).toFixed(3));
    });

    // Çizim: çizilir, büyür, içinden geçilir
    if(draw){
      const r=draw.getBoundingClientRect();
      if(r.bottom>0 && r.top<vh){
        const p=clamp(-r.top/(r.height-vh));
        const d=clamp(p/.42);
        drawPaths.forEach((path,i)=>{
          const off=clamp(d*1.25-i*.02);
          path.style.strokeDashoffset=(1-off).toFixed(3);
        });
        drawSvg.style.setProperty('--s',(.55+Math.pow(p,2.2)*4.2).toFixed(3));
        drawSvg.style.setProperty('--o',(1-clamp((p-.72)/.28)).toFixed(3));
        drawTitle.style.setProperty('--t',clamp((p-.28)/.18).toFixed(3));
        drawTitle.style.setProperty('--t2',clamp((p-.38)/.18).toFixed(3));
      }
    }

    // Koyu zeminden krem zemine
    if(light){
      const lt=light.getBoundingClientRect().top;
      body.classList.toggle('light',lt<vh*.55);
    }
  }

  if(reduce){
    wordBlocks.concat(hlBlocks).forEach(el=>el.querySelectorAll('.w').forEach(w=>w.classList.add('on')));
    drawPaths.forEach(p=>{ p.style.strokeDashoffset='0'; });
    if(drawTitle){ drawTitle.style.setProperty('--t',1); drawTitle.style.setProperty('--t2',1); }
    const simple=()=>{
      const vh=window.innerHeight;
      body.classList.toggle('past-hero',window.scrollY>vh*.85);
      body.classList.toggle('at-hero',window.scrollY<vh*.6);
      grows.forEach(({fig})=>fig.style.setProperty('--g',1));
      if(light) body.classList.toggle('light',light.getBoundingClientRect().top<vh*.55);
    };
    window.addEventListener('scroll',simple,{passive:true}); simple();
  }else{
    let tick=false;
    const run=()=>{ frame(); tick=false; };
    window.addEventListener('scroll',()=>{ if(!tick){ tick=true; requestAnimationFrame(run); } },{passive:true});
    window.addEventListener('resize',run);
    run();
  }

  // Süreç kartları: düğmeler ve sürükleme
  const steps=$('#steps');
  if(steps){
    const by=dir=>{ const c=steps.querySelector('.step'); steps.scrollBy({left:dir*(c.offsetWidth+12),behavior:'smooth'}); };
    const prevBtn=$('#stepPrev'), nextBtn=$('#stepNext');
    if(prevBtn) prevBtn.addEventListener('click',()=>by(-1));
    if(nextBtn) nextBtn.addEventListener('click',()=>by(1));
    let down=false,sx=0,sl=0;
    steps.addEventListener('pointerdown',e=>{ if(e.pointerType!=='mouse') return; down=true; sx=e.clientX; sl=steps.scrollLeft; steps.classList.add('drag'); });
    window.addEventListener('pointermove',e=>{ if(down) steps.scrollLeft=sl-(e.clientX-sx); });
    window.addEventListener('pointerup',()=>{ if(!down) return; down=false; steps.classList.remove('drag'); });
  }

  // Sayılar yukarı sayar
  const counters=$$('[data-count]');
  if('IntersectionObserver' in window && !reduce){
    const co=new IntersectionObserver(es=>es.forEach(e=>{
      if(!e.isIntersecting) return;
      const el=e.target, to=+el.dataset.count, t0=performance.now(), dur=1500;
      const step=now=>{
        const k=clamp((now-t0)/dur);
        el.textContent=Math.round(to*(1-Math.pow(1-k,3)));
        if(k<1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step); co.unobserve(el);
    }),{threshold:.6});
    counters.forEach(el=>{ el.textContent='0'; co.observe(el); });
  }

  // Form: mesajı WhatsApp'ta hazır açar
  const form=$('#contactForm');
  if(form) form.addEventListener('submit',e=>{
    e.preventDefault();
    const d=new FormData(form);
    const text=`Merhaba, ben ${d.get('name')}. Telefon: ${d.get('phone')}\n${d.get('message')}`;
    window.open('https://wa.me/905415836366?text='+encodeURIComponent(text),'_blank','noopener');
  });

  const yr=$('#year'); if(yr) yr.textContent=new Date().getFullYear();
})();
