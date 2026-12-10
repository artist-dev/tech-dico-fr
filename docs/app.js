/*
 * tech-dico-fr — Application principale
 *
 * Ce fichier gère :
 *   - le chargement des données JSON
 *   - l'affichage des cartes de termes
 *   - la recherche en temps réel
 *   - les filtres par catégorie
 *   - la pagination
 *
 * Aucune dépendance externe — JavaScript vanilla uniquement.
 * Conçu pour être lisible par un débutant : des fonctions simples, bien nommées.
 */


/* ==========================================================================
   CONFIGURATION
   ========================================================================== */

var TERMES_PAR_PAGE = 20; /* Nombre de termes affichés par page */
var CHEMIN_DONNEES = 'data/terms.json'; /* Chemin vers le fichier JSON */

/* Labels lisibles pour les catégories (affiché dans les boutons de filtre) */
var LABELS_CATEGORIES = {
  'all':      'Tous',
  'general':  'Général',
  'web':      'Web',
  'backend':  'Backend',
  'frontend': 'Frontend',
  'database': 'Base de données',
  'devops':   'DevOps',
  'git':      'Git',
  'testing':  'Tests',
  'security': 'Sécurité'
};


/* ==========================================================================
   ÉTAT GLOBAL
   Toutes les données et l'état de l'interface sont centralisés ici.
   Modifier l'état puis appeler rafraichirAffichage() pour mettre à jour le DOM.
   ========================================================================== */

var etat = {
  tousLesTermes:    [],   /* Tableau complet des termes, chargé une seule fois */
  termesFiltrés:    [],   /* Termes après application de la recherche et du filtre */
  categorieActive:  'all', /* Catégorie sélectionnée ('all' = toutes) */
  texteRecherche:   '',   /* Texte saisi dans la barre de recherche */
  idCible:          null, /* id du terme ouvert via « Voir aussi » (null = aucun) */
  pageActuelle:     1     /* Page de pagination actuellement affichée */
};


/* ==========================================================================
   CHARGEMENT DES DONNÉES
   ========================================================================== */

/*
 * Charge le fichier JSON et initialise l'application.
 * fetch() est asynchrone : on attache des .then() pour traiter le résultat.
 */
function chargerDonnees() {
  fetch(CHEMIN_DONNEES)
    .then(function(reponse) {
      /* Si le serveur répond avec une erreur HTTP, on lève une exception */
      if (!reponse.ok) {
        throw new Error('Impossible de charger le fichier de données (code ' + reponse.status + ')');
      }
      return reponse.json();
    })
    .then(function(donnees) {
      /* On trie les termes par ordre alphabétique dès le chargement */
      etat.tousLesTermes = trierParAlpha(donnees.terms);
      etat.termesFiltrés = etat.tousLesTermes.slice(); /* Copie du tableau */

      /* On construit les boutons de filtre selon les catégories présentes */
      var categories = extraireCategories(etat.tousLesTermes);
      construireFiltres(categories);

      rafraichirAffichage();
    })
    .catch(function(erreur) {
      afficherErreur(erreur.message);
    });
}

/*
 * Trie un tableau de termes par ordre alphabétique sur le champ "en".
 */
function trierParAlpha(termes) {
  return termes.slice().sort(function(a, b) {
    return a.en.localeCompare(b.en);
  });
}

/*
 * Retourne le terme dont l'id est donné, ou null s'il n'existe pas.
 */
function trouverTermeParId(id) {
  for (var i = 0; i < etat.tousLesTermes.length; i++) {
    if (etat.tousLesTermes[i].id === id) return etat.tousLesTermes[i];
  }
  return null;
}

/*
 * Extrait la liste des catégories uniques présentes dans les termes.
 * Retourne un tableau trié.
 */
function extraireCategories(termes) {
  var vues = {};
  var categories = [];

  termes.forEach(function(terme) {
    if (!vues[terme.category]) {
      vues[terme.category] = true;
      categories.push(terme.category);
    }
  });

  return categories.sort();
}


/* ==========================================================================
   FILTRAGE & RECHERCHE
   ========================================================================== */

/*
 * Applique la recherche textuelle ET le filtre de catégorie.
 * Met à jour etat.termesFiltrés et remet la pagination à la page 1.
 */
function appliquerFiltres() {
  var texte = etat.texteRecherche.toLowerCase().trim();
  var categorie = etat.categorieActive;

  etat.termesFiltrés = etat.tousLesTermes.filter(function(terme) {
    /* Filtre par catégorie */
    var bonneCategorie = (categorie === 'all') || (terme.category === categorie);
    if (!bonneCategorie) return false;

    /* Renvoi « Voir aussi » : on n'affiche que la fiche visée, trouvée par son id */
    if (etat.idCible !== null) return terme.id === etat.idCible;

    /* Si pas de texte, on passe directement */
    if (texte === '') return true;

    /* Recherche dans le terme EN, la traduction FR et la définition */
    var dansEn         = terme.en.toLowerCase().includes(texte);
    var dansFr         = terme.fr.toLowerCase().includes(texte);
    var dansDefinition = terme.definition.toLowerCase().includes(texte);

    return dansEn || dansFr || dansDefinition;
  });

  /* On repart toujours de la page 1 après un nouveau filtre */
  etat.pageActuelle = 1;
  rafraichirAffichage();
}


/* ==========================================================================
   MISE EN SURBRILLANCE
   ========================================================================== */

/*
 * Entoure les occurrences du texte recherché dans une chaîne avec <mark>.
 * Retourne la chaîne originale si aucune recherche n'est active.
 * Note : on échappe les caractères spéciaux pour éviter les bugs regex.
 */
function surlignerTexte(texte, recherche) {
  if (!recherche || recherche.trim() === '') return echapperHtml(texte);

  var motifEscape = recherche.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  var regex = new RegExp(motifEscape, 'gi');

  /* On cherche dans le texte brut, puis on échappe chaque morceau : ainsi la
     recherche ne peut pas tomber au milieu d'une entité HTML (&#39;, &quot;…). */
  var resultat = '';
  var dernier = 0;
  var trouve;
  while ((trouve = regex.exec(texte)) !== null) {
    if (trouve[0] === '') { regex.lastIndex++; continue; }
    resultat += echapperHtml(texte.slice(dernier, trouve.index))
      + '<mark>' + echapperHtml(trouve[0]) + '</mark>';
    dernier = trouve.index + trouve[0].length;
  }
  return resultat + echapperHtml(texte.slice(dernier));
}

/*
 * Convertit les caractères spéciaux HTML en entités pour éviter les injections.
 * Toujours appeler cette fonction avant d'insérer du texte dans le DOM via innerHTML.
 */
function echapperHtml(texte) {
  var div = document.createElement('div');
  div.appendChild(document.createTextNode(texte));
  /* innerHTML n'échappe pas les guillemets : on le fait pour pouvoir
     utiliser le résultat dans un attribut HTML (title="…", data-…="…"). */
  return div.innerHTML.replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}


/* ==========================================================================
   CONSTRUCTION DU DOM
   ========================================================================== */

/*
 * Construit les boutons de filtre par catégorie et les insère dans la page.
 */
function construireFiltres(categories) {
  var conteneur = document.getElementById('filters');
  if (!conteneur) return;

  /* Bouton "Tous" toujours en premier */
  var toutesLesCategories = ['all'].concat(categories);

  var html = toutesLesCategories.map(function(cat) {
    var label = LABELS_CATEGORIES[cat] || cat;
    var estActif = (cat === etat.categorieActive) ? 'active' : '';
    return '<button class="btn btn--outline btn--filter ' + estActif + '" data-category="' + echapperHtml(cat) + '" aria-pressed="' + (cat === etat.categorieActive) + '">' + echapperHtml(label) + '</button>';
  }).join('');

  conteneur.innerHTML = html;

  /* Attacher les événements sur chaque bouton */
  conteneur.querySelectorAll('[data-category]').forEach(function(btn) {
    btn.addEventListener('click', function() {
      etat.categorieActive = btn.dataset.category;
      etat.idCible = null;
      appliquerFiltres();
      mettreAJourBoutonsFiltres();
    });
  });
}

/*
 * Met à jour l'état visuel actif/inactif des boutons de filtre.
 */
function mettreAJourBoutonsFiltres() {
  document.querySelectorAll('[data-category]').forEach(function(btn) {
    var estActif = (btn.dataset.category === etat.categorieActive);
    btn.classList.toggle('active', estActif);
    btn.setAttribute('aria-pressed', estActif);
  });
}

/*
 * Construit le HTML d'une carte de terme.
 * Séparé dans sa propre fonction pour qu'on puisse l'améliorer facilement.
 */
function creerCarteTerme(terme, recherche) {
  /* Badge de catégorie */
  var labelCat = LABELS_CATEGORIES[terme.category] || terme.category;
  var badge = '<span class="badge badge--' + echapperHtml(terme.category) + '" title="Catégorie : ' + echapperHtml(labelCat) + '">' + echapperHtml(labelCat) + '</span>';

  /* Termes liés (see_also) — optionnel */
  var voirAussi = '';
  if (terme.see_also && terme.see_also.length > 0) {
    var tags = terme.see_also.map(function(id) {
      var cible = trouverTermeParId(id);
      /* Fiche absente : étiquette inactive, pas de bouton cliquable */
      if (!cible) {
        return '<span class="see-also-tag see-also-tag--inactive">' + echapperHtml(id) + '<span class="sr-only"> (fiche pas encore disponible)</span></span>';
      }
      return '<button class="see-also-tag" data-voir-id="' + echapperHtml(id) + '" title="Ouvrir la fiche ' + echapperHtml(cible.en) + '">' + echapperHtml(id) + '</button>';
    }).join('');
    voirAussi = '<div class="term-card__see-also"><span class="term-card__see-also-label">Voir aussi :</span>' + tags + '</div>';
  }

  return '<article class="term-card" role="listitem" tabindex="-1" aria-labelledby="terme-en-' + echapperHtml(terme.id) + '" id="terme-' + echapperHtml(terme.id) + '">'
    + '<div class="term-card__header">'
    +   '<span class="term-card__en" id="terme-en-' + echapperHtml(terme.id) + '">' + surlignerTexte(terme.en, recherche) + '</span>'
    +   badge
    + '</div>'
    + '<p class="term-card__fr">' + surlignerTexte(terme.fr, recherche) + '</p>'
    + '<p class="term-card__definition">' + surlignerTexte(terme.definition, recherche) + '</p>'
    + '<p class="term-card__example">' + echapperHtml(terme.example) + '</p>'
    + voirAussi
    + '</article>';
}

/*
 * Affiche la page actuelle de termes dans la grille.
 */
function afficherTermes() {
  var grille = document.getElementById('terms-grid');
  var etatVide = document.getElementById('empty-state');
  if (!grille) return;

  /* Calculer la tranche de termes pour la page actuelle */
  var debut = (etat.pageActuelle - 1) * TERMES_PAR_PAGE;
  var fin   = debut + TERMES_PAR_PAGE;
  var termesPage = etat.termesFiltrés.slice(debut, fin);

  if (termesPage.length === 0) {
    grille.innerHTML = '';
    if (etatVide) etatVide.hidden = false;
    return;
  }

  if (etatVide) etatVide.hidden = true;

  var recherche = etat.texteRecherche.trim();
  grille.innerHTML = termesPage.map(function(terme) {
    return creerCarteTerme(terme, recherche);
  }).join('');

  /* Attacher les clics sur les tags "voir aussi" */
  grille.querySelectorAll('[data-voir-id]').forEach(function(tag) {
    tag.addEventListener('click', function() {
      var cible = trouverTermeParId(tag.dataset.voirId);
      var input = document.getElementById('search-input');
      if (cible && input) {
        input.value = cible.en;
        etat.texteRecherche = cible.en;
        etat.idCible = cible.id;
        etat.categorieActive = 'all';
        appliquerFiltres();
        mettreAJourBoutonsFiltres();
        /* Le bouton cliqué disparaît avec le nouvel affichage : on place le focus
           sur la fiche ouverte (le clavier continue depuis elle, sans piège). */
        var carte = document.getElementById('terme-' + cible.id);
        if (carte) carte.focus();
      }
    });
  });
}

/*
 * Met à jour la ligne de statistiques (ex : "12 termes trouvés").
 */
function afficherStats() {
  var stats = document.getElementById('stats');
  if (!stats) return;

  var total    = etat.tousLesTermes.length;
  var trouves  = etat.termesFiltrés.length;

  if (etat.texteRecherche || etat.categorieActive !== 'all') {
    stats.textContent = trouves + ' terme' + (trouves !== 1 ? 's' : '') + ' trouvé' + (trouves !== 1 ? 's' : '') + ' sur ' + total;
  } else {
    stats.textContent = total + ' terme' + (total !== 1 ? 's' : '') + ' dans le dictionnaire';
  }
}

/*
 * Met à jour la pagination (boutons + texte).
 */
function afficherPagination() {
  var nav       = document.getElementById('pagination');
  var btnPrev   = document.getElementById('btn-prev');
  var btnNext   = document.getElementById('btn-next');
  var info      = document.getElementById('pagination-info');

  if (!nav) return;

  var totalPages = Math.ceil(etat.termesFiltrés.length / TERMES_PAR_PAGE);

  /* Masquer la pagination s'il n'y a qu'une page */
  nav.hidden = (totalPages <= 1);

  if (totalPages <= 1) return;

  btnPrev.disabled = (etat.pageActuelle <= 1);
  btnNext.disabled = (etat.pageActuelle >= totalPages);
  info.textContent = 'Page ' + etat.pageActuelle + ' / ' + totalPages;
}

/*
 * Affiche un message d'erreur à la place de la grille.
 * Utile si le JSON ne peut pas être chargé.
 */
function afficherErreur(message) {
  var grille = document.getElementById('terms-grid');
  if (grille) {
    grille.innerHTML = '<p style="color: red; padding: 2rem;">Erreur : ' + echapperHtml(message) + '</p>';
  }
}


/* ==========================================================================
   RAFRAÎCHISSEMENT DE L'INTERFACE
   Point d'entrée unique pour mettre à jour tout l'affichage.
   ========================================================================== */

function rafraichirAffichage() {
  afficherStats();
  afficherTermes();
  afficherPagination();
}


/* ==========================================================================
   ÉVÉNEMENTS
   ========================================================================== */

/*
 * Initialise tous les écouteurs d'événements après le chargement du DOM.
 */
function initialiserEvenements() {
  /* Recherche en temps réel */
  var inputRecherche = document.getElementById('search-input');
  if (inputRecherche) {
    inputRecherche.addEventListener('input', function() {
      etat.texteRecherche = inputRecherche.value;
      etat.idCible = null; /* une saisie libre annule le renvoi « Voir aussi » */
      appliquerFiltres();
    });
  }

  /* Boutons de pagination */
  var btnPrev = document.getElementById('btn-prev');
  var btnNext = document.getElementById('btn-next');

  if (btnPrev) {
    btnPrev.addEventListener('click', function() {
      if (etat.pageActuelle > 1) {
        etat.pageActuelle--;
        rafraichirAffichage();
        /* Remonter en haut du contenu après changement de page */
        document.getElementById('main-content').scrollIntoView({ behavior: 'smooth' });
      }
    });
  }

  if (btnNext) {
    btnNext.addEventListener('click', function() {
      var totalPages = Math.ceil(etat.termesFiltrés.length / TERMES_PAR_PAGE);
      if (etat.pageActuelle < totalPages) {
        etat.pageActuelle++;
        rafraichirAffichage();
        document.getElementById('main-content').scrollIntoView({ behavior: 'smooth' });
      }
    });
  }

  /* Raccourci clavier : Ctrl+K ou Cmd+K pour focus sur la recherche */
  document.addEventListener('keydown', function(e) {
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault();
      var input = document.getElementById('search-input');
      if (input) input.focus();
    }
  });
}


/* ==========================================================================
   DÉMARRAGE
   On attend que le DOM soit prêt avant de lancer l'application.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', function() {
  initialiserEvenements();
  chargerDonnees();
});
