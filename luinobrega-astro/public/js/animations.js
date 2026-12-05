/**
 * Motion layer: GSAP 3 + ScrollTrigger + SplitText.
 * Sections: Intro / Scroll / Interactions.
 * Skipped entirely under prefers-reduced-motion: reduce, and harmless if GSAP failed to load.
 */
(function () {
  'use strict';

  var root = document.documentElement;
  var reveal = function () { root.classList.remove('is-intro'); };

  // GSAP missing: show the page immediately (Typed.js and AOS keep working).
  if (!window.gsap || !window.ScrollTrigger || !window.SplitText) { reveal(); return; }

  gsap.registerPlugin(ScrollTrigger, SplitText);
  gsap.defaults({ ease: 'power3.out', duration: 0.8 });

  var mm = gsap.matchMedia();

  // Split into masked lines. aria 'auto' (default) labels the element and restores it on revert;
  // titles pass 'none' because their split target is a span inside the heading.
  function maskLines(el, aria) {
    return SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'line', aria: aria || 'auto' });
  }

  // Wait for web fonts (capped) so SplitText measures the real line breaks. Gates the section titles only.
  function fontsReady() {
    var cap = new Promise(function (r) { setTimeout(r, 1500); });
    return Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), cap]);
  }

  mm.add('(prefers-reduced-motion: no-preference)', function (ctx) {
    var dead = false; // set on cleanup so a late font promise never builds on a reverted context
    build(); // runs now, synchronously inside the matchMedia callback, so the context records it
    // Only the section titles wait for fonts: SplitText needs their real line breaks.
    fontsReady().then(function () { if (!dead) ctx.add(titles); });
    return function () { dead = true; };
  });

  // Everything that does not depend on font metrics. Starts as soon as this script runs
  // (not on load, not after fonts). Hero text, photo and buttons are never touched here:
  // their entrance is CSS-only (see "Hero intro" in main.css) so they are visible on first paint.
  function build() {
    var introActive = root.classList.contains('is-intro'); // read before reveal() removes the class
    /* ------------------------------ Intro ------------------------------ */
    // Decorative only. If the 3s failsafe already removed .is-intro, the glows and pieces are
    // visible: skip the intro tweens (a .from() would snap visible elements back to hidden).
    if (introActive) {
      // Decorative circles (their CSS drift animation owns transform, so only opacity is tweened).
      gsap.from('.hero .bg-glow', { autoAlpha: 0, duration: 1.6, ease: 'power2.out', stagger: 0.2 });
    }

    /* ------------------------------ Scroll ------------------------------ */
    // Subtle hero photo parallax. Owns .profile-container's transform; the CSS intro uses .hero-visual.
    gsap.to('.hero .profile-container', {
      yPercent: 8, ease: 'none',
      scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: 0.6 }
    });

    // Isotope / imagesLoaded can change layout height after load; ScrollTrigger already refreshes on load.
    if (window.imagesLoaded) imagesLoaded(document.body, function () { ScrollTrigger.refresh(); });

    puzzlePieces(introActive);

    // GSAP start states for the glows and pieces are applied; drop the CSS hide.
    reveal();
  }

  function titles() {
    // Masked line reveal for section titles (hero excluded). The split target is the inline-block
    // .title-text span so the h2's accent bars stay beside the text and layout never shifts.
    gsap.utils.toArray('.section-title h2 .title-text, .section-header h2 .title-text').forEach(function (t) {
      if (t.closest('#hero')) return;
      var s = maskLines(t, 'none');
      gsap.from(s.lines, {
        yPercent: 110, duration: 0.9, ease: 'power4.out', stagger: 0.1,
        onComplete: function () { s.revert(); },
        scrollTrigger: { trigger: t.closest('.section-title, .section-header'), start: 'top 85%', once: true }
      });
    });
  }

  /* ---------------------------- Puzzle pieces ---------------------------- */
  // Decorative jigsaw pieces. GSAP owns the OUTER .puzzle-piece transform (entrance + parallax);
  // the CSS float and base rotation live on the inner .pp-inner, so the two never share a transform.
  function puzzlePieces(introActive) {
    // Skip pieces that are display:none at this breakpoint (no offsetParent) so they get no ScrollTriggers.
    var pieces = gsap.utils.toArray('.puzzle-piece').filter(function (el) { return el.offsetParent; });
    var pop = { autoAlpha: 0, scale: 0.6, rotation: '+=20', duration: 1.1, ease: 'back.out(1.6)' };

    // Hero: pop in 0.4s after this script runs; skipped if the failsafe already un-hid the pieces.
    if (introActive) {
      gsap.from('#hero .puzzle-piece', Object.assign({ stagger: 0.15, delay: 0.4 }, pop));
    }

    var seen = {}; // per-section counter staggers the entrance
    pieces.forEach(function (el) {
      var sec = el.closest('section');
      if (!sec || sec.id === 'hero') return; // hero already has its own intro and photo parallax
      var i = seen[sec.id] = (seen[sec.id] || 0) + 1;
      // Triggered by the piece itself so pieces low in a tall section pop in when actually reached.
      gsap.from(el, Object.assign({ delay: (i - 1) * 0.15, scrollTrigger: { trigger: el, start: 'top 92%', once: true } }, pop));
      var speed = parseFloat(el.dataset.speed) || 0.8;
      // Centred drift (+60 -> -60 x speed) so a piece rests at its authored spot mid-section and edge-peeking pieces aren't pushed out of view.
      gsap.fromTo(el, { y: speed * 60 }, {
        y: speed * -60, ease: 'none',
        scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: 0.8 }
      });
    });

    // Layout-changing widgets (isotope filters, FAQ accordion) shift section heights; re-measure the triggers once they settle.
    // Delegated from document so main.js is untouched.
    var refreshTimer;
    document.addEventListener('click', function (e) {
      if (!e.target.closest('.isotope-filters, .portfolio-filters, [data-filter], .faq .faq-question, .faq .faq-item, .faq-toggle')) return;
      clearTimeout(refreshTimer);
      refreshTimer = setTimeout(function () { ScrollTrigger.refresh(); }, 350);
    });
  }

  /* ---------------------------- Interactions ---------------------------- */
  mm.add('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)', function () {
    var offs = [];
    gsap.utils.toArray('.hero-actions .btn, .hero .social-links a').forEach(function (el) {
      var magnet = el.matches('.btn-primary');
      var qx = magnet && gsap.quickTo(el, 'x', { duration: 0.4, ease: 'power3' });
      var qy = magnet && gsap.quickTo(el, 'y', { duration: 0.4, ease: 'power3' });

      function enter() {
        // Magnetic button owns x/y via quickTo, so only scale it here.
        gsap.to(el, magnet ? { scale: 1.04, duration: 0.3, overwrite: 'auto' }
                           : { y: -3, scale: 1.04, duration: 0.3, overwrite: 'auto' });
      }
      function leave() {
        if (magnet) { gsap.to(el, { scale: 1, duration: 0.4, overwrite: 'auto' }); qx(0); qy(0); }
        else gsap.to(el, { y: 0, x: 0, scale: 1, duration: 0.4, overwrite: 'auto' });
      }
      function move(e) {
        var r = el.getBoundingClientRect();
        qx((e.clientX - (r.left + r.width / 2)) * 0.25);
        qy((e.clientY - (r.top + r.height / 2)) * 0.35);
      }
      el.addEventListener('mouseenter', enter);
      el.addEventListener('mouseleave', leave);
      if (magnet) el.addEventListener('mousemove', move);
      offs.push(function () {
        el.removeEventListener('mouseenter', enter);
        el.removeEventListener('mouseleave', leave);
        el.removeEventListener('mousemove', move);
      });
    });
    return function () { offs.forEach(function (f) { f(); }); };
  });
})();
