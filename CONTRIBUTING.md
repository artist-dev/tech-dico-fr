# Guide de contribution — tech-dico-fr

Bienvenue ! Ce guide est conçu pour t'aider à faire ta **première contribution open source**, même si tu démarres tout juste en développement.

> Ce projet est volontairement simple : pas de build, pas de framework, pas de configuration complexe.
> Si tu sais ouvrir un fichier dans un navigateur, tu peux contribuer.

---

## Sommaire

- [Avant de commencer](#avant-de-commencer)
- [Comment forker le repo](#1-forker-le-repo)
- [Comment cloner en local](#2-cloner-en-local)
- [Comment créer une branche](#3-créer-une-branche)
- [Tester tes modifications](#4-tester-tes-modifications)
- [Valider le JSON](#5-valider-le-json)
- [Faire un commit](#6-faire-un-commit)
- [Ouvrir une Pull Request](#7-ouvrir-une-pull-request)
- [Règles pour l'ajout d'un terme](#règles-pour-lajouter-un-terme)
- [Code de conduite](#code-de-conduite)

---

## Avant de commencer

Tu as besoin de :
- Un compte GitHub (gratuit) → [github.com](https://github.com)
- Git installé sur ton ordinateur → [git-scm.com](https://git-scm.com)
- Un éditeur de texte (VS Code recommandé, Notepad fonctionne aussi)
- Node.js si tu veux valider le JSON en local → [nodejs.org](https://nodejs.org) (optionnel, la CI le fait automatiquement)

---

## 1. Forker le repo

Le "fork" crée une copie personnelle du projet sur ton compte GitHub.

1. Va sur [github.com/artist-dev/tech-dico-fr](https://github.com/artist-dev/tech-dico-fr)
2. Clique sur le bouton **Fork** en haut à droite
3. Laisse les paramètres par défaut et clique sur **Create fork**

Tu as maintenant une copie du projet à l'adresse `github.com/TON-PSEUDO/tech-dico-fr`.

---

## 2. Cloner en local

Le "clone" télécharge le projet sur ton ordinateur.

Ouvre un terminal et tape :

```bash
git clone https://github.com/TON-PSEUDO/tech-dico-fr.git
cd tech-dico-fr
```

Remplace `TON-PSEUDO` par ton nom d'utilisateur GitHub.

---

## 3. Créer une branche

On ne travaille jamais directement sur `main`. Chaque contribution a sa propre branche.

```bash
# Pour ajouter un terme
git checkout -b feat/ajouter-terme-async-await

# Pour corriger une traduction
git checkout -b fix/correction-terme-callback

# Pour améliorer le CSS
git checkout -b style/ameliorer-badge-categorie
```

**Convention de nommage des branches :**
- `feat/` → nouvelle fonctionnalité ou nouveau terme
- `fix/` → correction d'une erreur
- `style/` → changement visuel sans impact fonctionnel
- `docs/` → documentation uniquement

---

## 4. Tester tes modifications

### Pour des changements sur le site (HTML/CSS/JS)

Ouvre simplement le fichier dans ton navigateur :

```
docs/index.html → double-clic dessus, ou glisse-le dans l'onglet d'un navigateur
```

C'est tout. Pas de serveur, pas de compilation. Tu vois immédiatement le résultat.

### Pour des changements dans le JSON

Modifie `data/terms.json`, sauvegarde, et recharge la page dans le navigateur.
La recherche et les cartes se mettront à jour automatiquement.

---

## 5. Valider le JSON

Si tu as modifié `data/terms.json`, assure-toi que le fichier est valide avant de commit.

Avec Node.js installé :

```bash
node scripts/validate.js
```

Tu devrais voir quelque chose comme :
```
✓ Validation réussie — 21 terme(s) valide(s).
```

Si des erreurs apparaissent, corrige-les avant de continuer. Les messages d'erreur sont en français et indiquent précisément le problème.

> Sans Node.js, tu peux sauter cette étape : la CI GitHub Actions la fera automatiquement quand tu ouvriras ta PR.

---

## 6. Faire un commit

```bash
# Voir les fichiers modifiés
git status

# Ajouter les fichiers modifiés
git add data/terms.json

# Créer le commit avec un message clair
git commit -m "feat(dictionary): ajouter le terme async-await"
```

**Format des messages de commit :**
```
type(scope): description courte en français ou anglais
```

Exemples :
```
feat(dictionary): ajouter le terme "async-await"
fix(dictionary): corriger la définition de "closure"
style(css): améliorer le contraste des badges en mode sombre
docs(readme): ajouter lien vers la démo
```

---

## 7. Ouvrir une Pull Request

1. Pousse ta branche sur GitHub :

```bash
git push origin feat/ajouter-terme-async-await
```

2. Va sur la page de **ton fork** sur GitHub
3. Un bandeau jaune apparaît avec un bouton **Compare & pull request** — clique dessus
4. Remplis le template de PR (il apparaît automatiquement)
5. Vérifie que la PR cible bien `artist-dev/tech-dico-fr` → branche `develop`
6. Clique sur **Create pull request**

La CI se lance automatiquement et valide le JSON. Si tout est vert, un mainteneur reviewera ta PR.

---

## Règles pour l'ajout d'un terme

### Ce qu'une bonne définition doit faire

- Être rédigée en français clair, accessible à quelqu'un qui débute
- Expliquer le POURQUOI et le QUAND, pas seulement le QUOI
- Tenir en 2-4 phrases maximum
- Éviter le jargon non défini ailleurs dans le dictionnaire

### Ce qu'une bonne définition ne doit pas faire

- Être une copie de Wikipedia ou de la documentation officielle
- Être une traduction littérale et froide de l'anglais
- Commencer par "C'est un terme qui..." (trop vague)

### Structure d'un terme dans le JSON

```json
{
  "id": "async-await",
  "en": "async/await",
  "fr": "asynchrone / attendre",
  "category": "frontend",
  "definition": "Syntaxe JavaScript permettant d'écrire du code asynchrone de façon lisible, comme s'il était synchrone. Le mot-clé async déclare qu'une fonction retourne une Promise, et await met en pause l'exécution jusqu'à la résolution de cette Promise.",
  "example": "const data = await fetch('/api/users'); — au lieu d'enchaîner des .then(), on attend le résultat comme une valeur normale.",
  "see_also": ["callback", "promise"]
}
```

**Règles pour le champ `id` :**
- Minuscules uniquement
- Mots séparés par des tirets (`-`)
- Pas d'accents, pas d'espaces, pas de caractères spéciaux
- Représentatif du terme anglais (ex : `race-condition`, pas `rc`)

### Catégories disponibles

| Valeur | Usage |
|--------|-------|
| `general` | Termes transversaux à tous les domaines |
| `web` | HTTP, APIs, navigateurs, protocoles web |
| `backend` | Serveurs, architecture, patterns côté serveur |
| `frontend` | JavaScript, DOM, React, Vue, CSS |
| `database` | SQL, ORM, migrations, requêtes |
| `devops` | CI/CD, déploiement, conteneurs, monitoring |
| `git` | Contrôle de version, branches, merge |
| `testing` | Tests unitaires, intégration, TDD |
| `security` | Authentification, vulnérabilités, chiffrement |

---

## Code de conduite

Ce projet est un espace d'apprentissage bienveillant.

- Toute question est valide — il n'y a pas de question idiote
- Les retours sur les PRs sont constructifs, jamais condescendants
- On respecte les niveaux de chacun
- Les discussions techniques se font en français dans ce repo
- Tout comportement harcelant ou discriminatoire entraîne une exclusion immédiate

En contribuant, tu acceptes de respecter ces règles.

---

*Merci de contribuer à tech-dico-fr ! Chaque terme ajouté aide un étudiant quelque part.*
