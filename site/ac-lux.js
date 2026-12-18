/* Activate Care: extra GSAP polish (page transitions, scroll progress, smart nav,
   magnetic buttons, card tilt, marquee speed, reveals). All of it is skipped for
   visitors who ask their device for reduced motion. */
(function(){
  if (window.__acLux) return; window.__acLux = true;
  var D = document, W = window;
  var reduce = W.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = W.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches;
  function $$(s, r){ return Array.prototype.slice.call((r || D).querySelectorAll(s)); }

  /* ---------- page transition curtain (starts before GSAP loads) ---------- */
  var curtain = D.createElement('div'); curtain.className = 'ac-curtain'; curtain.setAttribute('aria-hidden', 'true');
  curtain.innerHTML = '<span class="ac-curtain-mark"></span>';
  var came = false; try { came = sessionStorage.getItem('ac_nav') === '1'; sessionStorage.removeItem('ac_nav'); } catch(e){}
  if (!reduce && came) curtain.classList.add('is-cover');
  (D.body ? D.body.appendChild(curtain) : D.addEventListener('DOMContentLoaded', function(){ D.body.appendChild(curtain); }));
  function uncover(){ if (!curtain.classList.contains('is-cover')) return; curtain.classList.add('is-leave'); setTimeout(function(){ curtain.classList.remove('is-cover','is-leave'); }, 900); }
  if (D.readyState === 'complete') setTimeout(uncover, 60); else W.addEventListener('load', function(){ setTimeout(uncover, 60); });
  setTimeout(uncover, 2500); /* never leave the page covered */
  W.addEventListener('pageshow', function(e){ if (e.persisted) curtain.classList.remove('is-cover','is-enter','is-leave'); });
  if (!reduce) D.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target && a.target !== '_self') return; if (a.hasAttribute('download')) return;
    var u; try { u = new URL(a.href, location.href); } catch(x){ return; }
    if (u.origin !== location.origin || !/^https?:$/.test(u.protocol)) return;
    if (u.pathname === location.pathname && u.search === location.search) return; /* same page / #hash */
    e.preventDefault();
    try { sessionStorage.setItem('ac_nav', '1'); } catch(x){}
    curtain.classList.add('is-cover', 'is-enter');
    setTimeout(function(){ location.href = u.href; }, 520);
  });

  if (reduce) return;

  /* ---------- scroll progress bar ---------- */
  var bar = D.createElement('div'); bar.className = 'ac-progress'; bar.setAttribute('aria-hidden', 'true');
  function addBar(){ D.body.appendChild(bar); }
  D.body ? addBar() : D.addEventListener('DOMContentLoaded', addBar);

  var tries = 0;
  (function boot(){
    if (D.readyState === 'loading' || ((!W.gsap || !W.ScrollTrigger) && tries++ < 80)) { setTimeout(boot, 60); return; }
    if (!W.gsap || !W.ScrollTrigger) return;
    try { run(W.gsap, W.ScrollTrigger); } catch(err) { console.warn('ac lux', err); }
  })();

  function run(g, ST){
    g.registerPlugin(ST);

    /* progress bar */
    g.set(bar, {scaleX: 0, transformOrigin: '0 50%'});
    ST.create({start: 0, end: 'max', onUpdate: function(s){ g.set(bar, {scaleX: s.progress}); }});

    /* smart nav: compact after scrolling, hides going down, returns going up */
    var nav = D.querySelector('.ac-nav');
    if (nav) {
      var shown = true;
      ST.create({start: 0, end: 'max', onUpdate: function(s){
        var y = s.scroll();
        nav.classList.toggle('ac-nav-scrolled', y > 40);
        if (D.body.classList.contains('ac-lock') || D.querySelector('.ac-pop.is-open')) return;
        var down = s.direction === 1 && y > 420;
        if (down && shown) { shown = false; g.to(nav, {y: -(nav.offsetHeight + 40), duration: .45, ease: 'power3.in', overwrite: true}); }
        else if (!down && !shown) { shown = true; g.to(nav, {y: 0, duration: .55, ease: 'power3.out', overwrite: true}); }
      }});
    }


    /* 3D logo: turns into place, sways gently, follows the mouse, light glints across it */
    var limg = D.querySelector('.ac-nav .ac-logo-img');
    if (limg && !limg.parentNode.classList.contains('ac-logo3d')) {
      var wrap = D.createElement('span'); wrap.className = 'ac-logo3d';
      limg.parentNode.insertBefore(wrap, limg); wrap.appendChild(limg);
      var setMask = function(){ wrap.style.setProperty('--ac-logo', 'url("' + (limg.currentSrc || limg.src) + '")'); };
      limg.complete ? setMask() : limg.addEventListener('load', setMask);
      g.set(limg, {transformPerspective: 700, transformOrigin: '50% 50%'});
      var sway = g.to(limg, {rotationY: 7, rotationX: -2, duration: 3.2, ease: 'sine.inOut', yoyo: true, repeat: -1, paused: true});
      g.from(limg, {rotationY: -75, rotationX: 18, z: -80, autoAlpha: 0, duration: 1.5, ease: 'expo.out', delay: .15, onComplete: function(){ sway.play(); }});
      var glint = function(){ g.fromTo(wrap, {'--ac-shine': '160%'}, {'--ac-shine': '-60%', duration: 1.3, ease: 'power2.inOut'}); };
      g.delayedCall(1.4, glint);
      setInterval(function(){ if (!D.hidden) glint(); }, 7000);
      if (fine) {
        var navEl = D.querySelector('.ac-nav');
        var lrx = g.quickTo(limg, 'rotationX', {duration: .7, ease: 'power3.out'}), lry = g.quickTo(limg, 'rotationY', {duration: .7, ease: 'power3.out'});
        wrap.addEventListener('mouseenter', function(){ sway.pause(); glint(); });
        wrap.addEventListener('mousemove', function(e){ var r = wrap.getBoundingClientRect(); lry(((e.clientX - r.left) / r.width - .5) * 30); lrx((.5 - (e.clientY - r.top) / r.height) * 24); });
        wrap.addEventListener('mouseleave', function(){ lrx(0); lry(0); g.delayedCall(.8, function(){ sway.play(); }); });
      }
    }

    /* kickers / eyebrows: letters gather in */
    $$('.ac-kicker, .ac-eyebrow, .ac-acc-eye').forEach(function(k){
      if (k.closest('.ac-acc')) return;
      g.fromTo(k, {letterSpacing: '0.45em'}, {letterSpacing: getComputedStyle(k).letterSpacing === 'normal' ? '0.08em' : getComputedStyle(k).letterSpacing, duration: 1.2, ease: 'expo.out', clearProps: 'letterSpacing',
        scrollTrigger: {trigger: k, start: 'top 92%', once: true}});
    });

    /* page header photos: wipe in from the right */
    $$('.ac-pagehead [class*="ac-ph-"]').forEach(function(ph){
      g.fromTo(ph, {clipPath: 'inset(0% 0% 0% 100% round 32px)'}, {clipPath: 'inset(0% 0% 0% 0% round 32px)', duration: 1.4, ease: 'expo.inOut', delay: .25, clearProps: 'clipPath'});
    });

    /* service panels (home hero): rise in one after another */
    var acc = $$('.ac-acc-p');
    if (acc.length) g.from(acc, {y: 60, autoAlpha: 0, duration: 1.1, ease: 'expo.out', stagger: .09, delay: .5, clearProps: 'transform,opacity,visibility'});

    /* "How it works" numbers pop and count */
    $$('.ac-step').forEach(function(st, i){
      var n = st.querySelector('.ac-step-num');
      if (n) g.from(n, {scale: .3, rotate: -90, autoAlpha: 0, duration: .9, ease: 'back.out(2.2)', delay: .15 + i * .15,
        scrollTrigger: {trigger: st, start: 'top 88%', once: true}});
    });

    /* call-to-action box: grows into place as it arrives */
    $$('.ac-cta-box').forEach(function(b){
      g.fromTo(b, {scale: .92, borderRadius: '64px'}, {scale: 1, borderRadius: getComputedStyle(b).borderRadius || '28px', ease: 'none',
        scrollTrigger: {trigger: b, start: 'top 95%', end: 'top 55%', scrub: .6}});
    });

    /* trust strip items: soft stagger */
    $$('.ac-trust-item').forEach(function(t, i){
      g.from(t, {y: 18, autoAlpha: 0, duration: .8, ease: 'power3.out', delay: i * .08, scrollTrigger: {trigger: t, start: 'top 95%', once: true}});
    });

    /* footer: columns lift in */
    var fcols = $$('.ac-footer-col, .ac-footer-brand, .ac-footer-bottom, .ac-footer-ack, #ac-credit');
    if (fcols.length) g.from(fcols, {y: 40, autoAlpha: 0, duration: 1, ease: 'expo.out', stagger: .07,
      scrollTrigger: {trigger: '.ac-footer', start: 'top 85%', once: true}, clearProps: 'transform,opacity,visibility'});

    /* marquee: speeds up and leans with scroll speed, then settles */
    $$('.ac-marquee-track').forEach(function(tr){
      var anims = tr.getAnimations ? tr.getAnimations() : [];
      var state = {v: 1, skew: 0};
      ST.create({trigger: tr, start: 'top bottom', end: 'bottom top', onUpdate: function(s){
        var vel = Math.min(Math.abs(s.getVelocity()) / 300, 4);
        g.to(state, {v: 1 + vel, skew: g.utils.clamp(-6, 6, s.getVelocity() / -400), duration: .3, overwrite: true, onUpdate: apply,
          onComplete: function(){ g.to(state, {v: 1, skew: 0, duration: 1.2, ease: 'power3.out', onUpdate: apply}); }});
      }});
      function apply(){ anims.forEach(function(a){ a.playbackRate = state.v; }); g.set(tr, {skewX: state.skew}); }
    });

    if (!fine) return;

    /* magnetic buttons */
    $$('.ac-btn, .ac-nav-cta .ac-btn, .ac-acc-go, .ac-fab').forEach(function(b){
      var xTo = g.quickTo(b, 'x', {duration: .5, ease: 'power3.out'}), yTo = g.quickTo(b, 'y', {duration: .5, ease: 'power3.out'});
      b.addEventListener('mousemove', function(e){ var r = b.getBoundingClientRect(); xTo((e.clientX - r.left - r.width / 2) * .25); yTo((e.clientY - r.top - r.height / 2) * .35); });
      b.addEventListener('mouseleave', function(){ xTo(0); yTo(0); });
    });

    /* service cards: gentle 3D tilt with a light glare */
    $$('.ac-service-card').forEach(function(c){
      c.classList.add('ac-tilt');
      var glare = D.createElement('span'); glare.className = 'ac-glare'; glare.setAttribute('aria-hidden', 'true'); c.appendChild(glare);
      var rx = g.quickTo(c, 'rotationX', {duration: .6, ease: 'power3.out'}), ry = g.quickTo(c, 'rotationY', {duration: .6, ease: 'power3.out'});
      g.set(c, {transformPerspective: 900});
      c.addEventListener('mousemove', function(e){ var r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        ry((px - .5) * 8); rx((.5 - py) * 6); glare.style.background = 'radial-gradient(circle at ' + (px * 100) + '% ' + (py * 100) + '%, rgba(255,255,255,.28), rgba(255,255,255,0) 55%)'; glare.style.opacity = 1; });
      c.addEventListener('mouseleave', function(){ rx(0); ry(0); glare.style.opacity = 0; });
    });

    W.addEventListener('load', function(){ ST.refresh(); });
  }
})();
