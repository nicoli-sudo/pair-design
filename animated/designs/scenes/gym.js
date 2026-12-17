/* Breakline Fitness: a barbell that loads itself, lifts and spins. */
(function () {
  var H = ScrollHero.H;
  var PL = [ { ry: .78, c: "#3a5bd9", a: .03, b: .14 }, { ry: .66, c: "#f2c230", a: .1, b: .21 }, { ry: .52, c: "#3fb07a", a: .17, b: .28 } ];
  function lift(S) { return H.inout(H.seg(S.p, .36, .56)); }
  function plateX(i, S) { var u = S.size * .8, t = H.ease(H.seg(S.p, PL[i].a, PL[i].b)); return H.lerp(3.2 * u + i * .3 * u, .95 * u + i * .2 * u, t); }
  function plate(ctx, x, dir, ry, col, spin) {
    var rx = ry * .3, th = ry * .16;
    // edge band
    ctx.fillStyle = "#11141c"; ctx.fillRect(Math.min(x, x + dir * th), -ry, th, ry * 2);
    H.ell(ctx, x + dir * th, 0, rx, ry); ctx.fill();
    // face
    var fg = ctx.createLinearGradient(x - rx, -ry, x + rx, ry); fg.addColorStop(0, col); fg.addColorStop(1, "#141826");
    ctx.fillStyle = fg; H.ell(ctx, x, 0, rx, ry); ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = ry * .06; H.ell(ctx, x, 0, rx * .86, ry * .86); ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,.12)"; ctx.lineWidth = 1.5; H.ell(ctx, x, 0, rx * .55, ry * .55); ctx.stroke();
    // a spinning highlight on the face
    ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = ry * .05; ctx.beginPath(); ctx.ellipse(x, 0, rx * .7, ry * .7, 0, spin, spin + .9); ctx.stroke();
    ctx.fillStyle = "#c9ced8"; H.ell(ctx, x, 0, rx * .2, ry * .14); ctx.fill();
  }
  ScrollHero({
    label: "Strength training and classes",
    layout: "center", words: false, transition: "wipe", y: .4, scale: .85,
    backdrop: function (ctx, S) {
      var w = S.chapter.word.toUpperCase(), fs = S.mobile ? S.H * .13 : S.H * .3;
      ctx.font = "900 " + fs + "px " + getComputedStyle(document.body).fontFamily; ctx.textBaseline = "middle"; ctx.textAlign = "left";
      var unit = ctx.measureText(w + " ").width;
      [-.36, 0, .36].forEach(function (r, i) {
        var y = S.cy + r * S.H * (S.mobile ? .55 : 1), dir = i % 2 ? -1 : 1, off = ((dir * S.p * S.W * 1.2) % unit + unit) % unit;
        ctx.save(); ctx.translate(0, y);
        if (i === 1) { ctx.scale(1 + S.lt * .25, 1); ctx.fillStyle = S.ink; ctx.globalAlpha = .1; }
        else { ctx.strokeStyle = S.ink; ctx.globalAlpha = .22; ctx.lineWidth = 1.5; }
        for (var x = -unit + off - S.W * .2; x < S.W * 1.1; x += unit) { if (i === 1) ctx.fillText(w, x, 0); else ctx.strokeText(w, x, 0); }
        ctx.restore();
      });
    },
    accent: "#8fb3ff",
    mobileScale: .72,
    chapters: [
      { bg: "#0d1220", ink: "#eef3ff", word: "Lift", title: "Load the bar.", text: "Racks, platforms and free weights across an open training floor." },
      { bg: "#2f5bff", ink: "#ffffff", word: "Push", title: "Push a little further.", text: "Coaches who know your name, and classes that keep the energy up." },
      { bg: "#8fb3ff", ink: "#0b1430", word: "Repeat", title: "Stronger every session.", text: "Monday to Saturday in Wildey. Your first visit is on us." }
    ],
    particles: { count: 16, kinds: ["chalk"], seed: 13 },
    orbit: [2.6, 2.2, 1.9, 3.4],
    callouts: [
      { chapter: 1, value: "Open floor", label: "Racks and platforms", at: function (S) { return [1.25 * .8, -.5 - lift(S) * .45]; } },
      { chapter: 1, value: "Classes", label: "Coached and high energy", at: function (S) { return [.3, -lift(S) * .36]; }, dy: .75 }
    ],
    still: .5,
    particle: function (ctx, k, r) { var g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * .4); g.addColorStop(0, "rgba(255,255,255,.8)"); g.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * .4, 0, 7); ctx.fill(); },
    draw: function (ctx, S) {
      var u = S.size * .8, L = lift(S), p = S.p;
      var y = -L * .45 * u, tilt = Math.sin(p * Math.PI * 3) * .05 * (1 - H.seg(p, .8, 1));
      var spin = p * 22;
      ctx.fillStyle = "rgba(0,0,0,.25)"; H.ell(ctx, 0, u * 1.05, u * 1.9 * (1 - L * .2), u * .1); ctx.fill();
      ctx.translate(0, y); ctx.rotate(tilt);
      var sag = L * .06 * u;
      // bar
      var bg = ctx.createLinearGradient(0, -u * .05, 0, u * .05); bg.addColorStop(0, "#f3f5f8"); bg.addColorStop(.5, "#9aa3b2"); bg.addColorStop(1, "#5d6575");
      ctx.strokeStyle = bg; ctx.lineWidth = u * .08; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-1.95 * u, sag); ctx.quadraticCurveTo(0, -sag, 1.95 * u, sag); ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,.25)"; ctx.lineWidth = 1; for (var k = -8; k <= 8; k++) { if (Math.abs(k) < 3) continue; ctx.beginPath(); ctx.moveTo(k * .09 * u, -u * .03); ctx.lineTo(k * .09 * u + 4, u * .03); ctx.stroke(); }
      // sleeves
      [-1, 1].forEach(function (d) { ctx.fillStyle = "#b8bfcb"; H.rr(ctx, d > 0 ? .85 * u : -2 * u, -u * .07 + sag, 1.15 * u, u * .14, u * .05); ctx.fill(); });
      // plates: biggest closest to the centre, loaded from outside in
      [-1, 1].forEach(function (d) {
        for (var i = 0; i < PL.length; i++) { var x = d * plateX(i, S); if (H.seg(p, PL[i].a, PL[i].b) <= 0) continue; plate(ctx, x, d, PL[i].ry * u, PL[i].c, spin * d + i); }
        var cl = H.ease(H.seg(p, .28, .34)); if (cl > 0) { ctx.fillStyle = "#e9edf3"; H.rr(ctx, d * (1.6 * u + (1 - cl) * u) - .06 * u, -u * .12 + sag, .12 * u, u * .24, u * .03); ctx.fill(); }
      });
    }
  });
})();
