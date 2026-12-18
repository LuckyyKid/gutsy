// donnees.js : les saveurs de Gutsy et les réglages de la page.
// Noms, ingrédients, nombres d'avis et prix : repris des fiches produit françaises de gutsydrinks.com (18 décembre 2026).
// Couleurs : lues sur les photos de chaque saveur (approximatives).

const SAVEURS = [
  {
    cle: 'vitalite', nom: 'Vitalité', duo: 'Framboise-menthe et échinacée',
    phrase: 'Atteins de nouveaux sommets.',
    ingredients: 'Kombucha cru (eau filtrée gazéifiée, thé noir fermenté, sucre de canne, culture bactérienne vivante et levure), purée de framboise, menthe poivrée, échinacée, et rien d\'autre.',
    plantes: ['framboise', 'hibiscus', 'kombucha'],
    avis: 78, couleur: '#e8477a', pale: '#fde3ec', profond: '#5c1430'
  },
  {
    cle: 'flamboyant', nom: 'Flamboyant', duo: 'Fruit de la passion et ginseng',
    phrase: 'Réveille ton Qi intérieur.',
    ingredients: 'Kombucha cru (eau filtrée gazéifiée, thé noir fermenté, sucre de canne, culture bactérienne vivante et levure), jus de fruit de la passion, ginseng, et rien d\'autre.',
    plantes: ['passion', 'pamplemousse', 'kombucha'],
    avis: 71, couleur: '#f08a1c', pale: '#fdebd3', profond: '#5e2a05'
  },
  {
    cle: 'boost', nom: 'Boost', duo: 'Cardamome et moringa',
    phrase: 'Une boisson énergisante naturelle.',
    ingredients: 'Kombucha cru (eau filtrée gazéifiée, thé noir fermenté, sucre de canne, culture bactérienne vivante et levure), cardamome, gingembre fraîchement pressé, moringa, et rien d\'autre.',
    plantes: ['cardamome', 'gingembre', 'kombucha'],
    avis: 79, couleur: '#e9b318', pale: '#fbf1cf', profond: '#4f3c03'
  },
  {
    cle: 'digestif', nom: 'Digestif', duo: 'Hibiscus et fenouil',
    phrase: 'Pour un estomac heureux.',
    ingredients: 'Kombucha cru (eau filtrée gazéifiée, thé noir fermenté, sucre de canne, culture bactérienne vivante et levure), fenouil, hibiscus, gingembre fraîchement pressé, et rien d\'autre.',
    plantes: ['hibiscus', 'framboise', 'kombucha'],
    avis: 64, couleur: '#d9342b', pale: '#fbe0dd', profond: '#560f0b'
  },
  {
    cle: 'remontant', nom: 'Remontant', duo: 'Gingembre et feuilles de framboisier',
    phrase: 'Ton compagnon de lendemain de veille.',   // traduit de la fiche anglaise (la fiche française n'a pas chargé)
    ingredients: 'Kombucha cru (eau filtrée gazéifiée, thé noir fermenté, sucre de canne, culture bactérienne vivante et levure), gingembre fraîchement pressé, feuilles de framboisier, et rien d\'autre.',
    plantes: ['gingembre', 'framboise', 'kombucha'],
    avis: 114, couleur: '#2a9d8f', pale: '#d8f0ec', profond: '#0d3b35'
  }
];

const REGLAGES = {
  prixCaisse: 30.32,          // $ CAD, caisse de 8 canettes de 355 mL (prix du site)
  canettesParCaisse: 8,
  livraisonGratuiteDes: 3,    // caisses (promotion du site)
  codeRabais: 'GUTSY5OFF',    // 5 % dès 4 caisses (promotion du site)
  fondCanette: '#18283f',     // le bleu nuit des canettes
  nuit: '#1b2f50'             // le bleu du logo
};
