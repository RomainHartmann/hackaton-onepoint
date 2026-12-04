# Journal d'auto-amélioration : `audit-00-echauffement`

| Round | Constats vérifiés | Rejetés (extrait introuvable) | Oublis (critique) | Faux positifs | Score critique | Règles apprises |
|---|---|---|---|---|---|---|
| 1 | 31 | 0 | 3 | 4 | 8/10 | 2 |
| 2 | 32 | 0 | 2 | 5 | 8/10 | 2 |

## Round 1

**Règles apprises :**
- LEARNED-01 [a11y] (mineure) Un élément dont le contenu texte est modifié par JS après le chargement (statut, message, résultat de formulaire) doit avoir role="status"/"alert" ou aria-live ; sinon le changement n'est pas annoncé.
- LEARNED-02 [a11y] (mineure) Un contrôle qui affiche/masque un autre bloc (retrait de hidden, toggle de display) doit être un <button> avec aria-expanded mis à jour et aria-controls pointant vers le bloc.

**Faux positifs signalés :**
- F014 : Pas une vulnérabilité de sécurité : un polling client vers un fichier statique ne relève pas d'une faille (un attaquant n'a pas besoin du site pour faire des requêtes). C'est un problème green déjà couvert par F023 ; règle « OTHER » sans fondement.
- F015 : Doublon de F019 (même image devanture.png, même constat GREEN-01).
- F024 : Doublon de F018 (même logo.png, même constat GREEN-01), avec en plus une sévérité incohérente avec F018.
- F020 : Doublon de F023 : c'est le même polling setInterval de 1 s, pas une requête dans une boucle (GREEN-11).

## Round 2

**Règles apprises :**
- LEARNED-03 [a11y] (mineure) Un conteneur vide qu'un script tiers remplit (carte, widget, lecteur intégré) doit avoir un nom accessible (aria-label ou title) et une alternative textuelle à côté (adresse, lien direct).
- LEARNED-04 [security] (mineure) Une page HTML qui charge des scripts tiers ou utilise innerHTML sans Content-Security-Policy (meta http-equiv ou en-tête serveur) est à signaler : rien ne limite l'impact d'une XSS.

**Faux positifs signalés :**
- F019 : Mauvaise sévérité, et doublon de F025. Le logo pèse environ 794 Ko, donc moins de 1 Mo : selon GREEN-01, c'est mineure, pas majeure.
- F016 : Doublon exact de F020 : même image devanture.png, même règle GREEN-01.
- F022 : Doublon de F017 : même problème GREEN-05 sur jQuery, signalé deux fois.
- F032 : Partiellement inexact : font-display est bien fourni par le paramètre display=swap de l'URL Google Fonts (index.html:7). Le vrai problème (3 familles, graisses 100..900) relève de F026, à fusionner avec lui.
- F015 : Redondant avec F013 : le paramètre est lu côté client et le seul risque est le XSS déjà signalé. Ici, une validation de longueur ou de type n'est pas la correction pertinente, c'est l'échappement (textContent).

