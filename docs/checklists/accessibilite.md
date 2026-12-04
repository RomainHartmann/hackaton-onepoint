# Checklist Accessibilité

Une règle = une vérification courte, faisable sur un seul fichier. Référence entre crochets.
Cibles : `*.html`, `*.htm`, `*.jsx`, `*.tsx`, `*.vue`, `*.svelte`, templates (`*.twig`, `*.ejs`, `*.hbs`, `*.php`), `*.css`.

| ID | Vérification | Sévérité par défaut | Correction |
|---|---|---|---|
| A11Y-01 | Chaque `<img>` a un attribut `alt` (vide `alt=""` si décorative) | majeure | Ajouter un `alt` descriptif [RGAA 1.1, WCAG 1.1.1] |
| A11Y-02 | Chaque `<input>`, `<select>`, `<textarea>` (hors `hidden`/`submit`) a un `<label for>` lié, ou un `aria-label` / `aria-labelledby` | majeure | Lier un `<label>` [RGAA 11.1, WCAG 1.3.1] |
| A11Y-03 | `placeholder` utilisé comme seul label | majeure | Ajouter un vrai label [RGAA 11.1] |
| A11Y-04 | `<html>` a un attribut `lang` | majeure | `<html lang="fr">` [RGAA 8.3, WCAG 3.1.1] |
| A11Y-05 | La page a un `<title>` non vide | majeure | [RGAA 8.5, WCAG 2.4.2] |
| A11Y-06 | Un seul `<h1>`, et pas de saut de niveau (h1 → h3) | mineure | Rétablir la hiérarchie [RGAA 9.1] |
| A11Y-07 | Élément cliquable non natif : `<div>`/`<span>` avec `onclick` sans `role`, `tabindex="0"` et gestion clavier | critique | Utiliser `<button>` / `<a href>` [RGAA 7.1, WCAG 2.1.1] |
| A11Y-08 | `tabindex` positif (`tabindex="1"` etc.) | mineure | Supprimer, suivre l'ordre du DOM [RGAA 12.8] |
| A11Y-09 | `outline: none` / `outline: 0` sans style `:focus` de remplacement | majeure | Garder un focus visible [RGAA 10.7, WCAG 2.4.7] |
| A11Y-10 | Lien ou bouton sans texte accessible (icône seule, `<a>` vide) | majeure | Texte, `aria-label` ou texte masqué [RGAA 6.2, 11.9] |
| A11Y-11 | Liens au texte non explicite (« cliquez ici », « en savoir plus ») | mineure | Texte qui décrit la cible [RGAA 6.1] |
| A11Y-12 | Contraste texte/fond < 4.5:1 (couleurs en dur dans le CSS) | majeure | Ajuster les couleurs [RGAA 3.2, WCAG 1.4.3] |
| A11Y-13 | Information donnée uniquement par la couleur | mineure | Ajouter texte/icône [RGAA 3.1] |
| A11Y-14 | `<iframe>` sans `title` | mineure | [RGAA 2.1] |
| A11Y-15 | `<video>`/`<audio>` en autoplay, ou sans sous-titres (`<track>`) | majeure | [RGAA 4.1, 4.10] |
| A11Y-16 | `<meta name="viewport">` avec `user-scalable=no` ou `maximum-scale=1` | majeure | Autoriser le zoom [WCAG 1.4.4] |
| A11Y-17 | `<table>` de données sans `<th>` | mineure | [RGAA 5.6] |
| A11Y-18 | ARIA invalide : `role` inexistant, `aria-hidden="true"` sur un élément focusable | majeure | [RGAA 7.1] |

Notes :
- A11Y-01 à 05, 08, 14, 16 se détectent par regex/parse HTML : pas besoin du LLM.
- A11Y-12 : calculer le ratio en code (formule WCAG de luminance relative), le LLM ne sait pas le faire de tête.

## Barème de sévérité

Source unique pour l'auditeur, le critique et la consolidation (barème de Guillaume, recalibré).
- critique : un utilisateur est bloqué : action inutilisable au clavier (div/span cliquable), focus visible supprimé sans remplacement sur les liens et boutons, formulaire essentiel inutilisable au lecteur d'écran.
- majeure : champ sans label, image porteuse de sens sans alt, contraste de texte < 4.5:1, `lang` absent, zoom bloqué, information essentielle donnée par la couleur seule, contenu animé sans pause.
- mineure : hiérarchie de titres, lien générique (le contexte du même `<li>`/paragraphe suffit à WCAG 2.4.4), iframe sans title, image décorative sans `alt=""`, landmarks, faux bouton `<a href="#">` activable à Entrée, titre de page non distinctif.
- Un élément masqué (`display:none`, `hidden`) n'a pas d'impact a11y. Une bonne pratique absente sans critère WCAG A/AA en échec n'est pas un constat. Un lien ou une route inexistante (bug fonctionnel) n'est pas de l'a11y.
