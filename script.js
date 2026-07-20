/* ============================================================
   RAYAN PAYSAGE — Script principal
   Toutes les données modifiables (galerie, témoignages) sont
   regroupées en haut de fichier pour être faciles à retrouver.
   ============================================================ */

document.addEventListener("DOMContentLoaded", () => {
  annéeCourante();
  menuMobile();
  animationsAuDefilement();
  compteursChiffresCles();
  curseursAvantApres();
  genererGalerie();
  genererTemoignages();
  accordeonFAQ();
  formulaireContact();
});

/* ---------- Année dans le pied de page ---------- */
function annéeCourante() {
  const el = document.getElementById("year");
  if (el) el.textContent = new Date().getFullYear();
}

/* ---------- Menu mobile ---------- */
function menuMobile() {
  const bouton = document.getElementById("nav-toggle");
  const nav = document.getElementById("main-nav");
  if (!bouton || !nav) return;

  const ouvrirMenu = () => {
    bouton.setAttribute("aria-expanded", "true");
    nav.classList.add("is-open");
    document.body.classList.add("menu-ouvert"); // bloque le défilement de la page en dessous
  };

  const fermerMenu = () => {
    bouton.setAttribute("aria-expanded", "false");
    nav.classList.remove("is-open");
    document.body.classList.remove("menu-ouvert");
  };

  bouton.addEventListener("click", () => {
    const estOuvert = bouton.getAttribute("aria-expanded") === "true";
    estOuvert ? fermerMenu() : ouvrirMenu();
  });

  // Ferme le menu quand un lien est cliqué
  nav.querySelectorAll("a").forEach((lien) => {
    lien.addEventListener("click", fermerMenu);
  });

  // Ferme le menu si on clique en dehors de la navigation
  document.addEventListener("click", (evt) => {
    const estOuvert = bouton.getAttribute("aria-expanded") === "true";
    if (!estOuvert) return;
    const clicDansLeMenu = nav.contains(evt.target) || bouton.contains(evt.target);
    if (!clicDansLeMenu) fermerMenu();
  });

  // Ferme le menu avec la touche Échap
  document.addEventListener("keydown", (evt) => {
    if (evt.key === "Escape") fermerMenu();
  });

  // Ferme le menu si la fenêtre repasse en largeur "bureau"
  window.addEventListener("resize", () => {
    if (window.innerWidth > 760) fermerMenu();
  });
}

/* ---------- Animations d'apparition au défilement ---------- */
function animationsAuDefilement() {
  const elements = document.querySelectorAll("[data-reveal]");
  if (!("IntersectionObserver" in window) || elements.length === 0) {
    elements.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observateur = new IntersectionObserver(
    (entrees) => {
      entrees.forEach((entree) => {
        if (entree.isIntersecting) {
          entree.target.classList.add("is-visible");
          observateur.unobserve(entree.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  elements.forEach((el) => observateur.observe(el));
}

/* ---------- Compteurs animés (chiffres clés) ---------- */
function compteursChiffresCles() {
  const stats = document.querySelectorAll(".stat[data-count]");
  if (stats.length === 0) return;

  const animerCompteur = (el) => {
    const cible = parseInt(el.dataset.count, 10);
    const span = el.querySelector(".stat-num");
    const duree = 1400;
    const depart = performance.now();

    function etape(maintenant) {
      const progression = Math.min((maintenant - depart) / duree, 1);
      const valeur = Math.floor(progression * cible);
      span.textContent = valeur;
      if (progression < 1) requestAnimationFrame(etape);
      else span.textContent = cible;
    }
    requestAnimationFrame(etape);
  };

  const observateur = new IntersectionObserver(
    (entrees) => {
      entrees.forEach((entree) => {
        if (entree.isIntersecting) {
          animerCompteur(entree.target);
          observateur.unobserve(entree.target);
        }
      });
    },
    { threshold: 0.4 }
  );

  stats.forEach((el) => observateur.observe(el));
}

/* ---------- Curseurs de comparaison Avant / Après ---------- */
function curseursAvantApres() {
  document.querySelectorAll(".ba-slider").forEach((slider) => {
    const cadre = slider.querySelector(".ba-frame");
    const avantWrap = slider.querySelector(".ba-before-wrap");
    const poignee = slider.querySelector(".ba-handle");
    if (!cadre || !avantWrap || !poignee) return;

    let enGlissement = false;

    const definirPosition = (pourcentage) => {
      const p = Math.max(0, Math.min(100, pourcentage));
      avantWrap.style.width = `${p}%`;
      poignee.style.left = `${p}%`;
      poignee.setAttribute("aria-valuenow", Math.round(p));
    };

    const pourcentageDepuisEvenement = (evt) => {
      const rect = cadre.getBoundingClientRect();
      const x = (evt.touches ? evt.touches[0].clientX : evt.clientX) - rect.left;
      return (x / rect.width) * 100;
    };

    poignee.addEventListener("pointerdown", () => (enGlissement = true));
    window.addEventListener("pointerup", () => (enGlissement = false));
    window.addEventListener("pointermove", (evt) => {
      if (!enGlissement) return;
      definirPosition(pourcentageDepuisEvenement(evt));
    });

    // Clic direct dans le cadre
    cadre.addEventListener("click", (evt) => {
      if (evt.target === poignee || poignee.contains(evt.target)) return;
      definirPosition(pourcentageDepuisEvenement(evt));
    });

    // Accessibilité clavier
    poignee.addEventListener("keydown", (evt) => {
      const actuel = parseFloat(poignee.style.left) || 50;
      if (evt.key === "ArrowLeft") definirPosition(actuel - 5);
      if (evt.key === "ArrowRight") definirPosition(actuel + 5);
    });

    definirPosition(50);
  });
}

/* ---------- Galerie de réalisations ----------
   Pour ajouter un projet : ajoutez une ligne au tableau PROJETS.
   "image" pointe vers un fichier dans assets/images/gallery/. */
const PROJETS = [
  { image: "assets/images/gallery/1-jardins.jpg", titre: "Jardin contemporain en paliers", categorie: "jardins" },
  { image: "assets/images/gallery/2-pelouses.jpg", titre: "Pelouse structurée en arc", categorie: "pelouses" },
  { image: "assets/images/gallery/3-piscines.jpg", titre: "Abords de piscine minéral-végétal", categorie: "piscines" },
  { image: "assets/images/gallery/4-espaces-verts.jpg", titre: "Espace vert collectif", categorie: "espaces-verts" },
  { image: "assets/images/gallery/5-terrasses.jpg", titre: "Terrasse bois et massifs bas", categorie: "terrasses" },
  { image: "assets/images/gallery/6-allees.jpg", titre: "Allée gravillonnée bordée de buis", categorie: "allees" },
  { image: "assets/images/gallery/7-eclairage.jpg", titre: "Mise en lumière d'un patio", categorie: "eclairage" },
  { image: "assets/images/gallery/8-jardins.jpg", titre: "Jardin méditerranéen", categorie: "jardins" },
  { image: "assets/images/gallery/9-terrasses.jpg", titre: "Terrasse suspendue", categorie: "terrasses" },
];

function genererGalerie() {
  const conteneur = document.getElementById("masonry");
  if (!conteneur) return;

  conteneur.innerHTML = PROJETS.map(
    (projet, index) => `
      <figure class="masonry-item" data-categorie="${projet.categorie}" data-index="${index}">
        <img src="${projet.image}" alt="${projet.titre}" loading="lazy">
        <figcaption>${projet.titre}</figcaption>
      </figure>`
  ).join("");

  // Filtres
  const boutons = document.querySelectorAll(".filter-btn");
  boutons.forEach((bouton) => {
    bouton.addEventListener("click", () => {
      boutons.forEach((b) => b.classList.remove("is-active"));
      bouton.classList.add("is-active");
      const filtre = bouton.dataset.filter;

      conteneur.querySelectorAll(".masonry-item").forEach((item) => {
        const correspond = filtre === "all" || item.dataset.categorie === filtre;
        item.classList.toggle("is-hidden", !correspond);
      });
    });
  });

  // Visionneuse plein écran (lightbox)
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  let indexActuel = 0;

  const ouvrirLightbox = (index) => {
    indexActuel = index;
    const projet = PROJETS[index];
    lightboxImg.src = projet.image;
    lightboxImg.alt = projet.titre;
    lightboxCaption.textContent = projet.titre;
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
  };

  const fermerLightbox = () => {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
  };

  const naviguer = (delta) => {
    indexActuel = (indexActuel + delta + PROJETS.length) % PROJETS.length;
    ouvrirLightbox(indexActuel);
  };

  conteneur.querySelectorAll(".masonry-item").forEach((item) => {
    item.addEventListener("click", () => ouvrirLightbox(Number(item.dataset.index)));
  });

  document.getElementById("lightbox-close")?.addEventListener("click", fermerLightbox);
  document.getElementById("lightbox-prev")?.addEventListener("click", () => naviguer(-1));
  document.getElementById("lightbox-next")?.addEventListener("click", () => naviguer(1));
  lightbox?.addEventListener("click", (evt) => { if (evt.target === lightbox) fermerLightbox(); });
  document.addEventListener("keydown", (evt) => {
    if (!lightbox?.classList.contains("is-open")) return;
    if (evt.key === "Escape") fermerLightbox();
    if (evt.key === "ArrowLeft") naviguer(-1);
    if (evt.key === "ArrowRight") naviguer(1);
  });
}

/* ---------- Témoignages ----------
   Pour ajouter un avis, ajoutez une entrée au tableau TEMOIGNAGES. */
const TEMOIGNAGES = [
  { nom: "Shalom Z.", role: "Propriétaire", note: 5, avis: "Un travail soigné du premier rendez-vous à la dernière plantation. Le jardin a totalement changé d'allure." },
  { nom: "DACHIBA 1X", role: "Propriétaire", note: 5, avis: "Équipe ponctuelle, devis clair, et un résultat qui dépasse ce qu'on imaginait." },
  { nom: "Rickid", role: "Gérant d'entreprise", note: 5, avis: "Entretien des espaces verts irréprochable pour nos locaux, chaque mois sans exception." },
  { nom: "Sidonie C.", role: "Propriétaire", note: 4, avis: "Belle transformation de notre terrasse. Communication fluide tout au long du chantier." },
  { nom: "Fiédrich F.", role: "Propriétaire", note: 5, avis: "Le gazon synthétique posé est d'un rendu bluffant, on nous demande souvent si c'est naturel." },
];

function initiales(nom) {
  return nom
    .split(" ")
    .map((mot) => mot[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function genererTemoignages() {
  const piste = document.getElementById("testimonial-track");
  const dots = document.getElementById("t-dots");
  if (!piste) return;

  piste.innerHTML = TEMOIGNAGES.map(
    (t) => `
      <article class="t-card">
        <div class="t-stars" aria-label="${t.note} étoiles sur 5">${"★".repeat(t.note)}${"☆".repeat(5 - t.note)}</div>
        <p class="t-quote">« ${t.avis} »</p>
        <div class="t-person">
          <span class="t-avatar" aria-hidden="true">${initiales(t.nom)}</span>
          <div>
            <strong>${t.nom}</strong>
            <span>${t.role}</span>
          </div>
        </div>
      </article>`
  ).join("");

  if (dots) {
    dots.innerHTML = TEMOIGNAGES.map((_, i) => `<button aria-label="Aller à l'avis ${i + 1}"></button>`).join("");
  }

  const cartes = piste.querySelectorAll(".t-card");
  const pointsNav = dots ? dots.querySelectorAll("button") : [];

  const mettreAJourPoints = () => {
    if (!pointsNav.length) return;
    const scrollGauche = piste.scrollLeft;
    let indexProche = 0;
    let ecartMin = Infinity;
    cartes.forEach((carte, i) => {
      const ecart = Math.abs(carte.offsetLeft - scrollGauche);
      if (ecart < ecartMin) { ecartMin = ecart; indexProche = i; }
    });
    pointsNav.forEach((p, i) => p.classList.toggle("is-active", i === indexProche));
  };

  piste.addEventListener("scroll", () => window.requestAnimationFrame(mettreAJourPoints));
  pointsNav.forEach((point, i) => {
    point.addEventListener("click", () => {
      cartes[i]?.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
    });
  });

  document.getElementById("t-prev")?.addEventListener("click", () => {
    piste.scrollBy({ left: -400, behavior: "smooth" });
  });
  document.getElementById("t-next")?.addEventListener("click", () => {
    piste.scrollBy({ left: 400, behavior: "smooth" });
  });

  mettreAJourPoints();
}

/* ---------- Accordéon FAQ ---------- */
function accordeonFAQ() {
  document.querySelectorAll(".acc-item").forEach((item) => {
    const declencheur = item.querySelector(".acc-trigger");
    const panneau = item.querySelector(".acc-panel");
    if (!declencheur || !panneau) return;

    declencheur.addEventListener("click", () => {
      const estOuvert = declencheur.getAttribute("aria-expanded") === "true";

      // Ferme les autres panneaux (accordéon simple)
      document.querySelectorAll(".acc-trigger").forEach((autre) => {
        if (autre !== declencheur) {
          autre.setAttribute("aria-expanded", "false");
          autre.closest(".acc-item").querySelector(".acc-panel").style.maxHeight = null;
        }
      });

      declencheur.setAttribute("aria-expanded", String(!estOuvert));
      panneau.style.maxHeight = estOuvert ? null : `${panneau.scrollHeight}px`;
    });
  });
}

/* ---------- Formulaire de contact ----------
   Validation côté client uniquement. Pour un envoi réel,
   reliez ce formulaire à votre service d'envoi (API, Formspree, etc.)
   à l'endroit indiqué par le commentaire "ENVOI DU FORMULAIRE". */
function formulaireContact() {
  const formulaire = document.getElementById("contact-form");
  const statut = document.getElementById("form-status");
  if (!formulaire) return;

  const validateurs = {
    nom: (v) => v.trim().length >= 2,
    prenom: (v) => v.trim().length >= 2,
    telephone: (v) => v.trim().length >= 6,
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
    ville: (v) => v.trim().length >= 2,
    service: (v) => v.trim().length > 0,
    message: (v) => v.trim().length >= 10,
  };

  const messagesErreur = {
    nom: "Merci d'indiquer votre nom.",
    prenom: "Merci d'indiquer votre prénom.",
    telephone: "Merci d'indiquer un numéro valide.",
    email: "Merci d'indiquer un email valide.",
    ville: "Merci d'indiquer votre ville.",
    service: "Merci de choisir un type de service.",
    message: "Décrivez votre projet en quelques mots (10 caractères minimum).",
  };

  formulaire.addEventListener("submit", (evt) => {
    evt.preventDefault();
    let formulaireValide = true;

    Object.keys(validateurs).forEach((nomChamp) => {
      const champ = formulaire.elements[nomChamp];
      const conteneurChamp = champ.closest(".field");
      const zoneErreur = conteneurChamp.querySelector(".error-msg");
      const estValide = validateurs[nomChamp](champ.value);

      conteneurChamp.classList.toggle("has-error", !estValide);
      zoneErreur.textContent = estValide ? "" : messagesErreur[nomChamp];
      if (!estValide) formulaireValide = false;
    });

    if (!formulaireValide) {
      statut.textContent = "Merci de corriger les champs signalés.";
      statut.style.color = "#B14A3A";
      return;
    }

    // ENVOI DU FORMULAIRE — requête réelle vers sendmail.php
    const boutonEnvoi = formulaire.querySelector('button[type="submit"]');
    statut.style.color = "";
    statut.textContent = "Envoi en cours…";
    if (boutonEnvoi) boutonEnvoi.disabled = true;

    fetch("sendmail.php", {
      method: "POST",
      body: new FormData(formulaire),
    })
      .then((reponse) => reponse.json())
      .then((resultat) => {
        statut.textContent = resultat.message;
        statut.style.color = resultat.success ? "" : "#B14A3A";
        if (resultat.success) formulaire.reset();
      })
      .catch(() => {
        statut.textContent = "Une erreur est survenue lors de l'envoi. Merci de réessayer ou de nous contacter directement.";
        statut.style.color = "#B14A3A";
      })
      .finally(() => {
        if (boutonEnvoi) boutonEnvoi.disabled = false;
      });
  });
}