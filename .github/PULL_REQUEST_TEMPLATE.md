## 📋 Description

<!-- Décris les changements apportés par cette PR en 1-2 phrases. -->

---

## 🎯 Issue liée

Closes #<!-- numéro de l'issue -->

---

## 🔄 Type de changement

- [ ] Ajout d'un ou plusieurs termes au dictionnaire (JSON uniquement)
- [ ] Correction d'un terme existant
- [ ] Amélioration du design ou de l'accessibilité (CSS)
- [ ] Amélioration fonctionnelle (JavaScript)
- [ ] Correction de bug
- [ ] Documentation

---

## ✅ Checklist

### Si tu as modifié `data/terms.json` :
- [ ] J'ai exécuté `node scripts/validate.js` et le script passe sans erreur
- [ ] L'identifiant (`id`) est unique et en minuscules avec des tirets (ex : `race-condition`)
- [ ] La définition est rédigée en français clair, accessible à un débutant
- [ ] L'exemple est concret et tiré d'une situation réelle
- [ ] La catégorie fait partie de la liste autorisée
- [ ] Les `see_also` pointent vers des termes existants (ou laisse le tableau vide)

### Si tu as modifié `docs/` (HTML/CSS/JS) :
- [ ] J'ai testé en ouvrant `docs/index.html` dans mon navigateur
- [ ] La page fonctionne sur mobile (j'ai réduit la fenêtre ou utilisé les DevTools)
- [ ] La recherche et les filtres fonctionnent toujours correctement
- [ ] Pas de dépendances ajoutées (pas de npm, pas de CDN supplémentaires)

### Général :
- [ ] Mon code est commenté en français là où c'est utile
- [ ] Je n'ai pas laissé de code de débogage (`console.log`, etc.)
