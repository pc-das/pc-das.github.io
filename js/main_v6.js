/* =========================================================
   Palash Chandra Das: v6 (index_v6.html)
   1. Mobile menu   2. Active menu link   3. Typing line   4. Figure filter
   5. Publication filters   6. Copy email   7. Back-to-top   8. Missing-image placeholders
   ========================================================= */
(function(){
  /* 1. Mobile menu */
  var toggle=document.getElementById('nav-toggle');
  function setNav(open){
    document.body.classList.toggle('nav-open',open);
    toggle.setAttribute('aria-expanded',open?'true':'false');
    toggle.setAttribute('aria-label',open?'Close menu':'Open menu');
    toggle.innerHTML=open?'<i class="bi bi-x"></i>':'<i class="bi bi-list"></i>';
  }
  toggle.addEventListener('click',function(){setNav(!document.body.classList.contains('nav-open'))});
  document.querySelectorAll('.menu a, .profile h1 a').forEach(function(a){a.addEventListener('click',function(){setNav(false)})});

  /* 2. Active menu link */
  var links=[].slice.call(document.querySelectorAll('.menu a'));
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){
      links.forEach(function(a){a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id)})}})},{rootMargin:'-40% 0px -55% 0px'});
    document.querySelectorAll('main section').forEach(function(s){io.observe(s)});
  }

  /* 3. Rotating theme in the hero heading; the matching method tag lights up.
        With reduce-motion on, the change is a soft fade (see CSS). */
  var rot=document.querySelector('.rotator');
  if(rot){  /* runs for everyone; with reduce-motion on, CSS makes it a plain fade instead of a slide */
    var words=rot.dataset.words.split('|'), wi=0, word=rot.querySelector('.word');
    var tags=document.querySelectorAll('.hero-tags li');
    function light(i){tags.forEach(function(t,k){t.classList.toggle('lit',k===i%tags.length)})}
    light(0);
    setInterval(function(){
      word.classList.add('out');
      setTimeout(function(){
        wi=(wi+1)%words.length; word.textContent=words[wi];
        word.classList.remove('out'); word.classList.add('pre');
        void word.offsetWidth; word.classList.remove('pre'); light(wi);
      },300);
    },2600);
  }

  /* 3b. Hero background slideshow: crossfade every 6.5 s with a slow zoom (zoom off when reduce-motion is on).
         Only the first photo loads with the page; the rest load after the page has finished loading. */
  var slides=[].slice.call(document.querySelectorAll('.hero-slides .hero-bg')), dotsBox=document.querySelector('.hero-dots');
  if(slides.length>1&&dotsBox){
    var si=0, timer=null;
    var dots=slides.map(function(_,k){
      var b=document.createElement('button'); b.type='button'; b.setAttribute('aria-label','Photo '+(k+1)); b.setAttribute('aria-pressed',k===0?'true':'false');
      b.addEventListener('click',function(){show(k); restart()}); dotsBox.appendChild(b); return b;
    });
    function show(k){
      var img=slides[k]; if(img.dataset.src&&!img.getAttribute('src'))img.src=img.dataset.src;
      slides[si].classList.remove('on'); void img.offsetWidth; img.classList.add('on'); si=k;
      dots.forEach(function(d,n){d.setAttribute('aria-pressed',n===k?'true':'false')});
    }
    function next(){var k=(si+1)%slides.length, img=slides[k];
      if(img.dataset.src&&!img.getAttribute('src')){img.src=img.dataset.src}
      if(img.complete&&img.naturalWidth)show(k); else img.addEventListener('load',function(){show(k)},{once:true});
    }
    function restart(){clearInterval(timer); timer=setInterval(next,6500)}
    window.addEventListener('load',function(){slides.forEach(function(im){if(im.dataset.src&&!im.getAttribute('src'))im.src=im.dataset.src})});
    restart();
  }

  /* 4. Research figure filter */
  var pfBtns=document.querySelectorAll('.pf-filters button'), pfItems=document.querySelectorAll('.pf-item');
  pfBtns.forEach(function(b){b.addEventListener('click',function(){
    pfBtns.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
    pfItems.forEach(function(it){it.hidden=!(b.dataset.pf==='all'||it.dataset.pf===b.dataset.pf)});
  })});

  /* 5. Publication filters: type (data-f) x period (data-s) */
  var typeBtns=document.querySelectorAll('.filter button[data-f]'), stageBtns=document.querySelectorAll('.filter button[data-s]');
  var groups=document.querySelectorAll('.pub-group'), count=document.getElementById('pub-count'), empty=document.getElementById('pub-empty');
  var curType='all', curStage='all';
  function applyFilters(){
    var shown=0;
    groups.forEach(function(g){
      var typeOk=curType==='all'||g.dataset.g===curType, visible=0;
      g.querySelectorAll('.pub').forEach(function(li){
        var ok=typeOk&&(curStage==='all'||li.dataset.s===curStage);
        li.hidden=!ok; if(ok)visible++;
      });
      g.hidden=visible===0; shown+=visible;
    });
    if(count)count.textContent=shown+(shown===1?' item':' items');
    if(empty)empty.hidden=shown>0;
  }
  function wire(btns,set){btns.forEach(function(b){b.addEventListener('click',function(){
    btns.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')}); set(b); applyFilters();
  })})}
  wire(typeBtns,function(b){curType=b.dataset.f});
  wire(stageBtns,function(b){curStage=b.dataset.s});

  /* 6. Copy email */
  var cb=document.getElementById('copy-email');
  if(cb)cb.addEventListener('click',function(){
    var el=document.getElementById('email'), txt=el.textContent;
    function sel(){var r=document.createRange();r.selectNodeContents(el);var s=getSelection();s.removeAllRanges();s.addRange(r);cb.textContent='Selected'}
    try{navigator.clipboard.writeText(txt).then(function(){cb.textContent='Copied'},sel)}catch(e){sel()}
    setTimeout(function(){cb.textContent='Copy'},1800);
  });

  /* 7. Back-to-top button */
  var top=document.getElementById('to-top');
  function onScroll(){top.classList.toggle('show',window.scrollY>400)}
  window.addEventListener('scroll',onScroll,{passive:true}); onScroll();

  /* 8. Missing-image placeholders: to fill a slot, save the image at the path in its src */
  function showPlaceholder(img){
    if(img.dataset.replaced)return; img.dataset.replaced='1';
    var box=document.createElement('div'); box.className='placeholder'; box.setAttribute('role','img'); box.setAttribute('aria-label',img.alt);
    box.innerHTML='<span></span><code></code>';
    box.querySelector('span').textContent=img.alt; box.querySelector('code').textContent=img.getAttribute('src');
    img.replaceWith(box);
  }
  document.querySelectorAll('.gallery img, .pf-item img, .pthumb img, .about-photo').forEach(function(img){
    if(img.complete&&img.naturalWidth===0)showPlaceholder(img);
    else img.addEventListener('error',function(){showPlaceholder(img)});
  });
})();
