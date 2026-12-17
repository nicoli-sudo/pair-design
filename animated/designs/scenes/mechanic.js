/* Precision Motor Works: meshing gears that turn as you scroll and open up for repair. */
(function () {
  var H = ScrollHero.H;
  function gear(ctx, r, teeth, rot, light, dark) {
    var inner = r * .84, depth = r * .14;
    ctx.beginPath();
    for (var i = 0; i < teeth; i++) {
      var a = rot + i * Math.PI * 2 / teeth, w = Math.PI / teeth;
      ctx.lineTo(Math.cos(a - w * .55) * inner, Math.sin(a - w * .55) * inner);
      ctx.lineTo(Math.cos(a - w * .32) * (inner + depth), Math.sin(a - w * .32) * (inner + depth));
      ctx.lineTo(Math.cos(a + w * .32) * (inner + depth), Math.sin(a + w * .32) * (inner + depth));
      ctx.lineTo(Math.cos(a + w * .55) * inner, Math.sin(a + w * .55) * inner);
    }
    ctx.closePath();
    var g = ctx.createRadialGradient(-r * .3, -r * .35, r * .1, 0, 0, r * 1.05); g.addColorStop(0, light); g.addColorStop(1, dark);
    ctx.fillStyle = g; ctx.fill();
    // cut-outs between the spokes
    ctx.save(); ctx.globalCompositeOperation = "destination-out";
    for (var s = 0; s < 5; s++) { var b = rot + s * Math.PI * 2 / 5 + .6; ctx.beginPath(); ctx.arc(Math.cos(b) * r * .5, Math.sin(b) * r * .5, r * .17, 0, 7); ctx.fill(); }
    ctx.beginPath(); ctx.arc(0, 0, r * .14, 0, 7); ctx.fill(); ctx.restore();
    ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0, 0, r * .72, 0, 7); ctx.stroke();
    ctx.strokeStyle = dark; ctx.lineWidth = r * .05; ctx.beginPath(); ctx.arc(0, 0, r * .2, 0, 7); ctx.stroke();
  }
  function spanner(ctx, u) {
    ctx.fillStyle = "#e6ebe0"; ctx.strokeStyle = "#8e9786"; ctx.lineWidth = 1.5;
    ctx.beginPath(); H.rr(ctx, -1.05 * u, -.07 * u, 2.1 * u, .14 * u, .07 * u); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(1.1 * u, 0, .2 * u, .9, Math.PI * 2 - .9); ctx.lineTo(1.1 * u + .06 * u, -.07 * u); ctx.lineTo(.98 * u, -.07 * u); ctx.lineTo(.98 * u, .07 * u); ctx.lineTo(1.1 * u + .06 * u, .07 * u); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(-1.1 * u, 0, .17 * u, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#8e9786"; ctx.beginPath(); for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3; ctx.lineTo(-1.1 * u + Math.cos(a) * .08 * u, Math.sin(a) * .08 * u); } ctx.fill();
  }
  function ex(S) { return H.inout(H.seg(S.p, .3, .46)) * (1 - H.inout(H.seg(S.p, .6, .74))); }
  var G = [ // x, y, radius, teeth, direction, speed ratio
    { x: -.32, y: .12, r: .78, t: 16, d: 1, k: 1, ox: -.45, oy: .25 },
    { x: .63, y: .32, r: .5, t: 10, d: -1, k: 1.6, ox: .45, oy: .3 },
    { x: .38, y: -.62, r: .36, t: 7, d: -1, k: 2.2, ox: .3, oy: -.45 }
  ];
  ScrollHero({
    label: "Diagnostics and repairs",
    layout: "right", words: false, transition: "stripes",
    backdrop: function (ctx, S) {
      var fs = S.mobile ? S.W * .5 : S.H * .62;
      ctx.font = "900 " + fs + "px " + getComputedStyle(document.body).fontFamily; ctx.textBaseline = "alphabetic";
      ctx.textAlign = S.mobile ? "right" : "left"; ctx.strokeStyle = S.ink; ctx.globalAlpha = .16; ctx.lineWidth = 2;
      ctx.strokeText("0" + (S.idx + 1), S.mobile ? S.W - 12 : S.W * .04, S.mobile ? fs * .9 + 70 : S.H * .96);
    },
    accent: "#d9ed81",
    chapters: [
      { bg: "#141c10", ink: "#f2f5ed", word: "Diagnose", title: "Find the real fault.", text: "Computer diagnostics and an experienced ear, so you only pay for what the car needs." },
      { bg: "#2d3f1f", ink: "#f2f5ed", word: "Repair", title: "Repairs explained first.", text: "We talk you through the work and the estimate before a single bolt turns." },
      { bg: "#d9ed81", ink: "#1a2410", word: "Return", title: "Meet your mechanic.", text: "Monday to Friday, 8 am to 5 pm, in Warrens. Ask us about home visits." }
    ],
    particles: { count: 12, kinds: ["washer", "bolt"], seed: 9 },
    orbit: [1.45, 1.3, 1.25, 1.7],
    callouts: [
      { chapter: 1, value: "Engine", label: "Diagnostics and tuning", at: function (S) { var e = ex(S); return [G[0].x + G[0].ox * e + .1, G[0].y + G[0].oy * e - .55]; } },
      { chapter: 1, value: "Gearbox", label: "Clutch and transmission", at: function (S) { var e = ex(S); return [G[1].x + G[1].ox * e + .15, G[1].y + G[1].oy * e + .3]; } },
      { chapter: 1, value: "Suspension", label: "Shocks and bushes", at: function (S) { var e = ex(S); return [G[2].x + G[2].ox * e + .2, G[2].y + G[2].oy * e]; } }
    ],
    still: .5,
    particle: function (ctx, k, r) {
      ctx.fillStyle = "#cfd6c6"; ctx.strokeStyle = "#7f8876"; ctx.lineWidth = 1.2;
      if (k === "washer") { ctx.beginPath(); ctx.arc(0, 0, r * .6, 0, 7); ctx.arc(0, 0, r * .25, 0, 7, true); ctx.fill(); ctx.stroke(); }
      else { H.rr(ctx, -r * .14, -r * .85, r * .28, r * 1.4, r * .07); ctx.fill(); H.rr(ctx, -r * .32, -r * .9, r * .64, r * .26, r * .05); ctx.fill(); ctx.stroke(); }
    },
    draw: function (ctx, S) {
      var u = S.size * .95, e = ex(S), rot = S.p * 9;
      ctx.fillStyle = "rgba(0,0,0,.2)"; H.ell(ctx, 0, u * 1.05, u * 1.2, u * .1); ctx.fill();
      G.forEach(function (g, i) {
        ctx.save(); ctx.translate((g.x + g.ox * e) * u, (g.y + g.oy * e) * u);
        var light = i === 0 ? "#f4f7ef" : i === 1 ? "#e3f0a4" : "#c9d0c0", dark = i === 0 ? "#7b8572" : i === 1 ? "#839a2c" : "#6a7262";
        gear(ctx, g.r * u, g.t, g.d * rot * g.k / 1 + (i === 1 ? .16 : i === 2 ? .2 : 0), light, dark); ctx.restore();
      });
      var sw = H.inout(H.seg(S.p, .68, 1));
      ctx.save(); ctx.translate(-.05 * u, .1 * u); ctx.rotate(-.55 + sw * .55 - e * .3); ctx.translate(0, e * .9 * u); ctx.globalAlpha = .96; spanner(ctx, u * .85); ctx.restore();
    }
  });
})();
