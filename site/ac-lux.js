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
      /* floating: the logo bobs gently above a soft shadow that breathes with it */
      var lshadow = D.createElement('span'); lshadow.className = 'ac-logo-shadow'; lshadow.setAttribute('aria-hidden', 'true'); wrap.appendChild(lshadow);
      var bob = g.timeline({repeat: -1, yoyo: true, defaults: {duration: 2.4, ease: 'sine.inOut'}});
      bob.to(limg, {y: -4}, 0).to(lshadow, {scaleX: .72, opacity: .22}, 0);
      /* every few seconds: one smooth full turn, like a coin catching the light */
      var spinning = false;
      var spin = function(){ if (spinning || D.hidden) return; spinning = true; sway.pause();
        g.timeline({onComplete: function(){ g.set(limg, {rotationY: 0}); spinning = false; sway.restart(); }})
          .to(limg, {rotationY: 360, rotationX: 0, duration: 1.1, ease: 'power3.inOut'})
          .to(lshadow, {scaleX: .45, duration: .9, ease: 'sine.inOut', yoyo: true, repeat: 1}, 0)
          .add(glint, .7); };
      g.delayedCall(4.5, spin);
      setInterval(spin, 12000);
      var glint = function(){ g.fromTo(wrap, {'--ac-shine': '160%'}, {'--ac-shine': '-60%', duration: .9, ease: 'power2.inOut'}); };
      g.delayedCall(1.4, glint);
      setInterval(function(){ if (!D.hidden) glint(); }, 7000);
      if (fine) {
        var navEl = D.querySelector('.ac-nav');
        var lrx = g.quickTo(limg, 'rotationX', {duration: .35, ease: 'power3.out'}), lry = g.quickTo(limg, 'rotationY', {duration: .35, ease: 'power3.out'});
        wrap.addEventListener('mouseenter', function(){ if (spinning) return; sway.pause(); glint(); });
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




    /* ---------- headings ---------- */
    var heads = $$('.ac-section-head h2, .ac-why-grid h2, .ac-housing-head h2, .ac-cta-box h2, .ac-pagehead-inner h1, .ac-hx-title');
    heads.forEach(function(h){
      /* a short accent line draws in under each section heading */
      if (!h.matches('.ac-hx-title') && !h.querySelector('.ac-h-line')) {
        var ln = D.createElement('span'); ln.className = 'ac-h-line'; ln.setAttribute('aria-hidden', 'true'); h.appendChild(ln);
        if (getComputedStyle(h).textAlign === 'center') { ln.style.marginLeft = 'auto'; ln.style.marginRight = 'auto'; ln.style.transformOrigin = '50% 50%'; }
        g.fromTo(ln, {scaleX: 0}, {scaleX: 1, duration: 1.2, ease: 'expo.inOut', delay: .5, scrollTrigger: {trigger: h, start: 'top 85%', once: true}});
      }
      /* letters tighten slightly as the heading moves up the screen */
      g.fromTo(h, {letterSpacing: '0.02em'}, {letterSpacing: getComputedStyle(h).letterSpacing === 'normal' ? '0em' : getComputedStyle(h).letterSpacing, ease: 'none',
        scrollTrigger: {trigger: h, start: 'top 100%', end: 'top 45%', scrub: .6}});
      /* desktop: the words ripple when the mouse passes over */
      if (fine) {
        var words = $$('.ac-wi', h), busy = false;
        h.addEventListener('mouseenter', function(){ if (busy || !words.length) return; busy = true;
          g.to(words, {y: -8, duration: .25, ease: 'power2.out', stagger: .035, yoyo: true, repeat: 1, onComplete: function(){ busy = false; }}); });
      }
    });
    /* card and step titles rise in with a slight lean */
    $$('.ac-service-card h3, .ac-step-title, .ac-incl-title, .ac-values-grid h3').forEach(function(t){
      g.from(t, {y: 22, skewY: 3, autoAlpha: 0, duration: 1, ease: 'expo.out', clearProps: 'transform,opacity,visibility', scrollTrigger: {trigger: t, start: 'top 92%', once: true}});
    });

    /* ---------- glass 3D icons: float, flip in, spin ---------- */
    var floats = [];
    var icons = $$('.ac-footer-social .ac-soc, .ac-step-num, .ac-ndis-mark, .ac-ndis-badge img, .ac-aarpo-mark, .ac-reel-num, .ac-acc-num');
    icons.forEach(function(ic, i){
      g.set(ic, {transformPerspective: 600});
      floats.push(g.to(ic, {y: -3, rotationX: 14, duration: g.utils.random(1.5, 2.1), ease: 'sine.inOut', yoyo: true, repeat: -1, delay: (i % 5) * .2, force3D: true}));
    });
    /* save work: idle floats pause while their icon is off screen */
    if ('IntersectionObserver' in W) {
      var fio = new IntersectionObserver(function(es){ es.forEach(function(e){ var t = e.target._float; if (t) { e.isIntersecting ? t.resume() : t.pause(); } }); }, {rootMargin: '80px'});
      icons.forEach(function(ic, i){ ic._float = floats[i]; fio.observe(ic); });
    }
    var socs = $$('.ac-footer-social .ac-soc');
    if (socs.length) g.from(socs, {rotationY: -180, scale: .6, autoAlpha: 0, duration: 1.1, ease: 'back.out(1.6)', stagger: .12,
      scrollTrigger: {trigger: socs[0], start: 'top 95%', once: true}, clearProps: 'opacity,visibility,scale'});
    var marks = $$('.ac-ndis-mark, .ac-ndis-badge img, .ac-aarpo-mark');
    var coin = function(el){ g.to(el, {rotationY: '+=360', duration: .85, ease: 'power3.inOut', overwrite: false}); };
    marks.forEach(function(m, i){ g.delayedCall(2 + i, function(){ coin(m); }); setInterval(function(){ if (!D.hidden) coin(m); }, 9000 + i * 1500); });
    $$('.ac-footer-social .ac-soc, .ac-step-num').forEach(function(el){
      var spinNow = function(){ if (el._spin && el._spin.isActive()) return; el._spin = g.to(el, {rotationY: '+=360', duration: .5, ease: 'power2.out', overwrite: false}); };
      el.addEventListener('mouseenter', spinNow); el.addEventListener('touchstart', spinNow, {passive: true});
    });

    /* ---------- phones: more motion that works with touch and scrolling ---------- */
    if (W.matchMedia('(max-width:767px)').matches) {
      /* service cards open up from a smaller rounded window as they scroll in */
      $$('.ac-service-card').forEach(function(c){
        g.fromTo(c, {clipPath: 'inset(8% 6% 8% 6% round 30px)', scale: .94}, {clipPath: 'inset(0% 0% 0% 0% round 24px)', scale: 1, ease: 'none',
          scrollTrigger: {trigger: c, start: 'top 98%', end: 'top 60%', scrub: .5}});
        var img = c.querySelector('.ac-svc-img');
        if (img) g.fromTo(img, {backgroundPosition: '50% 30%'}, {backgroundPosition: '50% 70%', ease: 'none', scrollTrigger: {trigger: c, start: 'top bottom', end: 'bottom top', scrub: true}});
      });
      /* steps slide in from alternating sides */
      $$('.ac-step').forEach(function(st, i){
        g.from(st, {x: i % 2 ? 50 : -50, rotate: i % 2 ? 2 : -2, duration: 1, ease: 'expo.out', scrollTrigger: {trigger: st, start: 'top 92%', once: true}});
      });
      /* service chips under the phone video glide in */
      var chips = $$('.ac-reel-item');
      if (chips.length) g.from(chips, {x: 40, autoAlpha: 0, duration: .8, ease: 'expo.out', stagger: .07, delay: .9, clearProps: 'transform,opacity,visibility'});
      var reel = D.querySelector('.ac-reel-phone');
      if (reel) g.fromTo(reel, {scale: .9, borderRadius: '44px'}, {scale: 1, borderRadius: '26px', ease: 'none', scrollTrigger: {trigger: reel, start: 'top 100%', end: 'top 45%', scrub: .5}});
      /* sticky call bar rises up after a moment */
      var mbar = D.querySelector('.ac-mbar');
      if (mbar) g.from(mbar, {yPercent: 110, duration: .9, ease: 'expo.out', delay: 1.4, clearProps: 'transform'});
      /* call-to-action buttons pulse once when they come into view */
      $$('.ac-cta .ac-btn, .ac-hx-actions .ac-btn').forEach(function(b){
        g.fromTo(b, {scale: .9}, {scale: 1, duration: .9, ease: 'elastic.out(1, .5)', clearProps: 'transform', scrollTrigger: {trigger: b, start: 'top 92%', once: true}});
      });
    }

    if (!fine) return;

    /* magnetic buttons */
    $$('.ac-btn, .ac-nav-cta .ac-btn, .ac-acc-go, .ac-fab').forEach(function(b){
      var xTo = g.quickTo(b, 'x', {duration: .25, ease: 'power3.out'}), yTo = g.quickTo(b, 'y', {duration: .25, ease: 'power3.out'});
      b.addEventListener('mousemove', function(e){ var r = b.getBoundingClientRect(); xTo((e.clientX - r.left - r.width / 2) * .25); yTo((e.clientY - r.top - r.height / 2) * .35); });
      b.addEventListener('mouseleave', function(){ xTo(0); yTo(0); });
    });

    /* service cards: gentle 3D tilt with a light glare */
    $$('.ac-service-card').forEach(function(c){
      c.classList.add('ac-tilt');
      var glare = D.createElement('span'); glare.className = 'ac-glare'; glare.setAttribute('aria-hidden', 'true'); c.appendChild(glare);
      var rx = g.quickTo(c, 'rotationX', {duration: .3, ease: 'power3.out'}), ry = g.quickTo(c, 'rotationY', {duration: .3, ease: 'power3.out'});
      g.set(c, {transformPerspective: 900});
      c.addEventListener('mousemove', function(e){ var r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        ry((px - .5) * 8); rx((.5 - py) * 6); glare.style.background = 'radial-gradient(circle at ' + (px * 100) + '% ' + (py * 100) + '%, rgba(255,255,255,.28), rgba(255,255,255,0) 55%)'; glare.style.opacity = 1; });
      c.addEventListener('mouseleave', function(){ rx(0); ry(0); glare.style.opacity = 0; });
    });

    W.addEventListener('load', function(){ ST.refresh(); });
  }
})();
