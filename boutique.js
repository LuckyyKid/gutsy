// boutique.js : tout ce qu'on clique. Le choix de saveur du haut, les cartes de la gamme,
// la caisse de 8 à composer et le petit panier. Lit SAVEURS et REGLAGES (donnees.js), appelle Canette3d.

let indexSaveur = 0;
const panier = [];   // une entrée par caisse : { nom, detail }

function formaterPrix(montant) {
  return montant.toFixed(2).replace('.', ',') + ' $';
}

// ---------------------------------------------------------------
// LE HAUT DE PAGE : changer de saveur repeint toute la page et la canette.
// ---------------------------------------------------------------
function montrerSaveur(index, sens) {
  indexSaveur = (index + SAVEURS.length) % SAVEURS.length;
  const s = SAVEURS[indexSaveur];
  const racine = document.documentElement.style;
  racine.setProperty('--accent', s.couleur);
  racine.setProperty('--pale', s.pale);
  racine.setProperty('--profond', s.profond);
  document.getElementById('ac-nom').textContent = s.nom;
  document.getElementById('ac-duo').textContent = s.duo;
  document.getElementById('ac-phrase').textContent = s.phrase;
  document.getElementById('ac-avis').textContent = s.avis + ' avis';
  document.getElementById('ac-photo').src = 'images/' + s.plantes[0] + '.jpg';
  document.getElementById('ac-numero').textContent = (indexSaveur + 1) + ' sur ' + SAVEURS.length;
  document.querySelectorAll('.ac-pastille').forEach(function (b, n) { b.setAttribute('aria-pressed', n === indexSaveur); });
  // Les ingrédients de la scène « Lis la canette » suivent la saveur choisie.
  const zone = document.querySelector('.lis-mots');
  zone.innerHTML = '';
  s.ingredients.split(' ').forEach(function (mot) {
    const span = document.createElement('span');
    span.textContent = mot + ' ';
    zone.appendChild(span);
  });
  document.getElementById('lis-nom').textContent = s.nom;
  if (sens !== 0) Canette3d.changerSaveur(indexSaveur, sens);
}

function brancherAccueil() {
  const rangee = document.getElementById('ac-pastilles');
  SAVEURS.forEach(function (s, n) {
    const b = document.createElement('button');
    b.className = 'ac-pastille';
    b.style.setProperty('--c', s.couleur);
    b.setAttribute('aria-label', s.nom);
    b.innerHTML = '<i></i><span>' + s.nom + '</span>';
    b.addEventListener('click', function () { if (n !== indexSaveur) montrerSaveur(n, n > indexSaveur ? 1 : -1); });
    rangee.appendChild(b);
  });
  document.getElementById('ac-avant').addEventListener('click', function () { montrerSaveur(indexSaveur - 1, -1); });
  document.getElementById('ac-apres').addEventListener('click', function () { montrerSaveur(indexSaveur + 1, 1); });
  document.getElementById('ac-ajouter').addEventListener('click', function () {
    ajouterAuPanier('Caisse ' + SAVEURS[indexSaveur].nom, '8 canettes de 355 mL');
  });
  // Les flèches du clavier changent aussi de saveur (seulement quand on est en haut de page).
  document.addEventListener('keydown', function (e) {
    if (window.scrollY > window.innerHeight) return;
    if (e.key === 'ArrowRight') montrerSaveur(indexSaveur + 1, 1);
    if (e.key === 'ArrowLeft') montrerSaveur(indexSaveur - 1, -1);
  });
}

// ---------------------------------------------------------------
// LA GAMME : une carte par saveur.
// ---------------------------------------------------------------
function brancherGamme() {
  const grille = document.getElementById('gamme-cartes');
  SAVEURS.forEach(function (s, n) {
    const carte = document.createElement('article');
    carte.className = 'ga-carte';
    carte.style.setProperty('--c', s.couleur);
    carte.style.setProperty('--cp', s.pale);
    carte.innerHTML =
      '<img class="ga-canette" src="images/canette-' + s.cle + '.png" alt="Canette ' + s.nom + '" loading="lazy">' +
      '<h3>' + s.nom + '</h3>' +
      '<p>' + s.duo + '</p>' +
      '<div class="ga-bas"><span>' + formaterPrix(REGLAGES.prixCaisse) + ' <small>la caisse de 8</small></span>' +
      '<button class="ga-plus" aria-label="Ajouter une caisse ' + s.nom + '">Ajouter</button></div>';
    carte.querySelector('.ga-plus').addEventListener('click', function () { ajouterAuPanier('Caisse ' + s.nom, '8 canettes de 355 mL'); });
    grille.appendChild(carte);
  });
}

// ---------------------------------------------------------------
// LA CAISSE DE 8 À COMPOSER : on remplit les 8 places, saveur par saveur.
// NOTE : sur le vrai site, la caisse mixte a un assortiment fixe. Choisir ses 8 canettes est une proposition.
// ---------------------------------------------------------------
const caisse = [];
function dessinerCaisse() {
  const places = document.querySelectorAll('.ca-place');
  places.forEach(function (place, n) {
    const s = caisse[n];
    place.innerHTML = s ? '<img src="images/canette-' + s.cle + '.png" alt="' + s.nom + '">' : '';
    place.classList.toggle('pleine', !!s);
  });
  const reste = REGLAGES.canettesParCaisse - caisse.length;
  document.getElementById('ca-etat').textContent = reste === 0 ? 'Ta caisse est pleine.' : 'Encore ' + reste + (reste > 1 ? ' canettes' : ' canette') + ' à choisir.';
  document.getElementById('ca-ajouter').disabled = reste !== 0;
  // Le compte par saveur, à côté de chaque bouton.
  document.querySelectorAll('.ca-choix').forEach(function (b, n) {
    const combien = caisse.filter(function (c) { return c === SAVEURS[n]; }).length;
    b.querySelector('b').textContent = combien ? combien : '';
  });
}

function brancherCaisse() {
  const choix = document.getElementById('ca-choix');
  SAVEURS.forEach(function (s) {
    const b = document.createElement('button');
    b.className = 'ca-choix';
    b.style.setProperty('--c', s.couleur);
    b.innerHTML = '<i></i>' + s.nom + '<b></b>';
    b.addEventListener('click', function () {
      if (caisse.length < REGLAGES.canettesParCaisse) { caisse.push(s); dessinerCaisse(); }
    });
    choix.appendChild(b);
  });
  // Cliquer une canette déjà placée la retire.
  document.querySelectorAll('.ca-place').forEach(function (place, n) {
    place.addEventListener('click', function () { if (caisse[n]) { caisse.splice(n, 1); dessinerCaisse(); } });
  });
  document.getElementById('ca-vider').addEventListener('click', function () { caisse.length = 0; dessinerCaisse(); });
  document.getElementById('ca-ajouter').addEventListener('click', function () {
    const resume = SAVEURS.map(function (s) {
      const combien = caisse.filter(function (c) { return c === s; }).length;
      return combien ? combien + ' ' + s.nom : '';
    }).filter(Boolean).join(', ');
    ajouterAuPanier('Ta caisse de 8', resume);
    caisse.length = 0;
    dessinerCaisse();
  });
  dessinerCaisse();
}

// ---------------------------------------------------------------
// LE PANIER : total, livraison gratuite dès 3 caisses, 5 % de rabais dès 4 caisses avec le code.
// ---------------------------------------------------------------
function ajouterAuPanier(nom, detail) {
  panier.push({ nom: nom, detail: detail });
  dessinerPanier();
  document.getElementById('panier').classList.add('ouvert');
}

function dessinerPanier() {
  const nb = panier.length;
  document.getElementById('pa-compte').textContent = nb;
  const liste = document.getElementById('pa-liste');
  liste.innerHTML = nb ? '' : '<p class="pa-vide">Ton panier est vide. Une caisse, c\'est 8 canettes.</p>';
  panier.forEach(function (ligne, n) {
    const div = document.createElement('div');
    div.className = 'pa-ligne';
    div.innerHTML = '<div><strong>' + ligne.nom + '</strong><small>' + ligne.detail + '</small></div><span>' + formaterPrix(REGLAGES.prixCaisse) + '</span><button aria-label="Retirer">Retirer</button>';
    div.querySelector('button').addEventListener('click', function () { panier.splice(n, 1); dessinerPanier(); });
    liste.appendChild(div);
  });
  const total = nb * REGLAGES.prixCaisse;
  document.getElementById('pa-total').textContent = formaterPrix(total);
  // La barre qui se remplit vers la livraison gratuite.
  const seuil = REGLAGES.livraisonGratuiteDes;
  document.getElementById('pa-barre').style.width = Math.min(100, nb / seuil * 100) + '%';
  let message;
  if (nb === 0) message = 'Livraison gratuite dès ' + seuil + ' caisses.';
  else if (nb < seuil) message = 'Plus que ' + (seuil - nb) + (seuil - nb > 1 ? ' caisses' : ' caisse') + ' pour la livraison gratuite.';
  else if (nb < 4) message = 'Livraison gratuite. Une caisse de plus et le code ' + REGLAGES.codeRabais + ' te donne 5 %.';
  else message = 'Livraison gratuite. Entre le code ' + REGLAGES.codeRabais + ' pour 5 % de rabais.';
  document.getElementById('pa-message').textContent = message;
}

function brancherPanier() {
  const boite = document.getElementById('panier');
  document.getElementById('bouton-panier').addEventListener('click', function () { boite.classList.add('ouvert'); });
  document.getElementById('pa-fermer').addEventListener('click', function () { boite.classList.remove('ouvert'); });
  dessinerPanier();
}

brancherAccueil();
brancherGamme();
brancherCaisse();
brancherPanier();
montrerSaveur(0, 0);
