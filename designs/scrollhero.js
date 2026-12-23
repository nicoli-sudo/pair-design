/* PairDesigns scroll showcase engine.
   A pinned section where one subject, drawn live on a canvas, turns, opens up and
   reassembles as you scroll. Chapters change the background colour, the giant word
   behind the subject and the copy. No video or image files: every frame is drawn
   from shapes, so it stays sharp and light. Reduced motion shows one still frame.

   Usage: ScrollHero({ after: ".hero", label, chapters: [...], draw, particle, particles, callouts, still })
   Add ?shp=0.5 to the address to freeze the scene at that point (for checking frames). */
(function () {
  "use strict";
  var CSS = "" +
    ".sh{position:relative;height:calc(var(--sh-n,3) * 35vh + 100vh);font-family:inherit}" +
    ".sh__stage{position:sticky;top:0;height:100vh;height:100svh;overflow:hidden;color:#fff;contain:layout paint}" +
    ".sh canvas{position:absolute;inset:0;width:100%;height:100%;display:block;transform:translateZ(0)}" +
    ".sh__words{position:absolute;inset:0;pointer-events:none;overflow:hidden}" +
    ".sh__word{position:absolute;left:0;top:83%;white-space:nowrap;font-weight:900;text-transform:uppercase;letter-spacing:-.055em;line-height:.8;" +
      "font-size:clamp(96px,21vw,360px);opacity:0;will-change:transform,opacity;color:currentColor}" +
    ".sh__copy{position:absolute;left:clamp(20px,6vw,90px);top:50%;width:min(34vw,440px);transform:translateY(-50%);pointer-events:none}" +
    ".sh__ch{position:absolute;left:0;top:0;transform:translateY(-50%);opacity:0;will-change:transform,opacity}" +
    ".sh__ch small{display:block;font-size:13px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;opacity:.75}" +
    ".sh__ch h2,.sh__ch p,.sh__ch small{color:inherit!important}.sh__ch h2{margin:.55em 0 0;font-size:clamp(34px,4.4vw,68px);line-height:.98;letter-spacing:-.04em;font-weight:800;text-wrap:balance}" +
    ".sh__ch p{margin:1em 0 0;font-size:clamp(15px,1.1vw,18px);line-height:1.55;opacity:.82;max-width:34ch}" +
    ".sh__bar{position:absolute;left:clamp(20px,6vw,90px);bottom:clamp(20px,5vh,44px);display:flex;gap:8px}" +
    ".sh__bar i{display:block;width:34px;height:3px;border-radius:3px;background:currentColor;opacity:.25;overflow:hidden;position:relative}" +
    ".sh__bar i b{position:absolute;inset:0;background:currentColor;transform-origin:left;transform:scaleX(0)}" +
    "@media (max-width:759px){.sh{height:calc(var(--sh-n,3) * 14vh + 100vh)}" +
      ".sh__copy{top:auto;bottom:64px;right:20px;width:auto;transform:none}.sh__ch{top:auto;bottom:0;transform:none}" +
      ".sh__ch h2{font-size:clamp(28px,8.4vw,40px)}.sh__ch p{font-size:15px}.sh__word{top:13%}}" +
    // layouts: side (default), right, center, block (technical title block), card (menu card)
    "@media (min-width:760px){" +
      ".sh--right .sh__copy{left:auto;right:clamp(20px,6vw,90px)}.sh--right .sh__bar{left:auto;right:clamp(20px,6vw,90px)}" +
      ".sh--center .sh__copy{left:50%;top:auto;bottom:clamp(56px,9vh,96px);width:min(90vw,680px);transform:translateX(-50%);text-align:center}" +
      ".sh--center .sh__ch{right:0;top:auto;bottom:0;transform:none}.sh--center .sh__ch p{margin-left:auto;margin-right:auto}" +
      ".sh--center .sh__bar{left:50%;transform:translateX(-50%)}" +
      ".sh--top .sh__copy{left:50%;top:clamp(84px,13vh,130px);width:min(90vw,760px);transform:translateX(-50%);text-align:center}" +
      ".sh--top .sh__ch{right:0;top:0;transform:none}.sh--top .sh__ch p{font-weight:600;opacity:1;max-width:62ch}.sh--top .sh__ch{text-shadow:0 0 12px var(--shbg),0 0 26px var(--shbg),0 0 4px var(--shbg)}.sh--top .sh__ch p{margin-left:auto;margin-right:auto}" +
      ".sh--block .sh__copy{left:auto;right:clamp(20px,4vw,60px);top:auto;bottom:clamp(20px,5vh,48px);width:min(40vw,470px);min-height:236px;transform:none;border:1.5px solid currentColor;" +
        "background:linear-gradient(currentColor,currentColor) 0 44px/100% 1px no-repeat}" +
      ".sh--block .sh__ch{left:26px;right:26px;top:14px;transform:none}.sh--block .sh__ch small{height:30px}.sh--block .sh__ch h2{font-size:clamp(28px,2.7vw,42px)}" +
      ".sh--card .sh__copy{width:min(36vw,460px);height:min(62vh,440px);background:#fffaf1;color:#2b211a;box-shadow:0 30px 60px -30px rgba(0,0,0,.35);" +
        "outline:1px solid rgba(43,33,26,.35);outline-offset:-14px}" +
      ".sh--card .sh__ch{left:44px;right:44px;top:50%;text-align:center}.sh--card .sh__ch p{margin-left:auto;margin-right:auto}}" +
    ".sh--words-off .sh__words{display:none}.sh--bar-off .sh__bar{display:none}" +
    "@media (max-width:759px){.sh--center .sh__ch,.sh--card .sh__ch{text-align:center;left:0;right:0}.sh--center .sh__ch p,.sh--card .sh__ch p{margin-left:auto;margin-right:auto}" +
      ".sh--block .sh__copy,.sh--card .sh__copy{min-height:200px;border:1.5px solid currentColor;bottom:40px}.sh--card .sh__copy{background:#fffaf1;color:#2b211a;border-color:rgba(43,33,26,.3)}" +
      ".sh--center .sh__bar{left:50%;transform:translateX(-50%)}" +
      ".sh--block .sh__ch,.sh--card .sh__ch{left:18px;right:18px;bottom:18px}.sh--block .sh__bar,.sh--card .sh__bar{display:none}}" +
    "@media (prefers-reduced-motion:reduce){.sh{height:auto}.sh__stage{position:relative}}";

  function hex(c) { c = c.replace("#", ""); if (c.length === 3) c = c.replace(/./g, "$&$&"); var n = parseInt(c, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function mixHex(a, b, t) { var x = hex(a), y = hex(b); return "rgb(" + x.map(function (v, i) { return Math.round(v + (y[i] - v) * t); }).join(",") + ")"; }
  var clamp = function (v, a, b) { return Math.min(b === undefined ? 1 : b, Math.max(a || 0, v)); };
  var smooth = function (a, b, v) { var t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

  // Shared drawing helpers for scenes.
  var H = {
    clamp: clamp, smooth: smooth, lerp: function (a, b, t) { return a + (b - a) * t; },
    seg: function (p, a, b) { return clamp((p - a) / (b - a)); },
    ease: function (t) { return 1 - Math.pow(1 - t, 3); },
    inout: function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; },
    rr: function (ctx, x, y, w, h, r) { r = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2)); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); },
    ell: function (ctx, x, y, rx, ry) { ctx.beginPath(); ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), 0, 0, Math.PI * 2); },
    // left-to-right shading for round things: dark edge, highlight, dark edge
    cyl: function (ctx, x0, x1, base, light, dark) {
      var g = ctx.createLinearGradient(x0, 0, x1, 0);
      g.addColorStop(0, dark); g.addColorStop(.28, light); g.addColorStop(.55, base); g.addColorStop(1, dark); return g;
    },
    rand: function (seed) { var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  };

  function ScrollHero(cfg) {
    if (!document.getElementById("sh-css")) { var st = document.createElement("style"); st.id = "sh-css"; st.textContent = CSS; document.head.appendChild(st); }
    var after = document.querySelector(cfg.after || ".hero"); if (!after) return;
    var n = cfg.chapters.length;
    var sec = document.createElement("section");
    sec.className = "sh sh--" + (cfg.layout || "side") + (cfg.words === false ? " sh--words-off" : "") + (cfg.progressBar === false ? " sh--bar-off" : ""); sec.style.setProperty("--sh-n", n); sec.setAttribute("aria-label", cfg.label || "Showcase");
    var words = cfg.chapters.map(function (c) { return '<span class="sh__word">' + c.word + '</span>'; }).join("");
    var copy = cfg.chapters.map(function (c, i) {
      return '<div class="sh__ch"' + (i ? ' aria-hidden="true"' : "") + '><small>' + (c.kicker || ("0" + (i + 1) + " / 0" + n)) + '</small><h2>' + c.title + '</h2>' + (c.text ? '<p>' + c.text + '</p>' : "") + '</div>';
    }).join("");
    sec.innerHTML = '<div class="sh__stage"><div class="sh__words" aria-hidden="true">' + words + '</div><canvas aria-hidden="true"></canvas><div class="sh__copy">' + copy + '</div><div class="sh__bar" aria-hidden="true">' + cfg.chapters.map(function () { return "<i><b></b></i>"; }).join("") + '</div></div>';
    after.parentNode.insertBefore(sec, after.nextSibling);

    if (cfg.headFont) [].forEach.call(sec.querySelectorAll(".sh__ch h2"), function (h) { h.style.fontFamily = cfg.headFont; });
    var stage = sec.firstChild, canvas = stage.querySelector("canvas"), ctx = canvas.getContext("2d");
    var wordEls = [].slice.call(stage.querySelectorAll(".sh__word")), chEls = [].slice.call(stage.querySelectorAll(".sh__ch"));
    var bars = [].slice.call(stage.querySelectorAll(".sh__bar b"));
    var reduce = matchMedia("(prefers-reduced-motion: reduce)");
    var fixed = new URLSearchParams(location.search).get("shp");
    var layout = cfg.layout || "side", midY = layout === "side" || layout === "right" || layout === "card";
    var W = 0, Hh = 0, dpr = 1, target = 0, cur = 0, raf = 0, parts = [], font = "sans-serif", back = null, inView = true;
    // quality steps for slower phones: pixel density cap and how many floating pieces to draw
    var nv = navigator, LOW = (nv.hardwareConcurrency && nv.hardwareConcurrency <= 4) || (nv.deviceMemory && nv.deviceMemory <= 4) || (nv.connection && nv.connection.saveData);
    var QUALITY = [[2, 1], [1.5, .8], [1.25, .6], [1, .45]], qi = LOW ? 2 : 0, lastT = 0, best = 99, slow = 0, seen = 0;
    var lastCss = {};
    function css(el, key, prop, val) { var k = key + prop; if (lastCss[k] !== val) { lastCss[k] = val; el.style[prop] = val; } }

    function makeParts() {
      var spec = cfg.particles; parts = []; if (!spec) return;
      var count = Math.round(spec.count * (W < 760 ? .6 : 1) * QUALITY[qi][1]), r = H.rand(spec.seed || 7);
      for (var i = 0; i < count; i++) parts.push({ a: r() * Math.PI * 2, rf: .75 + r() * .7, z: r() * 2 - 1, spin: (r() - .5) * 2, k: spec.kinds[i % spec.kinds.length], s: .6 + r() * .7, ph: r() });
    }
    // how far the floating pieces sit from the subject, through the chapters (in subject sizes)
    var ORBIT = cfg.orbit || [2.8, 1.45, 1.2, 3.4];
    function orbitAt(c) {
      var k = ORBIT, f = c / n * (k.length - 1), i = Math.min(k.length - 2, Math.floor(f)), t = H.inout(clamp(f - i));
      return k[i] + (k[i + 1] - k[i]) * t;
    }

    function vis(i, c) { // how visible chapter i is at chapter-position c
      var a = i === 0 ? 1 : clamp((c - i - .02) / .1), b = i === n - 1 ? 1 : clamp((i + .98 - c) / .1);
      return Math.min(a, b);
    }

    function render(p) {
      var c = p * n, idx = Math.min(n - 1, Math.floor(c)), lt = c - idx;
      var ch = cfg.chapters[idx], nx = cfg.chapters[Math.min(n - 1, idx + 1)];
      var tr = cfg.transition, m = idx < n - 1 ? smooth(tr ? .66 : .82, 1, lt) : 0;
      css(stage, "s", "background", tr ? ch.bg : mixHex(ch.bg, nx.bg, m));
      var shbg = m > .5 ? nx.bg : ch.bg; if (lastCss.shbg !== shbg) { lastCss.shbg = shbg; stage.style.setProperty("--shbg", shbg); }
      var ink = m > .5 ? nx.ink : ch.ink; css(stage, "s", "color", ink);

      wordEls.forEach(function (el, i) {
        var v = vis(i, c), x = (.5 - (c - i)) * (W < 760 ? 60 : 38);
        css(el, "w" + i, "opacity", (v * (cfg.wordOpacity || .16)).toFixed(3));
        if (v > 0) css(el, "w" + i, "transform", "translate3d(" + x.toFixed(2) + "vw,-50%,0)");
      });
      chEls.forEach(function (el, i) {
        var v = vis(i, c), y = (1 - v) * (c < i + .5 ? 26 : -26);
        css(el, "c" + i, "opacity", v.toFixed(3)); css(el, "c" + i, "visibility", v < .01 ? "hidden" : "visible");
        css(el, "c" + i, "transform", (W < 760 || !midY ? "" : "translateY(-50%) ") + "translateY(" + y.toFixed(1) + "px)");
        if (lastCss["a" + i] !== (v > .5)) { lastCss["a" + i] = v > .5; if (v > .5) el.removeAttribute("aria-hidden"); else el.setAttribute("aria-hidden", "true"); }
      });
      bars.forEach(function (b, i) { css(b, "b" + i, "transform", "scaleX(" + clamp(c - i).toFixed(3) + ")"); });

      // canvas
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, Hh);
      var mob = W < 760;
      var S = { font: font, p: p, c: c, n: n, idx: idx, lt: lt, m: m, W: W, H: Hh, mobile: mob, ink: ink, accent: cfg.accent || "#fff", chapter: ch, next: nx,
                cx: mob ? W / 2 : W * (cfg.x || (layout === "right" ? .36 : layout === "center" || layout === "top" ? .5 : .64)), cy: mob ? Hh * .36 : Hh * (cfg.y || .5),
                size: mob ? Math.min(W * .34, Hh * .2) : Math.min(W * .2, Hh * .3) };
      S.size *= mob ? (cfg.mobileScale || cfg.scale || 1) : (cfg.scale || 1);
      if (tr && m > 0) { ctx.save(); ctx.fillStyle = nx.bg; wipe(tr, m, S); ctx.restore(); }
      if (back) ctx.drawImage(back, 0, 0, W, Hh);
      if (cfg.backdrop) { ctx.save(); cfg.backdrop(ctx, S, H); ctx.restore(); }
      var orb = orbitAt(c);
      function drawParts(front) {
        parts.forEach(function (q) {
          if ((q.z >= 0) !== front) return;
          var ang = q.a + p * q.spin * 3.2, R = S.size * orb * q.rf;
          var x = S.cx + Math.cos(ang) * R * 1.25, y = S.cy + Math.sin(ang) * R * .72 + Math.sin(p * 6 + q.ph * 6) * S.size * .05;
          if (!mob && layout === "right" && x > W * .56) return; // keep the copy side clear
          if (!mob && layout === "side" && x < W * .44) return;
          var sc = (1 + q.z * .35) * q.s;
          ctx.save(); ctx.translate(x, y); ctx.rotate(ang * 2 + q.spin * p * 8); ctx.globalAlpha = q.z < 0 ? .7 : 1;
          cfg.particle(ctx, q.k, S.size * .16 * sc, S, H); ctx.restore();
        });
      }
      drawParts(false);
      ctx.save(); ctx.translate(S.cx, S.cy); cfg.draw(ctx, S, H); ctx.restore();
      drawParts(true);
      // callouts need room: on phones the chapter copy carries the message instead
      if (!mob) (cfg.callouts || []).forEach(function (co) {
        var v = vis(co.chapter, c) * smooth(.12, .3, c - co.chapter + (co.chapter === 0 ? 1 : 0)); if (v <= .01) return;
        var at = typeof co.at === "function" ? co.at(S, H) : co.at;
        var ax = S.cx + at[0] * S.size, ay = S.cy + at[1] * S.size, side = co.side || 1;
        if (side > 0 && ax + S.size * (mob ? .7 : .95) + 150 > W) side = -1; else if (side < 0 && ax - S.size * .95 - 150 < 0) side = 1;
        var ex = ax + side * S.size * (mob ? .5 : .75) * v, ey = ay + S.size * (co.dy === undefined ? -.22 : co.dy);
        ctx.save(); ctx.globalAlpha = v; ctx.strokeStyle = ink; ctx.fillStyle = ink; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(ax, ay, 3.5, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + side * S.size * .18, ey); ctx.lineTo(ex, ey); ctx.stroke();
        ctx.textAlign = side > 0 ? "left" : "right"; ctx.textBaseline = "bottom";
        var fs = mob ? 12 : 14; ctx.font = "800 " + (fs + 6) + "px " + font;
        // a panel in the background colour behind the words, so they stay readable when they sit over the artwork
        var tw = ctx.measureText(co.value).width; ctx.font = "600 " + fs + "px " + font; tw = Math.max(tw, ctx.measureText(co.label).width);
        var bx = side > 0 ? ex + side * 6 - 8 : ex + side * 6 - tw - 8, by = ey - fs - 14, bw = tw + 16, bh = fs * 2 + 24;
        ctx.save(); ctx.globalAlpha = v * .92; ctx.fillStyle = tr ? ch.bg : mixHex(ch.bg, nx.bg, m); ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(bx, by, bw, bh, 8); else ctx.rect(bx, by, bw, bh); ctx.fill(); ctx.restore();
        ctx.font = "800 " + (fs + 6) + "px " + font;
        ctx.fillText(co.value, ex + side * 6, ey - 4);
        ctx.font = "600 " + fs + "px " + font; ctx.textBaseline = "top"; ctx.globalAlpha = v * .8;
        ctx.fillText(co.label, ex + side * 6, ey + 5);
        ctx.restore();
      });
      if (cfg.overlay) { ctx.save(); cfg.overlay(ctx, S, H); ctx.restore(); }
    }
    // chapter changes that sweep the next colour in, instead of a plain fade
    function wipe(kind, m, S) {
      var e = H.inout(m), w = W, h = Hh;
      if (kind === "circle") { ctx.beginPath(); ctx.arc(S.cx, S.cy, e * Math.hypot(w, h), 0, 7); ctx.fill(); }
      else if (kind === "stripes") { // hazard stripes that widen until they meet
        var step = 90, t = e * step; ctx.beginPath();
        for (var x = -h; x < w + step; x += step) { ctx.moveTo(x, h); ctx.lineTo(x + t, h); ctx.lineTo(x + t + h, 0); ctx.lineTo(x + h, 0); ctx.closePath(); }
        ctx.fill();
      } else { // a hard slanted wipe from the left
        var X = e * (w + h * .4); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(X, 0); ctx.lineTo(X - h * .4, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();
      }
    }

    var stats = /[?&]shstats/.test(location.search) ? (window.__shStats = []) : null;
    if (stats) { var _r = render; render = function (p) { var t = performance.now(); _r(p); stats.push(performance.now() - t); }; window.__shRender = function (p) { render(p); }; window.__shSim = function (t, now) { target = t; if (raf) { cancelAnimationFrame(raf); raf = 0; } tick(now); return { cur: cur, qi: qi, dpr: dpr, best: best }; }; }
    function progress() { var r = sec.getBoundingClientRect(), run = r.height - innerHeight; return run > 0 ? clamp(-r.top / run) : 0; }
    // The easing is time-based, so it feels the same at 60, 90, 120 or 144 Hz; higher refresh screens just get more in-between frames.
    function tick(now) {
      var dt = lastT ? Math.max(1, Math.min(64, now - lastT)) : 16.7; lastT = now;
      cur += (target - cur) * (1 - Math.pow(.87, dt / 16.67)); if (Math.abs(target - cur) < .0003) cur = target;
      render(cur); watch(dt);
      if (cur !== target) raf = requestAnimationFrame(tick); else { raf = 0; lastT = 0; }
    }
    // If frames keep arriving late compared with this screen's normal pace, draw at a lower pixel density.
    function watch(dt) {
      if (dt < best) best = dt;
      seen++; if (dt > best * 1.45 && dt > 12) slow++;
      if (seen >= 40) {
        if (slow > 14 && qi < QUALITY.length - 1) { qi++; size(true); }
        seen = slow = 0;
      }
    }
    function onScroll() { if (reduce.matches || fixed !== null || !inView) return; target = progress(); if (!raf) raf = requestAnimationFrame(tick); }
    function size(force) {
      var nd = Math.min(window.devicePixelRatio || 1, QUALITY[qi][0]), nw = stage.clientWidth, nh = stage.clientHeight;
      if (force !== true && nw === W && nh === Hh && nd === dpr && canvas.width) { onScroll(); return; } // phone toolbars showing or hiding: nothing to redraw
      dpr = nd; W = nw; Hh = nh; font = getComputedStyle(sec).fontFamily;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(Hh * dpr); makeParts();
      back = null;
      if (cfg.staticBackdrop) {
        back = document.createElement("canvas"); back.width = canvas.width; back.height = canvas.height;
        var b = back.getContext("2d"); b.setTransform(dpr, 0, 0, dpr, 0, 0);
        cfg.staticBackdrop(b, { W: W, H: Hh, mobile: W < 760, font: font, cx: W < 760 ? W / 2 : W * (cfg.x || .64), cy: W < 760 ? Hh * .36 : Hh * (cfg.y || .5),
          size: (W < 760 ? Math.min(W * .34, Hh * .2) * (cfg.mobileScale || cfg.scale || 1) : Math.min(W * .2, Hh * .3) * (cfg.scale || 1)) }, H);
      }
      if (fixed !== null) cur = target = clamp(+fixed); else if (reduce.matches) cur = target = cfg.still === undefined ? .5 : cfg.still; else cur = target = progress();
      render(cur);
    }
    addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", function () { size(); });
    if (reduce.addEventListener) reduce.addEventListener("change", function () { size(true); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { size(true); });
    // only do work while the section is on screen (or about to be)
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) {
      inView = es[0].isIntersecting; if (!inView && fixed === null && !reduce.matches) { target = progress(); if (!raf) raf = requestAnimationFrame(tick); }
      else onScroll();
    }, { rootMargin: "200px 0px" }).observe(sec);
    size(true);
    if (fixed !== null) setTimeout(function () { scrollTo({ top: sec.getBoundingClientRect().top + scrollY, behavior: "instant" }); }, 60);
  }
  ScrollHero.H = H;
  window.ScrollHero = ScrollHero;
})();
