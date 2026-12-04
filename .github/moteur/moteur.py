# 24/24 ONE WORLD — moteur de traduction de nuit (MADLAD-400 3B, Apache 2.0, sur machine GitHub gratuite).
# © 2026 Sébastien Chevrier. Tous droits réservés.
# Entrée : un fichier JSON [{fr, lang}, ...] (phrases françaises inventées, jamais de messages d'utilisateurs).
# Sortie : [{fr, lang, t, ok, score, retour, lid}] : ok = la traduction retraduite en français garde le sens (chrF >= SEUIL),
# mêmes chiffres, pas identique au français, et (si connu) la langue détectée est la bonne.
import json, os, re, sys, time, unicodedata
import ctranslate2, sentencepiece as spm

MODELE = os.environ.get("MOTEUR_DOSSIER", "modele")
SEUIL = float(os.environ.get("MOTEUR_SEUIL", "0.45"))
LOT = int(os.environ.get("MOTEUR_LOT", "32"))

# Codes ONE WORLD -> jeton MADLAD (mos absent du modèle : sauté).
JETON = {"es-MX": "es", "pt-BR": "pt", "zh-TW": "zh_Hant", "tl": "fil", "nb": "no"}
ABSENT = {"mos"}
# Codes ONE WORLD -> codes ISO 639-3 acceptés par GlotLID (vérification de langue).
ISO3 = {"en": "eng", "es": "spa", "es-MX": "spa", "zh": "cmn zho", "zh-TW": "cmn zho", "hi": "hin", "ar": "arb ara ary arz apc acm", "bn": "ben",
 "pt": "por", "pt-BR": "por", "ru": "rus", "ur": "urd", "id": "ind", "de": "deu", "ja": "jpn", "sw": "swh swa", "mr": "mar", "te": "tel",
 "tr": "tur", "ta": "tam", "vi": "vie", "ko": "kor", "it": "ita", "fa": "pes fas prs", "pa": "pan", "gu": "guj", "th": "tha", "pl": "pol",
 "uk": "ukr", "tl": "tgl fil", "ms": "zsm msa", "ha": "hau", "nl": "nld", "af": "afr", "am": "amh", "as": "asm", "az": "azj aze",
 "be": "bel", "bg": "bul", "bs": "bos hrv srp", "ca": "cat", "ceb": "ceb", "cs": "ces", "cy": "cym", "da": "dan", "el": "ell", "et": "est ekk",
 "eu": "eus", "fi": "fin", "fj": "fij", "ga": "gle", "gl": "glg", "gn": "grn gug", "haw": "haw", "he": "heb", "hr": "hrv bos srp", "ht": "hat",
 "hu": "hun", "hy": "hye", "ig": "ibo", "is": "isl", "jv": "jav", "ka": "kat", "kk": "kaz", "km": "khm", "kn": "kan", "ku": "kmr kur ckb",
 "ky": "kir", "lb": "ltz", "ln": "lin", "lo": "lao", "lt": "lit", "lv": "lvs lav", "mg": "plt mlg", "mi": "mri", "mk": "mkd", "ml": "mal",
 "mn": "khk mon", "mt": "mlt", "my": "mya", "nb": "nob nor", "ne": "npi nep", "ny": "nya", "om": "gaz orm", "or": "ory ori", "ps": "pbt pus",
 "qu": "quy quz que", "rn": "run", "ro": "ron", "rw": "kin", "si": "sin", "sk": "slk", "sl": "slv", "sm": "smo", "sn": "sna", "so": "som",
 "sq": "als sqi", "sr": "srp hrv bos", "st": "sot", "su": "sun", "sv": "swe", "tg": "tgk", "ti": "tir", "tk": "tuk", "to": "ton",
 "uz": "uzn uzb", "wo": "wol", "xh": "xho", "yo": "yor", "zu": "zul"}

def norm(s):
    s = unicodedata.normalize("NFC", s).lower().replace("’", "'").replace("‘", "'")
    s = re.sub(r"[^\w' ]", " ", s)
    s = re.sub(r"_", " ", s)
    return re.sub(r"\s+", " ", s).strip()

def chrf(ref, hyp, n=6, beta=2):
    r, h = ref.replace(" ", ""), hyp.replace(" ", "")
    P = R = 0.0; k = 0
    for i in range(1, n + 1):
        rc, hc = {}, {}
        for j in range(len(r) - i + 1): rc[r[j:j+i]] = rc.get(r[j:j+i], 0) + 1
        for j in range(len(h) - i + 1): hc[h[j:j+i]] = hc.get(h[j:j+i], 0) + 1
        if not rc or not hc: continue
        m = sum(min(c, rc.get(g, 0)) for g, c in hc.items())
        P += m / sum(hc.values()); R += m / sum(rc.values()); k += 1
    if not k: return 0.0
    P /= k; R /= k
    return 0.0 if P + R == 0 else (1 + beta*beta) * P * R / (beta*beta*P + R)

chiffres = lambda s: ",".join(sorted(re.findall(r"\d+", s)))

def main(entree, sortie):
    paires = [p for p in json.load(open(entree, encoding="utf-8")) if p["lang"] not in ABSENT]
    sp = spm.SentencePieceProcessor(model_file=os.path.join(MODELE, "spiece.model"))
    tr = ctranslate2.Translator(MODELE, device="cpu", compute_type="int8", inter_threads=1, intra_threads=os.cpu_count() or 4)
    lid = None
    try:
        import fasttext
        if os.path.exists("glotlid.bin"): lid = fasttext.load_model("glotlid.bin")
    except Exception as e:
        print("GlotLID indisponible :", e)

    def traduire(textes, cibles):
        src = [sp.encode(f"<2{c}> {t}", out_type=str) + ["</s>"] for t, c in zip(textes, cibles)]  # MADLAD : jeton de langue + fin de phrase obligatoire
        out = tr.translate_batch(src, max_batch_size=LOT, beam_size=1, max_decoding_length=160, repetition_penalty=1.1)
        return [sp.decode(o.hypotheses[0]) for o in out]

    t0 = time.time()
    # Trier par longueur accélère les lots.
    paires.sort(key=lambda p: len(p["fr"]))
    aller = traduire([p["fr"] for p in paires], [JETON.get(p["lang"], p["lang"]) for p in paires])
    t1 = time.time()
    retour = traduire(aller, ["fr"] * len(aller))
    t2 = time.time()
    res = []
    for p, t, b in zip(paires, aller, retour):
        t = t.strip().strip('"«»“”').strip()
        score = chrf(norm(p["fr"]), norm(b))
        ok = bool(t) and len(t) <= 600 and norm(t) != norm(p["fr"]) and score >= SEUIL and chiffres(p["fr"]) == chiffres(b)
        etiquette = None
        if lid and t:
            etiquette = lid.predict(t.replace("\n", " "))[0][0].replace("__label__", "")
            attendu = ISO3.get(p["lang"], "").split()
            if attendu and etiquette.split("_")[0] not in attendu and len(t) >= 12: ok = False
        res.append({"fr": p["fr"], "lang": p["lang"], "t": t, "ok": ok, "score": round(score, 3), "retour": b, "lid": etiquette})
    json.dump(res, open(sortie, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    n = len(res); g = sum(r["ok"] for r in res)
    print(f"BILAN paires={n} gardees={g} ({100*g/max(n,1):.0f} %) aller={t1-t0:.0f}s retour={t2-t1:.0f}s "
          f"vitesse={n/max(t2-t0,1):.2f} paires/s")

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
