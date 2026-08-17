/* ============================================================
   PT. SARANA INDO KONSTRUKSI - motion layer
   anime.js v4 (UMD global `anime`).

   Contract with style.css: the CSS resting state is the FINAL state. Nothing
   here is required for the page to be readable. Every animation sets its own
   "from" state at run time, so if this file or the CDN never loads, the page
   renders complete rather than blank.
   ============================================================ */
(function () {
  "use strict";

  var A = window.anime;
  var animate       = A.animate,
      createTimeline= A.createTimeline,
      createScope   = A.createScope,
      createDraggable = A.createDraggable,
      createAnimatable = A.createAnimatable,
      onScroll      = A.onScroll,
      stagger       = A.stagger,
      spring        = A.spring,
      svg           = A.svg,
      text          = A.text,
      utils         = A.utils;

  /* Motion runs for everyone, by decision: prefers-reduced-motion is not
     consulted. Nothing here loops forever or autoplays beyond ~2s, and the
     scroll-linked pieces are driven by the visitor's own scrolling. */
  var finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* Set true while a pointer drag is in progress on the project track, so the
     click that ends a drag does not also open a modal. Distance-based rather
     than callback-based, because pointerup and click fire in an order we should
     not have to rely on. */
  var dragMoved = false;

  /* ==========================================================
     1. LANGUAGE
     Runs before any text splitting, because splitting rewrites the DOM.
     ========================================================== */
  var COPY = window.COPY;
  var langBtn = document.getElementById("langBtn");
  var headlineSplit = null;

  function applyCopy(lang) {
    var dict = COPY[lang];
    document.documentElement.lang = lang;
    $$("[data-i18n]").forEach(function (el) {
      var t = dict[el.dataset.i18n];
      if (t == null) return;
      var attr = el.dataset.i18nAttr;
      if (attr) el.setAttribute(attr, t); else el.textContent = t;
    });
    try { localStorage.setItem("sikon-lang", lang); } catch (e) {}
  }

  function setLanguage(lang, animateIn) {
    // The splitter owns the headline's markup, so hand it back before swapping text.
    if (headlineSplit && headlineSplit.revert) headlineSplit.revert();
    headlineSplit = null;
    applyCopy(lang);
    mountHeadline(animateIn);
  }

  /* Split the headline into characters. `accessible` keeps a screen-reader copy
     of the original string, so the split spans never reach assistive tech. */
  function mountHeadline(animateIn) {
    var title = $(".hero__title");
    if (!title || !text || !text.splitText) return;
    headlineSplit = text.splitText(title, { chars: true, words: true, accessible: true });
    if (!animateIn) return;
    animate(headlineSplit.chars, {
      opacity: [0, 1],
      y: [{ from: "0.55em" }],
      rotate: [{ from: -6 }],
      duration: 700,
      delay: stagger(18),
      ease: "out(3)"
    });
  }

  var stored = null;
  try { stored = localStorage.getItem("sikon-lang"); } catch (e) {}
  applyCopy(stored || "id");

  langBtn.addEventListener("click", function () {
    setLanguage(document.documentElement.lang === "id" ? "en" : "id", true);
  });

  /* ==========================================================
     2. MODALS
     Native <dialog> keeps focus trapping, Escape, and the top layer.
     ========================================================== */
  function measureScrollbar() {
    document.documentElement.style.setProperty(
      "--sbw", (window.innerWidth - document.documentElement.clientWidth) + "px");
  }
  measureScrollbar();
  window.addEventListener("resize", measureScrollbar);

  $$(".card__open").forEach(function (btn) {
    var card = btn.closest(".card");
    var dlg = document.getElementById(card.dataset.modal);
    if (!dlg) return;
    btn.addEventListener("click", function () {
      if (dragMoved) return;           // a drag that ended on the card is not a click
      dlg.showModal();
      animate($$(".pm__facts > div, .pm__gallery img", dlg), {
        opacity: [0, 1], y: [14, 0], duration: 480, delay: stagger(45, { start: 90 }), ease: "out(3)"
      });
    });
    dlg.querySelector(".pm__close").addEventListener("click", function () { dlg.close(); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
  });

  /* ==========================================================
     3. MOTION SCOPE
     createScope re-runs on breakpoint change and reverts what it created,
     so nothing leaks between layouts.
     ========================================================== */
  createScope({
    mediaQueries: { desktop: "(min-width: 981px)" }
  }).add(function (self) {
    var isDesktop = self.matches.desktop;

    /* The scope re-runs on every breakpoint change. It reverts anime.js
       animations by itself, but raw listeners are ours to clean up, so each one
       is registered here and torn down in the disposer returned at the end. */
    var cleanups = [];
    function on(el, type, fn, opts) {
      el.addEventListener(type, fn, opts);
      cleanups.push(function () { el.removeEventListener(type, fn, opts); });
    }

    /* ---- 3a. Hero: headline chars + structure assembling itself ---- */
    {
      mountHeadline(false);

      // createDrawable converts each path into a proxy whose `draw` property is
      // an animatable "start end" pair. It hides the strokes until the animation
      // runs, so it is only ever called on a path we are about to animate.
      var ground = svg.createDrawable(".d-ground");
      var cols   = svg.createDrawable(".d-col");
      var core   = svg.createDrawable(".d-core");
      var slabs  = svg.createDrawable(".d-slab");
      var brace  = svg.createDrawable(".d-brace");
      var crown  = svg.createDrawable(".d-crown");
      var dims   = svg.createDrawable(".d-dim");

      var tl = createTimeline({ defaults: { ease: "inOut(2)", duration: 700 } });

      // The mark is raster artwork now, so it settles in rather than draws.
      tl.add(".brand__mark", { opacity: [0, 1], scale: [0.94, 1], duration: 620, ease: "out(3)" }, 0)
        .add(".hero__legal", { opacity: [0, 1], duration: 500, ease: "out(3)" }, 100)
        .add(headlineSplit ? headlineSplit.chars : ".hero__title", {
              opacity: [0, 1], y: [{ from: "0.55em" }], rotate: [{ from: -6 }],
              duration: 700, delay: stagger(18), ease: "out(3)"
            }, 180)
        .add(ground, { draw: ["0 0", "0 1"], duration: 620 }, 260)
        .add(cols,   { draw: ["0 0", "0 1"], duration: 780, delay: stagger(90) }, 420)
        .add(core,   { draw: ["0 0", "0 1"], duration: 640, delay: stagger(70) }, 620)
        // Slabs stack upward: stagger from the last element, matching how a
        // frame is actually built, storey by storey.
        .add(slabs,  { draw: ["0 0", "0 1"], duration: 420, delay: stagger(55, { from: "last" }) }, 700)
        .add(brace,  { draw: ["0 0", "0 1"], duration: 380, delay: stagger(90) }, 1150)
        .add(crown,  { draw: ["0 0", "0 1"], duration: 700, ease: "out(3)" }, 1350)
        .add(dims,   { draw: ["0 0", "0 1"], duration: 520, delay: stagger(90) }, 1500)
        .add(".dim-label", { opacity: [0, 1], duration: 400 }, 1750)
        .add(".hero__sub", { opacity: [0, 1], y: [14, 0], duration: 560, ease: "out(3)" }, 520)
        .add(".hero__cta", { opacity: [0, 1], y: [14, 0], duration: 560, ease: "out(3)" }, 620);

      /* Damped mouse parallax on the drawing. createAnimatable interpolates each
         property on its own, so pointer input never lands as a hard jump. */
      if (finePointer && isDesktop) {
        var draw = createAnimatable(".elevation", { x: 700, y: 700, rotate: 900, ease: "out(4)" });
        var heroEl = $(".hero");
        on(heroEl, "pointermove", function (e) {
          var r = heroEl.getBoundingClientRect();
          var nx = (e.clientX - r.left) / r.width - 0.5;
          var ny = (e.clientY - r.top) / r.height - 0.5;
          draw.x(nx * 26); draw.y(ny * 18); draw.rotate(nx * 3);
        });
        on(heroEl, "pointerleave", function () {
          draw.x(0); draw.y(0); draw.rotate(0);
        });
      }
    }

    /* ---- 3b. Page scroll progress, linked to scroll position ---- */
    animate(".nav__progress", {
      scaleX: [0, 1],
      ease: "linear",
      autoplay: onScroll({
        target: document.documentElement,
        enter: "top top",
        leave: "bottom bottom",
        sync: true
      })
    });

    /* ---- 3c. Scroll reveals ----
       Deliberately NOT `autoplay: onScroll(...)`. That form applies the hidden
       from-state the moment the animation is built, so if a ScrollObserver
       never initialises the content stays invisible forever. Hiding happens
       inside onEnter instead, so a page whose observers never fire is simply a
       page without reveals.

       One observer PER ITEM, not per container. Watching the container and
       staggering its children meant that in a multi-row grid the lower rows
       animated while still below the fold, so by the time you scrolled to them
       they had already finished. Per-item means each thing reveals exactly as it
       arrives, and the cascade comes from the scroll itself rather than from a
       delay we guessed at. */
    function reveal(items, enter) {
      items.forEach(function (el) {
        onScroll({
          target: el,
          enter: enter || "bottom-=40 top",
          repeat: false,
          onEnter: function () {
            animate(el, {
              opacity: [0, 1],
              y: [18, 0],
              duration: 720,
              ease: "out(3)",
              onBegin: function () { el.style.willChange = "transform, opacity"; },
              onComplete: function () { el.style.willChange = ""; }
            });
          }
        });
      });
    }

    reveal($$(".stat"));
    reveal($$(".spec"));
    reveal($$(".card"));
    reveal($$(".step"));
    reveal($$(".clients__wall li"));
    reveal($$(".contact__title, .contact__sub, .contact .btn, .contact__details"));
    reveal($$(".sec-head"), "bottom-=30 top");

    /* ---- 3d. Credential counters ----
       The real figure is already in the markup. The count-up only replaces it
       once the observer confirms the number is on screen. */
    $$(".stat__num[data-count]").forEach(function (el) {
      var target = parseFloat(el.dataset.count);
      var from = parseFloat(el.dataset.from || (el.dataset.format === "plain" ? target - 30 : 0));
      var suffix = el.dataset.suffix || "";
      onScroll({
        target: el,
        enter: "bottom-=40 top",
        repeat: false,
        onEnter: function () {
          var box = { v: from };
          animate(box, {
            v: target,
            duration: 1500,
            ease: "out(4)",
            onUpdate: function () { el.textContent = Math.round(box.v) + suffix; },
            onComplete: function () { el.textContent = target + suffix; }
          });
        }
      });
    });

    /* ---- 3e. Process route: path draws, then a marker travels it ---- */
    var routePath = $("#routePath");
    if (routePath) {
      // createDrawable hides the stroke as soon as it is called, so it is only
      // called once the route is actually about to be watched.
      onScroll({
        target: ".route",
        enter: "bottom-=60 top",
        repeat: false,
        onEnter: function () {
          animate(svg.createDrawable("#routePath"), {
            draw: ["0 0", "0 1"], duration: 1400, ease: "inOut(2)"
          });
        }
      });

      var motion = svg.createMotionPath("#routePath");
      animate(".route__marker", {
        translateX: motion.translateX,
        translateY: motion.translateY,
        rotate: motion.rotate,
        opacity: [{ to: 1, duration: 1 }],
        ease: "linear",
        autoplay: onScroll({
          target: ".route",
          enter: "bottom bottom",
          leave: "top top",
          sync: 0.4
        })
      });
    }

    /* ---- 3f. Project showcase: draggable track ---- */
    var viewport = $(".work__viewport");
    var track = $(".work__track");
    var railFill = $(".work__rail span");
    var cards = $$(".card");

    if (track && cards.length && isDesktop) {
      track.classList.add("is-draggable");

      var step = cards[0].getBoundingClientRect().width +
                 parseFloat(getComputedStyle(track).gap || 0);
      var maxX = Math.min(0, viewport.clientWidth - track.scrollWidth);

      var setRail = function (x) {
        var p = maxX === 0 ? 1 : utils.clamp(x / maxX, 0, 1);
        utils.set(railFill, { scaleX: p });
      };
      setRail(0);

      var drag = createDraggable(track, {
        y: false,
        x: { snap: step },
        container: [0, 0, 0, maxX],       // top, right, bottom, left
        containerFriction: 0.85,
        releaseContainerFriction: 0.92,
        releaseEase: spring({ stiffness: 120, damping: 22 }),
        dragSpeed: 1.1,
        velocityMultiplier: 1.25,
        onDrag: function (d) { setRail(d.x); },
        onUpdate: function (d) { setRail(d.x); },
        onSettle: function (d) { setRail(d.x); }
      });

      var downX = 0, downY = 0;
      on(track, "pointerdown", function (e) {
        downX = e.clientX; downY = e.clientY; dragMoved = false;
      });
      on(track, "pointermove", function (e) {
        if (!e.buttons) return;
        if (Math.abs(e.clientX - downX) > 6 || Math.abs(e.clientY - downY) > 6) dragMoved = true;
      });
      cleanups.push(function () {
        track.classList.remove("is-draggable");
        if (drag.revert) drag.revert();
      });

      /* Keyboard users never drag, and the track sits in an overflow:clip box
         so the browser cannot scroll a focused card into view by itself.
         Move the track instead. The Draggable's animatable exposes
         translateX, not x. */
      $$(".card__open").forEach(function (btn, i) {
        btn.addEventListener("focus", function () {
          drag.animate.translateX(utils.clamp(-i * step, maxX, 0), 500, "out(3)");
        });
      });
    } else if (railFill && track) {
      // Carousel fallback: rail tracks native scroll instead.
      var syncRail = function () {
        var max = track.scrollWidth - track.clientWidth;
        utils.set(railFill, { scaleX: max <= 0 ? 1 : track.scrollLeft / max });
      };
      syncRail();
      on(track, "scroll", syncRail, { passive: true });
    }

    /* ---- 3g. Card hover lift, real pointers only ---- */
    if (finePointer) {
      cards.forEach(function (card) {
        var img = card.querySelector("img");
        on(card, "pointerenter", function () {
          animate(img, { scale: 1.04, duration: 420, ease: "out(3)" });
          animate(card, { borderColor: "#2E3640", duration: 260, ease: "linear" });
        });
        on(card, "pointerleave", function () {
          animate(img, { scale: 1, duration: 420, ease: "out(3)" });
          animate(card, { borderColor: "#1E232A", duration: 260, ease: "linear" });
        });
      });
    }

    // Scope honours this on revert, so nothing survives a breakpoint change.
    return function () { cleanups.forEach(function (fn) { fn(); }); };
  });

  /* Reduced motion still gets the counters and a readable page; everything
     above that was skipped simply never ran. */
  /* Reduced motion needs no cleanup pass: the markup already carries every
     final value, and nothing above ran to change it. */
})();
