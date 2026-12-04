# Règles apprises

Ajoutées automatiquement par `agent/improve.py` (agent critique). Injectées dans les prompts de l'auditeur.

- LEARNED-01 [a11y] (mineure) Un élément dont le contenu texte est modifié par JS après le chargement (statut, message, résultat de formulaire) doit avoir role="status"/"alert" ou aria-live ; sinon le changement n'est pas annoncé.
- LEARNED-02 [a11y] (mineure) Un contrôle qui affiche/masque un autre bloc (retrait de hidden, toggle de display) doit être un <button> avec aria-expanded mis à jour et aria-controls pointant vers le bloc.
- LEARNED-03 [a11y] (mineure) Un conteneur vide qu'un script tiers remplit (carte, widget, lecteur intégré) doit avoir un nom accessible (aria-label ou title) et une alternative textuelle à côté (adresse, lien direct).
- LEARNED-04 [security] (mineure) Une page HTML qui charge des scripts tiers ou utilise innerHTML sans Content-Security-Policy (meta http-equiv ou en-tête serveur) est à signaler : rien ne limite l'impact d'une XSS.
