/* Salt & Garden: a plate that turns while the dish is built on it, piece by piece. */
(function () {
  var H = ScrollHero.H;
  function view(S) { var p = S.p; return { th: p * 2.2 - .6, k: H.lerp(.46, .62, H.inout(H.seg(p, .6, 1))), rx: 1.15 * S.size, ry: 1.15 * S.size }; }
  // a point on the plate (unit circle) to the screen
  function proj(x, y, v) { var c = Math.cos(v.th), s = Math.sin(v.th); return [(x * c - y * s) * v.rx, (x * s + y * c) * v.ry * v.k]; }
  var ITEMS = [ // x, y on the plate, own rotation, kind, landing window
    { x: -.05, y: .05, r: .2, k: "sauce", a: .02, b: .16 },
    { x: 0, y: -.02, r: -.35, k: "fish", a: .08, b: .26 },
    { x: .38, y: -.28, r: 0, k: "lemon", a: .34, b: .46 },
    { x: -.36, y: .3, r: 0, k: "tomato", a: .38, b: .5 }, { x: -.22, y: .42, r: 0, k: "tomato", a: .41, b: .53 }, { x: .3, y: .36, r: 0, k: "tomato", a: .44, b: .56 },
    { x: -.42, y: -.18, r: .8, k: "herb", a: .46, b: .58 }, { x: .12, y: -.42, r: -.4, k: "herb", a: .49, b: .61 }, { x: .48, y: .1, r: 2.2, k: "herb", a: .52, b: .64 }, { x: -.05, y: .3, r: 1.4, k: "herb", a: .55, b: .66 }
  ];
  function item(ctx, k, u) {
    if (k === "sauce") { ctx.strokeStyle = "#d9772b"; ctx.lineCap = "round"; ctx.lineWidth = u * .09; ctx.beginPath(); ctx.arc(0, 0, u * .42, -.4, 2.6); ctx.stroke(); ctx.strokeStyle = "rgba(255,210,150,.6)"; ctx.lineWidth = u * .025; ctx.beginPath(); ctx.arc(0, 0, u * .42, -.2, 2.2); ctx.stroke(); }
    else if (k === "fish") {
      var g = ctx.createLinearGradient(0, -u * .2, 0, u * .2); g.addColorStop(0, "#f3c07a"); g.addColorStop(1, "#c98a3e");
      ctx.fillStyle = g; H.rr(ctx, -u * .5, -u * .19, u, u * .38, u * .18); ctx.fill();
      ctx.strokeStyle = "rgba(90,45,15,.55)"; ctx.lineWidth = u * .035; ctx.lineCap = "round";
      for (var i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-u * .32 + i * u * .2, -u * .14); ctx.lineTo(-u * .2 + i * u * .2, u * .14); ctx.stroke(); }
      ctx.fillStyle = "rgba(255,255,255,.3)"; H.rr(ctx, -u * .4, -u * .15, u * .5, u * .06, u * .03); ctx.fill();
    } else if (k === "lemon") {
      ctx.fillStyle = "#f2c230"; ctx.beginPath(); ctx.arc(0, 0, u * .16, 0, 7); ctx.fill(); ctx.fillStyle = "#fbe99a"; ctx.beginPath(); ctx.arc(0, 0, u * .13, 0, 7); ctx.fill();
      ctx.strokeStyle = "#f2c230"; ctx.lineWidth = 1.2; for (var s = 0; s < 8; s++) { var a = s * Math.PI / 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * u * .12, Math.sin(a) * u * .12); ctx.stroke(); }
    } else if (k === "tomato") {
      ctx.fillStyle = "#d9412f"; ctx.beginPath(); ctx.arc(0, 0, u * .085, 0, 7); ctx.fill(); ctx.fillStyle = "rgba(255,255,255,.5)"; ctx.beginPath(); ctx.arc(-u * .03, -u * .03, u * .022, 0, 7); ctx.fill();
      ctx.fillStyle = "#4f8a3a"; ctx.beginPath(); ctx.arc(0, -u * .07, u * .02, 0, 7); ctx.fill();
    } else { leaf(ctx, u * .14, "#4f8a3a"); }
  }
  function leaf(ctx, r, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-r, 0); ctx.quadraticCurveTo(0, -r * .8, r, 0); ctx.quadraticCurveTo(0, r * .8, -r, 0); ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,.45)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-r * .8, 0); ctx.lineTo(r * .8, 0); ctx.stroke(); }
  function anchor(i) { return function (S) { var v = view(S), it = ITEMS[i], q = proj(it.x, it.y, v); return [q[0] / S.size, q[1] / S.size]; }; }
  ScrollHero({
    label: "Seafood and garden produce",
    layout: "card", words: false, transition: "circle", x: .68,
    accent: "#f4c2bb",
    scale: 1.2,
    chapters: [
      { bg: "#fff4ec", ink: "#4b2931", word: "Seafood", kicker: "From the sea", title: "Fresh off the boat.", text: "Line-caught fish from the morning market, cooked simply." },
      { bg: "#b9c9a7", ink: "#1f2a1a", word: "Garden", kicker: "From the garden", title: "Herbs from our garden.", text: "Picked an hour before service and finished with lemon butter." },
      { bg: "#4b2931", ink: "#fff4ec", word: "Supper", kicker: "For the evening", title: "Stay for supper.", text: "Tuesday to Sunday, 5 pm to 10 pm, in Holetown." }
    ],
    particles: { count: 14, kinds: ["leaf", "pepper", "leaf", "salt"], seed: 21 },
    orbit: [2.3, 1.7, 1.5, 3],
    callouts: [
      { chapter: 1, value: "Catch of the day", label: "From the morning market", at: anchor(1), dy: -.75 },
      { chapter: 1, value: "Lemon butter", label: "Made in house", at: anchor(2), dy: -.3 },
      { chapter: 1, value: "Garden herbs", label: "Picked daily", at: anchor(8), dy: .45 }
    ],
    still: .7,
    particle: function (ctx, k, r) {
      if (k === "leaf") leaf(ctx, r * .8, "#5d9a45");
      else if (k === "pepper") { ctx.fillStyle = "#3b2a22"; ctx.beginPath(); ctx.arc(0, 0, r * .22, 0, 7); ctx.fill(); }
      else { ctx.fillStyle = "rgba(255,255,255,.9)"; ctx.fillRect(-r * .12, -r * .12, r * .24, r * .24); }
    },
    draw: function (ctx, S) {
      var u = S.size, v = view(S);
      // shadow, plate rim, plate well
      ctx.fillStyle = "rgba(40,20,20,.18)"; H.ell(ctx, u * .06, u * .14, v.rx * 1.02, v.ry * v.k * 1.02 + u * .06); ctx.fill();
      ctx.fillStyle = "#e9e2da"; H.ell(ctx, 0, u * .05, v.rx, v.ry * v.k); ctx.fill();
      var g = ctx.createLinearGradient(0, -v.ry * v.k, 0, v.ry * v.k); g.addColorStop(0, "#ffffff"); g.addColorStop(1, "#efe9e1");
      ctx.fillStyle = g; H.ell(ctx, 0, 0, v.rx, v.ry * v.k); ctx.fill();
      ctx.fillStyle = "#f7f3ee"; H.ell(ctx, 0, 0, v.rx * .7, v.ry * v.k * .7); ctx.fill();
      ctx.strokeStyle = "rgba(0,0,0,.06)"; ctx.lineWidth = 2; H.ell(ctx, 0, 0, v.rx * .7, v.ry * v.k * .7); ctx.stroke();
      ctx.strokeStyle = S.accent; ctx.lineWidth = 2; H.ell(ctx, 0, 0, v.rx * .92, v.ry * v.k * .92); ctx.stroke();
      ITEMS.forEach(function (it) {
        var t = H.seg(S.p, it.a, it.b); if (t <= 0) return;
        var land = H.ease(t), q = proj(it.x, it.y, v), lift = (1 - land) * u * 1.4;
        ctx.save(); ctx.globalAlpha = H.clamp(t * 3); ctx.translate(q[0], q[1] - lift);
        if (t < 1) { ctx.save(); ctx.globalAlpha = .15 * land; ctx.fillStyle = "#000"; H.ell(ctx, 0, lift, u * .12, u * .05); ctx.fill(); ctx.restore(); }
        ctx.scale(1, v.k + (1 - land) * (1 - v.k)); ctx.rotate(v.th + it.r);
        item(ctx, it.k, u * (it.k === "sauce" ? 1.1 : 1)); ctx.restore();
      });
      var st = H.seg(S.p, .7, .95);
      if (st > 0) { ctx.strokeStyle = "rgba(255,255,255," + (.5 * st) + ")"; ctx.lineWidth = 3; ctx.lineCap = "round";
        for (var w = 0; w < 3; w++) { var x0 = (-.25 + w * .25) * u, y0 = -u * .2; ctx.beginPath(); ctx.moveTo(x0, y0);
          for (var z = 1; z <= 10; z++) ctx.lineTo(x0 + Math.sin(z * .8 + S.p * 14 + w) * .06 * u, y0 - z * .06 * u * st); ctx.stroke(); } }
    }
  });
})();
