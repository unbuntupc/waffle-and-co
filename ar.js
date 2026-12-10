/* =====================================================================
   VOIR LES DESSERTS EN TAILLE RÉELLE (réalité augmentée)
   Sur la carte, touche un dessert : il s'ouvre en 3D, et le bouton
   « Voir sur ma table » le pose en taille réelle devant toi avec la caméra
   du téléphone (Android avec ARCore, ou iPhone).
   Pour ajouter un dessert : ajoute une ligne ci-dessous, mets son fichier
   .glb dans assets/ar/ et ajoute un bouton data-ar="son-id" sur la carte.
   ===================================================================== */
var AR_DESSERTS = {
  "bubble-waffle": {nom: "Bubble Waffle", taille: "20 cm de large"},
  "crepe":         {nom: "Crêpe",         taille: "28 cm de large"},
  "tobble-waffle": {nom: "Tobble Waffle", taille: "26 cm de haut"},
  "bubble-cup":    {nom: "Bubble Cup",    taille: "14 cm de haut"}
};

(function () {
  var MV = "https://cdn.jsdelivr.net/npm/@google/model-viewer@3.5.0/dist/model-viewer.min.js";
  var ov = null, mv = null, lastFocus = null, chargeMV = null;

  function chargerMV() {
    if (chargeMV) return chargeMV;
    chargeMV = new Promise(function (ok, ko) {
      if (window.customElements && customElements.get("model-viewer")) return ok();
      var s = document.createElement("script");
      s.type = "module"; s.src = MV; s.onload = function () { ok() }; s.onerror = function () { chargeMV = null; ko() };
      document.head.appendChild(s);
    });
    return chargeMV;
  }

  function construire() {
    ov = document.createElement("div");
    ov.id = "arov"; ov.hidden = true;
    ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-labelledby", "ar-t");
    ov.innerHTML =
      '<div class="ar-box">' +
      '<button type="button" class="ar-x" aria-label="Fermer">✕</button>' +
      '<h2 id="ar-t"></h2><p class="ar-s" id="ar-s"></p>' +
      '<div class="ar-v" id="ar-v"><p class="ar-w" id="ar-w">Chargement…</p></div>' +
      '<p class="ar-n" id="ar-n"></p></div>';
    document.body.appendChild(ov);
    ov.querySelector(".ar-x").onclick = fermer;
    ov.addEventListener("click", function (e) { if (e.target === ov) fermer() });
    addEventListener("keydown", function (e) { if (e.key === "Escape" && !ov.hidden) fermer() });
  }

  function fermer() {
    if (!ov) return;
    ov.hidden = true; document.body.classList.remove("ar-open");
    var v = document.getElementById("ar-v"); if (v) { var m = v.querySelector("model-viewer"); if (m) m.remove() }
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function ouvrir(id, bouton) {
    var d = AR_DESSERTS[id]; if (!d) return;
    if (!ov) construire();
    lastFocus = bouton;
    var prix = (window.PRIX && PRIX[id]) ? " · " + PRIX[id] : "";
    document.getElementById("ar-t").textContent = d.nom + prix;
    document.getElementById("ar-s").textContent = "Taille réelle : " + d.taille;
    var zone = document.getElementById("ar-v"), n = document.getElementById("ar-n");
    zone.innerHTML = '<p class="ar-w" id="ar-w">Chargement…</p>'; n.textContent = "";
    ov.hidden = false; document.body.classList.add("ar-open");
    ov.querySelector(".ar-x").focus();
    chargerMV().then(function () {
      if (ov.hidden) return;
      var m = document.createElement("model-viewer");
      m.setAttribute("src", "assets/ar/" + id + ".glb");
      m.setAttribute("alt", d.nom + " en taille réelle");
      m.setAttribute("ar", ""); m.setAttribute("ar-modes", "scene-viewer quick-look webxr");
      m.setAttribute("ar-scale", "fixed"); m.setAttribute("ar-placement", "floor");
      m.setAttribute("camera-controls", ""); m.setAttribute("touch-action", "pan-y");
      m.setAttribute("shadow-intensity", "0.8"); m.setAttribute("auto-rotate", "");
      var b = document.createElement("button");
      b.type = "button"; b.slot = "ar-button"; b.className = "ar-btn"; b.textContent = "Voir sur ma table";
      m.appendChild(b);
      m.addEventListener("load", function () {
        var w = document.getElementById("ar-w"); if (w) w.remove();
        n.textContent = m.canActivateAR ? "Pose ton téléphone vers la table, puis touche « Voir sur ma table »."
          : "Pour le voir en taille réelle, ouvre le site sur un téléphone compatible (Android ou iPhone).";
      });
      m.addEventListener("error", function () { n.textContent = "Impossible de charger le modèle." });
      zone.appendChild(m);
    }).catch(function () { var w = document.getElementById("ar-w"); if (w) w.textContent = "Impossible de charger l'affichage 3D. Vérifie ta connexion." });
  }

  /* boutons posés sur la carte (on ignore un glissement pour changer de page) */
  var x0 = 0;
  document.addEventListener("pointerdown", function (e) { x0 = e.clientX }, true);
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-ar]"); if (!b) return;
    if (Math.abs(e.clientX - x0) > 12) return;
    ouvrir(b.getAttribute("data-ar"), b);
  });
})();
