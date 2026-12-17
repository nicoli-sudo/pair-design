/* Sea Grape Studio: scissors that snip as you scroll, among falling hair and sea grape leaves. */
(function () {
  var H = ScrollHero.H;
  function blade(ctx, u, side, metal) {
    // blade from the pivot to the tip
    var g = ctx.createLinearGradient(0, -u * .1, 0, u * .1); g.addColorStop(0, metal[0]); g.addColorStop(.5, metal[1]); g.addColorStop(1, metal[2]);
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-u * .1, -side * u * .06); ctx.quadraticCurveTo(u * .7, -side * u * .1, u * 1.35, side * u * .005);
    ctx.lineTo(u * 1.3, side * u * .03); ctx.quadraticCurveTo(u * .6, side * u * .05, -u * .1, side * u * .05); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.6)"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(0, -side * u * .045); ctx.quadraticCurveTo(u * .7, -side * u * .08, u * 1.3, 0); ctx.stroke();
    // shank and finger ring
    ctx.strokeStyle = metal[1]; ctx.lineWidth = u * .07; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-u * .3, side * u * .05, -u * .5, side * u * .22); ctx.stroke();
    ctx.lineWidth = u * .065; ctx.beginPath(); ctx.ellipse(-u * .7, side * u * .3, u * .22, u * .16, side * .5, 0, 7); ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,.4)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(-u * .7, side * u * .3, u * .22, u * .16, side * .5, Math.PI * 1.1, Math.PI * 1.6); ctx.stroke();
  }
  ScrollHero({
    label: "Cuts, colour and spa",
    layout: "center", words: false, transition: "circle", y: .37,
    backdrop: function (ctx, S) {
      ctx.strokeStyle = S.ink; ctx.lineWidth = 1;
      for (var i = 1; i <= 4; i++) { ctx.globalAlpha = .12 - i * .02; ctx.beginPath(); ctx.arc(S.cx, S.cy, S.size * (1.1 + i * .42 + Math.sin(S.p * 6 + i) * .04), 0, 7); ctx.stroke(); }
    },
    accent: "#d8b98a",
    scale: 1.1,
    mobileScale: .95,
    chapters: [
      { bg: "#efe7da", ink: "#22362e", word: "Cut", title: "Cuts and fresh fades.", text: "Sharp, clean work from barbers and stylists who take their time." },
      { bg: "#2f5f52", ink: "#f4efe6", word: "Colour", title: "Colour that suits you.", text: "From a subtle gloss to a full change, matched to your style." },
      { bg: "#f1e6d2", ink: "#2a2116", word: "Calm", title: "Slow down by the sea.", text: "Quiet spa treatments, all under one roof in Speightstown." }
    ],
    particles: { count: 18, kinds: ["strand", "leaf", "strand", "drop"], seed: 17 },
    orbit: [2.4, 1.5, 1.7, 3.2],
    still: .2,
    particle: function (ctx, k, r, S) {
      if (k === "strand") { ctx.strokeStyle = S.idx === 1 ? "#c8733f" : "#3b2a20"; ctx.lineWidth = 1.6; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-r, 0); ctx.bezierCurveTo(-r * .3, -r * .8, r * .3, r * .8, r, 0); ctx.stroke(); }
      else if (k === "leaf") { ctx.fillStyle = "#5e8c4a"; ctx.beginPath(); ctx.arc(0, 0, r * .55, 0, 7); ctx.fill(); ctx.strokeStyle = "#9cc286"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, r * .55); ctx.lineTo(0, -r * .3); ctx.stroke(); }
      else { ctx.fillStyle = "rgba(216,185,138,.9)"; ctx.beginPath(); ctx.moveTo(0, -r * .6); ctx.quadraticCurveTo(r * .45, 0, 0, r * .4); ctx.quadraticCurveTo(-r * .45, 0, 0, -r * .6); ctx.fill(); }
    },
    draw: function (ctx, S) {
      var u = S.size * .95, p = S.p;
      var snip = Math.abs(Math.sin(p * Math.PI * 7)) * .42 * (1 - H.seg(p, .78, .95));
      var rot = H.lerp(-.5, .35, H.inout(p)) + H.inout(H.seg(p, .78, 1)) * -1.1;
      var metal = S.idx === 2 ? ["#fff3d8", "#d2b071", "#8c6a33"] : ["#ffffff", "#c3c9cf", "#7d858d"];
      ctx.fillStyle = "rgba(0,0,0,.16)"; H.ell(ctx, 0, u * .95, u * 1.2, u * .08); ctx.fill();
      ctx.rotate(rot); ctx.translate(-u * .2, 0);
      ctx.save(); ctx.rotate(-snip / 2); blade(ctx, u, -1, metal); ctx.restore();
      ctx.save(); ctx.rotate(snip / 2); blade(ctx, u, 1, metal); ctx.restore();
      ctx.fillStyle = metal[2]; ctx.beginPath(); ctx.arc(0, 0, u * .06, 0, 7); ctx.fill(); ctx.fillStyle = metal[0]; ctx.beginPath(); ctx.arc(-u * .015, -u * .015, u * .025, 0, 7); ctx.fill();
    }
  });
})();
