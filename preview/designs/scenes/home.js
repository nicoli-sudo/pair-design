/* PairDesigns home page: a website that stacks up from its layers, opens out, then lands flat as a finished page. */
(function () {
  var H = ScrollHero.H;
  var LAYERS = ["Structure", "Design", "Content", "Launch"];
  function state(S) {
    var p = S.p;
    return {
      drop: LAYERS.map(function (_, i) { return H.ease(H.seg(p, .02 + i * .06, .16 + i * .06)); }),
      gap: H.lerp(.42, .5, H.seg(p, .3, .5)) * (1 - H.inout(H.seg(p, .64, .8))) + .03,
      flat: H.inout(H.seg(p, .76, .96))
    };
  }
  // plane to screen: isometric while building, flat and facing you at the end
  function M(f) { return [H.lerp(.84, 1, f), H.lerp(.42, 0, f), H.lerp(-.84, 0, f), H.lerp(.42, .82, f)]; }
  function project(x, y, z, f) { var m = M(f); return [m[0] * x + m[2] * y, m[1] * x + m[3] * y - z]; }
  var W = .9, D = .62; // half width and half depth of a layer (in subject sizes)
  function layer(ctx, i, u, S) {
    var w = W * u, d = D * u;
    ctx.save(); H.rr(ctx, -w, -d, 2 * w, 2 * d, u * .05); ctx.clip();
    if (i === 0) { // structure: wireframe
      ctx.fillStyle = "#24211c"; ctx.fillRect(-w, -d, 2 * w, 2 * d);
      ctx.strokeStyle = "rgba(246,244,239,.18)"; ctx.lineWidth = 1;
      for (var g = -8; g <= 8; g++) { ctx.beginPath(); ctx.moveTo(g * w / 8, -d); ctx.lineTo(g * w / 8, d); ctx.stroke(); }
      ctx.strokeStyle = "rgba(246,244,239,.5)"; ctx.setLineDash([4, 4]);
      [[-.85, -.85, 1.7, .14], [-.85, -.55, .8, .6], [.1, -.55, .75, .6], [-.85, .2, .5, .55], [-.25, .2, .5, .55], [.35, .2, .5, .55]].forEach(function (r) { ctx.strokeRect(r[0] * w, r[1] * d, r[2] * w, r[3] * d); });
      ctx.setLineDash([]);
    } else if (i === 1) { // design: colour and type
      ctx.fillStyle = "#f6f4ef"; ctx.fillRect(-w, -d, 2 * w, 2 * d);
      ctx.fillStyle = "#15130f"; H.rr(ctx, -.85 * w, -.82 * d, .12 * w, .1 * d, 3); ctx.fill();
      ctx.fillStyle = "#ff5f2e"; H.rr(ctx, .55 * w, -.84 * d, .3 * w, .12 * d, .06 * d); ctx.fill();
      ctx.fillStyle = "#15130f"; H.rr(ctx, -.85 * w, -.5 * d, .75 * w, .12 * d, 4); ctx.fill(); H.rr(ctx, -.85 * w, -.32 * d, .55 * w, .12 * d, 4); ctx.fill();
      ctx.fillStyle = "#ff5f2e"; H.rr(ctx, -.85 * w, -.08 * d, .3 * w, .1 * d, .05 * d); ctx.fill();
      ["#ffe3d8", "#edeae2", "#15130f"].forEach(function (c, k) { ctx.fillStyle = c; H.rr(ctx, (-.85 + k * .58) * w, .25 * d, .5 * w, .55 * d, 6); ctx.fill(); });
    } else if (i === 2) { // content: photos and words
      ctx.fillStyle = "rgba(255,255,255,.0)"; ctx.fillRect(-w, -d, 2 * w, 2 * d);
      var g2 = ctx.createLinearGradient(0, -.6 * d, 0, .05 * d); g2.addColorStop(0, "#ffb38f"); g2.addColorStop(1, "#c8431c");
      ctx.fillStyle = g2; H.rr(ctx, .1 * w, -.6 * d, .75 * w, .62 * d, 6); ctx.fill();
      ctx.fillStyle = "#ffe3d8"; ctx.beginPath(); ctx.arc(.6 * w, -.3 * d, .1 * d, 0, 7); ctx.fill();
      ctx.fillStyle = "rgba(21,19,15,.55)"; for (var t = 0; t < 3; t++) { H.rr(ctx, -.85 * w, (.02 + t * .06) * d, (t === 2 ? .4 : .7) * w, .03 * d, 2); ctx.fill(); }
      for (var c2 = 0; c2 < 3; c2++) { ctx.fillStyle = "rgba(21,19,15,.5)"; H.rr(ctx, (-.8 + c2 * .58) * w, .6 * d, .35 * w, .04 * d, 2); ctx.fill(); }
    } else { // launch: the live layer with a cursor and a tick
      ctx.strokeStyle = "#ff5f2e"; ctx.lineWidth = 2.5; H.rr(ctx, -w + 2, -d + 2, 2 * w - 4, 2 * d - 4, u * .05); ctx.stroke();
      ctx.fillStyle = "#ff5f2e"; H.rr(ctx, -.85 * w, -.08 * d, .3 * w, .1 * d, .05 * d); ctx.fill();
      ctx.fillStyle = "#15130f"; ctx.beginPath(); var cx = -.6 * w, cy = 0; ctx.moveTo(cx, cy); ctx.lineTo(cx, cy + .2 * d); ctx.lineTo(cx + .05 * d, cy + .15 * d); ctx.lineTo(cx + .12 * d, cy + .16 * d); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  function corner(i) { return function (S) { var s = state(S), z = layerZ(i, s, S.size); var q = project(W * S.size, -D * S.size, z, s.flat); return [q[0] / S.size, q[1] / S.size]; }; }
  function layerZ(i, s, u) { return (i - 1.5) * s.gap * u + (1 - s.drop[i]) * 2.2 * u; }
  ScrollHero({
    after: "#showcase",
    label: "How we build your website",
    accent: "#ff5f2e",
    scale: .82,
    headFont: '"Outfit", ui-sans-serif, system-ui, sans-serif',
    chapters: [
      { bg: "#15130f", ink: "#f6f4ef", word: "Design", title: "Every site starts as a plan.", text: "We map out your pages around how your customers find you, before any design work starts." },
      { bg: "#ff5f2e", ink: "#15130f", word: "Build", title: "Then we build it in layers.", text: "Structure, design, your content and a careful launch, each one checked before the next." },
      { bg: "#f6f4ef", ink: "#15130f", word: "Launch", title: "Until it's one finished website.", text: "Fast, made for phones first, and ready to show your customers." }
    ],
    particles: { count: 12, kinds: ["sq", "dot", "sq"], seed: 4 },
    orbit: [2.6, 1.9, 1.7, 3.2],
    callouts: LAYERS.map(function (name, i) { return { chapter: 1, value: name, label: ["Pages and layout", "Colour and type", "Your words and photos", "Tested on every screen"][i], at: corner(i), dy: -.08 }; }),
    still: .9,
    particle: function (ctx, k, r, S) {
      ctx.fillStyle = S.idx === 1 ? "#15130f" : "#ff5f2e";
      if (k === "sq") { H.rr(ctx, -r * .35, -r * .35, r * .7, r * .7, r * .12); ctx.fill(); }
      else { ctx.beginPath(); ctx.arc(0, 0, r * .25, 0, 7); ctx.fill(); }
    },
    draw: function (ctx, S) {
      var u = S.size, s = state(S), m = M(s.flat);
      ctx.translate(0, u * .15);
      // shadow under the stack
      ctx.save(); ctx.transform(m[0], m[1], m[2], m[3], 0, u * .9); ctx.fillStyle = "rgba(0,0,0," + (.22 * (1 - s.flat)) + ")"; H.rr(ctx, -W * u, -D * u, 2 * W * u, 2 * D * u, u * .06); ctx.fill(); ctx.restore();
      for (var i = 0; i < LAYERS.length; i++) {
        if (s.drop[i] <= 0) continue;
        var z = layerZ(i, s, u);
        ctx.save(); ctx.globalAlpha = H.clamp(s.drop[i] * 2) * (i === 0 && s.flat > .5 ? 1 - (s.flat - .5) * 2 : 1);
        ctx.translate(0, -z); ctx.transform(m[0], m[1], m[2], m[3], 0, 0);
        // card edge (thickness) then face
        ctx.fillStyle = i === 0 ? "#0b0a08" : "rgba(0,0,0,.18)"; H.rr(ctx, -W * u + 3, -D * u + 5, 2 * W * u, 2 * D * u, u * .05); if (i < 2) ctx.fill();
        if (i >= 2) { ctx.fillStyle = "rgba(255,255,255," + (.06 + .1 * (1 - s.flat)) + ")"; H.rr(ctx, -W * u, -D * u, 2 * W * u, 2 * D * u, u * .05); ctx.fill(); }
        layer(ctx, i, u, S); ctx.restore();
      }
      // crop-frame brackets once it lands
      if (s.flat > .3) {
        var a = H.ease(H.seg(s.flat, .3, 1)), bw = W * u + 26, bh = D * u * M(s.flat)[3] + 26, L = u * .25 * a;
        ctx.lineWidth = Math.max(4, u * .03); ctx.lineCap = "round"; ctx.lineJoin = "round";
        ctx.strokeStyle = "#15130f"; ctx.beginPath(); ctx.moveTo(-bw, -bh + L); ctx.lineTo(-bw, -bh); ctx.lineTo(-bw + L, -bh); ctx.stroke();
        ctx.strokeStyle = "#ff5f2e"; ctx.beginPath(); ctx.moveTo(bw, bh - L); ctx.lineTo(bw, bh); ctx.lineTo(bw - L, bh); ctx.stroke();
      }
    }
  });
})();
