// canette3d.js : la canette Gutsy en 3D, dessinée en code (aucun modèle à télécharger).
// Une seule toile WebGL fixe derrière toute la page. defilement.js lui donne une « pose » à chaque image.
// Fonctions offertes : Canette3d.appliquer(rig), Canette3d.changerSaveur(index, sens), Canette3d.dessinerDos(motsLus)
// Lit SAVEURS et REGLAGES (donnees.js).

const Canette3d = (function () {
  const toile = document.getElementById('scene3d');
  const rendu = new THREE.WebGLRenderer({ canvas: toile, alpha: true, antialias: true });
  rendu.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));   // RÉGLAGE : netteté maximale
  rendu.outputEncoding = THREE.sRGBEncoding;
  rendu.toneMapping = THREE.ACESFilmicToneMapping;
  rendu.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 0, 10);
  // Les reflets du métal viennent d'une pièce virtuelle, pas d'une image à charger.
  const generateur = new THREE.PMREMGenerator(rendu);
  scene.environment = generateur.fromScene(new THREE.RoomEnvironment(), 0.04).texture;
  const cle = new THREE.DirectionalLight(0xffffff, 1.6);
  cle.position.set(3, 4, 5);
  scene.add(cle);
  const contre = new THREE.DirectionalLight(0xbfd8ff, 1.2);
  contre.position.set(-4, 1, -3);
  scene.add(contre);

  // ---------------------------------------------------------------
  // LA CANETTE : un corps étiqueté, un épaulement, un couvercle et sa languette.
  // Mesures d'une canette élancée de 355 mL (58 mm de large, 146 mm de haut), en unités 3D.
  // ---------------------------------------------------------------
  const RAYON = 0.5;
  const HAUT_CORPS = 1.05;
  const BAS_CORPS = -1.2;
  const canette = new THREE.Group();
  const pivot = new THREE.Group();   // pivot : sert à faire tomber ou entrer la canette quand on change de saveur
  pivot.add(canette);
  scene.add(pivot);

  const alu = new THREE.MeshStandardMaterial({ color: 0xd9dde2, metalness: 1, roughness: 0.28 });

  // L'étiquette : une toile de 2048 px qui fait le tour de la canette.
  // Le devant (la vraie photo déroulée) est au centre ; le dos imprimé est coupé en deux sur les bords.
  const etiquetteToile = document.createElement('canvas');
  etiquetteToile.width = 2048;
  etiquetteToile.height = 1590;
  const etiquetteTexture = new THREE.CanvasTexture(etiquetteToile);
  etiquetteTexture.encoding = THREE.sRGBEncoding;
  etiquetteTexture.anisotropy = 8;
  const peinture = new THREE.MeshPhysicalMaterial({ map: etiquetteTexture, metalness: 0.25, roughness: 0.4, clearcoat: 1, clearcoatRoughness: 0.18 });
  const corps = new THREE.Mesh(new THREE.CylinderGeometry(RAYON, RAYON, HAUT_CORPS - BAS_CORPS, 96, 1, true), peinture);
  corps.position.y = (HAUT_CORPS + BAS_CORPS) / 2;
  corps.rotation.y = Math.PI;   // pour que le centre de la toile (le devant) regarde la caméra
  canette.add(corps);

  // L'épaulement, le rebord du haut et le fond : un profil qu'on fait tourner (comme au tour).
  function tourner(points) {
    return new THREE.Mesh(new THREE.LatheGeometry(points.map(function (p) { return new THREE.Vector2(p[0], p[1]); }), 96), alu);
  }
  canette.add(tourner([[RAYON, HAUT_CORPS], [0.49, 1.12], [0.44, 1.19], [0.425, 1.22], [0.44, 1.245], [0.43, 1.26], [0.39, 1.25]]));
  canette.add(tourner([[0.37, -1.29], [0.43, -1.28], [0.47, -1.25], [RAYON, BAS_CORPS]]));
  // Le couvercle, un peu creux, et la languette.
  const couvercle = new THREE.Mesh(new THREE.CircleGeometry(0.39, 64), alu);
  couvercle.rotation.x = -Math.PI / 2;
  couvercle.position.y = 1.235;
  canette.add(couvercle);
  const languette = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.015, 0.3), new THREE.MeshStandardMaterial({ color: 0xc9ced4, metalness: 1, roughness: 0.2 }));
  languette.position.set(0, 1.25, 0.05);
  canette.add(languette);

  // Le givre : une seconde peau à peine plus grande, couverte de gouttes, qui apparaît au froid.
  const givreToile = document.createElement('canvas');
  givreToile.width = 1024; givreToile.height = 1024;
  (function dessinerGouttes() {
    const ctx = givreToile.getContext('2d');
    ctx.fillStyle = 'rgba(230,240,250,0.22)';            // le voile de buée
    ctx.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 2600; i++) {                      // les gouttes : un reflet clair et une ombre
      const x = Math.random() * 1024, y = Math.random() * 1024, r = 1.5 + Math.pow(Math.random(), 3) * 9;
      const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r);
      g.addColorStop(0, 'rgba(255,255,255,0.95)');
      g.addColorStop(0.6, 'rgba(220,235,250,0.35)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
  })();
  const givreTexture = new THREE.CanvasTexture(givreToile);
  givreTexture.wrapS = givreTexture.wrapT = THREE.RepeatWrapping;
  givreTexture.repeat.set(2, 2);
  const givre = new THREE.Mesh(new THREE.CylinderGeometry(RAYON + 0.004, RAYON + 0.004, HAUT_CORPS - BAS_CORPS, 96, 1, true),
    new THREE.MeshStandardMaterial({ map: givreTexture, transparent: true, opacity: 0, roughness: 0.15, metalness: 0, depthWrite: false }));
  givre.position.y = corps.position.y;
  canette.add(givre);

  // ---------------------------------------------------------------
  // L'ÉTIQUETTE : devant (photo déroulée) et dos (texte imprimé, qui s'allume mot par mot)
  // ---------------------------------------------------------------
  const imagesDevant = {};
  const logoBlanc = new Image();
  logoBlanc.src = 'images/logo-blanc.png';
  let saveurCourante = 0;
  let derniersMotsLus = -1;

  SAVEURS.forEach(function (s) {
    const img = new Image();
    img.onload = function () { if (SAVEURS[saveurCourante] === s) dessinerEtiquette(); };
    img.src = 'images/etiquette-' + s.cle + '.jpg';
    imagesDevant[s.cle] = img;
  });
  logoBlanc.onload = function () { dessinerEtiquette(); };

  // Coupe un texte en lignes qui tiennent dans une largeur donnée.
  function couperEnLignes(ctx, texte, largeur) {
    const mots = texte.split(' ');
    const lignes = [];
    let ligne = '';
    mots.forEach(function (mot) {
      const essai = ligne ? ligne + ' ' + mot : mot;
      if (ctx.measureText(essai).width > largeur && ligne) { lignes.push(ligne); ligne = mot; } else { ligne = essai; }
    });
    if (ligne) lignes.push(ligne);
    return lignes;
  }

  // Dessine le dos centré sur x (appelé deux fois : à gauche et à droite de la toile, pour la couture).
  function dessinerDos(ctx, x, s, motsLus) {
    if (logoBlanc.complete && logoBlanc.naturalWidth) ctx.drawImage(logoBlanc, x - 170, 90, 340, 340 * 706 / 900);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f2c94c';
    ctx.font = '700 58px Figtree, sans-serif';
    ctx.fillText('KOMBUCHA+', x, 430);
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 44px Figtree, sans-serif';
    ctx.fillText(s.nom.toUpperCase(), x, 490);
    ctx.font = '500 30px Figtree, sans-serif';
    ctx.fillText('INGRÉDIENTS', x, 590);
    // Les ingrédients, mot par mot : les mots déjà lus sont blancs, le mot courant est jaune.
    ctx.font = '400 30px Figtree, sans-serif';
    ctx.textAlign = 'left';
    const lignes = couperEnLignes(ctx, s.ingredients, 520);
    let compteur = 0;
    lignes.forEach(function (ligne, i) {
      let curseur = x - 260;
      ligne.split(' ').forEach(function (mot) {
        if (compteur < motsLus) ctx.fillStyle = '#ffffff';
        else if (compteur === motsLus) ctx.fillStyle = '#f2c94c';
        else ctx.fillStyle = 'rgba(255,255,255,0.38)';
        ctx.fillText(mot, curseur, 650 + i * 42);
        curseur += ctx.measureText(mot + ' ').width;
        compteur++;
      });
    });
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.font = '500 28px Figtree, sans-serif';
    ctx.fillText('Biologique, végane, non filtré, non pasteurisé', x, 650 + lignes.length * 42 + 60);
    ctx.fillText('Garder au froid, de 0 à 4 °C : il est vivant', x, 650 + lignes.length * 42 + 100);
    ctx.font = '700 40px Figtree, sans-serif';
    ctx.fillText('355 mL', x, 1500);
  }

  function dessinerEtiquette(motsLus) {
    if (motsLus === undefined) motsLus = 999;
    const s = SAVEURS[saveurCourante];
    const ctx = etiquetteToile.getContext('2d');
    ctx.fillStyle = REGLAGES.fondCanette;
    ctx.fillRect(0, 0, 2048, 1590);
    const devant = imagesDevant[s.cle];
    if (devant.complete && devant.naturalWidth) {
      const x0 = 1024 - devant.naturalWidth / 2;
      ctx.drawImage(devant, x0, 0);
      // On fond les deux bords de la photo dans le bleu nuit, pour cacher les coutures.
      [[x0, x0 + 90, 1], [x0 + devant.naturalWidth - 90, x0 + devant.naturalWidth, 0]].forEach(function (b) {
        const g = ctx.createLinearGradient(b[0], 0, b[1], 0);
        g.addColorStop(b[2] ? 0 : 1, REGLAGES.fondCanette);
        g.addColorStop(b[2] ? 1 : 0, 'rgba(24,40,63,0)');
        ctx.fillStyle = g;
        ctx.fillRect(b[0], 0, 90, 1590);
      });
    }
    dessinerDos(ctx, 0, s, motsLus);
    dessinerDos(ctx, 2048, s, motsLus);
    etiquetteTexture.needsUpdate = true;
  }

  // ---------------------------------------------------------------
  // LES BULLES : des points qui montent autour de la canette (section « Vivant »)
  // ---------------------------------------------------------------
  const NB_BULLES = window.innerWidth < 700 ? 160 : 360;   // RÉGLAGE : moins de bulles sur téléphone
  const positions = new Float32Array(NB_BULLES * 3);
  const vitesses = [];
  for (let i = 0; i < NB_BULLES; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 6;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 6;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 3;
    vitesses.push(0.3 + Math.random() * 0.9);
  }
  const bullesGeo = new THREE.BufferGeometry();
  bullesGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const bulleToile = document.createElement('canvas');
  bulleToile.width = bulleToile.height = 64;
  (function () {
    const c = bulleToile.getContext('2d');
    const g = c.createRadialGradient(26, 26, 2, 32, 32, 30);
    g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.5, 'rgba(255,255,255,0.12)'); g.addColorStop(0.9, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.beginPath(); c.arc(32, 32, 30, 0, Math.PI * 2); c.fill();
  })();
  const bulles = new THREE.Points(bullesGeo, new THREE.PointsMaterial({ size: 0.09, map: new THREE.CanvasTexture(bulleToile), transparent: true, opacity: 0, depthWrite: false }));
  scene.add(bulles);

  // ---------------------------------------------------------------
  // LES PLANTES EN ORBITE : les vraies photos macro de Gutsy, en disques (section « Plantes »)
  // ---------------------------------------------------------------
  const chargeur = new THREE.TextureLoader();
  const texturesPlantes = {};
  ['framboise', 'hibiscus', 'kombucha', 'passion', 'pamplemousse', 'cardamome', 'gingembre'].forEach(function (nom) {
    const t = chargeur.load('images/' + nom + '.jpg');
    t.encoding = THREE.sRGBEncoding;
    texturesPlantes[nom] = t;
  });
  const orbite = new THREE.Group();
  scene.add(orbite);
  const disques = [];
  for (let i = 0; i < 6; i++) {
    const d = new THREE.Mesh(new THREE.CircleGeometry(0.42, 48), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }));
    orbite.add(d);
    disques.push(d);
  }
  function choisirPlantes() {
    const s = SAVEURS[saveurCourante];
    disques.forEach(function (d, i) { d.material.map = texturesPlantes[s.plantes[i % s.plantes.length]]; d.material.needsUpdate = true; });
  }

  // ---------------------------------------------------------------
  // CHANGER DE SAVEUR : l'ancienne canette tombe en roulant, la nouvelle entre par le côté.
  // ---------------------------------------------------------------
  let changement = null;   // { debut, sens, suivante, etiquetteFaite }
  const DUREE_CHANGEMENT = 0.9;   // RÉGLAGE : secondes
  function changerSaveur(index, sens) {
    changement = { debut: performance.now() / 1000, sens: sens || 1, suivante: index, etiquetteFaite: false };
  }

  // ---------------------------------------------------------------
  // LA BOUCLE : la canette suit doucement la pose demandée (amortissement).
  // ---------------------------------------------------------------
  const pose = { x: 0, y: 0, echelle: 1, rotY: 0, rotZ: 0, bulles: 0, orbite: 0, givre: 0, visible: 1 };
  let cible = Object.assign({}, pose);
  let largeurVue = 1, hauteurVue = 1;

  function redimensionner() {
    const l = window.innerWidth, h = window.innerHeight;
    rendu.setSize(l, h, false);
    camera.aspect = l / h;
    camera.updateProjectionMatrix();
    hauteurVue = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    largeurVue = hauteurVue * camera.aspect;
  }
  window.addEventListener('resize', redimensionner);
  redimensionner();

  function appliquer(nouvelleCible) { cible = nouvelleCible; }

  let avant = performance.now() / 1000;
  function boucle() {
    const maintenant = performance.now() / 1000;
    const dt = Math.min(0.05, maintenant - avant);
    avant = maintenant;
    // Amortir : chaque valeur fait un bout du chemin vers sa cible à chaque image.
    const vitesse = 1 - Math.exp(-dt * 6);   // RÉGLAGE : plus haut = plus nerveux
    Object.keys(pose).forEach(function (k) { pose[k] += (cible[k] - pose[k]) * vitesse; });

    // Le changement de saveur : sortie par le bas (0 à 0,5), puis entrée par le côté (0,5 à 1).
    let decalX = 0, decalY = 0, roule = 0;
    if (changement) {
      const t = (maintenant - changement.debut) / DUREE_CHANGEMENT;
      if (t < 0.5) {
        const a = t / 0.5;
        decalY = -a * a * hauteurVue; roule = a * 1.2 * changement.sens;
      } else {
        if (!changement.etiquetteFaite) {
          saveurCourante = changement.suivante; dessinerEtiquette(); choisirPlantes(); changement.etiquetteFaite = true;
        }
        const b = 1 - Math.min(1, (t - 0.5) / 0.5);
        decalX = b * b * largeurVue * 0.6 * changement.sens; roule = -b * 0.9 * changement.sens;
      }
      if (t >= 1) changement = null;
    }

    pivot.position.set(pose.x * largeurVue + decalX, pose.y * hauteurVue + decalY, 0);
    pivot.scale.setScalar(pose.echelle * pose.visible);
    canette.rotation.y = pose.rotY + Math.sin(maintenant * 0.6) * 0.06;   // un léger balancement permanent
    canette.rotation.z = pose.rotZ + roule;
    pivot.visible = pose.visible > 0.02;
    givre.material.opacity = pose.givre;
    peinture.roughness = 0.4 + pose.givre * 0.25;

    // Les bulles montent ; plus vite si on fait défiler vite (voir defilement.js).
    bulles.material.opacity = pose.bulles * 0.9;
    if (pose.bulles > 0.01) {
      const p = bullesGeo.attributes.position.array;
      for (let i = 0; i < NB_BULLES; i++) {
        p[i * 3 + 1] += vitesses[i] * dt * (1 + Canette3d.vitesseDefilement * 4);
        if (p[i * 3 + 1] > 3) p[i * 3 + 1] = -3;
      }
      bullesGeo.attributes.position.needsUpdate = true;
    }
    bulles.position.x = pivot.position.x;

    // Les plantes tournent autour de la canette, toujours face à la caméra.
    disques.forEach(function (d, i) {
      const angle = maintenant * 0.35 + i / disques.length * Math.PI * 2;
      const rayonOrbite = 1.3 + pose.orbite * 0.9;
      d.position.set(Math.cos(angle) * rayonOrbite, Math.sin(i * 1.7) * 0.9, Math.sin(angle) * rayonOrbite);
      d.material.opacity = pose.orbite;
      d.scale.setScalar(0.4 + pose.orbite * 0.6);
      d.lookAt(camera.position);
    });
    orbite.position.copy(pivot.position);
    orbite.visible = pose.orbite > 0.01;

    Canette3d.vitesseDefilement *= 0.9;   // la poussée des bulles retombe quand on arrête de défiler
    rendu.render(scene, camera);
    requestAnimationFrame(boucle);
  }

  dessinerEtiquette();
  choisirPlantes();
  requestAnimationFrame(boucle);

  return {
    appliquer: appliquer,
    changerSaveur: changerSaveur,
    // Réécrit le dos de l'étiquette seulement quand le nombre de mots lus change (pas à chaque image).
    dessinerDos: function (motsLus) { if (motsLus !== derniersMotsLus) { derniersMotsLus = motsLus; dessinerEtiquette(motsLus); } },
    saveur: function () { return saveurCourante; },
    vitesseDefilement: 0
  };
})();
