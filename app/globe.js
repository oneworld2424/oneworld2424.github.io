/* 24/24 ONE WORLD : le globe. Dessiné sur le téléphone, sans image ni bibliothèque. © 2026 Sébastien Chevrier. Tous droits réservés.
   OWGlobe(canvas, { spots, onPick(code), onTick(code) }) → { go(code), home(code), select(code), light(set), burst(code), beam(de, vers, boucle), stop(), shrink(bool) } */
(function () {
  "use strict";
  var D = Math.PI / 180;
  // Contours simplifiés des terres : longitude, latitude.
  var LAND = [
    [-168,66,-156,71,-128,70,-110,68,-95,72,-82,68,-94,59,-80,52,-79,62,-64,59,-56,52,-66,44,-75,39,-81,31,-80,25,-83,30,-90,29,-97,27,-97,20,-91,18.5,-87,21,-88,15.5,-83,14,-83,9.5,-78,9,-80,7.5,-86,11,-94,16,-105,20,-112,29,-110,23,-115,30,-121,35,-124,42,-123,49,-134,58,-150,60,-160,55,-158,59,-165,62],
    [-72,78,-58,75,-53,67,-44,60,-40,65,-22,70,-18,80,-35,83,-60,82],[-120,72,-105,73,-80,73,-64,66,-75,64,-85,70,-78,80,-65,82,-95,81,-122,76],
    [-78,9,-72,12,-62,10.5,-51,5,-44,-2,-35,-6,-39,-14,-41,-22,-48,-26,-54,-34,-58,-35,-57,-38,-65,-42,-67,-47,-68,-53,-72,-53,-75,-47,-73,-37,-70,-20,-76,-14,-81,-6,-80,1],
    [-85,22,-80,23.3,-74,20.4,-77,19.8,-82,22],[-74.5,20,-70,20,-68.3,18.6,-71,17.6,-74.5,18.2],
    [-6,35.5,10,37,11,33,20,31,25,32,32,31,35,27,37,21,40,15,43,11.5,51,12,47,4,40,-3,40,-11,35,-20,35,-24,32,-28,27,-34,18.5,-34,12,-18,13,-8,9,-1,9,4,4,6,-8,4.5,-13,8.5,-17,14.5,-17,21,-10,30],
    [49,-12,50.5,-16,47,-25,44,-25,43.5,-21,44.5,-16],
    [-9,43.5,-9,37,-5,36,0,39,3,42,8,44,12,42,16,38,18,40,13,45,20,40,22,37,24,38,23,40.5,27,40,27,37,36,36.5,35,31,34,28,39,21,43,13,52,16,59.5,22.5,56,26,51,25,48,30,56,27,66,25,70,21,73,16,77,8,80,13,81,16,87,21.5,91,22.5,94,17,97,17,98.5,9,101,3,103.5,1.5,103,6,100,9,100,13.5,105,9,109,12,106,18,108,21.5,114,22.5,120,26,122,31,119,35,122,37,118,39,122,40.5,125,39,126.5,34.5,129.3,36,127.5,40,135,44,141,52,137,54,143,59,155,59,156,51,162,56,164,60,178,62.5,180,65,180,69,160,70,140,73,113,74,104,78,80,73,68,68,55,68,44,66,40,64,41,67,30,70.5,20,69.5,12,65,5,61,6,58,11,59,13,55.5,17,58,18,61,22,65.5,25,65,22,61,28,60,21,57,21,55,14,54,10,57.5,8,55,4,52,-1.5,49.5,-5,48.5,-1,46,-1.5,43.5],
    [-5,50,1,51,0,54,-2,57.5,-5,58.5,-6,56,-3,54],[-10,52,-6,52,-6,55,-10,54],[-24,65.5,-22,64,-18,63.4,-14,65,-16,66.4],
    [130,31,132,33.5,136,33.6,140,35,142,39.5,145,43.5,142,45.5,140,42,139.5,38,136,36.5,131,34.5],[80,9.5,82,7.5,80.5,6,79.8,8],[120,23,121.5,25.3,121,22],
    [120.5,18.5,122,18,124,13,126.3,7,122,7,120,14],[95,5.5,98,4,104,-2,106,-6,102,-4.5],[105,-6.3,110,-6.3,114.5,-7.8,109,-8.2],[109,1,113,3,117,7,119,5,117.5,0,116,-4,110.5,-3],
    [119.5,0,125,1.5,121,-1,122.5,-5,120,-5.5],[131,-1,141,-2.6,147,-6,150.5,-10.5,143,-8.5,138,-8,133,-4],
    [114,-22,122,-18,129,-15,136,-12,136,-15,140,-17.5,142.5,-11,146,-19,153,-26,150,-37.5,143,-39,138,-35,131,-31.5,124,-33,115.5,-34.5],[145,-41,148,-41,147,-43.5],
    [173,-34.5,178,-37.5,175,-41.5,173.5,-39.5],[172.5,-40.7,174,-41.7,169,-46.5,166.5,-46]
  ], SEA = [[28,43,31,46,37,46,41,42,32,41.5],[47,45,52,46,53,41,54,37,49,37.5]];
  function inside(p, x, y) {
    for (var c = false, i = 0, j = p.length - 2; i < p.length; j = i, i += 2)
      if ((p[i + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) c = !c;
    return c;
  }
  function vec(lat, lon) { var a = lat * D, o = lon * D; return [Math.cos(a) * Math.sin(o), Math.sin(a), Math.cos(a) * Math.cos(o)]; }

  window.OWGlobe = function (cv, opt) {
    var c = cv.getContext("2d"), still = matchMedia("(prefers-reduced-motion:reduce)").matches;
    var W = 0, H = 0, Q = 1, cx = 0, cy = 0, R = 0, k = still ? 1 : .35, kT = 1;
    var lon = 20, lat = 12, to = null, vx = 0, vy = 0, drag = null, moved = 0, free = false, sel = "", me = "", lit = {}, cand = "";
    var beams = [], rings = [], last = 0, stars = [], pts = [], S = {}, run = true;
    opt.spots.forEach(function (s) { S[s.code] = { code: s.code, name: s.name, lat: s.lat, lon: s.lon, v: vec(s.lat, s.lon) }; });
    var list = Object.keys(S).map(function (x) { return S[x]; });
    (function () { // points répartis régulièrement sur la sphère, gardés sur les terres
      var N = 9500, G = Math.PI * (3 - Math.sqrt(5));
      for (var i = 0; i < N; i++) {
        var y = 1 - 2 * (i + .5) / N, la = Math.asin(y) / D, lo = ((i * G / D + 180) % 360) - 180;
        if (la < -60) { if (la < -72) pts.push(vec(la, lo)); continue; }
        if (LAND.some(function (p) { return inside(p, lo, la); }) && !SEA.some(function (p) { return inside(p, lo, la); })) pts.push(vec(la, lo));
      }
      for (i = 0; i < 70; i++) stars.push([Math.random(), Math.random(), Math.random()]);
    })();
    var M = [0, 0, 0, 0];
    function rot() { M = [Math.cos(lon * D), Math.sin(lon * D), Math.cos(lat * D), Math.sin(lat * D)]; }
    function proj(v) { var x = v[0] * M[0] - v[2] * M[1], z = v[0] * M[1] + v[2] * M[0]; return [x, v[1] * M[2] - z * M[3], v[1] * M[3] + z * M[2]]; }
    function size() {
      Q = Math.min(window.devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * Q; cv.height = H * Q;
      R = Math.min(W * .45, H * .265, 330); cx = W / 2; cy = 62 + R * 1.06; if (still) draw(0);
    }
    var norm = function (a) { return ((a + 540) % 360) - 180; };
    function near(x, y, max) { // langue la plus proche d'un point de l'écran, face visible
      var b = null, bd = max * max; rot();
      list.forEach(function (s) { if (s.code === me) return; var p = proj(s.v); if (p[2] < .1) return; var dx = cx + p[0] * R * k - x, dy = cy - p[1] * R * k - y, d = dx * dx + dy * dy; if (d < bd) { bd = d; b = s; } });
      return b;
    }
    function center() { var b = near(cx, cy, R * 2); return b && b.code; }
    function go(code) { var s = S[code]; if (!s) return; vx = vy = 0; free = false; to = { lon: s.lon, lat: Math.max(-48, Math.min(52, s.lat)) }; if (still) { lon = to.lon; lat = to.lat; to = null; draw(0); } }
    function dot(x, y, r, col, a) { c.globalAlpha = a; c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    function arc(a, b, t, h) { // point t de l'arc entre deux villes, soulevé au-dessus du sol
      var d = Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])), w = Math.acos(d), s = Math.sin(w) || 1e-6, p = Math.sin((1 - t) * w) / s, q = Math.sin(t * w) / s, l = 1 + h * Math.sin(Math.PI * t);
      return [(a[0] * p + b[0] * q) * l, (a[1] * p + b[1] * q) * l, (a[2] * p + b[2] * q) * l];
    }
    function draw(t) {
      var i, p, r, a; rot(); c.setTransform(Q, 0, 0, Q, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, W, H); r = R * k;
      for (i = 0; i < stars.length; i++) { c.globalAlpha = .12 + .3 * stars[i][2]; c.fillStyle = "#cfe9f2"; c.fillRect(stars[i][0] * W, stars[i][1] * H * .8, 1.4, 1.4); }
      c.globalAlpha = 1; var g = c.createRadialGradient(cx, cy, r * .86, cx, cy, r * 1.34); g.addColorStop(0, "#6ff0c059"); g.addColorStop(.3, "#3fd3a026"); g.addColorStop(1, "#3fd3a000");
      c.fillStyle = g; c.beginPath(); c.arc(cx, cy, r * 1.34, 0, 7); c.fill();
      g = c.createRadialGradient(cx - r * .35, cy - r * .45, r * .1, cx, cy, r); g.addColorStop(0, "#17475c"); g.addColorStop(.6, "#0b2433"); g.addColorStop(1, "#061520");
      c.fillStyle = g; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill();
      var ds = Math.max(1.5, r / 92), B = [[], [], []];
      for (i = 0; i < pts.length; i++) { p = proj(pts[i]); if (p[2] > .03) B[p[2] > .66 ? 2 : p[2] > .32 ? 1 : 0].push(p[0], p[1]); }
      B.forEach(function (b, n) { c.fillStyle = ["#3c7f8c", "#55b3b0", "#74d8c6"][n]; c.globalAlpha = [.45, .7, .9][n]; for (var j = 0; j < b.length; j += 2) c.fillRect(cx + b[j] * r - ds / 2, cy - b[j + 1] * r - ds / 2, ds, ds); });
      // langues : petites lumières ; allumées quand on y a déjà parlé
      var lab = [];
      list.forEach(function (s) { var q = proj(s.v); if (q[2] < .05) return; var x = cx + q[0] * r, y = cy - q[1] * r, on = s.code === sel || s.code === me, L = lit[s.code];
        if (on || L) { dot(x, y, on ? 11 : 6, on ? "#ffffff" : "#6ff0c0", .22); } dot(x, y, on ? 5 : L ? 3.4 : 2.2, on ? "#ffffff" : L ? "#6ff0c0" : "#ffe9b8", on || L ? 1 : .35 + .6 * q[2]);
        lab.push([s, x, y, s.code === sel ? 10 : on ? 9 : q[2] + (s.code === cand ? 5 : 0)]); });
      beams = beams.filter(function (b) { b.p = still ? 1 : (t - b.t0) / b.d; if (b.loop) return true; return b.p < 1.5; });
      beams.forEach(function (b) { var hp = b.loop ? b.p % 1.25 : b.p, A = S[b.a].v, Z = S[b.b].v; for (var j = 0; j <= 46; j++) { var u = j / 46, q = proj(arc(A, Z, u, .3)); if (q[2] < 0 && q[0] * q[0] + q[1] * q[1] < 1) continue; var d = hp - u; dot(cx + q[0] * r, cy - q[1] * r, d > 0 && d < .28 ? 4.6 - d * 11 : 1.2, d > 0 && d < .28 ? "#ffffff" : "#6ff0c0", d > 0 && d < .28 ? 1 : .4); } });
      rings = rings.filter(function (x) { return t - x.t0 < 1100; });
      rings.forEach(function (x) { var q = proj(S[x.c].v), u = Math.max(0, (t - x.t0) / 1100); if (q[2] < 0) return; c.globalAlpha = 1 - u; c.strokeStyle = "#6ff0c0"; c.lineWidth = 3; for (var j = 1; j < 4; j++) { c.beginPath(); c.arc(cx + q[0] * r, cy - q[1] * r, 6 + u * 46 * j, 0, 7); c.stroke(); } });
      // noms des langues, sans se chevaucher
      lab.sort(function (x, y) { return y[3] - x[3]; }); var put = [], n = 0; c.textAlign = "center";
      for (i = 0; i < lab.length && n < 9; i++) {
        var s = lab[i][0], big = lab[i][3] >= 5; c.font = (big ? "700 17px" : "600 12px") + " Inter,system-ui,sans-serif"; var w = c.measureText(s.name).width / 2 + 5, x = lab[i][1], y = lab[i][2] - (big ? 13 : 8), hh = big ? 19 : 14;
        if (x - w < 2 || x + w > W - 2 || put.some(function (o) { return Math.abs(o[0] - x) < o[2] + w && Math.abs(o[1] - y) < (o[3] + hh) / 2 + 3; })) { if (s.code !== sel && s.code !== cand) continue; x = Math.max(w + 2, Math.min(W - w - 2, x)); }
        put.push([x, y, w, hh]); n++; c.globalAlpha = big ? 1 : .35 + .5 * lab[i][3]; c.lineWidth = 4; c.strokeStyle = "#061520"; c.lineJoin = "round"; c.strokeText(s.name, x, y); c.fillStyle = "#ffffff"; c.fillText(s.name, x, y);
      }
      c.globalAlpha = 1;
    }
    function loop(t) {
      if (!run) return; requestAnimationFrame(loop); var dt = Math.min(50, t - last); if (dt < 15) return; last = t;
      var f = dt / 16.7; k += (kT - k) * (1 - Math.pow(.92, f));
      if (to) { var dx = norm(to.lon - lon), dy = to.lat - lat, e = 1 - Math.pow(.9, f); lon = norm(lon + dx * e); lat += dy * e; if (Math.abs(dx) + Math.abs(dy) < .15) to = null; }
      else if (!drag && free) {
        lon = norm(lon + vx * f); lat = Math.max(-60, Math.min(65, lat + vy * f)); vx *= Math.pow(.955, f); vy *= Math.pow(.93, f); tick();
        if (Math.abs(vx) + Math.abs(vy) < .22) { free = false; vx = vy = 0; var s = center(); cand = ""; if (s) opt.onPick(s); }
      }
      draw(t);
    }
    function tick() { var s = center(); if (s && s !== cand) { cand = s; opt.onTick(s); } }
    cv.addEventListener("pointerdown", function (e) { if (drag) return; drag = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp }; moved = 0; to = null; free = false; vx = vy = 0; try { cv.setPointerCapture(e.pointerId); } catch (x) { /* rien */ } });
    cv.addEventListener("pointermove", function (e) {
      if (!drag || e.pointerId !== drag.id) return; var dx = e.clientX - drag.x, dy = e.clientY - drag.y, dt = Math.max(8, e.timeStamp - drag.t), q = 57 / (R * k);
      moved += Math.abs(dx) + Math.abs(dy); if (moved > 8) { lon = norm(lon - dx * q); lat = Math.max(-60, Math.min(65, lat + dy * q)); vx = vx * .4 - dx * q / dt * 16.7 * .6; vy = vy * .4 + dy * q / dt * 16.7 * .6; tick(); if (still) draw(0); }
      drag.x = e.clientX; drag.y = e.clientY; drag.t = e.timeStamp;
    });
    function up(e) {
      if (!drag || e.pointerId !== drag.id) return; var idle = e.timeStamp - drag.t; drag = null;
      if (moved <= 8) { if (e.type === "pointerup") { var s = near(e.clientX, e.clientY, 46); if (s) opt.onPick(s.code); } return; }
      if (idle > 90) vx = vy = 0; if (still) { cand = ""; var z = center(); if (z) opt.onPick(z); return; } free = true; vx = Math.max(-14, Math.min(14, vx)); vy = Math.max(-6, Math.min(6, vy));
    }
    cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    addEventListener("resize", size); size();
    document.addEventListener("visibilitychange", function () { var on = !document.hidden; if (on && !run && !still) { run = true; last = 0; requestAnimationFrame(loop); } else if (!on) run = false; });
    if (!still) requestAnimationFrame(loop);
    var redo = function () { if (still) draw(performance.now()); };
    return { go: go, select: function (x) { sel = x; cand = ""; redo(); }, home: function (x) { me = x; redo(); }, light: function (o) { lit = o; redo(); }, burst: function (x) { if (!still && S[x]) rings.push({ c: x, t0: performance.now() }); },
      beam: function (a, b, l) { beams = []; if (S[a] && S[b] && a !== b) beams.push({ a: a, b: b, t0: performance.now(), d: 1000, loop: !!l }); redo(); }, stop: function () { beams = []; redo(); }, shrink: function (b) { kT = b ? .84 : 1; if (still) { k = kT; draw(0); } }, _n: pts.length };
  };
})();
