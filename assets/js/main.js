// AKC Kentsel — küçük, kütüphanesiz etkileşimler
(function(){
  const body=document.body;
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Açılış: oturumda bir kez, kısa
  const loader=document.getElementById('loader');
  function ready(){
    body.classList.remove('is-loading');
    body.classList.add('ready');
  }
  if(!loader || reduce || sessionStorage.getItem('akcSeen')){
    loader && loader.remove();
    requestAnimationFrame(ready);
  }else{
    sessionStorage.setItem('akcSeen','1');
    window.addEventListener('load',()=>{
      setTimeout(()=>{
        loader.classList.add('done');
        setTimeout(ready,250);
        setTimeout(()=>loader.remove(),1200);
      },900);
    });
    // Yavaş bağlantıda takılı kalmasın
    setTimeout(()=>{ if(body.classList.contains('is-loading')){ loader.classList.add('done'); ready(); } },3500);
  }

  // Menü
  const toggle=document.getElementById('navToggle');
  const nav=document.getElementById('mainNav');
  function closeNav(){
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded','false');
    toggle.setAttribute('aria-label','Menüyü aç');
    body.style.overflow='';
  }
  toggle?.addEventListener('click',()=>{
    const open=!nav.classList.contains('open');
    nav.classList.toggle('open',open);
    toggle.setAttribute('aria-expanded',String(open));
    toggle.setAttribute('aria-label',open?'Menüyü kapat':'Menüyü aç');
    body.style.overflow=open?'hidden':'';
  });
  nav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeNav));

  // Kaydırınca menü arka planı
  const header=document.getElementById('siteHeader');
  const onScroll=()=>header.classList.toggle('scrolled',window.scrollY>40);
  onScroll();
  window.addEventListener('scroll',onScroll,{passive:true});

  // Kelime kelime belirme
  const blocks=[...document.querySelectorAll('[data-reveal-words]')];
  blocks.forEach(el=>{
    const words=el.textContent.trim().split(/\s+/);
    el.textContent='';
    words.forEach((w,i)=>{
      const s=document.createElement('span');
      s.className='w';
      s.textContent=w;
      el.appendChild(s);
      if(i<words.length-1) el.appendChild(document.createTextNode(' '));
    });
  });
  function revealWords(){
    const vh=window.innerHeight;
    blocks.forEach(el=>{
      const r=el.getBoundingClientRect();
      // Bloğun üstü ekranın %90'ına girince başlar, alt kenarı %70'e gelince tamamlanır
      const start=vh*.9, end=vh*.7;
      const t=Math.min(1,Math.max(0,(start-r.top)/(start-end+r.height)));
      const spans=el.querySelectorAll('.w');
      const n=Math.round(t*spans.length);
      spans.forEach((s,i)=>s.classList.toggle('on',i<n));
    });
  }

  // Geniş fotoğrafta hafif paralaks
  const para=[...document.querySelectorAll('[data-parallax]')];
  function parallax(){
    const vh=window.innerHeight;
    para.forEach(el=>{
      const r=el.parentElement.getBoundingClientRect();
      if(r.bottom<0||r.top>vh) return;
      const p=(r.top+r.height/2-vh/2)/vh; // -1..1
      el.style.transform=`translate3d(0,${(p*-8).toFixed(2)}%,0)`;
    });
  }

  if(reduce){
    blocks.forEach(el=>el.querySelectorAll('.w').forEach(s=>s.classList.add('on')));
  }else{
    let ticking=false;
    const tick=()=>{revealWords();parallax();ticking=false;};
    window.addEventListener('scroll',()=>{ if(!ticking){ticking=true;requestAnimationFrame(tick);} },{passive:true});
    window.addEventListener('resize',tick);
    tick();
  }

  // Aşağı kayarken belirme
  const fades=document.querySelectorAll('.fade-up');
  if('IntersectionObserver' in window && !reduce){
    const io=new IntersectionObserver(entries=>{
      entries.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
    },{rootMargin:'0px 0px -8% 0px'});
    fades.forEach(el=>io.observe(el));
  }else{
    fades.forEach(el=>el.classList.add('in'));
  }

  // Sayılar yukarı sayar
  const counters=document.querySelectorAll('[data-count]');
  if('IntersectionObserver' in window && !reduce){
    const co=new IntersectionObserver(entries=>{
      entries.forEach(e=>{
        if(!e.isIntersecting) return;
        const el=e.target, to=+el.dataset.count, t0=performance.now(), dur=1400;
        const step=now=>{
          const k=Math.min(1,Math.max(0,(now-t0)/dur));
          el.textContent=Math.round(to*(1-Math.pow(1-k,3)));
          if(k<1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
        co.unobserve(el);
      });
    },{threshold:.6});
    counters.forEach(el=>{el.textContent='0';co.observe(el);});
  }

  // Form: mesajı WhatsApp'ta hazır açar
  const form=document.getElementById('contactForm');
  form?.addEventListener('submit',e=>{
    e.preventDefault();
    const d=new FormData(form);
    const text=`Merhaba, ben ${d.get('name')}. Telefon: ${d.get('phone')}\n${d.get('message')}`;
    window.open('https://wa.me/905415836366?text='+encodeURIComponent(text),'_blank','noopener');
  });

  // Yıl
  const y=document.getElementById('year');
  if(y) y.textContent=new Date().getFullYear();
})();
