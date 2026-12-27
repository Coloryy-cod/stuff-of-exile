# Stuff of Exile, version site

Outil de fan pour Path of Exile 2 : note ton stuff, compare un objet au tien, ouvre des recherches de trade déjà filtrées.

This product isn't affiliated with or endorsed by Grinding Gear Games in any way.

## Essayer
Double-clique sur `index.html` (Chrome ou Edge). Tout marche sans serveur, mini-fenêtre comprise.

## Ce qu'il y a dedans
- `index.html`, `build`, `cours`, `habit`, `icones`, `ladder`, `passifs`, `vendre` : repris de l'artefact, qui reste la base.
- `site/` : ce que le site ajoute (données, mini-fenêtre).
- `data/` : prix, marché, ladder et stuff des meilleurs. Ce sont les seuls fichiers à mettre à jour régulièrement.
- `site/mini.js` : la mini-fenêtre ; `site/scan.js` : lit le code copié sur poe.ninja (« Copy PoB code »).
- `outils/soe.js`, `outils/soe-export.js` : règles de verdict ajoutées au moteur, insérées dans `index.html` par `construire.py`.
- `outils/construire.py` : refait le site quand l'artefact change.
- `outils/donnees.py` : écrit une donnée dans `data/`, après contrôle.
- `outils/maj.py` : recopie chaque jour les données de l'artefact dans `data/`.

## Personnages
Ils restent dans le navigateur. Pour les transférer : menu du personnage, « Copier son code », puis « Charger le code d'un ami » sur l'autre appareil.
