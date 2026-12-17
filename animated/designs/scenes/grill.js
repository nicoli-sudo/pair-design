/* Ember Social: a burger that floats apart layer by layer, then stacks itself. */
(function () {
  var H = ScrollHero.H;
  // bottom to top. t = thickness, top/side = colours (in subject sizes)
  var L = [
    { k: "bun", t: .22, top: "#e9a25a", side: "#c97a35" },
    { k: "lettuce", t: .06, top: "#7cc451", side: "#4f9a35" },
    { k: "patty", t: .2, top: "#5a2f1d", side: "#3d1d10" },
    { k: "cheese", t: .04, top: "#ffc93d", side: "#e9a91a" },
    { k: "tomato", t: .07, top: "#e0452f", side: "#b8301f" },
    { k: "onion", t: .04, top: "#f3e3ef", side: "#d9c0d4" },
    { k: "crown", t: .5, top: "#eaa358", side: "#c97a35" }
  ];
  function layout(S) {
    var p = S.p, u = S.size;
    var ex = 1 - H.inout(H.seg(p, .26, .58));          // apart in chapter 1, together after
    var gap = ex * .17 * u, y = 0, out = [];
    L.forEach(function (l) { out.push({ l: l, y: -y }); y += l.t * u + gap; });
    var off = y / 2 - .2 * u;
    out.forEach(function (o) { o.y += off; });
    return { layers: out, ex: ex, rx: .95 * u, ry: .95 * u * (.3 + .05 * Math.sin(p * 3)) };
  }
  ScrollHero({
    label: "Built layer by layer",
    layout: "center", words: false, transition: "wipe", y: .44, scale: .72, mobileScale: .9,
    // two tilted marquee bands that run in opposite directions as you scroll
    backdrop: function (ctx, S) {
      var fs = S.mobile ? 46 : Math.round(S.H * .11), font = "900 " + fs + "px " + getComputedStyle(document.body).fontFamily;
      [[-.16, -.07, 1, "FLAME GRILLED \u2022 SMOKED \u2022 SHARED \u2022 ", true], [.2, .05, -1, "OISTINS \u2022 WEDNESDAY TO MONDAY \u2022 NOON TILL 10 \u2022 ", false]].forEach(function (b) {
        ctx.save(); ctx.translate(S.W / 2, S.cy + b[0] * S.H); ctx.rotate(b[1]);
        var bh = fs * 1.35, span = S.W * 1.6;
        if (b[4]) { ctx.fillStyle = "#ffae3b"; ctx.fillRect(-span / 2, -bh / 2, span, bh); }
        ctx.font = font; ctx.textBaseline = "middle"; ctx.textAlign = "left";
        var tw = ctx.measureText(b[3]).width, off = ((b[2] * S.p * S.W * 1.4) % tw + tw) % tw;
        for (var x = -span / 2 - tw + off; x < span / 2; x += tw) {
          if (b[4]) { ctx.fillStyle = "#1d1410"; ctx.fillText(b[3], x, fs * .04); }
          else { ctx.strokeStyle = S.ink; ctx.globalAlpha = .45; ctx.lineWidth = 1.5; ctx.strokeText(b[3], x, fs * .04); }
        }
        ctx.restore();
      });
    },
    accent: "#ffae69",
    chapters: [
      { bg: "#1d1410", ink: "#ffe8d6", word: "Smoke", title: "Built layer by layer.", text: "Brioche bun, flame-grilled beef, cheddar and our island pepper sauce." },
      { bg: "#b83a1e", ink: "#fff0e4", word: "Flame", title: "Straight off the coals.", text: "Everything on the grill menu meets real fire before it meets your plate." },
      { bg: "#f4a259", ink: "#2b1208", word: "Share", title: "Made for sharing.", text: "Grab a table in Oistins, Wednesday to Monday, noon till 10 pm." }
    ],
    particles: { count: 18, kinds: ["ember", "seed", "ember"], seed: 5 },
    orbit: [2.4, 1.6, 1.3, 3.2],
    callouts: [
      { chapter: 0, value: "Brioche bun", label: "Baked each morning", at: function (S) { var o = layout(S).layers[6]; return [.55, (o.y - .3 * S.size) / S.size]; } },
      { chapter: 0, value: "Pepper sauce", label: "Our island recipe", at: function (S) { var o = layout(S).layers[4]; return [.8, o.y / S.size]; } },
      { chapter: 0, value: "Grilled beef", label: "Over open coals", at: function (S) { var o = layout(S).layers[2]; return [.85, (o.y - .05 * S.size) / S.size]; } }
    ],
    still: .8,
    particle: function (ctx, k, r) {
      if (k === "ember") {
        var g = ctx.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, "#fff4c2"); g.addColorStop(.35, "#ffae3b"); g.addColorStop(1, "rgba(255,80,20,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
      } else { ctx.fillStyle = "#fff1d0"; H.ell(ctx, 0, 0, r * .45, r * .22); ctx.fill(); }
    },
    draw: function (ctx, S) {
      var u = S.size, lay = layout(S), rx = lay.rx, ry = lay.ry;
      ctx.rotate(Math.sin(S.p * Math.PI * 2) * .05);
      // heat glow and shadow
      var bottom = lay.layers[0].y;
      var g = ctx.createRadialGradient(0, bottom + .25 * u, 0, 0, bottom + .25 * u, 1.6 * u);
      g.addColorStop(0, "rgba(255,120,40," + (.15 + .25 * H.seg(S.p, .3, .6)) + ")"); g.addColorStop(1, "rgba(255,120,40,0)");
      ctx.fillStyle = g; ctx.fillRect(-2 * u, bottom - 1.5 * u, 4 * u, 3 * u);
      ctx.fillStyle = "rgba(0,0,0,.28)"; H.ell(ctx, 0, bottom + .3 * u, rx * 1.05, ry * .7); ctx.fill();
      lay.layers.forEach(function (o, i) {
        var l = o.l, y = o.y, t = l.t * u, w = rx * (l.k === "cheese" ? 1.02 : l.k === "lettuce" ? 1.08 : l.k === "onion" ? .85 : 1);
        ctx.save(); ctx.translate(Math.sin(S.p * 5 + i) * lay.ex * .08 * u, 0);
        if (l.k === "crown") {
          // domed top bun
          var gr = H.cyl(ctx, -w, w, l.top, "#f7c27f", "#b56a2b");
          ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(-w, y); ctx.bezierCurveTo(-w, y - t * 1.5, w, y - t * 1.5, w, y);
          ctx.ellipse(0, y, w, ry, 0, 0, Math.PI); ctx.fill();
          ctx.fillStyle = "#fff1d0";
          for (var s = 0; s < 16; s++) { var a = (s * 2.39 + S.p * 2) % (Math.PI * 2), d = .25 + (s * .37 % .7);
            var sx = Math.cos(a) * w * d, sy = y - t * .55 - Math.abs(Math.sin(a)) * t * .5 * d - (1 - d) * t * .5;
            if (Math.cos(a) > -1) { ctx.save(); ctx.translate(sx, sy); ctx.rotate(a); H.ell(ctx, 0, 0, .04 * u, .018 * u); ctx.fill(); ctx.restore(); } }
        } else if (l.k === "cheese") {
          ctx.fillStyle = l.side; ctx.beginPath(); ctx.moveTo(-w, y); ctx.lineTo(0, y + ry * 1.1); ctx.lineTo(w, y); ctx.lineTo(w, y + t); ctx.lineTo(0, y + ry * 1.1 + t * 2.4); ctx.lineTo(-w, y + t); ctx.fill();
          ctx.fillStyle = l.top; ctx.beginPath(); ctx.moveTo(-w, y); ctx.lineTo(0, y - ry * 1.1); ctx.lineTo(w, y); ctx.lineTo(0, y + ry * 1.1); ctx.fill();
        } else {
          ctx.fillStyle = l.side; ctx.fillRect(-w, y, 2 * w, t); H.ell(ctx, 0, y + t, w, ry); ctx.fill();
          if (l.k === "lettuce") { ctx.fillStyle = l.top; ctx.beginPath(); for (var q = 0; q <= 36; q++) { var an = q / 36 * Math.PI * 2, rr = 1 + Math.sin(an * 9) * .05; ctx.lineTo(Math.cos(an) * w * rr, y + Math.sin(an) * ry * rr); } ctx.fill(); }
          else {
            ctx.fillStyle = l.top; H.ell(ctx, 0, y, w, ry); ctx.fill();
            if (l.k === "tomato") { ctx.fillStyle = "#f2785f"; H.ell(ctx, 0, y, w * .55, ry * .55); ctx.fill(); }
            if (l.k === "onion") { ctx.strokeStyle = "#c7a3bf"; ctx.lineWidth = 2; H.ell(ctx, 0, y, w * .7, ry * .7); ctx.stroke(); }
            if (l.k === "patty") { ctx.fillStyle = "rgba(0,0,0,.25)"; for (var m = 0; m < 5; m++) { ctx.fillRect(-w * .7 + m * w * .32, y - ry * .5, w * .12, ry * .12); } }
            if (l.k === "bun") { ctx.fillStyle = "#f4cf96"; H.ell(ctx, 0, y, w * .9, ry * .85); ctx.fill(); }
          }
        }
        ctx.restore();
      });
      // steam once it's assembled
      var st = H.seg(S.p, .62, .9);
      if (st > 0) { ctx.strokeStyle = "rgba(255,255,255," + (.35 * st) + ")"; ctx.lineWidth = 3; ctx.lineCap = "round";
        var topY = lay.layers[6].y - .8 * u;
        for (var w2 = 0; w2 < 3; w2++) { var x0 = (-.35 + w2 * .35) * u; ctx.beginPath(); ctx.moveTo(x0, topY);
          for (var z = 1; z <= 10; z++) ctx.lineTo(x0 + Math.sin(z * .8 + S.p * 12 + w2) * .07 * u, topY - z * .05 * u * st * 1.4); ctx.stroke(); } }
    }
  });
})();
