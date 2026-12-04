# 24/24 ONE WORLD — générateur de phrases métier : modèles écrits à la main × mots du dictionnaire rangés par usage.
# © 2026 Sébastien Chevrier. Tous droits réservés.
# Aucune IA, aucun chiffre, aucun nom propre, rien sur la santé. Chaque mot n'entre que dans les modèles qui ont du sens pour lui
# (on « perd » une clé, on « répare » une climatisation, on « réserve » une excursion). Chaque nuit, une nouvelle tranche.
import hashlib, json, sys

VOY = "aeiouyhâàéèêëîïôûœ"
H_ASPIRE = ("hall", "hamac", "haricot", "hublot", "housse", "homard")

def mot(s):
    p = s.split("|"); w = p[0].strip(); g = p[1].strip()
    pl = p[2].strip() if len(p) > 2 else (w if w[-1] in "sxz" else w + "s")
    return {"s": w, "g": g, "p": pl}
def L(txt): return [mot(x) for x in txt.replace("\n", " ").split(",") if x.strip()]
def el(n): return n["s"][0].lower() in VOY and not n["s"].lower().startswith(H_ASPIRE)

def formes(n):
    m, e = n["g"] == "m", el(n)
    s = n["s"]
    return {
        "le": ("l'" if e else "le " if m else "la ") + s, "un": ("un " if m else "une ") + s,
        "du": ("de l'" if e else "du " if m else "de la ") + s, "de": ("d'" if e else "de ") + s,
        "au": ("à l'" if e else "au " if m else "à la ") + s, "ce": ("cet " if m and e else "ce " if m else "cette ") + s,
        "mon": ("mon " if m or e else "ma ") + s, "ton": ("ton " if m or e else "ta ") + s, "votre": "votre " + s,
        "E": "" if m else "e", "il": "il" if m else "elle", "prochain": ("prochain " if m else "prochaine ") + s, "mot": s,
    }
def cap(p): return p[0].upper() + p[1:]

# ---------- Mots rangés par usage ----------
APPORTER = L("""oreiller|m, drap|m, couverture|f, serviette|f, serviette de bain|f|serviettes de bain, peignoir|m, savon|m, rouleau de papier toilette|m|rouleaux de papier toilette,
 cintre|m, verre|m, bouteille d'eau|f|bouteilles d'eau, ampoule|f, ventilateur|m, lit bébé|m|lits bébé, adaptateur de prise|m|adaptateurs de prise, sèche-cheveux|m|sèche-cheveux,
 fer à repasser|m|fers à repasser, tapis de bain|m|tapis de bain, couette|f, taie d'oreiller|f|taies d'oreiller, gant de toilette|m|gants de toilette, brosse à dents|f|brosses à dents,
 rasoir|m, peigne|m, bouilloire|f, tasse|f, cuillère|f, couverture supplémentaire|f|couvertures supplémentaires, chaise|f, lampe de chevet|f|lampes de chevet""")
REPARER = L("""climatisation|f, chauffage|m, télévision|f, télécommande|f, lampe|f, prise|f, douche|f, lavabo|m, robinet|m, coffre-fort|m, minibar|m,
 bouilloire|f, ventilateur|m, réveil|m, chasse d'eau|f, ampoule|f, porte|f, fenêtre|f, serrure|f, carte de la chambre|f, volet|m, ascenseur|m,
 machine à café|f, sèche-cheveux|m, wifi|m, téléphone de la chambre|m, rideau|m, store|m, frigo|m, chauffe-eau|m, interrupteur|m, évier|m""")
OUVRIR = L("""piscine|f, salle de sport|f, restaurant|m, bar|m, spa|m, réception|f, bagagerie|f, laverie|f, musée|m, marché|m, banque|f, poste|f,
 boulangerie|f, supermarché|m, boutique|f, librairie|f, cinéma|m, bureau de change|m, office de tourisme|m, terrasse|f, épicerie|f, salle du petit-déjeuner|f,
 boutique de souvenirs|f, galerie|f, parc|m, jardin|m, zoo|m, aquarium|m, salle de jeux|f""")
RESERVER = L("""excursion|f, visite guidée|f, navette pour l'aéroport|f, table pour ce soir|f, chambre double|f, chambre simple|f, chambre familiale|f, suite|f,
 voiture de location|f, place de parking|f, salle de réunion|f, sortie en bateau|f, croisière|f, balade à cheval|f, cours de cuisine|m, cours de surf|m,
 cours de plongée|m, randonnée|f, dîner sur la plage|m, chauffeur|m, guide|m, taxi pour demain matin|m, location de vélo|f, location de scooter|f, billet de train|m, billet de bateau|m""")
PLAT_UN = L("""soupe|f, salade|f, omelette|f, sandwich|m, crêpe|f, tarte|f, glace|f, café|m, thé|m, bière|f, jus d'orange|m, dessert|m, steak|m,
 menu enfant|m, croissant|m, yaourt|m, plat du jour|m, citronnade|f, pizza|f, brochette|f, assiette de fruits|f, salade de fruits|f, eau minérale|f, milkshake|m,
 chocolat chaud|m, thé glacé|m, verre de vin|m, cocktail sans alcool|m, gaufre|f, tartine|f""")
PLAT_DU = L("""riz|m, poulet|m, poisson|m, pain|m, fromage|m, viande|f, sauce|f, sucre|m, sel|m, poivre|m, beurre|m, lait|m, miel|m, piment|m,
 citron|m, glaçon|m, huile|f, vinaigre|m, confiture|f, crème|f, ketchup|m, mayonnaise|f, moutarde|f""")
EPICE = L("""soupe|f, sauce|f, curry|m, poulet|m, poisson|m, plat du jour|m, brochette|f, salade|f, viande|f, riz|m, ragoût|m, marinade|f""")
ACHETER = L("""chemise|f, pantalon|m, robe|f, veste|f, sac|m, montre|f, chapeau|m, ceinture|f, téléphone|m, chargeur|m, câble|m, valise|f, parapluie|m,
 portefeuille|m, bijou|m, parfum|m, tissu|m, tapis|m, vase|m, panier|m, savon artisanal|m, carte postale|f, souvenir|m, jouet|m, livre|m, ordinateur|m,
 imprimante|f, appareil photo|m, foulard|m, maillot de bain|m, paréo|m, bracelet|m, collier|m, sac à dos|m, casquette|f, sandale|f, tableau|m, sculpture|f,
 lampe|f, coussin|m, nappe|f, théière|f, bol|m, assiette|f""")
COULEUR = [n for n in ACHETER if n["s"] in ("chemise","pantalon","robe","veste","sac","montre","chapeau","ceinture","téléphone","valise","parapluie",
           "portefeuille","foulard","maillot de bain","paréo","bracelet","sac à dos","casquette","sandale","coussin","nappe")]
PERDRE = L("""clé|f, portefeuille|m, sac|m, téléphone|m, valise|f, billet|m, carte d'embarquement|f, chargeur|m, parapluie|m, montre|f, veste|f,
 appareil photo|m, bagage|m, carte bancaire|f, passeport|m, sac à dos|m, carte de la chambre|f, permis de conduire|m, ordinateur|m, casquette|f, écharpe|f""")
PARTIR = L("""bus|m, train|m, bateau|m, ferry|m, navette|f, métro|m, tramway|m, vol|m, avion|m, car|m""")
ALLER = L("""plage|f, marché|m, musée|m, centre-ville|m, banque|f, distributeur|m, supermarché|m, boulangerie|f, poste|f, commissariat|m, ambassade|f,
 gare routière|f, gare|f, port|m, aéroport|m, parc|m, église|f, mosquée|f, temple|m, cascade|f, village|m, quartier historique|m, station-service|f, laverie|f,
 librairie|f, boutique|f, cinéma|m, office de tourisme|m, arrêt de bus|m, station de taxis|f, embarcadère|m, belvédère|m, vieille ville|f, port de pêche|m,
 marché de nuit|m, jardin botanique|m, lac|m, phare|m, château|m, pont|m, place principale|f, consulat|m, mairie|f, zone industrielle|f, centre commercial|m""")
DOC = L("""devis|m, facture|f, contrat|m, bon de commande|m, catalogue|m, échantillon|m, rapport|m, compte rendu|m, proposition commerciale|f,
 certificat d'origine|m, cahier des charges|m, présentation|f, offre|f, liste de prix|f, fiche technique|f, confirmation de commande|f, bordereau de livraison|m,
 relevé de compte|m, avoir|m, planning|m, ordre du jour|m, dossier|m, maquette|f, prototype|m, numéro de suivi|m, accusé de réception|m, attestation|f""")
SUJET = L("""contrat|m, livraison|f, remise|f, garantie|f, partenariat|m, paiement|m, commande|f, stock|m, délai de livraison|m, prix|m, budget|m,
 calendrier|m, transport|m, emballage|m, qualité|f, service après-vente|m, retour de marchandise|m, acompte|m,
 renouvellement du contrat|m, formation|f, installation|f, exclusivité|f, échantillon|m, recrutement|m, salon professionnel|m, projet|m, marché|m, lancement|m""")

QUAND = ["aujourd'hui", "avant ce soir", "dès que possible", "d'ici demain", "cette semaine", "avant la fin de la semaine"]
QUAND_RDV = ["demain", "demain matin", "cet après-midi", "lundi", "la semaine prochaine", "après la réunion"]
QUAND_RES = ["pour ce soir", "pour demain", "pour demain matin", "pour ce week-end", "pour la semaine prochaine"]
COMMENT = ["à pied", "en taxi", "en bus", "en voiture", "le plus vite possible"]

def modeles():
    out = []
    def add(vous, tu): out.extend([vous, tu])
    for n in map(formes, APPORTER):
        add(f"Pourriez-vous m'apporter {n['un']} de plus, s'il vous plaît ?", f"Tu peux m'apporter {n['un']} de plus ?")
        add(f"Il manque {n['un']} dans ma chambre.", f"Il manque {n['un']} dans ma chambre.")
        add(f"Est-ce que je peux avoir {n['un']}, s'il vous plaît ?", f"Je peux avoir {n['un']} ?")
        add(f"Nous vous apportons {n['un']} tout de suite.", f"On t'apporte {n['un']} tout de suite.")
    for n in map(formes, REPARER):
        add(cap(f"{n['le']} ne fonctionne pas."), cap(f"{n['le']} ne marche pas."))
        add(f"Pourriez-vous faire réparer {n['le']}, s'il vous plaît ?", f"Tu peux faire réparer {n['le']} ?")
        add(f"Nous envoyons quelqu'un pour {n['le']} tout de suite.", f"On t'envoie quelqu'un pour {n['le']} tout de suite.")
        add(cap(f"{n['le']} fait un bruit bizarre."), cap(f"{n['le']} fait un drôle de bruit."))
        add(f"Désolé pour {n['le']}, c'est réparé.", f"Désolé pour {n['le']}, c'est réparé.")
    for n in map(formes, OUVRIR):
        add(f"À quelle heure ouvre {n['le']} ?", cap(f"{n['le']} ouvre à quelle heure ?"))
        add(f"À quelle heure ferme {n['le']} ?", cap(f"{n['le']} ferme à quelle heure ?"))
        add(f"Est-ce que {n['le']} est ouvert{n['E']} le dimanche ?", cap(f"{n['le']} est ouvert{n['E']} le dimanche ?"))
        add(cap(f"{n['le']} est fermé{n['E']} aujourd'hui."), cap(f"{n['le']} est fermé{n['E']} aujourd'hui."))
        add(f"Où se trouve {n['le']}, s'il vous plaît ?", f"Il est où, {n['le']} ?" if n["il"] == "il" else f"Elle est où, {n['le']} ?")
    for n in map(formes, RESERVER):
        add(f"Je voudrais réserver {n['un']}, s'il vous plaît.", f"Je voudrais réserver {n['un']}.")
        add(f"Est-ce qu'il reste {n['un']} de libre ?" if n["il"] == "il" else f"Est-ce qu'il reste {n['un']} de libre ?", f"Il reste {n['un']} de libre ?")
        add(f"Combien coûte {n['un']} ?", f"C'est combien pour {n['un']} ?")
        add(f"Votre réservation pour {n['un']} est confirmée.", f"Ta réservation pour {n['un']} est confirmée.")
        add(f"Je voudrais annuler {n['mon']}.", f"Je voudrais annuler {n['mon']}.")
        for q in QUAND_RES[:3]:
            if "pour" not in n["mot"]:
                add(f"Je voudrais réserver {n['un']} {q}.", f"Je peux réserver {n['un']} {q} ?")
    for n in map(formes, PLAT_UN):
        add(f"Je voudrais {n['un']}, s'il vous plaît.", f"Je prends {n['un']}, merci.")
        add(f"Encore {n['un']}, s'il vous plaît.", f"Encore {n['un']}, s'il te plaît.")
        add(f"Désolé, il n'y a plus {n['de']}.", f"Désolé, on n'a plus {n['de']}.")
        add(f"Vous avez choisi {n['le']} ?", f"Tu as choisi {n['le']} ?")
    for n in map(formes, PLAT_DU):
        add(f"Pourrais-je avoir un peu {n['de']}, s'il vous plaît ?", f"Tu peux me passer {n['le']} ?")
        add(f"Sans {n['mot']}, s'il vous plaît.", f"Sans {n['mot']}, s'il te plaît.")
        add(f"Il n'y a pas assez {n['de']}.", f"Il n'y a pas assez {n['de']}.")
    for n in map(formes, EPICE):
        add(f"Est-ce que {n['le']} est épicé{n['E']} ?", cap(f"{n['le']}, c'est épicé ?"))
        add(f"Pouvez-vous faire {n['le']} sans piment ?", f"Tu peux faire {n['le']} sans piment ?")
    for n in map(formes, ACHETER):
        add(f"Combien coûte {n['ce']} ?", cap(f"c'est combien, {n['ce']} ?"))
        add(f"Pouvez-vous me faire un prix pour {n['ce']} ?", f"Tu me fais un prix pour {n['ce']} ?")
        add(f"Je cherche {n['un']} pour offrir.", f"Je cherche {n['un']} pour offrir.")
        add(f"Est-ce que {n['ce']} est fait{n['E']} à la main ?", cap(f"{n['ce']}, c'est fait main ?"))
        add(f"Je vous fais un paquet cadeau pour {n['ce']} ?", f"Je te fais un paquet cadeau pour {n['ce']} ?")
        add(f"Pouvez-vous me mettre {n['ce']} de côté ?", f"Tu peux me mettre {n['ce']} de côté ?")
    for n in map(formes, COULEUR):
        add(f"Avez-vous {n['ce']} dans une autre couleur ?", f"Tu as {n['ce']} dans une autre couleur ?")
        add(f"Avez-vous {n['ce']} dans une autre taille ?", f"Tu as {n['ce']} dans une autre taille ?")
    for n in map(formes, PERDRE):
        add(f"J'ai perdu {n['mon']}.", f"J'ai perdu {n['mon']}.")
        add(f"Quelqu'un a trouvé {n['un']} ?", f"Quelqu'un a trouvé {n['un']} ?")
        add(f"Je crois que j'ai oublié {n['mon']} dans le taxi.", f"Je crois que j'ai oublié {n['mon']} dans le taxi.")
        add(f"Nous avons retrouvé {n['votre']}.", f"On a retrouvé {n['ton']}.")
        add(f"On m'a volé {n['mon']}.", f"On m'a volé {n['mon']}.")
    for n in map(formes, PARTIR):
        add(f"À quelle heure part le {n['prochain']} ?" if n["il"] == "il" else f"À quelle heure part la {n['prochain']} ?",
            f"Le {n['prochain']} part quand ?" if n["il"] == "il" else f"La {n['prochain']} part quand ?")
        add(cap(f"{n['le']} a du retard."), cap(f"{n['le']} est en retard."))
        add(cap(f"{n['le']} est annulé{n['E']}."), cap(f"{n['le']} est annulé{n['E']}."))
        add(f"J'ai raté {n['le']}.", f"J'ai raté {n['le']}.")
        add(f"Où est-ce que je peux prendre {n['le']} ?", f"Je prends {n['le']} où ?")
    for n in map(formes, ALLER):
        add(f"Comment est-ce que je vais {n['au']}, s'il vous plaît ?", f"Comment je vais {n['au']} ?")
        add(f"Est-ce que {n['le']} est loin d'ici ?", cap(f"{n['le']}, c'est loin ?"))
        add(f"Pouvez-vous m'emmener {n['au']} ?", f"Tu peux m'emmener {n['au']} ?")
        add(f"Combien de temps faut-il pour aller {n['au']} ?", f"Il faut combien de temps pour aller {n['au']} ?")
        add(f"Je vous attends devant {n['le']}.", f"Je t'attends devant {n['le']}.")
        for c in COMMENT[:3]:
            add(f"On peut aller {n['au']} {c} ?", f"On peut aller {n['au']} {c} ?")
    for n in map(formes, DOC):
        add(f"Nous avons bien reçu {n['votre']}, merci.", f"On a bien reçu {n['ton']}, merci.")
        add(f"J'attends encore {n['votre']}.", f"J'attends encore {n['ton']}.")
        add(f"Il y a une erreur dans {n['le']}.", f"Il y a une erreur dans {n['le']}.")
        for q in QUAND:
            add(f"Pouvez-vous m'envoyer {n['le']} {q} ?", f"Tu peux m'envoyer {n['le']} {q} ?")
            add(f"Je vous envoie {n['le']} {q}.", f"Je t'envoie {n['le']} {q}.")
    for n in map(formes, SUJET):
        de = n["du"]
        add(f"J'ai une question au sujet {de.replace('du ', 'du ', 1)}.", f"J'ai une question sur {n['le']}.")
        add(f"Il y a un problème avec {n['le']}.", f"Il y a un souci avec {n['le']}.")
        for q in QUAND_RDV:
            add(f"Pouvons-nous parler {de} {q} ?", f"On peut parler {de} {q} ?")
    vus, res = set(), []
    for p in out:
        p = cap(p.replace("  ", " "))
        if p not in vus: vus.add(p); res.append(p)
    return res

if __name__ == "__main__":
    tout = modeles()
    tout.sort(key=lambda p: hashlib.md5(p.encode()).hexdigest())  # ordre mélangé mais fixe
    if sys.argv[1] == "compte": print(len(tout)); sys.exit()
    nuit, n = int(sys.argv[1]), int(sys.argv[2])
    debut = (nuit * n) % len(tout)
    tranche = (tout[debut:] + tout[:debut])[:n]
    json.dump([{"texte": p, "theme": "metier"} for p in tranche], open(sys.argv[3], "w", encoding="utf-8"), ensure_ascii=False)
