# Journal d'auto-amélioration : `audit-05-piscine`

| Round | Constats vérifiés | Rejetés (extrait introuvable) | Oublis (critique) | Faux positifs | Score critique | Règles apprises |
|---|---|---|---|---|---|---|
| 1 | 13 | 0 | 5 | 0 | Accessibilité 5/10, Sécurité 8/10, Green IT 8/10 | 1 |

## Round 1

**Règles apprises :**
- LEARNED-107 [security] (majeure) Dans un fichier serveur, si app.listen se lie à 127.0.0.1/localhost (déploiement derrière un proxy) et qu'un rate limiter IP est importé quelque part dans le projet, vérifier la présence de `trust proxy` dans CE fichier ; sinon signaler le déni de service global de la route limitée (tous les clients partagent l'IP du proxy).

**Faux positifs signalés :**
- (aucun)

