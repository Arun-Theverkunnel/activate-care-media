(function(){
  if (window.__acMotion) return; window.__acMotion = true;
  var D=document, W=window;
  var reduce = W.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = W.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches;
  var watch = [], io = null;
  function $$(s,r){ return Array.prototype.slice.call((r||D).querySelectorAll(s)); }
  function fire(el){ watch.forEach(function(w){ if (w.el === el && !w.done) { w.done = true; if (io) io.unobserve(el); w.fn(); } }); }
  function onView(el, fn){ watch.push({el:el, fn:fn, done:false}); if (io) io.observe(el); }
  function sweep(){ watch.forEach(function(w){ if (!w.done && w.el.getBoundingClientRect().top < innerHeight * 0.98) fire(w.el); }); }
  if ('IntersectionObserver' in W) io = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting) fire(e.target); }); }, {rootMargin:'0px 0px -8% 0px', threshold:0.05});

  function split(el){
    if (!el || el.classList.contains('ac-split')) return [];
    var out = [];
    (function walk(node){
      Array.prototype.slice.call(node.childNodes).forEach(function(n){
        if (n.nodeType === 3) {
          var parts = n.textContent.split(/(\s+)/), frag = D.createDocumentFragment();
          parts.forEach(function(p){
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(D.createTextNode(' ')); return; }
            var w = D.createElement('span'); w.className='ac-w';
            var wi = D.createElement('span'); wi.className='ac-wi'; wi.textContent = p;
            w.appendChild(wi); frag.appendChild(w); out.push(wi);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
      });
    })(el);
    el.classList.add('ac-split');
    return out;
  }


  function start(){
    var g = W.gsap, ST = W.ScrollTrigger;
    if (ST) { ST.getAll().forEach(function(t){ if (t.animation) t.animation.progress(1); t.kill(); }); g.registerPlugin(ST); }
    var vid = D.querySelector('.ac-hx > .w-background-video');
    if (vid) {
      g.fromTo(vid, {clipPath:'inset(5% 5% 5% 5% round 28px)'}, {clipPath:'inset(0% 0% 0% 0% round 0px)', duration:1.4, ease:'power4.inOut', clearProps:'clipPath'});
      var v = vid.querySelector('video');
      if (v) {
      }
    }
    var title = D.querySelector('.ac-hx-title');
    if (title) {
      var hl = title.querySelector('.ac-hx-hl');
      if (hl && !(hl.previousSibling && hl.previousSibling.nodeName === 'BR')) title.insertBefore(D.createElement('br'), hl);
      var tw = split(title);
      var bits = $$('.ac-hx-pill:not(.ac-pill-live), .ac-hx-lead, .ac-hx-actions > *, .ac-hx-stat');
      g.set(tw, {yPercent:115, rotateX:-75, transformOrigin:'50% 100%', filter:'blur(6px)'}); g.set(bits, {autoAlpha:0, y:24});
      onView(title, function(){
        g.to(tw, {yPercent:0, rotateX:0, filter:'blur(0px)', duration:1.2, ease:'expo.out', stagger:.07, delay:.2, clearProps:'filter'});
        g.to(bits, {autoAlpha:1, y:0, duration:.8, ease:'power3.out', stagger:.08, delay:.4});
      });
    }
    $$('.ac-section-head h2, .ac-why-grid h2, .ac-housing-head h2, .ac-cta-box h2, .ac-pagehead-inner h1').forEach(function(h){
      var w = split(h); if (!w.length) return;
      g.set(w, {yPercent:115, rotateX:-75, transformOrigin:'50% 100%', filter:'blur(6px)'});
      onView(h, function(){ g.to(w, {yPercent:0, rotateX:0, filter:'blur(0px)', duration:1.1, ease:'expo.out', stagger:.06, clearProps:'filter', onComplete:function(){ h.classList.add('ac-h-in'); }}); });
    });
    ['.ac-quick-grid','.ac-trust-grid','.ac-service-grid','.ac-step-grid','.ac-incl-grid','.ac-home-grid','.ac-quotes','.ac-faqlist','.ac-req-grid','.ac-contact-info'].forEach(function(sel){
      $$(sel).forEach(function(grid){
        var kids = Array.prototype.slice.call(grid.children); if (!kids.length) return;
        g.set(kids, {autoAlpha:0, y:40});
        onView(grid, function(){ g.to(kids, {autoAlpha:1, y:0, duration:.9, ease:'power3.out', stagger:.1, clearProps:'transform'}); });
      });
    });
    $$('.ac-section-head > *:not(h2), .ac-why-grid > div > *:not(h2), .ac-housing-headcopy > *:not(h2), .ac-housing-head > .ac-btn, .ac-cta-box > *:not(h2), .ac-form-card, .ac-pagehead-inner > *:not(h1), .ac-quick-head').forEach(function(el){
      g.set(el, {autoAlpha:0, y:24});
      onView(el, function(){ g.to(el, {autoAlpha:1, y:0, duration:.8, ease:'power3.out', clearProps:'transform'}); });
    });
    $$('.ac-svc-img').forEach(function(im){
      g.set(im, {clipPath:'inset(0% 0% 100% 0%)'});
      onView(im, function(){ g.to(im, {clipPath:'inset(0% 0% 0% 0%)', duration:1.1, ease:'power4.inOut', delay:.15, clearProps:'clipPath'}); });
    });
    if (fine) {
      var s = D.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js';
      s.onload = function(){
        if (!W.Lenis) return;
        var lenis = new W.Lenis({lerp:.1, smoothWheel:true}); W.__acLenis = lenis;
        if (ST) lenis.on('scroll', ST.update);
        g.ticker.add(function(t){ lenis.raf(t * 1000); }); g.ticker.lagSmoothing(0);
        new MutationObserver(function(){ D.body.classList.contains('ac-lock') ? lenis.stop() : lenis.start(); }).observe(D.body, {attributes:true, attributeFilter:['class']});
        D.addEventListener('click', function(e){ var a = e.target.closest('a[href^="#"]'); if (!a) return; var id = a.getAttribute('href'); if (id.length < 2) return; var el = D.querySelector(id); if (el) { e.preventDefault(); lenis.scrollTo(el, {offset:-90}); } });
      };
      D.head.appendChild(s);
    }
  }


  function buildMobileNav(){
    var nav = D.querySelector('.ac-nav'); if (!nav || D.querySelector('.ac-burger')) return;
    var cta = nav.querySelector('.ac-nav-cta') || nav.querySelector('.ac-nav-inner');
    var btn = D.createElement('button'); btn.type='button'; btn.className='ac-burger'; btn.setAttribute('aria-label','Open menu'); btn.setAttribute('aria-expanded','false'); btn.setAttribute('aria-controls','ac-mnav');
    btn.innerHTML='<i></i><i></i><i></i>'; cta.appendChild(btn);
    var p = D.createElement('div'); p.className='ac-mnav'; p.id='ac-mnav'; p.setAttribute('role','dialog'); p.setAttribute('aria-modal','true'); p.setAttribute('aria-label','Menu');
    var here = location.pathname.replace(/\/$/,'') || '/';
    var links = Array.prototype.slice.call(nav.querySelectorAll('.ac-menu a')).map(function(a,i){
      var h = a.getAttribute('href'), cur = (h.replace(/\/$/,'')||'/') === here;
      return '<a href="'+h+'"'+(cur?' aria-current="page"':'')+' style="transition-delay:'+(0.05+i*0.05).toFixed(2)+'s">'+a.textContent.trim()+'<span>&rarr;</span></a>';
    }).join('');
    var tel = (nav.querySelector('.ac-nav-phone')||{}).getAttribute ? nav.querySelector('.ac-nav-phone').getAttribute('href') : 'tel:1300725045';
    var telTxt = (nav.querySelector('.ac-nav-phone')||{textContent:'1300 725 045'}).textContent.trim();
    p.innerHTML = '<nav class="ac-mnav-links" aria-label="Mobile">'+links+'</nav><div class="ac-mnav-cta"><a class="ac-mnav-call" href="'+tel+'">Call '+telTxt+'</a><a class="ac-mnav-start" href="/contact">Book a free consultation</a><p class="ac-mnav-note">Registered NDIS provider · Supporting people across Australia</p></div>';
    D.body.appendChild(p);
    function setH(){ D.documentElement.style.setProperty('--ac-navh', nav.offsetHeight+'px'); } setH(); W.addEventListener('resize', setH);
    nav.style.zIndex = '1003';
    function open(){ p.classList.add('is-open'); btn.setAttribute('aria-expanded','true'); btn.setAttribute('aria-label','Close menu'); D.body.classList.add('ac-lock'); D.body.style.overflow='hidden'; var f=p.querySelector('a'); if(f) setTimeout(function(){ f.focus({preventScroll:true}); },300); }
    function close(){ p.classList.remove('is-open'); btn.setAttribute('aria-expanded','false'); btn.setAttribute('aria-label','Open menu'); D.body.classList.remove('ac-lock'); D.body.style.overflow=''; }
    btn.addEventListener('click', function(){ p.classList.contains('is-open') ? close() : open(); });
    p.addEventListener('click', function(e){ if (e.target.closest('a')) close(); });
    D.addEventListener('keydown', function(e){ if (e.key==='Escape' && p.classList.contains('is-open')) { close(); btn.focus(); } });
    W.addEventListener('resize', function(){ if (W.innerWidth > 991) close(); });
  }

  var MEDIA='https://cdn.jsdelivr.net/gh/Arun-Theverkunnel/activate-care-media@0e13230280f5/';
  var SERVICES=[
    {n:'In-home support', s:'Everyday help at home, your way', h:'/in-home-support', t:0},
    {n:'Supported Independent Living', s:'Support in a shared home, 24/7', h:'/supported-independent-living', t:2.8},
    {n:'Community participation', s:'Get out, connect and have fun', h:'/community-participation', t:5.8},
    {n:'Nursing & therapy', s:'Nursing care and therapy supports', h:'/nursing-and-therapy', t:8.8},
    {n:'SDA housing', s:'Accessible, purpose-built homes', h:'/ndis-housing', t:11.8}
  ];
  function buildReel(){
    if (D.querySelector('.ac-reel')) return;
    var grid = D.querySelector('.ac-hx .ac-hx-grid'); if (!grid || !D.querySelector('.ac-quick-card')) return;
    var r = D.createElement('div'); r.className = 'ac-reel';
    var list = D.createElement('div'); list.className = 'ac-reel-list'; list.setAttribute('role','list');
    SERVICES.forEach(function(x,i){ var b = D.createElement('button'); b.type='button'; b.className='ac-reel-item'; b.setAttribute('role','listitem'); b.setAttribute('aria-label','Show '+x.n);
      b.innerHTML='<span class="ac-reel-num">'+(i+1)+'</span><span>'+x.n+'<small>'+x.s+'</small></span>'; list.appendChild(b); });
    var ph = D.createElement('div'); ph.className='ac-reel-phone'; ph.style.backgroundImage='url('+MEDIA+'reel/ac-services-reel-poster.jpg)';
    ph.innerHTML='<video muted playsinline loop preload="none" aria-hidden="true" tabindex="-1"></video><div class="ac-reel-bars">'+SERVICES.map(function(){return '<i><b></b></i>';}).join('')+'</div><a class="ac-reel-cap" href="'+SERVICES[0].h+'"><b>'+SERVICES[0].n+'</b><span>Explore this service &rarr;</span></a>';
    r.appendChild(list); r.appendChild(ph); grid.appendChild(r); D.body.classList.add('ac-has-reel');
    var v = ph.querySelector('video'), cap = ph.querySelector('.ac-reel-cap'), bars = ph.querySelectorAll('.ac-reel-bars b'), btns = list.querySelectorAll('.ac-reel-item'), cur = -1;
    v.muted = true; v.defaultMuted = true; v.setAttribute('muted','');
    function idx(t){ for (var i = SERVICES.length-1; i >= 0; i--) if (t >= SERVICES[i].t) return t >= 14.8 ? 0 : i; return 0; }
    function show(i){ if (i === cur) return; cur = i; btns.forEach(function(b,j){ b.classList.toggle('is-on', j===i); b.setAttribute('aria-current', j===i ? 'true':'false'); });
      cap.classList.add('is-swap'); setTimeout(function(){ cap.href = SERVICES[i].h; cap.querySelector('b').textContent = SERVICES[i].n; cap.classList.remove('is-swap'); }, 220);
      if (mob.matches && btns[i] && list.scrollWidth > list.clientWidth) list.scrollTo({left: btns[i].offsetLeft - 8, behavior:'smooth'}); }
    var mob = W.matchMedia('(max-width:767px)');
    function tick(){ var t = v.currentTime || 0, i = idx(t); show(i);
      bars.forEach(function(b,j){ var s = SERVICES[j].t, e = j < SERVICES.length-1 ? SERVICES[j+1].t : 14.8, p = j < i ? 1 : j > i ? 0 : Math.min(1, Math.max(0, (t - s) / (e - s))); if (i === 0 && t >= 14.8) p = 0; b.style.width = (p*100).toFixed(1)+'%'; });
      if (!v.paused) requestAnimationFrame(tick); }
    v.addEventListener('play', function(){ requestAnimationFrame(tick); });
    v.addEventListener('timeupdate', function(){ if (v.paused) tick(); });
    btns.forEach(function(b,i){ b.addEventListener('click', function(){ if (!v.src) { v.src = MEDIA+'reel/ac-services-reel.mp4'; }
      var go = function(){ try { v.currentTime = SERVICES[i].t + 0.15; } catch(e){} show(i); var p = v.play(); if (p && p.catch) p.catch(function(){}); };
      v.readyState >= 1 ? go() : v.addEventListener('loadedmetadata', go, {once:true}); }); });
    ph.addEventListener('click', function(e){ if (e.target.closest('a')) return; W.location.href = SERVICES[cur < 0 ? 0 : cur].h; });
    show(0);
    if (reduce) return;
    var startV = function(){ if (!v.src) v.src = MEDIA+'reel/ac-services-reel.mp4'; var p = v.play(); if (p && p.catch) p.catch(function(){}); };
    if ('IntersectionObserver' in W) { new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting) startV(); else if (v.src) v.pause(); }); }, {rootMargin:'150px 0px'}).observe(ph); } else startV();
  }
  var MEDIA2='https://cdn.jsdelivr.net/gh/Arun-Theverkunnel/activate-care-media@4aea9f8e3769/';
  var PANELS=[
    {e:'At home', n:'In-home support', h:'/in-home-support', v:'loops/ac-loop-card-inhome.mp4', p:'poster/ac-card-inhome.jpg'},
    {e:'A place to live', n:'Supported Independent Living', h:'/supported-independent-living', v:'loops/ac-loop-card-living.mp4', p:'poster/ac-card-living.jpg'},
    {e:'Getting out more', n:'Community participation', h:'/community-participation', v:'loops/ac-loop-card-community.mp4', p:'poster/ac-card-community.jpg'},
    {e:'Health & wellbeing', n:'Nursing & therapy', h:'/nursing-and-therapy', v:'loops/ac-loop-card-nursing.mp4', p:'poster/ac-card-nursing.jpg'},
    {e:'Accessible homes', n:'SDA housing', h:'/ndis-housing', v:'loops/ac-loop-sda-interior.mp4', p:'poster/ac-sda-interior.jpg'}
  ];
  function buildAcc(){
    if (D.querySelector('.ac-acc')) return;
    var grid = D.querySelector('.ac-hx .ac-hx-grid'); if (!grid || !D.querySelector('.ac-quick-card')) return;
    var wrap = D.createElement('div'); wrap.className = 'ac-acc'; wrap.setAttribute('role','tablist'); wrap.setAttribute('aria-label','Our services');
    var ps = PANELS.map(function(x,i){
      var p = D.createElement('div'); p.className = 'ac-acc-p'; p.setAttribute('role','tab'); p.tabIndex = 0; p.setAttribute('aria-label', x.n); p.setAttribute('aria-selected','false');
      p.style.backgroundImage = 'url('+MEDIA2+x.p+')';
      p.innerHTML = '<video muted playsinline loop preload="none" aria-hidden="true" tabindex="-1"></video><span class="ac-acc-num">0'+(i+1)+'</span><span class="ac-acc-ic" aria-hidden="true">+</span><span class="ac-acc-v" aria-hidden="true">'+x.n+'</span><span class="ac-acc-body"><span class="ac-acc-eye">'+x.e+'</span><span class="ac-acc-h">'+x.n+'</span><span class="ac-acc-line"></span><a class="ac-acc-go" href="'+x.h+'">Explore &rarr;</a></span><span class="ac-acc-bar"></span>';
      var v = p.querySelector('video'); v.muted = true; v.defaultMuted = true;
      wrap.appendChild(p); return p;
    });
    grid.appendChild(wrap); D.body.classList.add('ac-has-acc');
    var cur = -1, inView = false, hover = false, DUR = 6000, prog = 0, last = 0, ht = null;
    function bar(i){ return ps[i].querySelector('.ac-acc-bar'); }
    function play(){ if (!inView || reduce || cur < 0) return; var v = ps[cur].querySelector('video');
      if (!v.src) { v.src = MEDIA2 + PANELS[cur].v; v.addEventListener('playing', function(){ v.classList.add('is-ready'); }, {once:true}); }
      var pr = v.play(); if (pr && pr.catch) pr.catch(function(){}); }
    function set(i){ if (i === cur) return;
      if (cur > -1) { ps[cur].classList.remove('is-on'); ps[cur].setAttribute('aria-selected','false'); ps[cur].querySelector('video').pause(); bar(cur).style.width = '0'; }
      cur = i; prog = 0; ps[i].classList.add('is-on'); ps[i].setAttribute('aria-selected','true'); play(); }
    function tick(t){ var dt = last ? Math.min(t - last, 100) : 0; last = t;
      if (inView && !hover && !reduce && !D.hidden && cur > -1) { prog += dt / DUR; if (prog >= 1) set((cur + 1) % ps.length); bar(cur).style.width = (prog * 100).toFixed(2) + '%'; }
      requestAnimationFrame(tick); }
    ps.forEach(function(p,i){
      p.addEventListener('mouseenter', function(){ hover = true; clearTimeout(ht); ht = setTimeout(function(){ set(i); }, 140); });
      p.addEventListener('mouseleave', function(){ clearTimeout(ht); });
      p.addEventListener('click', function(e){ if (e.target.closest('a')) return; if (i !== cur) set(i); else W.location.href = PANELS[i].h; });
      p.addEventListener('keydown', function(e){
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (i !== cur) set(i); else W.location.href = PANELS[i].h; }
        else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); var n = (i + (e.key === 'ArrowRight' ? 1 : ps.length - 1)) % ps.length; set(n); ps[n].focus(); }
      });
      p.addEventListener('focusin', function(){ hover = true; });
      p.addEventListener('focusout', function(){ hover = false; });
    });
    wrap.addEventListener('mouseleave', function(){ hover = false; });
    set(0);
    if ('IntersectionObserver' in W) new IntersectionObserver(function(es){ es.forEach(function(e){ inView = e.isIntersecting; if (inView) play(); else if (cur > -1) ps[cur].querySelector('video').pause(); }); }, {threshold:.2}).observe(wrap);
    else { inView = true; play(); }
    requestAnimationFrame(tick);
  }
  function ndisBadges(){
    var pill = D.querySelector('.ac-hx-pill');
    if (pill && !pill.querySelector('.ac-ndis-mark')) { var im = D.createElement('img'); im.className='ac-ndis-mark'; im.src=MEDIA+'img/ndis-i-love.png'; im.alt='I love NDIS'; im.width=30; im.height=30; pill.insertBefore(im, pill.firstChild); }
    var vid = D.querySelector('.ac-hx > .w-background-video');
    if (pill && vid && !pill.classList.contains('ac-pill-live')) { pill.classList.add('ac-pill-live'); var dot = D.createElement('span'); dot.className = 'ac-live-dot'; dot.setAttribute('aria-hidden','true'); pill.insertBefore(dot, pill.firstChild); vid.appendChild(pill);
      var tw = D.createTreeWalker(pill, NodeFilter.SHOW_TEXT), tn;
      while ((tn = tw.nextNode())) { var i = tn.nodeValue.indexOf(' \u00b7 '); if (i > -1) { var more = D.createElement('span'); more.className = 'ac-pill-more'; more.textContent = tn.nodeValue.slice(i); tn.nodeValue = tn.nodeValue.slice(0, i); tn.parentNode.insertBefore(more, tn.nextSibling); break; } } }
    var fl = D.querySelector('.ac-footer-logo-img');
    if (fl && !D.querySelector('.ac-ndis-badge')) { var bd = D.createElement('div'); bd.className='ac-ndis-badge'; bd.innerHTML='<img src="'+MEDIA+'img/ndis-i-love.png" alt="I love NDIS" width="34" height="34">Registered NDIS provider'; fl.parentNode.insertBefore(bd, fl.nextSibling); }
  }
  function creditBadge(){
    var a = D.querySelector('#ac-credit a'); if (!a || a.querySelector('.ac-aarpo-mark')) return;
    a.classList.add('ac-credit-badge');
    var m = D.createElement('span'); m.className = 'ac-aarpo-mark'; m.setAttribute('aria-hidden', 'true'); m.textContent = 'A';
    a.insertBefore(m, a.firstChild);
  }
  var SUPPORT_OPTS=['In-home support','Supported Independent Living (SIL)','Short-term accommodation & respite','Community participation','Community nursing care','Therapeutic supports','Specialist Disability Accommodation (SDA)','Not sure yet, help me choose'];
  var FUND_OPTS=['NDIA-managed (Agency-managed)','Plan-managed','Self-managed','A mix of these','Waiting for NDIS approval / applying now','Paying privately','Not sure'];
  function popupForm(){
    var cb = D.getElementById('callback-form'); if (!cb || cb.dataset.acMatch) return;
    var sub = cb.querySelector('[type="submit"]'); if (!sub) return; cb.dataset.acMatch = '1';
    var lcls = (cb.querySelector('label') || {}).className || 'ac-label', icls = (cb.querySelector('input.w-input') || {}).className || 'ac-input w-input';
    function lab(inp){ var l = inp.id ? cb.querySelector('label[for="'+inp.id+'"]') : null; if (!l) { var p = inp.previousElementSibling; if (p && p.tagName === 'LABEL') l = p; } return l; }
    function mk(tag, id, name){ var e = cb.querySelector('[name="'+name+'"]'); if (e) return e; e = D.createElement(tag); e.id = id; e.name = name; e.className = icls; e.setAttribute('data-name', name); return e; }
    function row(inp, text, req){ if (!inp) return; var l = lab(inp); if (!l) { l = D.createElement('label'); l.className = lcls; } if (inp.id) l.setAttribute('for', inp.id); l.textContent = text; inp.required = !!req; cb.insertBefore(l, sub); cb.insertBefore(inp, sub); }
    var tm = D.getElementById('cb-time'); if (tm) { var tl = lab(tm); if (tl) tl.remove(); tm.remove(); }
    var nm = D.getElementById('cb-name'), em = D.getElementById('cb-email'), ph = D.getElementById('cb-phone'), pc = D.getElementById('cb-postcode');
    if (em) em.type = 'email';
    var sv = mk('select', 'cb-service', 'Service'), fd = mk('select', 'cb-funding', 'Funding'), ms = mk('textarea', 'cb-message', 'Message'); ms.rows = 3; ms.maxLength = 5000;
    row(nm, 'Full name *', true); row(em, 'Email *', true); row(ph, 'Phone *', true); row(pc, 'Postcode *', true);
    row(sv, 'What support are you looking for?', false); row(fd, 'How would you like to fund your support?', false); row(ms, 'Tell us a little about what you need (optional)', false);
    if (sub.tagName === 'INPUT') sub.value = 'Send enquiry'; else sub.textContent = 'Send enquiry';
    var intro = D.querySelector('.ac-pop-intro'); if (intro) intro.textContent = 'Tell us a little about what you need and we’ll get back to you within 24 hours.';
  }
  function formOptions(){
    D.querySelectorAll('form select[name="Service"]').forEach(function(sel){
      if (sel.dataset.acDone) return; sel.dataset.acDone='1';
      var wrap = D.createElement('div'); wrap.className='ac-chips'; wrap.setAttribute('role','group'); wrap.setAttribute('aria-label','What support are you looking for? Choose one or more');
      var picked = [];
      var sync = function(){ var val = picked.join(', '); sel.innerHTML = '<option value="'+val.replace(/"/g,'&quot;')+'" selected>'+(val || 'None selected')+'</option>'; };
      SUPPORT_OPTS.forEach(function(o){ var b = D.createElement('button'); b.type='button'; b.className='ac-chip-opt'; b.textContent=o; b.setAttribute('aria-pressed','false');
        b.addEventListener('click', function(){ var on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on ? 'true':'false');
          if (on) picked.push(o); else picked = picked.filter(function(x){ return x !== o; }); sync(); }); wrap.appendChild(b); });
      sel.required = false; sel.classList.add('ac-sel-hidden'); sel.setAttribute('aria-hidden','true'); sel.tabIndex = -1; sel.parentNode.insertBefore(wrap, sel); sync();
    });
    D.querySelectorAll('form select[name="Funding"]').forEach(function(sel){
      if (sel.dataset.acDone) return; sel.dataset.acDone='1';
      sel.innerHTML = '<option value="">Select an option</option>' + FUND_OPTS.map(function(o){ return '<option value="'+o+'">'+o+'</option>'; }).join('');
    });
    var cb = D.getElementById('callback-form');
    if (cb && !cb.querySelector('select[name="Service"]')) {
      var t = D.getElementById('cb-time') || cb.querySelector('input[name="Best-time-to-call"]');
      if (t) { var lab = D.createElement('label'); lab.setAttribute('for','cb-service'); lab.textContent='What support are you looking for?'; var ref = t.parentNode.querySelector('label[for="'+t.id+'"]'); if (ref) lab.className = ref.className;
        var s2 = D.createElement('select'); s2.id='cb-service'; s2.name='Service'; s2.className = t.className;
        s2.innerHTML = '<option value="">Select a service (optional)</option>' + SUPPORT_OPTS.map(function(o){ return '<option value="'+o+'">'+o+'</option>'; }).join('');
        t.parentNode.insertBefore(lab, t.nextSibling); t.parentNode.insertBefore(s2, lab.nextSibling); }
    }
  }
  /* popup: open the callback form 15 seconds after the page loads, once per visit */
  try { sessionStorage.setItem('ac_pop_closed','1'); } catch(e){}  /* stops the old 3-second auto-open */
  var popStarted = false;
  function popupTimer(){
    if (popStarted) return; popStarted = true;
    var done; try { done = sessionStorage.getItem('ac_pop2_shown') === '1' || !!localStorage.getItem('ac_lead_done'); } catch(e){ done = false; }
    if (done || /\/contact\/?$/.test(location.pathname)) return;
    var wait = Math.max(500, 15000 - (window.performance ? performance.now() : 0));
    setTimeout(function tryOpen(){
      var pop = D.getElementById('ac-pop'), fab = D.getElementById('ac-fab');
      if (!pop || !fab) { setTimeout(tryOpen, 1000); return; }
      try { if (sessionStorage.getItem('ac_pop2_shown') === '1') return; } catch(e){}
      var a = D.activeElement, busy = (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) || D.querySelector('.ac-mnav.is-open') || D.hidden;
      if (busy) { setTimeout(tryOpen, 3000); return; }
      try { sessionStorage.setItem('ac_pop2_shown','1'); } catch(e){}
      if (!pop.classList.contains('is-open')) fab.click();
    }, wait);
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', popupTimer); else popupTimer();

  /* hero video: play our own full-quality 1080p file instead of Webflow's compressed copy */
  (function(){
    var HERO = 'https://cdn.jsdelivr.net/gh/Arun-Theverkunnel/activate-care-media@86df867a7a60/hero/';
    function swap(){
      var v = D.querySelector('.ac-hx > .w-background-video > video'); if (!v || v.dataset.acHq) return; v.dataset.acHq = '1';
      v.querySelectorAll('source').forEach(function(s){ s.remove(); });
      v.style.backgroundImage = 'url(' + HERO + 'activate-hero-v3-poster.jpg)';
      v.setAttribute('poster', HERO + 'activate-hero-v3-poster.jpg');
      v.muted = true; v.loop = true; v.playsInline = true;
      v.src = HERO + 'activate-hero-v3-1080p.mp4';
      var p = v.play(); if (p && p.catch) p.catch(function(){});
    }
    if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', swap); else swap();
  })();

  var tries = 0;
  (function boot(){
    if (D.readyState === 'loading' || (!W.gsap && tries++ < 60)) { setTimeout(boot, 50); return; }
    try { buildMobileNav(); } catch(e) { console.warn('ac nav', e); }
    try { buildReel(); } catch(e) { console.warn('ac reel', e); }
    try { buildAcc(); } catch(e) { console.warn('ac acc', e); }
    try { ndisBadges(); creditBadge(); popupForm(); formOptions(); } catch(e) { console.warn('ac forms', e); }
    try { popupTimer(); } catch(e) { console.warn('ac pop', e); }
    if (reduce || !W.gsap) return;
    try { start(); } catch(err) { console.warn('ac motion', err); }
    W.addEventListener('load', function(){ setTimeout(sweep, 300); });
    setTimeout(sweep, 600);
    setInterval(sweep, 1200);
  })();
})();
