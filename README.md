# Gutsy Kombucha+ : maquette e-commerce en 3D

Maquette de démonstration réalisée par TDIA. Ce n'est pas le site officiel de Gutsy Drinks.
La canette 3D traverse toute la page au fil du défilement. Textes, prix, ingrédients et photos viennent de gutsydrinks.com/fr (décembre 2026).

## Voir la page
La page doit être servie par un serveur (sinon l'étiquette de la canette ne s'affiche pas) :

```
python3 -m http.server 8000
```

puis ouvrir http://localhost:8000. Sur Vercel ou Netlify : importer le dépôt, aucun réglage de build (site statique).

## Où trouver quoi
| Fichier | Rôle |
|---|---|
| `index.html` | Les sections de la page, dans l'ordre |
| `styles.css` | L'apparence ; couleurs et tailles en haut du fichier |
| `donnees.js` | Les saveurs (noms, ingrédients, avis, couleurs) et les réglages (prix, livraison, code promo) |
| `canette3d.js` | La canette 3D : forme, étiquette, givre, bulles, plantes en orbite, changement de saveur |
| `defilement.js` | Le chef d'orchestre : la pose de la canette dans chaque scène et les effets de texte |
| `boutique.js` | Les clics : choix de saveur, gamme, caisse de 8, panier |
| `lib/` | three.js r147 (la bibliothèque 3D) |
| `images/`, `polices/` | Les photos et logos de Gutsy, les polices Anybody et Figtree |

Trajet d'un défilement : `defilement.js` mesure où on est, calcule la pose, l'envoie à `Canette3d.appliquer()`, et la canette la rejoint en douceur à chaque image.

## À savoir
- Le dos de la canette est recréé (fond bleu nuit, vrais ingrédients) : la photo d'origine ne montre que le devant. Avec le fichier d'impression des étiquettes, on peut mettre la vraie.
- Les couleurs de chaque saveur sont lues sur les photos, donc approximatives.
- La caisse de 8 à composer est une proposition : sur le vrai site, la caisse mixte a un assortiment fixe.
