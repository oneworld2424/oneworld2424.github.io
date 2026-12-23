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
    $("lmine").textContent = t("mine"); $("find").placeholder = t("find"); $("find").setAttribute("aria-label", t("find")); $("wgo").textContent = t("tr"); $("a0").textContent = t("acc"); t("legal").forEach(function (x, i) { $("a" + (i + 1)).textContent = x; });
    [["wr", "tr"], ["cam", "pick"], ["pick", "pick"], ["snap", "pick"], ["lit", "find"]].forEach(function (x) { $(x[0]).setAttribute("aria-label", t(x[1])); }); $("sp").setAttribute("aria-label", "♪ " + W[L.you].n); $("fl").setAttribute("aria-label", "↻"); $("chk").setAttribute("aria-label", "≈ " + W[L.me].n);
    document.querySelectorAll("[data-x]").forEach(function (b) { b.setAttribute("aria-label", t("close")); });
  }
  function labels() { $("t1").lastChild.textContent = t("say"); $("t3").lastChild.textContent = t("msg"); }
  function quiet() { var c = ctl; ctl = null; side = ""; if (c) c.annuler(); O.arreterLecture(); mics(); }
  function choose(c) { if (!known(c)) return; quiet(); run++; if (c === L.me) L.me = L.you; L.you = c; put("ow_me", L.me); put("ow_you", L.you); buzz(16); paint(); idle(); globe.go(c); globe.burst(c); }
  function setMine(c) { quiet(); run++; if (c === L.you) L.you = L.me; L.me = c; put("ow_me", L.me); put("ow_you", L.you); paint(); idle(); globe.go(L.you); list(); }
  // L'IA gratuite est parfois trop lente : un deuxième essai part tout seul avant d'afficher un message.
  function tr(x, from, to, o) { return M.translateDetaille(x, from, to, o).catch(function (e) { if (navigator.onLine === false || !/^(SERVER|TIMEOUT|NETWORK)$/.test(e && e.message)) throw e; return new Promise(function (ok) { setTimeout(ok, 500); }).then(function () { return M.translateDetaille(x, from, to, o); }); }); }
  function why(e) { var c = e && e.message; return c === "OFFLINE" || c === "NETWORK" || c === "TIMEOUT" ? t("net") : /LIMIT|QUOTA|FULL/.test(c || "") ? t("limit") : t("retry"); }

  // auto : texte tapé, sa langue est reconnue par l'IA (« und » = à déterminer) au lieu d'être supposée.
  function send(s, said, auto) {
    said = String(said || "").trim(); if (!said) { idle(); return; }
    var from = L[s], to = L[other(s)], n = ++run; last = null; tools(); globe.shrink(true);
    big(said, from); small(t("wait")); globe.beam(from, to, true); globe.go(to);
    tr(said, auto ? "und" : from, to, { tone: "auto", registre: "auto", budgetMs: 12000 }).then(function (r) {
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
  $("wr").onclick = function () { write("me"); }; $("wf").onsubmit = function (e) { e.preventDefault(); var x = $("wt").value; if (!x.trim()) { $("wt").focus(); return; } $("write").close(); send(writer, x, true); };
  $("wt").onkeydown = function (e) { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); $("wf").requestSubmit(); } };
  $("sp").onclick = function () { if (last) read(last.out, last.to, true); }; $("fl").onclick = function () { $("app").classList.toggle("flip"); };
  $("chk").onclick = function () { if (!last) return; var n = run, x = last; $("back").hidden = false; $("back").textContent = "≈ …"; tr(x.out, x.to, x.from, { tone: "auto", budgetMs: 12000 }).then(function (r) { if (n === run) { $("back").textContent = "≈ " + r.texte; $("back").lang = x.from; } }, function (e) { if (n === run) $("back").textContent = why(e); }); };
  $("lit").onclick = function () { quiet(); $("find").value = ""; list(); open($("world")); $("world").scrollTop = 0; };
  $("find").oninput = list; $("me").onchange = function () { setMine(this.value); };
  $("all").onclick = function (e) { var b = e.target.closest("[data-c]"); if (b) { $("world").close(); choose(b.dataset.c); } };
  document.querySelectorAll("dialog").forEach(function (d) { d.addEventListener("click", function (e) { if (e.target === d || e.target.closest("[data-x]")) d.close(); }); });

  // ---------- Scan : la caméra lit, reconnaît l'écriture et la langue, et la traduction s'écrit sur l'image ----------
  var OCR = { "zh-TW": "chi_tra", mg: "eng", fr: "fra", en: "eng", es: "spa", pt: "por", de: "deu", it: "ita", nl: "nld", pl: "pol", ro: "ron", cs: "ces", sv: "swe", da: "dan", no: "nor", fi: "fin", hu: "hun", el: "ell", tr: "tur", ru: "rus", uk: "ukr", bg: "bul", sr: "srp", hr: "hrv",
    zh: "chi_sim", ja: "jpn", ko: "kor", ar: "ara", fa: "fas", he: "heb", ur: "urd", hi: "hin", bn: "ben", ta: "tam", te: "tel", mr: "mar", gu: "guj", pa: "pan", th: "tha", vi: "vie", id: "ind", ms: "msa", tl: "tgl", sw: "swa", am: "amh" };
  // Écriture reconnue par le lecteur → modèle de lecture.
  var SCRIPT = { Cyrillic: "rus", Arabic: "ara", Han: "chi_sim", HanS: "chi_sim", HanT: "chi_tra", Japanese: "jpn", Hiragana: "jpn", Katakana: "jpn", Hangul: "kor", Korean: "kor", Devanagari: "hin", Greek: "ell", Hebrew: "heb", Thai: "tha", Bengali: "ben", Tamil: "tam", Telugu: "tel", Kannada: "kan", Malayalam: "mal", Gujarati: "guj", Gurmukhi: "pan", Georgian: "kat", Armenian: "hye", Ethiopic: "amh", Khmer: "khm", Lao: "lao", Myanmar: "mya", Sinhala: "sin" };
  var LATIN = /^(eng|fra|spa|por|deu|ita|nld|pol|ron|ces|swe|dan|nor|fin|hun|tur|hrv|vie|ind|msa|tgl|swa)$/;
  var job = 0, lib = null, osd = null, reader = null, rkey = "", cam = null, timer = 0, frame = null, calm = 0, wait = false, said = "", busy = false;
  function loadLib() {
    if (window.Tesseract) return Promise.resolve(window.Tesseract);
    return lib = lib || new Promise(function (ok, ko) {
      var s = document.createElement("script"); s.src = "https://cdn.jsdelivr.net/npm/tesseract.js@6.0.1/dist/tesseract.min.js";
      s.integrity = "sha384-r1ru3tcf6FhnCFR4B7pIFG+BhFF9LlFtz/P1y4pblWn3AGs9y3lBx5SKLNf4+rED"; s.crossOrigin = "anonymous";
      s.onload = function () { ok(window.Tesseract); }; s.onerror = function () { lib = null; ko(new Error("LIB")); }; document.head.append(s);
    });
  }
  function limit(p, ms) { return new Promise(function (ok, ko) { var t = setTimeout(function () { ko(new Error("LENT")); }, ms); p.then(function (v) { clearTimeout(t); ok(v); }, function (e) { clearTimeout(t); ko(e); }); }); }
  function opts(n) { return { workerPath: "../everywhere/traduction/ocr-worker.js", workerBlobURL: false, logger: function (m) { if (n && busy && m && m.status === "recognizing text") $("sm").textContent = Math.round((m.progress || 0) * 100) + " %"; } }; }
  function latin() { var a = []; [L.you, L.me, "fr", "en"].forEach(function (c) { var m = OCR[base(c)]; if (m && LATIN.test(m) && a.indexOf(m) < 0 && a.length < 3) a.push(m); }); return a; }
  function sight() { return osd = osd || loadLib().then(function (X) { var o = opts(false); o.legacyCore = o.legacyLang = true; return X.createWorker("osd", 0, o); }).then(function (w) { return w.setParameters({ min_characters_to_try: "4" }).then(function () { return w; }, function () { return w; }); }).catch(function (e) { osd = null; throw e; }); }
  function eyes(m) { var k = m.join("+"); if (reader && rkey === k) return reader; var old = reader; rkey = k; if (old) old.then(function (w) { w.terminate(); }, function () {}); return reader = loadLib().then(function (X) { return X.createWorker(m, 1, opts(true)); }).catch(function (e) { if (rkey === k) { reader = null; rkey = ""; } throw e; }); }
  function sleep() { [osd, reader].forEach(function (p) { if (p) p.then(function (w) { w.terminate(); }, function () {}); }); osd = reader = null; rkey = ""; }
  function view(live) { $("vid").hidden = !live || !cam; $("shot").hidden = live; $("ray").style.display = live && !cam ? "none" : ""; if (live) { $("lines").hidden = $("ssay").hidden = true; $("lines").textContent = ""; $("sm").textContent = ""; calm = 0; frame = null; } $("camb").hidden = !live || !!cam; }
  function dark() { clearInterval(timer); if (cam) { cam.getTracks().forEach(function (x) { x.stop(); }); cam = null; } $("vid").srcObject = null; }
  function scanner() {
    quiet(); var n = ++job; dark(); wait = false; busy = false; $("sl").textContent = "→ " + W[L.me].n; view(true); open($("scan"));
    sight().catch(function () {}); eyes(latin()).catch(function () {});
    // Caméra refusée ou indisponible : le bouton vert ouvre l'appareil photo du téléphone, et l'écran le dit (jamais un écran noir muet).
    var no = function () { if (n !== job) return; dark(); view(true); $("sm").textContent = base(L.me) === "fr" ? "Touche le bouton vert pour prendre la photo." : base(L.me) === "en" ? "Tap the green button to take the photo." : "📷 ↓"; };
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { no(); return; }
    var got = false, ask = function (v) { return navigator.mediaDevices.getUserMedia({ video: v, audio: false }); };
    $("camb").hidden = true; $("sm").textContent = "…";
    ask({ facingMode: { ideal: "environment" }, width: { ideal: 1920 }, height: { ideal: 1080 } }).catch(function (e) { if (/NotAllowed|Security/.test(e && e.name)) throw e; return new Promise(function (ok) { setTimeout(ok, 700); }).then(function () { return ask(true); }); }).then(function (st) {
      got = true; if (n !== job) { st.getTracks().forEach(function (x) { x.stop(); }); return; } cam = st; var v = $("vid"); v.srcObject = st; v.play().catch(function () {}); view(true); timer = setInterval(look, 260);
      setTimeout(function () { if (n === job && cam && !v.videoWidth) no(); }, 5000); // caméra « ouverte » mais aucune image
    }, no);
    setTimeout(function () { if (n === job && !got) no(); }, 9000);
  }
  // La photo se prend seule quand l'image ne bouge plus et qu'elle est nette.
  function look() {
    var v = $("vid"); if (busy || !cam || $("vid").hidden || !v.videoWidth) return;
    var c = document.createElement("canvas"), g; c.width = 64; c.height = 64; g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(v, 0, 0, 64, 64); var d = g.getImageData(0, 0, 64, 64).data, a = new Uint8Array(4096), i, move = 0, edge = 0;
    for (i = 0; i < 4096; i++) a[i] = (d[i * 4] + d[i * 4 + 1] * 2 + d[i * 4 + 2]) >> 2;
    for (i = 1; i < 4096; i++) { edge += Math.abs(a[i] - a[i - 1]); if (frame) move += Math.abs(a[i] - frame[i]); }
    if (!frame) { frame = a; return; } move /= 4096; edge /= 4096; frame = a;
    if (move > 14) wait = false; calm = move < 6 && edge > 5 ? calm + 1 : 0; if (calm >= 4 && !wait) { calm = 0; wait = true; snap(true); }
  }
  function toCanvas(src, w, h) { var k = Math.min(1, 1500 / Math.max(w, h)), c = $("shot"), g; c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); g = c.getContext("2d", { willReadFrequently: true }); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(src, 0, 0, c.width, c.height); return c; }
  function snap(auto) { var v = $("vid"); if (busy) return; if (!$("shot").hidden) { job++; wait = false; view(true); return; } if (!cam || !v.videoWidth) { if (!auto) $("camb").hidden = false; return; } toCanvas(v, v.videoWidth, v.videoHeight); work(auto); }
  function photo(f) {
    if (!f) return; var n = ++job, u = URL.createObjectURL(f), i = new Image(); open($("scan")); $("sm").textContent = "…";
    i.onload = function () { URL.revokeObjectURL(u); if (n === job) { toCanvas(i, i.naturalWidth, i.naturalHeight); work(false); } }; i.onerror = function () { URL.revokeObjectURL(u); if (n === job) $("sm").textContent = t("photo"); }; i.src = u;
  }
  function rows(r) {
    var o = [], b = r && r.data && r.data.blocks || []; b.forEach(function (x) { (x.paragraphs || []).forEach(function (y) { (y.lines || []).forEach(function (z) { var s = String(z.text || "").replace(/\s+/g, " ").replace(/([\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー]) (?=[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー])/gu, "$1").trim(); if (z.confidence > 45 && /\p{L}{2,}|\p{Script=Han}|\p{Script=Hangul}/u.test(s)) o.push({ s: s, b: z.bbox, c: z.confidence }); }); }); }); return o;
  }
  function score(a) { return a.reduce(function (p, x) { return p + x.s.length * x.c; }, 0); }
  // Lignes voisines regroupées (190 caractères au plus, limite du serveur).
  function packs(a) { var o = [], cur = [], n = 0; a.forEach(function (x) { if (x.s.length > 190) x.s = x.s.slice(0, 190); if (cur.length && n + x.s.length + 1 > 190) { o.push(cur); cur = []; n = 0; } cur.push(x); n += x.s.length + 1; }); if (cur.length) o.push(cur); return o; }
  function paintOn(b, s) {
    var c = $("shot"), g = c.getContext("2d"), x = Math.max(0, b.x0 - 5), y = Math.max(0, b.y0 - 4), w = Math.min(c.width - x, b.x1 - b.x0 + 10), h = Math.min(c.height - y, b.y1 - b.y0 + 8), d, i, m = [], q; if (w < 4 || h < 4) return;
    d = g.getImageData(x, y, w, Math.min(3, h)).data; for (i = 0; i < d.length; i += 4) m.push([d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11, d[i], d[i + 1], d[i + 2]]); m.sort(function (p, r) { return p[0] - r[0]; }); q = m[m.length >> 1];
    g.fillStyle = "rgb(" + q[1] + "," + q[2] + "," + q[3] + ")"; g.fillRect(x, y, w, h); g.fillStyle = q[0] > 128 ? "#06231a" : "#8dffd8"; g.textBaseline = "middle"; g.textAlign = "left";
    var f = Math.min(h * .8, 90), ls, wrap = function () { g.font = "700 " + f + "px Inter,system-ui,sans-serif"; var o = [], cur = ""; s.split(/(\s+)/).forEach(function (p) { if (cur && g.measureText(cur + p).width > w - 8) { o.push(cur.trim()); cur = p.trim(); } else cur += p; }); if (cur.trim()) o.push(cur.trim()); return o; };
    for (ls = wrap(); f > 9 && (ls.length * f * 1.12 > h || ls.some(function (p) { return g.measureText(p).width > w - 6; })); ls = wrap()) f *= .92;
    ls.forEach(function (p, k) { g.fillText(p, x + 4, y + h / 2 + (k - (ls.length - 1) / 2) * f * 1.12, w); });
  }
  function same(a, b) { var z = function (x) { return x.toLowerCase().replace(/[^\p{L}\p{N}]/gu, ""); }; return z(a) === z(b); }
  function work(auto) {
    var n = ++job, c = $("shot"), sm = $("sm"), to = L.me, sc = "", err = function (x) { busy = false; if (n !== job) return; $("ray").style.display = "none"; if (auto) { view(true); return; } sm.textContent = x; };
    busy = true; view(false); $("ray").style.display = ""; sm.textContent = "…"; buzz(14);
    limit(sight().then(function (w) { return w.detect(c); }).then(function (r) { var d = r.data || {}; sc = (d.script_confidence || 0) > .4 ? d.script : ""; }, function () { sc = ""; }), 25000).catch(function () {}).then(function () {
      if (n !== job) return null; var own = OCR[L.you === "zh-TW" ? L.you : base(L.you)], first = SCRIPT[sc] ? [SCRIPT[sc] === "rus" && /^(ukr|bul|srp)$/.test(own) || SCRIPT[sc] === "ara" && /^(fas|urd)$/.test(own) || SCRIPT[sc] === "chi_sim" && /^(chi_tra|jpn)$/.test(own) ? own : SCRIPT[sc], "eng"] : latin();
      var run = function (m) { return eyes(m).then(function (w) { return w.recognize(c, {}, { blocks: true, text: true }); }).then(rows); };
      return limit(run(first).then(function (a) { // écriture non reconnue et presque rien de lu : on essaie celle du globe
        if (n !== job || SCRIPT[sc] && a.length || score(a) > 900 && score(a) / a.reduce(function (p, x) { return p + x.s.length; }, 0) > 72) return a;
        var next = [own, "chi_sim", "ara", "hin"].filter(function (m, k, z) { return m && !LATIN.test(m) && z.indexOf(m) === k && first.indexOf(m) < 0; });
        return next.reduce(function (p, m) { return p.then(function (best) { if (n !== job || best.sure) return best; return run([m]).then(function (b) { var z = score(b), l = b.reduce(function (p, x) { return p + x.s.length; }, 0); if (l > 5 && z / l > 70 && z > score(best) * .5) { b.sure = true; return b; } return best; }, function () { return best; }); }); }, Promise.resolve(a)); }), 90000);
    }).then(function (a) {
      if (n !== job || !a) { busy = false; return null; } if (!a.length) { err(t("photo")); return null; }
      sm.textContent = t("wait"); var all = [], P = packs(a), ask = function (g) { return tr(g.map(function (x) { return x.s; }).join("\n"), "und", to, { tone: "auto", budgetMs: 12000 }); };
      return ask(P[0]).then(function (r) { // déjà dans ma langue : on traduit vers celle du globe
        if (same(r.texte, P[0].map(function (x) { return x.s; }).join(" "))) { to = L.you; return ask(P[0]); } return r;
      }).then(function (r0) { $("sl").textContent = "→ " + W[to].n;
        return P.reduce(function (p, g, i) { return p.then(function () { if (n !== job) return null; return (i ? ask(g) : Promise.resolve(r0)).then(function (r) { if (n !== job) return;
          var l = r.texte.split(/\n+/).map(function (x) { return x.trim(); }).filter(Boolean), add = function (x, y) { var e = document.createElement("p"), q = document.createElement("small"); e.dir = q.dir = "auto"; e.lang = to; e.textContent = x; q.textContent = y; e.append(q); $("lines").append(e); all.push(x); };
          if (l.length === g.length) g.forEach(function (x, k) { paintOn(x.b, l[k]); add(l[k], x.s); });
          else { paintOn(g.reduce(function (z, x) { return { x0: Math.min(z.x0, x.b.x0), y0: Math.min(z.y0, x.b.y0), x1: Math.max(z.x1, x.b.x1), y1: Math.max(z.y1, x.b.y1) }; }, g[0].b), r.texte.replace(/\s+/g, " ")); add(r.texte, g.map(function (x) { return x.s; }).join(" ")); }
          if (l.length !== g.length) $("lines").hidden = false; }); }); }, Promise.resolve());
      }).then(function () { busy = false; if (n !== job) return; said = all.join(". "); sm.textContent = ""; $("ray").style.display = "none"; $("ssay").hidden = !voiced(to); $("ssay").dataset.c = to; buzz([12, 40, 24]); }, function (e) { busy = false; if (n !== job) return; $("ray").style.display = "none"; sm.textContent = why(e); });
    }).catch(function () { $("ray").style.display = "none"; auto = false; err(navigator.onLine === false ? t("net") : t("photo")); });
  }
  $("snap").onclick = function () { snap(false); }; $("ssay").onclick = function () { read(said, this.dataset.c); };
  $("shot").onclick = function () { $("lines").hidden = !$("lines").hidden && $("lines").childNodes.length > 0; };
  $("scan").addEventListener("close", function () { job++; busy = false; dark(); O.arreterLecture(); setTimeout(function () { if (!$("scan").open) sleep(); }, 60000); });
  document.addEventListener("visibilitychange", function () { if (document.hidden) { if (cam) dark(); } else if ($("scan").open && !cam && $("shot").hidden) scanner(); });
  ["cam", "pick"].forEach(function (i) { $(i).onchange = function () { var f = this.files[0]; this.value = ""; photo(f); }; });

  paint(); idle(); globe.go(L.you);
  // Essai réel du lecteur sans caméra : /app/?essai=fr|zh|ru (un menu dessiné, puis tout le chemin normal).
  var demo = /[?&]essai=(\w+)/.exec(location.search);
  if (demo) (function () { var X = { fr: ["Menu du jour", "Poulet grillé au citron", "Poisson à la vanille", "Attention : contient des arachides"], zh: ["今日菜单", "柠檬烤鸡", "香草鱼", "注意：含有花生"], ru: ["Меню дня", "Курица с лимоном", "Рыба с ванилью", "Внимание: содержит арахис"], ar: ["قائمة اليوم", "دجاج مشوي بالليمون", "سمك بالفانيليا", "تنبيه: يحتوي على الفول السوداني"], ja: ["本日のメニュー", "鶏肉のレモン焼き", "魚のバニラソース", "注意：ピーナッツを含みます"], vi: ["Thực đơn hôm nay", "Gà nướng chanh", "Cá sốt vani", "Chú ý: có chứa đậu phộng"] }[demo[1]] || [], c = document.createElement("canvas"), g = c.getContext("2d"); c.width = 1000; c.height = 760; g.fillStyle = "#f7f2e6"; g.fillRect(0, 0, 1000, 760); g.fillStyle = "#1b1310"; X.forEach(function (x, i) { g.font = (i ? "500 46px" : "700 72px") + " system-ui,sans-serif"; g.fillText(x, 70, 130 + i * 160); }); open($("scan")); toCanvas(c, 1000, 760); work(false); })();
})();
