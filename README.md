# Waffle&Co – Grenoble

Site vitrine de Waffle&Co (104 cours Jean Jaurès, 38000 Grenoble) : carte en carrousel, qui sommes-nous, contact et mini-jeu.

## Structure
- `index.html` : la page
- `style.css` : le style
- `script.js` : carrousel, formulaire et jeu
- `assets/` : logo et 3 pages de la carte

## Voir le site
Ouvre `index.html` dans un navigateur.

## Mettre en ligne (GitHub Pages)
Settings > Pages > Branch `main` / dossier `/ (root)` > Save.

## À faire
- Brancher le formulaire de contact (il n'envoie rien pour l'instant)
- Remplacer le texte « Qui sommes-nous » par le vrai texte
- Ajouter horaires et téléphone

## Changer un prix
Ouvre `prix.js`, modifie le prix entre guillemets (ex. `"bubble-cup": "3,90€"`), enregistre.
Le prix change partout : affiches (ordinateur et téléphone), loupe, carte en texte et infos Google.

## Changer une affiche
Les affiches maîtres sont dans `outils/affiches/` (non publiées). Après avoir remplacé une affiche,
lance `python3 outils/construire.py` : il efface les prix de l'image, refait les 7 images du site
et replace les prix. Si la mise en page de l'affiche change, ajuste `outils/prix-positions.json`.
