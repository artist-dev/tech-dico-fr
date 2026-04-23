#!/usr/bin/env node
/*
 * validate.js — Validateur du fichier terms.json
 *
 * Usage : node scripts/validate.js
 *
 * Ce script vérifie que le JSON respecte toutes les règles du projet.
 * Il est utilisé en local ET par la CI GitHub Actions.
 * Aucune dépendance externe requise.
 */

var fs   = require('fs');
var path = require('path');


/* ==========================================================================
   CONFIGURATION
   ========================================================================== */

var CHEMIN_JSON = path.join(__dirname, '..', 'docs', 'data', 'terms.json');

var CHAMPS_OBLIGATOIRES = ['id', 'en', 'fr', 'category', 'definition', 'example'];

var CATEGORIES_AUTORISEES = [
  'general',
  'web',
  'backend',
  'frontend',
  'database',
  'devops',
  'git',
  'testing',
  'security'
];


/* ==========================================================================
   UTILITAIRES
   ========================================================================== */

var erreurs  = [];
var avertissements = [];

function ajouterErreur(message) {
  erreurs.push('  ✗ ' + message);
}

function ajouterAvertissement(message) {
  avertissements.push('  ⚠ ' + message);
}

/* Vérifie qu'une valeur est une chaîne non vide */
function estChaineNonVide(valeur) {
  return typeof valeur === 'string' && valeur.trim().length > 0;
}


/* ==========================================================================
   VALIDATION
   ========================================================================== */

/*
 * Vérifie que le fichier JSON peut être lu et parsé.
 * Retourne les données ou null en cas d'échec.
 */
function chargerJson() {
  if (!fs.existsSync(CHEMIN_JSON)) {
    console.error('ERREUR CRITIQUE : Fichier introuvable → ' + CHEMIN_JSON);
    process.exit(1);
  }

  var contenu = fs.readFileSync(CHEMIN_JSON, 'utf8');

  try {
    return JSON.parse(contenu);
  } catch (e) {
    console.error('ERREUR CRITIQUE : JSON invalide → ' + e.message);
    process.exit(1);
  }
}

/*
 * Vérifie la structure globale du fichier (champs racine obligatoires).
 */
function validerStructureGlobale(donnees) {
  console.log('\n[1/5] Vérification de la structure globale...');

  if (!donnees.version || typeof donnees.version !== 'string') {
    ajouterErreur('Le champ "version" est absent ou invalide à la racine du JSON');
  }

  if (!Array.isArray(donnees.terms)) {
    ajouterErreur('Le champ "terms" doit être un tableau');
    return false; /* Impossible de continuer sans le tableau */
  }

  if (donnees.terms.length === 0) {
    ajouterAvertissement('Le tableau "terms" est vide — aucun terme à valider');
  }

  console.log('    → ' + donnees.terms.length + ' terme(s) à valider');
  return true;
}

/*
 * Vérifie que chaque terme possède tous les champs obligatoires
 * et que leurs valeurs sont des chaînes non vides.
 */
function validerChampsObligatoires(termes) {
  console.log('\n[2/5] Vérification des champs obligatoires...');
  var nbErreurs = 0;

  termes.forEach(function(terme, index) {
    var ref = terme.id ? '"' + terme.id + '"' : 'index ' + index;

    CHAMPS_OBLIGATOIRES.forEach(function(champ) {
      if (terme[champ] === undefined || terme[champ] === null) {
        ajouterErreur('Terme ' + ref + ' : champ "' + champ + '" manquant');
        nbErreurs++;
      } else if (!estChaineNonVide(terme[champ])) {
        ajouterErreur('Terme ' + ref + ' : champ "' + champ + '" est vide ou n\'est pas une chaîne');
        nbErreurs++;
      }
    });
  });

  if (nbErreurs === 0) {
    console.log('    → Tous les champs sont présents et non vides');
  }
}

/*
 * Vérifie l'unicité des identifiants.
 * Deux termes ne peuvent pas avoir le même "id".
 */
function validerUniciteIds(termes) {
  console.log('\n[3/5] Vérification de l\'unicité des identifiants...');
  var vus = {};
  var nbDoublons = 0;

  termes.forEach(function(terme, index) {
    if (!terme.id) return; /* Déjà signalé par la vérification précédente */

    if (vus[terme.id]) {
      ajouterErreur('Identifiant dupliqué : "' + terme.id + '" (index ' + index + ' et ' + vus[terme.id] + ')');
      nbDoublons++;
    } else {
      vus[terme.id] = index;
    }
  });

  if (nbDoublons === 0) {
    console.log('    → Tous les identifiants sont uniques');
  }

  return vus; /* On retourne le dictionnaire pour la vérification see_also */
}

/*
 * Vérifie que les catégories utilisées font partie de la liste autorisée.
 */
function validerCategories(termes) {
  console.log('\n[4/5] Vérification des catégories...');
  var nbErreurs = 0;

  termes.forEach(function(terme) {
    if (!terme.category) return;

    if (!CATEGORIES_AUTORISEES.includes(terme.category)) {
      ajouterErreur(
        'Terme "' + terme.id + '" : catégorie "' + terme.category + '" non autorisée.\n' +
        '     Catégories valides : ' + CATEGORIES_AUTORISEES.join(', ')
      );
      nbErreurs++;
    }
  });

  if (nbErreurs === 0) {
    console.log('    → Toutes les catégories sont valides');
  }
}

/*
 * Vérifie que les références "see_also" pointent vers des identifiants existants.
 */
function validerSeeAlso(termes, idsConnus) {
  console.log('\n[5/5] Vérification des références "see_also"...');
  var nbErreurs = 0;

  termes.forEach(function(terme) {
    if (!terme.see_also) return;

    if (!Array.isArray(terme.see_also)) {
      ajouterErreur('Terme "' + terme.id + '" : "see_also" doit être un tableau');
      nbErreurs++;
      return;
    }

    terme.see_also.forEach(function(refId) {
      if (!idsConnus.hasOwnProperty(refId)) {
        ajouterAvertissement(
          'Terme "' + terme.id + '" : "see_also" référence "' + refId + '" qui n\'existe pas encore dans le dictionnaire'
        );
      }
    });
  });

  if (nbErreurs === 0) {
    console.log('    → Références "see_also" vérifiées');
  }
}


/* ==========================================================================
   RAPPORT FINAL
   ========================================================================== */

function afficherRapport(nbTermes) {
  console.log('\n' + '═'.repeat(50));

  if (avertissements.length > 0) {
    console.log('\nAVERTISSEMENTS (' + avertissements.length + ') :');
    avertissements.forEach(function(msg) { console.warn(msg); });
  }

  if (erreurs.length > 0) {
    console.log('\nERREURS (' + erreurs.length + ') :');
    erreurs.forEach(function(msg) { console.error(msg); });
    console.log('\n✗ Validation échouée — corrige les erreurs ci-dessus avant de commit.\n');
    process.exit(1);
  }

  console.log('\n✓ Validation réussie — ' + nbTermes + ' terme(s) valide(s).\n');
}


/* ==========================================================================
   EXÉCUTION
   ========================================================================== */

console.log('tech-dico-fr — Validation de ' + CHEMIN_JSON);
console.log('═'.repeat(50));

var donnees = chargerJson();

if (!validerStructureGlobale(donnees)) {
  afficherRapport(0);
} else {
  var termes  = donnees.terms;
  validerChampsObligatoires(termes);
  var idsConnus = validerUniciteIds(termes);
  validerCategories(termes);
  validerSeeAlso(termes, idsConnus);
  afficherRapport(termes.length);
}
