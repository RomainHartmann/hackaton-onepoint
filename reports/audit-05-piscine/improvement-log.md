# Journal d'auto-amélioration : `audit-05-piscine`

| Round | Constats vérifiés | Rejetés (extrait introuvable) | Oublis (critique) | Faux positifs | Score critique | Règles apprises |
|---|---|---|---|---|---|---|
| 1 | 12 | 0 | 7 | 0 | Accessibilité 5/10, Sécurité 7/10, Green IT 8/10 | 3 |

## Round 1

**Règles apprises :**
- LEARNED-84 [a11y] (mineure) Dans un script, le message de résultat d'une action (réservation, envoi, suppression) doit être écrit dans une zone annoncée (role=status/alert) située à proximité du contrôle déclencheur ; s'il est écrit dans une région appartenant à une autre section ou alimentée par une autre fonction, le signaler (WCAG 4.1.3 / 3.3.1).
- LEARNED-85 [security] (mineure) Dans un fichier serveur qui lit un secret de signature ou de chiffrement depuis l'environnement, vérifier que le démarrage refuse une valeur vide, trop courte (< 32 octets) ou égale au texte d'exemple fourni ; une simple vérification de présence laisse passer le secret public d'exemple.
- LEARNED-86 [green] (mineure) Dans un handler d'API qui renvoie des objets en JSON, lister les colonnes sélectionnées. Si le dépôt a un script client qui consomme cette réponse, signaler toute colonne qu'il ne lit jamais (champ jamais référencé) : c'est une donnée rapatriée et transférée pour rien.

**Faux positifs signalés :**
- (aucun)

