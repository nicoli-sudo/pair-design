/* Coastline Rentals: a car on a coast road, from morning pick-up to sunset. */
(function () {
  var H = ScrollHero.H;
  function palm(ctx, x, y, h, c) {
    ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = h * .05; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + h * .12, y - h * .5, x + h * .05, y - h); ctx.stroke();
    var tx = x + h * .05, ty = y - h;
    for (var i = 0; i < 6; i++) { var a = -Math.PI / 2 + (i - 2.5) * .55; ctx.beginPath(); ctx.moveTo(tx, ty);
      ctx.quadraticCurveTo(tx + Math.cos(a) * h * .3, ty + Math.sin(a) * h * .3 - h * .06, tx + Math.cos(a) * h * .45, ty + Math.sin(a) * h * .3 + h * .12);
      ctx.quadraticCurveTo(tx + Math.cos(a) * h * .25, ty + Math.sin(a) * h * .2, tx, ty); ctx.fill(); }
  }
  function wheel(ctx, x, y, r, rot) {
    ctx.fillStyle = "#16181b"; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    ctx.fillStyle = "#d4dbe0"; ctx.beginPath(); ctx.arc(x, y, r * .58, 0, 7); ctx.fill();
    ctx.strokeStyle = "#7b858e"; ctx.lineWidth = r * .12;
    for (var i = 0; i < 5; i++) { var a = rot + i * Math.PI * 2 / 5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * r * .55, y + Math.sin(a) * r * .55); ctx.stroke(); }
    ctx.fillStyle = "#59636c"; ctx.beginPath(); ctx.arc(x, y, r * .14, 0, 7); ctx.fill();
  }
  ScrollHero({
    label: "Car rental around Barbados",
    layout: "top", words: false, progressBar: false, y: .66,
    // a little route map: airport, coast, sunset, with the car's progress along it
    overlay: function (ctx, S) {
      var y = S.H - (S.mobile ? 22 : 40), x0 = S.W * (S.mobile ? .12 : .3), x1 = S.W * (S.mobile ? .88 : .7), stops = ["Airport", "Coast", "Sunset"];
      var col = S.mobile ? S.ink : "#ffffff", px = x0 + (x1 - x0) * Math.min(1, S.p * 1.25);
      ctx.strokeStyle = col; ctx.globalAlpha = .4; ctx.lineWidth = 2; ctx.setLineDash([2, 7]); ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); ctx.setLineDash([]);
      ctx.globalAlpha = 1; ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(px, y); ctx.stroke();
      ctx.font = "700 " + (S.mobile ? 11 : 12) + "px " + getComputedStyle(document.body).fontFamily; ctx.textAlign = "center"; ctx.textBaseline = "bottom";
      stops.forEach(function (t, i) { var x = x0 + (x1 - x0) * i / 2, on = px >= x - 1; ctx.fillStyle = col; ctx.globalAlpha = on ? 1 : .45; ctx.beginPath(); ctx.arc(x, y, on ? 5 : 4, 0, 7); ctx.fill(); ctx.fillText(t.toUpperCase(), x, y - 10); ctx.globalAlpha = 1; });
      ctx.fillStyle = "#88e7da"; ctx.beginPath(); ctx.arc(px, y, 7, 0, 7); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke();
    },
    accent: "#88e7da",
    chapters: [
      { bg: "#f6c9a8", ink: "#2a1a12", word: "Airport", title: "Keys at the airport.", text: "We meet you at arrivals or your hotel, with the car cleaned and ready to go." },
      { bg: "#88e7da", ink: "#06333a", word: "Coast", title: "Explore at your own pace.", text: "Easy automatic cars for the beaches of the west coast or the cliffs of the east." },
      { bg: "#1d3d52", ink: "#eafffb", word: "Sunset", title: "Stay out for sunset.", text: "Open daily, 7 am to 8 pm, in Christ Church." }
    ],
    still: .4,
    draw: function (ctx, S) {
      var u = S.size, p = S.p, left = -S.cx, right = S.W - S.cx;
      var dusk = H.seg(p, .66, .9);
      // sun: rises, then sets behind the horizon
      var sunY = H.lerp(-.9, -1.4, H.seg(p, 0, .4)) + H.inout(dusk) * 1.6;
      var sx = right * .55;
      var sg = ctx.createRadialGradient(sx, sunY * u, 0, sx, sunY * u, u * .9);
      sg.addColorStop(0, dusk > .1 ? "rgba(255,170,90,.9)" : "rgba(255,248,220,.95)"); sg.addColorStop(.35, "rgba(255,200,120,.45)"); sg.addColorStop(1, "rgba(255,200,120,0)");
      ctx.fillStyle = sg; ctx.fillRect(left, -S.H, S.W, S.H * 2);
      ctx.fillStyle = dusk > .1 ? "#ffb26b" : "#fff6dc"; ctx.beginPath(); ctx.arc(sx, sunY * u, u * .22, 0, 7); ctx.fill();
      // sea line and far hills
      var horizon = .2 * u;
      ctx.fillStyle = dusk > .5 ? "rgba(10,30,45,.6)" : "rgba(0,90,110,.28)"; ctx.fillRect(left, horizon, S.W, .25 * u);
      ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 1.5;
      for (var w = 0; w < 6; w++) { var wx = left + ((w * 230 - p * 400) % (S.W + 200) + S.W + 200) % (S.W + 200) - 100; ctx.beginPath(); ctx.moveTo(wx, horizon + .1 * u); ctx.lineTo(wx + 60, horizon + .1 * u); ctx.stroke(); }
      // palms passing behind the road (parallax)
      var pc = dusk > .5 ? "#0f2433" : "#1f6b5c";
      for (var i = 0; i < 6; i++) { var span = S.W + 400, x = left + ((i * span / 6 - p * span * 1.6) % span + span) % span - 200; palm(ctx, x, .5 * u, u * (.9 + (i % 3) * .25), pc); }
      // road
      ctx.fillStyle = dusk > .5 ? "#152a38" : "#3a3f44"; ctx.fillRect(left, .45 * u, S.W, S.mobile ? .62 * u : S.H);
      ctx.fillStyle = "rgba(255,255,255,.75)";
      for (var d = 0; d < 12; d++) { var dx = left + ((d * 160 - p * 2600) % (S.W + 160) + S.W + 160) % (S.W + 160) - 160; ctx.fillRect(dx, .82 * u, 80, .045 * u); }
      // car
      var bob = Math.sin(p * 80) * .012 * u, cx = -.05 * u, cy = .38 * u + bob;
      ctx.save(); ctx.translate(cx, cy);
      ctx.fillStyle = "rgba(0,0,0,.3)"; H.ell(ctx, 0, .2 * u, 1.1 * u, .07 * u); ctx.fill();
      // headlight beam at dusk
      if (dusk > 0) { var bg = ctx.createLinearGradient(1.05 * u, 0, 2.6 * u, 0); bg.addColorStop(0, "rgba(255,240,190," + (.55 * dusk) + ")"); bg.addColorStop(1, "rgba(255,240,190,0)");
        ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(1.05 * u, -.12 * u); ctx.lineTo(2.8 * u, -.35 * u); ctx.lineTo(2.8 * u, .25 * u); ctx.lineTo(1.05 * u, -.02 * u); ctx.fill(); }
      var body = ctx.createLinearGradient(0, -.6 * u, 0, .1 * u); body.addColorStop(0, "#ffffff"); body.addColorStop(1, "#cfd8da");
      ctx.fillStyle = body; ctx.beginPath();
      ctx.moveTo(-1.08 * u, .05 * u); ctx.lineTo(-1.1 * u, -.2 * u); ctx.quadraticCurveTo(-1.08 * u, -.32 * u, -.95 * u, -.34 * u);
      ctx.lineTo(-.62 * u, -.36 * u); ctx.quadraticCurveTo(-.45 * u, -.66 * u, -.2 * u, -.68 * u); ctx.lineTo(.32 * u, -.68 * u);
      ctx.quadraticCurveTo(.5 * u, -.66 * u, .66 * u, -.38 * u); ctx.lineTo(.98 * u, -.3 * u); ctx.quadraticCurveTo(1.12 * u, -.26 * u, 1.12 * u, -.1 * u);
      ctx.lineTo(1.1 * u, .05 * u); ctx.closePath(); ctx.fill();
      ctx.fillStyle = S.accent; ctx.fillRect(-1.08 * u, -.14 * u, 2.18 * u, .06 * u);
      ctx.fillStyle = "#24414a"; ctx.beginPath(); ctx.moveTo(-.52 * u, -.38 * u); ctx.quadraticCurveTo(-.4 * u, -.6 * u, -.2 * u, -.61 * u); ctx.lineTo(.02 * u, -.61 * u); ctx.lineTo(.02 * u, -.38 * u); ctx.fill();
      ctx.beginPath(); ctx.moveTo(.08 * u, -.61 * u); ctx.lineTo(.3 * u, -.61 * u); ctx.quadraticCurveTo(.44 * u, -.6 * u, .55 * u, -.38 * u); ctx.lineTo(.08 * u, -.38 * u); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.beginPath(); ctx.moveTo(-.4 * u, -.4 * u); ctx.lineTo(-.25 * u, -.58 * u); ctx.lineTo(-.18 * u, -.58 * u); ctx.lineTo(-.33 * u, -.4 * u); ctx.fill();
      ctx.fillStyle = dusk > .2 ? "#fff2b8" : "#e8eef0"; H.rr(ctx, .98 * u, -.24 * u, .12 * u, .07 * u, .03 * u); ctx.fill();
      ctx.fillStyle = "#e5484d"; H.rr(ctx, -1.1 * u, -.26 * u, .07 * u, .08 * u, .02 * u); ctx.fill();
      ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.fillRect(-.02 * u, -.36 * u, .015 * u, .38 * u);
      wheel(ctx, -.68 * u, .06 * u, .22 * u, p * 60); wheel(ctx, .68 * u, .06 * u, .22 * u, p * 60);
      ctx.restore();
    }
  });
})();
