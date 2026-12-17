/* Harbour & Lime: a rum punch that pours itself as you scroll. */
ScrollHero({
  label: "Our signature rum punch",
  accent: "#f6c985",
  chapters: [
    { bg: "#0f2a26", ink: "#fff3dc", word: "Rum punch", title: "Our signature rum punch.", text: "Local rum, fresh lime and a dusting of nutmeg, poured over plenty of ice." },
    { bg: "#c9de63", ink: "#14261f", word: "Fresh lime", title: "Limes cut every evening.", text: "Every cocktail starts with fruit squeezed to order, never from a bottle." },
    { bg: "#f2b84b", ink: "#2a1606", word: "Golden hour", title: "Pull up a stool.", text: "Tuesday to Sunday, 4 pm till midnight, in St. Lawrence Gap." }
  ],
  particles: { count: 16, kinds: ["lime", "ice", "mint", "ice"], seed: 11 },
  callouts: [
    { chapter: 1, at: [.5, -.86], value: "Fresh lime", label: "Cut to order" },
    { chapter: 1, at: [.28, .05], value: "Local rum", label: "Golden and aged" },
    { chapter: 1, at: [.3, .62], value: "Crushed ice", label: "Plenty of it" }
  ],
  still: .5,
  particle: function (ctx, k, r) {
    if (k === "lime") {
      ctx.fillStyle = "#5c9b2a"; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
      ctx.fillStyle = "#e9f7a6"; ctx.beginPath(); ctx.arc(0, 0, r * .86, 0, 7); ctx.fill();
      ctx.fillStyle = "#c4e35c"; ctx.beginPath(); ctx.arc(0, 0, r * .76, 0, 7); ctx.fill();
      ctx.strokeStyle = "#f4fbd2"; ctx.lineWidth = Math.max(1, r * .08);
      for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r * .76, Math.sin(a) * r * .76); ctx.stroke(); }
    } else if (k === "ice") {
      ctx.fillStyle = "rgba(235,250,255,.55)"; ScrollHero.H.rr(ctx, -r * .8, -r * .8, r * 1.6, r * 1.6, r * .35); ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,.7)"; ScrollHero.H.rr(ctx, -r * .55, -r * .6, r * .5, r * .22, r * .1); ctx.fill();
    } else {
      ctx.fillStyle = "#3f9b57"; ctx.beginPath(); ctx.moveTo(-r, 0); ctx.quadraticCurveTo(0, -r * .9, r, 0); ctx.quadraticCurveTo(0, r * .9, -r, 0); ctx.fill();
      ctx.strokeStyle = "#a9dfa0"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-r * .8, 0); ctx.lineTo(r * .8, 0); ctx.stroke();
    }
  },
  draw: function (ctx, S, H) {
    var u = S.size, p = S.p;
    var tilt = Math.sin(p * Math.PI * 2) * .07 + H.seg(p, .7, 1) * -.1;
    ctx.rotate(tilt); var sc = .92 + .1 * H.ease(H.seg(p, 0, .3)); ctx.scale(sc, sc);
    var tw = 1.12 * u, bw = .92 * u, top = -.85 * u, bot = .85 * u;
    // shadow
    ctx.fillStyle = "rgba(0,0,0,.25)"; H.ell(ctx, 0, bot + .12 * u, bw * .62, .09 * u); ctx.fill();
    function glassPath(inset) {
      ctx.beginPath(); ctx.moveTo(-tw / 2 + inset, top); ctx.lineTo(tw / 2 - inset, top);
      ctx.lineTo(bw / 2 - inset, bot - inset * 2.4); ctx.quadraticCurveTo(bw / 2 - inset, bot, bw / 2 - inset * 3, bot);
      ctx.lineTo(-bw / 2 + inset * 3, bot); ctx.quadraticCurveTo(-bw / 2 + inset, bot, -bw / 2 + inset, bot - inset * 2.4); ctx.closePath();
    }
    // straw behind the liquid
    ctx.strokeStyle = S.accent; ctx.lineWidth = u * .06; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-.1 * u, .4 * u); ctx.lineTo(.32 * u, -1.25 * u); ctx.stroke();
    // glass back
    glassPath(0); ctx.fillStyle = "rgba(255,255,255,.09)"; ctx.fill();
    // liquid and ice, clipped to the inside of the glass
    var fill = H.ease(H.seg(p, .04, .38)) * .84;
    ctx.save(); glassPath(u * .05); ctx.clip();
    var lvl = bot - (bot - top) * fill;
    var g = ctx.createLinearGradient(0, lvl, 0, bot); g.addColorStop(0, "#ffb54d"); g.addColorStop(.55, "#f2772f"); g.addColorStop(1, "#b9401b");
    ctx.fillStyle = g; ctx.fillRect(-u, lvl, 2 * u, bot - lvl + 2);
    ctx.fillStyle = "rgba(255,240,200,.55)"; H.ell(ctx, 0, lvl, tw / 2, .06 * u); if (fill > .02) ctx.fill();
    for (var i = 0; i < 3; i++) {
      var ix = (-.25 + i * .25) * u, iy = Math.max(lvl - .02 * u, top + .3 * u) + (.12 + i * .22) * u + Math.sin(p * 9 + i) * .03 * u;
      ctx.save(); ctx.translate(ix, iy); ctx.rotate(.3 * i + p * 1.5);
      ctx.fillStyle = "rgba(255,255,255,.35)"; H.rr(ctx, -.15 * u, -.15 * u, .3 * u, .3 * u, .06 * u); ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,.6)"; ctx.lineWidth = 1.2; ctx.stroke(); ctx.restore();
    }
    ctx.fillStyle = "rgba(255,255,255,.55)";
    for (var b = 0; b < 9; b++) { var by = bot - ((p * 2.2 + b * .13) % 1) * (bot - lvl); if (fill > .05) { ctx.beginPath(); ctx.arc((-.3 + (b * .37 % .7)) * u, by, .015 * u + (b % 3) * .005 * u, 0, 7); ctx.fill(); } }
    // nutmeg dusting
    if (fill > .5) { ctx.fillStyle = "rgba(120,60,20,.55)"; for (var d = 0; d < 14; d++) { ctx.beginPath(); ctx.arc((-.4 + (d * .29 % .8)) * u, lvl + (d % 4 - 1.5) * .012 * u, .012 * u, 0, 7); ctx.fill(); } }
    ctx.restore();
    // glass front: outline, highlight, heavy base
    glassPath(0); ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.lineWidth = 2; ctx.stroke();
    var hl = ctx.createLinearGradient(-tw / 2, 0, -tw / 2 + .25 * u, 0); hl.addColorStop(0, "rgba(255,255,255,.0)"); hl.addColorStop(.5, "rgba(255,255,255,.35)"); hl.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = hl; ctx.beginPath(); ctx.moveTo(-tw / 2 + .08 * u, top + .05 * u); ctx.lineTo(-tw / 2 + .24 * u, top + .05 * u); ctx.lineTo(-bw / 2 + .2 * u, bot - .2 * u); ctx.lineTo(-bw / 2 + .08 * u, bot - .2 * u); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.18)"; H.rr(ctx, -bw / 2 + .04 * u, bot - .16 * u, bw - .08 * u, .14 * u, .05 * u); ctx.fill();
    H.ell(ctx, 0, top, tw / 2, .07 * u); ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = 1.6; ctx.stroke();
    // lime wheel on the rim: spins, then pops off in the last chapter
    var pop = H.ease(H.seg(p, .72, .95));
    ctx.save(); ctx.translate(.5 * u + pop * .5 * u, top - .02 * u - pop * .55 * u); ctx.rotate(p * 7 + pop * 2);
    var r = .3 * u;
    ctx.fillStyle = "#5c9b2a"; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
    ctx.fillStyle = "#e9f7a6"; ctx.beginPath(); ctx.arc(0, 0, r * .88, 0, 7); ctx.fill();
    ctx.fillStyle = "#c4e35c"; ctx.beginPath(); ctx.arc(0, 0, r * .78, 0, 7); ctx.fill();
    ctx.strokeStyle = "#f4fbd2"; ctx.lineWidth = Math.max(1.5, r * .06);
    for (var s = 0; s < 10; s++) { var a = s * Math.PI / 5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r * .78, Math.sin(a) * r * .78); ctx.stroke(); }
    ctx.restore();
  }
});
