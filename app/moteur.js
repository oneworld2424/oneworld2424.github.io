/* 24/24 EVERYWHERE — moteur de traduction et de voix. © 2026 Sébastien Chevrier. Tous droits réservés.
   Mêmes services que 24/24 TALK, gratuits et sans clé :
   - traduction : MyMemory (api.mymemory.translated.net), comme le moteur en ligne de TALK ;
   - écoute : reconnaissance vocale du navigateur (la langue doit être connue : un bouton micro par langue) ;
   - lecture : voix de synthèse du téléphone.
   Le dictionnaire de phrases hors ligne de TALK n'est pas repris ici (prochaine étape : un fichier commun à TALK et EVERYWHERE).
   Chemin unique (26 nov. 2026, complété le 11 déc.) : moteur serveur ow-translate (stock commun puis IA) si la personne
   est connectée ; sans session, le même serveur en mode démo (stock puis IA gratuite) ; MyMemory en dernier secours
   seulement, dans le même plafond de temps. Utilisé par TALK, EVERYWHERE ET la vitrine (monde/). */
(function () {
  "use strict";
  var LANGS = window.EW_LANGS || [];
  function lang(code) {
    return LANGS.filter(function (l) { return l.code === code; })[0] || { code: code, name: code, flag: "", speech: code };
  }

  // ---------- Traduction ----------
  // Résultat : texte traduit. Erreurs (message) : EMPTY, OFFLINE, NETWORK, SERVER, QUOTA_PROVIDER, EMPTY_RESULT, TIMEOUT.
  // (SERVER couvre aussi une réponse illisible ou un code d'erreur de MyMemory.)
  // Rapidité : chaque traduction est gardée (200 dernières), et une traduction déjà demandée en avance
  // (pendant que la personne finit sa phrase) est réutilisée au lieu d'être redemandée.
  var cache = {}, cacheKeys = [], dernierMoteur = "";
  // F-34 (audit du 24 nov. 2026) : UNE échéance globale de 4 000 ms par traduction, partagée par le découpage,
  // chaque morceau MyMemory et la fonction Edge (avant : 8 s PAR morceau côté MyMemory, aucune limite côté Edge).
  // Le temps restant diminue à chaque étape ; à l'échéance, la demande en cours est coupée et l'erreur TIMEOUT est
  // rendue : jamais de traduction partielle. Les vraies erreurs (quota, session, serveur…) remontent telles quelles.
  var BUDGET_MS = 4000;
  function echeance(ms) {
    var debut = Date.now(), ctrl = typeof AbortController === "function" ? new AbortController() : null, expiree = false, timer = null;
    var expiration = new Promise(function (_, rej) { timer = setTimeout(function () { expiree = true; if (ctrl) ctrl.abort(); rej(new Error("TIMEOUT")); }, ms); });
    expiration.catch(function () {});
    return {
      signal: ctrl ? ctrl.signal : undefined,
      restant: function () { return Math.max(0, ms - (Date.now() - debut)); },
      expiree: function () { return expiree || Date.now() - debut >= ms; },
      course: function (p) { return Promise.race([p, expiration]); },
      fin: function () { clearTimeout(timer); }
    };
  }
  // ---------- Chemin UNIQUE (audit « cohérence », 26 nov. 2026) ----------
  // 1. Personne connectée ET fonction ow-translate joignable → moteur serveur (nuances, registre, glossaire).
  // 2. Sinon (pas de Supabase, bibliothèque injoignable, pas de session, fonction non déployée ou non configurée,
  //    compte sans accès au moteur serveur) → MyMemory, comme TALK, DANS LA MÊME échéance de 4 000 ms.
  // 3. Les vraies réponses du serveur (quota, délai, session révoquée, compte suspendu, e-mail non confirmé) sont
  //    rendues telles quelles : jamais de traduction de secours silencieuse qui contournerait une limite.
  var REPLI_MYMEMORY = { OFF: 1, SDK: 1, EDGE_UNAVAILABLE: 1, EDGE_NO_SESSION: 1, SERVER_NOT_CONFIGURED: 1, ENVIRONMENT_MISMATCH: 1,
    ACCESS_REQUIRED: 1, NOT_FOUND: 1, FUNCTION_NOT_FOUND: 1,
    // 28 nov. 2026 : moteur IA (Groq gratuit) plein pour toute l'appli, ou en panne → MyMemory prend le relais.
    // Ce n'est pas la limite de la personne (DAILY_LIMIT / USER_RATE_LIMIT restent des refus) : rien n'est contourné.
    PROVIDER_FULL: 1, PROVIDER_CONFIGURATION: 1, PROVIDER_ERROR: 1 };
  function N() { return window.OWNuances || null; }
  // ---------- Tuyau unique (11 déc. 2026) ----------
  // Sans session (vitrine, visiteur pas encore connecté) : le serveur ONE WORLD en mode démo (stock commun de phrases
  // vérifiées, puis IA gratuite, plafonné par le serveur) AVANT MyMemory. Plus de moteur à part sur la vitrine.
  // Le mode démo ne sert qu'à la vitrine (monde/) : elle déclare window.OW_DEMO = { url, headers } (clé publique « anon »,
  // l'origine est contrôlée par le serveur). Dans l'appli, l'inscription est obligatoire : chacun passe par le moteur
  // serveur complet (stock puis IA). Aucune clé dans ce fichier (règle « aucune clé dans le code » d'EVERYWHERE).
  var DEMO_MAX = 200;
  function translateDemo(text, from, to, tone, options, ech, cons) {
    var demo = window.OW_DEMO;
    if (!demo || !demo.url || !demo.headers || text.length > DEMO_MAX || cons.sensible || typeof fetch !== "function") return Promise.reject(new Error("DEMO_SKIP"));
    var reg = cons.registre && cons.registre !== "auto" ? cons.registre : (options.registre || "auto");
    return fetch(demo.url, {
      method: "POST", signal: ech ? ech.signal : undefined,
      headers: Object.assign({ "Content-Type": "application/json" }, demo.headers),
      body: JSON.stringify({ text: text, sourceLanguage: from, targetLanguage: to, tone: tone === "hotel" ? "auto" : tone, register: reg })
    }).then(function (r) {
      if (!r.ok) throw new Error("DEMO_" + r.status);
      return r.json();
    }).then(function (d) {
      if (!d || typeof d.translatedText !== "string" || !d.translatedText.trim()) throw new Error("EMPTY_RESULT");
      return decodeEntities(d.translatedText.trim());
    });
  }
  function translateWithOptions(text, from, to, options) {
    return translateDetaille(text, from, to, options).then(function (r) { return r.texte; });
  }
  // Résultat détaillé : { texte, source (texte envoyé, après remise en forme orale), brut (texte reçu), doutes[], moteur }.
  // En cas de doute (chiffre, devise, négation, glossaire, non traduit), l'interface montre le texte d'origine.
  function translateDetaille(text, from, to, options) {
    options = options || {};
    var brut = String(text || "").trim();
    if (!brut) return Promise.reject(new Error("EMPTY"));
    var nu = N();
    text = options.oral && nu ? nu.oral(brut, from) : brut;
    if (from === to) return Promise.resolve({ texte: text, source: text, brut: brut, doutes: [], moteur: "identique" });
    var tone = ["auto", "argot", "business", "medical", "second_degree", "formal", "hotel"].indexOf(options.tone) >= 0 ? options.tone : "auto";
    var H = tone === "hotel" ? window.OWHotel : null;
    // Hôtellerie : une phrase d'accueil connue (hotel.js, 40 phrases × 11 langues) est donnée tout de suite, sans
    // Internet ni appel au service, toujours identique. Reconnue sur le texte DIT (avant remise en forme orale) pour
    // ne pas confondre une question sans « ? » avec une affirmation.
    var integree = H ? H.trouver(brut, from, to) : null;
    if (integree) return Promise.resolve({ texte: integree, source: text, brut: brut, doutes: [], moteur: "hotel" });
    var context = Array.isArray(options.context) ? options.context.slice(-4).map(function (x) { return String(x || "").slice(0, 500); }).filter(Boolean) : [];
    // Hôtellerie : vouvoiement / forme de politesse par défaut (la personne peut toujours choisir un autre registre).
    var registre = H && (!options.registre || options.registre === "auto") ? "vous" : options.registre;
    var cons = nu ? nu.consignes({ registre: registre, oral: options.oral, glossaire: options.glossaire, sensible: options.sensible, texte: text })
                  : { registre: "auto", oral: !!options.oral, glossaire: [], sensible: false };
    var avecServeur = !!(window.EWConnect && typeof window.EWConnect.client === "function");
    var base = [from, to, tone, cons.registre, cons.oral ? 1 : 0, JSON.stringify(cons.glossaire)];
    var key = base.concat([context.join("\n"), text.toLowerCase()]).join("|");
    // Le contexte ne compte que pour le serveur ONE WORLD (le service gratuit l'ignore). Quand la dernière traduction est
    // venue du service gratuit (pas de session, serveur absent), une phrase déjà traduite est reprise de la mémoire de la
    // page même si la conversation a avancé : aucun nouvel appel, aucune attente, quota gratuit épargné.
    var keyLibre = base.concat(["", text.toLowerCase()]).join("|");
    // Échange médical : aucune copie, même dans la mémoire de la page.
    if (!cons.sensible && cache[key]) return cache[key];
    if (!cons.sensible && dernierMoteur === "mymemory" && cache[keyLibre]) return cache[keyLibre];
    if (navigator.onLine === false) {
      // Sans Internet : le traducteur DANS LE TÉLÉPHONE (traduction/local.js, OPUS-MT) s'il a été téléchargé pour ces langues.
      var L = window.OWLocal;
      if (L && L.pret(from, to)) return L.traduire(text, from, to).then(function (r) {
        return { texte: r, source: text, brut: brut, moteur: "local",
          doutes: nu ? nu.verifier(text, r, { from: from, to: to, glossaire: cons.glossaire }) : [] };
      }, function () { throw new Error("OFFLINE"); });
      return Promise.reject(new Error("OFFLINE"));
    }
    // Un papier entier (« Tout comprendre ») est bien plus long qu'une phrase dite : il peut demander plus de temps
    // (options.budgetMs, borné entre 4 et 30 s). La conversation, elle, garde ses 4 secondes.
    var budget = Math.min(30000, Math.max(BUDGET_MS, +options.budgetMs || 0));
    var ech = echeance(budget), moteur = "mymemory";
    // Moteur libre = serveur en mode démo (stock puis IA gratuite), et MyMemory seulement si le serveur ne répond pas.
    var libre = function () {
      return translateDemo(text, from, to, tone, options, ech, cons).then(function (t) { moteur = "serveur-demo"; return t; }, function (e) {
        // 23 déc. 2026 (Sébastien) : plus de repli MyMemory. Sans moteur IA, l'appli le dit au lieu d'afficher une
        // traduction peu fiable qui ignore le niveau de langue demandé.
        throw new Error(ech.expiree() ? "TIMEOUT" : e && e.message === "DEMO_429" ? "DEMO_LIMIT" : "SERVER");
      });
    };
    var dedans = avecServeur
      // Hôtellerie côté serveur : ton « hotel » (vouvoiement, termes hôteliers exacts par langue, phrases courtes pour
      // l'oral) ; les termes sont dans la fonction ow-translate elle-même, la réponse peut donc rester en cache.
      ? translateEdge(text, from, to, tone, options, ech, cons).then(function (t) { moteur = "serveur"; return t; }, function (e) {
          var code = e && e.message;
          if (ech.expiree() || !REPLI_MYMEMORY[code]) throw e;
          return libre();
        })
      : libre();
    dedans.catch(function () {}); // perdue après l'échéance : pas d'erreur « non traitée »
    var p = ech.course(dedans).then(function (r) {
      ech.fin();
      if (ech.expiree()) throw new Error("TIMEOUT");
      dernierMoteur = moteur;
      if (moteur === "mymemory" && !cons.sensible && !cache[keyLibre]) { cache[keyLibre] = p; cacheKeys.push(keyLibre); }
      return { texte: r, source: text, brut: brut, moteur: moteur,
        doutes: nu ? nu.verifier(text, r, { from: from, to: to, glossaire: cons.glossaire }) : [] };
    }, function (e) {
      ech.fin();
      throw ech.expiree() && !(e && e.message === "TIMEOUT") ? new Error("TIMEOUT") : e;
    });
    if (!cons.sensible) {
      cache[key] = p;
      cacheKeys.push(key);
      if (cacheKeys.length > 200) delete cache[cacheKeys.shift()];
      p.catch(function () { if (cache[key] === p) delete cache[key]; });
    }
    return p;
  }
  function translate(text, from, to) {
    return translateWithOptions(text, from, to, { tone: "auto" });
  }
  function translateEdge(text, from, to, tone, options, ech, cons) {
    cons = cons || {};
    var prepa = window.EWConnect.client().then(function (sb) {
      if (!sb || !sb.functions || typeof sb.functions.invoke !== "function") throw new Error("EDGE_UNAVAILABLE");
      // Sans session, la fonction refuserait (401) : on passe directement au moteur libre, sans appel inutile.
      if (!sb.auth || typeof sb.auth.getSession !== "function") return sb;
      return sb.auth.getSession().then(function (r) {
        if (!r || !r.data || !r.data.session) throw new Error("EDGE_NO_SESSION");
        return sb;
      });
    }, function (e) { throw new Error(e && e.message === "OFF" ? "OFF" : "SDK"); });
    return prepa.then(function (sb) {
      if (ech && ech.expiree()) throw new Error("TIMEOUT");
      return sb.functions.invoke("ow-translate", {
        signal: ech ? ech.signal : undefined,
        body: {
          text: text,
          sourceLanguage: from,
          targetLanguage: to,
          tone: tone,
          context: Array.isArray(options.context) ? options.context.slice(-4).map(function (x) { return String(x || "").slice(0, 500); }) : [],
          cache: options.cache !== false && !cons.sensible,
          register: cons.registre || "auto",
          spoken: !!cons.oral,
          glossary: (cons.glossaire || []).map(function (g) { return { term: g.terme, target: g.cible }; }),
          sensitive: !!cons.sensible
        }
      });
    }).then(function (result) {
      if (result.error) {
        // supabase-js ne remplit pas result.data sur une réponse non 2xx : le code d'erreur du serveur est dans
        // error.context (la réponse HTTP). On le lit pour distinguer quota, session, accès et panne (OW-AUDIT-229).
        var resp = result.error.context;
        var lire = resp && typeof resp.json === "function" ? resp.json().catch(function () { return {}; }) : Promise.resolve(result.data || {});
        return lire.then(function (ctx) {
          var code = (ctx && ctx.error) || (resp && resp.status === 404 ? "FUNCTION_NOT_FOUND" : "EDGE_UNAVAILABLE");
          if (code === "SERVICE_DAILY_LIMIT" || code === "PROVIDER_RATE_LIMIT") code = "PROVIDER_FULL";
          if (code === "DAILY_LIMIT" || code === "USER_RATE_LIMIT") code = "QUOTA_PROVIDER";
          if (code === "DEADLINE_EXCEEDED" || code === "UPSTREAM_TIMEOUT" || code === "UPSTREAM_TIMEOUT_AFTER_RESPONSE") code = "TIMEOUT";
          throw new Error(code);
        });
      }
      var data = result.data || {};
      if (data.error) throw new Error(data.error);
      if (typeof data.translatedText !== "string" || !data.translatedText.trim()) throw new Error("EMPTY_RESULT");
      return decodeEntities(data.translatedText.trim());
    }).catch(function (error) {
      if (ech && ech.expiree()) throw new Error("TIMEOUT");
      if (error && error.message) throw error;
      throw new Error("EDGE_UNAVAILABLE");
    });
  }
  // MyMemory reste le repli historique uniquement quand le client Supabase n'est pas disponible.
  // Dès que l'Edge Function est utilisée, ses erreurs sont remontées : aucune traduction de secours silencieuse.
  var MAX_BYTES = 450;
  function bytes(s) { return unescape(encodeURIComponent(s)).length; }
  function pieces(text) {
    if (bytes(text) <= MAX_BYTES) return [text];
    var parts = text.match(/[^.!?。！？]+[.!?。！？]*\s*/g) || [text], out = [], cur = "";
    function push(w) {
      if (cur && bytes(cur + w) > MAX_BYTES) { out.push(cur.trim()); cur = ""; }
      while (bytes(w) > MAX_BYTES) { var n = MAX_BYTES; while (bytes(w.slice(0, n)) > MAX_BYTES) n -= 10; out.push(w.slice(0, n)); w = w.slice(n); }
      cur += w;
    }
    parts.forEach(function (p) { if (bytes(p) > MAX_BYTES) p.split(/(\s+)/).forEach(push); else push(p); });
    if (cur.trim()) out.push(cur.trim());
    return out.filter(Boolean);
  }

  function decodeEntities(s) {
    return s.replace(/&(#x?[0-9a-f]+|quot|amp|lt|gt|apos);/gi, function (m, e) {
      var k = e.toLowerCase();
      if (k === "quot") return '"'; if (k === "amp") return "&"; if (k === "lt") return "<"; if (k === "gt") return ">"; if (k === "apos") return "'";
      var n = k[1] === "x" ? parseInt(k.slice(2), 16) : parseInt(k.slice(1), 10);
      return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : m;
    });
  }

  // ---------- Lecture à voix haute ----------
  // Le son sort là où Android l'envoie : haut-parleur du téléphone, ou écouteurs Bluetooth s'ils sont connectés.
  // Une page web ne peut pas choisir elle-même la sortie ni piloter les écouteurs.
  var canSpeak = typeof window.speechSynthesis !== "undefined" && typeof window.SpeechSynthesisUtterance !== "undefined";
  function allVoices() { try { return (canSpeak && window.speechSynthesis.getVoices()) || []; } catch (e) { return []; } }
  // Voix du téléphone pour une langue (fr → fr-FR, fr-CA…).
  function voicesFor(code) {
    var want = String(lang(code).speech || code).toLowerCase().replace("_", "-"), base = want.split("-")[0];
    return allVoices().filter(function (v) { var l = String(v.lang || "").toLowerCase().replace("_", "-"); return l === want || l.split("-")[0] === base; })
      .sort(function (a, b) { return (String(b.lang).toLowerCase() === want) - (String(a.lang).toLowerCase() === want); });
  }
  // Voix de synthèse anciennes, très robotiques (eSpeak, Pico, voix « compact ») : seulement s'il n'y a rien d'autre.
  var ROBOT = /espeak|pico|compact|mbrola/i;
  // Voix choisie (identifiant gardé dans les réglages) ou, à défaut, la plus naturelle disponible.
  function pickVoice(code, uri) {
    var list = voicesFor(code);
    if (uri) { var v = list.filter(function (x) { return x.voiceURI === uri; })[0]; if (v) return v; }
    // Module voix commun (everywhere/micro.js) : même choix de « meilleure voix » que TALK (langue exacte, voix naturelle, locale).
    if (window.OWMicro && window.OWMicro.meilleureVoix) { var m = window.OWMicro.meilleureVoix(lang(code).speech || code); if (m) return m; }
    var claires = list.filter(function (x) { return !ROBOT.test(x.name || ""); });
    return claires.filter(function (x) { return /natural|neural|premium|enhanced|google/i.test(x.name || ""); })[0] || claires[0] || list[0] || null;
  }
  // opts : { rate (0,5 à 1,5), voice (identifiant), done() appelé une fois la phrase lue, ou tout de suite si rien n'est lu }.
  function speak(text, code, volume, opts) {
    opts = opts || {};
    var called = false, timer = null;
    function done() { if (called) return; called = true; clearTimeout(timer); if (opts.done) opts.done(); }
    if (!canSpeak || !text) { done(); return false; }
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = lang(code).speech;
      u.volume = typeof volume === "number" ? Math.max(0, Math.min(1, volume)) : 1;
      var rate = typeof opts.rate === "number" ? Math.max(0.5, Math.min(1.5, opts.rate)) : 1;
      // Diction nette (style Hôtellerie, hall bruyant) : débit un peu plus lent selon la langue (hotel.js).
      if (opts.clair && window.OWHotel) rate = Math.max(0.5, Math.min(1.5, rate * window.OWHotel.diction(code)));
      u.rate = rate;
      var v = pickVoice(code, opts.voice);
      if (v) { try { u.voice = v; u.lang = v.lang || u.lang; } catch (e) { /* voix refusée : voix par défaut */ } }
      u.onend = done;
      u.onerror = done;
      // Certains Android n'annoncent pas toujours la fin de la phrase : délai de secours selon la longueur.
      timer = setTimeout(done, Math.min(20000, 1500 + String(text).length * 90 / rate));
      window.speechSynthesis.speak(u);
      return true;
    } catch (e) { done(); return false; }
  }
  function stopSpeaking() { if (canSpeak) { try { window.speechSynthesis.cancel(); } catch (e) { /* rien */ } } }

  // ---------- Écoute (un seul micro à la fois sur un téléphone) ----------
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var micOk = false;
  // Autorisation du micro : comme dans TALK, on la demande nous-mêmes (Android ne l'affiche pas toujours).
  function askMic() {
    if (micOk || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return Promise.resolve(true);
    return navigator.mediaDevices.getUserMedia({ audio: true }).then(function (st) {
      st.getTracks().forEach(function (tr) { tr.stop(); });
      micOk = true;
      return new Promise(function (r) { setTimeout(function () { r(true); }, 250); });
    }, function (e) {
      if (e && (e.name === "NotAllowedError" || e.name === "SecurityError" || e.name === "PermissionDeniedError")) return false;
      return true; // autre souci : la reconnaissance vocale tente sa chance
    });
  }
  // cb : { interim(text), final(text), error(code), end(), stable(text) } ; codes : DENIED, NETWORK, NO_SPEECH, FAIL.
  // Renvoie un objet { stop() } ou null si l'écoute n'a pas pu démarrer.
  // Captation plus tolérante : si le téléphone n'a rien entendu (on a parlé trop tôt, trop bas, ou Android a coupé),
  // l'écoute repart toute seule, sans rien afficher, pendant 20 secondes au plus. La fin de phrase attend un peu plus
  // longtemps quand la phrase est encore courte (moins de 3 mots), pour ne pas couper « oui… bonjour ».
  var RETRY_MS = 20000;
  // Transcription de secours (fonction Edge ow-transcribe) : appelée par OWMicro quand la reconnaissance du navigateur
  // manque ou tombe. Même session, même plafond que la traduction ; le signal vient d'OWMicro (4 000 ms, AbortController).
  function transcrire(blob, mime, langue, signal) {
    if (!window.OWMicro || !window.EWConnect || typeof window.EWConnect.client !== "function") return Promise.reject(new Error("EDGE_UNAVAILABLE"));
    return window.OWMicro.serveurSupabase(function () { return window.EWConnect.client(); })(blob, mime, langue, signal);
  }
  // Codes du module commun → codes historiques de listen() (les écrans existants les comprennent déjà).
  var CODE_ANCIEN = { refuse: "DENIED", reseau: "NETWORK", hors_ligne: "NETWORK", silence: "NO_SPEECH" };
  // opts (facultatif) : { mode: "continu" | "maintenu" }.
  // cb.error(code, detail) : detail = code précis du module commun (non_compatible, occupe, lent, quota…), à expliquer
  // avec OWMicro.message(detail, langue).
  function listen(code, cb, opts) {
    if (window.OWMicro && window.OWMicro.ecouter) {
      var stableT = null, dernier = "", fini = false;
      var ctl = window.OWMicro.ecouter({
        lang: lang(code).speech || code,
        mode: opts && opts.mode === "maintenu" ? "maintenu" : "continu",
        serveur: transcrire,
        onSon: function (on) { if (cb.sound) cb.sound(on); },
        onInterim: function (t) {
          if (cb.interim) cb.interim(t);
          // Phrase stable 250 ms : la traduction peut partir en avance (cb.stable), comme avant.
          clearTimeout(stableT);
          if (cb.stable && t && t !== dernier) { dernier = t; stableT = setTimeout(function () { if (!fini) cb.stable(t); }, 250); }
        },
        onFinal: function (t) { fini = true; clearTimeout(stableT); cb.final(t); },
        onErreur: function (c) {
          fini = true; clearTimeout(stableT);
          if (cb.error) cb.error(CODE_ANCIEN[c] || "FAIL", c);
          if (cb.end) cb.end();
        }
      });
      return { stop: function () { ctl.stop(); }, annuler: function () { fini = true; clearTimeout(stableT); ctl.annuler(); if (cb.end) cb.end(); } };
    }
    if (!SR) return null;
    var done = false, stopped = false, settle = null, early = null, shown = "", cur = null, t0 = Date.now();
    function deliver(txt) {
      if (done || !txt) return;
      done = true;
      clearTimeout(settle); clearTimeout(early);
      try { cur.abort(); } catch (e) { /* déjà arrêté */ }
      cb.final(txt);
    }
    function finish(errCode) {
      if (done) return;
      done = true;
      clearTimeout(settle); clearTimeout(early);
      if (errCode) cb.error(errCode);
      if (cb.end) cb.end();
    }
    function startOne() {
      var r = new SR();
      cur = r;
      r.lang = lang(code).speech;
      r.interimResults = true;
      r.continuous = false;
      var heard = false;
      // cb.sound(true/false) : une voix est captée ou non (le bouton micro réagit).
      r.onsoundstart = r.onspeechstart = function () { if (!done && cur === r && cb.sound) cb.sound(true); };
      r.onsoundend = r.onspeechend = function () { if (!done && cur === r && cb.sound) cb.sound(false); };
      r.onresult = function (ev) {
        if (done || cur !== r) return;
        if (cb.sound) cb.sound(true);
        var fin = "", inter = "";
        for (var i = ev.resultIndex || 0; i < ev.results.length; i++) {
          if (ev.results[i].isFinal) fin += ev.results[i][0].transcript; else inter += ev.results[i][0].transcript;
        }
        shown = (fin || inter).trim();
        if (shown) heard = true;
        if (cb.interim) cb.interim(shown);
        clearTimeout(settle);
        clearTimeout(early);
        if (fin) deliver(fin.trim());
        else if (shown) {
          // Phrase stable 250 ms : la traduction part en avance (cb.stable). Fin de phrase : 600 ms de calme, 900 ms si moins de 3 mots.
          var s = shown, wait = s.split(/\s+/).length < 3 ? 900 : 600;
          if (cb.stable) early = setTimeout(function () { if (!done) cb.stable(s); }, 250);
          settle = setTimeout(function () { deliver(shown); }, wait);
        }
      };
      var again = function () { return !stopped && !heard && !shown && Date.now() - t0 < (window.EW_STT_RETRY_MS || RETRY_MS); }; // EW_STT_RETRY_MS : tests automatiques seulement
      r.onerror = function (ev) {
        if (done || cur !== r || ev.error === "aborted") return;
        if ((ev.error === "no-speech" || ev.error === "audio-capture") && again()) { r._retry = true; return; } // onend relance
        r._fail = ev.error === "not-allowed" || ev.error === "service-not-allowed" ? "DENIED" : ev.error === "network" ? "NETWORK" : ev.error === "no-speech" ? "NO_SPEECH" : "FAIL";
      };
      r.onend = function () {
        if (done || cur !== r) return;
        if (shown) { deliver(shown); return; }
        if (r._fail) { finish(r._fail); return; }
        if ((r._retry || !heard) && again()) { setTimeout(function () { if (!done && !stopped) { try { startOne(); } catch (e) { finish("FAIL"); } } }, 150); return; }
        finish(heard ? null : "NO_SPEECH");
      };
      r.start();
    }
    try { startOne(); } catch (e) { return null; }
    return { stop: function () {
      stopped = true;
      if (shown) { deliver(shown); return; }
      try { cur.stop(); } catch (e) { /* déjà arrêté */ }
      setTimeout(function () { finish(null); }, 400); // certains Android n'annoncent pas la fin après stop()
    } };
  }

  window.EWMoteur = { lang: lang, langs: LANGS, translate: translate, translateWithOptions: translateWithOptions, translateDetaille: translateDetaille, speak: speak, stopSpeaking: stopSpeaking, canSpeak: canSpeak, voicesFor: voicesFor, pickVoice: pickVoice,
    canListen: !!SR, askMic: askMic, listen: listen, transcrire: transcrire, _pieces: pieces, _budgetMs: BUDGET_MS };
  // Écoute possible aussi sans reconnaissance du navigateur, par enregistrement + transcription serveur (module commun).
  try {
    Object.defineProperty(window.EWMoteur, "canListen", { enumerable: true, get: function () {
      return !!SR || !!(window.OWMicro && window.OWMicro.diagnostic && window.OWMicro.diagnostic().secours);
    } });
  } catch (e) { /* propriété simple gardée */ }
})();
