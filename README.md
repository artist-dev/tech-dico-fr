# 📖 tech-dico-fr

> **Dictionnaire des termes techniques du développement — traductions et définitions en français**

![Communauté Artist](https://img.shields.io/badge/Communauté-Artist-0066FF?style=flat-square)
![Licence MIT](https://img.shields.io/badge/Licence-MIT-green?style=flat-square)
![Contributions bienvenues](https://img.shields.io/badge/Contributions-bienvenues-brightgreen?style=flat-square)
![JSON valide](https://github.com/artist-dev/tech-dico-fr/actions/workflows/validate-json.yml/badge.svg)

Tu lis de la documentation en anglais et tu bloques sur un mot ?
**tech-dico-fr** est là pour ça.

<!-- CAPTURE D'ÉCRAN -->
> 📸 *Capture d'écran à venir après déploiement sur GitHub Pages*

**[→ Voir la démo en ligne](https://artist-dev.github.io/tech-dico-fr/)**

---

## Pourquoi ce projet ?

La documentation technique est quasi-exclusivement en anglais. Pour les développeurs francophones qui débutent, comprendre `deprecated`, `idempotent` ou `race condition` dans leur contexte technique — pas juste dans un dictionnaire — est un vrai obstacle.

Ce projet propose :
- Des **traductions contextualisées**, pas des traductions mot-à-mot
- Des **définitions accessibles** à quelqu'un qui débute
- Des **exemples concrets** tirés de situations réelles de développement
- Une **interface simple** pour chercher rapidement un terme pendant qu'on lit de la doc

---

## Comment contribuer ?

Ce projet est conçu pour être un **terrain d'entraînement** à la contribution open source.
Il n'y a pas de build, pas de framework, pas de configuration complexe.

### Niveau 1 — Tu maîtrises HTML/CSS

- Améliore le design des cartes de termes
- Améliore la responsivité mobile
- Améliore l'accessibilité (aria, contraste, labels)
- Ajoute une icône par catégorie
- Ajoute le mode sombre complet

**Fichiers à modifier :** `docs/style.css`, `docs/index.html`

### Niveau 2 — Tu débutes en JavaScript

- Ajoute un compteur de termes en temps réel
- Met en surbrillance le terme recherché dans les résultats
- Ajoute une animation au chargement des cartes
- Permets de copier un terme au clic
- Ajoute des raccourcis clavier (Ctrl+K déjà implémenté, d'autres à ajouter)

**Fichier à modifier :** `docs/app.js`

### Niveau 3 — Tous niveaux (le plus utile !)

- Ajoute un nouveau terme au dictionnaire
- Corrige ou améliore une définition existante
- Améliore la documentation

**Fichier à modifier :** `data/terms.json`

---

## Comment ajouter un terme — Tutoriel pas-à-pas

C'est la contribution la plus simple et la plus utile. Voici les étapes détaillées pour ta **première PR** :

### Étape 1 — Fork & Clone

1. Clique sur **Fork** en haut à droite de cette page
2. Ouvre un terminal :
   ```bash
   git clone https://github.com/TON-PSEUDO/tech-dico-fr.git
   cd tech-dico-fr
   ```

### Étape 2 — Crée une branche

```bash
git checkout -b feat/ajouter-terme-mon-nouveau-terme
```

### Étape 3 — Modifie le JSON

Ouvre `data/terms.json` dans ton éditeur et ajoute ton terme dans le tableau `terms` :

```json
{
  "id": "mon-terme",
  "en": "my term",
  "fr": "ma traduction",
  "category": "general",
  "definition": "Définition claire et accessible en français.",
  "example": "Un exemple concret d'utilisation dans le développement.",
  "see_also": []
}
```

### Étape 4 — Valide le JSON (optionnel mais recommandé)

```bash
node scripts/validate.js
```

### Étape 5 — Commit & Push

```bash
git add data/terms.json
git commit -m "feat(dictionary): ajouter le terme mon-terme"
git push origin feat/ajouter-terme-mon-nouveau-terme
```

### Étape 6 — Ouvre une Pull Request

Va sur GitHub, clique sur **Compare & pull request**, remplis le template et valide.
La CI vérifiera ton JSON automatiquement. Un mainteneur reviewera ta PR sous 48h.

---

## Structure du projet

```
tech-dico-fr/
├── data/
│   └── terms.json          ← Le dictionnaire (seul fichier à modifier pour ajouter un terme)
├── docs/
│   ├── index.html          ← La page HTML du site
│   ├── style.css           ← Les styles (commentés en français)
│   └── app.js              ← Le JavaScript (commenté en français)
├── scripts/
│   └── validate.js         ← Validateur Node.js du JSON
├── .github/
│   ├── workflows/
│   │   └── validate-json.yml  ← CI GitHub Actions
│   ├── ISSUE_TEMPLATE/        ← Templates pour ouvrir une issue
│   └── PULL_REQUEST_TEMPLATE.md
├── CONTRIBUTING.md         ← Guide de contribution détaillé
├── CODE_OF_CONDUCT.md      ← Code de conduite
└── LICENSE                 ← Licence MIT
```

---

## Good first issues

Tu cherches par où commencer ? Voici les issues parfaites pour une première contribution :

| # | Titre | Niveau |
|---|-------|--------|
| 1 | Ajouter un bouton pour basculer en mode sombre | CSS/JS |
| 2 | Améliorer l'accessibilité ARIA des cartes de termes | HTML/CSS |
| 3 | Ajouter une animation au chargement des cartes | CSS/JS |
| 4 | Ajouter une icône par catégorie dans les badges | HTML/CSS |
| 5 | Permettre de copier le terme EN au clic | JS |
| 6 | Ajouter un compteur de termes total dans les stats | JS |
| 7 | Mettre en surbrillance les termes recherchés dans les résultats | JS déjà fait — améliorer |
| 8 | Ajouter des raccourcis clavier supplémentaires (Échap pour effacer) | JS |
| 9 | Traduire le README en anglais | Docs |
| 10 | Ajouter le terme « X » au dictionnaire | JSON |

→ [Voir toutes les issues ouvertes](https://github.com/artist-dev/tech-dico-fr/issues)

---

## Déploiement

Le site est hébergé sur **GitHub Pages** depuis le dossier `/docs`.

Pour activer GitHub Pages sur ton fork :
1. Paramètres du repo → Pages
2. Source : `Deploy from a branch`
3. Branch : `main` · Folder : `/docs`
4. Sauvegarde

---

## Licence

MIT — Voir le fichier [LICENSE](LICENSE) pour les détails.

---

*Un projet open source de la [Communauté Artist](https://github.com/artist-dev) · Maintenu par [Cherif Diouf](https://github.com/cherifdiouf)*
