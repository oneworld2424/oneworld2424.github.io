/* 24/24 ONE WORLD : l'appli. Le globe choisit la langue, le micro parle, l'IA traduit. © 2026 Sébastien Chevrier. Tous droits réservés. */
(function () {
  "use strict";
  // Compte connecté sur ce téléphone : la traduction passe par ce compte (plus de limite d'essais). Sinon, mode visiteur.
  (function () {
    var C = window.EW_CONFIG && window.EW_CONFIG.supabase, p = null, on = null;
    try { on = localStorage.getItem("lc_net_auth"); } catch (e) { return; }
    if (!on || !C) return;
    window.EWConnect = { client: function () {
      return p = p || new Promise(function (ok, ko) {
        var s = document.createElement("script"); s.src = C.sdk; s.integrity = C.sri; s.crossOrigin = "anonymous";
        s.onload = function () { try { ok(window.supabase.createClient(C.url, C.key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: "lc_net_auth" } })); } catch (e) { ko(e); } };
        s.onerror = function () { p = null; ko(new Error("SDK")); }; document.head.append(s);
      });
    } };
    window.EWConnect.client().catch(function () {});
  })();
  var $ = function (i) { return document.getElementById(i); }, M = window.EWMoteur, O = window.OWMicro, W = window.OW_MOTS, LANGS = window.EW_LANGS || [];
  // Où l'on parle chaque langue (un point représentatif) : latitude, longitude.
  var AT = { fr: [46.5, 2.5], en: [52, -1], es: [40, -4], de: [51, 10], it: [42.8, 12.5], pt: [39.5, -8], "pt-BR": [-12, -50], nl: [52.3, 5], pl: [52, 19.5], ro: [45.8, 25], el: [39, 22], cs: [49.8, 15], sv: [62, 15], da: [56, 9.5], nb: [61, 8.5], fi: [64, 26], hu: [47, 19.5], bg: [42.6, 25],
    hr: [45.3, 16], sk: [48.7, 19.5], sl: [46, 14.6], lt: [55.2, 24], lv: [57, 25], et: [58.8, 25.8], is: [65, -18.5], ga: [53.3, -8], mt: [35.9, 14.4], sq: [41, 20], mk: [41.6, 21.7], sr: [44, 20.8], bs: [44, 17.8], uk: [49, 31.5], be: [53.5, 28], ru: [57, 45], ca: [41.7, 1.7], eu: [43.1, -2.3], gl: [42.8, -8],
    cy: [52.3, -3.8], lb: [49.7, 6.1], ar: [24, 44], he: [31.4, 35], fa: [32.5, 54], tr: [39, 33], ku: [36.3, 43.5], ps: [33, 66], az: [40.4, 48], hy: [40.2, 44.8], ka: [42.2, 43.5], sw: [-5, 36], am: [9.5, 39], ha: [12, 8.5], yo: [7.8, 4.2], ig: [5.9, 7.3], zu: [-28.5, 31], xh: [-32, 27.5], af: [-31, 21],
    st: [-29.6, 28.2], so: [4, 46], rw: [-2, 30], rn: [-3.5, 30], ln: [-1, 20], sn: [-18.5, 31], ny: [-13.5, 34], wo: [14.7, -15.5], ti: [14.5, 39], om: [7, 37], mg: [-19, 47], rcf: [-21.1, 55.5], mfe: [-20.2, 57.6], mos: [12.3, -1.6], zh: [35, 105], "zh-TW": [23.8, 121], ja: [36, 138.5], ko: [36.6, 127.8],
    vi: [16.5, 107.5], th: [15.5, 101], id: [-2, 102.5], ms: [4, 102], tl: [15.5, 121], hi: [26.5, 79], bn: [23.8, 90], ta: [11, 78.3], te: [17, 79.5], ml: [10, 76.4], kn: [14.5, 75.8], mr: [19.3, 76], gu: [22.5, 71.5], pa: [31, 74.8], or: [20.5, 84.5], as: [26.3, 93], ur: [29.5, 69.5], ne: [28.2, 84], si: [7.5, 80.7],
    my: [21, 96], km: [12.6, 105], lo: [18.5, 103], mn: [47, 104], ceb: [10, 124], jv: [-7.4, 110.5], su: [-6.9, 107.3], kk: [48, 68], ky: [41.4, 75], uz: [41.4, 64], tg: [38.7, 70.5], tk: [39, 59], "es-MX": [23, -102], ht: [19, -72.5], qu: [-13.5, -72], gn: [-23.5, -58], mi: [-39, 176], sm: [-13.7, -172], to: [-21.2, -175], fj: [-17.8, 178], haw: [20, -156] };
  // Langues que les grandes IA traduisent bien. Ailleurs, le signe ≈ invite à contrôler : il retraduit la phrase dans ta langue.
  var SOLID = { fr: 1, en: 1, es: 1, de: 1, it: 1, pt: 1, nl: 1, pl: 1, ru: 1, zh: 1, ja: 1, ko: 1, ar: 1, tr: 1, sv: 1, da: 1, nb: 1, cs: 1, ro: 1, uk: 1, vi: 1, id: 1, hi: 1, el: 1 };
  var MIC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v4"/></svg>', PEN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l4-1L20 7l-3-3L5 16z"/></svg>', END = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor"/></svg>';
  var base = function (c) { return String(c || "").split("-")[0]; };
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function put(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* stockage bloqué */ } }
  function buzz(n) { try { if (navigator.vibrate) navigator.vibrate(n); } catch (e) { /* rien */ } }
  var known = function (c) { return !!(c && W[c] && AT[c]); };
  function phone() {
    var l = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || "en"];
    for (var i = 0; i < l.length; i++) { var c = l[i], b = base(c), x = /^zh-(TW|HK|Hant)/i.test(c) ? "zh-TW" : c === "pt-BR" ? c : /^(no|nn)$/.test(b) ? "nb" : b === "fil" ? "tl" : b; if (known(x)) return x; } return "en";
  }
  var L = { me: get("ow_me"), you: get("ow_you") };
  if (!known(L.me)) L.me = phone(); if (!known(L.you) || L.you === L.me) L.you = L.me === "en" ? "fr" : "en";
  var lit = {}; try { lit = JSON.parse(get("ow_lit") || "{}") || {}; } catch (e) { lit = {}; }
  Object.keys(lit).forEach(function (c) { if (!known(c)) delete lit[c]; });
  var last = null, ctl = null, side = "", run = 0, writer = "me", t = function (k) { return W[L.me][k]; };
  var other = function (s) { return s === "me" ? "you" : "me"; }, speech = function (c) { return M.lang(c).speech || c; };
  // Le téléphone connaît-il la voix de cette langue ? (le malgache et les créoles n'ont pas la leur : on écrit, on lit)
  var voiced = function (c) { var s = base(speech(c)); return speech(c).indexOf("-") > 0 && (s === base(c) || (c === "tl" && s === "fil")); };
  var mine = function (c) { return window.EW_LANG_NAME(c, base(L.me)); };
  function read(x, c, slow) { if (!voiced(c)) return; try { var v = speechSynthesis.getVoices(); if (v.length && !O.meilleureVoix(speech(c))) return; } catch (e) { return; } O.lire(x, speech(c), { lent: slow }); }

  var globe = window.OWGlobe($("g"), { spots: LANGS.filter(function (l) { return AT[l.code]; }).map(function (l) { return { code: l.code, name: W[l.code].n, lat: AT[l.code][0], lon: AT[l.code][1] }; }),
    onTick: function () { buzz(6); }, onPick: function (c) { choose(c); } });

  function big(x, c, cls) { var e = $("big"); e.textContent = x; e.lang = c || L.me; e.dir = "auto"; e.className = ""; void e.offsetWidth; e.className = (x.length > 70 ? "long " : "") + (cls || ""); e.scrollTop = 0; }
  function small(x, c) { $("small").textContent = x || ""; $("small").lang = c || L.me; $("small").dir = "auto"; }
  function tools() { $("sp").hidden = $("fl").hidden = !last; $("chk").hidden = !last || !last.weak; $("back").hidden = true; $("back").textContent = ""; }
  function mics() {
    [["mme", "me"], ["myou", "you"]].forEach(function (x) { var b = $(x[0]), on = side === x[1], c = L[x[1]], n = document.createElement("span"); b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); b.innerHTML = on ? END : voiced(c) ? MIC : PEN; var d = document.createElement("div"), m = document.createElement("small"); n.textContent = W[c].say; m.textContent = W[c].n; n.lang = m.lang = c; if (on) n.textContent = "…"; d.append(n, m); b.append(d); b.setAttribute("aria-label", W[c].say + ", " + W[c].n); });
  }
  function idle() { last = null; tools(); $("app").classList.remove("flip"); globe.stop(); globe.shrink(false); big(W[L.you].n, L.you, "in"); small(mine(L.you) === W[L.you].n ? "" : mine(L.you)); }
  function count() { $("nlit").textContent = Object.keys(lit).length; globe.light(lit); }
  function paint() {
    document.documentElement.lang = L.me; globe.home(L.me); globe.select(L.you); mics(); labels(); count();
    $("lmine").textContent = t("mine"); $("find").placeholder = t("find"); $("find").setAttribute("aria-label", t("find")); $("wgo").textContent = t("tr"); $("spick").textContent = t("pick"); $("a0").textContent = t("acc"); t("legal").forEach(function (x, i) { $("a" + (i + 1)).textContent = x; });
    [["wr", "tr"], ["cam", "pick"], ["pick", "pick"], ["lit", "find"]].forEach(function (x) { $(x[0]).setAttribute("aria-label", t(x[1])); }); $("sp").setAttribute("aria-label", "♪ " + W[L.you].n); $("fl").setAttribute("aria-label", "↻"); $("chk").setAttribute("aria-label", "≈ " + W[L.me].n);
    document.querySelectorAll("[data-x]").forEach(function (b) { b.setAttribute("aria-label", t("close")); });
  }
  function labels() { $("t1").lastChild.textContent = t("say"); $("t3").lastChild.textContent = t("msg"); }
  function quiet() { var c = ctl; ctl = null; side = ""; if (c) c.annuler(); O.arreterLecture(); mics(); }
  function scanner() { quiet(); job++; $("lines").textContent = ""; $("sm").textContent = ""; $("prev").hidden = true; $("sl").textContent = W[L.you].n + " → " + W[L.me].n; open($("scan")); $("scan").scrollTop = 0; }
  function choose(c) { if (!known(c)) return; quiet(); run++; if (c === L.me) L.me = L.you; L.you = c; put("ow_me", L.me); put("ow_you", L.you); buzz(16); paint(); idle(); globe.go(c); globe.burst(c); }
  function setMine(c) { quiet(); run++; if (c === L.you) L.you = L.me; L.me = c; put("ow_me", L.me); put("ow_you", L.you); paint(); idle(); globe.go(L.you); list(); }
  function why(e) { var c = e && e.message; return c === "OFFLINE" || c === "NETWORK" || c === "TIMEOUT" ? t("net") : /LIMIT|QUOTA|FULL/.test(c || "") ? t("limit") : t("retry"); }

  function send(s, said) {
    said = String(said || "").trim(); if (!said) { idle(); return; }
    var from = L[s], to = L[other(s)], n = ++run; last = null; tools(); globe.shrink(true);
    big(said, from); small(t("wait")); globe.beam(from, to, true); globe.go(to);
    M.translateDetaille(said, from, to, { tone: "auto", registre: "auto", budgetMs: 12000 }).then(function (r) {
      if (n !== run) return; var far = L.you;
      last = { from: from, to: to, src: said, out: r.texte, weak: !!(r.doutes && r.doutes.length) || !SOLID[base(from)] || !SOLID[base(to)] };
      globe.beam(from, to); globe.burst(to); big(r.texte, to, "in"); small(said, from); tools(); buzz([12, 40, 24]); read(r.texte, to);
      if (!lit[far]) { lit[far] = 1; put("ow_lit", JSON.stringify(lit)); count(); }
    }, function (e) { if (n !== run) return; globe.stop(); small(why(e)); });
  }
  function talk(s) {
    if (side === s) { if (ctl) ctl.stop(); return; }
    quiet(); run++; if (!voiced(L[s])) { write(s); return; }
    last = null; tools(); side = s; mics(); globe.shrink(true); globe.go(L[s]); globe.stop(); big("…", L[s]); small(""); buzz(20);
    var heard = "", done = function () { if (side === s) { side = ""; ctl = null; mics(); } };
    var h = O.ecouter({ lang: speech(L[s]), mode: "continu", onInterim: function (x) { if (side === s && x) { heard = x; big(x, L[s]); globe.burst(L[s]); } }, onFinal: function (x) { if (side !== s) return; done(); send(s, x); },
      onErreur: function (c) { if (side !== s) return; done(); if (heard) { send(s, heard); return; } if (c === "silence") { idle(); return; } idle(); small(c === "refuse" ? t("mic") : /reseau|hors_ligne|lent/.test(c) ? t("net") : t("nomic")); if (c !== "refuse" && !/reseau|hors_ligne|lent/.test(c)) write(s); } });
    if (side === s) ctl = h;
  }
  function open(d) { if (!d.open) d.showModal(); }
  function write(s) { quiet(); writer = s; $("wt").value = ""; $("wt").lang = L[s]; $("wt").dir = "auto"; $("wt").setAttribute("aria-label", W[L[s]].n); $("wl").textContent = W[L[s]].n + " → " + W[L[other(s)]].n; $("wgo").textContent = W[L[s]].tr; open($("write")); $("wt").focus(); }

  function list() {
    var q = $("find").value.trim().toLowerCase(), box = $("all"); box.textContent = "";
    if (!$("me").options.length || $("me").dataset.l !== L.me) { $("me").textContent = ""; LANGS.forEach(function (l) { if (known(l.code)) { var o = document.createElement("option"); o.value = l.code; o.textContent = W[l.code].n; $("me").append(o); } }); $("me").dataset.l = L.me; }
    $("me").value = L.me;
    LANGS.forEach(function (l) { var c = l.code; if (!known(c) || c === L.me) return; var a = W[c].n, m = mine(c); if (q && (a + " " + m + " " + l.name + " " + c).toLowerCase().indexOf(q) < 0) return;
      var b = document.createElement("button"), i = document.createElement("small"); b.type = "button"; b.dataset.c = c; b.textContent = a; b.lang = c; i.textContent = m; i.lang = L.me; b.append(i); if (lit[c]) b.className = "ok"; b.setAttribute("aria-pressed", c === L.you); box.append(b); });
  }

  $("mme").onclick = function () { talk("me"); }; $("myou").onclick = function () { talk("you"); };
  $("t2").onclick = scanner; $("t1").onclick = function () { talk("me"); };
  $("wr").onclick = function () { write("me"); }; $("wf").onsubmit = function (e) { e.preventDefault(); var x = $("wt").value; if (!x.trim()) { $("wt").focus(); return; } $("write").close(); send(writer, x); };
  $("wt").onkeydown = function (e) { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); $("wf").requestSubmit(); } };
  $("sp").onclick = function () { if (last) read(last.out, last.to, true); }; $("fl").onclick = function () { $("app").classList.toggle("flip"); };
  $("chk").onclick = function () { if (!last) return; var n = run, x = last; $("back").hidden = false; $("back").textContent = "≈ …"; M.translateDetaille(x.out, x.to, x.from, { tone: "auto", budgetMs: 12000 }).then(function (r) { if (n === run) { $("back").textContent = "≈ " + r.texte; $("back").lang = x.from; } }, function (e) { if (n === run) $("back").textContent = why(e); }); };
  $("lit").onclick = function () { quiet(); $("find").value = ""; list(); open($("world")); $("world").scrollTop = 0; };
  $("find").oninput = list; $("me").onchange = function () { setMine(this.value); };
  $("all").onclick = function (e) { var b = e.target.closest("[data-c]"); if (b) { $("world").close(); choose(b.dataset.c); } };
  document.querySelectorAll("dialog").forEach(function (d) { d.addEventListener("click", function (e) { if (e.target === d || e.target.closest("[data-x]")) d.close(); }); });
  $("scan").addEventListener("close", function () { job++; });

  // ---------- Photo : le téléphone lit le texte, l'IA le traduit dans ma langue ----------
  var OCR = { "zh-TW": "chi_tra", mg: "eng", fr: "fra", en: "eng", es: "spa", pt: "por", de: "deu", it: "ita", nl: "nld", pl: "pol", ro: "ron", cs: "ces", sv: "swe", da: "dan", no: "nor", fi: "fin", hu: "hun", el: "ell", tr: "tur", ru: "rus", uk: "ukr", bg: "bul", sr: "srp", hr: "hrv",
    zh: "chi_sim", ja: "jpn", ko: "kor", ar: "ara", fa: "fas", he: "heb", ur: "urd", hi: "hin", bn: "ben", ta: "tam", te: "tel", mr: "mar", gu: "guj", pa: "pan", th: "tha", vi: "vie", id: "ind", ms: "msa", tl: "tgl", sw: "swa", am: "amh" };
  var job = 0, lib = null;
  function loadLib() {
    if (window.Tesseract) return Promise.resolve(window.Tesseract);
    return lib = lib || new Promise(function (ok, ko) {
      var s = document.createElement("script"); s.src = "https://cdn.jsdelivr.net/npm/tesseract.js@6.0.1/dist/tesseract.min.js";
      s.integrity = "sha384-r1ru3tcf6FhnCFR4B7pIFG+BhFF9LlFtz/P1y4pblWn3AGs9y3lBx5SKLNf4+rED"; s.crossOrigin = "anonymous";
      s.onload = function () { ok(window.Tesseract); }; s.onerror = function () { lib = null; ko(new Error("LIB")); }; document.head.append(s);
    });
  }
  function limit(p, ms) { return new Promise(function (ok, ko) { var t = setTimeout(function () { ko(new Error("LENT")); }, ms); p.then(function (v) { clearTimeout(t); ok(v); }, function (e) { clearTimeout(t); ko(e); }); }); }
  function shrink(f) {
    return new Promise(function (ok, ko) {
      var u = URL.createObjectURL(f), i = new Image();
      i.onload = function () { var k = Math.min(1, 1600 / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement("canvas"); c.width = Math.max(1, i.naturalWidth * k); c.height = Math.max(1, i.naturalHeight * k);
        var g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); c.toBlob(function (b) { b ? ok(b) : ko(new Error("IMG")); }, "image/jpeg", .85); };
      i.onerror = function () { URL.revokeObjectURL(u); ko(new Error("IMG")); }; i.src = u;
    });
  }
  // Lignes regroupées en morceaux de 190 caractères au plus (limite du serveur), sans couper un mot.
  function chunks(t) {
    var out = [], cur = "";
    t.split(/\n+/).map(function (x) { return x.replace(/\s+/g, " ").trim(); }).filter(function (x) { return /[\p{L}\p{N}]/u.test(x); }).forEach(function (l) {
      while (l.length > 190) { var k = l.lastIndexOf(" ", 190); if (k < 40) k = 190; if (cur) { out.push(cur); cur = ""; } out.push(l.slice(0, k)); l = l.slice(k).trim(); }
      if (cur && cur.length + l.length + 1 > 190) { out.push(cur); cur = ""; }
      cur = cur ? cur + "\n" + l : l;
    });
    if (cur) out.push(cur); return out;
  }
  function photo(f) {
    if (!f) return; quiet(); var n = ++job, from = L.you, to = L.me, w = null, sm = $("sm"), stop = function () { if (w) { try { w.terminate(); } catch (e) { /* arrêté */ } w = null; } };
    $("lines").textContent = ""; $("prev").hidden = true; $("sl").textContent = W[from].n + " → " + W[to].n; sm.textContent = "…"; open($("scan"));
    shrink(f).then(function (b) {
      if (n !== job) return null; var p = $("prev"); if (p.src) URL.revokeObjectURL(p.src); p.src = URL.createObjectURL(b); p.hidden = false;
      return limit(loadLib().then(function (X) {
        return X.createWorker(OCR[from === "zh-TW" ? from : base(from)] || "eng", 1, { workerPath: "../everywhere/traduction/ocr-worker.js", workerBlobURL: false, logger: function (m) { if (n === job && m && m.status === "recognizing text") sm.textContent = Math.round((m.progress || 0) * 100) + " %"; } });
      }).then(function (x) { w = x; if (n !== job) { stop(); return null; } return x.recognize(b); }), 90000);
    }).then(function (r) {
      stop(); if (n !== job || !r) return null; var c = chunks(String((r.data && r.data.text) || "")); if (!c.length) { sm.textContent = t("photo"); return null; }
      sm.textContent = t("wait");
      return c.reduce(function (p, x) { return p.then(function () { if (n !== job) return null;
        return M.translateDetaille(x, from, to, { tone: "auto", budgetMs: 12000 }).then(function (r2) { if (n !== job) return; var e = document.createElement("p"), s = document.createElement("small"); e.dir = "auto"; e.lang = to; e.textContent = r2.texte; s.textContent = x; s.lang = from; s.dir = "auto"; e.append(s); $("lines").append(e); }); }); }, Promise.resolve())
        .then(function () { if (n === job) { sm.textContent = ""; if (!lit[from]) { lit[from] = 1; put("ow_lit", JSON.stringify(lit)); count(); } } }, function (e) { if (n === job) sm.textContent = why(e); });
    }).catch(function () { stop(); if (n === job) sm.textContent = navigator.onLine === false ? t("net") : t("photo"); });
  }
  ["cam", "pick"].forEach(function (i) { $(i).onchange = function () { var f = this.files[0]; this.value = ""; photo(f); }; });

  paint(); idle(); globe.go(L.you);
})();
