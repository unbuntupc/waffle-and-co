/* =====================================================================
   PRIX DE LA CARTE WAFFLE&CO
   Pour changer un prix : modifie le texte entre guillemets à droite,
   enregistre le fichier, puis recharge la page.
   Le prix change partout : affiches (ordinateur et téléphone), loupe,
   carte en texte et informations pour Google.
   Garde le format avec une virgule, par exemple "3,90€".
   ===================================================================== */
var PRIX = {
  /* Desserts */
  "bubble-cup":     "3,90€",
  "tobble-waffle":  "3,90€",
  "bubble-waffle":  "3,90€",
  "crepe":          "3,50€",
  "supplement":     "1€",      /* nappage, topping, glace ou fruits */

  /* Glaces */
  "glace-1-boule":  "3,50€",   /* pot ou cornet */
  "glace-2-boules": "5,00€",   /* pot ou cornet */
  "ovni-waffle":    "5,50€",

  /* Boissons */
  "smoothie":       "6€",
  "mojito":         "4€",
  "expresso":       "1,50€",
  "cafe-long":      "2€",
  "cafe-au-lait":   "2€",
  "ristretto":      "1,50€",
  "cappuccino":     "2,50€",
  "latte":          "3,10€",
  "chocolat":       "2,80€",
  "chococcino":     "2,50€",
  "the":            "2,20€",   /* thé noir, vert ou à la menthe */
  "canette":        "2€",
  "sirop":          "2€",
  "eau":            "1,50€"
};

/* Code donné au comptoir pour débloquer la tenue exclusive « Soucoupe Ovni » dans la boutique du jeu.
   Change-le quand tu veux (lettres et chiffres, majuscules ou minuscules, peu importe). */
var CODE_COMPTOIR = "OVNI38";

/* ---- Ne pas modifier en dessous : affichage des prix dans la page ---- */
(function () {
  function remplir() {
    document.querySelectorAll("[data-prix]").forEach(function (el) {
      var p = PRIX[el.getAttribute("data-prix")];
      if (p) el.textContent = p;
    });
    /* informations pour Google : même prix, au format 3.90 */
    var ld = document.querySelector('script[type="application/ld+json"]');
    if (!ld) return;
    try {
      var d = JSON.parse(ld.textContent);
      (d.hasMenu && d.hasMenu.hasMenuSection || []).forEach(function (s) {
        (s.hasMenuItem || []).forEach(function (it) {
          var p = PRIX[it.identifier];
          if (p && it.offers) it.offers.price = (parseFloat(p.replace(",", ".")) || 0).toFixed(2);
        });
      });
      ld.textContent = JSON.stringify(d);
    } catch (e) {}
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", remplir);
  else remplir();
})();
