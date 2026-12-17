/* Bay Street Auto: a wheel that spins, comes apart for inspection, then goes back on. */
(function () {
  var H = ScrollHero.H;
  function tyre(ctx, u, rot) {
    ctx.fillStyle = "#1b1d21"; ctx.beginPath(); ctx.arc(0, 0, u, 0, 7); ctx.arc(0, 0, .64 * u, 0, 7, true); ctx.fill();
    var g = ctx.createRadialGradient(0, 0, .64 * u, 0, 0, u); g.addColorStop(0, "#3a3d44"); g.addColorStop(.25, "#22252a"); g.addColorStop(1, "#101215");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, .97 * u, 0, 7); ctx.arc(0, 0, .66 * u, 0, 7, true); ctx.fill();
    ctx.strokeStyle = "#0b0c0e"; ctx.lineWidth = Math.max(2, u * .035);
    for (var i = 0; i < 36; i++) { var a = rot + i * Math.PI / 18; ctx.beginPath(); ctx.moveTo(Math.cos(a) * .9 * u, Math.sin(a) * .9 * u); ctx.lineTo(Math.cos(a + .05) * u, Math.sin(a + .05) * u); ctx.stroke(); }
    ctx.strokeStyle = "rgba(255,255,255,.08)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, .8 * u, Math.PI * 1.1, Math.PI * 1.6); ctx.stroke();
  }
  function rim(ctx, u, rot) {
    var g = ctx.createRadialGradient(-.2 * u, -.25 * u, .05 * u, 0, 0, .66 * u); g.addColorStop(0, "#ffffff"); g.addColorStop(.5, "#c9d1da"); g.addColorStop(1, "#7d8895");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, .65 * u, 0, 7); ctx.fill();
    // five windows between the spokes
    ctx.fillStyle = "#22262c";
    for (var i = 0; i < 5; i++) { var a = rot + i * Math.PI * 2 / 5 + Math.PI / 5;
      ctx.beginPath(); ctx.arc(0, 0, .55 * u, a - .42, a + .42); ctx.arc(0, 0, .25 * u, a + .3, a - .3, true); ctx.closePath(); ctx.fill(); }
    ctx.strokeStyle = "#5c6672"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, .6 * u, 0, 7); ctx.stroke();
    ctx.fillStyle = "#e7ecf1"; ctx.beginPath(); ctx.arc(0, 0, .17 * u, 0, 7); ctx.fill();
    ctx.fillStyle = "#4b5560"; for (var b = 0; b < 5; b++) { var a2 = rot + b * Math.PI * 2 / 5 + .6; ctx.beginPath(); ctx.arc(Math.cos(a2) * .11 * u, Math.sin(a2) * .11 * u, .022 * u, 0, 7); ctx.fill(); }
  }
  function disc(ctx, u, rot, accent) {
    var g = ctx.createRadialGradient(0, 0, .1 * u, 0, 0, .56 * u); g.addColorStop(0, "#9aa3ad"); g.addColorStop(1, "#5d6670");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, .56 * u, 0, 7); ctx.fill();
    ctx.fillStyle = "#3b424a"; for (var i = 0; i < 18; i++) { var a = rot + i * Math.PI / 9, r = i % 2 ? .4 : .47; ctx.beginPath(); ctx.arc(Math.cos(a) * r * u, Math.sin(a) * r * u, .018 * u, 0, 7); ctx.fill(); }
    ctx.fillStyle = "#4b535c"; ctx.beginPath(); ctx.arc(0, 0, .22 * u, 0, 7); ctx.fill();
    // caliper
    ctx.save(); ctx.rotate(-.7); ctx.fillStyle = accent; H.rr(ctx, .36 * u, -.2 * u, .3 * u, .4 * u, .08 * u); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.35)"; H.rr(ctx, .4 * u, -.15 * u, .06 * u, .3 * u, .03 * u); ctx.fill(); ctx.restore();
  }
  ScrollHero({
    label: "Servicing, inspection and repairs",
    layout: "block", words: false, x: .36,
    // blueprint paper: fine grid, heavier major lines, a drawing border and centre marks
    staticBackdrop: function (ctx, S) {
      var W = S.W, h = S.H, i;
      ctx.lineWidth = 1;
      for (i = 0; i < W; i += 24) { ctx.strokeStyle = i % 120 ? "rgba(234,244,255,.05)" : "rgba(234,244,255,.12)"; ctx.beginPath(); ctx.moveTo(i + .5, 0); ctx.lineTo(i + .5, h); ctx.stroke(); }
      for (i = 0; i < h; i += 24) { ctx.strokeStyle = i % 120 ? "rgba(234,244,255,.05)" : "rgba(234,244,255,.12)"; ctx.beginPath(); ctx.moveTo(0, i + .5); ctx.lineTo(W, i + .5); ctx.stroke(); }
      var m = S.mobile ? 10 : 18; ctx.strokeStyle = "rgba(234,244,255,.45)"; ctx.lineWidth = 1.5; ctx.strokeRect(m, m + (S.mobile ? 70 : 76), W - 2 * m, h - 2 * m - (S.mobile ? 70 : 76));
      ctx.setLineDash([14, 6, 3, 6]); ctx.strokeStyle = "rgba(234,244,255,.3)"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(S.cx - S.size * 1.9, S.cy); ctx.lineTo(S.cx + S.size * 1.9, S.cy); ctx.moveTo(S.cx, S.cy - S.size * 1.6); ctx.lineTo(S.cx, S.cy + S.size * 1.6); ctx.stroke();
      ctx.setLineDash([]);
    },
    accent: "#98d9ff",
    chapters: [
      { bg: "#0d2c52", ink: "#eaf4ff", word: "Service", kicker: "Sheet 01 / 03 \u00b7 Service", title: "Routine servicing, done properly.", text: "Oil, filters, fluids and a full check, with the price agreed before we start." },
      { bg: "#123a68", ink: "#eaf4ff", word: "Inspect", kicker: "Sheet 02 / 03 \u00b7 Inspection", title: "We show you what we find.", text: "Tyres, brakes and suspension checked, then explained in plain words." },
      { bg: "#0a2342", ink: "#eaf4ff", word: "Drive", kicker: "Sheet 03 / 03 \u00b7 Road test", title: "Back on the road.", text: "Monday to Saturday, 8 am to 5 pm, in Bridgetown." }
    ],
    particles: { count: 10, kinds: ["nut", "bolt"], seed: 3 },
    orbit: [2.2, 1.9, 1.6, 3],
    callouts: [
      { chapter: 1, value: "Brakes", label: "Pads and discs", at: function (S) { var e = ex(S); return [.55 + e * .55, -.3 - e * .4]; }, side: -1, dy: -.62 },
      { chapter: 1, value: "Tyres", label: "Tread and pressure", at: function (S) { var e = ex(S); return [.95 + e * .2, .1 - e * .2]; }, dy: .35 },
      { chapter: 1, value: "Wheels", label: "Balance and alignment", at: function (S) { var e = ex(S); return [-.2 - e * .5, .35 + e * .3]; }, side: -1, dy: .5 }
    ],
    still: .5,
    particle: function (ctx, k, r) {
      ctx.fillStyle = "#c3ccd6"; ctx.strokeStyle = "#7d8895"; ctx.lineWidth = 1.2;
      if (k === "nut") { ctx.beginPath(); for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3; ctx.lineTo(Math.cos(a) * r * .7, Math.sin(a) * r * .7); } ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.beginPath(); ctx.arc(0, 0, r * .3, 0, 7); ctx.fill(); }
      else { H.rr(ctx, -r * .15, -r * .9, r * .3, r * 1.5, r * .08); ctx.fill(); H.rr(ctx, -r * .35, -r * .95, r * .7, r * .28, r * .06); ctx.fill(); ctx.stroke(); }
    },
    draw: function (ctx, S) {
      var u = S.size * 1.05, e = ex(S), rot = S.p * 18;
      // speed arcs in the last chapter
      var sp = H.seg(S.p, .7, 1);
      if (sp > 0) { ctx.strokeStyle = "rgba(255,255,255," + (.5 * sp) + ")"; ctx.lineCap = "round";
        for (var i = 0; i < 4; i++) { ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, u * (1.12 + i * .07), rot * .3 + i, rot * .3 + i + .9 * sp); ctx.stroke(); } }
      ctx.fillStyle = "rgba(0,0,0,.22)"; H.ell(ctx, 0, u * 1.08, u * .9, u * .1); ctx.fill();
      // back to front: disc (pushed back up-right), tyre, rim (pulled forward down-left)
      ctx.save(); ctx.translate(e * .95 * u, -e * .7 * u); ctx.scale(1 - e * .12, 1 - e * .12); disc(ctx, u, rot * .9, S.accent === "#98d9ff" ? "#ff6a3d" : S.accent); ctx.restore();
      ctx.save(); tyre(ctx, u, rot); ctx.restore();
      ctx.save(); ctx.translate(-e * .7 * u, e * .45 * u); ctx.scale(1 + e * .08, 1 + e * .08); rim(ctx, u, rot); ctx.restore();
    }
  });
  function ex(S) { return H.inout(H.seg(S.p, .3, .45)) * (1 - H.inout(H.seg(S.p, .6, .72))); }
})();
