// defilement.js : le chef d'orchestre. Il lit où on en est dans la page et dit à la canette où se placer.
// Chaque scène (balise avec data-scene) a deux poses : « debut » (en entrant) et « fin » (aux 3/4 de la scène).
// Dans le dernier quart, la canette glisse doucement vers la pose de début de la scène suivante.
// Appelle Canette3d (canette3d.js). Les effets de texte de chaque scène sont à la fin du fichier.

// x et y : position en fraction de l'écran (0 = centre, 0,5 = bord droit ou haut).
// echelle : taille ; rotY : tour sur elle-même (Math.PI = on voit le dos) ; les autres valeurs vont de 0 à 1.
const BASE = { x: 0, y: 0, echelle: 1, rotY: 0, rotZ: 0, bulles: 0, orbite: 0, givre: 0, visible: 1 };
const POSES = {
  accueil: { debut: { x: 0.2, y: -0.02, echelle: 1.12, rotZ: -0.08 }, fin: { x: 0.2, y: 0.02, echelle: 1.05, rotZ: 0.06 } },
  vivant:  { debut: { x: 0, echelle: 0.95, bulles: 1 }, fin: { x: 0, y: 0.04, echelle: 1.05, rotY: 0.6, bulles: 1 } },
  lis:     { debut: { x: -0.2, echelle: 1.2, rotY: 1.2 }, fin: { x: -0.2, echelle: 1.3, rotY: Math.PI } },
  plantes: { debut: { x: 0, echelle: 0.8, rotY: Math.PI * 2, orbite: 0.3 }, fin: { x: 0, echelle: 0.85, rotY: Math.PI * 3, orbite: 1 } },
  froid:   { debut: { x: 0.22, echelle: 1.1, rotY: Math.PI * 4, givre: 0 }, fin: { x: 0.22, echelle: 1.15, rotY: Math.PI * 4 + 0.4, givre: 1 } },
  gamme:   { debut: { x: 0, y: -0.6, echelle: 0.6, visible: 0 }, fin: { x: 0, y: -0.6, echelle: 0.6, visible: 0 } }
};
// Sur téléphone, la canette reste au centre et se place en hauteur là où il n'y a pas de texte.
const Y_TELEPHONE = { accueil: -0.2, vivant: 0.22, lis: -0.24, plantes: -0.02, froid: -0.24, gamme: -0.6 };   // RÉGLAGE
const DEBUT_FONDU = 0.75;   // RÉGLAGE : à partir de quel point d'une scène on glisse vers la suivante

let scenes = [];   // { nom, haut, hauteur, element } mesurés une seule fois (et à chaque redimensionnement)

function mesurerScenes() {
  scenes = [...document.querySelectorAll('[data-scene]')].map(function (el) {
    const boite = el.getBoundingClientRect();
    return { nom: el.dataset.scene, haut: boite.top + window.scrollY, hauteur: el.offsetHeight, element: el };
  });
}

// Courbe douce : démarre lentement, accélère, finit lentement.
function douceur(t) { return t * t * (3 - 2 * t); }

function melanger(a, b, t) {
  const resultat = {};
  Object.keys(BASE).forEach(function (k) {
    const va = a[k] !== undefined ? a[k] : BASE[k];
    const vb = b[k] !== undefined ? b[k] : BASE[k];
    resultat[k] = va + (vb - va) * t;
  });
  return resultat;
}

// Combien on a avancé dans une scène, de 0 (son haut arrive en haut de l'écran) à 1 (sa fin).
function avancement(scene) {
  const course = Math.max(1, scene.hauteur - window.innerHeight);
  return Math.min(1, Math.max(0, (window.scrollY - scene.haut) / course));
}

// La pose d'une scène, adaptée au téléphone si l'écran est étroit.
function poseDe(nom, moment) {
  const pose = Object.assign({}, (POSES[nom] || POSES.gamme)[moment]);
  if (window.innerWidth < 760) {
    pose.x = 0;
    pose.y = Y_TELEPHONE[nom] !== undefined ? Y_TELEPHONE[nom] : 0;
    pose.echelle = (pose.echelle || 1) * 0.62;
  }
  return pose;
}

function calculerPose() {
  // La scène active : la dernière dont le haut est passé.
  let i = 0;
  scenes.forEach(function (s, n) { if (window.scrollY + 2 >= s.haut) i = n; });
  const scene = scenes[i];
  const nomSuivante = scenes[i + 1] ? scenes[i + 1].nom : scene.nom;
  const p = avancement(scene);
  let pose;
  if (p < DEBUT_FONDU) {
    pose = melanger(poseDe(scene.nom, 'debut'), poseDe(scene.nom, 'fin'), douceur(p / DEBUT_FONDU));
  } else {
    pose = melanger(poseDe(scene.nom, 'fin'), poseDe(nomSuivante, 'debut'), douceur((p - DEBUT_FONDU) / (1 - DEBUT_FONDU)));
  }
  return { pose: pose, scene: scene, p: p };
}

// ---------------------------------------------------------------
// LES EFFETS DE TEXTE de chaque scène (ils lisent p, de 0 à 1)
// ---------------------------------------------------------------
const EFFETS = {
  vivant: function (p, el) {
    // Les trois chiffres apparaissent l'un après l'autre.
    el.querySelectorAll('.vi-fait').forEach(function (f, n) { f.classList.toggle('allume', p > 0.12 + n * 0.18); });
    el.style.setProperty('--grand', (1 + p * 0.25).toFixed(3));
  },
  lis: function (p, el) {
    // Les mots des ingrédients s'allument au fil du défilement, sur la page ET sur la canette.
    const mots = el.querySelectorAll('.lis-mots span');
    const lus = Math.floor(Math.min(1, p / 0.85) * mots.length);
    mots.forEach(function (m, n) { m.classList.toggle('lu', n < lus); m.classList.toggle('courant', n === lus); });
    Canette3d.dessinerDos(lus);
  },
  plantes: function (p, el) {
    el.querySelectorAll('.pl-ligne').forEach(function (l, n) { l.classList.toggle('allume', p > 0.1 + n * 0.2); });
  },
  froid: function (p, el) {
    // La température descend de 21 °C à 4 °C pendant que le givre monte.
    const degres = Math.round(21 - Math.min(1, p / 0.7) * 17);
    el.querySelector('.fr-degres').textContent = degres;
    el.style.setProperty('--froid', Math.min(1, p / 0.7).toFixed(3));
  }
};

let dernierScroll = window.scrollY;
let dernierTemps = performance.now();
function surDefilement() {
  const resultat = calculerPose();
  Canette3d.appliquer(resultat.pose);
  const effet = EFFETS[resultat.scene.nom];
  if (effet) effet(resultat.p, resultat.scene.element);
  // La vitesse de défilement fait monter les bulles plus vite.
  const maintenant = performance.now();
  const vitesse = Math.abs(window.scrollY - dernierScroll) / Math.max(16, maintenant - dernierTemps);
  Canette3d.vitesseDefilement = Math.min(1, vitesse / 3);
  dernierScroll = window.scrollY;
  dernierTemps = maintenant;
  document.body.classList.toggle('defile', window.scrollY > 40);
}

window.addEventListener('resize', function () { mesurerScenes(); surDefilement(); });
window.addEventListener('scroll', surDefilement, { passive: true });
// Les polices changent la hauteur des sections : on remesure quand elles sont prêtes.
document.fonts.ready.then(function () { mesurerScenes(); surDefilement(); });
mesurerScenes();
surDefilement();
